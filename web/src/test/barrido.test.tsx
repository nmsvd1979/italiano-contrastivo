// Barrido completo de A1–A2 (docs/loop/barrido/): saca lo que ve quien estudia en cada lección y pasa respuestas por la corrección real.
// Solo corre a pedido, dentro de web/:
//   BARRIDO_EXPORTAR=carpeta npx vitest run src/test/barrido.test.tsx         → un .md por lección y por módulo
//   BARRIDO_RESPUESTAS=entrada.json BARRIDO_SALIDA=salida.json npx vitest run src/test/barrido.test.tsx
//   BARRIDO_ESTROPEAR=entrada.json npx vitest run src/test/barrido.test.tsx   → respuestas de cada prueba con la palabra de la lección mal, para pasarlas
//     después con BARRIDO_RESPUESTAS: ninguna debería salir «correcto» o «cuenta» (salvo el sujeto omitido y una consonante doble en vocabulario)
//   BARRIDO_GRAMATICA=entrada.json npx vitest run src/test/barrido.test.tsx  → errores de gramática en CUALQUIER palabra de la frase (persona, infinitivo,
//     grupo del verbo, essere/avere, artículo, género, número, preposición, otra palabra de la lección). Ninguno debería salir «correcto» sin aviso
//   BARRIDO_CALCOS=entrada.json npx vitest run src/test/barrido.test.tsx     → verbos con terminación española («beves», «sapes», «vene»), con y sin sujeto.
//     Ninguno debería salir «distinta» ni con el botón «Mi versión también es correcta»
//     entrada: [{ "k": "u37|write_s_1", "r": "lo escrito", "ok": true }]  (ok: ¿es italiano correcto para esa consigna?)
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack, Unit } from "../content/load";
import type { Item } from "../generated/item";
import { setAiOff } from "../state/ai";
import { personHint } from "../state/write";
import { adjOf, conjugate, inflect, nounOf, tagsOf, verbForms } from "../state/lexicon";
import { lessonWords } from "../state/lessonWords";
import { sameSense } from "../state/wordLesson";
import { answerSteps, dialogueSteps, keyPhrases, phraseSteps } from "../state/phraseLesson";
import { lessonPractice, meaningQuestions, noticeCards, practiceDictations, practiceItems, testItems, unitSentences } from "../state/steps";
import { fromItems, ItemRunner } from "../ui/ItemRunner";
import { glossesOf, RulesProvider, tongueOf } from "../ui/kit/RulesContext";
import { readItems } from "./realPack";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
function load(): ContentPack {
  const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"), manifest: read("manifest.json"), course: read("course.json"), readings: read("readings.json"), readingItems: read("reading_items.json"), readingWords: read("reading_words.json"), speaking: read("speaking.json"), speakingAnswers: read("speaking_answers.json"), wordCards: read("word_cards.json"), verbs: read("verbs.json"), testTargets: read("test_targets.json") } as unknown as ContentPack;
  const words = read("new_words.json"), cards = read("lesson_cards.json");
  for (const s of pack.sentences) if (words[s.id]) s.new_words = words[s.id];
  for (const u of pack.course.units) if (cards[u.id]) u.card = cards[u.id];
  return pack;
}
const units = (pack: ContentPack): Unit[] => { const inModule = new Set((pack.course.modules ?? []).flatMap((m) => m.units)); return pack.course.units.filter((u) => inModule.has(u.id) && /^A[12]/.test(u.level)); };
/** Todo lo que puede preguntar una lección, con su clave. La prueba, en sus dos versiones (primer intento y tras reprobar). */
const asked = (u: Unit, pack: ContentPack): { prueba: Item[]; practica: Item[]; extra: Item[]; regla: Item[] } => {
  const uniq = (xs: Item[]) => [...new Map(xs.map((i) => [i.id, i])).values()];
  const tries = u.words?.length ? Math.ceil(u.words.length / 4) + 1 : 2;
  return {
    regla: (pack.capsules.find((c) => c.target_error_codes[0] === u.codes[0])?.retrieval ?? []) as Item[],
    practica: uniq([...lessonPractice(u, pack, 0), ...lessonPractice(u, pack, 1)]), extra: uniq(practiceItems(u, pack, {}, undefined, 2)),
    prueba: uniq(Array.from({ length: Math.max(2, tries) }, (_, n) => testItems(u, pack, n)).flat()),
  };
};
const line = (u: Unit, i: Item): string => {
  const x = i as unknown as Record<string, unknown> & { new_words?: [string, string][]; accepted_it?: string[]; options?: { text: string; correct: boolean }[]; answers?: string[]; answer?: string[]; alt_answers?: string[][] };
  const help = x.new_words?.length ? ` · AYUDA: ${x.new_words.map((w) => w.join("=")).join(", ")}` : "", k = `[${u.id}|${i.id}]`;
  if (i.type === "translate_es_it") return `${k} ESCRIBIR «${x.source_es}» ${personHint(x.source_es as string, x.accepted_it!)} → ${x.accepted_it!.join(" / ")}${x.target ? ` · forma evaluada: ${x.target}` : ""}${help}`;
  if (i.type === "choice_l1_distractor") return `${k} ELEGIR ${x.prompt_es} → ${x.options!.map((o) => (o.correct ? "✓" : "✗") + o.text).join(" | ")}`;
  if (i.type === "cloze") return `${k} HUECO «${x.text}» (${x.hint_es ?? "sin español"}) → ${x.answers!.join(" / ")}`;
  if (i.type === "reorder") return `${k} ORDENAR ${x.prompt_es} → ${x.answer!.join(" ")}${x.alt_answers?.length ? ` / ${x.alt_answers.map((a) => a.join(" ")).join(" / ")}` : ""}`;
  return `${k} ${i.type} ${JSON.stringify(x).slice(0, 300)}`;
};

