"use client";

import { useState } from "react";
import { Check, GitBranch, GitMerge } from "lucide-react";
import { learning } from "@/lib/data/portfolio";
import { Heading, Reveal } from "@/components/notebook/ui";
import { Backdrop, Blob, Dots } from "@/components/notebook/decor";

// What's being learned right now, drawn as open branches forking off main.
function Branches() {
  return (
    <div className="relative pl-14">
      <span className="absolute bottom-0 left-[18px] top-0 w-[3px] rounded-full bg-ink" aria-hidden />
      <span className="absolute -top-1 left-[9px] grid h-5 w-5 place-items-center rounded-full border-[3px] border-ink bg-paper-sheet" aria-hidden />
      <p className="mb-6 font-mono text-xs font-semibold text-ink-mute">main</p>
      <ul className="grid gap-5">
        {learning.now.map((b, i) => (
          <li key={b.branch} className="relative">
            <span className="absolute -left-[38px] -top-5 h-[calc(50%+20px)] w-[38px] rounded-bl-[18px] border-b-[3px] border-l-[3px] border-dashed border-ink/70" aria-hidden />
            <Reveal delay={i * 0.06}>
              <article className="group relative rounded-[14px] border-2 border-ink bg-paper-sheet px-5 py-4 shadow-sticker transition-transform duration-200 hover:-translate-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink ${b.color}`}>
                    <GitBranch size={12} aria-hidden />
                    learning/{b.branch}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-mute">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-75 motion-reduce:hidden" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
                    </span>
                    in progress
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl uppercase leading-none md:text-3xl">{b.title}</h3>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">{b.note}</p>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}

// What's already learned, as a terminal printing the merge history.
function Merged() {
  return (
    <div className="relative rounded-[14px] border-2 border-ink bg-ink p-5 text-paper shadow-card md:p-7">
      <div className="mb-5 flex items-center gap-2" aria-hidden>
        <span className="h-3 w-3 rounded-full bg-sticker-orange" />
        <span className="h-3 w-3 rounded-full bg-sticker-yellow" />
        <span className="h-3 w-3 rounded-full bg-sticker-green" />
      </div>
      <p className="font-mono text-sm text-paper/60">
        <span className="text-sticker-green">ukanna</span>:<span className="text-sticker-blue">~/brain</span>$ git log --merges main
      </p>
      <ol className="mt-5 grid gap-5">
        {learning.learned.map((m) => (
          <li key={m.area}>
            <p className="flex items-center gap-2 font-mono text-sm">
              <GitMerge size={16} className="text-brand" aria-hidden />
              <span className="text-paper/60">merged</span>
              <span className="font-semibold">{m.area}</span>
            </p>
            <ul className="mt-2 flex flex-wrap gap-2 pl-6">
              {m.items.map((it) => (
                <li key={it} className="inline-flex items-center gap-1 rounded-full border border-paper/25 px-2.5 py-0.5 font-mono text-xs text-paper/90">
                  <Check size={11} className="text-sticker-green" aria-hidden />
                  {it}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className="mt-6 font-mono text-sm text-paper/60">
        <span className="text-sticker-green">ukanna</span>:<span className="text-sticker-blue">~/brain</span>${" "}
        <span className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-brand motion-reduce:animate-none" aria-hidden />
      </p>
    </div>
  );
}

const VIEWS = [
  ["now", "currently learning", "bg-sticker-yellow"],
  ["done", "already learned", "bg-sticker-green"],
] as const;

export function Learning() {
  // On phones the two halves share one spot and you flip between them.
  const [view, setView] = useState<"now" | "done">("now");
  return (
    <section id="learning" aria-labelledby="learning-title" className="relative isolate mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-28">
      <Backdrop label="03 / learning" dark>
        <Blob className="-right-32 top-4 h-[480px] w-[480px]" color="bg-sticker-green/15" />
        <Blob className="-left-28 bottom-0 h-96 w-96" color="bg-sticker-lilac/15" shape={2} />
        <Dots className="left-[4%] top-10 h-48 w-60" color="rgba(236,235,230,0.22)" />
      </Backdrop>
      <div className="grid-paper relative rounded-[14px] border-2 border-ink px-4 py-9 text-ink shadow-card md:px-12 md:py-16">
        <span className="tape -top-3 left-12 -rotate-3" aria-hidden />
        <span className="tape -top-3 right-12 rotate-[4deg]" aria-hidden />
        <Reveal>
          <Heading id="learning-title" sticker="git log" stickerColor="bg-sticker-green" note="open branches I'm working on, and what's already merged into main">
            Learning log
          </Heading>
        </Reveal>
        <div role="tablist" aria-label="Learning log" className="mt-8 grid grid-cols-2 rounded-full border-2 border-ink bg-paper-sheet p-1 lg:hidden">
          {VIEWS.map(([key, label, color]) => (
            <button key={key} type="button" role="tab" aria-selected={view === key} onClick={() => setView(key)} className={`rounded-full px-3 py-2 text-sm font-semibold transition-colors ${view === key ? `${color} border-2 border-ink` : "border-2 border-transparent text-ink-soft"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-8 grid items-start gap-14 lg:mt-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className={view === "now" ? "" : "hidden lg:block"}>
            <h3 className="mb-6 hidden font-hand text-3xl lg:block"><span className="highlight bg-sticker-yellow">currently learning</span></h3>
            <Branches />
          </div>
          <Reveal delay={0.1} className={`lg:sticky lg:top-28 ${view === "done" ? "" : "hidden lg:block"}`}>
            <h3 className="mb-6 hidden font-hand text-3xl lg:block"><span className="highlight bg-sticker-green">already learned</span></h3>
            <Merged />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
