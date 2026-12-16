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
  new Request(`https://corrector.example.workers.dev${path}`, { method, headers: { Origin: origin, "Content-Type": "application/json", "X-App-Token": token }, ...(method === "POST" ? { body: JSON.stringify(body) } : {}) });

test("rechaza otro origen y una clave equivocada", async () => {
  const env = envWith({});
  assert.equal((await worker.fetch(req("/ping", {}, { origin: "https://otro.com" }), env)).status, 403);
  assert.equal((await worker.fetch(req("/ping", {}, { token: "mala" }), env)).status, 401);
  assert.equal(env.AI.calls.length, 0);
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
