import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio",
  description: "A personal portfolio website generated from a resume with Folio by Work2Hire.",
  icons: { icon: "/favicon.svg" },
  // Share links carry private data in the URL fragment; the bare /p route has nothing to index.
  robots: { index: false },
};

/** Bare root layout: shared portfolios render with their own template CSS only. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
