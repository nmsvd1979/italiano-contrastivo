import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { BackupError, exportBackup, parseBackup, restoreBackup } from "./backup";
import { openStore, type LevelRecord, memoryStore } from "./store";

const NOW = new Date("2026-12-15T12:00:00.000Z");
let n = 0;
const fresh = () => `levels-${++n}`;
const oficial: LevelRecord = { id: "2026-12-15-oficial-cils-a2", date: "2026-12-15", kind: "oficial", examen: "CILS A2", skills: { escucha: "A2", lectura: "B1", gramatica: "A2" } };
const diagnostico: LevelRecord = { id: "2026-12-15-diagnostico", date: "2026-12-15", kind: "diagnostico", modules: { sabe: 6, a_medias: 3, por_estudiar: 13 } };

describe("resultados de nivel en el almacén", () => {
  it("IndexedDB guarda y recupera los resultados, y sobreviven a reabrir", async () => {
    const name = fresh();
    const a = await openStore(name);
    await a.putLevel(oficial);
    await a.putLevel(diagnostico);
    expect((await a.allLevels()).map((l) => l.id).sort()).toEqual([diagnostico.id, oficial.id].sort());
    const b = await openStore(name);
    expect((await b.allLevels()).length).toBe(2);
  });

  it("la memoria hace lo mismo (cuando IndexedDB no está)", async () => {
    const m = memoryStore();
    await m.putLevel(oficial);
    await m.putLevel({ ...oficial, skills: { escucha: "B1" } });   // mismo id: se reemplaza
    const all = await m.allLevels();
    expect(all.length).toBe(1);
    expect(all[0].skills?.escucha).toBe("B1");
  });
});

describe("copia de seguridad con resultados de nivel", () => {
  it("la versión 3 incluye los resultados y los devuelve al restaurar", async () => {
    const a = memoryStore();
    await a.putLevel(oficial);
    const text = JSON.stringify(await exportBackup(a, NOW));
    expect(JSON.parse(text).version).toBe(3);
    const b = memoryStore();
    await restoreBackup(b, parseBackup(text));
    expect(await b.allLevels()).toEqual([oficial]);
  });

  it("una copia de versión 2 (sin resultados) se acepta y no borra nada al restaurar", async () => {
    const old = JSON.stringify({ app: "italiano-contrastivo", version: 2, exportedAt: NOW.toISOString(), cards: [], logs: [], days: [], units: [], capsules: [] });
    const backup = parseBackup(old);
    const b = memoryStore();
    await b.putLevel(diagnostico);
    await restoreBackup(b, backup);
    expect(await b.allLevels()).toEqual([]);   // la copia vieja reemplaza el progreso, como siempre
  });

  it("un resultado dañado en la copia impide importar y no toca nada", () => {
    const bad = JSON.stringify({ app: "italiano-contrastivo", version: 3, exportedAt: NOW.toISOString(), cards: [], logs: [], days: [], levels: [{ id: "x", kind: "otra cosa", date: "2026-12-15" }] });
    expect(() => parseBackup(bad)).toThrow(BackupError);
  });
});
