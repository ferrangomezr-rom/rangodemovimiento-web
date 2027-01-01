// Medición mínima y anónima del bucle de ROM.
// Sin cookies, sin identificadores personales, sin terceros. Solo el nombre del evento,
// el día local (YYYY-MM-DD), la ruta y un origen corto. Todo deduplicado en localStorage.

export type LoopEvent = "mapa_completado" | "diario_hoy_guardado" | "vuelta_dia_siguiente";

const ENDPOINT = "/api/loop-events";
const LAST_ACTIVE_KEY = "rom_loop_last_active_day";
const SENT_PREFIX = "rom_loop_sent_";

export function localDay(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function readLocal(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Almacenamiento no disponible: la medición simplemente no se deduplica.
  }
}

function send(event: LoopEvent, source: string) {
  if (typeof window === "undefined") return;
  const payload = JSON.stringify({
    event,
    day: localDay(),
    path: window.location.pathname.slice(0, 80),
    source,
  });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(ENDPOINT, blob)) return;
    }
  } catch {
    // seguimos con fetch
  }
  try {
    void fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
      credentials: "omit",
    }).catch(() => undefined);
  } catch {
    // silencioso: la medición nunca debe afectar a la experiencia
  }
}

function markActiveToday(today: string) {
  writeLocal(LAST_ACTIVE_KEY, today);
}

/** Emite un evento como máximo una vez por día local. */
export function trackLoopEventOncePerDay(
  event: Exclude<LoopEvent, "vuelta_dia_siguiente">,
  source: string,
) {
  if (typeof window === "undefined") return;
  try {
    const today = localDay();
    const key = SENT_PREFIX + event;
    if (readLocal(key) !== today) {
      writeLocal(key, today);
      send(event, source);
    }
    markActiveToday(today);
  } catch {
    // silencioso
  }
}

/**
 * Al entrar en el Mapa o el Diario: si hubo actividad de ROM en un día anterior,
 * registra la vuelta (una sola vez ese día) y actualiza el último día activo.
 */
export function trackReturnVisit(source = "entrada") {
  if (typeof window === "undefined") return;
  try {
    const today = localDay();
    const last = readLocal(LAST_ACTIVE_KEY);
    if (last && /^\d{4}-\d{2}-\d{2}$/.test(last) && last < today) {
      const key = SENT_PREFIX + "vuelta_dia_siguiente";
      if (readLocal(key) !== today) {
        writeLocal(key, today);
        send("vuelta_dia_siguiente", source);
      }
    }
    if (!last || last !== today) markActiveToday(today);
  } catch {
    // silencioso
  }
}
