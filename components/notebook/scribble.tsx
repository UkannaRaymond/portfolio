"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

type MarkType = "circle" | "under";

const PATHS: Record<MarkType, string> = {
  circle: "M10 34 C4 18 30 5 56 5 C82 5 98 14 97 27 C96 41 72 48 46 47 C20 46 4 38 7 24 C9 14 24 8 42 7",
  under: "M2 6 C20 2 38 9 56 5 C70 2 84 7 98 4 M30 9 C48 6 66 10 86 8",
};
const COLORS: Record<MarkType, string> = { circle: "#FF7A45", under: "#5B86FF" };

function Mark({ type, children, delay }: { type: MarkType; children: ReactNode; delay: number }) {
  const circle = type === "circle";
  return (
    <span className="relative inline-block whitespace-nowrap">
      <span className="relative z-[1] text-ink">{children}</span>
      <svg
        aria-hidden
        viewBox={circle ? "0 0 100 52" : "0 0 100 12"}
        preserveAspectRatio="none"
        className={circle ? "pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+1rem)] overflow-visible" : "pointer-events-none absolute -bottom-2 left-0 h-3 w-full overflow-visible"}
      >
        <motion.path
          d={PATHS[type]}
          fill="none"
          stroke={COLORS[type]}
          strokeWidth={circle ? 2.2 : 2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ pathLength: { duration: circle ? 0.9 : 0.6, delay, ease: [0.65, 0, 0.35, 1] }, opacity: { duration: 0.01, delay } }}
        />
      </svg>
    </span>
  );
}

const TOKEN = /\{(circle|under)\|([^}]+)\}/g;

// Write {circle|some words} or {under|some words} in text; everything else is plain.
export function ScribbleText({ text, startDelay = 0.2 }: { text: string; startDelay?: number }) {
  const parts: ReactNode[] = [];
  let last = 0;
  let n = 0;
  for (const m of text.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push(
      <Mark key={at} type={m[1] as MarkType} delay={startDelay + n++ * 0.35}>
        {m[2]}
      </Mark>,
    );
    last = at + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
