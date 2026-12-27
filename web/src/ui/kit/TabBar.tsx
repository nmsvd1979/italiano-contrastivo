import { useEffect, useState } from "react";
import { Icon, type IconName } from "./Icon";

/** Lo que se hace fuera del orden del camino vive en «Practicar». */
const PRACTICE = ["#/practicar", "#/hablar", "#/conversar", "#/escribir", "#/biblioteca", "#/leer", "#/verbos", "#/fichas", "#/primeros-pasos", "#/transformar", "#/oido", "#/prueba-dictado"];

const TABS: { href: string; ico: IconName; label: string; match: (h: string) => boolean }[] = [
  { href: "#/", ico: "casa", label: "Camino", match: (h) => h === "#/" || h === "" || h === "#" || h.startsWith("#/ruta") || h.startsWith("#/ubicacion") || h.startsWith("#/unidad") || h.startsWith("#/modulo") },
  { href: "#/practicar", ico: "practicar", label: "Practicar", match: (h) => PRACTICE.some((p) => h.startsWith(p)) },
  { href: "#/progreso", ico: "progreso", label: "Progreso", match: (h) => h.startsWith("#/progreso") || h.startsWith("#/nivel") || h.startsWith("#/ajustes") || h.startsWith("#/acerca") },
];

/** Un campo donde se escribe (no casillas ni botones): con él enfocado, el teclado del teléfono está abierto. */
const isTyping = (el: Element | null) => el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !["checkbox", "radio", "button", "submit", "range"].includes(el.type));

/** Con el teclado abierto la barra se oculta: en el iPhone quedaba flotando sobre el teclado y tapaba el campo (revisión 2026-12-21). */
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(() => isTyping(document.activeElement));
  useEffect(() => {
    const update = () => { if (isTyping(document.activeElement)) setOpen(true); else setTimeout(() => setOpen(isTyping(document.activeElement)), 250); };   // al tocar un botón, el foco pasa a él antes de soltar: si la barra vuelve ahí, tapa el botón y el toque se pierde (docs/loop/ronda-14-disenador.md, menor 5)
    const onOut = () => setTimeout(() => setOpen(isTyping(document.activeElement)), 250);   // al pasar de un campo a otro, el foco llega un instante después; y si la barra vuelve antes de que termine el toque, el botón se mueve y el toque se pierde (docs/loop/ronda-08-disenador.md, I2)
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", onOut);
    return () => { document.removeEventListener("focusin", update); document.removeEventListener("focusout", onOut); };
  }, []);
  return open;
}

export function TabBar({ hash }: { hash: string }) {
  const keyboard = useKeyboardOpen();
  if (keyboard) return null;
  return (
    <nav className="tabbar" aria-label="Principal">
      {TABS.map((t) => (
        <a key={t.href} href={t.href} aria-current={t.match(hash) ? "page" : undefined}>
          <Icon name={t.ico} />{t.label}
        </a>
      ))}
    </nav>
  );
}

/** Pantallas de trabajo: sin menú ni distracciones. */
export const isFocusRoute = (hash: string) => /^#\/(unidad\/u\d+\/\w+|modulo\/(?:[ab][12]m|m)\d+\/(?:entrada|cierre|fluidez|texto\/\w+)|primeros-pasos\/|repaso|acento|debiles|diferida|real|escucha\/|pareja\/|habla\/|leer\/|capsula\/|conversar\/|ubicacion\/|hito\/)/.test(hash);
