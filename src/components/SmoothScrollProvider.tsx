"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";

interface SmoothScrollContextValue {
  scrollTo: (targetId: string, onComplete?: () => void) => void;
  scrollToY: (targetY: number, onComplete?: () => void) => void;
  setScrollPaused: (paused: boolean) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  scrollToY: () => {},
  setScrollPaused: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

// Fast-start smooth deceleration so programmatic jumps respond immediately without feeling sluggish
const easeOutQuintic = (t: number) => 1 - Math.pow(1 - t, 3.6);

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const rafRef = useRef<number>(0);

  const cancelAnimation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const scrollToY = useCallback(
    (targetY: number, onComplete?: () => void) => {
      cancelAnimation();
      const clampedY = Math.max(
        0,
        Math.min(
          targetY,
          document.documentElement.scrollHeight - window.innerHeight
        )
      );
      const startY = window.scrollY;
      const diff = clampedY - startY;

      if (Math.abs(diff) < 2) {
        onComplete?.();
        return;
      }

      const durationMs = Math.min(650, Math.max(260, Math.abs(diff) * 0.28));
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeOutQuintic(progress);
        window.scrollTo({ top: startY + diff * eased, behavior: "instant" as ScrollBehavior });

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          onComplete?.();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [cancelAnimation]
  );

  const scrollTo = useCallback(
    (targetId: string, onComplete?: () => void) => {
      const cleanId = targetId.replace(/^#/, "");
      const el =
        cleanId === "top"
          ? document.documentElement
          : document.getElementById(cleanId);

      if (!el) {
        onComplete?.();
        return;
      }

      const targetY =
        cleanId === "top"
          ? 0
          : Math.max(0, el.getBoundingClientRect().top + window.scrollY - 84);

      scrollToY(targetY, onComplete);
    },
    [scrollToY]
  );

  const setScrollPaused = useCallback((paused: boolean) => {
    document.body.style.overflow = paused ? "hidden" : "";
  }, []);

  useEffect(() => {
    // Cancel programmatic glide immediately if user manually wheels, touches, or scrolls by key
    const onUserInterrupt = () => cancelAnimation();
    const onKeyInterrupt = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "PageDown" ||
        e.key === "PageUp" ||
        e.key === "Home" ||
        e.key === "End" ||
        e.key === " "
      ) {
        cancelAnimation();
      }
    };

    // Handle generic in-page anchor links smoothly
    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented) return;
      const anchor = (e.target as HTMLElement | null)?.closest(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.dataset.scrollManaged === "true") return;

      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      e.preventDefault();
      scrollTo(hash);
      window.history.replaceState(null, "", hash);
    };

    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });
    window.addEventListener("keydown", onKeyInterrupt, { passive: true });
    document.addEventListener("click", handleDocumentClick);

    return () => {
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      window.removeEventListener("keydown", onKeyInterrupt);
      document.removeEventListener("click", handleDocumentClick);
      cancelAnimation();
      document.body.style.overflow = "";
    };
  }, [cancelAnimation, scrollTo]);

  return (
    <SmoothScrollContext.Provider
      value={{ scrollTo, scrollToY, setScrollPaused }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
}
