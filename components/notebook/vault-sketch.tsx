"use client";

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import {
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShieldOff,
  Skull,
} from "lucide-react";
import { Doodle } from "@/components/notebook/decor";

/* ------------------------------------------------------------------ */
/*  A hand-drawn vault you can play with, in the same pencil-sketch    */
/*  style as the rest of the notebook: lines draw themselves, a soft   */
/*  colour wash fades in after.                                        */
/*                                                                     */
/*  Deposit / withdraw, then let 0xBAD try a reentrancy attack. With   */
/*  the nonReentrant guard on it reverts. Switch the guard off and the */
/*  vault gets drained and the invariant (books == vault) breaks.      */
/* ------------------------------------------------------------------ */

const OTHERS = 8; // everyone else's deposits (ETH)
const START_YOU = 2;
const START_BAD = 1;
const CAP = 9;
const GAUGE_MAX = 20;

// scene geometry (viewBox 0 0 360 250)
const DX = 104; // door centre
const DY = 118;
const BX = 308; // bot centre
const BY = 150;

// A small, calm palette: pencil ink, paper, and the two brand accents.
const INK = "#18171C";
const PAPER = "#FAFAF7";
const GRAPHITE = "#18171C"; // calm wash for the body, like a soft pencil shade
const ORANGE = "#FCA311"; // the one accent
const EMBER = "#FF7A45"; // wash when the vault is in trouble
const SKIN = "#F4D3B8";
const HOOD = "#D4D2DA";
const STAMP_OK = "#18171C";
const STAMP_BAD = "#D6453D";

type Tone = "ok" | "warn" | "bad" | "info";
type Line = { id: number; text: string; tone: Tone };
type Phase = "idle" | "attack" | "blocked" | "drained";
type CoinKind = "in" | "out" | "loot";
type Coin = { id: number; kind: CoinKind; i: number };

const TONE_CLASS: Record<Tone, string> = {
  ok: "text-ink-soft",
  info: "text-ink-mute",
  warn: "text-[#B45309]",
  bad: "text-red-600",
};

const INITIAL_LINES: Line[] = [
  { id: 1, text: "forge test --mt invariant", tone: "info" },
  { id: 2, text: "[PASS] invariant_booksEqualVault()", tone: "ok" },
];

const STICKERS = [
  {
    text: "smart contracts",
    color: "bg-sticker-yellow",
    rotate: -8,
    className: "left-0 top-3",
  },
  {
    text: "fuzz tested",
    color: "bg-paper-sheet",
    rotate: 5,
    className: "right-0 top-10",
  },
  {
    text: "audit first",
    color: "bg-paper-sheet",
    rotate: -4,
    className: "bottom-14 left-0",
  },
];

const fmt = (n: number) => n.toFixed(1);
const delay = (g: number) => ({ "--d": g }) as CSSProperties;

/* ----------------------------- pencil lines ------------------------ */

const BODY_D =
  "M42 30 C100 26 170 33 230 28 C250 27 262 38 262 58 C264 110 258 150 262 188 C262 205 250 212 230 212 C170 216 100 209 42 212 C22 212 12 203 12 184 C10 140 14 96 12 58 C12 38 24 32 42 30 Z";

type Piece =
  | { k: "path"; d: string; g: number }
  | { k: "circle"; cx: number; cy: number; r: number; g: number }
  | {
      k: "rect";
      x: number;
      y: number;
      w: number;
      h: number;
      rx: number;
      g: number;
    };

