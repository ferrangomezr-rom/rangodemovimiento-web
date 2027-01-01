"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LANGS, type Lang } from "@/lib/map";

// Primera experiencia de ROM: captar la atención para devolvérsela a la persona.
// Todo se guarda solo en este dispositivo, en una clave propia. No toca los datos
// del Mapa ni del Diario y no envía nada a ningún servidor.

const KEY = "romPrimeraV1";
const PHRASE = "«El alma no teme al mal; teme al ruido»";

type Saved = {
  anchor: string;
  attention: string;
  firstDay: string;
  lastSeenDay: string;
  visits: number;
  completed: boolean;
};

type Step = "captar" | "percibir" | "devolver" | "cierre" | "vuelta";

const copy: Record<
  Lang,
  {
    continue: string;
    where: string;
    places: string[];
    ownWords: string;
    next: string;
    skip: string;
    anchorTitle: string;
    anchorHelp: string;
    suggestions: string[];
    keep: string;
    yourAnchor: string;
    close: string;
    closeHint: string;
    blocked: string;
    optional: string;
    map: string;
    diary: string;
    welcomeBack: string;
    edit: string;
    save: string;
    cancel: string;
    local: string;
  }
> = {
  es: {
    continue: "Continuar",
    where: "¿Dónde está tu atención ahora mismo?",
    places: ["En la pantalla", "En lo que tengo pendiente", "En otra persona", "Aquí, en lo que tengo delante"],
    ownWords: "O dilo con tus palabras",
    next: "Seguir",
    skip: "Prefiero no decirlo",
    anchorTitle: "Elige o escribe un anclaje para llevarte.",
    anchorHelp: "Una frase tuya a la que volver cuando aparezca el ruido.",
    suggestions: ["Vuelvo a lo que tengo delante.", "Una cosa cada vez.", "Respiro y sigo."],
    keep: "Guardar mi anclaje",
    yourAnchor: "Tu anclaje",
    close: "Cerrar y volver a lo mío",
    closeHint: "Puedes cerrar esta pestaña y volver a lo tuyo.",
    blocked: "Tu anclaje queda guardado en este dispositivo. Cuando quieras, cierra esta pestaña.",
    optional: "Si algún día te apetece, puedes seguir por aquí:",
    map: "Hacer el Mapa",
    diary: "Abrir el Diario",
    welcomeBack: "Aquí sigue tu anclaje.",
    edit: "Editar",
    save: "Guardar",
    cancel: "Cancelar",
    local: "Se guarda solo en este dispositivo.",
  },
  ca: {
    continue: "Continuar",
    where: "On és la teva atenció ara mateix?",
    places: ["A la pantalla", "En el que tinc pendent", "En una altra persona", "Aquí, en el que tinc davant"],
    ownWords: "O digues-ho amb les teves paraules",
    next: "Seguir",
    skip: "Prefereixo no dir-ho",
    anchorTitle: "Tria o escriu un ancoratge per emportar-te.",
    anchorHelp: "Una frase teva on tornar quan aparegui el soroll.",
    suggestions: ["Torno al que tinc davant.", "Una cosa cada vegada.", "Respiro i continuo."],
    keep: "Desar el meu ancoratge",
    yourAnchor: "El teu ancoratge",
    close: "Tancar i tornar al que és meu",
    closeHint: "Pots tancar aquesta pestanya i tornar al que feies.",
    blocked: "El teu ancoratge queda desat en aquest dispositiu. Quan vulguis, tanca aquesta pestanya.",
    optional: "Si algun dia et ve de gust, pots continuar per aquí:",
    map: "Fer el Mapa",
    diary: "Obrir el Diari",
    welcomeBack: "Aquí continua el teu ancoratge.",
    edit: "Editar",
    save: "Desar",
    cancel: "Cancel·lar",
    local: "Es desa només en aquest dispositiu.",
  },
  en: {
    continue: "Continue",
    where: "Where is your attention right now?",
    places: ["On the screen", "On what I have pending", "On someone else", "Here, on what is in front of me"],
    ownWords: "Or say it in your own words",
    next: "Next",
    skip: "I'd rather not say",
    anchorTitle: "Choose or write an anchor to take with you.",
    anchorHelp: "A sentence of your own to return to when the noise appears.",
    suggestions: ["I return to what is in front of me.", "One thing at a time.", "I breathe and go on."],
    keep: "Save my anchor",
    yourAnchor: "Your anchor",
    close: "Close and go back to my day",
    closeHint: "You can close this tab and go back to what you were doing.",
    blocked: "Your anchor is saved on this device. Close this tab whenever you like.",
    optional: "If you ever feel like it, you can continue here:",
    map: "Do the Map",
    diary: "Open the Diary",
    welcomeBack: "Your anchor is still here.",
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
    local: "Saved only on this device.",
  },
};

