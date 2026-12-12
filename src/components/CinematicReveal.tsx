import { useEffect, useRef, useState, type ReactNode } from 'react';

export const CINEMATIC_EASE = [0.22, 1, 0.36, 1] as const;
export const CINEMATIC_VIEWPORT = { once: true, amount: 0.06 } as const;

function isMobileStaticViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.innerWidth < 1024 ||
    window.matchMedia('(hover: none), (pointer: coarse)').matches
  );
}

/**
 * Reliable, zero-scroll-listener viewport reveal hook.
 * - Uses IntersectionObserver with generous vertical rootMargin so headings & text
 *   reveal smoothly when entering the screen without attaching per-element scroll handlers.
 * - Supports `disabled` to render completely static content (e.g. mobile CTA/Footer).
 */
function useReliableRevealOnce(disabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (disabled) return true;
    if (typeof window === 'undefined') return true;
    if (typeof IntersectionObserver === 'undefined') return true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  });

  useEffect(() => {
    if (disabled) {
      setRevealed(true);
      return;
    }
    if (revealed) return;
    const el = ref.current;
    if (!el) return;

    let done = false;
    const trigger = () => {
      if (done) return;
      done = true;
      setRevealed(true);
    };

    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 80) {
      trigger();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80) {
            trigger();
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0,
        rootMargin: '80px 0px 80px 0px',
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [revealed, disabled]);

  return { ref, revealed: disabled ? true : revealed };
}

interface CinematicHeadingProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  disableOnMobile?: boolean;
}

/**
 * Reliable cinematic fade-in with subtle upward glide for section headings.
 * - Preserves full cinematic reveal on both mobile and desktop everywhere except
 *   sections explicitly marked `disableOnMobile` (CTA / Footer).
 */
export function CinematicHeading({
  children,
  delay = 0,
  className = '',
  disableOnMobile = false,
}: CinematicHeadingProps) {
  const skipAnimation = disableOnMobile && isMobileStaticViewport();
  const { ref, revealed } = useReliableRevealOnce(skipAnimation);

  if (skipAnimation) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: revealed ? 1 : 0,
        transform: revealed
          ? 'translate3d(0px, 0px, 0px)'
          : 'translate3d(0px, 18px, 0px)',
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
  disableOnMobile?: boolean;
}

/**
 * Staggered fade-in and subtle upward glide for supporting text.
 */
export function CinematicSubtext({
  children,
  delay = 0.12,
  className = '',
  disableOnMobile = false,
}: CinematicSubtextProps) {
  const skipAnimation = disableOnMobile && isMobileStaticViewport();
  const { ref, revealed } = useReliableRevealOnce(skipAnimation);

  if (skipAnimation) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: revealed ? 1 : 0,
        transform: revealed
          ? 'translate3d(0px, 0px, 0px)'
          : 'translate3d(0px, 14px, 0px)',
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