// Everything that stays still: drawn twice, a faint offset pass under the main one.
const OUTLINE: Piece[] = [
  { k: "path", d: BODY_D, g: 0 },
  { k: "path", d: "M44 214 L40 230 Q62 234 84 230 L82 214", g: 0 },
  { k: "path", d: "M190 214 L188 230 Q210 234 232 230 L230 214", g: 0 },
  {
    k: "path",
    d: "M96 29 L96 19 Q96 12 103 12 L169 12 Q176 12 176 19 L176 29",
    g: 0.4,
  },
  { k: "path", d: "M112 20 Q136 23 160 19", g: 0.6 },
  { k: "circle", cx: DX, cy: DY, r: 64, g: 1 },
  { k: "circle", cx: DX, cy: DY, r: 47, g: 1.4 },
  { k: "rect", x: 5, y: 76, w: 13, h: 26, rx: 3, g: 2.6 },
  { k: "rect", x: 5, y: 142, w: 13, h: 26, rx: 3, g: 2.6 },
  { k: "rect", x: 180, y: 40, w: 68, h: 42, rx: 7, g: 2.8 },
  { k: "rect", x: 198, y: 92, w: 28, h: 76, rx: 9, g: 3 },
];

function Pieces({
  sw,
  opacity = 1,
  shift = 0,
}: {
  sw: number;
  opacity?: number;
  shift?: number;
}) {
  return (
    <g
      fill="none"
      stroke={INK}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      transform={shift ? `translate(${shift} ${shift * 0.75})` : undefined}
    >
      {OUTLINE.map((p, i) => {
        const common = {
          className: "toon-line",
          pathLength: 1,
          style: delay(p.g),
        };
        if (p.k === "path") return <path key={i} d={p.d} {...common} />;
        if (p.k === "circle")
          return <circle key={i} cx={p.cx} cy={p.cy} r={p.r} {...common} />;
        return (
          <rect
            key={i}
            x={p.x}
            y={p.y}
            width={p.w}
            height={p.h}
            rx={p.rx}
            {...common}
          />
        );
      })}
    </g>
  );
}

function EthMark({ scale = 1 }: { scale?: number }) {
  return (
    <g transform={`scale(${scale})`} fill={INK}>
      <polygon points="0,-10 6.5,0.5 0,4 -6.5,0.5" />
      <polygon points="0,6 6.5,2 0,11 -6.5,2" />
    </g>
  );
}

function CoinSprite({ coin }: { coin: Coin }) {
  const face = (
    <>
      <circle
        r={10}
        fill={ORANGE}
        fillOpacity={0.85}
        stroke={INK}
        strokeWidth={2.2}
      />
      <circle r={6} fill="none" stroke={INK} strokeWidth={1} opacity={0.3} />
      <EthMark scale={0.42} />
    </>
  );

  if (coin.kind === "in") {
    return (
      <g transform="translate(136 0)">
        <motion.g
          initial={{ y: -26, opacity: 0, scale: 1 }}
          animate={{ y: [-26, 6, 24], opacity: [0, 1, 0], scale: [1, 1, 0.5] }}
          transition={{ duration: 0.75, times: [0, 0.55, 1], ease: "easeIn" }}
        >
          {face}
        </motion.g>
      </g>
    );
  }

  if (coin.kind === "out") {
    return (
      <g transform={`translate(${DX} ${DY})`}>
        <motion.g
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.5 }}
          animate={{
            x: [0, 12, 30],
            y: [0, -34, 88],
            opacity: [0, 1, 1, 0],
            scale: [0.5, 1, 1],
            rotate: [0, 120, 260],
          }}
          transition={{ duration: 0.95, ease: "easeInOut" }}
        >
          {face}
        </motion.g>
      </g>
    );
  }

  // loot: streams from the door to the bot
  return (
    <g transform={`translate(${DX} ${DY})`}>
      <motion.g
        initial={{ x: 0, y: 0, opacity: 0, scale: 0.6 }}
        animate={{
          x: [0, 110, BX - DX],
          y: [0, -48, BY - DY - 6],
          opacity: [0, 1, 1, 0],
          scale: [0.6, 1, 0.9],
        }}
        transition={{ duration: 0.9, delay: coin.i * 0.13, ease: "easeInOut" }}
      >
        {face}
      </motion.g>
    </g>
  );
}

type Mood = "peek" | "angry" | "dead" | "rich";

