import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Self-hosted, preloaded variable fonts. next/font also emits a metric-matched
// fallback face (size-adjust / ascent overrides), so text doesn't reflow when
// the real font swaps in — this is what keeps CLS near zero on slow networks.
const montserrat = localFont({
  src: [
    { path: "./fonts/montserrat-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
  ],
  variable: "--font-montserrat",
  display: "swap",
  preload: true,
  fallback: ["Folio Sans Fallback", "Arial", "Helvetica", "sans-serif"],
  adjustFontFallback: "Arial",
});

const caveat = localFont({
  src: "./fonts/caveat-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-caveat",
  display: "swap",
  preload: false, // decorative; don't compete with critical CSS on slow networks
  fallback: ["Segoe Print", "Bradley Hand", "cursive"],
  adjustFontFallback: false,
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://folio-three-ivory-20.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Folio by Work2Hire",
    title: "Folio by Work2Hire — Turn your resume into a portfolio website",
    description: "Upload a PDF resume and get a polished, animated portfolio website in seconds. 8 templates, live editing, share links and one-click export.",
    images: [{ url: "/og.png", width: 1440, height: 900, alt: "Folio by Work2Hire" }],
  },
  twitter: { card: "summary_large_image", images: ["/og.png"] },
  title: "Folio by Work2Hire — Turn your resume into a portfolio website",
  description:
    "Upload a PDF resume and get a polished, responsive portfolio website in seconds. Four designer templates, live editing, shareable links and one-click export.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
