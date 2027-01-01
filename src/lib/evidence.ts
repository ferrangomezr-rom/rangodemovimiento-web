import { DIMENSIONS, type Lang } from "@/lib/map";
import { type PatternId, normalizeScores } from "@/lib/understanding";

/**
 * Evidencia acumulada: cómo fue cada movimiento llevado del Mapa a Hoy.
 * Se guarda en una clave propia del navegador, separada del Diario y del Mapa,
 * para no tocar los datos que ya existen.
 */

export const EVIDENCE_KEY = "rom_move_evidence_v1";
export const MOVES_KEY = "rom_moves_carried_v1";

export type Effect = "energia" | "igual" | "dreno";

export type CarriedMove = {
  id: string;
  at: string;
  date: string; // día local en que se llevó a Hoy
  lang: Lang;
  movement: string;
  dimensionIndex: number;
  patternId: PatternId;
  scores: number[];
};

export type Evidence = {
  id: string; // mismo id que el movimiento llevado
  at: string; // última anotación
  date: string; // día al que corresponde el movimiento
  movement: string;
  dimensionIndex: number;
  effect: Effect;
  note: string;
};

const EFFECTS: Effect[] = ["energia", "igual", "dreno"];

export function localDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function clampIndex(value: unknown): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number < 0 || number > 5) return 0;
  return number;
}

/** Dimensión a la que apunta el movimiento propuesto. */
export function moveDimensionIndex(patternId: PatternId, scoresInput: number[], bottleneckIndex: number): number {
  const scores = normalizeScores(scoresInput);
  if (patternId === "body_low_rest_ok" || patternId === "body_bottleneck" || patternId === "even_low") return 0;
  if (patternId === "even_high") return -1; // observar el conjunto
  if (patternId === "even_mid") {
    const min = Math.min(...scores);
    const lows = scores.map((value, index) => (value === min ? index : -1)).filter((index) => index >= 0);
    if (min < Math.max(...scores) && (lows.length === 1 || !lows.includes(0))) return lows[0]!;
    return 0;
  }
  return clampIndex(bottleneckIndex);
}

function readList(key: string): Record<string, unknown>[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item && typeof item === "object") as Record<string, unknown>[];
  } catch {
    return [];
  }
}

function writeList(key: string, list: unknown[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(list.slice(-200)));
  } catch {
    // Sin almacenamiento: no se guarda, pero nada existente se toca.
  }
}

export function readCarriedMoves(): CarriedMove[] {
  return readList(MOVES_KEY)
    .filter((item) => typeof item.id === "string" && typeof item.movement === "string" && typeof item.at === "string")
    .map((item) => ({
      id: item.id as string,
      at: item.at as string,
      date: typeof item.date === "string" ? item.date : localDate(item.at as string),
      lang: item.lang === "ca" || item.lang === "en" ? item.lang : "es",
      movement: item.movement as string,
      dimensionIndex: typeof item.dimensionIndex === "number" ? item.dimensionIndex : 0,
      patternId: (typeof item.patternId === "string" ? item.patternId : "even_mid") as PatternId,
      scores: normalizeScores(item.scores),
    }));
}

/** Registra que un movimiento se llevó a Hoy. Si ya se llevó hoy el mismo movimiento, no lo duplica. */
export function recordCarriedMove(input: Omit<CarriedMove, "id" | "date">): CarriedMove {
  const list = readCarriedMoves();
  const date = localDate(input.at);
  const movement = input.movement.trim();
  const existing = list.find((item) => item.date === date && item.movement.trim() === movement);
  if (existing) return existing;
  const move: CarriedMove = { ...input, movement, id: `${date}-${Date.now().toString(36)}`, date };
  writeList(MOVES_KEY, [...list, move]);
  return move;
}

export function readEvidence(): Evidence[] {
  return readList(EVIDENCE_KEY)
    .filter(
      (item) =>
        typeof item.id === "string" &&
        typeof item.movement === "string" &&
        EFFECTS.includes(item.effect as Effect),
    )
    .map((item) => ({
      id: item.id as string,
      at: typeof item.at === "string" ? item.at : "",
      date: typeof item.date === "string" ? item.date : "",
      movement: item.movement as string,
      dimensionIndex: typeof item.dimensionIndex === "number" ? item.dimensionIndex : 0,
      effect: item.effect as Effect,
      note: typeof item.note === "string" ? item.note.slice(0, 280) : "",
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function saveEvidence(entry: Omit<Evidence, "at">) {
  const list = readEvidence().filter((item) => item.id !== entry.id);
  list.push({ ...entry, note: entry.note.trim().slice(0, 280), at: new Date().toISOString() });
  writeList(EVIDENCE_KEY, list);
}

export function removeEvidence(id: string) {
  writeList(
    EVIDENCE_KEY,
    readEvidence().filter((item) => item.id !== id),
  );
}

export type MoveSummary = {
  movement: string;
  dimensionIndex: number;
  total: number;
  days: number;
  energia: number;
  igual: number;
  dreno: number;
  notes: { date: string; note: string }[];
  lastDate: string;
  pattern: Effect | null;
};

export const PATTERN_MIN_DAYS = 3;

function dominant(counts: Record<Effect, number>, days: number): Effect | null {
  if (days < PATTERN_MIN_DAYS) return null;
  for (const effect of EFFECTS) {
    const others = EFFECTS.filter((other) => other !== effect).reduce((sum, other) => sum + counts[other], 0);
    if (counts[effect] >= 2 && counts[effect] > others && counts[effect] / days >= 2 / 3) return effect;
  }
  return null;
}

export function summarizeEvidence(list: Evidence[]): MoveSummary[] {
  const groups = new Map<string, Evidence[]>();
  for (const item of list) {
    const key = item.movement.trim();
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const result: MoveSummary[] = [];
  for (const [movement, items] of groups) {
    // Una anotación por día: si hay varias el mismo día, cuenta la última.
    const byDay = new Map<string, Evidence>();
    for (const item of items) byDay.set(item.date, item);
    const unique = [...byDay.values()];
    const counts: Record<Effect, number> = { energia: 0, igual: 0, dreno: 0 };
    for (const item of unique) counts[item.effect] += 1;
    const last = unique[unique.length - 1]!;
    result.push({
      movement,
      dimensionIndex: last.dimensionIndex,
      total: unique.length,
      days: byDay.size,
      ...counts,
      notes: unique.filter((item) => item.note).map((item) => ({ date: item.date, note: item.note })),
      lastDate: last.date,
      pattern: dominant(counts, byDay.size),
    });
  }
  return result.sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}

export function dimensionLabel(index: number, lang: Lang): string {
  if (index < 0 || index > 5) return lang === "ca" ? "Conjunt" : lang === "en" ? "Whole map" : "Conjunto";
  return DIMENSIONS[index]?.[lang].name ?? "";
}

export function formatShortDate(iso: string, lang: Lang): string {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year || 2026, (month || 1) - 1, day || 1);
  const locale = lang === "ca" ? "ca" : lang === "en" ? "en-GB" : "es";
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}
