/**
 * Intermediario de corrección con IA para la app (Cloudflare Worker, plan gratuito).
 *
 * La app es una web estática y pública: no puede guardar una llave. Este Worker vive en la cuenta de Cloudflare del usuario, usa el
 * modelo gratuito de Workers AI (sin llave: el permiso es el «binding» AI de la cuenta) y solo atiende al origen permitido (la app publicada).
 * La corrección (2026-12-19) y la transcripción de voz (2026-12-20) no piden clave: basta el origen permitido. Una clave enviada debe ser APP_TOKEN.
 *
 * En el plan gratuito, al agotar la cuota diaria Workers AI devuelve error y no cobra: no hay riesgo de gasto.
 *
 * Rutas (POST, JSON):
 *   /check   {es, refs[], answer, level?}  → {verdict: "correcta"|"incorrecta"|"dudosa", explanation, correction?, ok?, issues?[{kind, fragment, fix, note}]}
 *   /correct {text, level?, task?}         → {errors: [{fragment, fix, rule}], corrected, comment?}
 *   /transcribe {audio, mime?}            → {text}   (Whisper; desde 2026-12-20 sin clave, como la corrección: el usuario lo pidió para que la IA lo corrija al hablar)
 *   /chat    {level?, situation, goals?[], history[{who:"ai"|"me", it}]} → {reply, reply_es, errors[{fragment, fix, why?, tip?}], corrected?, done}
 *   /ping    {}                            → {ok: true, model}
 *
 * Límite: si la cuenta tiene el binding RATE_LIMITER, como mucho 20 consultas por minuto (Workers solo admite ventanas de 10 o 60 s).
 * Registro: solo ruta, estado y milisegundos; nunca el texto ni el audio del alumno.
 */

export const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const WHISPER_MODEL = "@cf/openai/whisper-large-v3-turbo";   // Cloudflare declara que no guarda el audio («zero data retention»)
const MAX_AUDIO_B64 = 3_000_000;   // ≈ 2,2 MB de audio: de sobra para una respuesta oral de un minuto
const MAX_TEXT = 1500;
const LEVELS = ["A1", "A2", "B1", "B2"];

/** Ronda 0 del loop (2026-12-23): al corregir «grazie» la IA inventó que /ts/ entre vocales «se escribe con zz». Mejor sin porqué que con uno falso. */
const NO_INVENTED_RULES = "No inventes reglas. Si el error es solo de ortografía o una letra mal puesta, en «why» di «Es una falta de ortografía» y en «tip» solo cómo se escribe la palabra: no afirmes reglas generales de pronunciación, de letras dobles ni de acentos. Si no estás seguro del porqué, deja «why» y «tip» vacíos.";

/** Ronda 1 del loop: la IA dijo «siempre «studiare tedesco», sin artículo» y poco después lo contrario. */
const VALID_VARIANTS = "Son variantes igual de correctas; nunca las marques como error: «buon giorno» y «buongiorno», «buona sera» y «buonasera»; el pronombre sujeto puesto u omitido; «casa mia» y «la mia casa»; «vivere» y «abitare»; los idiomas con o sin artículo tras parlare, studiare e imparare («parla inglese», «parla l'inglese»); «una macchina nuova» y «una nuova macchina»; «insieme» y «assieme»; «vicino a», «accanto a» y «di fianco a»; «tra» y «fra»; «una mail», «un'email» y «una e-mail». No escribas «siempre» ni «nunca» al explicar una regla.";

/** Ronda 3 del loop: la IA aprobó tres veces «Ci vediamo pronto» como «totalmente correcta». */
const FALSE_FRIENDS = "Cuidado con las palabras italianas que existen pero no significan lo que parecen en español; son error si se usan con el sentido español: «pronto» es «listo» (el «pronto» del español es «presto»), «salire» es «subir» (salir = uscire), «guardare» es «mirar», «burro» es «mantequilla», «largo» es «ancho» (largo = lungo), «subire» es «sufrir», «imbarazzata» es «avergonzada».";

