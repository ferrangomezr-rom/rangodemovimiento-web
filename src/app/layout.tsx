import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RegisterSW } from "@/components/RegisterSW";
import { SITE_ORIGIN, SHARE_DESCRIPTION, SHARE_TITLE, shareMetadata } from "@/lib/share";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  style: ["normal", "italic"],
});

const figtree = Figtree({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  ...shareMetadata({ title: SHARE_TITLE, description: SHARE_DESCRIPTION, path: "/", absoluteTitle: true }),
  title: {
    default: SHARE_TITLE,
    template: "%s · ROM",
  },
  applicationName: "ROM",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: {
    capable: true,
    title: "ROM",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${fraunces.variable} ${figtree.variable}`}>
      <body style={{ fontFamily: "var(--font-body), sans-serif" }}>
        <a className="skip" href="#contenido">
          Saltar al contenido
        </a>
        <Header />
        <main className="site-main" id="contenido">
          {children}
        </main>
        <Footer />
        <RegisterSW />
      </body>
    </html>
  );
}
