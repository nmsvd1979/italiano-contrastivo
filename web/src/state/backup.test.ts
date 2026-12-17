import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { BackupError, backupDue, exportBackup, parseBackup, restoreBackup } from "./backup";
import { newCard, review } from "./srs";
import { memoryStore, openStore, type Store } from "./store";

const NOW = new Date("2026-11-17T15:00:00.000Z");

async function filled(store: Store = memoryStore()) {
  const { card, log } = review(newCard({ kind: "error_code", ref: "ERR_AUX_ESSERE" }, "neutral", NOW), 3, NOW);
  await store.putCard(card);
  await store.addReviewLog(log);
  await store.putDay({ date: "2026-11-17", reviewsDone: 2, capsulesDone: ["cap_err_aux_essere"] });
  await store.putUnit({ unitId: "a1u01", done: { descubre: "2026-11-17" }, testBest: null, completed: false });
  await store.putCapsuleProgress({ capsuleId: "cap_err_aux_essere", phase: "retrieval", answers: { it_1: true, it_2: false } });
  return store;
}

describe("copia de seguridad", () => {
  it("exporta y restaura el mismo progreso en un almacén vacío", async () => {
    const a = await filled();
    const backup = parseBackup(JSON.stringify(await exportBackup(a, NOW)));
    const b = memoryStore();
    await restoreBackup(b, backup);
    expect(await b.allCards()).toEqual(await a.allCards());
    expect(await b.allLogs()).toEqual(await a.allLogs());
    expect(await b.allDays()).toEqual(await a.allDays());
    expect(await b.allUnits()).toEqual(await a.allUnits());
    expect(await b.allCapsuleProgress()).toEqual(await a.allCapsuleProgress());
  });
  it("con IndexedDB real también guarda y repone el avance de las cápsulas", async () => {
    const a = await filled(await openStore(`bk-a-${Math.random()}`));
    const backup = parseBackup(JSON.stringify(await exportBackup(a, NOW)));
    expect(backup.version).toBe(3);
    const b = await openStore(`bk-b-${Math.random()}`);
    await restoreBackup(b, backup);
    expect(await b.getCapsuleProgress("cap_err_aux_essere")).toEqual({ capsuleId: "cap_err_aux_essere", phase: "retrieval", answers: { it_1: true, it_2: false } });
    expect((await b.allLogs()).length).toBe(1);
  });
  it("si la restauración falla a mitad, el progreso anterior queda intacto", async () => {
    const a = await filled(await openStore(`bk-c-${Math.random()}`));
    const before = await exportBackup(a, NOW);
    // Un día con un valor que IndexedDB no puede guardar hace fallar la transacción después de haber borrado.
    const broken = { ...before, cards: [], logs: [], units: [], capsules: [], days: [{ date: "2026-11-18", reviewsDone: 0, capsulesDone: [], bad: () => 1 } as never] };
    await expect(restoreBackup(a, broken)).rejects.toBeTruthy();
    expect(await a.allCards()).toEqual(before.cards);
    expect(await a.allDays()).toEqual(before.days);
    expect(await a.allCapsuleProgress()).toEqual(before.capsules);
  });
  it("la copia lleva y repone el registro de respuestas por ejercicio; un día sin él (copia anterior) sigue valiendo", async () => {
    const a = await filled();
    await a.putDay({ date: "2026-12-17", reviewsDone: 0, capsulesDone: [], answers: [{ id: "it_cloze_s_1_ERR_X", t: "cloze", ok: false, s: 7.2 }, { id: "it_choice_s_1_ERR_X", t: "choice_l1_distractor", ok: true, s: 3, n: 3 }] });
    const b = memoryStore();
    await restoreBackup(b, parseBackup(JSON.stringify(await exportBackup(a, NOW))));
    expect((await b.getDay("2026-12-17")).answers).toEqual((await a.getDay("2026-12-17")).answers);
    expect((await b.getDay("2026-11-17")).answers).toBeUndefined();
  });
  it("acepta las copias antiguas (versión 1, sin cápsulas)", async () => {
    const old = JSON.stringify({ app: "italiano-contrastivo", version: 1, exportedAt: NOW.toISOString(), cards: [], logs: [], days: [{ date: "2026-11-17", reviewsDone: 1, capsulesDone: [] }] });
    const b = await filled();
    await restoreBackup(b, parseBackup(old));
    expect(await b.allCapsuleProgress()).toEqual([]);
    expect((await b.allDays()).length).toBe(1);
  });
  it("recuerda la copia a los 14 días de la última (o del primer día de uso)", () => {
    const now = new Date("2026-12-14T12:00:00");
    expect(backupDue(now, undefined, null)).toBe(false);
    expect(backupDue(now, undefined, new Date("2026-11-01T12:00:00"))).toBe(false);   // sin progreso no avisa
    expect(backupDue(now, "2026-12-10", null)).toBe(false);
    expect(backupDue(now, "2026-11-20", null)).toBe(true);
    expect(backupDue(now, "2026-11-20", new Date("2026-12-05T12:00:00"))).toBe(false);
    expect(backupDue(now, "2026-11-20", new Date("2026-11-30T12:00:00"))).toBe(true);
  });
  it("restaurar reemplaza lo que había, no lo duplica", async () => {
    const a = await filled();
    const backup = parseBackup(JSON.stringify(await exportBackup(a, NOW)));
    await restoreBackup(a, backup);
    expect((await a.allLogs()).length).toBe(1);
    expect((await a.allCards()).length).toBe(1);
  });
  it.each([
    ["no es JSON", "hola"],
    ["es de otra app", JSON.stringify({ app: "otra", version: 1, cards: [], logs: [], days: [] })],
    ["versión desconocida", JSON.stringify({ app: "italiano-contrastivo", version: 4, cards: [], logs: [], days: [] })],
    ["cápsula dañada", JSON.stringify({ app: "italiano-contrastivo", version: 2, cards: [], logs: [], days: [], capsules: [{ capsuleId: "c", phase: "otra", answers: {} }] })],
    ["tarjeta dañada", JSON.stringify({ app: "italiano-contrastivo", version: 1, cards: [{ id: "x" }], logs: [], days: [] })],
    ["día dañado", JSON.stringify({ app: "italiano-contrastivo", version: 1, cards: [], logs: [], days: [{ date: "ayer" }] })],
  ])("rechaza un archivo que %s", (_n, text) => expect(() => parseBackup(text)).toThrow(BackupError));
  it("un archivo inválido no borra el progreso (se valida antes de restaurar)", async () => {
    const a = await filled();
    expect(() => parseBackup("{")).toThrow(BackupError);
    expect((await a.allCards()).length).toBe(1);
  });
});
