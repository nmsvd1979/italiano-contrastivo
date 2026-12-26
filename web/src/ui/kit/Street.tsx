import type { ReactNode } from "react";
import type { ModuleView } from "../../state/modules";

/**
 * La calle (diseño aprobado el 2026-12-26, ver DESIGN.md): cada módulo es una casa, cada lección una ventana y cada etapa del módulo, un arco de la planta
 * baja. Se dibuja con el avance real: 0 cerrada, 1 la que toca ahora (abierta), 2 hecha (con la luz encendida).
 */
export type Light = 0 | 1 | 2;
export type House = { index: number; lessons: Light[]; arches: Light[] };

const WALLS = ["#c4a06d", "#a9b0a4", "#b98474", "#cdbb9c", "#8f9dab", "#c08d62", "#b7a7a0", "#b5705a", "#c9b184", "#96a390", "#ad8c8f", "#c7a27c"];
const SHUTTERS = ["#44594f", "#5d4b40", "#3f5266"];
const STONE = "#e4d8c6", WOOD = "#5b4638", IRON = "#20242f";

export const houseOf = (v: ModuleView): House => {
  const all = v.state === "completed";
  return {
    index: v.index,
    lessons: v.units.map((u) => (all || u.state === "completed" ? 2 : v.state === "current" && v.next === "capsulas" && u.state === "current" && u.next ? 1 : 0)),
    arches: v.steps.filter((s) => s.id !== "capsulas").map((s) => (all || s.done ? 2 : v.state === "current" && v.next === s.id ? 1 : 0)),
  };
};
/** Casa vecina cuando solo se conoce el módulo en curso: la anterior, encendida; la siguiente, cerrada. */
const neighbour = (index: number, light: Light): House => ({ index, lessons: Array<Light>(6).fill(light), arches: Array<Light>(3).fill(light) });

const Defs = () => (
  <defs>
    <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1"><stop stopColor="var(--sky-1)" /><stop offset=".55" stopColor="var(--sky-2)" /><stop offset="1" stopColor="var(--sky-3)" /></linearGradient>
    <linearGradient id="st-fall" x1="0" y1="0" x2="1" y2=".25"><stop stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#1b1830" stopOpacity=".2" /></linearGradient>
    <linearGradient id="st-lit" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#ffe3a3" /><stop offset="1" stopColor="#dd9640" /></linearGradient>
    <radialGradient id="st-halo"><stop stopColor="#ffcf7a" stopOpacity=".5" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
  </defs>
);

/** Ventana centrada en x y apoyada en y. */
function Window({ x, y, w, h, light, shutter, fresh }: { x: number; y: number; w: number; h: number; light: Light; shutter: string; fresh?: boolean }) {
  const l = x - w / 2, t = y - h, leaf = w * 0.52;
  const louvre = (a: number, b: number) => {
    let d = "";
    for (let q = t + h * 0.07; q < y - 1; q += h * 0.075) d += `M${a + b * 0.14} ${q}h${b * 0.72}`;
    return <g key={a}><rect x={a} y={t} width={b} height={h} fill={shutter} /><path d={d} stroke="#000" strokeOpacity=".28" strokeWidth={h * 0.022} /></g>;
  };
  return (
    <g>
      <rect x={l - w * 0.12} y={t - h * 0.1} width={w * 1.24} height={h * 1.1} fill="#efe6d8" opacity=".55" />
      <path d={`M${l - w * 0.24} ${t - h * 0.1}h${w * 1.48}v${-h * 0.06}h${-w * 1.48}z`} fill="#efe6d8" opacity=".85" />
      {light === 0 ? [louvre(l, w / 2 - 0.2), louvre(x + 0.2, w / 2 - 0.2)] : (
        <>
          <rect x={l} y={t} width={w} height={h} fill="var(--glass)" />
          {light === 2 && (
            <g className={fresh ? "light-on" : undefined}>
              <circle cx={x} cy={t + h / 2} r={h * 1.05} fill="url(#st-halo)" />
              <rect x={l} y={t} width={w} height={h} fill="url(#st-lit)" />
              <path d={`M${l} ${t}h${w * 0.3}q${-w * 0.02} ${h * 0.6} ${-w * 0.3} ${h * 0.9}zM${l + w} ${t}h${-w * 0.3}q${w * 0.02} ${h * 0.6} ${w * 0.3} ${h * 0.9}z`} fill="#fff3d6" opacity=".5" />
            </g>
          )}
          <path d={`M${x} ${t}v${h}M${l} ${t + h * 0.32}h${w}`} stroke={WOOD} strokeWidth={w * 0.055} />
          {louvre(l - leaf - w * 0.04, leaf)}{louvre(l + w * 1.04, leaf)}
        </>
      )}
      <path d={`M${l - w * 0.2} ${y}h${w * 1.4}v${h * 0.055}h${-w * 1.4}z`} fill="#efe6d8" />
    </g>
  );
}

