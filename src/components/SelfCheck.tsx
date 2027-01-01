"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RangeGeometry } from "@/components/RangeGeometry";
import { EvidenceSummary } from "@/components/EvidenceSummary";
import {
  type Evidence,
  moveDimensionIndex,
  readCarriedMoves,
  readEvidence,
  recordCarriedMove,
} from "@/lib/evidence";
import {
  ANGLES,
  DIMENSIONS,
  LANGS,
  SITUATIONS,
  type Lang,
  type MapState,
  type SituationId,
  clearMapStorage,
  copy,
  emptyMap,
  readMapFromStorage,
  situationLabel,
  summarySentence,
  summaryText,
  writeMapToStorage,
} from "@/lib/map";
import {
  type MapSnapshot,
  type Reading,
  dimensionName,
  formatSnapshotDate,
  isMapTouched,
  lowestArea,
  markMapTouched,
  previousSnapshot,
  readMap,
  readMapHistory,
  saveMapSnapshot,
  markDiaryArrival,
  writeTodayBridge,
} from "@/lib/understanding";
import { trackLoopEventOncePerDay, trackReturnVisit } from "@/lib/loop-telemetry";

const MAP_NOTE: Record<Lang, string> = {
  es: "No es una nota ni una meta. Es una foto de cómo estás hoy.",
  ca: "No és una nota ni una meta. És una foto de com estàs avui.",
  en: "It's not a score or a goal. It's a snapshot of how you are today.",
};

const MAP_PURPOSE: Record<Lang, string> = {
  es: "Dos minutos para ver qué parte de tu vida tienes más olvidada ahora mismo.",
  ca: "Dos minuts per veure quina part de la teva vida tens més oblidada ara mateix.",
  en: "Two minutes to see which part of your life you've most neglected right now.",
};

const LOWEST_COPY: Record<Lang, (name: string) => [string, string]> = {
  es: (name) => ["Tu área más olvidada ahora es " + name + ".", "Prueba esto hoy:"],
  ca: (name) => ["La teva àrea més oblidada ara és " + name + ".", "Prova això avui:"],
  en: (name) => ["Your most neglected area right now is " + name + ".", "Try this today:"],
};

const ANCHORS_LINK: Record<Lang, string> = {
  es: "Ver mis anclajes",
  ca: "Veure els meus ancoratges",
  en: "See my anchors",
};

