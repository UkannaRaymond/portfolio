"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, Box, Brain, Clock3, Hammer, type LucideIcon } from "lucide-react";
import { deploy, learning, profile, projects } from "@/lib/data/portfolio";
import { Reveal } from "@/components/notebook/ui";

const localTime = () => new Intl.DateTimeFormat("en-US", { timeZone: profile.timezone, hour: "numeric", minute: "2-digit" }).format(new Date());

function useLocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    setTime(localTime());
    const id = setInterval(() => setTime(localTime()), 15000);
    return () => clearInterval(id);
  }, []);
  return time;
}

type Item = { label: string; icon: LucideIcon; title: string; sub: string; href: string; dot: string; external?: boolean };

// Status cards under the hero, all pulled from lib/data/portfolio.ts.
export function RightNow() {
  const time = useLocalTime();
  const building = projects[0];
  const now = learning.now[0];
  const items: Item[] = [
    building && { label: "building", icon: Hammer, title: building.title, sub: building.tags.slice(1, 3).join(" + "), href: "#work", dot: "bg-sticker-yellow" },
    now && { label: "learning", icon: Brain, title: now.title, sub: `+ ${learning.now.length - 1} more branch`, href: "#learning", dot: "bg-sticker-lilac" },
    { label: "latest deploy", icon: Box, title: deploy.title, sub: deploy.sub, href: deploy.href || "#work", external: Boolean(deploy.href), dot: "bg-sticker-pink" },
    { label: "local time", icon: Clock3, title: time || "--:--", sub: profile.timezoneLabel, href: "#contact", dot: "bg-sticker-green" },
  ].filter(Boolean) as Item[];

  return (
    <div className="relative md:col-span-2">
      <p className="mb-4 font-hand text-2xl text-ink-soft">right now</p>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {items.map(({ label, icon: Icon, title, sub, href, dot, external }, i) => (
          <li key={label}>
            <Reveal delay={0.9 + i * 0.08}>
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`group flex h-full flex-col rounded-[14px] border-2 border-ink bg-paper-sheet p-4 shadow-sticker transition-transform duration-200 hover:-translate-y-1 hover:rotate-0 ${i % 2 ? "rotate-[1deg]" : "-rotate-[1deg]"}`}
              >
                <span className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-mute">
                    <span className={`h-2 w-2 rounded-full border border-ink ${dot}`} />
                    {label}
                  </span>
                  <ArrowUpRight size={14} className="text-ink-mute group-hover:text-ink" aria-hidden />
                </span>
                <span className="mt-3 flex items-start gap-2">
                  <Icon size={20} className="mt-0.5 shrink-0" aria-hidden />
                  <span className="text-base font-semibold leading-snug md:text-lg">{title}</span>
                </span>
                <span className="mt-1 truncate pl-7 text-sm text-ink-soft">{sub}</span>
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
