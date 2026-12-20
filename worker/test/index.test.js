// Pruebas del intermediario con la IA simulada: node --test worker/test
import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { parseModelJson, DEFAULT_MODEL } from "../src/index.js";

const ORIGIN = "https://usuario.github.io";
const envWith = (reply, extra = {}) => ({
  APP_TOKEN: "secreto", ALLOWED_ORIGINS: ORIGIN,
  AI: { calls: [], async run(model, input) { this.calls.push({ model, input }); if (reply instanceof Error) throw reply; return { response: typeof reply === "string" ? reply : JSON.stringify(reply) }; } },
  ...extra,
});
const req = (path, body, { origin = ORIGIN, token = "secreto", method = "POST" } = {}) =>
  new Request(`https://corrector.example.workers.dev${path}`, { method, headers: { Origin: origin, "Content-Type": "application/json", ...(token === null ? {} : { "X-App-Token": token }) }, ...(method === "POST" ? { body: JSON.stringify(body) } : {}) });

test("rechaza otro origen y una clave equivocada", async () => {
  const env = envWith({});
  assert.equal((await worker.fetch(req("/ping", {}, { origin: "https://otro.com" }), env)).status, 403);
  assert.equal((await worker.fetch(req("/ping", {}, { token: "mala" }), env)).status, 401);
  assert.equal(env.AI.calls.length, 0);
});

test("sin clave, la app publicada puede corregir; la voz sigue pidiendo clave", async () => {
  const env = envWith({ verdict: "correcta", explanation: "ok" });
  assert.equal((await worker.fetch(req("/ping", {}, { token: null }), env)).status, 200);
  assert.equal((await worker.fetch(req("/check", { es: "Hola", refs: ["Ciao"], answer: "Ciao" }, { token: null }), env)).status, 200);
  assert.equal((await worker.fetch(req("/ping", {}, { token: null, origin: "https://otro.com" }), env)).status, 403);
  assert.equal((await worker.fetch(req("/transcribe", { audio: "AAAA" }, { token: null }), env)).status, 401);
});

test("responde la consulta previa del navegador (CORS) solo al origen permitido", async () => {
  const r = await worker.fetch(req("/check", null, { method: "OPTIONS" }), envWith({}));
  assert.equal(r.status, 204);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), ORIGIN);
  assert.match(r.headers.get("Access-Control-Allow-Headers"), /X-App-Token/);
});

test("permite localhost para probar en el Mac", async () => {
  const r = await worker.fetch(req("/ping", {}, { origin: "http://localhost:5173" }), envWith({}));
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true, model: DEFAULT_MODEL });
});

test("check: devuelve el veredicto del modelo y manda la frase, las referencias y la respuesta", async () => {
  const env = envWith({ verdict: "correcta", explanation: "Vivere y abitare valen aquí." });
  const r = await worker.fetch(req("/check", { es: "Vivo en Roma.", refs: ["Abito a Roma."], answer: "Vivo a Roma." }), env);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { verdict: "correcta", explanation: "Vivere y abitare valen aquí." });
  const user = env.AI.calls[0].input.messages[1].content;
  assert.match(user, /Vivo en Roma\./);
  assert.match(user, /Abito a Roma\./);
  assert.match(user, /Vivo a Roma\./);
  assert.equal(env.AI.calls[0].input.temperature, 0);
});

test("check: un veredicto raro o ilegible se vuelve «dudosa», nunca «correcta»", async () => {
  for (const reply of ["no sé", { verdict: "ok" }, ""]) {
    const r = await worker.fetch(req("/check", { es: "Hola.", refs: ["Ciao."], answer: "Ciao." }), envWith(reply));
    assert.equal((await r.json()).verdict, "dudosa");
  }
});

test("check: la corrección solo viaja si es incorrecta", async () => {
  const r = await worker.fetch(req("/check", { es: "Estoy cansado.", refs: ["Sono stanco."], answer: "Sto stanco." }),
    envWith({ verdict: "incorrecta", explanation: "Con adjetivos de estado se usa essere.", correction: "Sono stanco." }));
  assert.deepEqual(await r.json(), { verdict: "incorrecta", explanation: "Con adjetivos de estado se usa essere.", correction: "Sono stanco." });
});

test("check: faltan datos → 400 sin llamar a la IA", async () => {
  const env = envWith({});
  assert.equal((await worker.fetch(req("/check", { es: "Hola." }), env)).status, 400);
  assert.equal(env.AI.calls.length, 0);
});

test("correct: descarta errores cuyo fragmento no está en el texto y deja máximo 3", async () => {
  const text = "Sono andato a la stazione. Io sto stanco. Ho visto a Maria.";
  const r = await worker.fetch(req("/correct", { text, level: "A2" }), envWith("```json\n" + JSON.stringify({
    errors: [
      { fragment: "a la stazione", fix: "alla stazione", rule: "a + la se une." },
      { fragment: "inventado", fix: "x", rule: "no está" },
      { fragment: "sto stanco", fix: "sono stanco", rule: "Estado con adjetivo." },
      { fragment: "visto a Maria", fix: "visto Maria", rule: "Sin «a» ante persona." },
      { fragment: "Sono", fix: "Sono", rule: "igual" },
    ], corrected: "lo que sea",
  }) + "\n```"));
  const out = await r.json();
  assert.equal(out.errors.length, 3);
  assert.deepEqual(out.errors.map((e) => e.fragment), ["a la stazione", "sto stanco", "visto a Maria"]);
  assert.equal(out.corrected, "Sono andato alla stazione. Io sono stanco. Ho visto Maria.");
});