function Bot({ mood }: { mood: Mood }) {
  const line = {
    stroke: INK,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  return (
    <g>
      {/* hoodie */}
      <path
        d="M-32 26 h64 l10 28 h-84z"
        fill={HOOD}
        strokeWidth={2.4}
        {...line}
      />
      <rect
        x={-34}
        y={-36}
        width={68}
        height={68}
        rx={28}
        fill={HOOD}
        strokeWidth={2.4}
        {...line}
      />
      <ellipse
        cx={0}
        cy={2}
        rx={23}
        ry={20}
        fill={SKIN}
        strokeWidth={2}
        {...line}
      />
      {/* eyes */}
      {mood === "dead" ? (
        <g strokeWidth={2.6} {...line} fill="none">
          <path d="M-14 -4 l8 8 M-6 -4 l-8 8" />
          <path d="M6 -4 l8 8 M14 -4 l-8 8" />
        </g>
      ) : mood === "rich" ? (
        <g
          className="font-display"
          fontSize={15}
          textAnchor="middle"
          fill={INK}
        >
          <text x={-10} y={5}>
            $
          </text>
          <text x={10} y={5}>
            $
          </text>
        </g>
      ) : (
        <g>
          <circle
            cx={-10}
            cy={-1}
            r={5.2}
            fill="#fff"
            strokeWidth={1.5}
            {...line}
          />
          <circle
            cx={10}
            cy={-1}
            r={5.2}
            fill="#fff"
            strokeWidth={1.5}
            {...line}
          />
          <circle cx={mood === "peek" ? -12 : -10} cy={-1} r={2.2} fill={INK} />
          <circle cx={mood === "peek" ? 8 : 10} cy={-1} r={2.2} fill={INK} />
        </g>
      )}
      {mood === "angry" && (
        <g strokeWidth={2.6} {...line} fill="none">
          <path d="M-17 -11 L-5 -6" />
          <path d="M17 -11 L5 -6" />
        </g>
      )}
      {/* mouth */}
      {mood === "peek" && (
        <path d="M-6 13 H6" strokeWidth={2.4} {...line} fill="none" />
      )}
      {mood === "angry" && (
        <path
          d="M-10 14 l3.3 -4 l3.3 4 l3.4 -4 l3.3 4 l3.4 -4 l3.3 4"
          fill="none"
          strokeWidth={2.2}
          {...line}
        />
      )}
      {mood === "dead" && (
        <path
          d="M-8 15 q4 -6 8 0 q4 6 8 0"
          fill="none"
          strokeWidth={2.2}
          {...line}
        />
      )}
      {mood === "rich" && (
        <path d="M-11 9 Q0 23 11 9 Z" fill="#fff" strokeWidth={2} {...line} />
      )}
      {/* handwritten name */}
      <text
        x={0}
        y={72}
        textAnchor="middle"
        fontSize={19}
        fontWeight={700}
        fill={INK}
        className="font-hand"
      >
        0xBAD
      </text>
      <path d="M-24 77 Q0 81 24 76" fill="none" strokeWidth={1.8} {...line} />
    </g>
  );
}

function Lock({ guarded }: { guarded: boolean }) {
  return (
    <g transform="translate(135 152)">
      <motion.g
        animate={{ y: guarded ? 0 : -2 }}
        transition={{ type: "spring", stiffness: 320, damping: 18 }}
      >
        <path
          d={
            guarded
              ? "M5 11 V7 a7 7 0 0 1 14 0 V11"
              : "M5 11 V7 a7 7 0 0 1 14 0 V3"
          }
          fill="none"
          stroke={INK}
          strokeWidth={2.6}
          strokeLinecap="round"
        />
      </motion.g>
      <motion.rect
        x={0}
        y={11}
        width={24}
        height={19}
        rx={5}
        stroke={INK}
        strokeWidth={2.4}
        fillOpacity={guarded ? 0.8 : 0.6}
        initial={false}
        animate={{ fill: guarded ? INK : EMBER }}
        transition={{ duration: 0.25 }}
      />
      <circle cx={12} cy={19.5} r={2.2} fill={PAPER} />
      <rect x={11} y={20} width={2} height={5} rx={1} fill={PAPER} />
    </g>
  );
}

/* ---------------------- draggable sticker -------------------------- */

type Bounds = { left: number; right: number; top: number; bottom: number };

// Keeps the sticker inside the sketch board on every screen, touch included.
// The limits are measured from layout (offset sizes ignore the sticker's tilt and
// scale animation) and re-measured whenever the board or sticker changes size,
// so they stay right on small phones and after fonts load or the phone rotates.
function DragSticker({
  sticker,
  index,
  board,
}: {
  sticker: (typeof STICKERS)[number];
  index: number;
  board: React.RefObject<HTMLDivElement | null>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState<Bounds>({
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  });

  useEffect(() => {
    const el = ref.current;
    const box = board.current;
    if (!el || !box) return undefined;
    const measure = () =>
      setBounds({
        left: -el.offsetLeft,
        top: -el.offsetTop,
        right: Math.max(0, box.clientWidth - el.offsetLeft - el.offsetWidth),
        bottom: Math.max(0, box.clientHeight - el.offsetTop - el.offsetHeight),
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(el);
    return () => ro.disconnect();
  }, [board]);

  return (
    <motion.div
      ref={ref}
      drag
      dragConstraints={bounds}
      dragElastic={0}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.6, rotate: sticker.rotate }}
      animate={{ opacity: 1, scale: 1, rotate: sticker.rotate }}
      whileHover={{ scale: 1.05 }}
      whileDrag={{ scale: 1.1, rotate: 0 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 20,
        delay: 2.4 + index * 0.1,
      }}
      className={`absolute ${sticker.className} z-10 flex cursor-grab touch-none select-none items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1.5 font-mono text-xs font-semibold text-ink shadow-sticker active:cursor-grabbing md:px-3.5 md:py-1.5 ${sticker.color}`}
      title="Drag me"
    >
      {sticker.text}
    </motion.div>
  );
}

/* ------------------------------ component -------------------------- */

// The board is animated and depends on the visitor's motion preference, which the
// server can't know. Render it after mount so the server and first client render
// match exactly (no hydration mismatch). It draws itself in anyway, so nothing is lost.
export function VaultSketch({ className = "" }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div
        aria-hidden
        className={`w-full min-h-[420px] md:min-h-[500px] ${className}`}
      />
    );
  }
  return <VaultBoard className={className} />;
}

