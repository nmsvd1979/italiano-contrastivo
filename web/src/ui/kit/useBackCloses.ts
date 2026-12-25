import { useEffect, useRef } from "react";

let showing = 0;   // cuántas pantallas interiores hay abiertas
let undoing = false;   // el paso atrás lo está dando la app, no la persona
const inner = () => !!(window.history.state as { inner?: boolean } | null)?.inner;

/**
 * Una pantalla abierta dentro de otra sin cambiar de dirección (un diálogo de «Hablar», una tanda de verbos): el gesto de volver atrás la cierra, en
 * vez de sacarte de la sección entera (docs/loop/ronda-15-disenador.md, menor 8). Si se cierra con su botón, se quita también el paso del historial.
 */
export function useBackCloses(open: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => { latest.current = close; });
  useEffect(() => {
    if (!open) return;
    showing += 1;
    if (!inner()) window.history.pushState({ inner: true }, "");
    const pop = () => {
      if (inner()) return;
      if (undoing) window.history.pushState({ inner: true }, ""); else latest.current();   // se abrió otra mientras se cerraba la anterior: sigue abierta
    };
    window.addEventListener("popstate", pop);
    return () => {
      showing -= 1;
      window.removeEventListener("popstate", pop);
      setTimeout(() => {
        if (showing || !inner()) return;
        undoing = true;
        window.addEventListener("popstate", () => setTimeout(() => { undoing = false; }), { once: true });
        window.history.back();
      });
    };
  }, [open]);
}
