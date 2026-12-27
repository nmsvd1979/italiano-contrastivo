import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { Course, ListeningLinks, PartnerScripts } from "./load";

const read = <T,>(f: string): T => JSON.parse(readFileSync(resolve(__dirname, "../../public/content", f), "utf8")) as T;
const course = read<Course>("course.json");
const ids = (course.modules ?? []).filter((m) => m.level === "A1" || m.level === "A2").map((m) => m.id);

describe("enlaces de escucha por módulo", () => {
  const links = read<ListeningLinks>("listening_links.json");
  it("los 22 módulos de A1 y A2 tienen meta, semanas, escucha, audio para reoír y ayuda en español", () => {
    expect(ids).toHaveLength(22);
    expect(Object.keys(links.modules).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const m = links.modules[id];
      expect(m.goal_es.length, id).toBeGreaterThan(5);
      expect(m.weeks >= 2 && m.weeks <= 5, id).toBe(true);   // lo que tomó cada módulo en la simulación del 2026-12-22, a 45 min diarios
      for (const k of ["listen", "again", "help"] as const) expect(m[k].length, `${id} ${k}`).toBeGreaterThan(0);
    }
  });
  it("un módulo sin video lo declara, y uno con video no", () => {
    for (const id of ids) expect(!!links.modules[id].no_video_es, id).toBe(links.modules[id].video.length === 0);
  });
  it("cada video se ve dentro de la app: tramo válido, tarea, y preguntas con su segundo dentro del tramo", () => {
    const videos = [links.first!, ...Object.values(links.modules).flatMap((m) => [...m.listen, ...m.video])].filter((x) => x.yt);
    expect(videos.length).toBeGreaterThan(40);
    expect(new Set(videos.map((v) => v.yt)).size).toBe(videos.length);   // ninguno repetido
    for (const v of videos) {
      expect(v.yt, v.id).toMatch(/^[\w-]{11}$/);
      expect(v.end! - v.start! >= 60 && v.end! - v.start! <= 310, v.id).toBe(true);
      expect(v.about_es && v.look_es, v.id).toBeTruthy();
      expect([0, 3], v.id).toContain(v.questions!.length);
      if (!v.questions!.length) expect(v.words, v.id).toEqual([]);   // sin análisis no se afirma qué se oye
      for (const q of v.questions!) {
        expect(new Set(q.options).size, v.id).toBe(3); expect(q.options[q.answer], v.id).toBeTruthy();
        expect(q.at >= v.start! && q.at <= v.end!, `${v.id} ${q.prompt_es}`).toBe(true);
      }
      if (v.questions!.length) expect(new Set(v.questions!.map((q) => q.answer)).size, `${v.id}: la correcta no está siempre en el mismo lugar`).toBeGreaterThan(1);
    }
  });
  it("casi todos los videos tienen palabras y preguntas; los que no, son los que no traen subtítulos", () => {
    const videos = Object.values(links.modules).flatMap((m) => [...m.listen, ...m.video]).filter((x) => x.yt);
    for (const v of videos) if (!v.questions!.length) expect(v.subs, v.id).toBe("no");   // con subtítulos se puede leer y preguntar
  });
  it("los primeros cinco módulos tienen al menos un video analizado, y no vuelven los sitios descartados", () => {
    for (const id of ids.slice(0, 5)) expect(links.modules[id].listen.some((l) => l.questions?.length), id).toBe(true);
    expect(JSON.stringify(links)).not.toMatch(/oneworlditaliano|Loescher/);
    for (const m of Object.values(links.modules)) for (const l of m.again) expect(l.url, l.id).toMatch(/\?i=\d+|podcast-episode\//);   // siempre el episodio exacto
  });
  it("ids únicos y todos los enlaces con https", () => {
    const all = Object.values(links.modules).flatMap((m) => [...m.listen, ...m.video, ...m.again, ...m.help]);
    expect(new Set(all.map((x) => x.id)).size).toBe(all.length);
    for (const x of all) { expect(x.url).toMatch(/^https:\/\//); expect(x.title && x.source, x.id).toBeTruthy(); }
  });
});

describe("guiones de la pareja", () => {
  const doc = read<PartnerScripts>("partner_scripts.json");
  it("hay uno completo por módulo, declarado como texto de IA sin revisar", () => {
    expect(doc.authored).toBe(true);
    expect(doc.review).toBe("needs_review");
    expect(Object.keys(doc.modules).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const s = doc.modules[id];
      for (const k of ["listen_it", "you_es", "partner_it", "twist_it", "change_es", "change_it"] as const) expect(s[k].length, `${id} ${k}`).toBeGreaterThan(5);
      expect(s.free_it.length, id).toBeGreaterThan(1);
      expect(s.help, id).toHaveLength(4);
      for (const h of s.help) expect(h.it && h.es, id).toBeTruthy();
    }
  });
  it("seis partes que suman 30 minutos y seis pares de dobles", () => {
    expect(doc.parts.map((p) => p.minutes)).toEqual([5, 7, 3, 5, 8, 2]);
    expect(doc.pairs).toHaveLength(6);
  });
  it("si una frase de ayuda es para alguien a quien se trata de Lei, no usa «puoi»", () => {
    for (const id of ids) if (/Dai del Lei/.test(doc.modules[id].partner_it)) for (const h of doc.modules[id].help) expect(h.it, id).not.toMatch(/\bpuoi\b/i);
  });
  it("no supone el género de nadie al darle un papel", () => {
    for (const id of ids) expect(JSON.stringify([doc.modules[id].partner_it, doc.modules[id].change_it]), id).not.toMatch(/cameriere|commesso|impiegato|dottoressa|\bdottore\b|professore/i);
  });
});