test("correct: el nivel desconocido pasa a A1 y la consigna va en el mensaje", async () => {
  const env = envWith({ errors: [], corrected: "Ciao." });
  const out = await (await worker.fetch(req("/correct", { text: "Ciao.", level: "C2", task: "saludar" }), env)).json();
  assert.deepEqual(out, { errors: [], corrected: "Ciao." });
  assert.match(env.AI.calls[0].input.messages[0].content, /nivel A1/);
  assert.match(env.AI.calls[0].input.messages[1].content, /saludar/);
});

test("si la IA falla (cuota agotada) responde 503 con un mensaje claro", async () => {
  const r = await worker.fetch(req("/correct", { text: "Ciao." }), envWith(new Error("4006: daily free allocation exceeded")));
  assert.equal(r.status, 503);
  assert.match((await r.json()).error, /cuota/);
});

test("parseModelJson tolera texto alrededor y objetos ya parseados", () => {
  assert.deepEqual(parseModelJson('Aquí va: {"a": 1} listo'), { a: 1 });
  assert.deepEqual(parseModelJson({ a: 2 }), { a: 2 });
  assert.equal(parseModelJson("sin json"), null);
});

test("entiende también la respuesta en formato de chat (choices)", async () => {
  const env = { APP_TOKEN: "secreto", ALLOWED_ORIGINS: ORIGIN, AI: { async run() { return { choices: [{ message: { content: '{"verdict":"incorrecta","explanation":"Falta el acento."}' } }] }; } } };
  const r = await worker.fetch(req("/check", { es: "¿Por qué?", refs: ["Perché?"], answer: "Perche?" }), env);
  assert.equal((await r.json()).verdict, "incorrecta");
});

test("correct: un error repetido se corrige en todas sus apariciones", async () => {
  const env = envWith({ errors: [{ fragment: "in il", fix: "nel", rule: "contracción" }], corrected: "x" });
  const r = await worker.fetch(req("/correct", { text: "Il libro è in il cassetto e la penna in il zaino." }), env);
  assert.equal((await r.json()).corrected, "Il libro è nel cassetto e la penna nel zaino.");
});

test("transcribe: manda el audio a Whisper en italiano y devuelve el texto", async () => {
  const env = envWith({});
  env.AI.run = async (model, input) => { env.AI.calls.push({ model, input }); return { text: " Ciao, come stai? " }; };
  const r = await worker.fetch(req("/transcribe", { audio: "data:audio/mp4;base64,QUJD" }), env);
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { text: "Ciao, come stai?" });
  assert.equal(env.AI.calls[0].model, "@cf/openai/whisper-large-v3-turbo");
  assert.deepEqual(env.AI.calls[0].input, { audio: "QUJD", language: "it", vad_filter: true });
});

test("transcribe: sin audio o demasiado largo → 400 sin llamar a la IA", async () => {
  const env = envWith({});
  assert.equal((await worker.fetch(req("/transcribe", {}), env)).status, 400);
  assert.equal((await worker.fetch(req("/transcribe", { audio: "A".repeat(3_000_001) }), env)).status, 400);
  assert.equal(env.AI.calls.length, 0);
});

test("con el límite agotado responde 429 sin llamar a la IA", async () => {
  const env = envWith({}, { RATE_LIMITER: { async limit() { return { success: false }; } } });
  const r = await worker.fetch(req("/check", { es: "a", refs: ["b"], answer: "c" }), env);
  assert.equal(r.status, 429);
  assert.equal(env.AI.calls.length, 0);
});

test("el registro no guarda el texto del alumno", async () => {
  const logs = [];
  const orig = console.log; console.log = (m) => logs.push(String(m));
  try { await worker.fetch(req("/correct", { text: "Frase secreta del alumno." }), envWith({ errors: [], corrected: "Frase secreta del alumno." })); }
  finally { console.log = orig; }
  assert.ok(logs.length > 0);
  assert.ok(logs.every((l) => !l.includes("secreta")));
});

test("check: analiza por partes; descarta citas inventadas y tipos raros; «falta» no tiene que estar en la respuesta", async () => {
  const reply = { verdict: "incorrecta", explanation: "Hay un calco.", ok: "«Roma» está bien.", correction: "Abito a Roma.",
    issues: [
      { kind: "error", fragment: "Vivo en", fix: "Abito a", note: "En italiano «in» no va con ciudades." },
      { kind: "sobra", fragment: "no está en la respuesta", fix: "", note: "" },
      { kind: "falta", fragment: "anche", fix: "anche", note: "Falta «también»." },
      { kind: "raro", fragment: "Roma", fix: "", note: "" },
      { kind: "cambia el sentido", fragment: "Roma", fix: "Milano", note: "x" },
      { kind: "error", fragment: "Roma", fix: "x", note: "cuarto válido: se corta en 3" },
    ] };
  const r = await (await worker.fetch(req("/check", { es: "También vivo en Roma.", refs: ["Anch'io abito a Roma."], answer: "Vivo en Roma." }), envWith(reply))).json();
  assert.deepEqual(r.issues.map((e) => [e.kind, e.fragment]), [["error", "Vivo en"], ["falta", "anche"], ["cambia el sentido", "Roma"]]);
  assert.equal(r.ok, "«Roma» está bien.");
});

test("check: si es correcta no viajan partes marcadas", async () => {
  const reply = { verdict: "correcta", explanation: "Bien.", ok: "todo", issues: [{ kind: "error", fragment: "Ciao", fix: "x", note: "" }] };
  const r = await (await worker.fetch(req("/check", { es: "Hola.", refs: ["Ciao."], answer: "Ciao." }), envWith(reply))).json();
  assert.equal(r.issues, undefined);
  assert.equal(r.ok, undefined);
});

