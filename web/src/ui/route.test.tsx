import { moduleViews } from "../state/modules";
import { reserveParts } from "../content/load";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import type { ContentPack } from "../content/load";
import type { Item } from "../generated/item";
import { unitViews } from "../state/course";
import { reconstructionItems, testItems } from "../state/steps";
import { markStep, stepsFor } from "../state/course";
import { emptyProgress } from "../state/course";
import { finishModuleStep, finishStep, finishTest, placeUnits } from "../state/progress";
import { memoryStore } from "../state/store";
import { judgeDictation } from "./DictationItem";
import { fromItems, ItemRunner } from "./ItemRunner";
import { PlacementScreen } from "./PlacementScreen";
import { RouteScreen } from "./RouteScreen";
import { StepScreen } from "./StepScreen";
import { UnitScreen } from "./UnitScreen";

import { readItems } from "../test/realPack";
afterEach(cleanup);
const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { capsules: read("capsules.json"), itemsByCode: readItems(), lexemes: read("lexemes.json"), sentences: read("sentences.json"),
  manifest: read("manifest.json"), course: read("course.json") } as ContentPack;
const NOW = new Date("2026-11-17T12:00:00.000Z");
const U1 = pack.course.units[0].id; // el orden lo da course.json: no se fija «u01»
const U2 = pack.course.units[1].id;
const TOTAL = pack.course.units.filter((u) => !u.level.endsWith("+")).length; // las unidades opcionales no cuentan en el total

describe("dictado", () => {
  it.each([
    ["Ho fame.", "ho fame", "exact"],
    ["Io sono andato a casa.", "Io sono andato a casa", "exact"],
    ["È venuto ieri sera da noi.", "e venuto ieri sera da noi", "accent"],
    ["Mia sorella vive a Roma.", "Mia sorella vive a Romma", "near"],
    ["Mia sorella vive a Roma.", "Mia sorella vive a Madrid", "wrong"],
    ["Ho dormito bene.", "Ho dormido bene", "wrong"], ["Abbiamo finito la lezione.", "Abbiamo finido la lezione", "wrong"], ["Scusi, dov'è il bagno?", "Scusa, dov'è il bagno?", "wrong"],   // la letra que se enseña no es una errata
    ["Ho fame.", "Ho sete", "wrong"], // frases cortas no admiten «casi»
  ])("%s ← «%s» = %s", (target, typed, v) => expect(judgeDictation(typed, target)).toBe(v));
});

describe("ItemRunner", () => {
  const cloze = (n: number): Item => ({ id: `z${n}`, type: "cloze", text: "Io ___ fame.", answers: ["ho"], requires_server: false, review_status: "validated" }) as unknown as Item;
  const answerCloze = (text: string) => {
    fireEvent.change(screen.getByLabelText("Respuesta"), { target: { value: text } });
    fireEvent.click(screen.getByText("Comprobar"));
    const see = screen.queryByText("Ver la respuesta"); if (see) fireEvent.click(see);   // en la práctica el primer fallo da una pista
    fireEvent.click(screen.getByText("Continuar"));
  };
  it("lo fallado vuelve una vez y la nota cuenta solo el primer intento", async () => {
    let result: { correct: number; total: number; answers: boolean[] } | null = null;
    render(<ItemRunner items={fromItems([cloze(1), cloze(2)])} requeueWrong onFinish={(r) => (result = r)} />);
    expect(screen.getByText("1 / 2")).toBeTruthy();
    answerCloze("ho");       // 1.º correcto
    answerCloze("hai");      // 2.º falla → vuelve
    expect(screen.getByText("Repaso 1 / 1")).toBeTruthy();
    answerCloze("hai");      // falla otra vez: no vuelve de nuevo
    await waitFor(() => expect(result).not.toBeNull());
    expect(result).toEqual({ correct: 1, total: 2, answers: [true, false] });
  });
  it("sin requeue no repite", async () => {
    let result: { total: number } | null = null;
    render(<ItemRunner items={fromItems([cloze(1)])} onFinish={(r) => (result = r)} />);
    answerCloze("hai");
    await waitFor(() => expect(result).not.toBeNull());
    expect(screen.queryByText(/de 2/)).toBeNull();
  });
});

