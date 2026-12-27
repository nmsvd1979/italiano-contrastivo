import type { Card } from "../generated/card";
import type { ReviewLog } from "../generated/review-log";
import { schemaValidator } from "../content/schemas";

/** Cuánto tiempo hay hoy (minutos). Vale solo para ese día: al siguiente vuelve a 45. */
export type DayMinutes = 15 | 45 | 75;
/** «¿Lo lograste?» al cerrar los 30 minutos con la pareja: opinión propia, no una nota. */
export type Achieved = "no" | "ayuda" | "si";
/** Una sesión con la pareja: cuándo, segundos reales y el resultado. */
export type PartnerSessionLog = { at: string; seconds: number; achieved?: Achieved };
export type DayProgress = { /** Tiempo elegido hoy; ausente = 45. */ minutes?: DayMinutes; date: string; reviewsDone: number; capsulesDone: string[]; stepsDone?: string[]; /** Palabras nuevas abiertas hoy (cupo diario del repaso). */ newWords?: number; /** Tiempo activo del día por hebra (segundos). */ seconds?: Partial<Record<"entrada" | "foco" | "salida" | "fluidez", number>>; /** Primeros intentos del día por tema (código de error): aciertos y total. */ attempts?: Record<string, { ok: number; n: number }>; /** Prueba diferida de ese día: aciertos a la primera y total (una sola por día cuenta; si se repite, se suma). */ deferred?: { ok: number; n: number }; /** Lecturas libres («Leer más») terminadas ese día, con sus palabras. */ freeRead?: { id: string; words: number }[]; /** Primer intento de cada ejercicio hecho ese día, uno por uno (para medir qué ejercicios y qué tipos se fallan). */ answers?: ItemAnswer[] };
/** Un primer intento: ejercicio (`id`), tipo (`t`), si se acertó, segundos que tomó (`s`) y, al elegir, cuántas opciones tenía (`n`). Nombres cortos: se guarda uno por ejercicio hecho. */
export type ItemAnswer = { id: string; t: string; ok: boolean; s?: number; n?: number };
export type StepId = "descubre" | "palabras" | "lectura" | "capsula" | "practica" | "escucha" | "practica2" | "prueba" | "dilo";
/** Avance de una unidad: pasos hechos (fecha ISO), mejor nota de la prueba y si quedó completada. */
export type UnitProgress = {
  /** Examen de nivel a medias: lo entregado hasta ahora. Sin `score`, aún faltan lecturas; con `score`, faltan textos o la parte oral. */
  pendingExam?: { attempt: number; at: string; run?: { parts: import("./milestone").Part[]; answers: boolean[]; codes?: (string | null)[]; unsure?: boolean[] }; read?: { part: import("./milestone").Part; ok: boolean }[]; readDone?: number; score?: import("./milestone").MilestoneScore; texts: import("./milestone").TextResult[] };
  /** Último examen de nivel terminado, aprobado o no: la nota y las lecciones falladas, de más a menos. */
  lastExam?: { at: string; total: number; passed: boolean; missed: string[] };
  unitId: string;
  done: Partial<Record<string, string>>;   // pasos de la unidad, o de un módulo (id «mod:…»: entrada, salida, fluidez, cierre y las partes «salida:…»)
  testBest: number | null;
  completed: boolean;
  completedAt?: string;
  /** Veces que se rindió la prueba (de la lección, del Cierre o del hito): rota las frases para no repetir siempre las mismas. */
  tries?: number;
  /** Cómo se completó: con su prueba, saltada por la antigua prueba de ubicación, o comprobada con sus dos preguntas de la prueba corta. */
  mastery?: "prueba" | "ubicacion" | "comprobada";
  /** Lección que entra primero en el plan, y por qué: la fallaste en el examen, en la prueba corta o en un repaso. Se cierra al estudiarla. */
  wanted?: { at: string; by: "examen" | "prueba" | "repaso" };
  wantedDone?: string;
  /** Solo en «mod:…»: su nivel ya lo cubre el examen oficial y elegiste seguir en el siguiente. Sus lecciones quedan abiertas. */
  skipped?: string;
  /** Sesiones con la pareja de un módulo (solo en «mod:…»). No abren ni cierran nada. */
  sessions?: PartnerSessionLog[];
  /** La segunda práctica quedó opcional: la primera salió con 90 % o más al primer intento. Fallar la prueba lo quita. */
  practica2Optional?: boolean;
};
export type CapsuleProgress = {
  capsuleId: string;
  phase: "trigger" | "explanation" | "retrieval" | "closing";
  answers: Record<string, boolean>;
};

