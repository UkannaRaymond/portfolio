"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BURST_COLORS, type BurstPiece } from "@/lib/burst";

// The easter egg for typing the name on a keyboard: "GM FREN" drops in as a
// row of colourful keycaps, with a burst of sticker confetti and ink rings.

const WORDS = ["GM", "FREN"];
const SHOW_MS = 3400;

export type Burst = { key: number; pieces: BurstPiece[] } | null;

function Piece({ shape, color, size }: Pick<BurstPiece, "shape" | "color" | "size">) {
  const stroke = {
    fill: "none",
    stroke: color,
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (shape) {
    case "star":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40">
          <path
            d="M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z"
            fill={color}
            stroke="#18171C"
            strokeWidth="2"
          />
        </svg>
      );
    case "squiggle":
      return (
        <svg width={size * 1.6} height={size} viewBox="0 0 48 24">
          <path d="M3 14 C9 2 15 2 18 12 C21 22 28 22 31 12 C34 2 40 4 45 12" {...stroke} />
        </svg>
      );
    case "ring":
      return (
        <span
          className="block rounded-full border-[3px]"
          style={{ width: size, height: size, borderColor: color }}
        />
      );
    case "tape":
      return (
        <span
          className="block rounded-[3px] opacity-90"
          style={{ width: size * 1.8, height: size * 0.55, background: color }}
        />
      );
    case "square":
      return (
        <span
          className="block rounded-[4px] border-2 border-ink"
          style={{ width: size * 0.8, height: size * 0.8, background: color }}
        />
      );
    default:
      return (
        <span
          className="block rounded-full border-2 border-ink"
          style={{ width: size * 0.7, height: size * 0.7, background: color }}
        />
      );
  }
}

export function HiMate({ burst, onDone }: { burst: Burst; onDone: () => void }) {
  const reduce = useReducedMotion();
  // createPortal needs `document`, which doesn't exist while the page is rendered on the server.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!burst) return undefined;
    const id = window.setTimeout(onDone, SHOW_MS);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onDone();
    window.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", key);
    };
  }, [burst, onDone]);

  if (!mounted) return null;

  let n = 0;
  return createPortal(
    <AnimatePresence>
      {burst && (
        <motion.div
          key={burst.key}
          role="status"
          aria-live="polite"
          onClick={onDone}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, delay: 0.25 } }}
          className="fixed inset-0 z-[80] grid cursor-pointer place-items-center overflow-hidden bg-ink/35 backdrop-blur-[2px]"
        >
          <span className="sr-only">GM fren! You typed my name.</span>

          {/* ink rings rippling out */}
          {!reduce &&
            ["#FCA311", "#FF8FAB", "#5B86FF"].map((c, i) => (
              <motion.span
                key={c}
                aria-hidden
                className="absolute h-40 w-40 rounded-full border-[6px]"
                style={{ borderColor: c }}
                initial={{ scale: 0.2, opacity: 0.9 }}
                animate={{ scale: 9, opacity: 0 }}
                transition={{ duration: 1.4, delay: 0.15 + i * 0.18, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}

          {/* confetti */}
          {!reduce &&
            burst.pieces.map((p) => (
              <motion.span
                key={p.id}
                aria-hidden
                className="absolute"
                initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
                animate={{
                  x: p.x,
                  y: [0, p.y, p.y + 160],
                  scale: [0, 1.15, 1],
                  rotate: p.spin,
                  opacity: [1, 1, 0],
                }}
                transition={{
                  duration: 2.4,
                  delay: 0.2 + p.delay,
                  ease: [0.16, 1, 0.3, 1],
                  times: [0, 0.45, 1],
                }}
              >
                <Piece shape={p.shape} color={p.color} size={p.size} />
              </motion.span>
            ))}

          <div aria-hidden className="relative flex flex-col items-center gap-5">
            <div className="flex flex-wrap justify-center gap-x-10 gap-y-4">
              {WORDS.map((word) => (
                <div key={word} className="flex gap-3">
                  {word.split("").map((ch) => {
                    const i = n++;
                    const tilt = [-6, 4, -3, 5, -4, 3][i % 6];
                    return (
                      <motion.span
                        key={i}
                        className="block"
                        initial={
                          reduce
                            ? { opacity: 0 }
                            : { y: -520, rotate: tilt * 6, scale: 0.5, opacity: 0 }
                        }
                        animate={
                          reduce
                            ? { opacity: 1 }
                            : { y: [-520, 0, -26, 0], rotate: tilt, scale: [0.5, 1, 1.06, 1], opacity: 1 }
                        }
                        exit={
                          reduce
                            ? { opacity: 0 }
                            : {
                                y: 600,
                                rotate: tilt * -8,
                                opacity: 0,
                                transition: { duration: 0.55, delay: i * 0.04, ease: "easeIn" },
                              }
                        }
                        transition={{
                          duration: 1.1,
                          delay: 0.1 + i * 0.08,
                          times: [0, 0.55, 0.78, 1],
                          ease: "easeOut",
                        }}
                      >
                        <span
                          className="keycap h-[clamp(4.5rem,9vw,8.5rem)] w-[clamp(4.5rem,9vw,8.5rem)] text-[clamp(3rem,6vw,5.75rem)]"
                          style={{ background: BURST_COLORS[i % BURST_COLORS.length] }}
                        >
                          {ch}
                        </span>
                      </motion.span>
                    );
                  })}
                </div>
              ))}
            </div>
            <motion.p
              initial={{ opacity: 0, y: 20, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: -3 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 1, type: "spring", stiffness: 260, damping: 16 }}
              className="rounded-full border-2 border-ink bg-paper-sheet px-5 py-1.5 font-hand text-3xl text-ink shadow-sticker"
            >
              you typed my name. gm.
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
