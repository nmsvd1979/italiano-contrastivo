/** Título del resultado de una prueba según el porcentaje: aprobado (≥ umbral), «Casi» solo si quedó cerca (≥ 60 %), si no «Todavía no». */
export function resultTitle(correct: number, total: number, passed: boolean, passedTitle: string): string {
  if (passed) return passedTitle;
  return correct / Math.max(1, total) >= 0.6 ? "Casi" : "Todavía no";
}
