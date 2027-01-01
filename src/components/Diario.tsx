"use client";

import Link from "next/link";

import { useEffect, useRef, useState } from "react";
import { RangeGeometry } from "@/components/RangeGeometry";
import { DIARIO_DIMENSIONS, DIMENSIONS, readMapFromStorage } from "@/lib/map";
import {
  type TodayBridge,
  markDiaryLeft,
  readAppliedBridge,
  readTodayBridge,
  shouldDeferEvidence,
  writeAppliedBridge,
} from "@/lib/understanding";
import { EvidenceSummary } from "@/components/EvidenceSummary";
import {
  type CarriedMove,
  type Effect,
  type Evidence,
  moveDimensionIndex,
  readCarriedMoves,
  readEvidence,
  recordCarriedMove,
  removeEvidence,
  saveEvidence,
} from "@/lib/evidence";
import { trackLoopEventOncePerDay, trackReturnVisit } from "@/lib/loop-telemetry";
import {
  type DiaryEntry,
  type Journey,
  type MonthNote,
  ORIENTATION,
  SEQUENCE_STEPS,
  addDays,
  blankEntry,
  blankMonth,
  emptyJourney,
  formatLongDate,
  formatMonth,
  journeyNeedsMigration,
  loadJourney,
  monthKey,
  saveJourney,
  todayISO,
  toMarkdown,
} from "@/lib/diario";

const PAGES = [
  { id: "portada", mark: "01", name: "Punto de partida", title: "No es una agenda." },
  { id: "mapa", mark: "02", name: "El Mapa", title: "Seis dimensiones de una vida conectada" },
  { id: "secuencia", mark: "03", name: "Una secuencia abierta", title: "Una secuencia abierta" },
  { id: "mes", mark: "04", name: "Abrir el mes", title: "Antes de organizar, escucha." },
  { id: "hoy", mark: "05", name: "Un día, un recorrido", title: "Un día, un recorrido" },
] as const;


