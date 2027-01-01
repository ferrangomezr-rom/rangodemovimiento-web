import { DIMENSIONS, DEFAULT_SCORES } from "@/lib/map";

export type DiaryEntry = {
  date: string;
  pulse: number[];
  place: string;
  role: string;
  detenerse: string;
  darSentido: string;
  elegir: string;
  recordar: string;
  updatedAt: string;
};

export type MonthNote = {
  llega: string;
  cuidar: string;
  condiciones: string;
  orientacion: string[];
  conexiones: string;
};

export type Sequence = {
  observar: string;
  comprender: string;
  preparar: string;
  actuar: string;
  revisar: string;
  aprender: string;
};

export type Journey = {
  startNote: string;
  mapPulse: number[];
  sequence: Sequence;
  months: Record<string, MonthNote>;
  days: Record<string, DiaryEntry>;
};

const KEY = "romDiarioV2";
const PREVIOUS = "romDiarioV1";
const LEGACY = "romDiarioV0";

export const SEQUENCE_STEPS: { id: keyof Sequence; name: string; prompt: string }[] = [
  { id: "observar", name: "Observar", prompt: "¿Qué está ocurriendo?" },
  { id: "comprender", name: "Comprender", prompt: "¿Qué sé, qué interpreto y qué me falta?" },
  { id: "preparar", name: "Preparar", prompt: "¿Qué recursos, límites y alternativas tengo?" },
  { id: "actuar", name: "Actuar", prompt: "¿Qué hago, mantengo, reduzco o dejo en pausa?" },
  { id: "revisar", name: "Revisar", prompt: "¿Qué efecto ha tenido?" },
  { id: "aprender", name: "Aprender", prompt: "¿Qué conservo y qué adapto?" },
];

export const ORIENTATION = [
  { name: "Física", prompt: "¿Qué necesita mi cuerpo?" },
  { name: "Mental", prompt: "¿Qué ocupa mi atención?" },
  { name: "Social", prompt: "¿Qué vínculo requiere presencia?" },
  { name: "Intelectual", prompt: "¿Qué quiero aprender o comprender?" },
  { name: "Espiritual", prompt: "¿Qué valor quiero tener presente?" },
  { name: "Financiera", prompt: "¿Qué recurso necesita orden o cuidado?" },
] as const;

