import { useEffect, useRef } from "react";

/**
 * Lleva a la vista lo que toca ahora, justo encima de los botones fijos de abajo. Sin esto, en un diálogo largo quedaban a la vista los turnos ya
 * pasados y no la frase que había que decir (docs/loop/ronda-15-disenador.md, I1). También actúa si ese trozo crece (aparece el modelo o la IA contesta).
 */
export function useKeepInView<T extends HTMLElement>(key: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => {
      const box = el.getBoundingClientRect(), dock = document.querySelector(".actions-bottom")?.getBoundingClientRect().top ?? window.innerHeight;
      const below = box.bottom + 16 - dock, move = box.top - below < 12 ? box.top - 12 : below;   // si no cabe entero, manda el comienzo
      if (below > 0 || box.top < 12) window.scrollBy?.({ top: move, behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    if (typeof ResizeObserver === "undefined") { show(); return; }
    const watch = new ResizeObserver(show);   // avisa también al empezar a mirar
    watch.observe(el);
    return () => watch.disconnect();
  }, [key]);
  return ref;
}
