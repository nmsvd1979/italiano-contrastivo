import type { IconName } from "../ui/kit/Icon";
import type { ModuleNext } from "./modules";

/** Los seis tipos de sesión. Cada uno tiene un nombre, un color y un icono, los mismos en Camino, en el módulo y en Practicar (DESIGN.md). */
export type SessionKind = "repasar" | "entender" | "estudiar" | "producir" | "soltura" | "prueba";
export const KIND_LABEL: Record<SessionKind, string> = { repasar: "Repasar", entender: "Entender", estudiar: "Estudiar", producir: "Producir", soltura: "Soltura", prueba: "Prueba" };
export const KIND_HELP: Record<SessionKind, string> = {
  repasar: "recordar lo que ya viste, antes de olvidarlo", entender: "oír y leer italiano", estudiar: "palabras y reglas nuevas",
  producir: "hablar y escribir por tu cuenta", soltura: "decir lo que ya sabes, más rápido", prueba: "comprobar qué quedó",
};
export const KIND_ICON: Record<SessionKind, IconName> = { repasar: "practicar", entender: "oido", estudiar: "biblioteca", producir: "mic", soltura: "racha", prueba: "prueba" };
export const STAGE_KIND: Record<ModuleNext, SessionKind> = { entrada: "entender", capsulas: "estudiar", textos: "entender", salida: "producir", fluidez: "soltura", cierre: "prueba" };
