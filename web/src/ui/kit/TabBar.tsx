import { Icon, type IconName } from "./Icon";

/** Práctica extra (practicar, hablar, escribir, biblioteca, leer más) se abre desde Hoy: es su pestaña. */
const PRACTICE = ["#/practicar", "#/hablar", "#/escribir", "#/biblioteca"];

const TABS: { href: string; ico: IconName; label: string; match: (h: string) => boolean }[] = [
  { href: "#/", ico: "hoy", label: "Hoy", match: (h) => h === "#/" || h === "" || h === "#" || PRACTICE.some((p) => h.startsWith(p)) || h === "#/leer" },
  { href: "#/ruta", ico: "ruta", label: "Ruta", match: (h) => h.startsWith("#/ruta") || h.startsWith("#/unidad") || h.startsWith("#/modulo") },
  { href: "#/progreso", ico: "progreso", label: "Progreso", match: (h) => h.startsWith("#/progreso") || h.startsWith("#/ajustes") || h.startsWith("#/acerca") },
];

export function TabBar({ hash }: { hash: string }) {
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
export const isFocusRoute = (hash: string) => /^#\/(unidad\/u\d+\/\w+|modulo\/(?:[ab][12]m|m)\d+\/(?:entrada|cierre|fluidez|texto\/\w+)|repaso|debiles|diferida|real|habla\/|leer\/|capsula\/|conversar\/|ubicacion|hito\/)/.test(hash);
