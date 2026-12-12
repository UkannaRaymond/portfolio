"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Send } from "lucide-react";
import emailjs from "@emailjs/browser";
import { profile, socials } from "@/lib/data/portfolio";
import { Heading, Reveal, SocialIcon } from "@/components/notebook/ui";
import { Backdrop, Blob, Crops } from "@/components/notebook/decor";

const MIN_FILL_TIME = 5000; // 5 seconds
const SUBMIT_COOLDOWN = 60_000; // 60 seconds

const schema = z.object({
  name: z.string().min(2, "Enter your name.").max(100),
  email: z.string().email("Enter a valid email address."),
  title: z.string().min(2, "Enter a subject.").max(150),
  message: z
    .string()
    .min(10, "Say a bit more, at least 10 characters.")
    .max(2000),
});
type Values = z.infer<typeof schema>;

function timeParts(timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0) % 24;
  return { h: get("hour"), m: get("minute"), s: get("second") };
}

function statusFor(h: number) {
  if (h < 5) return "probably still coding";
  if (h < 9) return "asleep, finally";
  if (h < 13) return "awake, replies fast";
  if (h < 19) return "around, replies fast";
  return "evening, still around";
}

function DeskClock() {
  const [t, setT] = React.useState<{ h: number; m: number; s: number } | null>(
    null,
  );
  React.useEffect(() => {
    setT(timeParts(profile.timezone));
    const id = setInterval(() => setT(timeParts(profile.timezone)), 1000);
    return () => clearInterval(id);
  }, []);
  const { h, m, s } = t ?? { h: 0, m: 0, s: 0 };
  const display = `${String(h % 12 || 12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  const hand = (deg: number, cls: string) => (
    <span
      className="absolute inset-0"
      style={{ transform: `rotate(${deg}deg)` }}
      aria-hidden
    >
      <span
        className={`absolute bottom-1/2 left-1/2 -translate-x-1/2 rounded-full ${cls}`}
      />
    </span>
  );
  return (
    <div className="rounded-[14px] border-2 border-ink bg-night p-6 shadow-card md:p-8">
      <div
        className="relative mx-auto aspect-square w-44 rounded-full border-2 border-night-line md:w-52"
        role="img"
        aria-label={`Local time ${display}`}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="absolute inset-0"
            style={{ transform: `rotate(${i * 30}deg)` }}
            aria-hidden
          >
            <span
              className={`absolute left-1/2 top-2 -translate-x-1/2 ${i % 3 === 0 ? "h-3 w-[3px] bg-night-text" : "h-2 w-[2px] bg-night-mute/60"}`}
            />
          </span>
        ))}
        {t && hand((h % 12) * 30 + m * 0.5, "h-[26%] w-[5px] bg-night-text")}
        {t && hand(m * 6 + s * 0.1, "h-[38%] w-[3px] bg-night-text")}
        {t && hand(s * 6, "h-[42%] w-[2px] bg-brand")}
        <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-night bg-brand" />
      </div>
      <p className="mt-6 text-center font-mono text-3xl tabular-nums text-night-text">
        {t ? display : "--:--"}
      </p>
      <p className="mt-1 text-center font-mono text-xs text-night-mute">
        {profile.timezoneLabel}
      </p>
      <p className="mt-4 text-center font-hand text-2xl text-brand">
        {t ? statusFor(h) : ""}
      </p>
    </div>
  );
}

const field =
  "field border-ink bg-paper-sheet text-ink placeholder:text-ink-mute shadow-[3px_3px_0_0_#18171C] focus:-translate-y-px focus:shadow-[4px_5px_0_0_#18171C]";

export function Contact() {
  const [sending, setSending] = React.useState(false);
  const loadedAt = React.useRef(0);
  React.useEffect(() => {
    loadedAt.current = Date.now();
  }, []);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", title: "", message: "" },
  });

  async function onSubmit(values: Values) {
    const attemptId = crypto.randomUUID();

    console.log(`[Contact ${attemptId}] Starting submission`);

    if (Date.now() - loadedAt.current < MIN_FILL_TIME)
      return void toast.error(
        "Please take a little more time to complete the form.",
      );

    const lastSent = Number(localStorage.getItem("last-contact-send") ?? 0);

    if (Date.now() - lastSent < SUBMIT_COOLDOWN)
      return void toast.error(
        "Please wait 60 seconds before sending another message.",
      );

    setSending(true);

    try {
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

      if (!serviceId || !templateId || !publicKey)
        throw new Error("EmailJS is not configured.");

      const result = await emailjs.send(
        serviceId,
        templateId,
        { ...values },
        { publicKey },
      );

      console.log(`[Contact ${attemptId}] Success:`, result);

      localStorage.setItem("last-contact-send", Date.now().toString());
      toast.success("Message sent. I'll get back to you soon.");
      reset();
    } catch (error) {
      console.error(`[Contact ${attemptId}] Failed:`, error);

      toast.error("Something went wrong. Try again, or email me directly.");
    } finally {
      setSending(false);
    }
  }

  const err = (m?: string) =>
    m && <span className="text-sm font-medium text-[#C2410C]">{m}</span>;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate mx-auto max-w-6xl px-5 py-14 md:px-8 md:py-28"
    >
      <Backdrop label="06 / contact">
        <Blob
          className="-bottom-56 -right-56 hidden h-[520px] w-[520px] md:block"
          color="bg-sticker-yellow/40"
        />
        <Blob
          className="-left-32 -top-24 h-80 w-80"
          color="bg-sticker-blue/15"
          shape={2}
        />
        <Crops className="inset-x-6 bottom-8 top-10 xl:inset-x-24" />
      </Backdrop>
      <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-16">
        <Reveal>
          <Heading
            id="contact-title"
            note="A role, a project or a question? Drop a line."
          >
            Let&apos;s build something
          </Heading>
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-8 grid gap-4 md:mt-10 md:gap-5"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink">
                  Your name
                </span>
                <input
                  autoComplete="name"
                  className={field}
                  {...register("name")}
                />
                {err(errors.name?.message)}
              </label>
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-ink">
                  Your email
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  className={field}
                  {...register("email")}
                />
                {err(errors.email?.message)}
              </label>
            </div>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-ink">Subject</span>
              <input className={field} {...register("title")} />
              {err(errors.title?.message)}
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-ink">Message</span>
              <textarea
                rows={4}
                className={`${field} resize-y`}
                {...register("message")}
              />
              {err(errors.message?.message)}
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={sending}
                className="btn-ink px-6 py-3 text-base disabled:opacity-60"
              >
                <Send size={18} aria-hidden />
                {sending ? "Sending..." : "Send message"}
              </button>
            </div>
          </form>
        </Reveal>
        <Reveal delay={0.1} className="md:pt-4">
          <div className="hidden md:block">
            <DeskClock />
          </div>
          <ul className="grid grid-cols-3 gap-3 md:mt-6">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 rounded-[14px] border-2 border-ink bg-paper-sheet py-4 text-sm font-semibold text-ink shadow-[3px_3px_0_0_#18171C] transition-[transform,background-color,color] hover:-translate-y-0.5 hover:bg-ink hover:text-paper"
                >
                  <SocialIcon name={s.icon} />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
