import { sql } from "@/lib/db";
import {
  HttpError,
  asRecord,
  assertSameSite,
  cleanEmail,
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
    rateLimit(`waitlist:${clientKey(request)}`);
    const body = asRecord(await readJson(request));
    if (!body) throw new HttpError(400, "invalid");
    if (honeypot(body)) return json({ ok: true });
    const email = cleanEmail(body.email, true);
    await sql(
      `insert into waitlist_signups (email) values ($1)
       on conflict (email) do nothing`,
      [email],
    );
    return json({ ok: true });
  } catch (error) {
    if (error instanceof HttpError) return json({ ok: false }, error.status);
    logFailure("waitlist_failed", error);
    return json({ ok: false }, 500);
  }
}
