import { profile, socials } from "@/lib/data/portfolio";
import { SocialIcon } from "@/components/notebook/ui";

const HOVER_COLORS = ["hover:text-sticker-yellow", "hover:text-sticker-pink", "hover:text-sticker-blue", "hover:text-sticker-green", "hover:text-sticker-orange"];

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-night-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-10 md:px-8">
        <p className="text-sm text-night-mute">&copy; {new Date().getFullYear()} {profile.fullName}</p>
        <div className="flex items-center gap-5">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="text-night-mute transition-colors hover:text-brand">
              <SocialIcon name={s.icon} size={20} />
            </a>
          ))}
          <a href="#top" className="text-sm font-medium text-night-text underline decoration-brand decoration-2 underline-offset-4">Back to top</a>
        </div>
      </div>
      <p aria-hidden className="mx-auto mt-4 flex max-w-6xl translate-y-[18%] select-none justify-center px-2 font-display text-[22vw] uppercase leading-[0.8] text-night-line md:text-[13rem]">
        {profile.name.split("").map((l, i) => (
          <span key={i} className={`transition-colors duration-300 ${HOVER_COLORS[i % HOVER_COLORS.length]}`}>{l}</span>
        ))}
      </p>
    </footer>
  );
}
