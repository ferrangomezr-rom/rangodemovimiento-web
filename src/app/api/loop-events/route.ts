import { sql } from "@/lib/db";
import {
  HttpError,
  asRecord,
  assertSameSite,
  clientKey,
  json,
  logFailure,
  rateLimit,
  readJson,
} from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Medición mínima del bucle de ROM: 3 eventos anónimos, sin cookies, sin PII, sin terceros.
const EVENTS = new Set(["mapa_completado", "diario_hoy_guardado", "vuelta_dia_siguiente"]);
const SOURCES = new Set(["mapa_guardado", "mapa_llevar_hoy", "diario_guardar_hoy", "entrada"]);

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";
const onVercel = (process.env.VERCEL ?? "") !== "";

function optionalDay(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new HttpError(400, "invalid");
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, "invalid");
  }
  return value;
}

function optionalPath(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string") throw new HttpError(400, "invalid");
  const path = value.trim();
  if (path.length > 80 || !/^\/[a-z0-9\-_/]*$/i.test(path)) throw new HttpError(400, "invalid");
  return path;
}

function optionalSource(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !SOURCES.has(value)) throw new HttpError(400, "invalid");
  return value;
}

let tableReady: Promise<void> | undefined;

async function ensureTable() {
  tableReady ??= sql(
    `create table if not exists loop_events (
      id bigserial primary key,
      event text not null,
      day date,
      path text,
      source text,
      created_at timestamptz not null default now(),
      constraint loop_events_event_check check (event in ('mapa_completado', 'diario_hoy_guardado', 'vuelta_dia_siguiente'))
    )`,
  )
    .then(() => undefined)
    .catch((error: unknown) => {
      tableReady = undefined;
      throw error;
    });
  return tableReady;
}

export async function POST(request: Request) {
  let event: string;
  let day: string | null;
  let path: string | null;
  let source: string | null;
  try {
    assertSameSite(request);
    rateLimit(`loop-events:${clientKey(request)}`);
    const body = asRecord(await readJson(request, 1000));
    if (!body) throw new HttpError(400, "invalid");
    if (typeof body.event !== "string" || !EVENTS.has(body.event)) {
      throw new HttpError(400, "invalid_event");
    }
    event = body.event;
    day = optionalDay(body.day);
    path = optionalPath(body.path);
    source = optionalSource(body.source);
  } catch (error) {
    if (error instanceof HttpError) {
      const code = error.code === "invalid_event" ? "invalid_event" : "invalid";
      return json({ ok: false, error: code }, error.status);
    }
    return json({ ok: false, error: "invalid" }, 400);
  }

  // En Vercel sin DATABASE_URL no hay dónde persistir de forma duradera: responder limpio.
  if (databaseUrl === "" && onVercel) {
    return json({ ok: true, persisted: false });
  }

  try {
    await ensureTable();
    await sql(
      `insert into loop_events (event, day, path, source) values ($1, $2::date, $3, $4)`,
      [event, day, path, source],
    );
    return json({ ok: true, persisted: true });
  } catch (error) {
    logFailure("loop_events_not_persisted", error);
    return json({ ok: true, persisted: false });
  }
}