describe("persistencia de la ruta", () => {
  it("un paso hecho queda guardado y cuenta en el día; repetirlo no cambia la fecha", async () => {
    const store = memoryStore();
    const p = await finishStep(store, U1, "descubre", NOW);
    const again = await finishStep(store, U1, "descubre", new Date("2026-11-18T12:00:00.000Z"));
    expect(again.done.descubre).toBe(p.done.descubre);
    expect((await store.getDay("2026-11-17")).stepsDone).toEqual([`${U1}:descubre`]);
  });
  it("aprobar la prueba desbloquea la siguiente unidad; reprobar no", async () => {
    const store = memoryStore();
    expect((await finishTest(store, U1, 7, 10, NOW)).passed).toBe(false);
    expect(unitViews(pack.course, await store.allUnits())[0].state).toBe("current");
    expect((await finishTest(store, U1, 9, 10, NOW)).passed).toBe(true);
    const v = unitViews(pack.course, await store.allUnits());
    expect(v[0].state).toBe("completed");
    expect(v[1].state).toBe("current");
  });
  it("la ubicación completa las unidades dominadas y crea su tarjeta de repaso una sola vez", async () => {
    const store = memoryStore();
    await placeUnits(store, [pack.course.units[0]], NOW);
    await placeUnits(store, [pack.course.units[0]], NOW);
    expect((await store.allCards()).map((c) => c.id)).toEqual([`error_code:${pack.course.units[0].codes[0]}`]);
    expect((await store.allLogs()).length).toBe(1);
    expect((await store.allUnits())[0].mastery).toBe("comprobada");
  });
});

describe("prueba corta de un módulo", () => {
  const first = pack.course.modules!.find((m) => m.units.length > 0)!;
  /** Contesta bien todo, salvo las posiciones de `miss` («No lo sé»). */
  const run = async (store: ReturnType<typeof memoryStore>, miss: number[] = []) => {
    const { answerRight } = await import("../test/answerItem");
    const { checkItems, moduleUnits } = await import("../state/diagnostico");
    reserveParts(pack.course, pack.sentences);   // igual que al cargar el contenido en la app
    localStorage.clear();
    const { items } = checkItems(moduleUnits(first, pack), pack);
    render(<PlacementScreen pack={pack} store={store} scope={first.id} />);
    fireEvent.click(await screen.findByText(`Empezar, ${items.length} preguntas`));
    for (const [k, item] of items.entries()) {
      if (miss.includes(k)) { fireEvent.click(await screen.findByText("No lo sé")); fireEvent.click(await screen.findByText(/^(Continuar|Seguir)/)); }
      else await answerRight(item);
    }
    await screen.findByText(/por estudiar, /);
  };
  it("todo bien: las lecciones quedan comprobadas y el módulo NO se salta", async () => {
    const store = memoryStore();
    await run(store);
    await waitFor(async () => expect((await store.allLevels()).length).toBe(1));
    const units = await store.allUnits();
    expect(units.map((u) => u.unitId).sort()).toEqual([...first.units].sort());
    expect(units.every((u) => u.mastery === "comprobada")).toBe(true);
    const m = moduleViews(pack.course, units, false).modules[0];
    expect([m.state, m.next, m.byPlacement]).toEqual(["current", "entrada", false]);
  });
  it("una sola respuesta mala deja esa lección por estudiar, y solo esa", async () => {
    const store = memoryStore();
    await run(store, [1]);
    await waitFor(async () => expect((await store.allLevels()).length).toBe(1));
    expect((await store.allUnits()).map((u) => u.unitId).sort()).toEqual(first.units.slice(1).sort());
    expect((await store.allLevels())[0]).toMatchObject({ kind: "diagnostico", scope: first.id, lessons: { sabe: first.units.length - 1, por_estudiar: 1 } });
    expect(screen.getByText("Acertaste una sola.")).toBeTruthy();
  });
});

