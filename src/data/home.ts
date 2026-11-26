/**
 * Home page copy — the seed/fallback for the CMS keys the home
 * scenes animate (hero, promise beats, closing card, section
 * headings). Once site_settings has rows, ostudioAdmin is the
 * source of truth and these values are fallback only.
 */

export const homeCopy = {
  heroTitle: "Where Creativity Meets Innovation.",
  heroSub: "From your best moments to your biggest dreams, we make them real.",
  /** The pinned beats — each line lights up in turn (media pairs by index). */
  promiseLines: ["We create.", "We build.", "We document."],
  promiseSub: "One studio. Every stage of your creative vision.",
  ctaTitle: "Let's make something.",
  ctaSub: "Tell us what you're planning.",
  workHeading: "Don't take our word for it.",
  storyHeading: "What's your story?",
  journalLabel: "More stories",
} as const;
