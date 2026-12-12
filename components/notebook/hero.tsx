"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Keyboard } from "lucide-react";
import { profile } from "@/lib/data/portfolio";
import { RightNow } from "@/components/notebook/right-now";
import { VaultSketch } from "@/components/notebook/vault-sketch";
import {
  Backdrop,
  Blob,
  Crops,
  Swirl,
  Twinkle,
} from "@/components/notebook/decor";
import { HiMate, type Burst } from "@/components/notebook/hi-mate";
import { makeBurst } from "@/lib/burst";

const KEY_COLORS = [
  "bg-sticker-yellow",
  "bg-sticker-pink",
  "bg-sticker-blue",
  "bg-sticker-green",
  "bg-sticker-orange",
];
const KEY_TILT = [-3, 2, -1.5, 3, -2];

// Only real keyboards with a big screen get the easter egg.
const isLaptop = () =>
  window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)")
    .matches;

// The name as a row of keycaps. They press on hover, and light up when the
// visitor types the letters on their own keyboard. Typing the whole name in
// order calls onName, and the keycaps jump in a wave.
function Keycaps({
  word,
  onProgress,
  onName,
  cheer,
}: {
  word: string;
  onProgress?: (n: number) => void;
  onName?: () => void;
  cheer?: number;
}) {
  const [pressed, setPressed] = useState<Set<string>>(() => new Set());
  const typed = useRef("");
  const letters = word.toUpperCase().split("");
  useEffect(() => {
    const valid = new Set(letters);
    const isTyping = (t: EventTarget | null) =>
      t instanceof Element &&
      t.closest("input, textarea, select, [contenteditable='true']");
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const k = e.key?.toUpperCase();
      if (valid.has(k)) setPressed((p) => (p.has(k) ? p : new Set(p).add(k)));
      if (e.repeat || !k || k.length !== 1) return;
      // Track how much of the name has been typed so far, in order.
      const target = word.toUpperCase();
      let next = typed.current + k;
      while (next && !target.startsWith(next)) next = next.slice(1);
      typed.current = next === target ? "" : next;
      onProgress?.(next.length);
      if (next === target) onName?.();
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key?.toUpperCase();
      setPressed((p) => {
        if (!p.has(k)) return p;
        const next = new Set(p);
        next.delete(k);
        return next;
      });
    };
    const clear = () => setPressed(new Set());
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [word, onName, onProgress]);
  return (
    <h1
      aria-label={profile.name}
      className="flex flex-wrap gap-2 sm:gap-2.5 md:flex-nowrap"
    >
      {letters.map((letter, i) => (
        <motion.span
          key={i}
          aria-hidden
          initial={{ opacity: 0, y: -36 }}
          animate={
            cheer
              ? { opacity: 1, y: [0, -30, 0, -10, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={
            cheer
              ? { duration: 0.9, delay: i * 0.08, ease: "easeOut" }
              : {
                  type: "spring",
                  stiffness: 260,
                  damping: 18,
                  delay: 0.15 + i * 0.07,
                }
          }
          style={{ rotate: KEY_TILT[i % KEY_TILT.length] + "deg" }}
          className="block"
        >
          <span
            data-pressed={pressed.has(letter)}
            style={{
              width: "clamp(3.6rem, 8vw, 6.5rem)",
              height: "clamp(3.6rem, 8vw, 6.5rem)",
              fontSize: "clamp(2.6rem, 6.5vw, 4.8rem)",
              flex: "0 0 auto",
            }}
            className={
              "keycap hero-keycap " + KEY_COLORS[i % KEY_COLORS.length]
            }
          >
            {letter}
          </span>
        </motion.span>
      ))}
    </h1>
  );
}

// "psst, type my name": one dot per letter, filling with that keycap's colour as you type.
function TypeHint({ word, progress }: { word: string; progress: number }) {
  const letters = word.toUpperCase().split("");
  return (
    <span className="mt-4 hidden w-fit items-center gap-2.5 text-sm font-medium text-ink md:flex">
      <Keyboard size={18} aria-hidden />
      <span>
        hey, type{" "}
        <span className="font-semibold underline decoration-brand decoration-2 underline-offset-4">
          my name
        </span>
      </span>
      <span className="ml-1 flex items-center gap-1.5" aria-hidden>
        {letters.map((_, i) => (
          <span
            key={i}
            className={
              "h-2 w-2 rounded-full transition-colors duration-200 " +
              (i < progress ? KEY_COLORS[i % KEY_COLORS.length] : "bg-ink/15")
            }
          />
        ))}
      </span>
    </span>
  );
}

export function Hero() {
  const [progress, setProgress] = useState(0);
  const [burst, setBurst] = useState<Burst>(null);
  const onName = useCallback(() => {
    if (!isLaptop()) return;
    setBurst({ key: Date.now(), pieces: makeBurst() });
  }, []);
  const done = useCallback(() => {
    setBurst(null);
    setProgress(0);
  }, []);

  return (
    <section
      id="top"
      className="hero-intro-grid relative isolate mx-auto grid max-w-6xl items-start gap-x-8 gap-y-6 px-5 pb-4 pt-24 md:px-8 md:pb-3 md:pt-32"
    >
      <Backdrop label="01 / hello">
        <Blob
          className="-right-40 -top-40 h-[560px] w-[560px]"
          color="bg-sticker-yellow/35"
        />
        <Blob
          className="-left-40 bottom-24 h-80 w-80"
          color="bg-sticker-blue/15"
          shape={1}
        />
        <Swirl
          className="bottom-24 h-56 md:h-72"
          color="rgba(255,143,171,0.22)"
        />
        <Crops className="inset-x-6 bottom-8 top-24 xl:inset-x-24" />
        <Twinkle className="left-[46%] top-[22%]" color="#5B86FF" size={20} />
        <Twinkle
          className="bottom-[18%] right-[12%]"
          color="#FF8FAB"
          size={26}
          delay={1.2}
        />
        <Twinkle
          className="left-[12%] top-[16%] hidden md:block"
          size={18}
          delay={0.6}
        />
      </Backdrop>
      <span
        aria-hidden
        className="ghost-text absolute -right-6 top-[14%] hidden font-display text-[19rem] leading-none md:block lg:-right-24"
      >
        0x
      </span>
      <span
        aria-hidden
        className="coffee-ring right-[6%] top-[52%] hidden h-40 w-40 md:block"
      />

      <div className="hero-security-art relative order-2 self-center md:col-start-1 md:row-start-1">
        <VaultSketch className="w-full" />
      </div>

      <div className="relative order-1 self-center md:order-2 md:col-start-2 md:row-start-1">
        <p className="relative mb-3 translate-y-2 -rotate-2 font-hand text-3xl text-ink-soft md:mb-0 md:-translate-y-6 md:text-5xl">
          hi, my name is
        </p>
        <div className="mt-0 md:mt-1">
          <Keycaps
            word={profile.name}
            onProgress={setProgress}
            onName={onName}
            cheer={burst?.key}
          />
        </div>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft md:text-2xl"
        >
          {profile.tagline} <TypeHint word={profile.name} progress={progress} />
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="mt-7 flex flex-wrap gap-3"
        >
          <a href="#contact" className="btn-ink px-7 py-3.5 text-lg">
            Say hello
          </a>
          {profile.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost px-7 py-3.5 text-lg"
            >
              Download CV
            </a>
          ) : (
            <a href="#work" className="btn-ghost px-7 py-3.5 text-lg">
              See the work
            </a>
          )}
        </motion.div>
      </div>

      <div className="relative order-3 md:col-span-2">
        <RightNow />
      </div>
      <HiMate burst={burst} onDone={done} />
    </section>
  );
}