describe.skipIf(!process.env.BARRIDO_EXPORTAR)("barrido · exportar", () => {
  it("un archivo por lección y por módulo, en el orden de la ruta", () => {
    const dir = process.env.BARRIDO_EXPORTAR!, pack = load(), byId = new Map(units(pack).map((u) => [u.id, u])), S = new Map(pack.sentences.map((s) => [s.id, s]));
    mkdirSync(dir, { recursive: true });
    let n = 0;
    for (const m of pack.course.modules ?? []) {
      const r = pack.readings?.find((x) => x.id === m.entry_reading), dump = (t: string, o: unknown) => `\n## ${t}\n${typeof o === "string" ? o : JSON.stringify(o, null, 0)}`;
      const texts = [m.entry_reading, ...((m as { extra_readings?: string[] }).extra_readings ?? [])].map((id) => pack.readings?.find((x) => x.id === id)).filter(Boolean) as NonNullable<ContentPack["readings"]>;
      const ph = keyPhrases(m, r, pack.speaking), sp = pack.speaking as unknown as { roleplays: { id: string }[]; tasks: { id: string }[] };
      writeFileSync(`${dir}/${m.id}.md`, [`# Módulo ${m.id} · ${m.level} · ${m.title}`, dump("Metas y tareas", { ...m, title: undefined }),
        ...texts.map((t) => dump(`Texto ${t.id} «${t.title}» (${(t as { kind?: string }).kind ?? "lectura"})`, t.sentences.map((s) => `- ${(s as { speaker?: string }).speaker ?? ""} ${s.it} = ${s.es}`).join("\n") + `\nPREGUNTAS: ${JSON.stringify((t as { questions?: unknown }).questions ?? [])}`)),
        dump("Frases clave y diálogo", [...phraseSteps(ph, r), ...dialogueSteps(r), ...answerSteps(m, pack.speaking, pack.speakingAnswers)].filter((s) => s.kind !== "card").map((s) => "- " + JSON.stringify(s)).join("\n")),
        dump("Juegos de rol", sp.roleplays.filter((x) => ((m as { roleplays?: string[] }).roleplays ?? []).includes(x.id))), dump("Tareas orales", sp.tasks.filter((x) => ((m as { tasks?: string[] }).tasks ?? []).includes(x.id))),
      ].join("\n"));
      for (const id of m.units) {
        const u = byId.get(id); if (!u) continue; n++;
        const a = asked(u, pack), cards = noticeCards(u, pack);
        writeFileSync(`${dir}/${id}.md`, [`# ${id} · lección ${n} de la ruta · ${u.level} · módulo ${m.id} · ${u.title}`, `Meta: ${u.goal_es}`, `Explicación: ${u.explanation_es}`, `Ficha: ${u.ficha_es}`, `Tarjeta de la regla y «Ahora tú»: ${JSON.stringify(u.card ?? null)}`,
          ...(u.words?.length ? [`\n## Palabras\n${u.words.map((w) => { const c = pack.wordCards?.[w.form], ex = c?.ex ? S.get(c.ex) : undefined; return `- ${w.art ?? ""} ${w.form} = ${w.gloss}${w.note ? ` (nota: ${w.note})` : ""}${c?.e ? ` ${c.e}` : ""}${ex ? ` · ${ex.it} = ${ex.es}` : ""}`; }).join("\n")}`] : []),
          `\n## Ejemplos (lo que se muestra; tachado = error típico)\n${cards.map((c) => `- ${c.sentence.it} = ${c.sentence.es}${u.codes[0].startsWith("ERR_VOC_") ? "" : ` · tachado: ${c.sentence.it.slice(0, c.start)}${c.wrong}${c.sentence.it.slice(c.end)}`}`).join("\n")}\n${meaningQuestions(cards, unitSentences(u, pack)).map((q) => `- PREGUNTA ${q.sentence.it} → ${q.options.map((o, k) => (k === q.answer ? "✓" : "✗") + o).join(" | ")}`).join("\n")}`,
          `\n## Ejercicios de la regla\n${a.regla.map((i) => line(u, i)).join("\n")}`, `\n## Práctica\n${a.practica.map((i) => line(u, i)).join("\n")}\nDICTADOS: ${practiceDictations(u, pack).map((s) => `${s.it} = ${s.es}`).join(" | ")}`,
          `\n## Práctica extra (opcional)\n${a.extra.filter((i) => !a.practica.some((p) => p.id === i.id)).map((i) => line(u, i)).join("\n")}`, `\n## Prueba\n${a.prueba.map((i) => line(u, i)).join("\n")}`].join("\n"));
      }
    }
    expect(n).toBe(byId.size);
  });
});

