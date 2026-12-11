import { useEffect, useRef, useState } from 'react';

const FINAL_WORD = 'Pricing';
const GLYPHS = ['₹', '$', '#', '%', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;
const TOTAL_DURATION_MS = 720; // Crisp 0.72s total resolution (0.6–0.8s target)
const FLIP_INTERVAL_MS = 44;

interface SlotState {
  char: string;
  locked: boolean;
  rotateX: number;
  shiftY: number;
}

function getInitialSlots(): SlotState[] {
  return FINAL_WORD.split('').map((_, i) => ({
    char: GLYPHS[(i * 3) % GLYPHS.length],
    locked: false,
    rotateX: -24,
    shiftY: 6,
  }));
}

/**
 * Crisp ~0.72-second numeric & symbol transformation for the Pricing heading.
 * - Triggers strictly ONCE when entering the viewport (with scroll-past safety fallback).
 * - Rapidly flips & rotates refined financial symbols (#, $, ₹, %, 0–9) before locking
 *   left-to-right into the final "Pricing" heading in exact site typography.
 * - Never loops, never delays access to pricing cards, and settles into static full-opacity text.
 */
export function PricingCipherHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasStartedRef = useRef(false);

  const [phase, setPhase] = useState<'idle' | 'animating' | 'done'>(() => {
    if (typeof window === 'undefined') return 'done';
    if (typeof IntersectionObserver === 'undefined') return 'done';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'done';
    return 'idle';
  });

  const [slots, setSlots] = useState<SlotState[]>(getInitialSlots);

  // Trigger the one-time ~0.72s sequence as soon as Pricing enters (or is scrolled past) the viewport
  useEffect(() => {
    if (phase === 'done' || hasStartedRef.current) return;

    const el = headingRef.current;
    if (!el) return;

    const startSequence = () => {
      if (hasStartedRef.current) return;
      hasStartedRef.current = true;
      setPhase('animating');
    };

    const isInOrAboveViewport = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= window.innerHeight;
    };

    if (isInOrAboveViewport()) {
      startSequence();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight) {
            startSequence();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.01, rootMargin: '0px 0px 0px 0px' }
    );

    observer.observe(el);

    let scrollRaf = 0;
    const onScroll = () => {
      if (hasStartedRef.current || scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        if (isInOrAboveViewport()) {
          startSequence();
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
  }, [phase]);

  // Snappy ~0.72-second rAF-driven numeric/symbol rotation resolving left-to-right into "Pricing"
  useEffect(() => {
    if (phase !== 'animating') return;

    let rafId = 0;
    const startTime = performance.now();
    let lastSwapTime = startTime - FLIP_INTERVAL_MS;
    let tickCount = 0;

    // Letters progressively lock between 250ms and 670ms, finishing cleanly at 720ms
    const lockTimes = FINAL_WORD.split('').map(
      (_, i) => 250 + i * ((TOTAL_DURATION_MS - 300) / (FINAL_WORD.length - 1))
    );

    const step = (now: number) => {
      const elapsed = now - startTime;

      if (elapsed >= TOTAL_DURATION_MS) {
        setPhase('done');
        return;
      }

      if (now - lastSwapTime >= FLIP_INTERVAL_MS) {
        lastSwapTime = now;
        tickCount += 1;

        setSlots(
          FINAL_WORD.split('').map((finalChar, idx) => {
            const lockAt = lockTimes[idx];
            if (elapsed >= lockAt) {
              return {
                char: finalChar,
                locked: true,
                rotateX: 0,
                shiftY: 0,
              };
            }

            const remainingRatio = Math.max(0, Math.min(1, (lockAt - elapsed) / lockAt));
            const glyphIdx = (tickCount * 5 + idx * 3) % GLYPHS.length;
            const angleSign = (tickCount + idx) % 2 === 0 ? 1 : -1;
            const rotX = angleSign * (10 + remainingRatio * 24);
            const shiftY = angleSign * (1.2 + remainingRatio * 4);

            return {
              char: GLYPHS[glyphIdx],
              locked: false,
              rotateX: rotX,
              shiftY,
            };
          })
        );
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [phase]);

  return (
    <h2
      ref={headingRef}
      aria-label={FINAL_WORD}
      className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-tight [perspective:520px]"
    >
      {phase === 'done' ? (
        FINAL_WORD
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex items-baseline transition-[opacity,transform] duration-200 ease-out"
          style={{
            opacity: phase === 'idle' ? 0 : 1,
            transform: phase === 'idle' ? 'translate3d(0px, 10px, 0px)' : 'translate3d(0px, 0px, 0px)',
          }}
        >
          {FINAL_WORD.split('').map((finalChar, idx) => {
            const slot = slots[idx];
            return (
              <span key={idx} className="relative inline-block">
                <span className="invisible">{finalChar}</span>
                <span
                  className={`absolute inset-0 inline-flex items-center justify-center transition-[color,transform] duration-100 ease-out ${
                    slot.locked
                      ? 'text-white'
                      : 'font-mono font-semibold text-[#93CAFD] drop-shadow-[0_0_10px_rgba(142,197,252,0.34)]'
                  }`}
                  style={{
                    transform: slot.locked
                      ? 'translate3d(0px, 0px, 0px) rotateX(0deg)'
                      : `translate3d(0px, ${slot.shiftY.toFixed(1)}px, 0px) rotateX(${slot.rotateX.toFixed(1)}deg)`,
                  }}
                >
                  {slot.char}
                </span>
              </span>
            );
          })}
        </span>
      )}
    </h2>
  );
}