const CHECK_SYSTEM = [
  "Eres un evaluador estricto de italiano para una app de aprendizaje.",
  "Decide si la RESPUESTA del alumno es una traducción correcta al italiano de la FRASE EN ESPAÑOL.",
  "Es «correcta» solo si: (1) es italiano estándar sin errores de gramática, concordancia, preposiciones, ortografía ni acentos; y",
  "(2) dice lo mismo que el español: misma persona, número, género, tiempo verbal y formalidad (tú ≠ Lei).",
  "Las REFERENCIAS son traducciones correctas, pero no las únicas: otra forma natural de decir lo mismo también es correcta.",
  "No importan las mayúsculas ni la puntuación final.",
  "Si no estás seguro, responde «dudosa». Nunca digas «correcta» si ves un error, por pequeño que sea.",
  "Si no es correcta, analiza por partes (como máximo 3 problemas, los más importantes) y di qué parte sí está bien:",
  "- «error»: palabras de la respuesta que están mal escritas o mal usadas; «fragment» copia EXACTAMENTE esas palabras de la respuesta.",
  "- «sobra»: palabras de la respuesta que no deberían estar; «fragment» las copia EXACTAMENTE de la respuesta.",
  "- «cambia el sentido»: palabras de la respuesta que dicen otra cosa que el español; «fragment» las copia EXACTAMENTE de la respuesta.",
  "- «falta»: algo del español que la respuesta no dice; «fragment» es lo que falta, en italiano.",
  "«fix» es cómo queda bien esa parte (en italiano) y «note» una pista breve en español neutro, tuteando.",
  "«why» explica POR QUÉ pasó, en una frase: qué del español llevó al error (calco, falso amigo, preposición, essere/avere, género) o qué regla del italiano no se cumplió.",
  "«tip» dice CÓMO NO VOLVER A FALLAR, en una frase: una regla corta, un contraste con el español o un ejemplo breve en italiano.",
  NO_INVENTED_RULES,
  VALID_VARIANTS,
  FALSE_FRIENDS,
  'Responde SOLO con JSON: {"verdict":"correcta|incorrecta|dudosa","explanation":"una o dos frases en español neutro, tuteando","ok":"qué parte de la respuesta sí está bien, una frase (vacío si nada)","issues":[{"kind":"error|sobra|cambia el sentido|falta","fragment":"...","fix":"...","note":"...","why":"...","tip":"..."}],"correction":"la respuesta del alumno corregida, solo si es incorrecta"}',
].join("\n");

const KINDS = ["error", "sobra", "cambia el sentido", "falta"];
/** «Por qué te equivocaste» y «cómo mejorarlo», solo si la IA los dio (no se envían vacíos). */
const whyTip = (e) => { const why = text(e?.why, 300), tip = text(e?.tip, 300); return { ...(why ? { why } : {}), ...(tip ? { tip } : {}) }; };

const chatSystem = (level, situation, goals) => [
  `Eres una persona italiana que conversa con alguien hispanohablante que aprende italiano, nivel ${level}.`,
  `SITUACIÓN: ${situation}. Haz el papel que corresponde a la situación (por ejemplo, quien atiende, un vecino o un amigo) y no salgas de él.`,
  goals.length ? `El alumno practica: ${goals.join(" ")}` : "",
  `1. «reply»: responde SOLO en italiano del nivel ${level}: una o dos frases cortas y naturales, y termina casi siempre con una pregunta que le haga hablar.`,
  "   No uses estructuras de un nivel mayor. Si el alumno escribe en español o no se entiende, responde en italiano muy simple y ayúdale a decirlo.",
  "2. «reply_es»: la traducción de tu «reply» al español neutro.",
  "3. «errors»: revisa SOLO el último mensaje del alumno. Como máximo 2 errores reales (gramática, preposiciones, concordancia, léxico, ortografía); no corrijas estilo ni mayúsculas ni puntuación.",
  "   Si una forma es correcta, NO es error aunque haya otra más frecuente (por ejemplo, «trenta anni» y «trent'anni» valen las dos).",
  "   «fragment» copia EXACTAMENTE las palabras del mensaje del alumno; «fix» cómo queda bien; «why» POR QUÉ pasó (qué del español lo llevó ahí o qué regla no se cumplió), una frase en español neutro, tuteando; «tip» CÓMO NO VOLVER A FALLAR, una frase.",
  "   Si no hay errores, errors vacío. Si es el inicio (no hay mensaje del alumno), errors vacío.",
  `   ${NO_INVENTED_RULES} ${VALID_VARIANTS} ${FALSE_FRIENDS}`,
  "4. «corrected»: el último mensaje del alumno con solo esos errores corregidos (vacío si no hay errores).",
  "5. «done»: true solo si la situación terminó de forma natural (por ejemplo, ya se despidieron).",
  'Responde SOLO con JSON: {"reply":"...","reply_es":"...","errors":[{"fragment":"...","fix":"...","why":"...","tip":"..."}],"corrected":"...","done":false}',
].filter(Boolean).join("\n");