describe.skipIf(!process.env.BARRIDO_RESPUESTAS)("barrido · veredictos de la app", () => {
  it("escribe cada respuesta en el ejercicio de verdad, sin IA, y anota lo que se ve", async () => {
    setAiOff(true);
    const pack = load(), index = new Map<string, { item: Item; prueba: boolean }>();
    for (const u of units(pack)) { const a = asked(u, pack); for (const i of [...a.regla, ...a.practica, ...a.extra]) index.set(`${u.id}|${i.id}`, { item: i, prueba: false }); for (const i of a.prueba) index.set(`${u.id}|${i.id}`, { item: i, prueba: true }); }
    const input = JSON.parse(readFileSync(process.env.BARRIDO_RESPUESTAS!, "utf8")) as { k: string; r: string }[], out: unknown[] = [];
    const glosses = glossesOf(pack), tongue = tongueOf(pack);
    let view: ReturnType<typeof render> | undefined, n = 0;
    for (const row of input) {
      const hit = index.get(row.k);
      if (!hit) { out.push({ ...row, app: "clave desconocida" }); continue; }
      // Un solo montaje para todas: con uno por respuesta se rehacían los índices de la app cada vez.
      const ui = <RulesProvider capsules={pack.capsules} units={pack.course.units} verbs={pack.verbs} glosses={glosses} tongue={tongue}><ItemRunner key={n++} items={fromItems([hit.item])} theme={hit.prueba} overrideBudget={hit.prueba ? 1 : undefined} onFinish={() => undefined} /></RulesProvider>;
      if (view) view.rerender(ui); else view = render(ui);
      const { container, queryByText } = view;
      const box = container.querySelector("textarea, input[type=text], input:not([type])");
      if (!box) { out.push({ ...row, app: "no es de escribir" }); continue; }
      fireEvent.change(box, { target: { value: row.r } });
      await act(async () => { const b = queryByText("Comprobar"); if (b) fireEvent.click(b); });
      const sheet = container.querySelector(".feedback");
      const head = sheet?.querySelector(".head")?.textContent?.replace(/^[✓✕≠]/, "")   /* sin «≠», todo lo «distinta» se contaba como «mal» desde la ronda 21 (docs/loop/ronda-23.md) */ ?? "", ok = sheet?.getAttribute("data-state") === "correct";
      const see = [...(sheet?.querySelectorAll(".fb-why p, .why, .note, .fb-why ~ .fb-more li") ?? [])].map((x) => x.textContent).join(" · ");
      out.push({ ...row, cuenta_no: sheet?.getAttribute("data-unsure") === "true", app: !sheet ? (container.querySelector(".note.retry") ? "pide otra forma" : "sin corrección") : ok && head.startsWith("¡Correcto") ? "correcto" : ok ? "cuenta" : head.startsWith("Tu versión") ? "distinta" : "mal", dice: see || (container.querySelector(".note.retry")?.textContent ?? ""), boton: /Mi versión también/.test(sheet?.textContent ?? "") });
    }
    writeFileSync(process.env.BARRIDO_SALIDA!, JSON.stringify(out, null, 0));
    expect(out.length).toBe(input.length);
  }, 3_600_000);
});

