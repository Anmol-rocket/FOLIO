import type { Metadata, Viewport } from "next";
import "@fontsource-variable/montserrat";
import "@fontsource-variable/caveat";
import "./globals.css";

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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
