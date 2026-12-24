import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { formErrors } from "./formErrors";

const S = JSON.parse(readFileSync("public/content/sentences.json", "utf8")) as { id: string; it: string; es: string; alt?: string[]; alt_ia?: string[] }[];
/** Las otras respuestas de cada frase son correctas: comparadas entre sí, sin saber que valen, casi nunca deben recibir un error seguro. */
it("no llama error a una respuesta que vale", () => {
  const bad: string[] = [];
  for (const s of S) {
    const all = [...new Set([s.it, ...(s.alt ?? []), ...(s.alt_ia ?? [])])];
    for (const x of all) for (const y of all) if (x !== y) for (const f of formErrors(x, y, [y])) bad.push(`${s.id} ${x} ⇄ ${y} → ${f.text}`);
  }
  if (process.env.VER) { const { writeFileSync } = require("node:fs") as typeof import("node:fs"); writeFileSync(process.env.VER, bad.join("\n")); }
  expect(bad.length).toBe(0);
}, 120_000);

/** Una muestra del barrido de gramática: la app decía «puede ser otra forma correcta o un error que no reconozco». */
it.each([
  ["Qualcuno conoscere la password?", "Qualcuno conosce la password?", "es el infinitivo"], ["Vive per studio.", "Vive per studiare.", "va el infinitivo"], ["Mi piace camminar.", "Mi piace camminare.", "termina en «-e»"], ["Non i piace il calcio.", "Non le piace il calcio.", "es un artículo"],
  ["Tengo trovato le chiavi.", "Ho trovato le chiavi.", "el pasado se hace con «avere»"], ["Tengo bisogno di una mappa.", "Ho bisogno di una mappa.", "«Tenere» es sujetar"], ["Questa sta la mia borsa.", "Questa è la mia borsa.", "casi siempre «essere»"], ["Le mani ho pulite?", "Le mani sono pulite?", ""],
  ["È pericolosa nuotare qui.", "È pericoloso nuotare qui.", "masculino singular"], ["Un film più bella della serie.", "Un film più bello della serie.", ""], ["Di questo incidenti.", "Di questo incidente.", "va masculino singular"], ["Sono arrivato a ritardo.", "Sono arrivato in ritardo.", "«in ritardo»"],
  ["Ha parlato il presidente.", "Ha parlato con il presidente.", "Falta la preposición «con»"], ["Mia madre sta comprendo una gonna.", "Mia madre sta comprando una gonna.", "gerundio"], ["Non riesco a sopporto quell'uomo.", "Non riesco a sopportare quell'uomo.", "infinitivo"],
])("%s", (said, ref, why) => { const found = formErrors(said, ref, [ref]); if (why) expect(found[0]?.text).toContain(why); });
it.each([["Vado in vacanze per due mesi.", "Vado in vacanza per due mesi."], ["Ho alcuni amici.", "Ho qualche amico."], ["Sono dovuta andare via.", "Ho dovuto andare via."], ["Dove sta tuo fratello?", "Dove è tuo fratello?"], ["In che mese sei nata?", "In che mese sei nato?"], ["Guardare le note a pagina dieci.", "Guarda le note a pagina dieci."]])("no afirma nada: %s", (said, ref) => expect(formErrors(said, ref, [ref])).toEqual([]));
