import { expect, it } from "vitest";
import { diagnose } from "./diagnose";
import { readItems } from "../test/realPack";
import { impossibleOrder } from "./order";

const w = (s: string) => s.split(" ");
it.each([
  ["lui ha mi aiutato a traslocare", "lui mi ha aiutato a traslocare"],
  ["abbiamo la lezione finito", "abbiamo finito la lezione"],
  ["il padre la barba rade si", "il padre si rade la barba"],
  ["non lo so di", "di lo non so"],
  ["treno un prendiamo", "prendiamo un treno"],
])("«%s» no existe", (mine, right) => expect(impossibleOrder(w(mine), w(right))).toBe(true));
it.each([
  ["ieri ho dormito", "ho dormito ieri"], ["i gatti hanno due occhi soltanto", "i gatti hanno soltanto due occhi"], ["ho sempre mangiato qui", "sempre ho mangiato qui"], ["solo cinquanta persone sono venute", "sono venute solo cinquanta persone"],
])("«%s» puede ser", (mine, right) => expect(impossibleOrder(w(mine), w(right))).toBe(false));
it("ningún orden atestiguado del paquete se da por imposible", () => {
  const bad = Object.values(readItems()).flat().flatMap((i) => (i.type === "reorder" ? (i.alt_answers ?? []).filter((a) => impossibleOrder(a, i.answer) || impossibleOrder(i.answer, a)).map((a) => a.join(" ") + " | " + i.answer.join(" ")) : []));
  expect(bad).toEqual([]);
});
it("con dos errores juntos se nombra primero la causa", () => {
  const d = diagnose("Ho capido mio errore.", "Ho capito il mio errore.");
  expect(d.join(" ")).toMatch(/-ito/); expect(d.join(" ")).toMatch(/Falta el artículo: «il»/);
});
