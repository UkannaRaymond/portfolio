import type { ReactNode } from "react";

// Quiet background shapes. Everything sits behind the content and ignores the mouse.
export function Backdrop({ children, label, dark = false }: { children?: ReactNode; label?: string; dark?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden">
      <div className="absolute inset-0 opacity-60">{children}</div>
      {label && (
        <span className={`absolute bottom-6 left-6 hidden font-mono text-[11px] uppercase tracking-[0.2em] md:block xl:left-28 ${dark ? "text-night-mute/60" : "text-ink-mute/70"}`}>
          {label}
        </span>
      )}
    </div>
  );
}

const SHAPES = ["58% 42% 55% 45% / 52% 60% 40% 48%", "42% 58% 38% 62% / 55% 45% 55% 45%", "50% 50% 62% 38% / 40% 58% 42% 60%"];

export function Blob({ className = "", color = "bg-sticker-yellow/40", shape = 0 }: { className?: string; color?: string; shape?: number }) {
  return <span className={`absolute ${color} ${className}`} style={{ borderRadius: SHAPES[shape % SHAPES.length] }} />;
}

export function Dots({ className = "", color = "rgba(24,23,28,0.22)" }: { className?: string; color?: string }) {
  const mask = "radial-gradient(closest-side, #000 40%, transparent)";
  return (
    <span
      className={`absolute ${className}`}
      style={{ backgroundImage: `radial-gradient(${color} 1.6px, transparent 1.8px)`, backgroundSize: "18px 18px", maskImage: mask, WebkitMaskImage: mask }}
    />
  );
}

// Viewfinder-style corner marks
export function Crops({ className = "inset-6", color = "border-ink/30" }: { className?: string; color?: string }) {
  const c = `absolute h-7 w-7 ${color}`;
  return (
    <span className={`absolute hidden md:block ${className}`}>
      <span className={`${c} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${c} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${c} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${c} bottom-0 right-0 border-b-2 border-r-2`} />
    </span>
  );
}

// ---- extra hero dressing (same pieces as the reference) ----

export function Twinkle({
  className = "",
  color = "#FCA311",
  size = 22,
  delay = 0,
}: {
  className?: string;
  color?: string;
  size?: number;
  delay?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`twinkle absolute ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <path
        d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z"
        fill={color}
      />
    </svg>
  );
}

export function Swirl({
  className = "",
  color = "rgba(255,210,63,0.35)",
  width = 56,
}: {
  className?: string;
  color?: string;
  width?: number;
}) {
  return (
    <svg
      viewBox="0 0 1440 400"
      preserveAspectRatio="none"
      className={`absolute w-full ${className}`}
    >
      <path
        d="M-60 300 C180 60 420 380 680 230 S1060 20 1500 170"
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
    </svg>
  );
}

// Small pencil doodles for the margins of the notebook.
const DOODLES = {
  star: "M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z",
  squiggle: "M3 22 C9 6 15 6 18 20 C21 34 28 34 31 20 C34 6 40 8 46 18",
  arrow: "M4 8 C18 4 34 14 34 32 M26 26 L34 34 L40 24",
  spark:
    "M22 2 L22 14 M22 28 L22 40 M2 21 L14 21 M30 21 L42 21 M8 7 L15 14 M29 28 L36 35 M36 7 L29 14 M15 28 L8 35",
  loop: "M4 30 C12 30 14 8 24 8 C34 8 30 26 22 24 C14 22 22 6 34 10 C42 13 40 30 44 32",
} as const;

export function Doodle({
  type = "star",
  className = "",
  size = 44,
  color = "#18171C",
}: {
  type?: keyof typeof DOODLES;
  className?: string;
  size?: number;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 46 42"
      width={size}
      height={size}
      aria-hidden
      className={`pointer-events-none absolute ${className}`}
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={DOODLES[type]} />
    </svg>
  );
}
