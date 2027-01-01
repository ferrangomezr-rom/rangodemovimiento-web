"use client";

import Link from "next/link";
import { useState } from "react";
import { DIMENSIONS, type Lang } from "@/lib/map";
import { SITE } from "@/lib/site";

type L = "es" | "ca" | "en";
type Prompt = { q: string; o: string };

const PROMPTS: Record<string, Record<L, Prompt>> = {
  fisica: {
    es: { q: "¿En qué momento de hoy tu cuerpo te ha pedido algo que no le has dado?", o: "Durante 48 horas, anota una línea al final del día: cómo llegó tu energía a la tarde y qué la movió." },
    ca: { q: "En quin moment d'avui el teu cos t'ha demanat alguna cosa que no li has donat?", o: "Durant 48 hores, apunta una línia al final del dia: com t'ha arribat l'energia a la tarda i què l'ha moguda." },
    en: { q: "At what point today did your body ask for something you didn't give it?", o: "For 48 hours, write one line at the end of the day: how your energy reached the afternoon and what moved it." },
  },
  mental: {
    es: { q: "¿Qué pensamiento ha ocupado más espacio hoy del que merecía?", o: "Durante 48 horas, apunta cuándo se te va la atención y adónde se va. Solo mirar, sin corregir." },
    ca: { q: "Quin pensament ha ocupat avui més espai del que es mereixia?", o: "Durant 48 hores, apunta quan se te'n va l'atenció i cap on. Només mirar, sense corregir." },
    en: { q: "Which thought took up more room today than it deserved?", o: "For 48 hours, note when your attention drifts and where it goes. Just look, don't fix." },
  },
  social: {
    es: { q: "¿Con quién has estado de verdad presente esta semana, y con quién solo de cuerpo?", o: "Durante 48 horas, anota cada conversación que te deja mejor de lo que estabas. Una palabra basta." },
    ca: { q: "Amb qui has estat de debò present aquesta setmana, i amb qui només de cos?", o: "Durant 48 hores, apunta cada conversa que et deixa millor del que estaves. N'hi ha prou amb una paraula." },
    en: { q: "Who were you truly present with this week, and with whom only in body?", o: "For 48 hours, note each conversation that leaves you better than before. One word is enough." },
  },
  intelectual: {
    es: { q: "¿Qué has aprendido este mes porque te apetecía, no porque tocaba?", o: "Durante 48 horas, apunta una pregunta que te despierte curiosidad. No hace falta resolverla." },
    ca: { q: "Què has après aquest mes perquè et venia de gust, no perquè tocava?", o: "Durant 48 hores, apunta una pregunta que et desperti curiositat. No cal resoldre-la." },
    en: { q: "What did you learn this month because you wanted to, not because you had to?", o: "For 48 hours, write down one question that sparks your curiosity. No need to answer it." },
  },
  espiritual: {
    es: { q: "Si mañana repitieras exactamente este día, ¿qué le cambiarías?", o: "Durante 48 horas, anota un momento en que lo que hacías encajaba con lo que te importa, y otro en que no." },
    ca: { q: "Si demà repetissis exactament aquest dia, què hi canviaries?", o: "Durant 48 hores, apunta un moment en què el que feies encaixava amb el que t'importa, i un altre en què no." },
    en: { q: "If you repeated exactly this day tomorrow, what would you change?", o: "For 48 hours, note one moment where what you did fit what matters to you, and one where it didn't." },
  },
  financiera: {
    es: { q: "¿Qué decisión estás aplazando por cómo te hace sentir el dinero, no por los números?", o: "Durante 48 horas, apunta cada gasto que haces sin pensarlo y cómo estabas en ese momento. Sin juzgar." },
    ca: { q: "Quina decisió estàs ajornant per com et fa sentir els diners, no pels números?", o: "Durant 48 hores, apunta cada despesa que fas sense pensar-hi i com estaves en aquell moment. Sense jutjar." },
    en: { q: "What decision are you postponing because of how money makes you feel, not the numbers?", o: "For 48 hours, note each purchase you make without thinking and how you felt then. No judging." },
  },
};

