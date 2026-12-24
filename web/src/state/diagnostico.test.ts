import { describe, expect, it } from "vitest";
import { reserveParts, type CourseModule } from "../content/load";
import { readPack } from "../test/realPack";
import { classifyModule, DIAG_PER_MODULE, diagnosticItems, moduleUnits, shouldStopDiagnostic, unitsToMaster } from "./diagnostico";

describe("clasificación por módulo", () => {
  it("≥80 % sabe, <50 % por estudiar, lo de en medio a medias", () => {
    expect(classifyModule(5, 6)).toBe("sabe");      // 83 %
    expect(classifyModule(6, 6)).toBe("sabe");
    expect(classifyModule(4, 6)).toBe("a_medias");  // 67 %
    expect(classifyModule(3, 6)).toBe("a_medias");  // 50 %: no está por debajo del 50 %
    expect(classifyModule(2, 6)).toBe("por_estudiar"); // 33 %
    expect(classifyModule(0, 6)).toBe("por_estudiar");
  });
  it("un módulo sin preguntas no se puede medir: queda a medias", () => {
    expect(classifyModule(0, 0)).toBe("a_medias");
  });
});

describe("corte del diagnóstico", () => {
  it("se corta tras 3 módulos seguidos por estudiar, no antes", () => {
    expect(shouldStopDiagnostic(["por_estudiar", "por_estudiar"])).toBe(false);
    expect(shouldStopDiagnostic(["por_estudiar", "por_estudiar", "por_estudiar"])).toBe(true);
  });
  it("un módulo a medias o sabido en medio corta la racha", () => {
    expect(shouldStopDiagnostic(["por_estudiar", "a_medias", "por_estudiar", "por_estudiar"])).toBe(false);
    expect(shouldStopDiagnostic(["por_estudiar", "sabe", "por_estudiar", "por_estudiar"])).toBe(false);
  });
});

describe("preguntas de un módulo con contenido real", () => {
  const pack = readPack();
  reserveParts(pack.course, pack.sentences);   // igual que al cargar el contenido en la app
  const module = pack.course.modules!.find((m) => m.id === "m04")!;

  it("el módulo existe y sus unidades están en el paquete", () => {
    expect(moduleUnits(module, pack).length).toBe(module.units.length);
  });

  it("da 6 preguntas, sin frases repetidas, con producción (escribir desde el español) en la mitad", () => {
    const items = diagnosticItems(module, pack);
    expect(items.length).toBe(DIAG_PER_MODULE);
    const sids = items.map((i) => (i as { sentence_id?: string }).sentence_id);
    expect(new Set(sids).size).toBe(items.length);
    const production = items.filter((i) => i.type === "translate_es_it");
    expect(production.length).toBe(DIAG_PER_MODULE / 2);
  });

  it("la segunda vez salen otras frases, en todos los módulos", () => {
    const ids = (m: CourseModule, n: number) => diagnosticItems(m, pack, undefined, n).map((i) => (i as { sentence_id?: string }).sentence_id);
    const few: string[] = [];
    for (const m of pack.course.modules ?? []) {
      const [first, second] = [ids(m, 0), ids(m, 1)];
      expect(second, m.id).toHaveLength(first.length);
      const kept = second.filter((x) => first.includes(x)).length;
      if (kept) few.push(`${m.id}: ${kept}`);
    }
    expect(few).toEqual([]);
  });
  it("solo usa frases de reserva: lo que la práctica ya enseñó no se pregunta", () => {
    const units = moduleUnits(module, pack);
    const reserve = new Set(units.flatMap((u) => u.parts.reserva ?? []));
    for (const i of diagnosticItems(module, pack)) {
      expect(reserve.has((i as { sentence_id?: string }).sentence_id ?? "")).toBe(true);
    }
  });

  it("solo un módulo «sabe» marca sus unidades como dominadas", () => {
    expect(unitsToMaster(module, pack, "sabe").length).toBe(module.units.length);
    expect(unitsToMaster(module, pack, "a_medias")).toEqual([]);
    expect(unitsToMaster(module, pack, "por_estudiar")).toEqual([]);
  });
});
