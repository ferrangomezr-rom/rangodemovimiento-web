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

function scoresOf(value: unknown): number[] {
  if (!Array.isArray(value) || value.length !== 6) throw new HttpError(400, "invalid");
  return value.map((item) => {
    if (typeof item !== "number" || !Number.isInteger(item) || item < 1 || item > 10) {
      throw new HttpError(400, "invalid");
    }
    return item;
  });
}

export async function POST(request: Request) {
  try {
    assertSameSite(request);
    rateLimit(`feedback:${clientKey(request)}`);
    const body = asRecord(await readJson(request));
    if (!body) throw new HttpError(400, "invalid");
    if (honeypot(body)) return json({ ok: true });

    const rating = body.rating;
    if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new HttpError(400, "invalid");
    }
    const comment = cleanText(body.comment, 1, 2000);
    const email = cleanEmail(body.email, false);
    const includeScores = body.includeScores === true;
    const scores = includeScores ? scoresOf(body.scores) : null;

    await sql(
      `insert into map_feedback (rating, comment, email, scores)
       values ($1, $2, $3, $4::jsonb)`,
      [rating, comment, email, scores ? JSON.stringify(scores) : null],
    );
    return json({ ok: true });
  } catch (error) {
    if (error instanceof HttpError) return json({ ok: false }, error.status);
    logFailure("feedback_failed", error);
    return json({ ok: false }, 500);
  }
}
