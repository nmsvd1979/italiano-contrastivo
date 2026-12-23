import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { ownTextProblem } from "./ownText";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const readings = read("readings.json") as NonNullable<ContentPack["readings"]>;
const pack = { sentences: read("sentences.json"), readings } as ContentPack;
const texts = readings.filter((r) => r.sentences.length >= 5 && r.id !== "rd_medici");   // rd_medici es una lista de apellidos y horarios

it("acepta el italiano de todas las lecturas y rechaza su traducción al español", () => {
  expect(texts.length).toBeGreaterThan(50);
  expect(texts.filter((r) => ownTextProblem(r.sentences.map((s) => s.it).join(" "), pack) !== null).map((r) => r.id)).toEqual([]);
  expect(texts.filter((r) => r.sentences.every((s) => s.es) && ownTextProblem(r.sentences.map((s) => s.es).join(" "), pack) !== "español").map((r) => r.id)).toEqual([]);
});
it("acepta italiano de principiante con errores", () => {
  expect(ownTextProblem("Io ho andato al mare con mia familia e abbiamo mangiato il pesce. Mi piace molto la spiagia perche e tranquila.", pack)).toBeNull();
});
it("nota la repetición y lo que no es ningún idioma; no molesta mientras se empieza a escribir", () => {
  expect(ownTextProblem("ciao pizza ".repeat(16), pack)).toBe("repetido");
  expect(ownTextProblem("asdf qwer zxcv tyui ghjk bnmo plok wert yuio", pack)).toBe("irreconocible");
  expect(ownTextProblem("El otro día", pack)).toBeNull();
});
it("palabras que existen en las dos lenguas no vuelven irreconocible una frase italiana", () => expect(ownTextProblem("Mi lavo la cara e mi vestisco alle otto", pack)).toBeNull());
