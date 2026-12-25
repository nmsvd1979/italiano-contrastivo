// La ubicación no vuelve a preguntar una frase cuya respuesta acaba de enseñar (docs/loop/ronda-14-disenador.md, I1).
import { describe, expect, it } from "vitest";
import { reserveParts } from "../content/load";
import { readPack } from "../test/realPack";
import { blockItems, DIAG_PER_MODULE, DIAG_PER_UNIT, moduleUnits, type DiagBlock } from "./diagnostico";

const pack = readPack();
reserveParts(pack.course, pack.sentences);
const sid = (i: unknown) => (i as { sentence_id: string }).sentence_id;

describe("ubicación: revisión lección por lección", () => {
  it.each([0, 1, 2])("con todos los módulos «a medias», ninguna frase sale dos veces en su módulo (intento %i)", (attempt) => {
    for (const module of pack.course.modules!) {
      const blocks: DiagBlock[] = [{ kind: "modulo", module }, ...moduleUnits(module, pack).map((unit) => ({ kind: "unidad" as const, module, unit }))];
      const seen = blocks.map((_, k) => blockItems(blocks.slice(0, k + 1), pack, attempt).map(sid));
      expect(seen[0].length, module.id).toBe(DIAG_PER_MODULE);
      seen.slice(1).forEach((s, k) => expect(s.length, `${module.id} lección ${k + 1}`).toBe(DIAG_PER_UNIT));
      expect(new Set(seen.flat()).size, module.id).toBe(seen.flat().length);
    }
  }, 60_000);
});
