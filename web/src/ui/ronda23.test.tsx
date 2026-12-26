/** Ronda 23 (docs/loop/ronda-23*.md). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import { lessonCalques, ownCalques } from "../state/ownCalques";
import { ownNotes } from "../state/ownNotes";
import type { VerbsDoc } from "../state/verbs";
import { readPack } from "../test/realPack";
import { italianOf, tongueOf } from "./kit/RulesContext";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), verbs: read("verbs.json") as VerbsDoc, readingWords: read("reading_words.json"), readings: read("readings.json") } as unknown as ContentPack & { verbs: VerbsDoc };
const own = (s: string) => ownNotes(s, pack.verbs, null, { tongue: tongueOf(pack), italian: italianOf(pack) }).join(" ");

describe("principiante, I1: «está» para decir dónde está algo es «è», no «sta»", () => {
  it.each(["Lo zaino está sulla sedia.", "Il libro está sul tavolo.", "Dove está il libro?", "Lo zaino está sotto il tavolo.", "Il libro está vicino al tavolo.", "Il gatto está dietro la porta.", "Marco está fuori.", "La penna está nello zaino.", "Il quaderno está lì."])("«%s»", (s) => {
    expect(own(s)).toContain("se dice «è»"); expect(own(s)).not.toContain("«sta»"); expect(own(s)).toContain("Dónde está algo");
  });
  it("con «bene» y el gerundio sigue siendo «stare»; sin nada detrás, las dos", () => {
    expect(own("Mia madre está bene.")).toContain("«sta»"); expect(own("Marco está mangiando.")).toContain("«sta»"); expect(own("Yo estoy.")).toContain("«sto» o «sono», según el caso");
  });
});

describe("principiante, menor 8: «el mio gatto» recibe un solo aviso", () => {
  it("«el» es «il», y no se pide otro artículo", () => { expect(own("El mio gatto è nero.")).toContain("«El» es español"); expect(own("El mio gatto è nero.")).not.toContain("il mio"); expect(own("Mio gatto è nero.")).toContain("il mio"); });
});

describe("barrido de «Ahora tú»: cada lección avisa de su propio error (docs/loop/ronda-23.md)", () => {
  const choices = (Object.values(pack.itemsByCode).flat() as { type: string; sentence_id?: string; target_error_codes?: string[]; options?: { text: string; correct: boolean }[] }[]).filter((i) => i.type === "choice_l1_distractor");
  const byId = new Map(pack.sentences.map((s) => [s.id, s]));
  it("ninguna frase correcta de la app sale marcada, ni con las reglas de su lección", () => {
    const wrong: string[] = [];
    for (const s of pack.sentences) for (const t of [s.it, ...(s.alt ?? [])]) for (const r of ownCalques(t)) wrong.push(`${t} [${r.bad} → ${r.good}]`);
    for (const u of pack.course!.units) for (const id of new Set(Object.values(u.parts).flat())) { const s = byId.get(id); if (s) for (const r of lessonCalques(s.it, u.codes)) wrong.push(`${u.id} ${s.it} [${r.bad} → ${r.good}]`); }
    expect(wrong).toEqual([]);
  });
  it("de los errores que la app pone como opción falsa, al menos el 85 % recibe aviso en el texto propio (era el 70 % o menos en diez lecciones)", () => {
    let n = 0, seen = 0; const low: string[] = [];
    for (const u of pack.course!.units) {
      if (u.codes[0].startsWith("ERR_VOC_")) continue;
      const ids = new Set([...u.parts.practica, ...u.parts.prueba]), all = new Set(choices.filter((i) => ids.has(i.sentence_id!) && u.codes.includes(i.target_error_codes?.[0] ?? "")).flatMap((i) => i.options!.filter((o) => !o.correct).map((o) => o.text)));
      const hit = [...all].filter((t) => ownNotes(t, pack.verbs, u.card?.trap, { codes: u.codes, rows: u.card?.rows, tongue: tongueOf(pack), italian: italianOf(pack) }).length).length;
      n += all.size; seen += hit;
      if (all.size && hit / all.size < 0.8) low.push(`${u.id} ${hit}/${all.size}`);
    }
    expect(seen / n).toBeGreaterThan(0.9);
    expect(low.filter((x) => !/^u(?:83|101)\s/.test(x))).toEqual([]);   // pasado o imperfecto y «Lei» o «tu»: la frase sola no dice cuál toca
  }, 60000);
  it.each([["A io piace il caffè.", "«a me»"], ["Lui se rade ogni mattina.", "«si»"], ["Ieri si ha svegliata tardi.", "«si è»"], ["Hai mai stato a Roma?", "«sei»"], ["Il gatto è sotto del tavolo.", "«sotto il»"], ["Il gatto è sotto della sedia.", "«sotto la»"], ["Mi mancano la mia famiglia.", "«manca»"], ["Lavoro da nove alle cinque.", "«dalle»"], ["Quando veda il lago, andrò a nuotare.", "«vedrò»"], ["Tu cantate bene.", "«canti»"], ["So tuo fratello.", "«conosco»"], ["Per che non vieni?", "«perché»"], ["Cerco a dormire.", "«cerco di»"], ["Io non capiamo.", "«capisco»"], ["Tutti noi faccio errori.", "«facciamo»"], ["Loro parlan di musica.", "«parlano»"], ["Io era a casa.", "«ero»"], ["Cerca di ti calmare.", "«di calmarti»"], ["Non fallo!", "«farlo»"], ["Io sto ubriaco.", "«sono»"], ["C'ha stato un incidente.", "«c'è»"]])("«%s»", (s, good) => { expect(own(s).toLowerCase()).toContain(good); });
  it.each(["Se parla greco, capirà.", "Mi piacciono il mare e la montagna.", "Mi piacciono un sacco.", "Parliamo a tu per tu.", "Ci abbiamo pensato molto.", "Non c'è che dire.", "Al di sotto della media.", "Per che ora prenoto?", "Le persone che ora sono qui.", "Mi è rimasto un euro.", "Vieni, se no ti arrabbi.", "Quanto ci si mette?", "In primo piano.", "Il fine settimana scorso.", "Non voglio vedere nessuno oggi.", "Siete mai state sposate?", "A tutti noi è piaciuto il film.", "Uno come te crede a tutto.", "Si sta ubriacando.", "Come ha saputo Tom che ero qui?", "Sono stanco per lo scrivere.", "Noi figli abbiamo cucinato.", "Ha nascosto le chiavi sotto dei fogli."])("no avisa en «%s»", (s) => { expect(ownCalques(s)).toEqual([]); });
});