type Box = { x: number; base: number; w: number; floor: number; ground: number };
const columns = (n: number) => (n > 6 ? Math.ceil(n / 2) : n > 4 ? 3 : 2);
/** Dónde cae cada ventana, para dibujarla y para acercarse a una. */
export function windowAt(i: number, n: number, b: Box) {
  const cols = columns(n), rows = Math.ceil(n / cols), row = Math.floor(i / cols), inRow = row === rows - 1 ? n - row * cols : cols, cell = b.w / cols;
  const top = b.base - (b.ground + rows * b.floor + 14), w = Math.min(cell * 0.36, b.floor * 0.34), h = b.floor * 0.6;
  return { x: b.x + b.w / 2 + ((i % cols) - (inRow - 1) / 2) * cell, y: top + 14 + row * b.floor + h + b.floor * 0.16, w, h };
}

function Facade({ house, box, fresh }: { house: House; box: Box; fresh?: number }) {
  const { x, base, w, ground, floor } = box, n = house.lessons.length;
  const H = ground + Math.ceil(n / columns(n)) * floor + 14, y = base - H, i = house.index;
  const arch = w / house.arches.length;
  return (
    <g>
      <rect x={x} y={y} width={w} height={H} fill={WALLS[i % WALLS.length]} /><rect x={x} y={y} width={w} height={H} fill="url(#st-fall)" />
      <rect x={x} y={base - ground} width={w} height={ground} opacity=".1" />
      <path d={`M${x - 4} ${y - 7}h${w + 8}l-3 8h${-(w + 2)}z`} fill={STONE} /><rect x={x} y={y + 1} width={w} height="6" opacity=".22" />
      <path d={`M${x - 6} ${y - 7}l9 -11h${w - 6}l9 11z`} fill="#875242" /><rect x={x} y={base - ground - 3} width={w} height="3.5" fill={STONE} opacity=".9" />
      <rect x={x} y={y - 18} width={w} height={H + 18} fill="#141a33" opacity="var(--shade)" />
      {house.lessons.map((light, k) => <Window key={k} {...windowAt(k, n, box)} light={light} shutter={SHUTTERS[i % SHUTTERS.length]} fresh={fresh === k} />)}
      {house.arches.map((light, k) => {
        const p = arch * 0.68, l = x + k * arch + (arch - p) / 2;
        return (
          <g key={k}>
            <path d={`M${l} ${base}v${-ground * 0.42}a${p / 2} ${Math.min(p / 2, ground * 0.36)} 0 0 1 ${p} 0v${ground * 0.42}z`} fill={light === 2 ? "url(#st-lit)" : "var(--glass)"} stroke={light === 1 ? "#ffe3a3" : STONE} strokeOpacity={light === 1 ? 1 : 0.75} strokeWidth="2" />
            {light === 2 && <path d={`M${l + p / 2} ${base}v${-ground * 0.62}M${l} ${base - ground * 0.42}h${p}`} stroke={WOOD} strokeWidth="1.6" />}
          </g>
        );
      })}
    </g>
  );
}

const Skyline = ({ b }: { b: number }) => (
  <>
    <path d={`M0 ${b}V${b - 150}q60 -34 120 -20t130 -8t140 -4V${b}z`} fill="var(--far)" opacity=".45" />
    <path d={`M46 ${b}v-228h22v228zM43 ${b - 228}l14 -34l14 34zM300 ${b}v-190h64v190zM300 ${b - 190}q2 -40 32 -44q30 4 32 44zM328 ${b - 234}h8v-16h-8z`} fill="var(--far)" />
  </>
);
const Lamp = ({ x, b }: { x: number; b: number }) => (
  <>
    <circle cx={x} cy={b - 92} r="42" fill="url(#st-halo)" />
    <path d={`M${x} ${b}v-84M${x - 4} ${b}h8M${x - 2} ${b - 14}h4`} stroke={IRON} strokeWidth="2.6" />
    <path d={`M${x - 5} ${b - 84}h10l3 -14h-16z`} fill="#ffe3a3" /><path d={`M${x - 9} ${b - 98}h18l-6 -7h-6z`} fill={IRON} />
  </>
);
const Table = ({ x, b }: { x: number; b: number }) => <path d={`M${x - 9} ${b - 15}h18M${x} ${b - 15}v15M${x - 5} ${b}h10M${x + 14} ${b - 24}v24M${x + 14} ${b - 11}h9v11M${x - 14} ${b - 24}v24M${x - 14} ${b - 11}h-9v11`} stroke={IRON} strokeWidth="1.8" fill="none" />;

