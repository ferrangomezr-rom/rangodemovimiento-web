import { TOPIC_LABELS } from "@/lib/contact";
import { sql } from "@/lib/db";
import {
  HttpError,
  asRecord,
  assertSameSite,
  cleanEmail,
  cleanText,
  clientKey,
  honeypot,
  json,
  logFailure,
  rateLimit,
  readJson,
} from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    assertSameSite(request);
    rateLimit(`contact:${clientKey(request)}`);
    const body = asRecord(await readJson(request));
    if (!body) throw new HttpError(400, "invalid");
    if (honeypot(body)) return json({ ok: true });

    const name = cleanText(body.name, 1, 120);
    const email = cleanEmail(body.email, true);
    const message = cleanText(body.message, 1, 4000);
    const uiLang = body.lang === "ca" || body.lang === "en" ? body.lang : "es";
    const preferred = body.preferred === "ca" ? "ca" : "es";
    const topicId = typeof body.topic === "string" ? body.topic : "";
    const topic = TOPIC_LABELS[topicId];
    if (!topic || !email) throw new HttpError(400, "invalid");

    await sql(
      `insert into contact_messages (name, email, ui_lang, preferred_lang, topic, message)
       values ($1, $2, $3, $4, $5, $6)`,
      [name, email, uiLang, preferred, topic, message],
    );
    return json({ ok: true });
  } catch (error) {
    if (error instanceof HttpError) return json({ ok: false }, error.status);
    logFailure("contact_failed", error);
    return json({ ok: false }, 500);
  }
}
