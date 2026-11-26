/**
 * Typewriter — types a line character by character behind a thin blinking
 * gold caret, optionally tinting a `highlight` substring in brand gold, then
 * fires onDone so the scene can stage what follows. The invisible full line
 * reserves the layout (typing never shifts the page); reduced motion shows
 * the line instantly with no caret animation.
 */
import { useEffect, useRef, useState } from "react";
import { motion, type Transition } from "framer-motion";
import { useCinema } from "../core/CinemaProvider";
import { durations, typing } from "./presets";

type TypewriterProps = {
  text: string;
  /** False holds the invisible full line until the scene starts it. */
  start: boolean;
  /** Substring of `text` (e.g. "Meets Innovation") rendered in gold. */
  highlight?: string;
  /** Fires once the last character has landed (instant under reduced motion). */
  onDone?: () => void;
};

const blink: Transition = {
  duration: typing.caret,
  repeat: Infinity,
  repeatType: "reverse",
  ease: "linear",
};

export function Typewriter({ text, start, highlight, onDone }: TypewriterProps) {
  const { reducedMotion } = useCinema();
  const [count, setCount] = useState(0);

  // Latest callback without restarting the type when the parent re-renders;
  // refs are only ever touched inside effects, never during render.
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  // Reduced motion: the line is complete the moment it starts — no typing.
  useEffect(() => {
    if (start && reducedMotion) doneRef.current?.();
  }, [start, reducedMotion]);

  // The type itself: only timers touch state, so no cascading renders.
  // (A live CMS edit restarts from one character after the opening beat —
  // the brief overlap is invisible in practice.)
  useEffect(() => {
    if (!start || reducedMotion) return;

    let i = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const step = () => {
      i += 1;
      setCount(i);
      if (i >= text.length) {
        doneRef.current?.();
        return;
      }
      // A longer breath at word gaps keeps the cadence human.
      timer = setTimeout(step, text[i] === " " ? typing.space : typing.char);
    };
    // Small beat before the first character so it lands deliberate.
    timer = setTimeout(step, durations.fast);

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [text, start, reducedMotion]);

  // Reduced motion skips the loop entirely — show the whole line.
  const typed = reducedMotion ? text : text.slice(0, count);
  const finished = count >= text.length;

  // Optional gold substring: slice whatever has been typed around it.
  const hiLen = highlight?.length ?? 0;
  const hiStart = highlight ? text.indexOf(highlight) : -1;
  const hiEnd = hiStart >= 0 ? hiStart + hiLen : -1;
  const renderLine = (line: string) => {
    if (hiStart < 0) return line;
    const head = line.slice(0, Math.min(hiStart, line.length));
    const mid = line.slice(Math.min(hiStart, line.length), Math.min(hiEnd, line.length));
    const tail = line.slice(Math.min(hiEnd, line.length));
    return (
      <>
        {head}
        <span className="text-brand-gold">{mid}</span>
        {tail}
      </>
    );
  };

  return (
    <span className="relative block" aria-label={text}>
      {/* Layout anchor: the full line reserves space until it is typed. */}
      <span
        aria-hidden="true"
        className={start && reducedMotion ? "block" : "invisible block"}
      >
        {renderLine(text)}
      </span>
      {start && !reducedMotion && (
        <span aria-hidden="true" className="absolute inset-0 block">
          {renderLine(typed)}
          <motion.span
            className="ml-1 inline-block h-[0.85em] w-[2px] bg-brand-gold align-baseline"
            initial={{ opacity: 1 }}
            animate={finished ? { opacity: 0 } : { opacity: [1, 0] }}
            transition={finished ? { duration: durations.fast } : blink}
          />
        </span>
      )}
    </span>
  );
}
