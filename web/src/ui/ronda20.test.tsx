/** Ronda 20 (docs/loop/ronda-20*.md). */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { setAiOff } from "../state/ai";
import { diagnose, lessonError, participleNote } from "../state/diagnose";
import { ruleItems } from "../state/steps";
import { typicalErrors } from "../state/typicalErrors";
import type { VerbsDoc } from "../state/verbs";
import { readPack } from "../test/realPack";
import { Cloze, clozeHint, type ClozeItem } from "./items/Cloze";
import { Write } from "./items/Write";
import { RunProvider } from "./kit/RunContext";
import { tongueOf } from "./kit/RulesContext";

type WriteItem = Parameters<typeof Write>[0]["item"];
const pack = { ...readPack(), verbs: JSON.parse(readFileSync("public/content/verbs.json", "utf8")) as VerbsDoc };
const tongue = tongueOf(pack);
beforeEach(() => { localStorage.clear(); setAiOff(false); });
afterEach(cleanup);
const why = (said: string, right: string, es: string) => [...diagnose(said, right, { verbs: pack.verbs, es, tongue }), ...typicalErrors(said, right, [right], { es, verbs: pack.verbs }).map((e) => e.kind)].join(" ");

describe("principiante", () => {
  it.each([["cravata", "cravatta"], ["gato", "gatto"], ["piato", "piatto"], ["contrato", "contratto"], ["cravada", "cravatta"], ["biglieto", "biglietto"]])("G1: «%s» no es un participio", (said, right) => {
    expect(participleNote(said, right, pack.verbs)).toBeUndefined();
    expect(lessonError(said, { target: right, verbs: pack.verbs }) ?? "").not.toContain("Participio");
  });
  it("los participios irregulares de verdad se siguen explicando", () => {
    expect(participleNote("aprito", "aperto", pack.verbs)).toContain("no sigue la regla");
    expect(participleNote("deludato", "deluso", pack.verbs)).toContain("no sigue la regla");
  });
  it.each([["la camisa", "la camicia", "camicia"], ["la bota", "lo stivale", "stivale"]])("I1: «%s» sin artículo se recuerda una vez y luego no cuenta", (es, right, bare) => {
    const item = { ...ruleItems(pack.course!.units.find((u) => u.id === "u31")!)[0], id: `word_u31_${bare}`, source_es: es, accepted_it: [right, bare] } as WriteItem;
    render(<Write item={item} onAnswer={() => {}} />);
    const type = (t: string) => { fireEvent.change(screen.getByRole("textbox"), { target: { value: t } }); fireEvent.click(screen.getByRole("button", { name: "Comprobar" })); };
    type(bare);
    expect(document.body.textContent).toContain("Falta el artículo: escríbelo delante");
    type(bare);
    expect(document.body.textContent).toContain(`con su artículo: «${right}»`);
    expect(document.body.textContent).not.toContain("¡Correcto!");
  });
  it("I1: con el artículo es correcto a la primera", () => {
    render(<Write item={{ ...ruleItems(pack.course!.units.find((u) => u.id === "u31")!)[0], id: "word_u31_camicia", source_es: "la camisa", accepted_it: ["la camicia", "camicia"] } as WriteItem} onAnswer={() => {}} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "la camicia" } }); fireEvent.click(screen.getByRole("button", { name: "Comprobar" }));
    expect(document.body.textContent).toContain("¡Correcto!");
  });
  it("I2: «maglia» y «maglione» no comparten traducción", () => {
    const w = Object.fromEntries(pack.course!.units.find((u) => u.id === "u31")!.words!.map((x) => [x.form, x.gloss]));
    expect(w.maglia).toContain("suéter fino"); expect(w.maglione).toBe("el suéter grueso");
  });
  it("I3: un tiempo que la ruta enseña más adelante trae su ayuda", () => {
    const all = JSON.parse(readFileSync("public/content/new_words.json", "utf8")) as Record<string, [string, string][]>;
    const help = (it: string) => all[pack.sentences.find((s) => s.it === it)!.id].map((x) => x.join(" = ")).join("; ");
    expect(help("Lui ha comprato molti libri in libreria.")).toContain("ha comprato = ha comprado");
    expect(help("Giocheremo a calcio dopo la scuola.")).toContain("jugaremos");
  });
  it("menores: la pista mira las dos últimas letras y «borso» es un error de género", () => {
    expect(clozeHint("borsa", "bolsa")).toContain("las letras del medio"); expect(clozeHint("mangiamo", "mangiate")).toContain("revisa el final");
    expect(why("Questo non è il mio borso.", "Questa non è la mia borsa.", "Este no es mi bolso.")).toContain("Género: en italiano es femenino");
  });
});

describe("diseñador", () => {
  const item = { id: "c1", type: "cloze", text: "Mi piacciono ___ libri.", answers: ["questi"], hint_es: "Me gustan estos libros.", requires_server: false, review_status: "validated", target_error_codes: ["ERR_VOC_X"] } as unknown as ClozeItem;
  const run = (ui: React.ReactNode) => render(<RunProvider value={{ retry: true } as never}>{ui}</RunProvider>);
  const type = (t: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value: t } });
  const tap = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  it("I1: la pista no cambia al corregir", () => {
    run(<Cloze item={item} onAnswer={() => {}} />); type("queste"); tap("Comprobar");
    const hint = screen.getByRole("status").textContent;
    type("questi");
    expect(screen.getByRole("status").textContent).toBe(hint);
  });
  it("I2: «Ver la respuesta» con la respuesta ya corregida no la marca mal, y un doble toque no gasta el intento", () => {
    run(<Cloze item={item} onAnswer={() => {}} />); type("queste"); tap("Comprobar"); tap("Comprobar");
    expect((screen.getByRole("button", { name: "Comprobar" }) as HTMLButtonElement).disabled).toBe(true);
    const names = screen.getAllByRole("button").map((b) => b.textContent);
    expect(names.indexOf("Ver la respuesta")).toBeLessThan(names.indexOf("Comprobar"));
    type("questi"); tap("Ver la respuesta");
    expect(document.body.textContent).toContain("¡Correcto!");
  });
  it("G1: la ayuda dice el sentido de la frase", () => {
    const all = JSON.parse(readFileSync("public/content/new_words.json", "utf8")) as Record<string, [string, string][]>;
    const help = (it: string) => Object.fromEntries(all[pack.sentences.find((s) => s.it === it)!.id]);
    expect(help("Vogliono cambiare la legge.").legge).toBe("ley"); expect(help("Ora lei è in pericolo.").ora).toBe("ahora"); expect(help("Anche se è giovane, è saggio.").saggio).toBe("sabio");
  });
});
