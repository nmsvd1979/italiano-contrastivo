import { useEffect, useState } from "react";
import { Loading } from "./ui/kit/EmptyState";
import { VerbsScreen } from "./ui/VerbsScreen";
import { FichasExtraScreen } from "./ui/FichasExtraScreen";
import { flushSync } from "react-dom";
import { AudioProvider } from "./audio/AudioContext";
import { type AudioIndex, loadAudioIndex, loadNativeWords } from "./audio/clips";
import { type ContentPack, loadContent } from "./content/load";
import type { Card } from "./generated/card";
import { normalizeDay, planToday } from "./state/session";
import { type DayProgress, localDate, memoryStore, openStore, type StepId, type Store, StoreUnavailableError, type UnitProgress } from "./state/store";
import { loadSamples } from "./state/timing";
import { buildInfo } from "./pwa";
import { MODULE_ID, moduleViews, type ModuleStepId } from "./state/modules";
import { UpdateBanner } from "./ui/UpdateBanner";
import { AttemptsProvider } from "./ui/kit/AttemptsContext";
import { glossesOf, RulesProvider, tongueOf } from "./ui/kit/RulesContext";
import { AboutScreen } from "./ui/AboutScreen";
import { CapsuleScreen } from "./ui/CapsuleScreen";
import { SettingsScreen } from "./ui/SettingsScreen";
import { backupDue } from "./state/backup";
import { MilestoneScreen } from "./ui/MilestoneScreen";
import { PlacementScreen } from "./ui/PlacementScreen";
import { RouteScreen } from "./ui/RouteScreen";
import { StepScreen } from "./ui/StepScreen";
import { UnitScreen } from "./ui/UnitScreen";
import { ReviewScreen } from "./ui/ReviewScreen";
import { TodayScreen } from "./ui/TodayScreen";
import { FirstStepsHome, FirstStepsScreen } from "./ui/FirstSteps";
import { FIRST_ID, firstStepsPending } from "./state/firstSteps";
import { TabBar, isFocusRoute } from "./ui/kit/TabBar";
import { useScrollTop } from "./ui/kit/useScrollTop";
import { weekTotals } from "./state/strands";
import { moduleWeek, pauseNewWords, weekPlan } from "./state/weekplan";
import { chooseMinutes } from "./state/progress";
import { isPreview, PREVIEW_DB, REAL_DB, setPreview } from "./state/preview";
import { WriteScreen } from "./ui/WriteScreen";
import { ChatScreen } from "./ui/ChatScreen";
import { WeakScreen } from "./ui/WeakScreen";
import { DeferredScreen } from "./ui/DeferredScreen";
import { FreeReadingScreen, LeerMasScreen } from "./ui/LeerMasScreen";
import { OidoScreen } from "./ui/OidoScreen";
import { TransformScreen } from "./ui/TransformScreen";
import { RealScreen } from "./ui/RealScreen";
import { isListenMode, ListeningScreen } from "./ui/ListeningScreen";
import { PartnerSession } from "./ui/PartnerSession";
import { WriteTodayScreen } from "./ui/WriteTodayScreen";
import { HablaDiariaScreen } from "./ui/HablaDiariaScreen";
import { AcentoScreen } from "./ui/AcentoScreen";
import { deferredDue } from "./state/deferred";
import { weakSpots } from "./state/weak";
import { wordStats } from "./state/words";
import { paceSummary } from "./state/pace";
import { PracticeScreen } from "./ui/PracticeScreen";
import { ProgressScreen } from "./ui/ProgressScreen";
import { NivelCard, NivelScreen } from "./ui/NivelScreen";
import { type Nivel, nivelOf, planIsNormal, setPlanNormal } from "./state/nivel";
import { DictationTestScreen } from "./ui/DictationTestScreen";
import { LibraryScreen } from "./ui/LibraryScreen";
import { ModuleScreen } from "./ui/ModuleScreen";
import { ModuleStepScreen, ModuleTextScreen } from "./ui/ModuleStepScreen";
import { SpeakingScreen } from "./ui/SpeakingScreen";
import { visited } from "./state/hub";
import "./styles.css";

type Ready = { pack: ContentPack; store: Store; storeError: string | null; audio: AudioIndex; words: Map<string, string> };

