/** «Leer en voz alta al corregir»: encendido por defecto (el oído aprende de oír la respuesta justo al verla). Se guarda solo en este dispositivo. */
const KEY = "italiano-contrastivo.readaloud";

export function loadReadAloud(): boolean {
  try { return localStorage.getItem(KEY) !== "0"; } catch { return true; }
}
export function saveReadAloud(on: boolean): void {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* sin almacenamiento: se aplica ahora pero no se recordará */ }
}