export function todayISO(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function monthKey(iso = todayISO()): string {
  return iso.slice(0, 7);
}

export function formatMonth(key: string): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(year || 2026, (month || 1) - 1, 1);
  const formatted = new Intl.DateTimeFormat("es", { month: "long", year: "numeric" }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year || 2026, (month || 1) - 1, (day || 1) + days);
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
  const nextDay = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${nextMonth}-${nextDay}`;
}

export function formatLongDate(iso: string): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year || 2026, (month || 1) - 1, day || 1);
  const formatted = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function blankEntry(date: string): DiaryEntry {
  return {
    date,
    pulse: [...DEFAULT_SCORES],
    place: "",
    role: "",
    detenerse: "",
    darSentido: "",
    elegir: "",
    recordar: "",
    updatedAt: "",
  };
}

export function blankMonth(): MonthNote {
  return {
    llega: "",
    cuidar: "",
    condiciones: "",
    orientacion: ["", "", "", "", "", ""],
    conexiones: "",
  };
}

export function emptySequence(): Sequence {
  return {
    observar: "",
    comprender: "",
    preparar: "",
    actuar: "",
    revisar: "",
    aprender: "",
  };
}

export function emptyJourney(): Journey {
  return {
    startNote: "",
    mapPulse: [...DEFAULT_SCORES],
    sequence: emptySequence(),
    months: {},
    days: {},
  };
}

function clamp(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return 5;
  return Math.min(10, Math.max(1, Math.round(number)));
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function normalizeEntry(value: unknown, fallbackDate: string): DiaryEntry | null {
  if (!value || typeof value !== "object") return null;
  const entry = value as Record<string, unknown>;
  const date =
    typeof entry.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : fallbackDate;
  const pulse = Array.isArray(entry.pulse) ? entry.pulse.map(clamp).slice(0, 6) : [];
  while (pulse.length < 6) pulse.push(5);
  const detenerse = text(entry.detenerse, 2000) || text(entry.morning, 2000);
  const darSentido = text(entry.darSentido, 2000) || text(entry.evening, 2000);
  const recordar = text(entry.recordar, 8000) || text(entry.note, 8000);
  return {
    date,
    pulse,
    place: text(entry.place, 200),
    role: text(entry.role, 200),
    detenerse,
    darSentido,
    elegir: text(entry.elegir, 2000),
    recordar,
    updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : "",
  };
}

function readDays(raw: unknown): Record<string, DiaryEntry> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const days: Record<string, DiaryEntry> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    const entry = normalizeEntry(value, key);
    if (entry) days[key] = entry;
  }
  return days;
}

function readSequence(raw: unknown): Sequence {
  const sequence = emptySequence();
  if (!raw || typeof raw !== "object") return sequence;
  const value = raw as Record<string, unknown>;
  sequence.observar = text(value.observar, 4000);
  sequence.comprender = text(value.comprender, 4000);
  sequence.preparar = text(value.preparar, 4000);
  sequence.actuar = text(value.actuar, 4000) || text(value.moverse, 4000);
  sequence.revisar = text(value.revisar, 4000);
  sequence.aprender = text(value.aprender, 4000);
  return sequence;
}

function readMonths(raw: unknown): Record<string, MonthNote> {
  const months: Record<string, MonthNote> = {};
  if (!raw || typeof raw !== "object") return months;
  for (const [key, value] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}$/.test(key) || !value || typeof value !== "object") continue;
    const month = value as Record<string, unknown>;
    const note = blankMonth();
    note.llega = text(month.llega, 4000) || text(month.listen, 4000);
    note.cuidar = text(month.cuidar, 4000) || text(month.orientation, 4000);
    note.condiciones = text(month.condiciones, 4000);
    note.conexiones = text(month.conexiones, 4000);
    if (Array.isArray(month.orientacion)) {
      const stored = month.orientacion;
      note.orientacion = Array.from({ length: 6 }, (_, index) => text(stored[index], 2000));
    }
    months[key] = note;
  }
  return months;
}

function applyStored(journey: Journey, parsed: Record<string, unknown>) {
  journey.startNote = text(parsed.startNote, 2000);
  if (Array.isArray(parsed.mapPulse)) {
    journey.mapPulse = parsed.mapPulse.map(clamp).slice(0, 6);
    while (journey.mapPulse.length < 6) journey.mapPulse.push(5);
  }
  journey.sequence = readSequence(parsed.sequence);
  journey.months = readMonths(parsed.months);
  journey.days = readDays(parsed.days);
}

export function loadJourney(): Journey {
  const journey = emptyJourney();
  if (typeof window === "undefined") return journey;
  try {
    const current = window.localStorage.getItem(KEY);
    if (current) {
      applyStored(journey, JSON.parse(current) as Record<string, unknown>);
      return journey;
    }
    const previous = window.localStorage.getItem(PREVIOUS);
    if (previous) {
      applyStored(journey, JSON.parse(previous) as Record<string, unknown>);
      return journey;
    }
    const legacy = window.localStorage.getItem(LEGACY);
    if (legacy) journey.days = readDays(JSON.parse(legacy) as unknown);
  } catch {
    return emptyJourney();
  }
  return journey;
}

export function saveJourney(journey: Journey) {
  window.localStorage.setItem(KEY, JSON.stringify(journey));
}

export function journeyNeedsMigration(): boolean {
  if (typeof window === "undefined") return false;
  return !window.localStorage.getItem(KEY) && Boolean(window.localStorage.getItem(PREVIOUS) || window.localStorage.getItem(LEGACY));
}

export function toMarkdown(journey: Journey): string {
  const lines = ["# Diario de Movimientos", ""];
  if (journey.startNote.trim()) {
    lines.push("## 01 · Punto de partida", "", journey.startNote.trim(), "");
  }
  lines.push("## 02 · El Mapa", "", "Seis dimensiones de una vida conectada.", "");
  DIMENSIONS.forEach((dimension, index) => {
    lines.push(`- ${dimension.es.name}: ${journey.mapPulse[index] ?? 5}`);
  });
  lines.push("", "## 03 · Una secuencia abierta", "");
  for (const step of SEQUENCE_STEPS) {
    lines.push(`### ${step.name}`, "", step.prompt, "", journey.sequence[step.id].trim() || "—", "");
  }
  for (const key of Object.keys(journey.months).sort()) {
    const month = journey.months[key];
    if (!month) continue;
    lines.push(`## ${formatMonth(key)}`, "", "### Antes de organizar, escucha.", "");
    lines.push("#### Lo que llega conmigo", "", month.llega.trim() || "—", "");
    lines.push("#### Lo que quiero cuidar", "", month.cuidar.trim() || "—", "");
    lines.push("#### Mis condiciones reales", "", month.condiciones.trim() || "—", "");
    lines.push("### Un mapa, no una puntuación", "");
    ORIENTATION.forEach((item, index) => {
      lines.push(`- ${item.name}: ${month.orientacion[index]?.trim() || "—"}`);
    });
    lines.push("", "#### Conexiones", "", month.conexiones.trim() || "—", "");
  }
  for (const date of Object.keys(journey.days).sort()) {
    const entry = journey.days[date];
    if (!entry) continue;
    lines.push(`## ${formatLongDate(date)}`, "");
    if (entry.place.trim()) lines.push(`Lugar / contexto: ${entry.place.trim()}`, "");
    if (entry.role.trim()) lines.push(`Dimensión / área / rol: ${entry.role.trim()}`, "");
    lines.push("### Detenerse", "", entry.detenerse.trim() || "—", "");
    lines.push("### Dar sentido", "", entry.darSentido.trim() || "—", "");
    lines.push("### Elegir movimiento", "", entry.elegir.trim() || "—", "");
    lines.push("### Una palabra / una idea que quiero recordar", "", entry.recordar.trim() || "—", "");
    lines.push("### Lectura de las seis dimensiones");
    DIMENSIONS.forEach((dimension, index) => {
      lines.push(`- ${dimension.es.name}: ${entry.pulse[index] ?? 5}`);
    });
    lines.push("");
  }
  return lines.join("\n");
}
