import { useEffect, useLayoutEffect, useRef } from "react";

const go = (y: number) => { try { window.scrollTo(0, y); } catch { /* sin ventana */ } };
/** Listas a las que se vuelve: al regresar quedan donde estaban. Hoy no: ahí lo nuevo está arriba. */
const LIST = /^#\/(?:ruta|biblioteca|progreso|practica|modulo\/[^/]+)$/;

/**
 * Al cambiar de pantalla (cambia el hash) vuelve al inicio; en el primer render no toca el desplazamiento. Si se regresa a la lista de la que se
 * venía (con «atrás» o con «‹ Todo el camino»), queda donde estaba (docs/loop/ronda-17-disenador.md, menor 1).
 */
export function useScrollTop(hash: string): void {
  const previous = useRef(hash), trail = useRef<string[]>([hash]), places = useRef(new Map<string, number>());
  useEffect(() => {
    const note = () => places.current.set(previous.current, window.scrollY);
    window.addEventListener("scroll", note, { passive: true });
    return () => window.removeEventListener("scroll", note);
  }, []);
  useLayoutEffect(() => {
    if (previous.current === hash) return;
    previous.current = hash;
    const back = trail.current.lastIndexOf(hash), y = back >= 0 && LIST.test(hash) ? places.current.get(hash) ?? 0 : 0;
    trail.current = back >= 0 ? trail.current.slice(0, back + 1) : [...trail.current, hash];
    go(y);
    if (!y) return;
    // La lista puede tardar un instante en dibujarse entera: se insiste hasta llegar, y se deja en cuanto la persona se mueve o cambia de pantalla.
    let tries = 0, frame = 0;
    const stop = () => { cancelAnimationFrame(frame); for (const e of ["touchstart", "wheel", "keydown"]) window.removeEventListener(e, stop); };
    const again = () => { if (Math.abs(window.scrollY - y) < 2 || ++tries > 40) return stop(); go(y); frame = requestAnimationFrame(again); };
    for (const e of ["touchstart", "wheel", "keydown"]) window.addEventListener(e, stop, { passive: true });
    frame = requestAnimationFrame(again);
    return stop;
  }, [hash]);
}

/**
 * Cambiar de vista dentro de la misma pantalla (menú → escribir, preparación → prueba) también empieza arriba: «Escribir mi mensaje» se abría a media
 * página, con la consigna fuera de la vista (docs/loop/ronda-17-disenador.md, I1). Al volver a `home`, la lista queda donde estaba.
 */
export function useTopOn(view: unknown, home?: unknown): void {
  const shown = useRef(view), at = useRef(0);
  if (shown.current !== view && home !== undefined && shown.current === home) at.current = window.scrollY;   // aquí la lista todavía está dibujada
  useLayoutEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    go(home !== undefined && view === home ? at.current : 0);
  }, [view, home]);
}
