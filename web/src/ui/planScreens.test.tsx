import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContentPack } from "../content/load";
import { emptyProgress } from "../state/course";
import { moduleProgressId, moduleViews } from "../state/modules";
import { advance, leftNow, pairsThisTime, startSession, toggle, usedNow } from "../state/partnerSession";
import { memoryStore, type UnitProgress } from "../state/store";
import { readPack } from "../test/realPack";
import { ChatScreen } from "./ChatScreen";
import { ListeningScreen } from "./ListeningScreen";
import { ModuleScreen } from "./ModuleScreen";
import { PartnerSession } from "./PartnerSession";

const read = (f: string) => JSON.parse(readFileSync(`public/content/${f}`, "utf8"));
const pack = { ...readPack(), readings: read("readings.json"), speaking: read("speaking.json"), links: read("listening_links.json"), partnerScripts: read("partner_scripts.json") } as ContentPack;
const mods = pack.course.modules!;
const T0 = 1_000_000_000_000;
beforeEach(() => { localStorage.clear(); window.location.hash = ""; });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Escucha", () => {
  const open = (store = memoryStore(), mode: "nuevo" | "dictado" = "nuevo", back = "#/") => { render(<ListeningScreen pack={pack} store={store} moduleId="a2m02" linkId="a2m02-a1b" mode={mode} back={back} />); return store; };
  it("abre el audio fuera, da los pasos y no califica las preguntas", () => {
    open();
    const a = screen.getByRole("link", { name: /^Abrir en/ });
    expect(a.getAttribute("href")).toBe(pack.links!.modules.a2m02.listen[0].url);
    expect(a.getAttribute("rel")).toContain("noopener");
    expect(screen.getByText("¿Quiénes hablan?")).toBeTruthy();
    expect(screen.getByText(/La app no lo corrige/)).toBeTruthy();
  });
  it("registra una sola vez aunque toques dos veces, y vuelve a donde estabas", async () => {
    const store = open(memoryStore(), "nuevo", "#/modulo/m02");
    fireEvent.click(screen.getByRole("button", { name: "10 min" }));
    const done = screen.getByRole("button", { name: "Hecho · registrar 10 min" });
    fireEvent.click(done); fireEvent.click(done);
    await waitFor(() => expect(window.location.hash).toBe("#/modulo/m02"));
    expect((await store.allDays())[0]).toMatchObject({ seconds: { entrada: 600 }, stepsDone: ["escucha-real:nuevo"] });
    expect((await store.getUnit("mod:a2m02"))!.done["audio:a2m02-a1b"]).toBeTruthy();
  });
  it("sin internet lo dice y deja seguir", () => {
    vi.stubGlobal("navigator", { ...navigator, onLine: false });
    open();
    expect(screen.getByRole("status").textContent).toMatch(/Queda pendiente y no bloquea nada/);
  });
  it("un enlace que no existe no deja la pantalla en blanco", () => {
    render(<ListeningScreen pack={pack} store={memoryStore()} moduleId="m02" linkId="nada" mode="nuevo" back="#/" />);
    expect(screen.getByText("No encuentro ese audio.")).toBeTruthy();
  });
});

describe("reloj de la sesión con tu pareja", () => {
  it("cuenta por la hora, también con la pantalla bloqueada, y se puede pausar", () => {
    const s = startSession(T0, false);
    expect(leftNow(s, 5, T0 + 60_000)).toBe(240);
    const paused = toggle(s, T0 + 60_000);
    expect(leftNow(paused, 5, T0 + 600_000)).toBe(240);
    expect(leftNow(toggle(paused, T0 + 600_000), 5, T0 + 630_000)).toBe(210);
  });
  it("suma el tiempo real de cada parte, sin contar un reloj olvidado más del doble", () => {
    const one = advance(startSession(T0, false), 5, T0 + 120_000);
    expect(one).toMatchObject({ phase: 1, total: 120, used: 0 });
    expect(advance(one, 7, T0 + 120_000 + 5 * 3_600_000).total).toBe(120 + 14 * 60);
    expect(usedNow({ ...one, since: null }, T0)).toBe(0);
  });
  it("las parejas de palabras tocan una vez al mes", () => {
    const u = { ...emptyProgress("mod:m01"), sessions: [{ at: "2026-12-06T12:00:00.000Z", seconds: 60 }] };
    expect(pairsThisTime([u], new Date("2026-12-13T12:00:00"))).toBe(false);
    expect(pairsThisTime([u], new Date("2027-01-03T12:00:00"))).toBe(true);
    expect(pairsThisTime([], new Date())).toBe(true);
  });
});

