/**
 * ScrollReset — returns the page to the top on every route change (and on
 * first paint), through Lenis when it is active. It took over from
 * PageTransition when the route cut transition was removed.
 */
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLenis } from "./SmoothScroll";

export function ScrollReset() {
  const { pathname } = useLocation();
  const lenisRef = useLenis();

  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, lenisRef]);

  return null;
}
