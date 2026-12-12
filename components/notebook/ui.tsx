"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { GithubIcon, LinkedinIcon, XIcon } from "@/components/icons";
import type { SocialName } from "@/lib/data/portfolio";

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

type HeadingProps = {
  children: ReactNode;
  sticker?: string;
  stickerColor?: string;
  note?: string;
  dark?: boolean;
  id?: string;
};

// Big condensed headline with an optional tilted tag and a handwritten note.
export function Heading({
  children,
  sticker,
  stickerColor = "bg-brand",
  note,
  dark = false,
  id,
}: HeadingProps) {
  return (
    <div>
      <div className="relative inline-block">
        <h2
          id={id}
          className={`font-display text-[2.75rem] uppercase leading-[0.95] sm:text-[3.25rem] md:text-7xl ${dark ? "text-night-text" : "text-ink"}`}
        >
          {children}
        </h2>
        {sticker && (
          <span
            className={`absolute -right-6 -top-5 rotate-[8deg] whitespace-nowrap rounded-full border-2 border-ink px-3 py-1 font-mono text-xs font-semibold text-ink shadow-sticker md:-right-10 ${stickerColor}`}
          >
            {sticker}
          </span>
        )}
      </div>
      {note && (
        <p
          className={`mt-2 font-hand text-xl sm:text-2xl md:text-[1.7rem] ${dark ? "text-night-mute" : "text-ink-soft"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

export function SocialIcon({
  name,
  size = 22,
}: {
  name: SocialName;
  size?: number;
}) {
  const Icon =
    name === "github" ? GithubIcon : name === "linkedin" ? LinkedinIcon : XIcon;
  return <Icon width={size} height={size} />;
}

// A small "swipe" note shown above a .rail on phones only.
export function SwipeHint({ count }: { count: number }) {
  return (
    <p
      aria-hidden
      className="mt-6 flex items-center justify-end gap-2 font-hand text-xl text-ink-soft md:hidden"
    >
      swipe through all {count}{" "}
      <span className="inline-block animate-[nudge_1.6s_ease-in-out_infinite] motion-reduce:animate-none">
        &rarr;
      </span>
    </p>
  );
}
