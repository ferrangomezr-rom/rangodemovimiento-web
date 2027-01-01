"use client";

import { useState } from "react";
import type { Lang } from "@/lib/map";
import {
  type Effect,
  type Evidence,
  PATTERN_MIN_DAYS,
  dimensionLabel,
  formatShortDate,
  summarizeEvidence,
} from "@/lib/evidence";

const COPY: Record<
  Lang,
  {
    kicker: string;
    title: string;
    count: (n: number, days: number) => string;
    energia: string;
    igual: string;
    dreno: string;
    few: string;
    pattern: (effect: string, hits: number, days: number) => string;
    noPattern: string;
    caveat: string;
    pending: (n: number) => string;
  }
> = {
  es: {
    kicker: "Evidencia acumulada",
    title: "Lo que has probado",
    count: (n, days) => `${n} ${n === 1 ? "anotación" : "anotaciones"} en ${days} ${days === 1 ? "día" : "días"}`,
    energia: "me dio energía",
    igual: "igual",
    dreno: "me drenó",
    few: `Con menos de ${PATTERN_MIN_DAYS} días anotados de un mismo movimiento todavía no hay base para ver un patrón.`,
    pattern: (effect, hits, days) => `En ${hits} de ${days} días anotaste «${effect}».`,
    noPattern: "Sin un patrón claro por ahora.",
    caveat: "Es lo que anotaste después de cada movimiento. No dice qué lo causó.",
    pending: (n) => `${n} ${n === 1 ? "movimiento llevado" : "movimientos llevados"} a Hoy sin anotar cómo fue.`,
  },
  ca: {
    kicker: "Evidència acumulada",
    title: "El que has provat",
    count: (n, days) => `${n} ${n === 1 ? "anotació" : "anotacions"} en ${days} ${days === 1 ? "dia" : "dies"}`,
    energia: "em va donar energia",
    igual: "igual",
    dreno: "em va drenar",
    few: `Amb menys de ${PATTERN_MIN_DAYS} dies anotats d'un mateix moviment encara no hi ha base per veure un patró.`,
    pattern: (effect, hits, days) => `En ${hits} de ${days} dies vas anotar «${effect}».`,
    noPattern: "Sense un patró clar de moment.",
    caveat: "És el que vas anotar després de cada moviment. No diu què ho va causar.",
    pending: (n) => `${n} ${n === 1 ? "moviment portat" : "moviments portats"} a Avui sense anotar com va anar.`,
  },
  en: {
    kicker: "Accumulated evidence",
    title: "What you have tried",
    count: (n, days) => `${n} ${n === 1 ? "note" : "notes"} across ${days} ${days === 1 ? "day" : "days"}`,
    energia: "gave me energy",
    igual: "same",
    dreno: "drained me",
    few: `With fewer than ${PATTERN_MIN_DAYS} days noted for the same move, there is not yet a basis for a pattern.`,
    pattern: (effect, hits, days) => `On ${hits} of ${days} days you noted “${effect}”.`,
    noPattern: "No clear pattern yet.",
    caveat: "This is what you noted after each move. It does not say what caused it.",
    pending: (n) => `${n} ${n === 1 ? "move taken" : "moves taken"} to Today without noting how it went.`,
  },
};

export function EvidenceSummary({
  lang,
  evidence,
  pending = 0,
}: {
  lang: Lang;
  evidence: Evidence[];
  pending?: number;
}) {
  const [open, setOpen] = useState(false);
  if (evidence.length === 0 && pending === 0) return null;
  const c = COPY[lang];
  const groups = summarizeEvidence(evidence);
  const days = new Set(evidence.map((item) => item.date)).size;
  const label = (effect: Effect) => c[effect];

  return (
    <section className="evidence-summary" aria-labelledby="evidence-title">
      <p className="kicker">{c.kicker}</p>
      <h2 id="evidence-title" className="evidence-title">
        {c.title}
      </h2>
      {evidence.length > 0 ? <p className="quiet evidence-count">{c.count(evidence.length, days)}</p> : null}
      {groups.length > 0 ? (
        <ul className="evidence-list">
          {groups.map((group) => (
            <li key={group.movement}>
              <p className="evidence-dim">{dimensionLabel(group.dimensionIndex, lang)}</p>
              <p className="evidence-move">{group.movement}</p>
              <p className="evidence-tally">
                {(["energia", "igual", "dreno"] as Effect[])
                  .filter((effect) => group[effect] > 0)
                  .map((effect, index) => (
                    <span key={effect} className="evidence-chip">
                      {index > 0 ? ", " : null}
                      {label(effect)} · {group[effect]}
                    </span>
                  ))}
                <span className="evidence-days">
                  {group.days} {group.days === 1 ? (lang === "en" ? "day" : lang === "ca" ? "dia" : "día") : lang === "en" ? "days" : lang === "ca" ? "dies" : "días"}
                </span>
              </p>
              {group.pattern ? (
                <p className="evidence-pattern">{c.pattern(label(group.pattern), group[group.pattern], group.days)}</p>
              ) : group.days >= PATTERN_MIN_DAYS ? (
                <p className="evidence-pattern is-muted">{c.noPattern}</p>
              ) : null}
              {open && group.notes.length > 0 ? (
                <ul className="evidence-notes">
                  {group.notes.map((item) => (
                    <li key={item.date + item.note}>
                      <span>{formatShortDate(item.date, lang)}</span> {item.note}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {evidence.length > 0 ? (
        <p className="quiet evidence-caveat">
          {groups.some((group) => group.days >= PATTERN_MIN_DAYS) ? c.caveat : c.few}
        </p>
      ) : null}
      {pending > 0 ? <p className="quiet">{c.pending(pending)}</p> : null}
      {groups.some((group) => group.notes.length > 0) ? (
        <button type="button" className="btn-text" onClick={() => setOpen((value) => !value)}>
          {open
            ? lang === "en"
              ? "Hide notes"
              : lang === "ca"
                ? "Amagar les frases"
                : "Ocultar las frases"
            : lang === "en"
              ? "See the notes"
              : lang === "ca"
                ? "Veure les frases"
                : "Ver las frases"}
        </button>
      ) : null}
    </section>
  );
}
