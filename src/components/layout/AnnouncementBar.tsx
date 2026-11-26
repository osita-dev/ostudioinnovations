/**
 * AnnouncementBar — the CMS notice strip (site_settings): an ad-style
 * bar with a pill badge, display type, a gold arrow and one of four
 * admin-chosen effects — typewriter (type, hold, restart), marquee
 * (ticker), pop (fade-in) or static. Reduced motion shows the finished
 * line; nothing renders unless the bar is on and has text.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useCinema } from "@/cinema/core/CinemaProvider";
import { useSiteSettings } from "@/lib/content";
import { durations, easings } from "@/cinema/motion/presets";

type Effect = "typewriter" | "marquee" | "fade" | "static";

const EFFECTS: string[] = ["typewriter", "marquee", "fade", "static"];
const TYPE_MS = 55; // per character while typing
const HOLD_MS = 2200; // pause on the finished line before restarting

const lineClass =
  "font-serif-display text-base leading-tight text-foreground sm:text-lg";

const badge = (
  <span className="shrink-0 rounded-full border border-border px-2.5 py-1 text-[10px] font-medium uppercase tracking-widest-plus text-foreground/60">
    Announcement
  </span>
);

export function AnnouncementBar() {
  const { reducedMotion } = useCinema();
  const settings = useSiteSettings();

  const enabled = settings.announcement_enabled === "true";
  const text = settings.announcement_text.trim();
  const rawLink = settings.announcement_link.trim();
  // Only real targets count: a page path or a full URL — "#" is "no link".
  const isInternal = rawLink.startsWith("/");
  const isExternal = /^https?:\/\//i.test(rawLink);
  const target = isInternal || isExternal ? rawLink : "";
  const effect: Effect = EFFECTS.includes(settings.announcement_effect)
    ? (settings.announcement_effect as Effect)
    : "typewriter";
  const typing = effect === "typewriter" && !reducedMotion;

  const [typed, setTyped] = useState(0);

  // Typewriter loop: type the line, hold it, start again. Any other
  // effect (or reduced motion) just shows the finished line.
  useEffect(() => {
    if (!typing || !enabled || !text) return;
    let chars = 0;
    let timer = 0;
    const tick = () => {
      chars += 1;
      setTyped(Math.min(chars, text.length));
      if (chars >= text.length) {
        timer = window.setTimeout(() => {
          chars = 0;
          setTyped(0);
          timer = window.setTimeout(tick, TYPE_MS);
        }, HOLD_MS);
      } else {
        timer = window.setTimeout(tick, TYPE_MS);
      }
    };
    timer = window.setTimeout(tick, TYPE_MS);
    return () => window.clearTimeout(timer);
  }, [typing, enabled, text]);

  if (!enabled || !text) return null;

  const rowClass =
    "group flex min-h-11 w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  const arrow = target ? (
    <ArrowRight
      size={16}
      className="icon-gold shrink-0 transition-transform group-hover:translate-x-1"
      aria-hidden="true"
    />
  ) : null;

  // Typewriter line: the full text stays in flow (it owns the box), the
  // typed part overlays it — the bar never jumps while characters land.
  const line = typing ? (
    <span className={`relative inline-block ${lineClass}`}>
      <span className="invisible" aria-hidden="true">
        {text}
      </span>
      <span className="absolute inset-0 text-left">
        {text.slice(0, typed)}
        {typed < text.length && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1em] w-px translate-y-[2px] animate-pulse bg-foreground/70"
          />
        )}
      </span>
    </span>
  ) : (
    <span className={lineClass}>{text}</span>
  );

  const content = (
    <>
      {badge}
      {line}
      {arrow}
    </>
  );

  // Marquee: one link wraps the moving strip; the copy is duplicated so
  // the ticker resets seamlessly (speed scales with the line length).
  if (effect === "marquee" && !reducedMotion) {
    const strip = (
      <div className="flex min-h-11 w-full items-center overflow-hidden px-4 py-2.5">
        <div
          className="marquee-strip flex w-max shrink-0 items-center"
          style={{
            animationDuration: `${Math.max(10, Math.round(text.length * 0.24))}s`,
          }}
        >
          {[0, 1].map((copy) => (
            <span
              key={copy}
              className="flex items-center gap-3 pr-16"
              aria-hidden={copy === 1 || undefined}
            >
              {badge}
              <span className={lineClass}>{text}</span>
            </span>
          ))}
        </div>
      </div>
    );

    return (
      <motion.div
        initial={reducedMotion ? false : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: durations.fast, ease: easings.cinematic }}
        className="bg-brand-black"
      >
        {target && isInternal ? (
          <Link to={target} className="block">
            {strip}
          </Link>
        ) : target ? (
          <a href={target} target="_blank" rel="noreferrer" className="block">
            {strip}
          </a>
        ) : (
          strip
        )}
        {/* The one thin gold thread, under the bar. */}
        <div className="hairline-gold" aria-hidden />
      </motion.div>
    );
  }

  return (
    // Pop-in on mount: transform + opacity only, static when reduced.
    <motion.div
      initial={reducedMotion ? false : { y: -14, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: durations.fast, ease: easings.cinematic }}
      className="bg-brand-black"
    >
      {target && isInternal ? (
        <Link to={target} className={rowClass}>
          {content}
        </Link>
      ) : target ? (
        <a href={target} target="_blank" rel="noreferrer" className={rowClass}>
          {content}
        </a>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
      {/* The one thin gold thread, under the bar. */}
      <div className="hairline-gold" aria-hidden />
    </motion.div>
  );
}