/** Palabras que salen en cualquier frase: estropearlas no prueba nada de la lección, salvo que sean justo la forma que se pide. */
const COMMON = new Set("una uno un dei gli che con per nel sul dal non mio mia tuo tua suo sua loro essere stare sono il lo la i le l a di da in su al e è o si mi ti ci vi".split(" "));
const OTHER: Record<string, string> = { ho: "sono", hai: "sei", ha: "è", abbiamo: "siamo", avete: "siete", hanno: "sono", sono: "ho", sei: "hai", "è": "ha", siamo: "abbiamo", siete: "avete", sto: "sono", stai: "sei", sta: "è", il: "el", lo: "il", gli: "i", le: "i", un: "uno", uno: "un", di: "a", a: "in", in: "a", da: "di", mi: "io", ti: "tu", si: "se", ci: "nos", non: "no" };
describe.skipIf(!process.env.BARRIDO_ESTROPEAR)("barrido · estropear la palabra de la lección", () => {
  it("una respuesta por cada manera de fallarla", () => {
    const pack = load(), out: { k: string; r: string; t: string; it: string; es: string }[] = [];
    for (const u of units(pack)) {
      const rows = new Set((u.card?.rows ?? []).flatMap((r) => r[1].toLowerCase().match(/\p{L}+/gu) ?? []));
      for (const i of asked(u, pack).prueba) {
        if (i.type !== "translate_es_it") continue;
        const right = i.accepted_it[0], word = i.id.startsWith("word_"), target = new Set(((i as { target?: string }).target ?? "").toLowerCase().split(/\s+/)), flat = (t: string) => t.toLowerCase().replace(/[^\p{L}' ]/gu, "").trim(), all = new Set(i.accepted_it.map(flat));
        for (const m of right.matchAll(/\p{L}+/gu)) {
          const w = m[0].toLowerCase(), end = w.slice(-1), vowel: Record<string, string[]> = { o: ["a", "i"], a: ["o", "e"], i: ["e", "o"], e: ["i", "a"] };
          if (!target.has(w) && !((rows.has(w) || word) && !COMMON.has(w))) continue;
          const tries: [string, string][] = [...(word ? [] : [["", "sin"] as [string, string]]), [w.replace(/([bcdfglmnprstvz])\1/, "$1"), "simple"], ...(w.length > 3 ? (vowel[end] ?? []).map((v) => [w.slice(0, -1) + v, "final"] as [string, string]) : []), [w.normalize("NFD").replace(/\p{M}/gu, ""), "acento"], [OTHER[w] ?? w, "otra"]];
          for (const [x, t] of tries) {
            if (x === w) continue;
            const r = (right.slice(0, m.index) + (/^\p{Lu}/u.test(m[0]) && x ? x[0].toUpperCase() + x.slice(1) : x) + right.slice(m.index + m[0].length)).replace(/\s+/g, " ").replace(/ ([.,!?])/g, "$1").trim();
            if (flat(r) && !all.has(flat(r))) out.push({ k: `${u.id}|${i.id}`, r, t, it: right, es: i.source_es });
          }
        }
      }
    }
    writeFileSync(process.env.BARRIDO_ESTROPEAR!, JSON.stringify(out));
    expect(out.length).toBeGreaterThan(1000);
  }, 600_000);
});

const SWAP: Record<string, [string, string]> = { nel: ["in il", "junta"], nella: ["in la", "junta"], al: ["a il", "junta"], alla: ["a la", "junta"], del: ["di il", "junta"], della: ["di la", "junta"], dal: ["da il", "junta"], sul: ["su il", "junta"], il: ["la", "artículo"], la: ["il", "artículo"], i: ["le", "artículo"], le: ["i", "artículo"], un: ["una", "artículo"], una: ["un", "artículo"], lo: ["il", "artículo"], gli: ["i", "artículo"], di: ["de", "preposición"], a: ["in", "preposición"], in: ["a", "preposición"], da: ["di", "preposición"], per: ["por", "preposición"], con: ["", "preposición"] };
describe.skipIf(!process.env.BARRIDO_GRAMATICA)("barrido · gramática", () => {
  it("errores de estudiante en cualquier palabra de la frase", () => {
    const pack = load(), out: { k: string; r: string; t: string; it: string; es: string; de: string; a: string }[] = [], AUX = ["ho", "hai", "ha", "abbiamo", "avete", "hanno"], ESS = ["sono", "sei", "è", "siamo", "siete", "sono"], STA = ["sto", "stai", "sta", "stiamo", "state", "stanno"];
    for (const u of units(pack)) {
      const vocab = lessonWords(u);
      for (const i of asked(u, pack).prueba) {
        if (i.type !== "translate_es_it" || i.id.startsWith("word_")) continue;
        const right = i.accepted_it[0], flat = (t: string) => t.toLowerCase().replace(/[^\p{L}' ]/gu, " ").replace(/\s+/g, " ").trim(), all = new Set(i.accepted_it.map(flat));
        for (const m of right.matchAll(/(?<![\p{L}'’])\p{L}+(?![\p{L}'’])/gu)) {
          const w = m[0].toLowerCase(), tries: [string | undefined, string][] = [];
          if (/^\p{Lu}/u.test(m[0]) && m.index > 0) continue;
          const v = verbForms(w).find((x) => x.tense !== "s"), n = nounOf(w), adj = adjOf(w);
          const aux = AUX.indexOf(w), ess = ESS.indexOf(w), sta = STA.indexOf(w);
          if (aux >= 0) tries.push([ESS[aux], "essere/avere"], [["tengo", "tieni", "tiene", "teniamo", "tenete", "tengono"][aux], "tenere"], [AUX[(aux + 2) % 6], "persona"]);
          else if (ess >= 0) tries.push([AUX[ess], "essere/avere"], [STA[ess], "stare"], [ESS[(ess + 1) % 5], "persona"]);
          else if (sta >= 0) tries.push([ESS[sta], "stare"], [STA[(sta + 2) % 6], "persona"]);
          else if (SWAP[w]) tries.push(SWAP[w]);
          else if (/^\p{L}{2,}[ae]ndo$/u.test(w) && tagsOf(w).includes("g")) tries.push([w.replace(/([ae])ndo$/, (_x, c: string) => (c === "a" ? "endo" : "ando")), "gerundio"], [conjugate(w, "n"), "infinitivo"], [conjugate(w, "p2"), "gerundio"]);
          else if (v && !n) {
            tries.push([v.inf, "infinitivo"], [conjugate(w, `${v.tense}${(v.person + 2) % 6}`), "persona"], [conjugate(w, `${v.tense}${v.person === 0 ? 2 : 0}`), "persona"]);
            const g = v.tense === "p" ? w.replace(/iamo$/, "amo").replace(/ete$/, "ite").replace(/ono$/, "eno").replace(/ano$/, "ono").replace(/ate$/, "ete") : w;
            tries.push([g, "grupo"]);
          } else if (tagsOf(w).includes("n")) tries.push([conjugate(w, "p0"), "conjugado"], [w.slice(0, -1), "sin e"]);
          else if (adj?.g && adj.n) tries.push([inflect(w, `${tagsOf(w).find((t) => /^[AP]/.test(t))?.[0] ?? "A"}${adj.g === "m" ? "f" : "m"}${adj.n}`) ?? w.replace(/[oaie]$/, (c) => ({ o: "a", a: "o", i: "e", e: "i" })[c]!), "concordancia"]);
          else if (n?.n && vocab.has(w)) { const other = [...vocab].find(([x, g]) => x !== w && nounOf(x)?.g === n.g && nounOf(x)?.n === n.n && !g.some((y) => vocab.get(w)!.some((z) => sameSense(y, z)))); if (other) tries.push([other[0], "otra palabra"]); }
          else if (n?.n && w.length > 3) tries.push([inflect(w, `${n.g.toUpperCase()}${n.n === "s" ? "p" : "s"}`), "número"]);
          for (const [x, t] of tries) {
            if (x === undefined || x === w) continue;
            const r = (right.slice(0, m.index) + (/^\p{Lu}/u.test(m[0]) && x ? x[0].toUpperCase() + x.slice(1) : x) + right.slice(m.index + m[0].length)).replace(/\s+/g, " ").replace(/ ([.,!?])/g, "$1").trim();
            if (!all.has(flat(r))) out.push({ k: `${u.id}|${i.id}`, r, t, it: right, es: i.source_es, de: w, a: x });
          }
        }
      }
    }
    const seen = new Set<string>(), some = out.filter((x) => { const k = `${x.k}|${x.t}`; if (seen.has(k)) return false; seen.add(k); return true; });   // un error de cada tipo por ejercicio
    writeFileSync(process.env.BARRIDO_GRAMATICA!, JSON.stringify(some));
    expect(some.length).toBeGreaterThan(1000);
  }, 600_000);
});

/** Terminaciones del presente español por persona, según el grupo del verbo italiano. */
const SPANISH_ENDS: Record<string, string[]> = { are: ["o", "as", "a", "amos", "áis", "an"], ere: ["o", "es", "e", "emos", "éis", "en"], ire: ["o", "es", "e", "imos", "ís", "en"] };
describe.skipIf(!process.env.BARRIDO_CALCOS)("barrido · verbos a la española", () => {
  it("raíz italiana con terminación española, con y sin sujeto", () => {
    const pack = load(), out: { k: string; r: string; t: string; it: string; es: string; de: string; a: string }[] = [], seen = new Set<string>();
    for (const u of units(pack)) {
      const a = asked(u, pack);
      for (const i of [...a.regla, ...a.practica, ...a.prueba]) {
        if (i.type !== "translate_es_it" || i.id.startsWith("word_")) continue;
        const right = i.accepted_it[0], flat = (t: string) => t.toLowerCase().replace(/[^\p{L}' ]/gu, " ").replace(/\s+/g, " ").trim(), all = new Set(i.accepted_it.map(flat));
        for (const m of right.matchAll(/(?<![\p{L}'’])\p{L}+(?![\p{L}'’])/gu)) {
          const w = m[0].toLowerCase(), v = verbForms(w).find((x) => x.tense === "p") ?? pack.verbs?.verbs.flatMap((x) => x.tenses.presente.map((f, person) => ({ inf: x.inf, person, tense: "p" as const, f }))).find((x) => x.f.toLowerCase() === w);
          if (!v || w === "è" || nounOf(w) || (/^\p{Lu}/u.test(m[0]) && m.index > 0)) continue;
          const ends = SPANISH_ENDS[v.inf.slice(-3)]; if (!ends) continue;
          const bad = new Set([v.inf.slice(0, -3) + ends[v.person], w.replace(/(?:iamo|ate|ete|ite|ono|ano|[oiae])$/, "") + ends[v.person]]);
          for (const [n, x] of [...bad].entries()) {
            if (x === w) continue;
            const full = right.slice(0, m.index) + (/^\p{Lu}/u.test(m[0]) ? x[0].toUpperCase() + x.slice(1) : x) + right.slice(m.index + m[0].length), bare = full.replace(/^(?:Io|Tu|Lui|Lei|Noi|Voi|Loro) (\p{L})/u, (_x, c: string) => c.toUpperCase());
            for (const [r, t] of [[full, `calco${n}`], [bare, `calco${n} sin sujeto`]]) {
              const key = `${u.id}|${i.id}|${r}`; if (seen.has(key) || all.has(flat(r))) continue;
              seen.add(key); out.push({ k: `${u.id}|${i.id}`, r, t, it: right, es: i.source_es, de: w, a: x });
            }
          }
        }
      }
    }
    writeFileSync(process.env.BARRIDO_CALCOS!, JSON.stringify(out));
    expect(out.length).toBeGreaterThan(1500);
  }, 600_000);
});
