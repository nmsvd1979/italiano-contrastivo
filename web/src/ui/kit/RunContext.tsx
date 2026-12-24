import { createContext, useContext } from "react";

/** Lo que los ejercicios necesitan saber del contexto: la explicación de «¿Por qué?» y si lo fallado volverá al final. */
export type Run = { why?: string; /** Se llama al mostrar la corrección o la confirmación (al comprobar), antes de «Continuar»: ahí se anota el primer intento. */ onCheck?: (correct: boolean) => void; /** El usuario declara correcta una respuesta que la app dio por mala («mi versión también es correcta»): la nota la cuenta como acierto. */ onOverride?: () => void; /** Prueba de una lección: si la forma enseñada está bien, el ejercicio cuenta aunque falle otra cosa de la frase. */ theme?: boolean; /** Enlace a la ficha de la unidad (solo en los pasos de una unidad). */ fichaHref?: string; requeue?: boolean; /** Práctica: tras fallar un ejercicio de escribir se da una pista y un segundo intento (la nota sigue contando solo el primero). */ retry?: boolean; /** Comodines de «mi versión también es correcta»: sin esto, ilimitados (práctica); en la prueba de unidad hay pocos. */ overrides?: { left: number; /** Cuántos había al empezar: 0 en el examen y la prueba final, donde nunca hubo comodín que gastar. */ total: number; use: () => void } };
const Ctx = createContext<Run>({});
export const RunProvider = Ctx.Provider;
export const useRun = () => useContext(Ctx);
