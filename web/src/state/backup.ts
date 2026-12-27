import type { Card } from "../generated/card";
import type { ReviewLog } from "../generated/review-log";
import { schemaValidator } from "../content/schemas";
import type { CapsuleProgress, DayProgress, LevelRecord, Store, UnitProgress } from "./store";

export const BACKUP_APP = "italiano-contrastivo";
/** Versión 2 agrega el avance dentro de las cápsulas; la 3, los resultados de nivel. Las copias 1 y 2 se siguen aceptando. */
export type Backup = { app: typeof BACKUP_APP; version: 1 | 2 | 3; exportedAt: string; cards: Card[]; logs: ReviewLog[]; days: DayProgress[]; units?: UnitProgress[]; capsules?: CapsuleProgress[]; levels?: LevelRecord[] };

export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BackupError";
  }
}

export async function exportBackup(store: Store, now: Date): Promise<Backup> {
  const [cards, logs, days, units, capsules, levels] = await Promise.all([store.allCards(), store.allLogs(), store.allDays(), store.allUnits(), store.allCapsuleProgress(), store.allLevels()]);
  return { app: BACKUP_APP, version: 3, exportedAt: now.toISOString(), cards, logs, days, units, capsules, levels };
}

const isDay = (d: unknown): d is DayProgress => {
  const x = d as DayProgress;
  return typeof x?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && Number.isInteger(x.reviewsDone) && x.reviewsDone >= 0
    && Array.isArray(x.capsulesDone) && x.capsulesDone.every((c) => typeof c === "string");
};

const isUnit = (u: unknown): u is UnitProgress => {
  const x = u as UnitProgress;
  return typeof x?.unitId === "string" && typeof x.completed === "boolean" && typeof x.done === "object" && x.done !== null
    && (x.testBest === null || typeof x.testBest === "number");
};

const isLevel = (l: unknown): l is LevelRecord => {
  const x = l as LevelRecord;
  const map = (v: unknown, ok: (e: unknown) => boolean) => v === undefined || (typeof v === "object" && v !== null && !Array.isArray(v) && Object.values(v).every(ok));
  const num = (v: unknown) => typeof v === "number" && Number.isFinite(v);
  return typeof x?.id === "string" && typeof x.date === "string" && (x.kind === "oficial" || x.kind === "diagnostico")
    && map(x.scores, (s) => typeof s === "object" && s !== null && Object.values(s).every(num)) && map(x.topics, (t) => Array.isArray(t) && t.length === 2 && t.every(num))
    && (x.checked === undefined || (Array.isArray(x.checked) && x.checked.every((c) => typeof c === "string")));
};

const PHASES = ["trigger", "explanation", "retrieval", "closing"];
const isCapsule = (c: unknown): c is CapsuleProgress => {
  const x = c as CapsuleProgress;
  return typeof x?.capsuleId === "string" && PHASES.includes(x.phase) && typeof x.answers === "object" && x.answers !== null
    && Object.values(x.answers).every((v) => typeof v === "boolean");
};

/** Valida el texto de una copia de seguridad entero antes de tocar nada; lanza BackupError con un mensaje claro. */
export function parseBackup(text: string): Backup {
  let data: Partial<Backup>;
  try {
    data = JSON.parse(text);
  } catch {
    throw new BackupError("El archivo no es una copia de seguridad válida.");
  }
  if (data?.app !== BACKUP_APP || (data.version !== 1 && data.version !== 2 && data.version !== 3) || !Array.isArray(data.cards) || !Array.isArray(data.logs) || !Array.isArray(data.days)) {
    throw new BackupError("El archivo no es una copia de seguridad de esta app.");
  }
  const card = schemaValidator("card");
  const log = schemaValidator("review-log");
  const badCard = data.cards.findIndex((c) => !card(c));
  if (badCard >= 0) throw new BackupError(`La tarjeta ${badCard + 1} de la copia está dañada; no se importó nada.`);
  if (data.logs.some((l) => !log(l))) throw new BackupError("Hay registros de repaso dañados en la copia; no se importó nada.");
  if (!data.days.every(isDay)) throw new BackupError("Hay días dañados en la copia; no se importó nada.");
  if (data.units !== undefined && !(Array.isArray(data.units) && data.units.every(isUnit))) throw new BackupError("Hay unidades dañadas en la copia; no se importó nada.");
  if (data.capsules !== undefined && !(Array.isArray(data.capsules) && data.capsules.every(isCapsule))) throw new BackupError("Hay cápsulas dañadas en la copia; no se importó nada.");
  if (data.levels !== undefined && !(Array.isArray(data.levels) && data.levels.every(isLevel))) throw new BackupError("Hay resultados de nivel dañados en la copia; no se importó nada.");
  return data as Backup;
}

/** Reemplaza el progreso actual por el de la copia (ya validada), en una sola transacción. */
export async function restoreBackup(store: Store, backup: Backup): Promise<void> {
  await store.replaceAll({ cards: backup.cards, logs: backup.logs, days: backup.days, units: backup.units ?? [], capsules: backup.capsules ?? [], levels: backup.levels ?? [] });
}

const LAST_KEY = "lastBackupAt";
/** Se anota al crear una copia, para recordarla en Hoy si pasa mucho tiempo. Vive en localStorage: si falla, no pasa nada. */
export function markBackup(now: Date): void {
  try { localStorage.setItem(LAST_KEY, now.toISOString()); } catch { /* sin almacenamiento: el aviso simplemente no se apaga */ }
}
export function lastBackup(): Date | null {
  try {
    const v = localStorage.getItem(LAST_KEY);
    return v ? new Date(v) : null;
  } catch {
    return null;
  }
}
export const BACKUP_REMINDER_DAYS = 14;
/** Hay que recordar la copia si hay progreso y la última (o el primer día de uso, si nunca hubo) tiene 14 días o más. */
export function backupDue(now: Date, firstDay: string | undefined, last: Date | null = lastBackup()): boolean {
  if (!firstDay) return false;   // sin progreso no hay nada que perder
  const since = last ?? new Date(`${firstDay}T00:00:00`);
  return (now.getTime() - since.getTime()) / 86_400_000 >= BACKUP_REMINDER_DAYS;
}
