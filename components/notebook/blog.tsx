"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { posts as allPosts, profile, type Post } from "@/lib/data/portfolio";
import { Heading, Reveal, SwipeHint } from "@/components/notebook/ui";
import { Backdrop, Blob, Dots } from "@/components/notebook/decor";

const PREVIEW_COUNT = 6;
const LINED = {
  backgroundColor: "#fafaf7",
  backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 31px, rgba(91,134,255,0.18) 31px, rgba(91,134,255,0.18) 32px)",
};
const NOTE_COLORS = ["bg-sticker-yellow", "bg-sticker-pink", "bg-sticker-lilac", "bg-sticker-green", "bg-sticker-blue"];
const TILT = ["-rotate-[1.5deg]", "rotate-[1deg]", "-rotate-[0.5deg]", "rotate-[1.5deg]"];

const plain = (p: Post) => p.body.join(" ");
const minutes = (p: Post) => Math.max(1, Math.round(plain(p).split(/\s+/).length / 200));
const excerpt = (p: Post) => {
  const t = plain(p);
  return t.length > 150 ? `${t.slice(0, 150).replace(/\s+\S*$/, "").replace(/[\s.,;:!?]+$/, "")}...` : t;
};
const formatDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

function dateParts(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return { day: d.getDate(), month: d.toLocaleDateString("en-GB", { month: "short" }), year: d.getFullYear() };
}