export function SelfCheck() {
  const [state, setState] = useState<MapState>(emptyMap);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [large, setLarge] = useState(false);
  const [touched, setTouched] = useState(false);
  const [history, setHistory] = useState<MapSnapshot[]>([]);
  const [savedPhoto, setSavedPhoto] = useState(false);
  const [evidence, setEvidence] = useState<Evidence[]>([]);
  const [pendingMoves, setPendingMoves] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const loaded = readMapFromStorage();
    stateRef.current = loaded;
    setState(loaded);
    setTouched(isMapTouched() || loaded.scores.some((value) => value !== 5));
    setHistory(readMapHistory());
    const storedEvidence = readEvidence();
    setEvidence(storedEvidence);
    const annotated = new Set(storedEvidence.map((item) => item.id));
    setPendingMoves(readCarriedMoves().filter((item) => !annotated.has(item.id)).length);
    setReady(true);
    trackReturnVisit();
  }, []);

  useEffect(() => {
    if (!savedPhoto) return;
    const id = window.setTimeout(() => setSavedPhoto(false), 1800);
    return () => window.clearTimeout(id);
  }, [savedPhoto]);

  useEffect(() => {
    if (!ready) return;
    document.title = `${copy[state.lang].title} — ROM`;
    document.documentElement.lang = state.lang;
  }, [ready, state.lang]);

  function commit(next: MapState) {
    stateRef.current = next;
    setState(next);
    writeMapToStorage(next);
    const url = new URL(window.location.href);
    url.hash = next.lang;
    window.history.replaceState(null, "", `${url.pathname}${url.search}#${next.lang}`);
  }

  function patch(partial: Partial<MapState>) {
    if (!ready) return;
    commit({ ...stateRef.current, ...partial });
  }

  const text = copy[state.lang];
  const labels = DIMENSIONS.map((dimension) => dimension[state.lang].name);
  const situation = situationLabel(state.situation, state.lang);
  const sentence = summarySentence(state.lang, situation, state.scores);

  async function copySummary() {
    const value = summaryText(state.lang, state.situation, state.scores, state.notes, state.angles);
    try {
      await navigator.clipboard.writeText(value);
      setNotice(text.copiedSummary);
    } catch {
      setNotice(text.copyFail);
    }
  }

  async function shareLink() {
    const url = `${window.location.origin}/self-check#${state.lang}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text.title, url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice(text.copiedLink);
    } catch {
      setNotice(text.copyFail);
    }
  }

  const reading: Reading = readMap(state.scores, state.lang, touched);
  const previous = ready ? previousSnapshot(history, state.scores) : null;

  function savePhoto() {
    if (!ready) return;
    markMapTouched();
    setTouched(true);
    setHistory(saveMapSnapshot(stateRef.current.scores, stateRef.current.situation));
    setSavedPhoto(true);
    trackLoopEventOncePerDay("mapa_completado", "mapa_guardado");
  }

  function carryToToday() {
    const current = stateRef.current;
    const result = readMap(current.scores, current.lang, true);
    markMapTouched();
    saveMapSnapshot(current.scores, current.situation);
    const at = new Date().toISOString();
    writeTodayBridge({
      at,
      lang: current.lang,
      scores: current.scores,
      patternId: result.id,
      title: result.title,
      experiment: result.experiment,
    });
    recordCarriedMove({
      at,
      lang: current.lang,
      movement: result.experiment,
      dimensionIndex: moveDimensionIndex(result.id, current.scores, result.bottleneckIndex),
      patternId: result.id,
      scores: current.scores,
    });
    markDiaryArrival(at);
    trackLoopEventOncePerDay("mapa_completado", "mapa_llevar_hoy");
  }

  function focusBody(event: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("dim-fisica");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    target.focus({ preventScroll: true });
  }

  function reset() {
    const next = { ...emptyMap(), lang: stateRef.current.lang };
    clearMapStorage(next.lang);
    try {
      window.localStorage.removeItem("rom_map_touched");
    } catch {
      // ignorar
    }
    setTouched(false);
    stateRef.current = next;
    setState(next);
    setConfirmReset(false);
    setNotice("");
  }

  return (
    <div className="shell page">
      <div className="tool-head map-head">
        <div className="map-kicker-row">
          <p className="kicker">
            {text.kicker} · {text.minutes}
          </p>
          <div className="lang" role="group" aria-label="Idioma">
            {LANGS.map((lang) => (
              <button
                key={lang}
                type="button"
                aria-pressed={state.lang === lang}
                onClick={() => patch({ lang })}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        <h1 className="map-promise">{PROMISE[state.lang].title}</h1>
      </div>
      <p className="hero-lede map-lede">{PROMISE[state.lang].lede}</p>
      <div className="map-start-row">
        <a className="btn btn-primary" href="#dim-fisica" onClick={focusBody}>
          {PROMISE[state.lang].start}
        </a>
      </div>

      <p className="quiet">
        {MAP_NOTE[state.lang]}<br />
        {MAP_PURPOSE[state.lang]}<br />
        {MAP_VIEWS[state.lang]}
      </p>

      <div className={large ? "workspace is-large" : "workspace"}>
        <div className="workspace-areas">
        <section className="map-panel" aria-label={text.dimensions}>
          <div className="dim-block dim-block-first">
            <p className="kicker">{text.startWhere}</p>
            <p className="dim-help">{PROMISE[state.lang].barsHelp}</p>
          </div>
          <div className="dim-block dim-block-sliders">
            {DIMENSIONS.map((dimension, index) => (
              <div className="dim" key={dimension.id}>
                <div className="dim-top">
                  <label className="dim-name" htmlFor={`dim-${dimension.id}`}>
                    {dimension[state.lang].name}
                  </label>
                  <span className="dim-score">{state.scores[index]}</span>
                </div>
                <p className="dim-help">
                  {dimension[state.lang].text}
                  {index === 0 ? <span className="dim-anchor"> · {ANGLE_FOLD[state.lang].anchor}</span> : null}
                </p>
                <input
                  id={`dim-${dimension.id}`}
                  className="slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={state.scores[index]}
                  aria-valuemin={1}
                  aria-valuemax={10}
                  aria-valuenow={state.scores[index]}
                  aria-valuetext={`${dimension[state.lang].name}: ${state.scores[index]}`}
                  onChange={(event) => {
                    const scores = stateRef.current.scores.slice();
                    scores[index] = Number(event.target.value);
                    patch({ scores });
                    if (!touched) {
                      markMapTouched();
                      setTouched(true);
                    }
                  }}
                />
                <details className="angle-fold">
                  <summary>
                    {ANGLE_FOLD[state.lang].open}
                    {state.angles[index]?.some((value) => value.trim()) ? (
                      <small>{ANGLE_FOLD[state.lang].hasNotes}</small>
                    ) : null}
                  </summary>
                    <div className="angle-grid">
                    {ANGLES.map((angle, angleIndex) => (
                      <label className="angle-field" key={angle.id} htmlFor={`angle-${dimension.id}-${angle.id}`}>
                        <span>
                          {String(angleIndex + 1).padStart(2, "0")} {angle[state.lang].name}
                        </span>
                        <em>{angle[state.lang].prompt}</em>
                        <textarea
                          id={`angle-${dimension.id}-${angle.id}`}
                          maxLength={500}
                          value={state.angles[index]?.[angleIndex] ?? ""}
                          onChange={(event) => {
                            const angles = stateRef.current.angles.map((row) => row.slice());
                            const row = angles[index] ?? ["", "", "", ""];
                            row[angleIndex] = event.target.value.slice(0, 500);
                            angles[index] = row;
                            const notes = angles.map((item) => item[0] ?? "");
                            patch({ angles, notes });
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </details>
              </div>
            ))}
          </div>
          <details className="situation-fold">
            <summary>{PROMISE[state.lang].situationOptional}</summary>
            <p className="dim-help">{text.situationHelp}</p>
            <div className="chips">
              {SITUATIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="chip"
                  aria-pressed={state.situation === item.id}
                  onClick={() => patch({ situation: item.id as SituationId })}
                >
                  {item[state.lang]}
                </button>
              ))}
            </div>
          </details>
        </section>

        <aside className={large ? "radar-card is-large" : "radar-card"}>
          <div className="radar-head">
            <p className="kicker">{text.readout}</p>
            <button type="button" className="btn-text" onClick={() => setLarge((value) => !value)}>
              {large ? text.largeClose : text.large}
            </button>
          </div>
          <RangeGeometry labels={labels} scores={state.scores} title={text.readout} />
          <p className="readout-sentence">{sentence}</p>
          <ol className="readout-list">
            {DIMENSIONS.map((dimension, index) => (
              <li key={dimension.id}>
                <span>{dimension[state.lang].name}</span>
                <strong>{state.scores[index]}</strong>
                {state.angles[index]?.some((value) => value.trim()) ? (
                  <small>{state.angles[index].find((value) => value.trim())}</small>
                ) : state.notes[index]?.trim() ? (
                  <small>{state.notes[index]}</small>
                ) : null}
              </li>
            ))}
          </ol>
        </aside>
        </div>
        <ReadingPanel
          lang={state.lang}
          reading={reading}
          ready={ready && touched}
          previous={previous}
          scores={state.scores}
          savedPhoto={savedPhoto}
          onSave={savePhoto}
          onCarry={carryToToday}
        />
      </div>

      <MapExample lang={state.lang} />

      <div className="tool-actions" style={{ marginTop: "1rem" }}>
        {confirmReset ? (
          <div className="reset-confirm">
            <span>{text.resetWarn}</span>
            <button type="button" className="btn btn-primary" onClick={reset}>
              {text.resetYes}
            </button>
            <button type="button" className="btn-text" onClick={() => setConfirmReset(false)}>
              {text.resetNo}
            </button>
          </div>
        ) : (
          <button type="button" className="btn-text" onClick={() => setConfirmReset(true)}>
            {text.reset}
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={copySummary}>
          {text.copySummary}
        </button>
        <button type="button" className="btn btn-secondary" onClick={shareLink}>
          {text.share}
        </button>
      </div>
      <p className="quiet" role="status">
        {notice}
      </p>
      <EvidenceSummary lang={state.lang} evidence={evidence} pending={pendingMoves} />

      <p className="quiet map-privacy">{text.privacy}</p>
      <p className="quiet">{text.clinical}</p>

      <details className="secondary-fold">
        <summary>{SECONDARY[state.lang].title}</summary>
        <div className="secondary-links">
          <a className="text-link" href="/rom-hoja-diaria.pdf" download>
            {SECONDARY[state.lang].pdf}
          </a>
          <Link className="text-link" href="/el-diario">
            {SECONDARY[state.lang].objects}
          </Link>
          <Link className="text-link" href="/anclajes">
            {ANCHORS_LINK[state.lang]}
          </Link>
        </div>
        <Feedback lang={state.lang} scores={state.scores} />
      </details>

      <div className="closing">
        <p className="section-lead">{text.close}</p>
      </div>
    </div>
  );
}

function Feedback({ lang, scores }: { lang: Lang; scores: number[] }) {
  const text = copy[lang];
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [includeScores, setIncludeScores] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");
  const lock = useRef(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (rating < 1) {
      setStatus("error");
      setMessage(text.needRating);
      return;
    }
    if (!comment.trim()) {
      setStatus("error");
      setMessage(text.needComment);
      return;
    }
    lock.current = true;
    setStatus("sending");
    setMessage("");
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          rating,
          comment,
          email,
          includeScores,
          scores: includeScores ? scores : undefined,
          website,
        }),
      });
      if (!response.ok) throw new Error("fail");
      setStatus("ok");
      setMessage(text.thanks);
      setRating(0);
      setComment("");
      setEmail("");
      setIncludeScores(false);
    } catch {
      setStatus("error");
      setMessage(text.feedbackError);
    } finally {
      lock.current = false;
    }
  }

  return (
    <section className="feedback-panel" style={{ marginTop: "1.5rem" }} aria-labelledby="feedback-title">
      <h2 id="feedback-title" className="card-title">
        {text.feedbackTitle}
      </h2>
      <form onSubmit={onSubmit} style={{ marginTop: "1rem" }}>
        <div className="hp" aria-hidden="true">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </label>
        </div>
        <div className="field">
          <span className="field-label" id="rating-label">
            {text.ratingLabel}
          </span>
          <div className="rating" role="group" aria-labelledby="rating-label">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                className="rating-btn"
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="feedback-comment">
            {text.commentLabel}
          </label>
          <textarea
            id="feedback-comment"
            value={comment}
            maxLength={2000}
            placeholder={text.commentPlaceholder}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="feedback-email">
            {text.emailLabel}
          </label>
          <input
            id="feedback-email"
            type="email"
            autoComplete="email"
            value={email}
            maxLength={200}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={includeScores}
            onChange={(event) => setIncludeScores(event.target.checked)}
          />
          <span>{text.includeScores}</span>
        </label>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? text.sending : text.send}
          </button>
        </div>
        <p className={status === "ok" ? "form-ok" : "form-err"} role="status">
          {message}
        </p>
        <p className="form-note">
          {text.privacyBefore}
          <Link href="/trabaja-conmigo">{text.contactWord}</Link>
          {text.privacyAfter} <Link href="/privacidad">Privacidad</Link>
        </p>
      </form>
    </section>
  );
}

const ANGLE_FOLD: Record<Lang, { open: string; hasNotes: string; anchor: string }> = {
  es: { open: "Afinar esta dimensión", hasNotes: "con notas", anchor: "el cuerpo, punto de partida" },
  ca: { open: "Afinar aquesta dimensió", hasNotes: "amb notes", anchor: "el cos, punt de partida" },
  en: { open: "Refine this dimension", hasNotes: "has notes", anchor: "the body, starting point" },
};

const SECONDARY: Record<Lang, { title: string; pdf: string; objects: string }> = {
  es: {
    title: "Papel y comentarios",
    pdf: "Descargar hoja diaria para imprimir (PDF)",
    objects: "Ver el Mapa y el Diario en papel",
  },
  ca: {
    title: "Paper i comentaris",
    pdf: "Descarregar el full diari per imprimir (PDF)",
    objects: "Veure el Mapa i el Diari en paper",
  },
  en: {
    title: "Paper and comments",
    pdf: "Download the daily sheet to print (PDF)",
    objects: "See the Map and the Journal on paper",
  },
};

const READING_COPY: Record<
  Lang,
  {
    kicker: string;
    title: string;
    pattern: string;
    blind: string;
    experiment: string;
    pending: string;
    previous: string;
    up: string;
    down: string;
    same: string;
    save: string;
    saved: string;
    carry: string;
    carryNote: string;
    local: string;
  }
> = {
  es: {
    kicker: "La Lectura",
    title: "Lo que dice tu Mapa hoy",
    pattern: "El patrón de hoy",
    blind: "El punto ciego",
    experiment: "El experimento para hoy",
    pending: "Mueve las barras para ver la lectura.",
    previous: "Frente a tu foto anterior",
    up: "sube",
    down: "baja",
    same: "igual",
    save: "Guardar esta foto",
    saved: "Foto guardada en este navegador",
    carry: "Llevar este ajuste a Hoy",
    carryNote: "Se guarda la foto y el ajuste, y sigues en el Diario de hoy.",
    local: "Todo se queda en este navegador.",
  },
  ca: {
    kicker: "La Lectura",
    title: "El que diu el teu Mapa avui",
    pattern: "El patró d'avui",
    blind: "El punt cec",
    experiment: "L'experiment per a avui",
    pending: "Mou les barres per veure la lectura.",
    previous: "Davant la teva foto anterior",
    up: "puja",
    down: "baixa",
    same: "igual",
    save: "Desar aquesta foto",
    saved: "Foto desada en aquest navegador",
    carry: "Portar aquest ajust a Avui",
    carryNote: "Es desa la foto i l'ajust, i continues al Diari d'avui.",
    local: "Tot es queda en aquest navegador.",
  },
  en: {
    kicker: "The Reading",
    title: "What your Map says today",
    pattern: "Today's pattern",
    blind: "The blind spot",
    experiment: "Today's experiment",
    pending: "Move the bars to see the reading.",
    previous: "Compared with your previous picture",
    up: "up",
    down: "down",
    same: "same",
    save: "Save this picture",
    saved: "Picture saved in this browser",
    carry: "Take this adjustment to Today",
    carryNote: "The picture and the adjustment are saved, and you continue in today's Journal.",
    local: "Everything stays in this browser.",
  },
};

const NEXT_DIARY: Record<Lang, { label: string; text: string; button: string }> = {
  es: {
    label: "Siguiente paso",
    text: "Lleva este movimiento al Diario. Escríbelo ahí, cierra la pantalla y hazlo. Si quieres, al volver anotas cómo fue.",
    button: "Continuar en el Diario",
  },
  ca: {
    label: "Pas següent",
    text: "Porta aquest moviment al Diari. Escriu-lo allà, tanca la pantalla i fes-lo. Si vols, en tornar anotes com ha anat.",
    button: "Continuar al Diari",
  },
  en: {
    label: "Next step",
    text: "Take this move to the Journal. Write it down there, close the screen and do it. If you like, note how it went when you come back.",
    button: "Continue in the Journal",
  },
};

function ReadingPanel({
  lang,
  reading,
  ready,
  previous,
  scores,
  savedPhoto,
  onSave,
  onCarry,
}: {
  lang: Lang;
  reading: Reading;
  ready: boolean;
  previous: MapSnapshot | null;
  scores: number[];
  savedPhoto: boolean;
  onSave: () => void;
  onCarry: () => void;
}) {
  const c = READING_COPY[lang];
  const lowest = lowestArea(scores, lang);
  const [lowestTitle, lowestTry] = LOWEST_COPY[lang](lowest.name);
  return (
    <section className="reading" aria-labelledby="lectura-title">
      <p className="kicker">{c.kicker}</p>
      <h2 id="lectura-title">{ready ? PROMISE[lang].resultTitle : c.title}</h2>

      {ready && lowest.step ? (
        <div className="reading-move" id="area-olvidada" style={{ marginBottom: "1rem" }}>
          <h3 className="reading-title">{lowestTitle}</h3>
          <p className="reading-move-text">
            <strong>{lowestTry}</strong> {lowest.step}
          </p>
        </div>
      ) : null}

      {!ready ? (
        <p className="section-lead">{PROMISE[lang].pending}</p>
      ) : (
        <div className="reading-move">
          <p className="reading-label">{PROMISE[lang].moveLabel}</p>
          <p className="reading-move-text">{reading.experiment}</p>
        </div>
      )}

      {ready ? (
        <div className="reading-next">
          <p className="reading-label">{NEXT_DIARY[lang].label}</p>
          <p>{NEXT_DIARY[lang].text}</p>
        </div>
      ) : null}
      <div className="reading-cta">
        {ready ? (
          <Link className="btn btn-primary" href="/diario-rom#hoy" onClick={onCarry}>
            {NEXT_DIARY[lang].button}
          </Link>
        ) : (
          <a className="btn btn-primary" href="#dim-fisica">
            {PROMISE[lang].start}
          </a>
        )}
        {ready ? (
          <button type="button" className="btn-text" onClick={onSave}>
            {savedPhoto ? c.saved : c.save}
          </button>
        ) : null}
      </div>

      {ready ? (
        <div className="reading-block">
          <p className="reading-label">{c.pattern}</p>
          <h3 className="reading-title">{reading.title}</h3>
          <p>{reading.reading}</p>
        </div>
      ) : null}

      {ready ? (
        <details className="reading-block reading-blind">
          <summary>{c.blind}</summary>
          <p>{reading.blindSpot}</p>
        </details>
      ) : null}

      {previous ? (
        <div className="reading-previous">
          <p className="reading-label">
            {c.previous} ({formatSnapshotDate(previous.at, lang)})
          </p>
          <ul>
            {DIMENSIONS.map((dimension, index) => {
              const before = previous.scores[index] ?? 5;
              const now = scores[index] ?? 5;
              const diff = now - before;
              const word = diff > 0 ? c.up : diff < 0 ? c.down : c.same;
              return (
                <li key={dimension.id}>
                  <span>{dimensionName(index, lang)}</span>
                  <span className="reading-change">
                    {before} → {now}
                    <small>
                      {word}
                      {diff !== 0 ? " " + Math.abs(diff) : ""}
                    </small>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <p className="quiet">
        {ready ? "" : c.carryNote} {c.local}
      </p>
    </section>
  );
}

const MAP_VIEWS: Record<Lang, string> = {
  es: "El Mapa te muestra tu vida de lejos, en 6 áreas: Física, Mental, Social, Intelectual, Espiritual y Financiera. ROMA, de cerca, en 12.",
  ca: "El Mapa et mostra la teva vida de lluny, en 6 àrees: Física, Mental, Social, Intel·lectual, Espiritual i Financera. ROMA, de prop, en 12.",
  en: "The Map shows your life from afar, in 6 areas: Physical, Mental, Social, Intellectual, Spiritual and Financial. ROMA shows it up close, in 12.",
};

const PROMISE: Record<
  Lang,
  {
    title: string;
    lede: string;
    start: string;
    startNote: string;
    barsHelp: string;
    situationOptional: string;
    exampleLabel: string;
    exampleNote: string;
    exampleMove: string;
    resultTitle: string;
    moveLabel: string;
    pending: string;
    carry: string;
    after: string;
  }
> = {
  es: {
    title: "Vas en automático, con ruido en la cabeza, y no sabes qué mover hoy.",
    lede: "En dos minutos ves cómo estás, empezando por el cuerpo, y sales con un solo movimiento concreto para hoy.",
    start: "Empezar por el cuerpo",
    startNote: "Seis barras. Nada que leer antes.",
    barsHelp: "Mueve cada barra según cómo estás hoy, del 1 al 10. Empieza por el cuerpo.",
    situationOptional: "Opcional: puntuar una situación concreta",
    exampleLabel: "Ejemplo",
    exampleNote: "Así se ve un Mapa ya relleno. No son tus datos.",
    exampleMove: "Un solo movimiento para hoy",
    resultTitle: "Tu movimiento de hoy",
    moveLabel: "Un solo movimiento para hoy",
    pending: "Mueve las barras, empezando por el cuerpo. Aquí aparecerá un solo movimiento para hoy.",
    carry: "Llevar este movimiento a Hoy",
    after: "En Hoy lo dejas escrito y cierras la pantalla para hacerlo. Si quieres, al volver anotas en una línea cómo fue.",
  },
  ca: {
    title: "Vas en automàtic, amb soroll al cap, i no saps què moure avui.",
    lede: "En dos minuts veus com estàs, començant pel cos, i surts amb un sol moviment concret per a avui.",
    start: "Començar pel cos",
    startNote: "Sis barres. Res a llegir abans.",
    barsHelp: "Mou cada barra segons com estàs avui, de l'1 al 10. Comença pel cos.",
    situationOptional: "Opcional: puntuar una situació concreta",
    exampleLabel: "Exemple",
    exampleNote: "Així es veu un Mapa ja emplenat. No són les teves dades.",
    exampleMove: "Un sol moviment per a avui",
    resultTitle: "El teu moviment d'avui",
    moveLabel: "Un sol moviment per a avui",
    pending: "Mou les barres, començant pel cos. Aquí apareixerà un sol moviment per a avui.",
    carry: "Portar aquest moviment a Avui",
    after: "A Avui el deixes escrit i tanques la pantalla per fer-lo. Si vols, en tornar anotes en una línia com ha anat.",
  },
  en: {
    title: "You are on autopilot, with noise in your head, and you don't know what to move today.",
    lede: "In two minutes you see how you are, starting with the body, and you leave with one concrete move for today.",
    start: "Start with the body",
    startNote: "Six bars. Nothing to read first.",
    barsHelp: "Move each bar to how you are today, from 1 to 10. Start with the body.",
    situationOptional: "Optional: score one specific situation",
    exampleLabel: "Example",
    exampleNote: "This is what a filled-in Map looks like. It is not your data.",
    exampleMove: "One move for today",
    resultTitle: "Your move for today",
    moveLabel: "One move for today",
    pending: "Move the bars, starting with the body. One move for today will appear here.",
    carry: "Take this move to Today",
    after: "In Today you write it down and close the screen to do it. If you want, when you come back, note in one line how it went.",
  },
};

const EXAMPLE_SCORES = [3, 4, 6, 6, 5, 5];

function MapExample({ lang }: { lang: Lang }) {
  const t = PROMISE[lang];
  const example = readMap(EXAMPLE_SCORES, lang, true);
  return (
    <details className="map-example">
      <summary>
        <span className="map-example-tag">{t.exampleLabel}</span>
        {t.exampleNote}
      </summary>
      <ul className="map-example-scores">
        {DIMENSIONS.map((dimension, index) => (
          <li key={dimension.id}>
            <span>{dimension[lang].name}</span>
            <strong>{EXAMPLE_SCORES[index]}</strong>
          </li>
        ))}
      </ul>
      <p className="reading-label">{t.exampleMove}</p>
      <p className="map-example-move">{example.experiment}</p>
    </details>
  );
}
