/** Ronda 9 del loop: si el español vale por dos personas y solo se acepta una, la consigna dice cuál (docs/loop/ronda-09-principiante.md, importante 1). */
import { expect, it } from "vitest";
import { personHint } from "./write";

it.each([
  ["Viven en una casa alquilada.", ["Loro vivono in una casa affittata.", "Vivono in una casa affittata."], "(ellos = loro)"],
  ["No quieren ir a Alemania.", ["Non vogliono andare in Germania.", "Loro non vogliono andare in Germania."], "(ellos = loro)"],
  ["No creo en su religión.", ["Io non credo nella sua religione."], "(su = de una sola persona)"],
  // Sin duda posible: no se añade nada
  ["Ellos viven aquí.", ["Loro vivono qui."], ""],
  ["Son las dos y cuarto.", ["Sono le due e un quarto."], ""],
  ["Faltan los archivos.", ["Mancano i file."], ""],
  ["Este es su perro (de ella).", ["Questo è il suo cane."], ""],
  ["Su casa es grande.", ["La sua casa è grande.", "La loro casa è grande."], ""],
  ["¡Muchas felicidades, Anna! (en su cumpleaños)", ["Tanti auguri, Anna!"], ""],
])("%s → %s", (es, it, hint) => expect(personHint(es, it as string[])).toBe(hint));