export function Diario() {
  const [page, setPage] = useState(4);
  const [journey, setJourney] = useState<Journey>(emptyJourney);
  const [date, setDate] = useState(todayISO);
  const [entry, setEntry] = useState<DiaryEntry>(blankEntry(todayISO()));
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [bridge, setBridge] = useState<TodayBridge | null>(null);
  const [closed, setClosed] = useState(false);
  const [moves, setMoves] = useState<CarriedMove[]>([]);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [deferEvidence, setDeferEvidence] = useState(false);
  const lastMove = moves.length > 0 ? moves[moves.length - 1]! : null;
  const recentMove =
    lastMove && Date.now() - Date.parse(lastMove.at) < 7 * 24 * 60 * 60 * 1000 ? lastMove : null;
  const journeyRef = useRef(journey);
  const entryRef = useRef(entry);
  const dateRef = useRef(date);
  journeyRef.current = journey;
  entryRef.current = entry;
  dateRef.current = date;

  useEffect(() => {
    const loaded = loadJourney();
    const migrate = journeyNeedsMigration();
    if (!window.localStorage.getItem("romDiarioV2") && window.localStorage.getItem("pmS")) {
      loaded.mapPulse = readMapFromStorage().scores;
    }
    if (migrate) saveJourney(loaded);
    const today = todayISO();
    journeyRef.current = loaded;
    setJourney(loaded);
    setDate(today);
    const current = loaded.days[today] ?? blankEntry(today);
    entryRef.current = current;
    setEntry(current);
    const storedBridge = readTodayBridge();
    const bridgeIsRecent =
      storedBridge !== null && Date.now() - Date.parse(storedBridge.at) < 48 * 60 * 60 * 1000;
    setBridge(bridgeIsRecent ? storedBridge : null);
    let carried = readCarriedMoves();
    if (storedBridge && !carried.some((item) => item.movement.trim() === storedBridge.experiment.trim())) {
      // Movimiento llevado antes de existir el registro de evidencia: se enlaza ahora sin tocar nada más.
      const scores = storedBridge.scores;
      let lowest = 0;
      scores.forEach((value, index) => {
        if (value < (scores[lowest] ?? 10)) lowest = index;
      });
      recordCarriedMove({
        at: storedBridge.at,
        lang: storedBridge.lang,
        movement: storedBridge.experiment,
        dimensionIndex: moveDimensionIndex(storedBridge.patternId, scores, lowest),
        patternId: storedBridge.patternId,
        scores,
      });
      carried = readCarriedMoves();
    }
    setMoves(carried);
    setEvidence(readEvidence());
    if (bridgeIsRecent && storedBridge) {
      applyBridgeOnce(storedBridge, today);
    }
    const lastCarried = carried.length > 0 ? carried[carried.length - 1]! : null;
    setDeferEvidence(lastCarried ? shouldDeferEvidence(lastCarried.at) : false);
    setPage(4);
    if (window.location.hash !== "#hoy") {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#hoy`);
    }
    setReady(true);
    trackReturnVisit();
  }, []);

  useEffect(() => {
    const onLeave = () => markDiaryLeft();
    window.addEventListener("pagehide", onLeave);
    return () => {
      window.removeEventListener("pagehide", onLeave);
      markDiaryLeft();
    };
  }, []);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === "#hoy") setPage(4);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!saved) return;
    const id = window.setTimeout(() => setSaved(false), 1600);
    return () => window.clearTimeout(id);
  }, [saved]);

  function persist(next: Journey) {
    journeyRef.current = next;
    setJourney(next);
    saveJourney(next);
    setSaved(true);
  }

  function patch(partial: Partial<Journey>) {
    if (!ready) return;
    persist({ ...journeyRef.current, ...partial });
  }

  function go(next: number) {
    const clamped = Math.min(PAGES.length - 1, Math.max(0, next));
    setPage(clamped);
    setConfirmDelete(false);
    if (clamped === 4) {
      const url = new URL(window.location.href);
      url.hash = "hoy";
      window.history.replaceState(null, "", `${url.pathname}${url.search}#hoy`);
    } else if (window.location.hash) {
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function openDate(nextDate: string) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) return;
    const next = journeyRef.current.days[nextDate] ?? blankEntry(nextDate);
    dateRef.current = nextDate;
    entryRef.current = next;
    setDate(nextDate);
    setEntry(next);
    setConfirmDelete(false);
    setClosed(false);
  }

  function writeDay(next: DiaryEntry) {
    if (!ready) return;
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    persist({
      ...journeyRef.current,
      days: { ...journeyRef.current.days, [stamped.date]: stamped },
    });
    entryRef.current = stamped;
    setEntry(stamped);
  }

  function applyBridgeOnce(storedBridge: TodayBridge, today: string) {
    if (readAppliedBridge() === storedBridge.at) return;
    const suggestion = storedBridge.experiment.trim();
    if (!suggestion) {
      writeAppliedBridge(storedBridge.at);
      return;
    }
    const day = journeyRef.current.days[today] ?? blankEntry(today);
    const current = day.elegir.trim();
    if (!current.includes(suggestion)) {
      const nextText = current ? current + "\n\n" + suggestion : suggestion;
      if (nextText.length <= 2000) {
        const stamped = { ...day, elegir: nextText, date: today, updatedAt: new Date().toISOString() };
        const nextJourney = {
          ...journeyRef.current,
          days: { ...journeyRef.current.days, [today]: stamped },
        };
        journeyRef.current = nextJourney;
        setJourney(nextJourney);
        saveJourney(nextJourney);
        if (dateRef.current === today) {
          entryRef.current = stamped;
          setEntry(stamped);
        }
      }
    }
    writeAppliedBridge(storedBridge.at);
  }

  function adoptExperiment() {
    if (!bridge) return;
    const current = entryRef.current.elegir.trim();
    const suggestion = bridge.experiment.trim();
    if (entryRef.current.elegir.includes(suggestion)) return;
    updateDay({ elegir: current ? current + "\n\n" + suggestion : suggestion });
    setClosed(false);
  }

  function updateDay(partial: Partial<DiaryEntry>) {
    writeDay({ ...entryRef.current, ...partial, date: dateRef.current });
  }

  function removeDay() {
    const days = { ...journeyRef.current.days };
    delete days[dateRef.current];
    persist({ ...journeyRef.current, days });
    const blank = blankEntry(dateRef.current);
    entryRef.current = blank;
    setEntry(blank);
    setConfirmDelete(false);
  }

  function exportMarkdown() {
    const markdown = toMarkdown(journeyRef.current);
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "diario-de-movimientos.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function patchMonth(partial: Partial<MonthNote>) {
    const month = monthKey();
    const current = journeyRef.current.months[month] ?? blankMonth();
    patch({
      months: {
        ...journeyRef.current.months,
        [month]: { ...current, ...partial },
      },
    });
  }

  const current = PAGES[page] ?? PAGES[0];
  const month = monthKey();
  const monthNote = journey.months[month] ?? blankMonth();
  const history = Object.values(journey.days).sort((a, b) => (a.date < b.date ? 1 : -1));
  const labels = DIMENSIONS.map((dimension) => dimension.es.name);

  return (
    <div className="journal">
      <div className="shell journal-top">
        <div>
          <p className="kicker">Diario de Movimientos</p>
          <p className="journal-edition">Allá donde vayas, ROM te acompaña.</p>
        </div>
      </div>

      <div className="shell journal-progress" aria-label="Páginas del Diario de Movimientos">
        {PAGES.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className="journal-dot"
            aria-current={index === page ? "page" : undefined}
            aria-label={`${item.mark} ${item.name}`}
            onClick={() => go(index)}
          >
            <span>{item.mark}</span>
            <small>{item.name}</small>
          </button>
        ))}
      </div>

      <article className="shell journal-sheet" key={current.id}>
        <p className="kicker">
          {current.mark} · {current.name}
        </p>
        <h1>{current.title}</h1>

        {page === 0 ? (
          <div className="journal-body">
            <p className="hero-lede">
              No está pensado para llenar cada día ni para medir quién eres. Es un espacio para mirar
              con más claridad lo que ocurre y decidir cómo responder.
            </p>
            <p className="section-lead">
              Rango de Movimiento nombra la posibilidad de desplazarse, adaptarse y abrir recorridos.
              ROM es un punto de conexión: reúne experiencias, preguntas y dimensiones distintas; desde
              ahí, cada persona puede encontrar nuevas direcciones.
            </p>
            <p className="section-lead">
              Si vienes del Mapa, ya tienes una primera foto de dónde estás. El Diario sirve para dar
              sentido a lo que viste y elegir un movimiento. No hace falta completar nada: vuelve, no
              acumules.
            </p>
            <p className="voice-line">Una práctica, no una obligación.</p>
            <p className="section-lead">
              Puedes escribir mucho o poco. Puedes volver a una página, saltarte otra o dejar una
              pregunta abierta. La continuidad no consiste en completar el cuaderno: consiste en poder
              regresar a él.
            </p>
            <p className="voice-line">Vuelve, no acumules.</p>
            <p className="quiet">Tu información te pertenece. Se queda en este navegador.</p>
            <div className="field">
              <label className="field-label" htmlFor="start-note">
                Dónde estoy ahora
              </label>
              <textarea
                id="start-note"
                value={journey.startNote}
                maxLength={2000}
                placeholder="Una frase basta. El punto de partida no tiene que ser una decisión."
                onChange={(event) => patch({ startNote: event.target.value })}
              />
            </div>
            <p className="quiet">Un punto de conexión, múltiples recorridos.</p>
          </div>
        ) : null}

        {page === 1 ? (
          <div className="journal-body">
            <p className="section-lead">
              No son compartimentos ni etapas. Una misma situación puede atravesar varias dimensiones.
            </p>
            <div className="journal-map">
              <RangeGeometry scores={journey.mapPulse} labels={labels} title="Pulso de las seis dimensiones" />
              <div>
                {DIMENSIONS.map((dimension, index) => (
                  <div className="pulse-row" key={dimension.id}>
                    <label htmlFor={`map-${dimension.id}`}>{dimension.es.name}</label>
                    <input
                      id={`map-${dimension.id}`}
                      className="slider"
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={journey.mapPulse[index] ?? 5}
                      aria-valuemin={1}
                      aria-valuemax={10}
                      aria-valuenow={journey.mapPulse[index] ?? 5}
                      aria-valuetext={`${dimension.es.name}: ${journey.mapPulse[index] ?? 5}`}
                      onChange={(event) => {
                        const mapPulse = journeyRef.current.mapPulse.slice();
                        mapPulse[index] = Number(event.target.value);
                        patch({ mapPulse });
                      }}
                    />
                    <span>{journey.mapPulse[index] ?? 5}</span>
                  </div>
                ))}
              </div>
            </div>
            <ol className="dimension-list">
              {DIARIO_DIMENSIONS.map((dimension) => (
                <li key={dimension.name}>
                  <strong>{dimension.name}</strong>
                  <span>{dimension.text}</span>
                </li>
              ))}
            </ol>
            <p className="quiet">
              Las dimensiones ofrecen un lenguaje común. Las áreas concretan tus intereses; los roles
              describen desde qué posición vives algo. Ambos pueden cambiar.
            </p>
          </div>
        ) : null}

        {page === 2 ? (
          <div className="journal-body">
            <p className="section-lead">
              Puedes recorrerla completa o entrar por el punto que necesites. Observar, comprender y
              moverse: el resto de la secuencia abre el mismo recorrido.
            </p>
            <ol className="sequence-list">
              {SEQUENCE_STEPS.map((item, index) => (
                <li key={item.id}>
                  <p className="kicker">
                    {String(index + 1).padStart(2, "0")} · {item.name}
                  </p>
                  <p className="voice-line">{item.prompt}</p>
                  <div className="field">
                    <label className="field-label" htmlFor={`seq-${item.id}`}>
                      {item.name}
                    </label>
                    <textarea
                      id={`seq-${item.id}`}
                      value={journey.sequence[item.id]}
                      maxLength={4000}
                      onChange={(event) =>
                        patch({
                          sequence: { ...journeyRef.current.sequence, [item.id]: event.target.value },
                        })
                      }
                    />
                  </div>
                </li>
              ))}
            </ol>
            <div className="ways">
              <p className="kicker">Tres maneras de utilizarlo</p>
              <p>Un minuto — registra qué notas y qué decides.</p>
              <p>Unos minutos — utiliza las preguntas que te ayuden.</p>
              <p>Una pausa más larga — revisa patrones, prepara un experimento o cierra el mes.</p>
              <p className="quiet">
                En decisiones de alto impacto, este diario no sustituye el acompañamiento profesional
                adecuado.
              </p>
            </div>
          </div>
        ) : null}

        {page === 3 ? (
          <div className="journal-body">
            <p className="hero-lede">Un punto de partida honesto vale más que un plan perfecto.</p>
            <p className="section-lead">{formatMonth(month)}</p>
            <div className="field">
              <label className="field-label" htmlFor="month-llega">
                01 · Lo que llega conmigo
              </label>
              <p className="dim-help">¿Qué situaciones, proyectos, cambios o preguntas ocupan espacio ahora?</p>
              <textarea
                id="month-llega"
                value={monthNote.llega}
                maxLength={4000}
                onChange={(event) => patchMonth({ llega: event.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="month-cuidar">
                02 · Lo que quiero cuidar
              </label>
              <p className="dim-help">¿Qué merece atención, aunque todavía no sepa cómo abordarlo?</p>
              <textarea
                id="month-cuidar"
                value={monthNote.cuidar}
                maxLength={4000}
                onChange={(event) => patchMonth({ cuidar: event.target.value })}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="month-condiciones">
                03 · Mis condiciones reales
              </label>
              <p className="dim-help">Tiempo, energía, recursos, relaciones, límites e incertidumbres.</p>
              <textarea
                id="month-condiciones"
                value={monthNote.condiciones}
                maxLength={4000}
                onChange={(event) => patchMonth({ condiciones: event.target.value })}
              />
            </div>
            <div className="orientation">
              <p className="kicker">Orientación</p>
              <h2>Un mapa, no una puntuación.</h2>
              <p className="section-lead">
                Utiliza estas seis entradas como invitación. No necesitas completar todas.
              </p>
              {ORIENTATION.map((item, index) => (
                <div className="field" key={item.name}>
                  <label className="field-label" htmlFor={`orient-${index}`}>
                    {String(index + 1).padStart(2, "0")} · {item.name}
                  </label>
                  <p className="dim-help">{item.prompt}</p>
                  <textarea
                    id={`orient-${index}`}
                    value={monthNote.orientacion[index] ?? ""}
                    maxLength={2000}
                    onChange={(event) => {
                      const current = journeyRef.current.months[month] ?? blankMonth();
                      const orientacion = current.orientacion.slice();
                      orientacion[index] = event.target.value;
                      patchMonth({ orientacion });
                    }}
                  />
                </div>
              ))}
              <div className="field">
                <label className="field-label" htmlFor="month-conexiones">
                  Conexiones
                </label>
                <p className="dim-help">¿Qué situación puede estar afectando a más de una dimensión?</p>
                <textarea
                  id="month-conexiones"
                  value={monthNote.conexiones}
                  maxLength={4000}
                  onChange={(event) => patchMonth({ conexiones: event.target.value })}
                />
              </div>
            </div>
          </div>
        ) : null}

        {page === 4 ? (
          <div className="journal-body diario-layout">
            <section className="diario-page" aria-label="Entrada del día">
              {bridge && date === todayISO() ? (
                <aside className="today-bridge" aria-label="Tu Mapa de hoy">
                  <p className="kicker">Desde tu Mapa</p>
                  <p className="today-bridge-title">{bridge.title}</p>
                  <p className="today-bridge-experiment">
                    <span>Ajuste sugerido:</span> {bridge.experiment}
                  </p>
                  {entry.elegir.includes(bridge.experiment.trim()) ? (
                    <p className="quiet">Este ajuste ya está en «Elegir movimiento».</p>
                  ) : (
                    <button type="button" className="btn btn-secondary" onClick={adoptExperiment}>
                      Usar este ajuste en «Elegir movimiento»
                    </button>
                  )}
                  <p className="quiet">O escribe el tuyo abajo. Un solo ajuste basta.</p>
                </aside>
              ) : null}

              {date === todayISO() && recentMove && !(deferEvidence && !evidence.some((item) => item.id === recentMove.id)) ? (
                <MoveEvidence
                  move={recentMove}
                  saved={evidence.find((item) => item.id === recentMove.id) ?? null}
                  noteDraft={noteDraft}
                  onNote={setNoteDraft}
                  onSave={(effect, note) => {
                    const move = recentMove;
                    saveEvidence({
                      id: move.id,
                      date: move.date,
                      movement: move.movement,
                      dimensionIndex: move.dimensionIndex,
                      effect,
                      note,
                    });
                    setEvidence(readEvidence());
                  }}
                  onClear={() => {
                    removeEvidence(recentMove.id);
                    setEvidence(readEvidence());
                  }}
                />
              ) : null}

              <div className="datebar">
                <div className="date-nav">
                  <button type="button" className="icon-btn" aria-label="Día anterior" onClick={() => openDate(addDays(date, -1))}>
                    ←
                  </button>
                  <button type="button" className="icon-btn" aria-label="Día siguiente" onClick={() => openDate(addDays(date, 1))}>
                    →
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => openDate(todayISO())}>
                    Hoy
                  </button>
                </div>
                <input
                  type="date"
                  lang="es"
                  aria-label="Fecha"
                  value={date}
                  onChange={(event) => openDate(event.target.value)}
                />
              </div>
              <p className="save-flag" role="status">
                {saved ? "Guardado en este navegador" : formatLongDate(date)}
              </p>
              <div className="field">
                <label className="field-label" htmlFor="detenerse">
                  01 · Detenerse
                </label>
                <p className="dim-help">¿Qué ha llamado mi atención hoy? ¿Qué noto en mí y alrededor?</p>
                <textarea
                  id="detenerse"
                  value={entry.detenerse}
                  maxLength={2000}
                  onChange={(event) => updateDay({ detenerse: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="dar-sentido">
                  02 · Dar sentido
                </label>
                <p className="dim-help">¿Qué sé? ¿Qué estoy interpretando? ¿Qué pregunta queda abierta?</p>
                <textarea
                  id="dar-sentido"
                  value={entry.darSentido}
                  maxLength={2000}
                  onChange={(event) => updateDay({ darSentido: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="elegir">
                  03 · Elegir movimiento
                </label>
                <p className="dim-help">¿Qué puedo hacer, mantener, reducir, pedir o dejar en pausa?</p>
                <textarea
                  id="elegir"
                  value={entry.elegir}
                  maxLength={2000}
                  onChange={(event) => updateDay({ elegir: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="recordar">
                  Una palabra / una idea que quiero recordar
                </label>
                <textarea
                  id="recordar"
                  value={entry.recordar}
                  maxLength={8000}
                  onChange={(event) => updateDay({ recordar: event.target.value })}
                />
              </div>
              <p className="quiet">No hace falta escribir todos los días. Deja espacio para volver.</p>

              <div className="today-close">
                {closed && entry.elegir.trim() ? (
                  <div className="today-close-done" role="status">
                    <p className="kicker">Tu movimiento de hoy</p>
                    <p className="today-close-move">{entry.elegir.trim()}</p>
                    <p className="today-close-exit">
                      Ya está. Cierra la pantalla y llévalo a la realidad. Vuelve cuando quieras, sin acumular.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={!ready || !entry.elegir.trim()}
                    onClick={() => {
                      setClosed(true);
                      trackLoopEventOncePerDay("diario_hoy_guardado", "diario_guardar_hoy");
                    }}
                  >
                    Guardar el movimiento de hoy
                  </button>
                )}
                <p className="today-close-pdf">
                  <a className="text-link" href="/rom-hoja-diaria.pdf" download>
                    Descargar hoja diaria para imprimir (PDF)
                  </a>
                </p>
                <p className="today-close-pdf anclajes-link">
                  <Link className="text-link" href="/anclajes">
                    Ver mis anclajes
                  </Link>
                </p>
              </div>

              <details className="context-fold">
                <summary>Contexto y pulso opcional</summary>
              <div className="field">
                <label className="field-label" htmlFor="place">
                  Lugar / contexto
                </label>
                <input
                  id="place"
                  className="line-input"
                  maxLength={200}
                  value={entry.place}
                  onChange={(event) => updateDay({ place: event.target.value })}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="role">
                  Dimensión / área / rol (si ayuda)
                </label>
                <input
                  id="role"
                  className="line-input"
                  maxLength={200}
                  value={entry.role}
                  onChange={(event) => updateDay({ role: event.target.value })}
                />
              </div>
              <div className="journal-map compact">
                <RangeGeometry scores={entry.pulse} title="Pulso del día" />
                <div>
                  <h2 className="card-title">Lectura de las seis dimensiones</h2>
                  <p className="dim-help">Un mapa, no una puntuación.</p>
                  {DIMENSIONS.map((dimension, index) => (
                    <div className="pulse-row" key={dimension.id}>
                      <label htmlFor={`pulse-${dimension.id}`}>{dimension.es.name}</label>
                      <input
                        id={`pulse-${dimension.id}`}
                        className="slider"
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={entry.pulse[index] ?? 5}
                        aria-valuemin={1}
                        aria-valuemax={10}
                        aria-valuenow={entry.pulse[index] ?? 5}
                        aria-valuetext={`${dimension.es.name}: ${entry.pulse[index] ?? 5}`}
                        onChange={(event) => {
                          const pulse = entry.pulse.slice();
                          pulse[index] = Number(event.target.value);
                          updateDay({ pulse });
                        }}
                      />
                      <span>{entry.pulse[index] ?? 5}</span>
                    </div>
                  ))}
                </div>
              </div>
              </details>

              {journey.days[date] ? (
                confirmDelete ? (
                  <div className="reset-confirm">
                    <span>Se borrará este día de este navegador.</span>
                    <button type="button" className="btn btn-primary" onClick={removeDay}>
                      Borrar
                    </button>
                    <button type="button" className="btn-text" onClick={() => setConfirmDelete(false)}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <button type="button" className="btn-text" onClick={() => setConfirmDelete(true)}>
                    Borrar este día
                  </button>
                )
              ) : null}
            </section>

            <aside className="diario-index" aria-label="Entradas guardadas">
              {evidence.length > 0 || moves.length > 0 ? (
                <div className="diario-evidence">
                  <EvidenceSummary
                    lang="es"
                    evidence={evidence}
                    pending={moves.filter((move) => !evidence.some((item) => item.id === move.id)).length}
                  />
                </div>
              ) : null}
              <p className="footer-title">Días</p>
              {history.length === 0 ? (
                <p className="index-empty">Todavía no hay días escritos. Lo de hoy se queda aquí.</p>
              ) : (
                history.map((item) => {
                  const snippet = item.detenerse.trim() || item.recordar.trim() || "Día guardado";
                  return (
                    <button
                      key={item.date}
                      type="button"
                      className="entry-btn"
                      aria-current={item.date === date}
                      onClick={() => openDate(item.date)}
                    >
                      {formatLongDate(item.date)}
                      <small>{snippet.slice(0, 72)}</small>
                    </button>
                  );
                })
              )}
              <button type="button" className="btn btn-secondary" onClick={exportMarkdown} disabled={!ready}>
                Exportar Markdown
              </button>
            </aside>
          </div>
        ) : null}
      </article>

      <div className="journal-bar">
        <div className="shell journal-bar-inner">
          <button type="button" className="btn btn-secondary" disabled={page === 0} onClick={() => go(page - 1)}>
            Página anterior
          </button>
          <p>
            {current.mark} / 05
            <span>{current.name}</span>
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={page === PAGES.length - 1}
            onClick={() => go(page + 1)}
          >
            Página siguiente
          </button>
        </div>
      </div>
    </div>
  );
}

const EFFECT_COPY: Record<Lang3, { kicker: string; question: string; energia: string; igual: string; dreno: string; note: string; placeholder: string; saveNote: string; saved: string; change: string; hint: string }> = {
  es: {
    kicker: "Después de hacerlo",
    question: "¿Cómo fue este movimiento?",
    energia: "Me dio energía",
    igual: "Igual",
    dreno: "Me drenó",
    note: "Una frase, si quieres",
    placeholder: "Qué notaste, en una línea",
    saveNote: "Guardar la frase",
    saved: "Anotado. Se suma a tu evidencia acumulada.",
    change: "Cambiar",
    hint: "Un toque basta. Unos 30 segundos.",
  },
  ca: {
    kicker: "Després de fer-ho",
    question: "Com va anar aquest moviment?",
    energia: "Em va donar energia",
    igual: "Igual",
    dreno: "Em va drenar",
    note: "Una frase, si vols",
    placeholder: "Què vas notar, en una línia",
    saveNote: "Desar la frase",
    saved: "Anotat. Se suma a la teva evidència acumulada.",
    change: "Canviar",
    hint: "Un toc n'hi ha prou. Uns 30 segons.",
  },
  en: {
    kicker: "After doing it",
    question: "How did this move go?",
    energia: "Gave me energy",
    igual: "Same",
    dreno: "Drained me",
    note: "One sentence, if you want",
    placeholder: "What you noticed, in one line",
    saveNote: "Save the sentence",
    saved: "Noted. It adds to your accumulated evidence.",
    change: "Change",
    hint: "One tap is enough. About 30 seconds.",
  },
};

type Lang3 = "es" | "ca" | "en";

function MoveEvidence({
  move,
  saved,
  noteDraft,
  onNote,
  onSave,
  onClear,
}: {
  move: CarriedMove;
  saved: Evidence | null;
  noteDraft: string;
  onNote: (value: string) => void;
  onSave: (effect: Effect, note: string) => void;
  onClear: () => void;
}) {
  const lang: Lang3 = move.lang;
  const c = EFFECT_COPY[lang];
  const [editing, setEditing] = useState(false);
  const note = noteDraft || saved?.note || "";
  const showChoices = !saved || editing;

  return (
    <section className="move-evidence" aria-labelledby="move-evidence-title">
      <p className="kicker">{c.kicker}</p>
      <h2 id="move-evidence-title" className="move-evidence-title">
        {c.question}
      </h2>
      <p className="move-evidence-move">{move.movement}</p>
      {showChoices ? (
        <>
          <div className="effect-row" role="group" aria-labelledby="move-evidence-title">
            {(["energia", "igual", "dreno"] as Effect[]).map((effect) => (
              <button
                key={effect}
                type="button"
                className="effect-btn"
                aria-pressed={saved?.effect === effect}
                onClick={() => {
                  onSave(effect, note);
                  setEditing(false);
                }}
              >
                {c[effect]}
              </button>
            ))}
          </div>
          <p className="quiet">{c.hint}</p>
        </>
      ) : (
        <p className="move-evidence-saved" role="status">
          <strong>{c[saved.effect]}</strong> · {c.saved}{" "}
          <button type="button" className="btn-text" onClick={() => setEditing(true)}>
            {c.change}
          </button>
        </p>
      )}
      {saved ? (
        <div className="field move-evidence-note">
          <label className="field-label" htmlFor="move-evidence-note">
            {c.note}
          </label>
          <input
            id="move-evidence-note"
            className="line-input"
            maxLength={280}
            placeholder={c.placeholder}
            value={noteDraft || saved.note}
            onChange={(event) => onNote(event.target.value)}
            onBlur={() => {
              if ((noteDraft || "") !== saved.note && noteDraft !== "") onSave(saved.effect, noteDraft);
            }}
          />
        </div>
      ) : null}
    </section>
  );
}