function VaultBoard({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const board = useRef<HTMLDivElement>(null);
  const vaultCtl = useAnimationControls();

  const [you, setYou] = useState(START_YOU);
  const [vault, setVault] = useState(OTHERS + START_YOU + START_BAD);
  const [badBooked, setBadBooked] = useState(START_BAD);
  const [guard, setGuard] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const [bubble, setBubble] = useState<string | null>(null);
  const [dial, setDial] = useState(0);
  const [coins, setCoins] = useState<Coin[]>([]);
  const [lines, setLines] = useState<Line[]>(INITIAL_LINES);

  const idRef = useRef(10);
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  const shakeIt = useCallback(() => {
    if (reduce) return;
    vaultCtl.start({
      x: [0, -7, 7, -5, 5, -2, 0],
      transition: { duration: 0.5 },
    });
  }, [reduce, vaultCtl]);

  const log = useCallback((text: string, tone: Tone = "info") => {
    setLines((l) => [...l, { id: idRef.current++, text, tone }].slice(-3));
  }, []);

  const spawn = useCallback(
    (kind: CoinKind, count = 1) => {
      if (reduce) return;
      const fresh: Coin[] = Array.from({ length: count }, (_, i) => ({
        id: idRef.current++,
        kind,
        i,
      }));
      setCoins((c) => [...c, ...fresh]);
      later(
        () =>
          setCoins((c) => c.filter((x) => !fresh.some((f) => f.id === x.id))),
        1700,
      );
    },
    [later, reduce],
  );

  const books = OTHERS + you + badBooked;
  const solvent = books === vault;
  const busy = phase === "attack" || phase === "blocked";
  const drained = phase === "drained";

  /* ---- actions ---- */
  const deposit = () => {
    if (busy || drained) return;
    if (you >= CAP) {
      log("revert: DepositCapReached", "warn");
      shakeIt();
      return;
    }
    setYou((v) => v + 1);
    setVault((v) => v + 1);
    setDial((d) => d + 40);
    spawn("in");
    log("vault.deposit{value: 1 ether}()", "info");
    later(() => log("✓ books == vault", "ok"), 420);
  };

  const withdraw = () => {
    if (busy || drained) return;
    if (you <= 0) {
      log("revert: InsufficientBalance", "warn");
      shakeIt();
      return;
    }
    setYou((v) => v - 1);
    setVault((v) => v - 1);
    setDial((d) => d - 40);
    spawn("out");
    log("vault.withdraw(1 ether)", "info");
    later(() => log("✓ books == vault", "ok"), 420);
  };

  const toggleGuard = () => {
    if (busy || drained) return;
    const next = !guard;
    setGuard(next);
    log(
      next ? "nonReentrant restored" : "removed nonReentrant ⚠ try the attack",
      next ? "ok" : "warn",
    );
  };

  const attack = () => {
    if (busy || drained) return;
    setPhase("attack");
    setBubble("withdraw()");
    log("0xBAD → vault.withdraw()", "info");
    later(() => {
      setBubble("re-enter ↻");
      log("0xBAD ↻ re-enters before balance update", "warn");
    }, 750);
    later(() => {
      shakeIt();
      if (guard) {
        setPhase("blocked");
        setBubble("...reverted?!");
        log("revert: ReentrancyGuardReentrantCall", "ok");
        later(() => log("✓ attack blocked · books == vault", "ok"), 500);
        later(() => {
          setPhase("idle");
          setBubble(null);
        }, 3000);
      } else {
        setPhase("drained");
        setBubble("gg ez.");
        spawn("loot", 5);
        setVault(0);
        setBadBooked(0);
        setDial((d) => d + 360);
        log("✗ vault drained · books ≠ vault", "bad");
      }
    }, 1500);
  };

  const reset = () => {
    setPhase("idle");
    setBubble(null);
    setYou(START_YOU);
    setVault(OTHERS + START_YOU + START_BAD);
    setBadBooked(START_BAD);
    setGuard(true);
    setDial(0);
    setCoins([]);
    log("forge create Vault ✓ redeployed with nonReentrant", "ok");
  };

  /* ---- derived visuals ---- */
  const mood: Mood =
    phase === "attack"
      ? "angry"
      : phase === "blocked"
        ? "dead"
        : drained
          ? "rich"
          : "peek";
  const level = Math.min(vault / GAUGE_MAX, 1);
  const wash = solvent ? GRAPHITE : EMBER;
  const spring = reduce
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 260, damping: 20 } as const);

  const act = "disabled:pointer-events-none disabled:opacity-45";

  return (
    <div className={`relative w-full ${className}`}>
      {/* the sketch board: drawing, doodles, draggable stickers, caption */}
      <div
        ref={board}
        className="relative mx-auto w-full max-w-[520px] px-2 pb-9 pt-9 sm:px-6"
      >
        <svg
          viewBox="0 0 360 250"
          role="img"
          aria-label="A hand-drawn vault holding the deposited ETH, with a hooded attacker lurking beside it"
          className="block h-auto w-full overflow-visible"
        >
          <defs>
            <filter
              id={`${uid}-pencil`}
              x="-5%"
              y="-5%"
              width="110%"
              height="110%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.035"
                numOctaves="2"
                seed="7"
              />
              <feDisplacementMap in="SourceGraphic" scale="3.2" />
            </filter>
            <filter
              id={`${uid}-wash`}
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.02"
                numOctaves="3"
                seed="2"
              />
              <feDisplacementMap in="SourceGraphic" scale="9" />
            </filter>
            <clipPath id={`${uid}-gauge`}>
              <rect x={198} y={92} width={28} height={76} rx={9} />
            </clipPath>
          </defs>

          {/* ground shadow */}
          <ellipse
            cx={136}
            cy={236}
            rx={120}
            ry={6}
            fill={INK}
            opacity={0.07}
          />

          {/* attacker */}
          <g className="toon-fade-late">
            <g transform={`translate(${BX} ${BY})`}>
              <motion.g
                initial={false}
                animate={{
                  x: phase === "attack" ? -12 : 0,
                  rotate: phase === "blocked" ? 8 : 0,
                }}
                transition={spring}
              >
                <Bot mood={mood} />
              </motion.g>
            </g>
          </g>

          {/* vault (shakes as one piece) */}
          <motion.g animate={vaultCtl}>
            {/* colour wash, slightly off-register like a quick watercolour */}
            <g
              className="toon-wash"
              filter={`url(#${uid}-wash)`}
              transform="translate(4 3)"
            >
              <motion.path
                d={BODY_D}
                fillOpacity={solvent ? 0.07 : 0.2}
                initial={false}
                animate={{ fill: wash }}
                transition={{ duration: 0.4 }}
              />
              <rect
                x={42}
                y={214}
                width={42}
                height={16}
                rx={5}
                fill={INK}
                fillOpacity={0.14}
              />
              <rect
                x={190}
                y={214}
                width={42}
                height={16}
                rx={5}
                fill={INK}
                fillOpacity={0.14}
              />
              <circle cx={DX} cy={DY} r={64} fill={PAPER} />
              <circle cx={DX} cy={DY} r={47} fill={ORANGE} fillOpacity={0.5} />
              <rect
                x={180}
                y={40}
                width={68}
                height={42}
                rx={7}
                fill={INK}
                fillOpacity={0.05}
              />
              <rect x={198} y={92} width={28} height={76} rx={9} fill={PAPER} />
            </g>

            {/* liquid level in the gauge */}
            <g className="toon-wash" clipPath={`url(#${uid}-gauge)`}>
              <motion.rect
                x={198}
                y={92}
                width={28}
                height={76}
                fillOpacity={0.6}
                initial={false}
                animate={{ scaleY: level, fill: solvent ? ORANGE : EMBER }}
                transition={spring}
                style={{ transformBox: "fill-box", originX: 0.5, originY: 1 }}
              />
              {[0.25, 0.5, 0.75].map((t) => (
                <line
                  key={t}
                  x1={198}
                  x2={205}
                  y1={168 - 76 * t}
                  y2={168 - 76 * t}
                  stroke={INK}
                  strokeWidth={1.6}
                  opacity={0.45}
                />
              ))}
            </g>

            {/* door bolts */}
            <g className="toon-wash" fill={INK}>
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
                return (
                  <circle
                    key={i}
                    cx={DX + Math.cos(a) * 56}
                    cy={DY + Math.sin(a) * 56}
                    r={2.3}
                  />
                );
              })}
            </g>

            {/* pencil: a faint second pass, then the main line */}
            <g filter={`url(#${uid}-pencil)`}>
              <Pieces sw={1.3} opacity={0.35} shift={1.6} />
              <Pieces sw={2.5} />
            </g>

            {/* dial */}
            <g transform={`translate(${DX} ${DY})`}>
              <motion.g
                animate={{ rotate: dial }}
                transition={spring}
                style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
              >
                <g className="toon-wash">
                  {[0, 120, 240].map((a) => (
                    <circle
                      key={a}
                      cx={Math.sin((a * Math.PI) / 180) * 27}
                      cy={-Math.cos((a * Math.PI) / 180) * 27}
                      r={5.5}
                      fill={PAPER}
                    />
                  ))}
                </g>
                <g fill="none" stroke={INK} strokeLinecap="round">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <line
                      key={i}
                      x1={0}
                      y1={-38}
                      x2={0}
                      y2={-43}
                      strokeWidth={2}
                      transform={`rotate(${i * 30})`}
                      className="toon-line"
                      pathLength={1}
                      style={delay(2 + i * 0.03)}
                    />
                  ))}
                  {[0, 120, 240].map((a) => (
                    <g key={a} transform={`rotate(${a})`}>
                      <line
                        x1={0}
                        y1={0}
                        x2={0}
                        y2={-21.5}
                        strokeWidth={2.6}
                        className="toon-line"
                        pathLength={1}
                        style={delay(2.2)}
                      />
                      <circle
                        cx={0}
                        cy={-27}
                        r={5.5}
                        strokeWidth={2.2}
                        className="toon-line"
                        pathLength={1}
                        style={delay(2.3)}
                      />
                    </g>
                  ))}
                </g>
              </motion.g>
              <circle r={14} fill={PAPER} className="toon-wash" />
              <circle
                r={14}
                fill="none"
                stroke={INK}
                strokeWidth={2.4}
                className="toon-line"
                pathLength={1}
                style={delay(2.4)}
              />
              <g className="toon-fade-late">
                <EthMark />
              </g>
            </g>

            {/* LED readout */}
            <g className="toon-fade-late">
              <text
                x={187}
                y={55}
                fontSize={13}
                fill="#4A4852"
                className="font-hand"
                fontWeight={700}
              >
                tvl · eth
              </text>
              <motion.text
                key={vault}
                x={242}
                y={75}
                textAnchor="end"
                fontSize={20}
                fontWeight={700}
                className="font-mono"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1, fill: solvent ? INK : STAMP_BAD }}
                transition={{ duration: 0.25 }}
              >
                {fmt(vault)}
              </motion.text>
              <Lock guarded={guard} />
            </g>
          </motion.g>

          {/* coins */}
          {coins.map((c) => (
            <CoinSprite key={c.id} coin={c} />
          ))}

          {/* speech bubble */}
          <AnimatePresence>
            {bubble && (
              <motion.g
                key={bubble}
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.18 }}
                style={{ transformBox: "fill-box", originX: 0.5, originY: 1 }}
              >
                <g transform="translate(262 80)">
                  <rect
                    x={0}
                    y={0}
                    width={88}
                    height={22}
                    rx={9}
                    fill={PAPER}
                    stroke={INK}
                    strokeWidth={2}
                  />
                  <path
                    d="M40 22 l6 9 l6 -9"
                    fill={PAPER}
                    stroke={INK}
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                  <rect x={41.5} y={20} width={9} height={4} fill={PAPER} />
                  <text
                    x={44}
                    y={15}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={700}
                    fill={INK}
                    className="font-mono"
                  >
                    {bubble}
                  </text>
                </g>
              </motion.g>
            )}
          </AnimatePresence>

          {/* stamps */}
          <AnimatePresence>
            {(phase === "blocked" || drained) && (
              <motion.g
                key={drained ? "drained" : "blocked"}
                initial={
                  reduce ? false : { scale: 2.4, opacity: 0, rotate: -34 }
                }
                animate={{ scale: 1, opacity: 1, rotate: -12 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 16 }
                }
                style={{ transformBox: "fill-box", originX: 0.5, originY: 0.5 }}
              >
                <g transform={`translate(${DX} ${DY})`}>
                  <rect
                    x={-64}
                    y={-26}
                    width={128}
                    height={52}
                    rx={9}
                    fill="#fff"
                    fillOpacity={0.92}
                    stroke={drained ? STAMP_BAD : STAMP_OK}
                    strokeWidth={3.2}
                  />
                  <rect
                    x={-59}
                    y={-21}
                    width={118}
                    height={42}
                    rx={6}
                    fill="none"
                    stroke={drained ? STAMP_BAD : STAMP_OK}
                    strokeWidth={1}
                  />
                  <text
                    x={0}
                    y={6}
                    textAnchor="middle"
                    fontSize={29}
                    fill={drained ? STAMP_BAD : STAMP_OK}
                    className="font-display"
                    letterSpacing={1.5}
                  >
                    {drained ? "DRAINED" : "BLOCKED"}
                  </text>
                  <text
                    x={0}
                    y={18}
                    textAnchor="middle"
                    fontSize={8.5}
                    fontWeight={700}
                    fill={drained ? STAMP_BAD : STAMP_OK}
                    className="font-mono"
                  >
                    {drained ? "no reentrancy guard" : "nonReentrant ✓"}
                  </text>
                </g>
              </motion.g>
            )}
          </AnimatePresence>
        </svg>

        {/* margin doodles, like the rest of the notebook */}
        <Doodle
          type="spark"
          className="left-[44%] top-0 rotate-12"
          size={30}
          color="#FCA311"
        />
        <Doodle type="star" className="bottom-24 right-0" size={26} />
        <Doodle type="squiggle" className="left-1 top-[44%]" size={36} />

        {STICKERS.map((s, i) => (
          <DragSticker key={s.text} sticker={s} index={i} board={board} />
        ))}

        <p className="absolute bottom-1 left-1/2 -translate-x-1/2 -rotate-2 whitespace-nowrap font-hand text-2xl text-ink-soft">
          my vault. go on, try to rob it.
        </p>
      </div>

      {/* controls + readout */}
      <div className="mx-auto w-full max-w-[520px] px-2 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={deposit}
            disabled={busy || drained}
            className={`btn-ghost whitespace-nowrap px-3 py-2 text-sm ${act}`}
          >
            <Plus size={14} strokeWidth={3} aria-hidden /> deposit
          </button>

          <button
            type="button"
            onClick={withdraw}
            disabled={busy || drained}
            className={`btn-ghost whitespace-nowrap px-3 py-2 text-sm ${act}`}
          >
            <Minus size={14} strokeWidth={3} aria-hidden /> withdraw
          </button>

          {drained ? (
            <button
              type="button"
              onClick={reset}
              className="btn-ink whitespace-nowrap px-3 py-2 text-sm"
            >
              <RotateCcw size={14} strokeWidth={3} aria-hidden /> redeploy
            </button>
          ) : (
            <button
              type="button"
              onClick={attack}
              disabled={busy}
              className={`btn-ink whitespace-nowrap px-3 py-2 text-sm ${act}`}
            >
              <Skull size={14} strokeWidth={2.6} aria-hidden /> attack
            </button>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={guard}
            onClick={toggleGuard}
            disabled={busy || drained}
            className={`btn-ghost whitespace-nowrap px-3.5 py-2 font-mono text-[11px] ${act}`}
          >
            {guard ? (
              <ShieldCheck size={14} strokeWidth={2.6} aria-hidden />
            ) : (
              <ShieldOff size={14} strokeWidth={2.6} aria-hidden />
            )}
            nonReentrant
            <span
              aria-hidden
              className={`h-2.5 w-2.5 rounded-full border border-ink transition-colors ${
                guard ? "bg-ink" : "bg-sticker-orange"
              }`}
            />
          </button>
        </div>

        {/* Keep your existing invariant readout and log below this point */}

        <div className="mt-4 font-mono text-xs text-ink-soft">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              aria-hidden
              className={`h-2 w-2 rounded-full border border-ink transition-colors ${
                solvent ? "bg-sticker-green" : "bg-sticker-orange"
              }`}
            />
            <span>
              books <b className="font-semibold text-ink">{fmt(books)}</b>{" "}
              <span className="text-ink">{solvent ? "=" : "≠"}</span> vault{" "}
              <b className="font-semibold text-ink">{fmt(vault)}</b>
            </span>
            <span className="text-ink-mute">
              · invariant {solvent ? "holds" : "broken"}
            </span>
          </p>
          <div
            className="mt-2 min-h-[4.1rem] space-y-0.5 border-l-2 border-dashed border-ink/20 pl-3 text-[11px] leading-[1.3rem]"
            aria-hidden
          >
            <AnimatePresence initial={false} mode="popLayout">
              {lines.map((l) => (
                <motion.p
                  key={l.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`truncate ${TONE_CLASS[l.tone]}`}
                >
                  <span className="mr-1.5 text-ink/30">›</span>
                  {l.text}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* announces the latest line to screen readers */}
        <p className="sr-only" aria-live="polite">
          {lines[lines.length - 1]?.text}
        </p>
      </div>
    </div>
  );
}
