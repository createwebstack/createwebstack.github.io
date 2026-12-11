import { useEffect, useRef, useState, type ReactNode } from 'react';

export const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;
export const CINEMATIC_VIEWPORT = { once: true, amount: 0.1 } as const;

/**
 * Reliable, once-only viewport reveal hook with built-in scroll-past & reduced-motion fallbacks.
 * - Triggers once as soon as the element enters (or has already been scrolled past) the viewport.
 * - Never clips text with clip-path and never leaves headings permanently stuck at opacity: 0.
 * - Automatically disconnects observers and listeners the instant it reveals.
 */
function useReliableRevealOnce() {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el) return;

    let done = false;
    const trigger = () => {
      if (done) return;
      done = true;
      setRevealed(true);
    };

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight;
    };

    // If element is already visible or above current scroll position (e.g., anchor jump or fast scroll)
    if (isInOrAboveViewport()) {
      trigger();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            trigger();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.01,
        rootMargin: '0px 0px 0px 0px',
      }
    );

    observer.observe(el);

    // Lightweight passive scroll fallback so ultra-fast scrolling or programmatic jumps never miss a heading
    let scrollRaf = 0;
    const onScroll = () => {
      if (done || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (isInOrAboveViewport()) {
          trigger();
          observer.disconnect();
          window.removeEventListener('scroll', onScroll);
        }
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, [revealed]);

  return { ref, revealed };
}

interface CinematicHeadingProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Simple, reliable cinematic fade-in with subtle upward glide for section headings.
 * - Zero clip-path, zero complex transforms that could hide text.
 * - Pure GPU-composited opacity + translate3d over ~0.6s, finishing at full visibility.
 */
export function CinematicHeading({
  children,
  delay = 0,
  className = '',
}: CinematicHeadingProps) {
  const { ref, revealed } = useReliableRevealOnce();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: revealed ? 1 : 0,
        transform: revealed ? 'translate3d(0px, 0px, 0px)' : 'translate3d(0px, 18px, 0px)',
        transitionProperty: 'opacity, transform',
        transitionDuration: '600ms, 640ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: revealed ? `${Math.round(delay * 1000)}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}

interface CinematicSubtextProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Staggered fade-in and subtle upward glide for supporting text and CTAs.
 */
export function CinematicSubtext({
  children,
  delay = 0.12,
  className = '',
}: CinematicSubtextProps) {
  const { ref, revealed } = useReliableRevealOnce();

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: revealed ? 1 : 0,
        transform: revealed ? 'translate3d(0px, 0px, 0px)' : 'translate3d(0px, 14px, 0px)',
        transitionProperty: 'opacity, transform',
        transitionDuration: '560ms, 600ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: revealed ? `${Math.round(delay * 1000)}ms` : '0ms',
      }}
    >
      {children}
    </div>
  );
}