describe("Con tu pareja", () => {
  const start = async (store = memoryStore()) => {
    render(<PartnerSession pack={pack} store={store} moduleId="m02" />);
    fireEvent.click(screen.getByRole("button", { name: "Empezar" }));
    await screen.findByRole("timer");
    return store;
  };
  const next = () => fireEvent.click(screen.getByRole("button", { name: /^(Siguiente|Terminar)$/ }));
  const note = (wrong: string, right: string) => {
    fireEvent.change(screen.getByLabelText("Lo que dije"), { target: { value: wrong } });
    fireEvent.change(screen.getByLabelText("Cómo se dice"), { target: { value: right } });
    fireEvent.click(screen.getByRole("button", { name: "Anotar" }));
  };
  it("al inicio muestra las seis partes, que suman 30 minutos, y dice quién escribió el guion", () => {
    render(<PartnerSession pack={pack} store={memoryStore()} moduleId="m02" />);
    const items = within(screen.getByRole("region", { name: "Lo que harán" })).getAllByRole("listitem");
    expect(items).toHaveLength(6);
    expect(items.reduce((n, li) => n + parseInt(li.querySelector(".mins")!.textContent!), 0)).toBe(30);
    expect(screen.getByText(/lo escribió una IA/)).toBeTruthy();
  });
  it("de principio a fin: máximo tres correcciones, van al repaso y la sesión queda guardada", async () => {
    const store = await start();
    next(); next();
    expect(screen.getByText("Correcciones: 0 de 3")).toBeTruthy();
    note("Io sono fame", "Io sono fame");
    expect(screen.getByText(/son iguales/)).toBeTruthy();
    note("Io sono fame", "Io ho fame"); note("Ho andato", "Sono andato"); note("La problema", "Il problema");
    expect(screen.queryByLabelText("Lo que dije")).toBeNull();
    next(); next(); next(); next();
    expect(screen.getByRole("heading", { name: "Listo por esta semana" })).toBeTruthy();
    expect(screen.getByText(/La app no comprueba si son correctas/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Con ayuda" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar y volver al camino" }));
    await waitFor(() => expect(window.location.hash).toBe("#/"));
    expect(await store.allCards()).toHaveLength(3);
    const u = (await store.getUnit("mod:m02"))!;
    expect(u.sessions).toHaveLength(1);
    expect(u.sessions![0].achieved).toBe("ayuda");
    expect(u.completed).toBe(false);
  });
  it("si se cierra a mitad, al volver ofrece seguir con lo anotado", async () => {
    await start();
    next(); next(); note("Io sono fame", "Io ho fame");
    cleanup();
    render(<PartnerSession pack={pack} store={memoryStore()} moduleId="m02" />);
    fireEvent.click(screen.getByRole("button", { name: "Seguir donde quedaron" }));
    expect(await screen.findByText("Correcciones: 1 de 3")).toBeTruthy();
  });
  it("si falla el guardado, las correcciones no se pierden", async () => {
    const store = memoryStore();
    await start({ ...store, putUnit: async () => { throw new Error("lleno"); } });
    fireEvent.click(screen.getByRole("button", { name: "Terminar ahora" }));
    fireEvent.click(screen.getByRole("button", { name: "Sí" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar y volver al camino" }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/No se pudo guardar/);
    expect(localStorage.length).toBe(1);
  });
  it("los 22 módulos tienen guion y se pueden abrir", () => {
    for (const m of mods) { render(<PartnerSession pack={pack} store={memoryStore()} moduleId={m.id} />); expect(screen.getByRole("button", { name: "Empezar" }), m.id).toBeTruthy(); cleanup(); }
  });
});

describe("Módulo con escucha, video y pareja", () => {
  const view = (id: string, units: UnitProgress[] = []) => moduleViews(pack.course, units, true).modules.find((m) => m.module.id === id)!;
  it("muestra las ocho etapas en el orden aprobado", () => {
    const { container } = render(<ModuleScreen view={view("m01")} pack={pack} />);
    expect([...container.querySelectorAll("ol.tl > li .h b")].map((b) => b.firstChild!.textContent)).toEqual(["Entrada", "Escucha real", "Lecciones", "Video y textos", "Hablar y escribir", "Con tu pareja", "Soltura", "Prueba final"]);
    expect(screen.getByText("Ver el guion").getAttribute("href")).toBe("#/pareja/m01");
    expect(screen.getByText("¿No entiendes una regla?")).toBeTruthy();
  });
  it("lo oído se marca y no cuenta como paso obligatorio", () => {
    const p = { ...emptyProgress(moduleProgressId("m02")), done: { "audio:m02-a1b": "2026-12-20T10:00:00.000Z" } };
    expect(view("m02", [p]).next).toBe(view("m02").next);
    render(<ModuleScreen view={view("m02", [p])} pack={pack} />);
    expect(screen.getAllByText("Visto ✓")).toHaveLength(1);
  });
  it("un módulo sin video lo dice", () => {
    render(<ModuleScreen view={view("a2m04")} pack={pack} />);
    expect(screen.getByText(pack.links!.modules.a2m04.no_video_es!)).toBeTruthy();
  });
});

describe("Conversar con la IA de la app apagada", () => {
  it("da las instrucciones para otra IA y registra la conversación", async () => {
    const store = memoryStore();
    render(<ChatScreen pack={pack} store={store} moduleId="m02" />);
    expect(await screen.findByText(/^Hablemos en italiano nivel A1/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Ya conversé/ }));
    await waitFor(() => expect(window.location.hash).toBe("#/"));
    expect((await store.allDays())[0]).toMatchObject({ stepsDone: ["charla-ia"], seconds: { salida: 600 } });
  });
});
