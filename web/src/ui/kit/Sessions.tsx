import type { ReactNode } from "react";
import { KIND_ICON, KIND_LABEL, type SessionKind } from "../../state/kinds";
import type { WeekRow } from "../../state/weekplan";
import { Icon, type IconName } from "./Icon";

/** La ventana de un tipo de sesión: su color y su icono. Hecha, se enciende (la misma luz que en la casa). */
export function KindTile({ kind, icon, done }: { kind: SessionKind; icon?: IconName; done?: boolean }) {
  return <span className="ktile" data-kind={kind} data-done={done || undefined} aria-hidden="true"><Icon name={icon ?? KIND_ICON[kind]} /></span>;
}

const ICON_OF: Record<string, IconName> = { escribir: "lapiz", reescribir: "lapiz", pareja: "pareja" };
export const rowIcon = (id: string): IconName | undefined => ICON_OF[id];

/** Cómo se reparte el tiempo de hoy: un tramo por sesión, tan ancho como sus minutos. Lo hecho queda encendido. */
export function TimeBar({ rows, spent = 0 }: { rows: WeekRow[]; spent?: number }) {
  const parts = [...(spent ? [{ id: "hecho", kind: "estudiar" as SessionKind, label: "Ya hecho", minutes: spent, done: true }] : []), ...rows];
  return (
    <div className="tbar" role="img" aria-label={`Reparto del tiempo: ${parts.map((p) => `${p.label}, ${p.minutes} min${p.done ? ", hecho" : ""}`).join("; ")}`}>
      {parts.map((p) => <span key={p.id} data-kind={p.kind} data-done={p.done || undefined} style={{ flexGrow: p.minutes }}><i />{p.minutes >= 4 ? p.minutes : ""}</span>)}
    </div>
  );
}

/** Las sesiones de hoy: un bloque por sesión, con su tipo, su duración y si toca ahora. */
export function SessionList({ rows, next, label }: { rows: WeekRow[]; next: number; label: string }) {
  return (
    <ol className="sessions" aria-label={label}>
      {rows.map((r, i) => {
        const state = r.done ? "done" : i === next ? "now" : "todo", open = !r.after || state !== "todo";
        const text: ReactNode = <><span className="kname">Sesión {i + 1}: {KIND_LABEL[r.kind]?.toLowerCase()}</span><b>{r.label}</b>{r.subtitle && <small>{r.subtitle}</small>}{!open && <small>Se abre al terminar la sesión anterior.</small>}</>;
        return (
          <li key={r.id} data-state={state} data-kind={r.kind}>
            <KindTile kind={r.kind} icon={rowIcon(r.id)} done={r.done} />
            {open ? <a className="stext" href={r.href}>{text}</a> : <span className="stext">{text}</span>}
            <span className="mins">{r.minutes} min</span>
            {state !== "todo" && <span className="sr">{state === "done" ? "hecho" : "toca ahora"}</span>}
          </li>
        );
      })}
    </ol>
  );
}