/** Lecciones que se partieron en dos (nueva → vieja): quien ya completó la vieja tiene hechas las nuevas, también al restaurar una copia antigua. */
const SPLIT: Record<string, string> = { u129: "u111", u130: "u111" };
const fromSplit = (id: string, old?: UnitProgress): UnitProgress | undefined => (old?.completed ? { ...old, unitId: id } : undefined);
export function withSplits(units: UnitProgress[]): UnitProgress[] {
  const byId = new Map(units.map((u) => [u.unitId, u]));
  return [...units, ...Object.keys(SPLIT).flatMap((id) => (byId.has(id) ? [] : fromSplit(id, byId.get(SPLIT[id])) ?? []))];
}

/** Todo el progreso de una vez: lo que guarda y repone la copia de seguridad. */
/**
 * Un resultado: el examen oficial (por habilidad; anotado a mano o leído del código del examen) o el resumen de una prueba de la app.
 * `scores`: puntos de 12 por nivel y habilidad. `topics`: fallos y total por tema. `checked`: lecciones de esos temas que ya comprobaste.
 * `lessons`: resultado de una prueba corta (`scope`: id del módulo o «examen»). `modules`: resumen de la antigua prueba de ubicación.
 */
export type LevelRecord = {
  id: string; date: string; kind: "oficial" | "diagnostico"; examen?: string; skills?: Record<string, string>;
  scores?: Record<string, Record<string, number>>; topics?: Record<string, [number, number]>; checked?: string[];
  scope?: string; lessons?: { sabe: number; por_estudiar: number };
  modules?: { sabe: number; a_medias: number; por_estudiar: number };
};
export type Snapshot = { cards: Card[]; logs: ReviewLog[]; days: DayProgress[]; units: UnitProgress[]; capsules: CapsuleProgress[]; levels?: LevelRecord[] };

export interface Store {
  getCard(id: string): Promise<Card | undefined>;
  putCard(c: Card): Promise<void>;
  allCards(): Promise<Card[]>;
  addReviewLog(l: ReviewLog): Promise<void>;
  allLogs(): Promise<ReviewLog[]>;
  getDay(date: string): Promise<DayProgress>;
  allDays(): Promise<DayProgress[]>;
  /** Borra tarjetas, registros, días y progreso de lecciones (solo para restaurar una copia de seguridad). */
  clearAll(): Promise<void>;
  putDay(d: DayProgress): Promise<void>;
  getUnit(id: string): Promise<UnitProgress | undefined>;
  putUnit(p: UnitProgress): Promise<void>;
  allUnits(): Promise<UnitProgress[]>;
  getCapsuleProgress(id: string): Promise<CapsuleProgress | undefined>;
  putCapsuleProgress(p: CapsuleProgress): Promise<void>;
  clearCapsuleProgress(id: string): Promise<void>;
  allCapsuleProgress(): Promise<CapsuleProgress[]>;
  /** Reemplaza todo el progreso en una sola transacción: si algo falla a mitad, queda el progreso anterior intacto. */
  replaceAll(s: Snapshot): Promise<void>;
  /** Resultados de nivel (examen oficial anotado y resúmenes del diagnóstico). */
  putLevel(l: LevelRecord): Promise<void>;
  allLevels(): Promise<LevelRecord[]>;
}

