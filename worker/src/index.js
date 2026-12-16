/**
 * Intermediario de corrección con IA para la app (Cloudflare Worker, plan gratuito).
 *
 * La app es una web estática y pública: no puede guardar una llave. Este Worker vive en la cuenta de Cloudflare del usuario, usa el
 * modelo gratuito de Workers AI (sin llave: el permiso es el «binding» AI de la cuenta) y solo atiende a quien trae la clave de la app
 * (secreto APP_TOKEN, que el usuario escribe una vez en Ajustes; no está en el código publicado) desde el origen permitido.
 *
 * En el plan gratuito, al agotar la cuota diaria Workers AI devuelve error y no cobra: no hay riesgo de gasto.
 *
 * Rutas (POST, JSON):
 *   /check   {es, refs[], answer, level?}  → {verdict: "correcta"|"incorrecta"|"dudosa", explanation, correction?}
 *   /correct {text, level?, task?}         → {errors: [{fragment, fix, rule}], corrected, comment?}
 *   /ping    {}                            → {ok: true, model}
 */

export const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const MAX_TEXT = 1500;
const LEVELS = ["A1", "A2", "B1", "B2"];

const CHECK_SYSTEM = [
  "Eres un evaluador estricto de italiano para una app de aprendizaje.",
  "Decide si la RESPUESTA del alumno es una traducción correcta al italiano de la FRASE EN ESPAÑOL.",
  "Es «correcta» solo si: (1) es italiano estándar sin errores de gramática, concordancia, preposiciones, ortografía ni acentos; y",
  "(2) dice lo mismo que el español: misma persona, número, género, tiempo verbal y formalidad (tú ≠ Lei).",
  "Las REFERENCIAS son traducciones correctas, pero no las únicas: otra forma natural de decir lo mismo también es correcta.",
  "No importan las mayúsculas ni la puntuación final.",
  "Si no estás seguro, responde «dudosa». Nunca digas «correcta» si ves un error, por pequeño que sea.",
  'Responde SOLO con JSON: {"verdict":"correcta|incorrecta|dudosa","explanation":"una o dos frases en español neutro, tuteando","correction":"la respuesta del alumno corregida, solo si es incorrecta"}',
].join("\n");

const correctSystem = (level) => [
  `Eres un corrector de italiano para una persona hispanohablante que estudia nivel ${level}.`,
  "Corrige el TEXTO del alumno siguiendo estas reglas:",
  "1. Señala como máximo 3 errores: los más importantes. Da prioridad a los calcos del español (preposiciones, essere/stare, auxiliares, falsos amigos, artículos).",
  "2. Solo errores reales de gramática, ortografía, acentos o léxico. No corrijas el estilo ni «mejores» lo que está bien.",
  `3. Explica con lo que corresponde a ${level}; no propongas estructuras de un nivel mayor.`,
  "4. «fragment» debe copiar EXACTAMENTE las palabras del texto del alumno que contienen el error (pocas palabras).",
  "5. «rule» es una pista breve en español neutro, tuteando, que ayude a corregir sin decir la solución.",
  "6. «corrected» es el texto completo con SOLO esos errores corregidos.",
  "7. Si el texto no tiene errores, devuelve errors vacío y corrected igual al texto.",
  'Responde SOLO con JSON: {"errors":[{"fragment":"...","fix":"...","rule":"..."}],"corrected":"...","comment":"opcional, una frase"}',
].join("\n");

function cors(env, origin) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ok = origin && (allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin));
  return ok ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, X-App-Token", "Access-Control-Max-Age": "86400", Vary: "Origin" } : null;
}

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers } });

/** Saca el primer objeto JSON de la respuesta del modelo (a veces lo envuelve en texto o en ```json). */
export function parseModelJson(out) {
  if (out && typeof out === "object") return out;
  const s = String(out ?? "");
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try { return JSON.parse(s.slice(start, end + 1)); } catch { return null; }
}

const text = (v, max = MAX_TEXT) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function ask(env, system, user) {
  const r = await env.AI.run(env.MODEL || DEFAULT_MODEL, {
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    max_tokens: 700,
    temperature: 0,
  });
  // Según el modelo, el texto llega en `response` o en el formato de chat (`choices[0].message.content`).
  return parseModelJson(r && (r.response ?? r.choices?.[0]?.message?.content ?? r.result?.response ?? r));
}

export async function check(env, body) {
  const es = text(body.es, 400), answer = text(body.answer, 400);
  const refs = (Array.isArray(body.refs) ? body.refs : []).map((r) => text(r, 400)).filter(Boolean).slice(0, 6);
  if (!es || !answer || !refs.length) return { error: "faltan datos" };
  const out = await ask(env, CHECK_SYSTEM, `FRASE EN ESPAÑOL: ${es}\nREFERENCIAS: ${refs.map((r) => `«${r}»`).join(" / ")}\nRESPUESTA DEL ALUMNO: «${answer}»`);
  if (!out || !["correcta", "incorrecta", "dudosa"].includes(out.verdict)) return { verdict: "dudosa", explanation: "La IA no dio una respuesta clara." };
  return { verdict: out.verdict, explanation: text(out.explanation, 500), ...(out.verdict === "incorrecta" && out.correction ? { correction: text(out.correction, 400) } : {}) };
}

export async function correct(env, body) {
  const t = text(body.text);
  const level = LEVELS.includes(body.level) ? body.level : "A1";
  const task = text(body.task, 200);
  if (!t) return { error: "falta el texto" };
  const out = await ask(env, correctSystem(level), `${task ? `Lo que quería hacer: ${task}\n` : ""}TEXTO:\n"""\n${t}\n"""`);
  if (!out) return { error: "La IA no dio una respuesta clara. Inténtalo de nuevo." };
  // Solo se muestran errores cuyo fragmento está de verdad en el texto: si la IA inventa una cita, se descarta.
  const errors = (Array.isArray(out.errors) ? out.errors : [])
    .map((e) => ({ fragment: text(e?.fragment, 200), fix: text(e?.fix, 200), rule: text(e?.rule, 300) }))
    .filter((e) => e.fragment && e.fix && e.fragment !== e.fix && t.includes(e.fragment))
    .slice(0, 3);
  const corrected = errors.length ? errors.reduce((acc, e) => acc.replace(e.fragment, e.fix), t) : t;
  return { errors, corrected, ...(out.comment ? { comment: text(out.comment, 300) } : {}) };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = cors(env, origin);
    if (!headers) return json({ error: "origen no permitido" }, 403, {});
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "solo POST" }, 405, headers);
    if (!env.APP_TOKEN || request.headers.get("X-App-Token") !== env.APP_TOKEN) return json({ error: "clave incorrecta" }, 401, headers);
    let body;
    try { body = await request.json(); } catch { return json({ error: "JSON inválido" }, 400, headers); }
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    try {
      if (path === "/ping") return json({ ok: true, model: env.MODEL || DEFAULT_MODEL }, 200, headers);
      if (path === "/check") { const r = await check(env, body ?? {}); return json(r, r.error ? 400 : 200, headers); }
      if (path === "/correct") { const r = await correct(env, body ?? {}); return json(r, r.error ? (r.error.startsWith("La IA") ? 502 : 400) : 200, headers); }
      return json({ error: "ruta desconocida" }, 404, headers);
    } catch (e) {
      // Al agotar la cuota gratuita del día, Workers AI lanza un error: se le dice al usuario sin detalles internos.
      return json({ error: "La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy). Inténtalo más tarde." }, 503, headers);
    }
  },
};
