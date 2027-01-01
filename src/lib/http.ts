export class HttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

const hits = globalThis as unknown as { romHits?: Map<string, number[]> };

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

export function assertSameSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === null) return;
  if (site === "same-origin" || site === "none") return;
  throw new HttpError(403, "forbidden");
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return ip.slice(0, 64);
}

export function rateLimit(key: string) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const max = 30;
  hits.romHits ??= new Map();
  const recent = (hits.romHits.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= max) throw new HttpError(429, "rate");
  recent.push(now);
  hits.romHits.set(key, recent);
}

export async function readJson(request: Request, max = 8000): Promise<unknown> {
  const type = request.headers.get("content-type") ?? "";
  if (!type.toLowerCase().includes("application/json")) {
    throw new HttpError(415, "invalid");
  }
  const text = await request.text();
  if (text.length > max) throw new HttpError(413, "too_large");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "invalid");
  }
}

export function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function honeypot(record: Record<string, unknown>): boolean {
  return typeof record.website === "string" && record.website.trim() !== "";
}

export function cleanText(value: unknown, min: number, max: number): string {
  if (typeof value !== "string") throw new HttpError(400, "invalid");
  const text = value.trim();
  if (text.length < min || text.length > max) throw new HttpError(400, "invalid");
  return text;
}

export function cleanEmail(value: unknown, required: boolean): string | null {
  if (value == null || value === "") {
    if (required) throw new HttpError(400, "invalid");
    return null;
  }
  if (typeof value !== "string") throw new HttpError(400, "invalid");
  const email = value.trim().toLowerCase();
  if (
    email.length > 200 ||
    /[\r\n\s]/.test(email) ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    throw new HttpError(400, "invalid");
  }
  return email;
}

export function logFailure(scope: string, error: unknown) {
  const message = error instanceof Error ? error.message : "unknown";
  if (/postgres:\/\/|database_url|password/i.test(message)) {
    console.error(scope);
    return;
  }
  console.error(scope, message);
}
