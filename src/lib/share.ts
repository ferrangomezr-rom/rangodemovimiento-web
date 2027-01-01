import type { Metadata } from "next";

/**
 * Metadatos para compartir (Open Graph / Twitter Card).
 * En preview, la imagen y las URL apuntan al propio despliegue de preview,
 * para que la tarjeta muestre esta versión y no la de producción.
 */
export const SHARE_TITLE = "ROM · Rango de Movimiento";

export const SHARE_DESCRIPTION =
  "ROM es un sistema: el Mapa ROM, el Diario de Movimientos, la Newsletter y ROMA. Dos minutos para ver qué parte de tu vida tienes más olvidada ahora mismo.";

export const SITE_ORIGIN =
  process.env.VERCEL_ENV !== "production" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://rangodemovimiento.com";

/** Las URL canónicas apuntan siempre al dominio público, también desde una vista previa. */
export const CANONICAL_ORIGIN = "https://rangodemovimiento.com";

const SHARE_IMAGE = {
  url: "/og-rom.png",
  width: 1200,
  height: 630,
  alt: "ROM · Rango de Movimiento. El Mapa, el Diario, la Newsletter y ROMA.",
  type: "image/png",
};

export function shareMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: `${CANONICAL_ORIGIN}${path === "/" ? "/" : path}` },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "ROM · Rango de Movimiento",
      type: "website",
      locale: "es_ES",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: SHARE_IMAGE.url, alt: SHARE_IMAGE.alt }],
    },
  };
}
