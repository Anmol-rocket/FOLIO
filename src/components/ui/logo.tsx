import Link from "next/link";

/** Folio mark: an "F" monogram with the cobalt dot. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="32" fill="#0a1317" />
      <path d="M22 18h22v7H30v6h12v7H30v10h-8z" fill="#fff" />
      <circle cx="46" cy="44" r="5" fill="#0064e0" />
    </svg>
  );
}

/** Wordmark: big "Folio", small "by Work2Hire". */
export function Logo({ href = "/", tone = "dark" }: { href?: string; tone?: "dark" | "light" }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Folio by Work2Hire — home">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className={`text-xl font-bold tracking-[-0.03em] ${tone === "light" ? "text-white" : "text-ink-deep"}`}>Folio</span>
        <span className={`mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${tone === "light" ? "text-white/60" : "text-steel"}`}>
          by Work<span className="text-primary">2</span>Hire
        </span>
      </span>
    </Link>
  );
}