const SCENE_BASE = 302;
const mainBox = (n: number): Box => ({ x: 80, base: SCENE_BASE, w: 230, floor: Math.ceil(n / columns(n)) > 2 ? 52 : 66, ground: 74 });

function Scene({ house, fresh }: { house: House; fresh?: number }) {
  return (
    <>
      <Defs />
      <rect width="390" height="330" fill="url(#st-sky)" /><Skyline b={300} />
      {house.index > 0 && <Facade house={neighbour(house.index - 1, 2)} box={{ x: -92, base: SCENE_BASE, w: 166, floor: 56, ground: 66 }} />}
      <Facade house={neighbour(house.index + 1, 0)} box={{ x: 316, base: SCENE_BASE, w: 150, floor: 52, ground: 64 }} />
      <Facade house={house} box={mainBox(house.lessons.length)} fresh={fresh} />
      <rect y="302" width="390" height="28" fill="var(--ground)" /><path d="M0 302h390" stroke="#000" strokeOpacity=".35" />
      <Lamp x={62} b={308} /><Table x={166} b={308} /><Table x={222} b={308} />
    </>
  );
}

const Picture = ({ box, className, label, children }: { box: string; className: string; label?: string; children: ReactNode }) => (
  <svg className={`street ${className}`} viewBox={box} preserveAspectRatio="xMidYMax slice" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })} focusable="false">{children}</svg>
);

/** Portada: la casa del módulo en curso, con sus vecinas. `band` deja solo la planta baja (para una lectura). */
export function StreetScene({ house, band = false }: { house: House; band?: boolean }) {
  const lit = house.lessons.filter((l) => l === 2).length;
  return band
    ? <Picture box="44 240 200 72" className="street-band"><Scene house={house} /></Picture>
    : <Picture box="0 0 390 330" className="street-hero" label={`Tu casa en la calle: ${lit} de ${house.lessons.length} ventanas encendidas`}><Scene house={house} /></Picture>;
}

/** Fin de una lección: de cerca, su ventana se enciende. */
export function WindowScene({ house, lesson }: { house: House; lesson: number }) {
  const lessons = house.lessons.map((l, i) => (i === lesson ? 2 : l));
  const at = windowAt(lesson, lessons.length, mainBox(lessons.length));
  return <Picture box={`${at.x - 58} ${at.y - at.h / 2 - 50} 116 100`} className="street-window"><Scene house={{ ...house, lessons }} fresh={lesson} /></Picture>;
}

/** Tramo de la calle con hasta tres casas, para ver todo el camino. */
export function StreetRow({ houses }: { houses: House[] }) {
  return (
    <Picture box="0 0 390 190" className="street-row">
      <Defs /><rect width="390" height="190" fill="url(#st-sky)" /><g transform="translate(0 -116)"><Skyline b={300} /></g>
      {houses.map((h, i) => <Facade key={h.index} house={h} box={{ x: i * 130, base: 180, w: 130, floor: 44, ground: 42 }} />)}
      <rect y="180" width="390" height="10" fill="var(--ground)" />
    </Picture>
  );
}

/** Una casa sola: el sello de un módulo. */
export function HouseIcon({ index, earned }: { index: number; earned: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <Defs /><rect width="100" height="100" fill="url(#st-sky)" />
      <Facade house={{ index, lessons: Array<Light>(4).fill(earned ? 2 : 0), arches: Array<Light>(2).fill(earned ? 2 : 0) }} box={{ x: 16, base: 94, w: 68, floor: 21, ground: 20 }} />
      <rect y="94" width="100" height="6" fill="var(--ground)" />
    </svg>
  );
}
