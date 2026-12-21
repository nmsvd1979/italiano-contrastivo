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

test("sin clave, la app publicada puede corregir y transcribir; otro origen no", async () => {
  const env = envWith({ verdict: "correcta", explanation: "ok" });
  assert.equal((await worker.fetch(req("/ping", {}, { token: null }), env)).status, 200);
  assert.equal((await worker.fetch(req("/check", { es: "Hola", refs: ["Ciao"], answer: "Ciao" }, { token: null }), env)).status, 200);
  assert.equal((await worker.fetch(req("/ping", {}, { token: null, origin: "https://otro.com" }), env)).status, 403);
  assert.equal((await worker.fetch(req("/transcribe", { audio: "AAAA" }, { token: null }), env)).status, 200);
  assert.equal((await worker.fetch(req("/transcribe", { audio: "AAAA" }, { token: null, origin: "https://otro.com" }), env)).status, 403);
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


// ── Proveedor externo (formato chat/completions) con respaldo de Workers AI ──
const external = (handler) => ({ LLM_URL: "https://api.proveedor.test/v1/", LLM_MODEL: "modelo-rapido", LLM_KEY: "clave-secreta", calls: [], fetch(url, init) { this.calls.push({ url, init }); return handler(url, init); } });
const chatReply = (content) => new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });

test("con proveedor externo configurado, lo usa y no llama a Workers AI", async () => {
  const ext = external(() => chatReply(JSON.stringify({ verdict: "correcta", explanation: "ok" })));
  const env = envWith({ verdict: "incorrecta", explanation: "no debería usarse" }, { ...ext, fetch: ext.fetch.bind(ext) });
  const r = await worker.fetch(req("/check", { es: "Hola", refs: ["Ciao"], answer: "Ciao" }), env);
  assert.equal((await r.json()).verdict, "correcta");
  assert.equal(env.AI.calls.length, 0);
  assert.equal(ext.calls[0].url, "https://api.proveedor.test/v1/chat/completions");
  assert.equal(ext.calls[0].init.headers.Authorization, "Bearer clave-secreta");
  assert.equal(JSON.parse(ext.calls[0].init.body).model, "modelo-rapido");
});

test("si el proveedor externo falla, responde Workers AI", async () => {
  for (const handler of [() => new Response("{}", { status: 429 }), () => { throw new Error("red caída"); }, () => chatReply("")]) {
    const ext = external(handler);
    const env = envWith({ verdict: "dudosa", explanation: "respaldo" }, { ...ext, fetch: ext.fetch.bind(ext) });
    const r = await worker.fetch(req("/check", { es: "Hola", refs: ["Ciao"], answer: "Ciao" }), env);
    assert.equal(r.status, 200);
    assert.equal((await r.json()).explanation, "respaldo");
    assert.equal(env.AI.calls.length, 1);
  }
});

test("/ping dice qué modelo responde y nunca muestra la clave", async () => {
  const ext = external(() => chatReply("{}"));
  const r = await worker.fetch(req("/ping", {}), envWith({}, { ...ext, fetch: ext.fetch.bind(ext) }));
  const body = await r.text();
  assert.deepEqual(JSON.parse(body), { ok: true, model: "modelo-rapido" });
  assert.ok(!body.includes("clave-secreta"));
});

test("cada error trae por qué pasó y cómo mejorarlo, si la IA los da", async () => {
  const env = envWith({ verdict: "incorrecta", explanation: "x", issues: [{ kind: "error", fragment: "ho che", fix: "devo", note: "n", why: "Calco de «tengo que».", tip: "Tener que = dovere." }, { kind: "error", fragment: "andare", fix: "va", note: "n" }] });
  const r = await (await worker.fetch(req("/check", { es: "Tengo que ir", refs: ["Devo andare"], answer: "ho che andare" }), env)).json();
  assert.equal(r.issues[0].why, "Calco de «tengo que».");
  assert.equal(r.issues[0].tip, "Tener que = dovere.");
  assert.ok(!("why" in r.issues[1]) && !("tip" in r.issues[1]));
  const env2 = envWith({ errors: [{ fragment: "ho andato", fix: "sono andato", rule: "r", why: "En español siempre «he».", tip: "Verbos de movimiento: essere." }], corrected: "" });
  const c = await (await worker.fetch(req("/correct", { text: "Ieri ho andato a scuola.", level: "A2" }), env2)).json();
  assert.equal(c.errors[0].why, "En español siempre «he».");
  assert.equal(c.errors[0].tip, "Verbos de movimiento: essere.");
});

test("chat: sin historial la IA abre la conversación; no hay errores que revisar", async () => {
  const env = envWith({ reply: "Buongiorno! Desidera?", reply_es: "¡Buenos días! ¿Qué desea?", errors: [{ fragment: "x", fix: "y" }], done: false });
  const out = await (await worker.fetch(req("/chat", { level: "A2", situation: "En el bar", goals: ["Pedir un café."], history: [] }, { token: null }), env)).json();
  assert.equal(out.reply, "Buongiorno! Desidera?");
  assert.equal(out.reply_es, "¡Buenos días! ¿Qué desea?");
  assert.deepEqual(out.errors, []);
  const msgs = env.AI.calls[0].input.messages;
  assert.match(msgs[0].content, /nivel A2/); assert.match(msgs[0].content, /En el bar/); assert.match(msgs[0].content, /Pedir un café/);
  assert.equal(msgs.at(-1).role, "user");
  assert.ok(env.AI.calls[0].input.temperature > 0);   // conversación: algo de variedad
});

test("chat: revisa solo tu último mensaje, descarta citas inventadas y deja máximo 2", async () => {
  const env = envWith({ reply: "Ecco il caffè.", reply_es: "Aquí está el café.", done: true, errors: [
    { fragment: "un caffè per favore a me", fix: "x" }, { fragment: "Voglio", fix: "Vorrei", why: "Calco del «quiero».", tip: "Pide con «vorrei»." },
    { fragment: "un caffè", fix: "un caffè", why: "igual" }, { fragment: "caffe", fix: "caffè" }, { fragment: "per favore", fix: "per piacere" } ] });
  const history = [{ who: "ai", it: "Desidera?" }, { who: "me", it: "Voglio un caffe per favore" }];
  const out = await (await worker.fetch(req("/chat", { situation: "Bar", history }, { token: null }), env)).json();
  assert.deepEqual(out.errors.map((e) => e.fragment), ["Voglio", "caffe"]);
  assert.equal(out.errors[0].why, "Calco del «quiero».");
  assert.equal(out.corrected, "Vorrei un caffè per favore");
  assert.equal(out.done, true);
  const msgs = env.AI.calls[0].input.messages;
  assert.deepEqual(msgs.slice(1).map((m) => m.role), ["assistant", "user"]);
});

test("chat: sin situación → 400; respuesta vacía de la IA → 502", async () => {
  const env = envWith({});
  assert.equal((await worker.fetch(req("/chat", { history: [] }), env)).status, 400);
  assert.equal(env.AI.calls.length, 0);
  assert.equal((await worker.fetch(req("/chat", { situation: "Bar", history: [] }), envWith({ reply: "" }))).status, 502);
});
