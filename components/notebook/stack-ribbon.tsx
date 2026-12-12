import { skills } from "@/lib/data/portfolio";

// Brand colour on hover, or ink when the brand colour is too pale to read on paper.
function brandColor(hex: string) {
  const [r, g, b] = [0, 2, 4].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62 ? "#18171C" : `#${hex}`;
}

export function StackRibbon() {
  return (
    <section aria-label="Stack" className="mx-auto max-w-6xl px-5 md:px-8">
      <div className="flex flex-col gap-5 border-y-2 border-dashed border-ink/20 py-5 md:flex-row md:items-center md:gap-10">
        <p className="shrink-0 font-hand text-2xl text-ink-soft">my stack</p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-4 md:gap-x-7">
          {skills.map((s) => (
            <li key={s.name} className="group relative">
              {s.icon ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    role="img"
                    aria-label={s.name}
                    style={
                      {
                        "--brand": brandColor(s.icon.hex),
                      } as React.CSSProperties
                    }
                    className="h-6 w-6 fill-ink/70 transition-[fill,transform] duration-200 group-hover:-translate-y-0.5 group-hover:fill-[var(--brand)] md:h-7 md:w-7"
                  >
                    <title>{s.name}</title>
                    <path d={s.icon.path} />
                  </svg>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 font-mono text-[10px] text-paper opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    {s.name}
                  </span>
                </>
              ) : (
                <span className="rounded-full border-2 border-ink/70 px-3 py-1 font-mono text-xs font-semibold text-ink/80 transition-transform duration-200 group-hover:-translate-y-0.5">
                  {s.name}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
