import type { CSSProperties, ReactNode } from "react";

// The page is a stack of bands that alternate between notebook paper and the
// night. Each band tears into the one above it with a zigzag edge.
const TONES = {
  paper: { className: "ruled notebook text-ink", color: "#F0EFEB" },
  night: { className: "night-glow text-night-text", color: "#0D0D12" },
} as const;

export function Band({ tone, edge = true, children }: { tone: keyof typeof TONES; edge?: boolean; children: ReactNode }) {
  const t = TONES[tone];
  return (
    <div className={`relative overflow-x-clip ${t.className}`}>
      {edge && <span aria-hidden className="band-edge" style={{ "--band": t.color } as CSSProperties} />}
      {children}
    </div>
  );
}
