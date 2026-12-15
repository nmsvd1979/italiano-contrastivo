/** Minutos objetivo por unidad (modelo a priori del plan 2026-11-19, no medido): cada unidad ≈ 1 h. El tiempo REAL se mide en `DayProgress.seconds` y se compara con la referencia de `course.json` (`ref_hours`). */
export const TARGET_MINUTES = { descubre: 7, palabras: 5, lectura: 10, capsula: 4, practica: 10, escucha: 12, practica2: 10, prueba: 4 } as const;
export const UNIT_TARGET_MINUTES = Object.values(TARGET_MINUTES).reduce((a, b) => a + b, 0); // 62 de pasos (las unidades de vocabulario suman «Palabras»; sin lista: 57) + ficha y repaso de la sesión ≈ 60
/** Objetivo histórico de la fase A1 (cuando eran 48 unidades). La app ya no lo muestra: la referencia de horas por nivel es `ref_hours` en `course.json`. */
export const A1_TARGET_HOURS = 50;
export const MIN_SENTENCES_TARGET = 40; // oraciones validadas con audio por unidad
/** Referencia diaria de estudio: 30 min de tiempo activo (sube desde 15 min: B2 en 18–24 meses pide ≈ 50–65 min al día). Es una guía: no bloquea ni cambia el plan. */
export const DAILY_MIN_SECONDS = 30 * 60;