export class StoreUnavailableError extends Error {
  constructor(message = "No se puede guardar el progreso en este navegador.") {
    super(message);
    this.name = "StoreUnavailableError";
  }
}

/** Fecha local `YYYY-MM-DD` (la sesión del día cambia a medianoche local, no a medianoche UTC). */
export function localDate(now: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

const STORES = { cards: "id", logs: undefined, days: "date", capsules: "capsuleId", units: "unitId", levels: "id" } as const;

function open(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined" || !indexedDB) return reject(new StoreUnavailableError());
    let req: IDBOpenDBRequest;
    try {
      req = indexedDB.open(name, 3);
    } catch {
      return reject(new StoreUnavailableError());
    }
    req.onupgradeneeded = () => {
      // v3 agrega «levels»; las versiones anteriores no se tocan.
      for (const [store, keyPath] of Object.entries(STORES)) { // v1→v2 solo agrega lo que falta: no toca los datos existentes
        if (!req.result.objectStoreNames.contains(store)) req.result.createObjectStore(store, keyPath ? { keyPath } : { autoIncrement: true });
      }
    };
    req.onsuccess = () => {
      // Si otra pestaña con una versión nueva de la app pide actualizar la base, esta cierra su conexión en vez de bloquearla.
      req.result.onversionchange = () => req.result.close();
      resolve(req.result);
    };
    req.onerror = () => reject(new StoreUnavailableError());
    req.onblocked = () => reject(new StoreUnavailableError());
  });
}

const wrap = <T>(req: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

export async function openStore(name = "italiano-contrastivo"): Promise<Store> {
  const db = await open(name);
  const os = (store: keyof typeof STORES, mode: IDBTransactionMode = "readonly") => db.transaction(store, mode).objectStore(store);
  const checked = (schema: string, label: string, value: unknown) => {
    const v = schemaValidator(schema);
    if (!v(value)) throw new Error(`${label} no cumple el esquema.`);
  };
  return {
    getCard: (id) => wrap<Card | undefined>(os("cards").get(id)),
    async putCard(c) {
      checked("card", `La tarjeta ${c.id}`, c);
      await wrap(os("cards", "readwrite").put(c));
    },
    allCards: () => wrap<Card[]>(os("cards").getAll()),
    async addReviewLog(l) {
      checked("review-log", "El registro de repaso", l);
      await wrap(os("logs", "readwrite").add(l));
    },
    allLogs: () => wrap<ReviewLog[]>(os("logs").getAll()),
    async getDay(date) {
      return (await wrap<DayProgress | undefined>(os("days").get(date))) ?? { date, reviewsDone: 0, capsulesDone: [] };
    },
    allDays: () => wrap<DayProgress[]>(os("days").getAll()),
    async putDay(d) {
      await wrap(os("days", "readwrite").put(d));
    },
    async clearAll() {
      for (const name of Object.keys(STORES) as (keyof typeof STORES)[]) await wrap(os(name, "readwrite").clear());
    },
    getUnit: async (id) => (await wrap<UnitProgress | undefined>(os("units").get(id))) ?? (SPLIT[id] ? fromSplit(id, await wrap<UnitProgress | undefined>(os("units").get(SPLIT[id]))) : undefined),
    async putUnit(p) {
      await wrap(os("units", "readwrite").put(p));
    },
    allUnits: async () => withSplits(await wrap<UnitProgress[]>(os("units").getAll())),
    getCapsuleProgress: (id) => wrap<CapsuleProgress | undefined>(os("capsules").get(id)),
    async putCapsuleProgress(p) {
      await wrap(os("capsules", "readwrite").put(p));
    },
    async clearCapsuleProgress(id) {
      await wrap(os("capsules", "readwrite").delete(id));
    },
    allCapsuleProgress: () => wrap<CapsuleProgress[]>(os("capsules").getAll()),
    async putLevel(l) {
      await wrap(os("levels", "readwrite").put(l));
    },
    allLevels: () => wrap<LevelRecord[]>(os("levels").getAll()),
    async replaceAll(s) {
      for (const c of s.cards) checked("card", `La tarjeta ${c.id}`, c);
      for (const l of s.logs) checked("review-log", "El registro de repaso", l);
      const names = Object.keys(STORES) as (keyof typeof STORES)[];
      const tx = db.transaction(names, "readwrite");
      const done = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error ?? new Error("Se canceló la restauración."));
      });
      try {
        for (const n of names) tx.objectStore(n).clear();
        for (const c of s.cards) tx.objectStore("cards").put(c);
        for (const l of s.logs) tx.objectStore("logs").add(l);
        for (const d of s.days) tx.objectStore("days").put(d);
        for (const u of s.units) tx.objectStore("units").put(u);
        for (const c of s.capsules) tx.objectStore("capsules").put(c);
        for (const l of s.levels ?? []) tx.objectStore("levels").put(l);
      } catch (e) {
        tx.abort();   // un dato que IndexedDB no acepta: se deshace todo, también el borrado
        await done.catch(() => undefined);
        throw e;
      }
      await done;
    },
  };
}