describe("pantallas de la ruta con el contenido real", () => {
  it("la ruta muestra completada, actual, bloqueada y próximamente con su razón", async () => {
    const store = memoryStore();
    await finishTest(store, U1, 10, 10, NOW);
    render(<RouteScreen views={unitViews(pack.course, await store.allUnits())} pack={pack} />);
    expect(screen.getByText(new RegExp(`1 de ${TOTAL} lecciones completadas`))).toBeTruthy();
    expect(screen.getByText("Completada")).toBeTruthy();
    expect(screen.getByText(/Siguiente: (Palabras|Ejemplos)/)).toBeTruthy();
    expect(screen.getAllByText("Se abre al completar la anterior").length).toBe(TOTAL - 2);
    expect(screen.getByText(pack.course.planned.find((x) => x.level === "A1")!.title)).toBeTruthy(); // la primera unidad A1 aún «próximamente»
    expect(screen.getAllByText(/próximamente/).length).toBe(pack.course.planned.length);
  });
  it("la unidad lista sus pasos en una tira y solo ofrece entrar al siguiente", async () => {
    const views = unitViews(pack.course, []);
    render(<UnitScreen view={views[0]} pack={pack} />);
    for (const s of ["Ejemplos", "Regla", "Práctica", "Ahora tú", "Prueba"]) expect(screen.getAllByText(new RegExp(`^${s}`)).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /^Seguir con / }).length).toBe(1);
  });
  it("un paso que no toca todavía no se abre", async () => {
    render(<StepScreen unitId={U1} step="prueba" pack={pack} store={memoryStore()} />);
    expect(await screen.findByText(/Todavía no puedes hacer este paso/)).toBeTruthy();
  });
  it("una unidad bloqueada tampoco", async () => {
    render(<StepScreen unitId={U2} step="descubre" pack={pack} store={memoryStore()} />);
    expect(await screen.findByText(/Todavía no puedes hacer este paso/)).toBeTruthy();
  });
});