function localDay(date = new Date()): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function readSaved(): Saved | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    if (!parsed || typeof parsed.anchor !== "string" || !parsed.anchor.trim()) return null;
    return {
      anchor: parsed.anchor,
      attention: typeof parsed.attention === "string" ? parsed.attention : "",
      firstDay: typeof parsed.firstDay === "string" ? parsed.firstDay : localDay(),
      lastSeenDay: typeof parsed.lastSeenDay === "string" ? parsed.lastSeenDay : "",
      visits: typeof parsed.visits === "number" ? parsed.visits : 1,
      completed: parsed.completed !== false,
    };
  } catch {
    return null;
  }
}

function writeSaved(value: Saved) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(value));
  } catch {
    // Sin almacenamiento: la experiencia sigue funcionando en esta visita.
  }
}

function readLang(): Lang {
  try {
    const stored = window.localStorage.getItem("pmL");
    if (stored === "ca" || stored === "en" || stored === "es") return stored;
  } catch {
    // sin almacenamiento
  }
  return "es";
}

export function PrimeraExperiencia() {
  const [ready, setReady] = useState(false);
  const [lang, setLang] = useState<Lang>("es");
  const [step, setStep] = useState<Step>("captar");
  const [saved, setSaved] = useState<Saved | null>(null);
  const [attention, setAttention] = useState("");
  const [attentionText, setAttentionText] = useState("");
  const [anchor, setAnchor] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [closeTried, setCloseTried] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const initialLang = readLang();
    setLang(initialLang);
    const existing = readSaved();
    if (existing) {
      const today = localDay();
      const next: Saved = {
        ...existing,
        visits: existing.lastSeenDay && existing.lastSeenDay !== today ? existing.visits + 1 : existing.visits,
        lastSeenDay: today,
      };
      writeSaved(next);
      setSaved(next);
      setAnchor(next.anchor);
      setStep("vuelta");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = lang;
    headingRef.current?.focus({ preventScroll: true });
  }, [ready, step, lang]);

  const t = copy[lang];

  function changeLang(next: Lang) {
    setLang(next);
    try {
      window.localStorage.setItem("pmL", next);
    } catch {
      // sin almacenamiento
    }
  }

  function saveAnchor() {
    const value = anchor.trim().slice(0, 160);
    if (!value) return;
    const today = localDay();
    const place = attentionText.trim() || attention;
    const next: Saved = {
      anchor: value,
      attention: place.slice(0, 160),
      firstDay: today,
      lastSeenDay: today,
      visits: 1,
      completed: true,
    };
    writeSaved(next);
    setSaved(next);
    setAnchor(value);
    setStep("cierre");
  }

  function saveEdit() {
    const value = draft.trim().slice(0, 160);
    if (!value || !saved) return;
    const next = { ...saved, anchor: value };
    writeSaved(next);
    setSaved(next);
    setAnchor(value);
    setEditing(false);
  }

  function tryClose() {
    try {
      window.close();
    } catch {
      // Muchos navegadores no permiten cerrar una pestaña abierta por la persona.
    }
    window.setTimeout(() => setCloseTried(true), 250);
  }

  const langSwitch = (
    <div className="lang primera-lang" role="group" aria-label="Idioma">
      {LANGS.map((item) => (
        <button key={item} type="button" aria-pressed={lang === item} onClick={() => changeLang(item)}>
          {item.toUpperCase()}
        </button>
      ))}
    </div>
  );

  if (!ready) return <section className="primera" aria-busy="true" />;

  const anchorView = (intro: string | null) => (
    <>
      {intro ? <p className="primera-intro">{intro}</p> : null}
      <p className="kicker">{t.yourAnchor}</p>
      {editing ? (
        <div className="primera-edit">
          <label className="sr-only" htmlFor="primera-editar">
            {t.yourAnchor}
          </label>
          <textarea
            id="primera-editar"
            value={draft}
            maxLength={160}
            rows={3}
            onChange={(event) => setDraft(event.target.value)}
          />
          <div className="primera-actions">
            <button type="button" className="btn btn-primary" onClick={saveEdit} disabled={!draft.trim()}>
              {t.save}
            </button>
            <button type="button" className="btn-text" onClick={() => setEditing(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : (
        <>
          <blockquote className="primera-anchor">{saved?.anchor ?? anchor}</blockquote>
          <button
            type="button"
            className="btn-text primera-edit-link"
            onClick={() => {
              setDraft(saved?.anchor ?? anchor);
              setEditing(true);
            }}
          >
            {t.edit}
          </button>
        </>
      )}
      {!editing ? (
        <div className="primera-exit">
          <p className="primera-close-hint">{closeTried ? t.blocked : t.closeHint}</p>
          {!closeTried ? (
            <button type="button" className="btn btn-primary" onClick={tryClose}>
              {t.close}
            </button>
          ) : null}
          <p className="primera-optional">{t.optional}</p>
          <p className="primera-links">
            <Link href="/self-check">{t.map}</Link>
            <span aria-hidden="true">·</span>
            <Link href="/diario-rom#hoy">{t.diary}</Link>
          </p>
        </div>
      ) : null}
    </>
  );

  return (
    <section className={`primera primera-${step}`}>
      <div className="primera-top">{langSwitch}</div>

      {step === "captar" ? (
        <div className="primera-stage">
          <h1 ref={headingRef} tabIndex={-1} className="primera-phrase">
            {PHRASE}
          </h1>
          <button type="button" className="btn btn-secondary primera-continue" onClick={() => setStep("percibir")}>
            {t.continue}
          </button>
        </div>
      ) : null}

      {step === "percibir" ? (
        <div className="primera-stage primera-stage-form">
          <h1 ref={headingRef} tabIndex={-1} className="primera-question">
            {t.where}
          </h1>
          <div className="primera-options" role="group" aria-label={t.where}>
            {t.places.map((place) => (
              <button
                key={place}
                type="button"
                className="primera-option"
                aria-pressed={attention === place && !attentionText.trim()}
                onClick={() => {
                  setAttention(place);
                  setAttentionText("");
                }}
              >
                {place}
              </button>
            ))}
          </div>
          <label className="primera-label" htmlFor="primera-atencion">
            {t.ownWords}
          </label>
          <input
            id="primera-atencion"
            className="primera-input"
            type="text"
            maxLength={160}
            value={attentionText}
            onChange={(event) => setAttentionText(event.target.value)}
          />
          <div className="primera-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStep("devolver")}
              disabled={!attention && !attentionText.trim()}
            >
              {t.next}
            </button>
            <button
              type="button"
              className="btn-text"
              onClick={() => {
                setAttention("");
                setAttentionText("");
                setStep("devolver");
              }}
            >
              {t.skip}
            </button>
          </div>
        </div>
      ) : null}

      {step === "devolver" ? (
        <div className="primera-stage primera-stage-form">
          <h1 ref={headingRef} tabIndex={-1} className="primera-question">
            {t.anchorTitle}
          </h1>
          <p className="primera-help">{t.anchorHelp}</p>
          <div className="primera-options" role="group" aria-label={t.anchorTitle}>
            {t.suggestions.map((item) => (
              <button
                key={item}
                type="button"
                className="primera-option"
                aria-pressed={anchor === item}
                onClick={() => setAnchor(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <label className="primera-label" htmlFor="primera-anclaje">
            {t.yourAnchor}
          </label>
          <textarea
            id="primera-anclaje"
            className="primera-input"
            rows={2}
            maxLength={160}
            value={anchor}
            onChange={(event) => setAnchor(event.target.value)}
          />
          <div className="primera-actions">
            <button type="button" className="btn btn-primary" onClick={saveAnchor} disabled={!anchor.trim()}>
              {t.keep}
            </button>
          </div>
          <p className="primera-local">{t.local}</p>
        </div>
      ) : null}

      {step === "cierre" ? (
        <div className="primera-stage primera-stage-form">
          <h1 ref={headingRef} tabIndex={-1} className="sr-only">
            {t.yourAnchor}
          </h1>
          {anchorView(null)}
        </div>
      ) : null}

      {step === "vuelta" ? (
        <div className="primera-stage primera-stage-form">
          <h1 ref={headingRef} tabIndex={-1} className="sr-only">
            {t.yourAnchor}
          </h1>
          {anchorView(t.welcomeBack)}
        </div>
      ) : null}
    </section>
  );
}