const T: Record<L, Record<string, string>> = {
  es: {
    kicker: "Tu ruta hoy", prev: "Tarjeta anterior", next: "Tarjeta siguiente", go: "Ir a la tarjeta",
    t1k: "Tu punto de partida", t1: "Lo que enseña tu Mapa hoy",
    even: "Tu Mapa está bastante igualado hoy. No hay un área que grite; eso también es información.",
    evenFocus: "Si quieres un foco, empieza por {low} ({lv}/10): es donde hay algo más de margen.",
    gap: "Sostienes bien {high} ({hv}/10), mientras {low} ({lv}/10) es hoy tu punto con más margen.",
    strong: "Lo que sostienes", margin: "Donde hay margen",
    t2k: "Empiezas aquí", t2: "En tu caso", t2s: "No hay un orden obligatorio. Este es el tuyo hoy, según lo que más te frena.",
    q: "Una pregunta para esta noche", o: "Una observación para las próximas 48 horas",
    t3k: "Cómo seguir en papel", t3: "Cuando toque bajarlo a tierra",
    t3b: "El Mapa sirve para ver. El papel, para moverte sin distracciones: una hoja, un bolígrafo y nada que te avise.",
    a1: "Recibir la hoja diaria imprimible en PDF", a1b: "Llega con la Newsletter",
    a2: "Abrir el Diario digital (v0)", a2b: "Practica hoy desde el móvil",
    a3: "Ver el Diario físico (v1)", a3b: "El cuaderno en papel",
  },
  ca: {
    kicker: "La teva ruta avui", prev: "Targeta anterior", next: "Targeta següent", go: "Anar a la targeta",
    t1k: "El teu punt de partida", t1: "El que ensenya el teu Mapa avui",
    even: "El teu Mapa està força igualat avui. No hi ha cap àrea que cridi; això també és informació.",
    evenFocus: "Si vols un focus, comença per {low} ({lv}/10): és on hi ha una mica més de marge.",
    gap: "Sostens bé {high} ({hv}/10), mentre que {low} ({lv}/10) és avui el teu punt amb més marge.",
    strong: "El que sostens", margin: "On hi ha marge",
    t2k: "Comences aquí", t2: "En el teu cas", t2s: "No hi ha un ordre obligatori. Aquest és el teu avui, segons el que més et frena.",
    q: "Una pregunta per a aquesta nit", o: "Una observació per a les properes 48 hores",
    t3k: "Com seguir en paper", t3: "Quan toqui baixar-ho a terra",
    t3b: "El Mapa serveix per veure. El paper, per moure't sense distraccions: un full, un bolígraf i res que t'avisi.",
    a1: "Rebre el full diari imprimible en PDF", a1b: "Arriba amb la Newsletter",
    a2: "Obrir el Diari digital (v0)", a2b: "Practica avui des del mòbil",
    a3: "Veure el Diari físic (v1)", a3b: "El quadern en paper",
  },
  en: {
    kicker: "Your route today", prev: "Previous card", next: "Next card", go: "Go to card",
    t1k: "Your starting point", t1: "What your Map shows today",
    even: "Your Map is fairly even today. No area is shouting; that is information too.",
    evenFocus: "If you want a focus, start with {low} ({lv}/10): there is a bit more room there.",
    gap: "You hold {high} ({hv}/10) well, while {low} ({lv}/10) is where you have the most room today.",
    strong: "What you hold", margin: "Where there is room",
    t2k: "You start here", t2: "In your case", t2s: "There is no required order. This is yours today, based on what holds you back most.",
    q: "A question for tonight", o: "An observation for the next 48 hours",
    t3k: "How to continue on paper", t3: "When it's time to ground it",
    t3b: "The Map is for seeing. Paper is for moving without distractions: one sheet, one pen, nothing pinging.",
    a1: "Get the printable daily sheet as PDF", a1b: "Arrives with the Newsletter",
    a2: "Open the digital Diary (v0)", a2b: "Practice today from your phone",
    a3: "See the physical Diary (v1)", a3b: "The paper notebook",
  },
};

