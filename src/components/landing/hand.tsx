import Image from "next/image";

/** A loose, hand-drawn underline (two strokes) placed under a word. */
export function Scribble({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 24" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 15c48-7 104-10 160-9 46 1 92 4 134 9" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M38 20c52-5 112-6 170-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".55" />
    </svg>
  );
}

/** A sketchy curved arrow for handwritten annotations. */
export function SketchArrow({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg className={className} viewBox="0 0 90 60" fill="none" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M4 8c20 2 44 12 58 30 4 5 7 10 9 15" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M58 48l13 6 2-14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const BLOBS = [
  "58% 42% 55% 45% / 45% 55% 45% 55%",
  "42% 58% 38% 62% / 55% 40% 60% 45%",
  "63% 37% 47% 53% / 40% 62% 38% 60%",
  "47% 53% 60% 40% / 58% 44% 56% 42%",
];

/**
 * A hand-drawn illustration sitting on a soft, irregular tinted blob.
 * The drawings are on white paper, so they're multiplied onto the tint.
 */
export function Illustration({
  src,
  alt,
  width,
  height,
  blob = 0,
  tint = "bg-blush",
  className = "",
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  blob?: number;
  tint?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div className={`relative isolate ${className}`}>
      <div className={`absolute inset-[6%] -z-10 ${tint}`} style={{ borderRadius: BLOBS[blob % BLOBS.length] }} aria-hidden="true" />
      <Image src={src} alt={alt} width={width} height={height} priority={priority} className="ink-illustration wiggle relative h-auto w-full" />
    </div>
  );
}
