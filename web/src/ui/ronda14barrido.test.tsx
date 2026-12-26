/** Hallazgos del barrido de pantallas de la ronda 14 (docs/loop/ronda-14.md). */
import { memoryStore } from "../state/store";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hub, visited } from "../state/hub";
import { otherExternal, suggestExternal } from "../state/library";
import { drill, sameVerbForm, type VerbsDoc } from "../state/verbs";
import { personHint } from "../state/write";
import { WordRecall } from "./items/WordRecall";
import { VerbsScreen } from "./VerbsScreen";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const verbs = read("verbs.json") as VerbsDoc;
afterEach(cleanup);

describe("conjugar", () => {
  it("vale con el pronombre delante, y no con el de otra persona", () => {
    const vado = verbs.verbs.find((v) => v.inf === "andare")!.tenses.presente;
    ["io", "tu", "lui", "noi", "voi", "loro"].forEach((p, i) => expect(sameVerbForm(`${p} ${vado[i]}`, vado[i], i), p).toBe(true));
    expect(sameVerbForm("Lei va", "va", 2)).toBe(true);
    expect(sameVerbForm("tu vado", "vado", 0)).toBe(false);
  });
  it("«sei andato/a» vale como lo escribe la tabla, y el pronombre fija el género", () => {
    expect(sameVerbForm("sei andato/a", "sei andato/a", 1)).toBe(true);
    expect(sameVerbForm("lei è andata", "è andato/a", 2)).toBe(true);
    expect(sameVerbForm("lei è andato", "è andato/a", 2)).toBe(false);
    expect(sameVerbForm("lui è andata", "è andato/a", 2)).toBe(false);
  });
  it("succedere y piacere se preguntan en tercera persona", () => {
    const some = verbs.verbs.filter((v) => /^(?:succedere|piacere|costare)$/.test(v.inf));
    expect(some.length).toBeGreaterThan(1);
    for (let seed = 0; seed < 20; seed++) for (const p of drill(some, "presente", 6, seed, verbs.verbs)) expect([2, 5]).toContain(p.person);
  });
  it("se busca también por la forma conjugada, y el error de pronombre se explica", () => {
    render(<VerbsScreen store={memoryStore()} doc={verbs} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "capisco" } });
    fireEvent.click(screen.getByRole("button", { name: /^capire/ }));
    fireEvent.click(screen.getByRole("button", { name: /Practicar «capire»/ }));
    const input = screen.getByLabelText("La forma conjugada"), ask = document.querySelector(".ask .es")!.textContent!.split(" · ")[0];
    const i = verbs.persons.indexOf(ask), form = verbs.verbs.find((v) => v.inf === "capire")!.tenses.presente[i];
    fireEvent.change(input, { target: { value: `${i === 0 ? "tu" : "io"} ${form}` } });
    fireEvent.click(screen.getByText("Comprobar"));
    expect(screen.getByLabelText("Tu error").textContent).toContain("la forma está bien, pero va con");
  });
});

describe("repaso de palabras", () => {
  const word = (form: string, gloss_es: string, said: string) => {
    const onRate = vi.fn();
    render(<WordRecall lexeme={{ id: `w:${form}`, form, gloss_es } as never} onRate={onRate} />);
    fireEvent.change(screen.getByLabelText("Tu respuesta"), { target: { value: said } });
    fireEvent.click(screen.getByText("Comprobar"));
    return onRate;
  };
  it.each([["scusi", "disculpe (formal)", "mi scusi"], ["scusa", "disculpa", "scusami"], ["complimenti", "felicitaciones por un logro", "congratulazioni"], ["prego", "de nada", "di niente"], ["auguri", "felicitaciones por una fiesta", "tanti auguri"], ["arrivederci", "adiós", "arrivederla"]])("%s: «%s» acepta «%s» con ✓", (form, gloss, said) => {
    word(form, gloss, said);
    expect(document.querySelector(".feedback")!.getAttribute("data-state")).toBe("correct");
    expect(screen.getByText("También se dice así")).toBeTruthy();
    expect(screen.queryByText(/Tu error/)).toBeNull();
  });
  it("«también es válida» no se ofrece para lo que no es italiano ni para la misma palabra mal escrita", () => {
    for (const said of ["zzz", "grazzie"]) { word("grazie", "gracias", said); expect(screen.queryByText(/Mi respuesta también es válida/), said).toBeNull(); cleanup(); }
    word("grazie", "gracias", "ragazza");
    expect(screen.getByText(/Mi respuesta también es válida/)).toBeTruthy();
  });
});

it("«(usted = Lei)» no sale en lo que es de tú", () => {
  for (const [es, italian] of [["Te extraño tanto.", "Mi manchi così tanto."], ["Apaga la radio.", "Spegni la radio."], ["Apaga el motor.", "Spegni il motore."]]) expect(personHint(es, [italian]), es).toBe("");
  for (const [es, italian] of [["Deje de leer.", "Smetta di leggere."], ["Piense en mí.", "Pensi a me."], ["Baje de ahí.", "Scenda da lì."], ["Disculpe, ¿qué hora es?", "Scusi, che ore sono?"]]) expect(personHint(es, [italian]), es).toBe("(usted = Lei)");
});

it("«Prefiero otro recurso» tiene otro que ofrecer en cada nivel", () => {
  const doc = read("library.json"), all = doc.resources ?? doc;
  for (const level of ["A1", "A2", "B1"]) { const first = suggestExternal(all, level, "2026-12-25")!; const rest = otherExternal(all, level, first.id); expect(rest.length, level).toBeGreaterThan(0); expect(rest.some((r) => r.id === first.id)).toBe(false); }
});

it("al salir de una práctica se vuelve a donde se entró", () => {
  visited("#/practicar"); visited("#/repaso"); expect(hub().href).toBe("#/practicar");
  visited("#/"); visited("#/repaso"); expect(hub().href).toBe("#/");
});
