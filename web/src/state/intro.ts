/** «Antes de empezar»: una mini clase de lo que se va a practicar. Se muestra una vez por día y por tipo de tanda; se guarda solo en este dispositivo. */
const key = (kind: string, date: string) => `italiano-contrastivo.intro.${kind}.${date}`;

export function introSeen(kind: string, date: string): boolean {
  // En las pruebas la mini clase empieza apagada (las pantallas se prueban sin ella); la prueba de la mini clase la enciende con "0".
  try { const off = localStorage.getItem("italiano-contrastivo.intro.off"); return off === "1" || (off === null && import.meta.env?.MODE === "test") || localStorage.getItem(key(kind, date)) === "1"; } catch { return true; }
}
export function markIntroSeen(kind: string, date: string): void {
  try { localStorage.setItem(key(kind, date), "1"); } catch { /* sin almacenamiento: se mostrará de nuevo */ }
}