function useHash() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => {
    const apply = () => setHash(window.location.hash || "#/");
    // Fundido corto entre pantallas donde el navegador lo admite (iOS 18+); en cualquier otro caso, cambio directo.
    const on = () => {
      const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
      if (vt && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) (vt.call(document, () => flushSync(apply)) as { ready?: Promise<unknown> } | undefined)?.ready?.catch(() => {});   // al cambiar muy rápido, el fundido anterior se cancela y no es un error
      else apply();
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

type DayData = { cards: Card[]; day: DayProgress; units: UnitProgress[]; days: DayProgress[]; nivel: Nivel | null };

/** Carga lo guardado del día; al volver a la app (p. ej. otro día) se recalcula. */
function useDayData(store: Store): (DayData & { reload: () => void }) | null {
  const [data, setData] = useState<DayData | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const on = () => document.visibilityState === "visible" && setTick((t) => t + 1);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  useEffect(() => {
    const now = new Date();
    Promise.all([store.allCards(), store.getDay(localDate(now)), store.allUnits(), store.allDays(), store.allLevels()]).then(([cards, day, units, days, levels]) => setData({ cards, day: normalizeDay(day, now), units, days, nivel: nivelOf(levels) }));
  }, [store, tick]);
  return data && { ...data, reload: () => setTick((t) => t + 1) };
}

function Today({ pack, store, storeError }: Ready) {
  const data = useDayData(store);
  if (!data) return <Loading />;
  if (pack.firstSteps && !isPreview() && firstStepsPending(data.units, pack.firstSteps)) return <FirstStepsHome pack={pack} store={store} first={pack.firstSteps} progress={data.units.find((u) => u.unitId === FIRST_ID)} minutes={data.day.minutes ?? 45} today={localDate(new Date())} storeError={storeError} reload={data.reload} />;
  const samples = loadSamples(), date = localDate(new Date());
  // El plan usa tu examen y tus pruebas cortas salvo que hayas vuelto al plan normal.
  const adaptId = data.nivel?.id ?? (data.units.some((u) => u.wanted) ? "prueba" : null), normal = !!adaptId && planIsNormal(adaptId);
  const plan = planToday({ pack, cards: data.cards, day: data.day, now: new Date(), units: data.units, samples, pauseNew: pauseNewWords(data.days, date, data.cards, new Date()), normal });
  const today = weekPlan({ plan, day: data.day, days: data.days, units: data.units, pack, samples, weak: weakSpots(data.days, pack.course, date).spots, deferredDue: deferredDue(pack.course, data.units, data.days, new Date(), date), nivel: normal ? null : data.nivel });
  const links = plan.place && pack.links?.modules[plan.place.view.module.id];
  return <TodayScreen plan={plan} today={today} goal={links?.goal_es} week={plan.place && links ? moduleWeek(plan.place.view.module, data.units, date, links.weeks) : null} storeError={storeError} adapted={adaptId && (normal || plan.first || today.rows.some((r) => r.id.startsWith("refuerzo-"))) ? { normal, exam: !!data.nivel, toggle: () => { setPlanNormal(normal ? null : adaptId); data.reload(); } } : undefined} firstTime={data.cards.length === 0 && data.units.length === 0 && data.day.reviewsDone === 0} firstStepsToday={!!data.units.find((u) => u.unitId === FIRST_ID)?.completed && !!data.day.stepsDone?.some((s) => s.startsWith(`${FIRST_ID}:`))}
    onMinutes={(m) => { void chooseMinutes(store, m, new Date()).then(data.reload, data.reload); }}
    backupReminder={!storeError && !isPreview() && backupDue(new Date(), data.days.filter((d) => d.reviewsDone > 0 || (d.stepsDone?.length ?? 0) > 0).map((d) => d.date).sort()[0])} />;
}

function Practice({ pack, store }: Ready) {
  const data = useDayData(store);
  if (!data) return <Loading />;
  const plan = planToday({ pack, cards: data.cards, day: data.day, now: new Date(), units: data.units, samples: loadSamples() });
  return <PracticeScreen review={plan.review} weak={weakSpots(data.days, pack.course, localDate(new Date())).spots} />;
}

function Progress({ pack, store }: Ready) {
  const data = useDayData(store);
  if (!data) return <Loading />;
  const today = localDate(new Date());
  const modules = moduleViews(pack.course, data.units).modules;
  const current = (modules.find((m) => m.state !== "completed" && !m.aside) ?? modules.find((m) => m.state !== "completed"))?.module.level ?? "A1";   // el nivel que estás cursando: el del primer módulo sin completar
  return <><ProgressScreen week={weekTotals(data.days, today)} days={data.days} today={today} modules={modules} weak={weakSpots(data.days, pack.course, today)} pace={paceSummary(data.days, today, pack.course.levels, current)} words={wordStats(data.cards, pack.course.units)}><NivelCard store={store} /></ProgressScreen></>;
}

function useViews(ready: Ready, hash: string) {
  const [views, setViews] = useState<ReturnType<typeof moduleViews> | null>(null);
  useEffect(() => {
    let live = true;
    ready.store.allUnits().then((u) => live && setViews(moduleViews(ready.pack.course, u)));
    return () => { live = false; };
  }, [ready, hash]);
  return views;
}

function Routes({ ready, hash }: { ready: Ready; hash: string }) {
  const views = useViews(ready, hash);
  const [hito, setHito] = useState<Record<string, { completed: boolean; best: number | null }>>({});
  useEffect(() => { ready.store.allUnits().then((u) => setHito(Object.fromEntries(u.filter((x) => x.unitId.startsWith("hito:")).map((x) => [x.unitId, { completed: x.completed, best: x.testBest }])))); }, [ready, hash]);
  const m = hash.match(/^#\/unidad\/(u\d+)(?:\/(\w+))?$/);
  const mod = hash.match(new RegExp(`^#/modulo/(${MODULE_ID})(?:/(\\w+))?$`));
  const txt = hash.match(new RegExp(`^#/modulo/(${MODULE_ID})/texto/(\\w+)$`));
  const examen = hash.match(/^#\/hito\/([AB][12])$/);
  if (examen) return <MilestoneScreen pack={ready.pack} store={ready.store} level={examen[1]} />;
  if (hash === "#/ubicacion" || hash.startsWith("#/ubicacion/")) return <PlacementScreen key={hash} pack={ready.pack} store={ready.store} scope={hash.slice("#/ubicacion/".length) || undefined} />;
  if (!views) return <Loading />;
  if (hash === "#/ruta") return <RouteScreen views={views.units} modules={views.modules} pack={ready.pack} hito={hito} />;
  if (txt) return <ModuleTextScreen key={hash} moduleId={txt[1]} textId={txt[2]} pack={ready.pack} store={ready.store} />;
  if (mod && mod[2]) return <ModuleStepScreen key={hash} moduleId={mod[1]} step={mod[2] as ModuleStepId} pack={ready.pack} store={ready.store} />;
  const modView = mod && views.modules.find((v) => v.module.id === mod[1]);
  if (modView) return <ModuleScreen view={modView} pack={ready.pack} />;
  if (m && m[2]) return <StepScreen key={hash} unitId={m[1]} step={m[2] as StepId} pack={ready.pack} store={ready.store} />;
  const view = m && views.units.find((v) => v.unit.id === m[1]);
  if (view) return <UnitScreen view={view} pack={ready.pack} />;
  return <main><p>No encontré esa pantalla.</p><p><a className="button" href="#/ruta">Ver todo el camino</a></p></main>;
}

export function App() {
  const hash = useHash();
  visited(hash);
  useScrollTop(hash);
  const [ready, setReady] = useState<Ready | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    (async () => {
      navigator.storage?.persist?.().catch(() => undefined); // pide que el sistema no borre el progreso
      const [pack, audio, words] = await Promise.all([loadContent(), loadAudioIndex(), loadNativeWords()]);
      try {
        setReady({ pack, audio, words, store: await openStore(isPreview() ? PREVIEW_DB : REAL_DB), storeError: null });
      } catch (e) {
        if (!(e instanceof StoreUnavailableError)) throw e;
        setReady({ pack, audio, words, store: memoryStore(), storeError: e.message });
      }
    })().catch((e: Error) => setError(e.message));
  }, []);
  if (error) return <p role="alert" className="alert">{error}</p>;
  if (!ready) return <Loading />;
  const listen = hash.match(new RegExp(`^#/escucha/(${MODULE_ID})/([\\w-]+)/(\\w+)(/modulo)?$`));   // con «/modulo» al final se vuelve al módulo; sin eso, a Hoy
  const capsule = hash.startsWith("#/capsula/") ? ready.pack.capsules.find((c) => c.id === hash.slice("#/capsula/".length)) : undefined;
  return (
    <AudioProvider pack={ready.pack} index={ready.audio} words={ready.words}>
    <AttemptsProvider store={ready.store}>
    <RulesProvider capsules={ready.pack.capsules} units={ready.pack.course.units} verbs={ready.pack.verbs} glosses={glossesOf(ready.pack)} tongue={tongueOf(ready.pack)}>
      <UpdateBanner />
      {isPreview() && (
        <p role="status" className="banner">
          Modo de prueba: todo abierto y con progreso aparte (tu progreso real no se toca).{" "}
          <button type="button" style={{ minHeight: 44, padding: "2px 12px" }} onClick={() => { setPreview(false); window.location.reload(); }}>Salir</button>
        </p>
      )}
      {hash === "#/repaso" ? <ReviewScreen pack={ready.pack} store={ready.store} />
        : hash === "#/debiles" ? <WeakScreen pack={ready.pack} store={ready.store} />
        : hash === "#/diferida" ? <DeferredScreen pack={ready.pack} store={ready.store} />
        : hash === "#/oido" ? <OidoScreen pack={ready.pack} store={ready.store} />
        : hash === "#/transformar" ? <TransformScreen pack={ready.pack} store={ready.store} />
        : hash.startsWith("#/habla/") ? <HablaDiariaScreen pack={ready.pack} store={ready.store} moduleId={hash.slice("#/habla/".length)} />
        : hash === "#/real" || hash.startsWith("#/real/") ? <RealScreen pack={ready.pack} store={ready.store} id={hash.slice("#/real/".length) || undefined} />
        : listen && isListenMode(listen[3]) ? <ListeningScreen key={hash} pack={ready.pack} store={ready.store} moduleId={listen[1]} linkId={listen[2]} mode={listen[3]} back={listen[4] ? `#/modulo/${listen[1]}` : "#/"} />
        : hash === "#/primeros-pasos" || hash.startsWith("#/primeros-pasos/") ? <FirstStepsScreen key={hash} pack={ready.pack} store={ready.store} part={hash.slice("#/primeros-pasos/".length) || undefined} />
        : hash.startsWith("#/pareja/") ? <PartnerSession key={hash} pack={ready.pack} store={ready.store} moduleId={hash.slice("#/pareja/".length)} />
        : hash.startsWith("#/escribir/") ? <WriteTodayScreen key={hash} pack={ready.pack} store={ready.store} moduleId={hash.slice("#/escribir/".length)} />
        : hash === "#/acento" ? <AcentoScreen pack={ready.pack} store={ready.store} />
        : hash === "#/leer" ? <LeerMasScreen pack={ready.pack} store={ready.store} />
        : hash === "#/fichas" ? <FichasExtraScreen />
        : hash === "#/verbos" ? <VerbsScreen doc={ready.pack.verbs} store={ready.store} />
        : hash.startsWith("#/leer/") ? <FreeReadingScreen key={hash} pack={ready.pack} store={ready.store} id={hash.slice("#/leer/".length)} />
        : hash === "#/practicar" ? <Practice {...ready} />
        : hash === "#/nivel" || hash.startsWith("#/nivel/") ? <NivelScreen key={hash} pack={ready.pack} store={ready.store} view={hash.slice("#/nivel/".length) || undefined} />
        : hash === "#/progreso" ? <Progress {...ready} />
        : hash === "#/conversar" || hash.startsWith("#/conversar/") ? <ChatScreen key={hash} pack={ready.pack} store={ready.store} moduleId={hash.slice("#/conversar/".length) || undefined} />
        : hash === "#/hablar" ? <SpeakingScreen pack={ready.pack} store={ready.store} />
        : hash === "#/biblioteca" || hash.startsWith("#/biblioteca/") ? <LibraryScreen pack={ready.pack} store={ready.store} focus={hash.slice("#/biblioteca/".length) || undefined} />
        : hash === "#/prueba-dictado" ? <DictationTestScreen pack={ready.pack} />
        : hash === "#/escribir" ? <WriteScreen pack={ready.pack} store={ready.store} />
        : hash === "#/ajustes" ? <SettingsScreen store={ready.store} memoryOnly={ready.storeError !== null} />
        : hash === "#/acerca" ? <AboutScreen manifest={ready.pack.manifest} sentences={ready.pack.sentences} readings={ready.pack.readings} words={ready.pack.wordCards} />
        : hash === "#/ruta" || hash.startsWith("#/ubicacion") || hash.startsWith("#/hito/") || hash.startsWith("#/unidad/") || hash.startsWith("#/modulo/") ? <Routes ready={ready} hash={hash} />
        : capsule ? <CapsuleScreen key={capsule.id} capsule={capsule} store={ready.store} sentences={ready.pack.course?.units.find((u) => u.codes[0] === capsule.target_error_codes[0])?.productive === false ? undefined : ready.pack.sentences} />
        : <Today {...ready} />}
    {!isFocusRoute(hash) && <footer className="version"><small>Versión {buildInfo().id}</small></footer>}
    {!isFocusRoute(hash) && <TabBar hash={hash} />}
    </RulesProvider>
    </AttemptsProvider>
    </AudioProvider>
  );
}
