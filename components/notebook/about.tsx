import { profile } from "@/lib/data/portfolio";
import { GithubIcon } from "@/components/icons";
import { Reveal } from "@/components/notebook/ui";
import { ScribbleText } from "@/components/notebook/scribble";
import { Workstation } from "@/components/notebook/workstation";
import { Backdrop, Blob, Dots } from "@/components/notebook/decor";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative isolate mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-28">
      <Backdrop label="02 / about">
        <Blob className="-left-24 top-16 h-[420px] w-[420px]" color="bg-sticker-blue/15" shape={2} />
        <Dots className="right-[6%] top-8 h-56 w-72" />
      </Backdrop>
      <div className="grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-12">
        <Reveal className="relative mx-auto w-full max-w-[320px] md:max-w-[400px]">
          <figure className="relative rotate-[-4deg] border border-ink/10 bg-paper-sheet p-3 pb-2 shadow-[0_24px_40px_-20px_rgba(24,23,28,0.45)] transition-transform duration-500 hover:rotate-0">
            <span className="tape -left-6 -top-2 -rotate-[24deg]" aria-hidden />
            <span className="tape -right-6 -top-2 rotate-[24deg]" aria-hidden />
            <Workstation className="block h-auto w-full" />
            <figcaption className="py-2 text-center font-hand text-2xl text-ink-soft">my workstation</figcaption>
          </figure>
        </Reveal>
        <Reveal delay={0.1} className="relative">
          <div className="ruled-sheet relative rotate-[0.6deg] rounded-[14px] border-2 border-ink py-8 pl-[3.75rem] pr-5 shadow-card md:py-12 md:pl-24 md:pr-14">
            <span className="tape -top-3 left-10 -rotate-6" aria-hidden />
            <h2 id="about-title" className="font-hand text-4xl font-bold"><span className="highlight bg-sticker-yellow">about</span></h2>
            {profile.about.map((p, i) => (
              <p key={p} className="relative mt-4 leading-8 text-ink-soft md:mt-6 md:text-lg"><ScribbleText text={p} startDelay={0.3 + i * 0.15} /></p>
            ))}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 md:mt-8">
              <a href={profile.github.href} aria-label={profile.github.handle + " on GitHub"} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper shadow-[0_2px_0_0_#FCA311] transition-transform hover:-translate-y-0.5">
                <GithubIcon width={16} height={16} /><span className="font-mono">{profile.github.handle}</span>
              </a>
              <p className="font-hand text-3xl">- {profile.name}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
