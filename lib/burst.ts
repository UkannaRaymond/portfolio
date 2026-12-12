export const BURST_COLORS = [
  "#FFD23F",
  "#FF8FAB",
  "#5B86FF",
  "#7BD389",
  "#FF7A45",
  "#B79CFF",
];

export type BurstPiece = {
  id: number;
  shape: "dot" | "square" | "star" | "squiggle" | "tape" | "ring";
  color: string;
  x: number;
  y: number;
  spin: number;
  size: number;
  delay: number;
};

// Confetti pieces are made once per burst, when it starts (not while rendering).
export function makeBurst(): BurstPiece[] {
  const shapes: BurstPiece["shape"][] = [
    "dot",
    "square",
    "star",
    "squiggle",
    "tape",
    "ring",
  ];
  return Array.from({ length: 46 }, (_, i) => {
    const angle = (i / 46) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 220 + Math.random() * 420;
    return {
      id: i,
      shape: shapes[i % shapes.length],
      color: BURST_COLORS[i % BURST_COLORS.length],
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.75,
      spin: (Math.random() - 0.5) * 720,
      size: 14 + Math.random() * 20,
      delay: Math.random() * 0.15,
    };
  });
}