/** Store en memoria: se usa cuando IndexedDB no está disponible (el progreso no sobrevive al cerrar la app). */
export function memoryStore(): Store {
  const cards = new Map<string, Card>();
  const logs: ReviewLog[] = [];
  const days = new Map<string, DayProgress>();
  const caps = new Map<string, CapsuleProgress>();
  const units = new Map<string, UnitProgress>();
  const levels = new Map<string, LevelRecord>();
  return {
    putLevel: async (l) => void levels.set(l.id, l),
    allLevels: async () => [...levels.values()],
    getUnit: async (id) => units.get(id) ?? fromSplit(id, units.get(SPLIT[id])),
    putUnit: async (p) => void units.set(p.unitId, p),
    allUnits: async () => withSplits([...units.values()]),
    getCard: async (id) => cards.get(id),
    putCard: async (c) => void cards.set(c.id, c),
    allCards: async () => [...cards.values()],
    addReviewLog: async (l) => void logs.push(l),
    allLogs: async () => [...logs],
    getDay: async (date) => days.get(date) ?? { date, reviewsDone: 0, capsulesDone: [] },
    allDays: async () => [...days.values()],
    putDay: async (d) => void days.set(d.date, d),
    clearAll: async () => {
      cards.clear();
      logs.length = 0;
      days.clear();
      caps.clear();
      units.clear();
      levels.clear();
    },
    getCapsuleProgress: async (id) => caps.get(id),
    putCapsuleProgress: async (p) => void caps.set(p.capsuleId, p),
    clearCapsuleProgress: async (id) => void caps.delete(id),
    allCapsuleProgress: async () => [...caps.values()],
    replaceAll: async (s) => {
      // Se arma todo aparte y se cambia al final: o entra la copia entera o no cambia nada.
      const next = { cards: new Map(s.cards.map((c) => [c.id, c])), days: new Map(s.days.map((d) => [d.date, d])), units: new Map(s.units.map((u) => [u.unitId, u])), caps: new Map(s.capsules.map((c) => [c.capsuleId, c])) };
      cards.clear(); next.cards.forEach((v, k) => cards.set(k, v));
      logs.length = 0; logs.push(...s.logs);
      days.clear(); next.days.forEach((v, k) => days.set(k, v));
      units.clear(); next.units.forEach((v, k) => units.set(k, v));
      caps.clear(); next.caps.forEach((v, k) => caps.set(k, v));
      levels.clear(); (s.levels ?? []).forEach((l) => levels.set(l.id, l));
    },
  };
}