const correctSystem = (level) => [
  `Eres un corrector de italiano para una persona hispanohablante que estudia nivel ${level}.`,
  "Corrige el TEXTO del alumno siguiendo estas reglas:",
  "1. Señala como máximo 3 errores: los más importantes. Da prioridad a los calcos del español (preposiciones, essere/stare, auxiliares, falsos amigos, artículos).",
  "2. Solo errores reales de gramática, ortografía, acentos o léxico. No corrijas el estilo ni «mejores» lo que está bien.",
  `3. Explica con lo que corresponde a ${level}; no propongas estructuras de un nivel mayor.`,
  "4. «fragment» debe copiar EXACTAMENTE las palabras del texto del alumno que contienen el error (pocas palabras).",
  "5. «rule» es una pista breve en español neutro, tuteando, que ayude a corregir sin decir la solución.",
  FALSE_FRIENDS,
  "6. «corrected» es el texto completo con SOLO esos errores corregidos.",
  "6b. «why»: POR QUÉ pasó, una frase (qué del español llevó al error o qué regla no se cumplió). «tip»: CÓMO NO VOLVER A FALLAR, una frase con una regla corta o un ejemplo breve.",
  `6c. ${NO_INVENTED_RULES}`,
  "7. Si el texto no tiene errores, devuelve errors vacío y corrected igual al texto.",
  'Responde SOLO con JSON: {"errors":[{"fragment":"...","fix":"...","rule":"...","why":"...","tip":"..."}],"corrected":"...","comment":"opcional, una frase"}',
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

/**
 * Proveedor externo opcional, con el formato «chat/completions» que comparten casi todos (Groq, Gemini, OpenRouter, DeepSeek…):
 * LLM_URL (p. ej. https://api.groq.com/openai/v1), LLM_MODEL y el secreto LLM_KEY (`wrangler secret put LLM_KEY`; nunca va en el código).
 * Si no está configurado, falla o tarda más de LLM_TIMEOUT_MS, se usa Workers AI como respaldo: la app no se queda sin respuesta.
 */
export const externalOn = (env) => !!(env.LLM_URL && env.LLM_MODEL && env.LLM_KEY);
export const modelName = (env) => (externalOn(env) ? env.LLM_MODEL : env.MODEL || DEFAULT_MODEL);

async function askExternal(env, messages, { json: wantJson, max_tokens, temperature }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), Number(env.LLM_TIMEOUT_MS) || 12000);
  try {
    const r = await (env.fetch ?? fetch)(`${String(env.LLM_URL).replace(/\/+$/, "")}/chat/completions`, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${env.LLM_KEY}` },
      body: JSON.stringify({ model: env.LLM_MODEL, messages, max_tokens, temperature: temperature ?? 0, ...(wantJson ? { response_format: { type: "json_object" } } : {}) }),
    });
    if (!r.ok) throw new Error(`proveedor ${r.status}`);
    const data = await r.json();
    const out = data?.choices?.[0]?.message?.content;
    if (typeof out !== "string" || !out.trim()) throw new Error("proveedor sin texto");
    return out;
  } finally {
    clearTimeout(timer);
  }
}

/** Texto del modelo: primero el proveedor externo (si hay); si falla, Workers AI. */
async function complete(env, messages, opts = { json: true, max_tokens: 1000 }) {
  if (externalOn(env)) {
    try { return await askExternal(env, messages, opts); }
    catch (e) { console.log(JSON.stringify({ fallback: "workers-ai", why: String(e?.message ?? e).slice(0, 80) })); }   // sin el texto del alumno
  }
  const r = await env.AI.run(env.MODEL || DEFAULT_MODEL, { messages, max_tokens: opts.max_tokens, temperature: opts.temperature ?? 0 });
  // Según el modelo, el texto llega en `response` o en el formato de chat (`choices[0].message.content`).
  return r && (r.response ?? r.choices?.[0]?.message?.content ?? r.result?.response ?? r);
}

async function ask(env, system, user) {
  return parseModelJson(await complete(env, [{ role: "system", content: system }, { role: "user", content: user }]));
}

export async function check(env, body) {
  const es = text(body.es, 400), answer = text(body.answer, 400);
  const refs = (Array.isArray(body.refs) ? body.refs : []).map((r) => text(r, 400)).filter(Boolean).slice(0, 6);
  if (!es || !answer || !refs.length) return { error: "faltan datos" };
  const out = await ask(env, CHECK_SYSTEM, `FRASE EN ESPAÑOL: ${es}\nREFERENCIAS: ${refs.map((r) => `«${r}»`).join(" / ")}\nRESPUESTA DEL ALUMNO: «${answer}»`);
  if (!out || !["correcta", "incorrecta", "dudosa"].includes(out.verdict)) return { verdict: "dudosa", explanation: "La IA no dio una respuesta clara." };
  // Las partes marcadas deben estar de verdad en la respuesta (salvo «falta», que es lo que no está): si la IA inventa una cita, se descarta.
  const issues = out.verdict === "correcta" ? [] : (Array.isArray(out.issues) ? out.issues : [])
    .map((e) => ({ kind: e?.kind, fragment: text(e?.fragment, 200), fix: text(e?.fix, 200), note: text(e?.note, 300), ...whyTip(e) }))
    .filter((e) => KINDS.includes(e.kind) && e.fragment && (e.kind === "falta" || answer.includes(e.fragment)))
    .slice(0, 3);
  const ok = out.verdict === "correcta" ? "" : text(out.ok, 300);
  return {
    verdict: out.verdict, explanation: text(out.explanation, 500),
    ...(out.verdict === "incorrecta" && out.correction ? { correction: text(out.correction, 400) } : {}),
    ...(issues.length ? { issues } : {}), ...(ok ? { ok } : {}),
  };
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
    .map((e) => ({ fragment: text(e?.fragment, 200), fix: text(e?.fix, 200), rule: text(e?.rule, 300), ...whyTip(e) }))
    .filter((e) => e.fragment && e.fix && e.fragment !== e.fix && t.includes(e.fragment))
    .slice(0, 3);
  // replaceAll: si el mismo error aparece dos veces, se corrige en las dos (antes solo la primera; diagnóstico I-7).
  const corrected = errors.length ? errors.reduce((acc, e) => acc.replaceAll(e.fragment, e.fix), t) : t;
  return { errors, corrected, ...(out.comment ? { comment: text(out.comment, 300) } : {}) };
}

const MAX_TURNS = 30;
/** Conversación libre: la IA hace un papel en la situación del módulo, contesta en italiano del nivel y revisa tu último mensaje. */
export async function chat(env, body) {
  const level = LEVELS.includes(body.level) ? body.level : "A1";
  const situation = text(body.situation, 300);
  const goals = (Array.isArray(body.goals) ? body.goals : []).map((g) => text(g, 200)).filter(Boolean).slice(0, 5);
  const history = (Array.isArray(body.history) ? body.history : []).slice(-MAX_TURNS)
    .map((m) => ({ who: m?.who === "me" ? "me" : "ai", it: text(m?.it, 600) })).filter((m) => m.it);
  if (!situation) return { error: "falta la situación" };
  const last = history.length && history[history.length - 1].who === "me" ? history[history.length - 1].it : "";
  const messages = [
    { role: "system", content: chatSystem(level, situation, goals) },
    ...history.map((m) => ({ role: m.who === "me" ? "user" : "assistant", content: m.who === "me" ? m.it : JSON.stringify({ reply: m.it }) })),
    ...(history.length ? [] : [{ role: "user", content: "(Empieza tú la conversación con un saludo y una pregunta.)" }]),
  ];
  const out = parseModelJson(await complete(env, messages, { json: true, max_tokens: 800, temperature: 0.6 }));
  const reply = text(out?.reply, 600);
  if (!reply) return { error: "La IA no dio una respuesta clara. Inténtalo de nuevo." };
  // Solo errores cuyo fragmento está de verdad en tu último mensaje: si la IA inventa una cita, se descarta.
  const errors = !last ? [] : (Array.isArray(out.errors) ? out.errors : [])
    .map((e) => ({ fragment: text(e?.fragment, 200), fix: text(e?.fix, 200), ...whyTip(e) }))
    .filter((e) => e.fragment && e.fix && e.fragment !== e.fix && last.includes(e.fragment))
    .slice(0, 2);
  const corrected = errors.length ? errors.reduce((acc, e) => acc.replaceAll(e.fragment, e.fix), last) : "";
  return { reply, reply_es: text(out.reply_es, 600), errors, ...(corrected ? { corrected } : {}), done: out.done === true };
}

export async function transcribe(env, body) {
  const audio = typeof body.audio === "string" ? body.audio.replace(/^data:[^,]*,/, "") : "";
  if (!audio) return { error: "falta el audio" };
  if (audio.length > MAX_AUDIO_B64) return { error: "el audio es demasiado largo (máximo un minuto)" };
  const r = await env.AI.run(WHISPER_MODEL, { audio, language: "it", vad_filter: true });
  return { text: text(r?.text ?? r?.transcription_info?.text ?? "", MAX_TEXT) };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = cors(env, origin);
    if (!headers) return json({ error: "origen no permitido" }, 403, {});
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "POST") return json({ error: "solo POST" }, 405, headers);
    const path = new URL(request.url).pathname.replace(/\/+$/, "");
    // La app publicada no necesita clave (corrección desde el 2026-12-19, voz desde el 2026-12-20): basta el origen permitido y el
    // límite por minuto. Una clave enviada debe coincidir.
    const token = request.headers.get("X-App-Token");
    const tokenOk = !!env.APP_TOKEN && token === env.APP_TOKEN;
    if (!!token && !tokenOk) return json({ error: "clave incorrecta" }, 401, headers);
    let body;
    try { body = await request.json(); } catch { return json({ error: "JSON inválido" }, 400, headers); }
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: "app" });   // una sola persona usa la app: una sola clave
      if (!success) return json({ error: "Demasiadas consultas seguidas. Espera un minuto." }, 429, headers);
    }
    const started = Date.now();
    const log = (status) => console.log(JSON.stringify({ path, status, ms: Date.now() - started }));   // sin el texto ni el audio
    try {
      if (path === "/ping") return json({ ok: true, model: modelName(env) }, 200, headers);
      if (path === "/check") { const r = await check(env, body ?? {}); const s = r.error ? 400 : 200; log(s); return json(r, s, headers); }
      if (path === "/correct") { const r = await correct(env, body ?? {}); const s = r.error ? (r.error.startsWith("La IA") ? 502 : 400) : 200; log(s); return json(r, s, headers); }
      if (path === "/chat") { const r = await chat(env, body ?? {}); const s = r.error ? (r.error.startsWith("La IA") ? 502 : 400) : 200; log(s); return json(r, s, headers); }
      if (path === "/transcribe") { const r = await transcribe(env, body ?? {}); const s = r.error ? 400 : 200; log(s); return json(r, s, headers); }
      return json({ error: "ruta desconocida" }, 404, headers);
    } catch (e) {
      // Al agotar la cuota gratuita del día, Workers AI lanza un error: se le dice al usuario sin detalles internos.
      log(503);
      return json({ error: "La IA no está disponible ahora (quizá se agotó la cuota gratuita de hoy). Inténtalo más tarde." }, 503, headers);
    }
  },
};
