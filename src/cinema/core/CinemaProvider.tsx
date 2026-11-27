/**
 * CinemaProvider — root context for the motion engine: device facts
 * (touch, low power, reduced motion) plus global cinema state (intro,
 * sound, transition style) that every scene reads through useCinema().
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type TransitionMode = "curtain" | "expand";

type CinemaContextValue = {
  /** Live copy of prefers-reduced-motion — follows the OS setting. */
  reducedMotion: boolean;
  isTouch: boolean;
  isLowPower: boolean;
  /** Heavy cinema layers off — phones/tablets, weak hardware, or ?full override. */
  liteMode: boolean;
  introDone: boolean;
  setIntroDone: (done: boolean) => void;
  soundOn: boolean;
  toggleSound: () => void;
  transitionMode: TransitionMode;
  setTransitionMode: (mode: TransitionMode) => void;
};

const CinemaContext = createContext<CinemaContextValue | null>(null);

/** Device facts are stable for the session, so they are sampled once. */
const readDevice = () => {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    isTouch: nav.maxTouchPoints > 0,
    isLowPower:
      (nav.hardwareConcurrency ?? 8) <= 4 ||
      (nav.deviceMemory ?? 8) <= 4 ||
      nav.connection?.saveData === true,
  };
};

export const CinemaProvider = ({ children }: { children: ReactNode }) => {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [device] = useState(readDevice);
  // Lite mode: touch-primary devices (phones/tablets) and weak hardware get
  // the calm build — native scroll, no grain, no video, no 3D. The URL
  // forces either side for testing: ?lite on, ?full off (?full also locks
  // out the frame probe below).
  const [liteMode, setLiteMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("lite")) return true;
    if (params.has("full")) return false;
    return device.isLowPower || window.matchMedia("(pointer: coarse)").matches;
  });
  const [fullLocked] = useState(() =>
    new URLSearchParams(window.location.search).has("full")
  );
  // The intro gate ("take your seat") was removed — the site opens
  // straight away, so the intro is always done (HeroReel's letterbox
  // and title reveal key off this).
  const [introDone, setIntroDone] = useState(true);
  const [soundOn, setSoundOn] = useState(false);
  const [transitionMode, setTransitionMode] = useState<TransitionMode>("curtain");

  const toggleSound = useCallback(() => setSoundOn((on) => !on), []);

  // Follow the OS reduced-motion setting live, not just at first paint.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Frame probe: spec flags miss strong CPUs with weak GPUs (and the
  // reverse), so measure real frames once shortly after load — under
  // 40fps sustained for 600ms means the device is struggling. setState
  // happens only inside the rAF callback, never in the effect body.
  useEffect(() => {
    if (liteMode || fullLocked) return;
    let frames = 0;
    let startedAt = 0;
    let rafId = 0;
    const sample = (now: number) => {
      if (startedAt === 0) startedAt = now;
      frames += 1;
      const elapsed = now - startedAt;
      if (elapsed < 600) {
        rafId = requestAnimationFrame(sample);
        return;
      }
      if (((frames - 1) * 1000) / elapsed < 40) setLiteMode(true);
    };
    const timerId = window.setTimeout(() => {
      rafId = requestAnimationFrame(sample);
    }, 1500);
    return () => {
      window.clearTimeout(timerId);
      cancelAnimationFrame(rafId);
    };
  }, [liteMode, fullLocked]);

  return (
    <CinemaContext.Provider
      value={{
        reducedMotion,
        ...device,
        liteMode,
        introDone,
        setIntroDone,
        soundOn,
        toggleSound,
        transitionMode,
        setTransitionMode,
      }}
    >
      {children}
    </CinemaContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components -- provider + its hook belong in one file
export function useCinema(): CinemaContextValue {
  const context = useContext(CinemaContext);
  if (!context) {
    throw new Error("useCinema must be used inside <CinemaProvider>");
  }
  return context;
}
