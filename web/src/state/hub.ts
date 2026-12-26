/**
 * De dónde se entró a una práctica: al salir se vuelve ahí. Repaso, prueba diferida e Italiano real se abren desde Hoy y desde Práctica extra, y
 * la × llevaba siempre a Hoy (docs/loop/ronda-14.md, barrido de pantallas).
 */
let last = "#/";
export const visited = (hash: string): void => { if (hash === "#/" || hash === "" || hash === "#") last = "#/"; else if (hash === "#/practicar") last = hash; };
export const hub = (): { href: string; label: string } => (last === "#/practicar" ? { href: last, label: "Volver a Práctica extra" } : { href: "#/", label: "Volver al camino" });