describe("flujo completo de una unidad en la interfaz", () => {
  const solve = async (item: Item) => {
    if (item.type === "choice_l1_distractor") {
      const good = (item as unknown as { options: { text: string; correct: boolean }[] }).options.find((o) => o.correct)!.text;
      fireEvent.click(await screen.findByText(good));
    } else if (item.type === "cloze") {
      fireEvent.change(await screen.findByLabelText("Respuesta"), { target: { value: (item as unknown as { answers: string[] }).answers[0] } });
      fireEvent.click(screen.getByText("Comprobar"));
    } else {
      await screen.findByText("Comprobar");
      for (const t of (item as unknown as { answer: string[] }).answer) {
        const btn = [...document.querySelectorAll(".bank button")].find((b) => b.textContent === t && !(b as HTMLButtonElement).disabled)!;
        fireEvent.click(btn);
      }
      fireEvent.click(screen.getByText("Comprobar"));
    }
    fireEvent.click(await screen.findByText("Continuar"));
  };

  it("Ejemplos: tarjetas y preguntas de significado llevan directo al paso que sigue, sin escribir nada", async () => {
    const store = memoryStore();
    await finishModuleStep(store, pack.course.modules![0].id, "entrada", NOW);   // la Entrada del módulo abre sus lecciones
    for (const s of stepsFor(pack.course.units[0])) { if (s === "descubre") break; await finishStep(store, U1, s, NOW); }   // lo que va antes (Palabras, si la lección las tiene)
    render(<StepScreen unitId={U1} step="descubre" pack={pack} store={store} />);
    for (let i = 0; i < 4; i++) fireEvent.click(await screen.findByText("Siguiente"));
    for (let q = 0; q < 2; q++) {
      const first = (await screen.findAllByRole("button")).find((b) => b.closest("ul.options"))!;
      fireEvent.click(first);
      fireEvent.click(screen.getByText(/Continuar|Terminar/));
    }
    const steps = stepsFor(pack.course.units[0]);
    await waitFor(() => expect(location.hash).toBe(`#/unidad/${U1}/${steps[steps.indexOf("descubre") + 1]}`));
    expect(document.querySelector("input, textarea")).toBeNull();
    expect((await store.getUnit(U1))?.done.descubre).toBeTruthy();
  });

  it("reprobar la prueba muestra la nota, no «Todavía no puedes hacer este paso»", async () => {
    const store = memoryStore();
    let p = emptyProgress(U1);
    for (const s of stepsFor(pack.course.units[0]).filter((x) => x !== "prueba")) p = markStep(p, s, NOW);
    await store.putUnit(p);
    render(<StepScreen unitId={U1} step="prueba" pack={pack} store={store} />);
    for (let i = 0; i < testItems(pack.course.units[0], pack).length; i++) {
      fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: "zzz" } });
      fireEvent.click(screen.getByText("Comprobar"));
      fireEvent.click(await screen.findByText("Continuar"));
    }
    expect(await screen.findByLabelText(/^0 de \d+ a la primera/)).toBeTruthy();
    await new Promise((r) => setTimeout(r, 50));   // la pantalla vuelve a leer el progreso tras guardar: la nota debe seguir ahí
    expect(screen.queryByText(/Todavía no puedes hacer este paso/)).toBeNull();
    expect(screen.getByLabelText(/^0 de \d+ a la primera/)).toBeTruthy();
  });

  it("Prueba contestada bien: completa la unidad y avisa que se abrió la siguiente", async () => {
    const store = memoryStore();
    let p = emptyProgress(U1);
    for (const s of stepsFor(pack.course.units[0]).filter((x) => x !== "prueba")) p = markStep(p, s, NOW);
    await store.putUnit(p);
    const unit = pack.course.units[0];
    render(<StepScreen unitId={U1} step="prueba" pack={pack} store={store} />);
    for (const item of testItems(unit, pack)) {
      fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: (item as unknown as { accepted_it: string[] }).accepted_it[0] } });
      fireEvent.click(screen.getByText("Comprobar"));
      fireEvent.click(await screen.findByText("Continuar"));
    }
    await screen.findByText("Lección completada");
    expect(screen.getByLabelText("Lo que ya puedes decir").querySelectorAll("li").length).toBeGreaterThan(0);
    const next = pack.course.units[1];
    await waitFor(() => expect(screen.getByRole("link", { name: new RegExp("^Siguiente: ") }).getAttribute("href")).toBe(`#/unidad/${next.id}`));
    const views = unitViews(pack.course, await store.allUnits());
    expect(views[0].state).toBe("completed");
    expect(views[1].state).toBe("current");
  });

  it("Prueba contestada mal: no completa, pide volver a la práctica y conserva lo demás", async () => {
    const store = memoryStore();
    let p = emptyProgress(U1);
    for (const s of stepsFor(pack.course.units[0]).filter((x) => x !== "prueba")) p = markStep(p, s, NOW);
    await store.putUnit(p);
    render(<StepScreen unitId={U1} step="prueba" pack={pack} store={store} />);
    for (let i = 0; i < testItems(pack.course.units[0], pack).length; i++) {
      fireEvent.change(await screen.findByLabelText("Tu traducción"), { target: { value: "zzz" } });
      fireEvent.click(screen.getByText("Comprobar"));
      fireEvent.click(await screen.findByText("Continuar"));
    }
    await screen.findByText("Todavía no");
    const saved = await store.getUnit(U1);
    expect(saved?.completed).toBe(false);
    expect(saved?.done.practica).toBeUndefined();
    expect(saved?.done.descubre).toBeTruthy();
  });
});
