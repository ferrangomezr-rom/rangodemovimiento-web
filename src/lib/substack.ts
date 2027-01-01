export type SubstackPost = {
  title: string;
  link: string;
  excerpt: string;
  image: string | null;
};

const FEED = "https://ferrangomez.substack.com/feed";
const TTL_MS = 45 * 60 * 1000;

let memory: { at: number; posts: SubstackPost[] } | null = null;

function decode(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function tag(block: string, name: string): string {
  const match = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return match ? decode(match[1]).trim() : "";
}

function plain(value: string): string {
  return decode(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function imageFrom(block: string): string | null {
  const enclosure = block.match(/<enclosure\b[^>]*\burl="([^"]+)"/i);
  const inline = block.match(/<img\b[^>]*\bsrc="([^"]+)"/i);
  const candidate = enclosure?.[1] || inline?.[1] || "";
  if (!candidate.startsWith("https://")) return null;
  try {
    const url = new URL(decode(candidate));
    if (url.protocol !== "https:") return null;
    if (!/(^|\.)substack\.com$|(^|\.)substackcdn\.com$|substack-post-media\.s3\.amazonaws\.com$/.test(url.hostname)) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

// Piezas que no se destacan en la portada. Se filtran antes de tomar las tres siguientes.
const EXCLUDED_TITLES = new Set([
  "no somos una cosa",
  "es navidad y no aceptas tu realidad",
]);

function normalizedTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[«»"“”'’.!¡?¿…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseFeed(xml: string): SubstackPost[] {
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  const posts: SubstackPost[] = [];
  for (const block of blocks) {
    const title = plain(tag(block, "title"));
    const link = tag(block, "link");
    if (!title || !link.startsWith("https://ferrangomez.substack.com/")) continue;
    if (EXCLUDED_TITLES.has(normalizedTitle(title))) continue;
    const raw = plain(tag(block, "description"));
    const excerpt = raw.length > 140 ? `${raw.slice(0, 140).replace(/\s+\S*$/, "")}…` : raw;
    posts.push({ title, link, excerpt, image: imageFrom(block) });
    if (posts.length === 3) break;
  }
  return posts;
}

export async function latestPosts(): Promise<SubstackPost[]> {
  if (memory && Date.now() - memory.at < TTL_MS) return memory.posts;
  try {
    const response = await fetch(FEED, {
      next: { revalidate: 2700 },
      signal: AbortSignal.timeout(8000),
      headers: { accept: "application/rss+xml, application/xml, text/xml" },
    });
    if (!response.ok) return memory?.posts ?? [];
    const posts = parseFeed(await response.text());
    if (posts.length) memory = { at: Date.now(), posts };
    return posts;
  } catch {
    return memory?.posts ?? [];
  }
}
