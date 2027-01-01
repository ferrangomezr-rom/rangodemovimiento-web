const ORIGIN = "https://rangodemovimiento.com";
const PATHS = [
  "/",
  "/self-check",
  "/anclajes",
  "/guia",
  "/diario-rom",
  "/el-diario",
  "/sobre-ferran",
  "/seguros",
  "/trabaja-conmigo",
  "/lecturas",
  "/privacidad",
];

export function GET() {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PATHS.map((path) => `  <url><loc>${ORIGIN}${path === "/" ? "/" : path}</loc></url>`).join("\n")}
</urlset>
`;
  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
