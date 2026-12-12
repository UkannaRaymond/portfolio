"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { GithubIcon } from "@/components/icons";
import { profile, projects, type WorkProject } from "@/lib/data/portfolio";
import { Heading, Reveal, SwipeHint } from "@/components/notebook/ui";
import { Backdrop, Blob } from "@/components/notebook/decor";

const PREVIEW = 4;
const FILTERS = [
  { key: "all", label: "All", color: "bg-sticker-yellow" },
  { key: "web3", label: "Web3", color: "bg-sticker-lilac" },
  { key: "web2", label: "Web2", color: "bg-sticker-green" },
] as const;
type Filter = (typeof FILTERS)[number]["key"];

// Folder-tab cards. Diagonal pattern: ink, yellow / yellow, ink.
const THEMES = [
  {
    body: "bg-ink text-paper",
    tab: "bg-ink text-paper",
    mute: "text-paper/70",
    tag: "border-paper/30",
  },
  {
    body: "bg-sticker-yellow text-ink",
    tab: "bg-sticker-yellow text-ink",
    mute: "text-ink/75",
    tag: "border-ink/30",
  },
];

function ProjectCard({
  project,
  index,
}: {
  project: WorkProject;
  index: number;
}) {
  const theme = THEMES[(index + Math.floor(index / 2)) % 2];
  const web3 = project.tags[0] === "Web3";
  const link =
    "inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4 hover:decoration-brand";
  return (
    <article className="group relative flex h-full flex-col pt-8 transition-transform duration-300 hover:-translate-y-1">
      <div
        className={`absolute left-0 top-0 flex h-9 items-center rounded-t-[14px] border-2 border-b-0 border-ink px-5 font-mono text-xs font-semibold ${theme.tab}`}
      >
        {project.tags[0]}
      </div>
      <div
        className={`flex flex-1 flex-col rounded-[14px] rounded-tl-none border-2 border-ink p-5 shadow-card md:min-h-[270px] md:p-8 ${theme.body}`}
      >
        <h3 className="font-display text-3xl uppercase leading-none md:text-5xl">
          {project.title}
        </h3>
        <p
          className={`mt-3 max-w-[46ch] text-[0.95rem] leading-relaxed md:mt-4 md:text-base ${theme.mute}`}
        >
          {project.blurb}
        </p>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6 md:pt-8">
          <ul className="flex flex-wrap gap-2">
            {project.tags.slice(1).map((t) => (
              <li
                key={t}
                className={`rounded-full border px-3 py-1 font-mono text-xs ${theme.tag}`}
              >
                {t}
              </li>
            ))}
          </ul>
          <div className="flex gap-4 text-sm font-semibold">
            {/* Falls back to your GitHub profile until you add the repo link in lib/data/portfolio.ts */}
            <a
              href={project.github || profile.github.href}
              target="_blank"
              rel="noopener noreferrer"
              className={link}
            >
              <GithubIcon width={16} height={16} /> Code
              <span className="sr-only"> for {project.title}</span>
            </a>
            {project.live && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                className={link}
              >
                {web3 ? "Sepolia" : "Live"}{" "}
                <ArrowUpRight size={16} aria-hidden />
                <span className="sr-only"> for {project.title}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function Work() {
  const [filter, setFilter] = useState<Filter>("all");
  const [showAll, setShowAll] = useState(false);
  const filtered = projects.filter(
    (p) => filter === "all" || p.tags[0].toLowerCase() === filter,
  );
  const shown = showAll ? filtered : filtered.slice(0, PREVIEW);
  const hidden = filtered.length - shown.length;

  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative isolate mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-28"
    >
      <Backdrop label="05 / work">
        <Blob
          className="-left-32 top-10 h-96 w-96"
          color="bg-sticker-orange/20"
          shape={1}
        />
        <Blob
          className="-right-24 bottom-10 h-72 w-72"
          color="bg-sticker-yellow/30"
        />
      </Backdrop>
      <Reveal className="flex flex-wrap items-end justify-between gap-6">
        <Heading
          id="work-title"
          sticker="featured"
          note="contracts first, then the apps around them"
        >
          Selected work
        </Heading>
        <div
          role="tablist"
          aria-label="Filter projects"
          className="inline-flex rounded-full border-2 border-ink bg-paper-sheet p-1"
        >
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors ${filter === f.key ? `${f.color} border-ink` : "border-transparent text-ink-soft"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Reveal>
      <SwipeHint count={shown.length} />
      <div className="rail md:mt-14 md:grid md:grid-cols-2 md:gap-x-6 md:gap-y-10">
        {shown.map((p, i) => (
          <Reveal
            key={`${filter}-${p.title}`}
            delay={(i % 2) * 0.08}
            className="h-full"
          >
            <ProjectCard project={p} index={i} />
          </Reveal>
        ))}
      </div>
      {(hidden > 0 || (showAll && filtered.length > PREVIEW)) && (
        <p className="mt-10 hidden text-center md:block">
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="btn-ghost px-6 py-3 text-base"
          >
            {showAll ? "Show fewer" : `See every project (${hidden} more)`}
          </button>
        </p>
      )}
    </section>
  );
}