// A post is open when the address ends in #post/<slug>, so Back closes it.
function useHashPost() {
  const [slug, setSlug] = useState<string | null>(null);
  useEffect(() => {
    const read = () => window.location.hash.match(/^#post\/([a-z0-9-]+)$/)?.[1] ?? null;
    setSlug(read());
    const onHash = () => setSlug(read());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return slug;
}

function useOverlay(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

// Rendered straight into <body> so it sits above every section and the nav.
function Overlay({ children, onClose, label }: { children: React.ReactNode; onClose: () => void; label: string }) {
  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="fixed inset-0 z-[70] overflow-y-auto bg-ink/45 px-3 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="mx-auto my-4 max-w-3xl md:my-14"
        initial={{ y: 40, rotate: -1 }}
        animate={{ y: 0, rotate: 0 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 26 }}
      >
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  );
}

function PostReader({ post, onClose }: { post: Post; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  return (
    <Overlay onClose={onClose} label={post.title}>
      <article className="ruled-sheet relative rounded-[14px] border-2 border-ink py-8 pl-[4.25rem] pr-6 text-ink shadow-card md:py-12 md:pl-24 md:pr-16">
        <span className="tape -top-3 left-1/2 -translate-x-1/2 -rotate-2" aria-hidden />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button ref={closeRef} type="button" onClick={onClose} className="btn-ghost px-4 py-2">
            <ArrowLeft size={16} aria-hidden /> Back
          </button>
        </div>
        <p className="mt-10 font-mono text-xs text-ink-mute">{formatDate(post.date)} &nbsp;/&nbsp; {minutes(post)} min read</p>
        <h1 className="mt-3 font-display text-5xl uppercase leading-[0.95] md:text-6xl">{post.title}</h1>
        {post.tag && (
          <p className="mt-4">
            <span className="highlight bg-sticker-yellow font-mono text-xs font-semibold">{post.tag}</span>
          </p>
        )}
        <div className="mt-10 grid gap-[1.1em] text-lg leading-[1.75] text-[#2a2930]">
          {post.body.map((para) => <p key={para}>{para}</p>)}
        </div>
        <p className="mt-12 text-right font-hand text-3xl">- {profile.name}</p>
      </article>
    </Overlay>
  );
}

// The newest post, pinned up big: a tear-off calendar date on the left and the page on the right.
function FeaturedPost({ post, onOpen }: { post: Post; onOpen: () => void }) {
  const date = dateParts(post.date);
  return (
    <a
      href={`#post/${post.slug}`}
      onClick={onOpen}
      className="group relative block rounded-[14px] border-2 border-ink bg-paper-sheet text-ink shadow-[0_5px_0_0_#FCA311] transition-transform duration-300 hover:-translate-y-1 md:-rotate-[0.6deg] md:hover:rotate-0"
    >
      <span className="tape -top-3 right-10 rotate-3" aria-hidden />
      <div className="grid overflow-hidden rounded-[12px] md:grid-cols-[190px_1fr]">
        {date && (
          <div className="relative flex items-center gap-4 border-b-2 border-ink bg-sticker-yellow px-5 py-3 md:flex-col md:justify-center md:gap-0 md:border-b-0 md:border-r-2 md:py-10">
            <span aria-hidden className="absolute inset-x-0 top-2 hidden justify-center gap-4 md:flex">
              {[0, 1, 2, 3].map((n) => (
                <span key={n} className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-paper" />
              ))}
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] md:mt-2">{date.month}</span>
            <span className="font-display text-5xl leading-none md:my-1 md:text-[5.5rem]">{date.day}</span>
            <span className="font-mono text-xs">{date.year}</span>
            <span className="ml-auto rotate-[-4deg] rounded-full border-2 border-ink bg-paper-sheet px-2.5 py-0.5 font-mono text-[11px] font-semibold shadow-[2px_2px_0_0_#18171C] md:absolute md:bottom-4 md:ml-0">latest</span>
          </div>
        )}
        <div className="relative px-5 pb-6 pt-5 md:px-10 md:pb-9 md:pt-8" style={LINED}>
          <p className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-mute">
            {post.tag && <span className="highlight bg-sticker-pink/70 font-semibold text-ink">{post.tag}</span>}
            <span>{minutes(post)} min read</span>
          </p>
          <h3 className="mt-3 font-display text-[2.1rem] uppercase leading-[0.95] md:text-6xl">{post.title}</h3>
          <p className="mt-3 line-clamp-3 max-w-[60ch] text-ink-soft md:mt-4 md:text-lg md:leading-8">{excerpt(post)}</p>
          <span className="mt-5 inline-flex items-center gap-2 font-semibold underline decoration-brand decoration-[3px] underline-offset-[6px] md:mt-7">
            Read the page
            <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </a>
  );
}

// Older posts, as sticky notes.
function NoteCard({ post, index, onOpen }: { post: Post; index: number; onOpen: () => void }) {
  return (
    <a
      href={`#post/${post.slug}`}
      onClick={onOpen}
      className={`group relative flex h-full min-h-[210px] flex-col rounded-[12px] border-2 border-ink p-5 text-ink shadow-sticker transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${NOTE_COLORS[index % NOTE_COLORS.length]} ${TILT[index % TILT.length]}`}
    >
      <span className="tape -top-3 left-1/2 w-16 -translate-x-1/2" aria-hidden />
      <span className="font-mono text-[11px] text-ink/70">{formatDate(post.date)}</span>
      <span className="mt-2 text-xl font-semibold leading-snug">{post.title}</span>
      <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/80">{excerpt(post)}</span>
      <span className="mt-auto flex items-center justify-between gap-3 pt-4 font-mono text-[11px]">
        <span className="flex items-center gap-2">
          {post.tag && <span className="rounded-full border-2 border-ink bg-paper-sheet px-2 py-0.5 font-semibold">{post.tag}</span>}
          {minutes(post)} min
        </span>
        <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </span>
    </a>
  );
}

// Sits in a night band, so the pages are paper sheets with an orange edge.
export function Blog() {
  const slug = useHashPost();
  const [showAll, setShowAll] = useState(false);
  const cameFromPage = useRef(false);
  const list = [...allPosts].sort((a, b) => b.date.localeCompare(a.date));
  const active = slug ? list.find((p) => p.slug === slug) : undefined;
  const [latest, ...rest] = list;
  const visibleRest = showAll ? rest : rest.slice(0, PREVIEW_COUNT);

  const closePost = useCallback(() => {
    if (cameFromPage.current) {
      cameFromPage.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", "#blog");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  }, []);
  useOverlay(Boolean(active), closePost);

  if (!list.length) return null;
  return (
    <section id="blog" aria-labelledby="blog-title" className="relative isolate mx-auto max-w-5xl px-5 py-14 md:px-8 md:py-28">
      <Backdrop label="06 / writing" dark>
        <Blob className="-right-28 top-10 h-80 w-80" color="bg-sticker-lilac/20" shape={2} />
        <Blob className="-left-24 bottom-0 h-72 w-72" color="bg-sticker-pink/10" />
        <Dots className="left-[6%] top-8 h-44 w-60" color="rgba(236,235,230,0.22)" />
      </Backdrop>
      <Reveal className="flex flex-wrap items-end justify-between gap-5 md:gap-6">
        <Heading id="blog-title" dark sticker="notes" stickerColor="bg-sticker-pink" note="what I'm building and what I'm learning, written down">
          Writing
        </Heading>
        <p className="rotate-2 rounded-[10px] border-2 border-dashed border-night-line px-3 py-1.5 text-center font-mono text-[11px] leading-tight text-night-mute">
          <span className="block font-display text-2xl leading-none text-night-text">{list.length}</span>
          {list.length === 1 ? "page" : "pages"} so far
        </p>
      </Reveal>

      <Reveal delay={0.1} className="mt-10 md:mt-12">
        <FeaturedPost post={latest} onOpen={() => (cameFromPage.current = true)} />
      </Reveal>

      {rest.length > 0 && (
        <>
          <div className="mt-12 flex items-end justify-between gap-4">
            <h3 className="font-hand text-3xl text-night-text"><span className="highlight bg-sticker-green !text-ink">older pages</span></h3>
            <SwipeHint count={rest.length > 1 ? visibleRest.length : 0} />
          </div>
          <ol className="rail mt-2 md:mt-6 md:grid md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {visibleRest.map((post, i) => (
              <li key={post.slug}>
                <Reveal delay={(i % 3) * 0.06} className="h-full">
                  <NoteCard post={post} index={i} onOpen={() => (cameFromPage.current = true)} />
                </Reveal>
              </li>
            ))}
          </ol>
          {rest.length > PREVIEW_COUNT && (
            <div className="mt-6 hidden text-center md:block">
              <button type="button" onClick={() => setShowAll((s) => !s)} className="inline-flex items-center gap-2 rounded-full border-2 border-night-text px-5 py-2.5 text-sm font-semibold text-night-text">
                {showAll ? "Show fewer" : `Show all ${list.length} posts`}
              </button>
            </div>
          )}
        </>
      )}

      <AnimatePresence>{active && <PostReader key={active.slug} post={active} onClose={closePost} />}</AnimatePresence>
    </section>
  );
}