function fill(s: string, v: Record<string, string | number>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
}

export function RouteCards({ lang, scores }: { lang: Lang; scores: number[] }) {
  const l = (lang in T ? lang : "es") as L;
  const t = T[l];
  const [step, setStep] = useState(0);
  const vals = DIMENSIONS.map((_, i) => scores[i] ?? 5);
  let lo = 0;
  let hi = 0;
  vals.forEach((v, i) => {
    if (v < vals[lo]) lo = i;
    if (v > vals[hi]) hi = i;
  });
  const low = DIMENSIONS[lo];
  const high = DIMENSIONS[hi];
  const gap = vals[hi] - vals[lo];
  const allEqual = gap === 0;
  const p = PROMPTS[low.id]?.[l] ?? PROMPTS.fisica[l];
  const v = { low: low[l].name, lv: vals[lo], high: high[l].name, hv: vals[hi] };

  const cards = [
    <div key="1">
      <p className="route-label">{t.t1k}</p>
      <h3 className="route-title">{t.t1}</h3>
      {gap >= 2 ? (
        <>
          <p className="route-body">
            {fill(t.gap, v).split(/(\S+ \(\d+\/10\))/).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
          </p>
          <div className="route-extremes">
            <div><span>{t.strong}</span><strong>{high[l].name}</strong><em>{vals[hi]}/10</em><i style={{ width: vals[hi] * 10 + "%" }} /></div>
            <div><span>{t.margin}</span><strong>{low[l].name}</strong><em>{vals[lo]}/10</em><i style={{ width: vals[lo] * 10 + "%" }} /></div>
          </div>
        </>
      ) : (
        <>
          <p className="route-body">{t.even}</p>
          {!allEqual && <p className="route-body">{fill(t.evenFocus, v)}</p>}
        </>
      )}
    </div>,
    <div key="2">
      <p className="route-label">{t.t2k} · {low[l].name}</p>
      <h3 className="route-title">{t.t2}</h3>
      <p className="route-sub">{t.t2s}</p>
      <div className="route-prompt"><span>{t.q}</span><p>{p.q}</p></div>
      <div className="route-prompt"><span>{t.o}</span><p>{p.o}</p></div>
    </div>,
    <div key="3">
      <p className="route-label">{t.t3k}</p>
      <h3 className="route-title">{t.t3}</h3>
      <p className="route-body">{t.t3b}</p>
      <ol className="route-actions">
        <li><a className="action-card" href={SITE.substack} target="_blank" rel="noreferrer"><strong>{t.a1}</strong><span>{t.a1b}</span></a></li>
        <li><Link className="action-card" href="/diario-rom"><strong>{t.a2}</strong><span>{t.a2b}</span></Link></li>
        <li><Link className="action-card" href="/el-diario"><strong>{t.a3}</strong><span>{t.a3b}</span></Link></li>
      </ol>
    </div>,
  ];

  return (
    <section className="route" aria-label={t.kicker} aria-roledescription="carousel">
      <div className="route-head">
        <p className="kicker">{t.kicker}</p>
        <span className="route-count" aria-live="polite">{step + 1} / 3</span>
      </div>
      <div className="route-card" aria-roledescription="slide">{cards[step]}</div>
      <div className="route-controls">
        <button type="button" className="route-arrow" aria-label={t.prev} disabled={step === 0} onClick={() => setStep(step - 1)}>←</button>
        <div className="route-dots">
          {[0, 1, 2].map((i) => (
            <button key={i} type="button" className={i === step ? "is-active" : ""} aria-label={t.go + " " + (i + 1)} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} />
          ))}
        </div>
        <button type="button" className="route-arrow" aria-label={t.next} disabled={step === 2} onClick={() => setStep(step + 1)}>→</button>
      </div>
    </section>
  );
}
