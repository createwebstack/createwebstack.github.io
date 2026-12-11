import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { WhyCard } from '../data/siteData';
import { CINEMATIC_EASE } from './CinematicReveal';

interface WhyCard3DProps {
  card: WhyCard;
  index: number;
  compact?: boolean;
}

const CARD_VIEWPORT = { once: true, amount: 0.14 } as const;

// Four distinct organic floating cadences so each card drifts independently
const WHY_FLOAT_TIMINGS = [
  { duration: '6.0s', delay: '0s' },
  { duration: '6.8s', delay: '-1.9s' },
  { duration: '6.3s', delay: '-3.5s' },
  { duration: '7.1s', delay: '-4.9s' },
] as const;

/**
 * Floating Interactive 3D Card for the Why CreateWebStack section.
 * - Distinct visual personality from What We Do cards: layered obsidian prism surface,
 *   refined crystalline Glacier Blue rim illumination, subtle diagonal surface reflection,
 *   and dual-plane parallax (number index floats ahead of title & copy).
 * - Works smoothly on desktop mouse hover and mobile touch without blocking vertical scroll.
 */
export function WhyCard3D({ card, index, compact = false }: WhyCard3DProps) {
  const prefersReducedMotion = useReducedMotion();

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rimSpotRef = useRef<HTMLDivElement>(null);
  const glareSpotRef = useRef<HTMLDivElement>(null);
  const prismSweepRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const touchResetTimerRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);

  const stateRef = useRef({
    targetX: 0,
    targetY: 0,
    currentX: 0,
    currentY: 0,
    targetHover: 0,
    currentHover: 0,
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (touchResetTimerRef.current) window.clearTimeout(touchResetTimerRef.current);
    };
  }, []);

  const applyFrame = useCallback(() => {
    const s = stateRef.current;
    const lerp = s.targetHover > 0.5 ? 0.12 : 0.08;

    s.currentX += (s.targetX - s.currentX) * lerp;
    s.currentY += (s.targetY - s.currentY) * lerp;
    s.currentHover += (s.targetHover - s.currentHover) * lerp;

    const settled =
      Math.abs(s.targetX - s.currentX) < 0.0012 &&
      Math.abs(s.targetY - s.currentY) < 0.0012 &&
      Math.abs(s.targetHover - s.currentHover) < 0.002;

    if (settled) {
      s.currentX = s.targetX;
      s.currentY = s.targetY;
      s.currentHover = s.targetHover;
    }

    const cx = s.currentX;
    const cy = s.currentY;
    const hv = s.currentHover;

    const rotX = -cy * 6.4;
    const rotY = cx * 7.4;
    const liftY = -hv * 7;
    const liftZ = hv * 14;

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, ${liftZ.toFixed(2)}px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    }

    // Layered atmospheric Glacier Blue halo behind the card shifting opposite to tilt
    if (glowRef.current) {
      const gx = -cx * 12;
      const gy = 8 - cy * 8 + hv * 4;
      glowRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0px) scale(${(0.98 + hv * 0.06).toFixed(3)})`;
      glowRef.current.style.opacity = `${(0.46 + hv * 0.44).toFixed(3)}`;
    }

    const w = rectRef.current?.width ?? 560;
    const h = rectRef.current?.height ?? 200;
    const spotX = cx * (w * 0.48);
    const spotY = cy * (h * 0.48);

    // Pure GPU translate3d crystalline edge illumination & internal light bloom
    if (rimSpotRef.current) {
      rimSpotRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      rimSpotRef.current.style.opacity = `${(0.14 + hv * 0.86).toFixed(3)}`;
    }

    if (glareSpotRef.current) {
      glareSpotRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      glareSpotRef.current.style.opacity = `${(0.08 + hv * 0.72).toFixed(3)}`;
    }

    // Subtle diagonal crystalline sheen sweeping smoothly across surface with cursor X
    if (prismSweepRef.current) {
      const sweepX = -18 + cx * 34 - cy * 10;
      prismSweepRef.current.style.transform = `translate3d(${sweepX.toFixed(2)}%, 0px, 0px) skewX(-22deg)`;
      prismSweepRef.current.style.opacity = `${(0.14 + hv * 0.5).toFixed(3)}`;
    }

    // Dual-plane parallax: index number floats slightly closer than heading & description
    if (numberRef.current) {
      const nx = cx * 6.5;
      const ny = cy * 4.5;
      const nz = 24 + hv * 8;
      numberRef.current.style.transform = `translate3d(${nx.toFixed(2)}px, ${ny.toFixed(2)}px, ${nz.toFixed(2)}px)`;
    }

    if (copyRef.current) {
      const tx = cx * 3.8;
      const ty = cy * 2.6;
      const tz = 16 + hv * 6;
      copyRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px)`;
    }

    if (!settled) {
      rafRef.current = requestAnimationFrame(applyFrame);
    } else {
      rafRef.current = 0;
    }
  }, []);

  const scheduleFrame = useCallback(() => {
    if (reducedMotionRef.current) return;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(applyFrame);
    }
  }, [applyFrame]);

  const updatePointer = useCallback(
    (e: PointerEvent<HTMLDivElement>, intensity = 1) => {
      if (reducedMotionRef.current) return;
      const rect = rectRef.current ?? stageRef.current?.getBoundingClientRect() ?? null;
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;

      stateRef.current.targetX = Math.max(-1, Math.min(1, nx)) * intensity;
      stateRef.current.targetY = Math.max(-1, Math.min(1, ny)) * intensity;
      stateRef.current.targetHover = intensity;
      scheduleFrame();
    },
    [scheduleFrame]
  );

  const resetTilt = useCallback(() => {
    if (touchResetTimerRef.current) {
      window.clearTimeout(touchResetTimerRef.current);
      touchResetTimerRef.current = 0;
    }
    rectRef.current = null;
    stateRef.current.targetX = 0;
    stateRef.current.targetY = 0;
    stateRef.current.targetHover = 0;
    scheduleFrame();
  }, [scheduleFrame]);

  const handlePointerEnter = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return;
      if (stageRef.current) {
        rectRef.current = stageRef.current.getBoundingClientRect();
      }
      updatePointer(e, 1);
    },
    [updatePointer]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') {
        if (!rectRef.current) return;
        updatePointer(e, 0.85);
        return;
      }
      updatePointer(e, 1);
    },
    [updatePointer]
  );

  const handlePointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      if (touchResetTimerRef.current) {
        window.clearTimeout(touchResetTimerRef.current);
        touchResetTimerRef.current = 0;
      }
      if (stageRef.current) {
        rectRef.current = stageRef.current.getBoundingClientRect();
      }
      updatePointer(e, 0.85);
    },
    [updatePointer]
  );

  const handlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      if (touchResetTimerRef.current) window.clearTimeout(touchResetTimerRef.current);
      touchResetTimerRef.current = window.setTimeout(resetTilt, 180);
    },
    [resetTilt]
  );

  const handlePointerCancel = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      resetTilt();
    },
    [resetTilt]
  );

  const floatConfig = WHY_FLOAT_TIMINGS[index % WHY_FLOAT_TIMINGS.length];

  return (
    <motion.div
      initial={prefersReducedMotion || compact ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={CARD_VIEWPORT}
      transition={{
        duration: 0.64,
        delay: 0.16 + index * 0.1,
        ease: CINEMATIC_EASE,
      }}
      className="relative flex flex-col"
    >
      {/* Independent Organic Floating Layer (Paused Off-Screen & Reduced Motion) */}
      <div
        className="animate-why-float flex flex-1 flex-col"
        style={{
          animationDuration: floatConfig.duration,
          animationDelay: floatConfig.delay,
        }}
      >
        <div
          ref={stageRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="pricing-3d-stage relative flex flex-1 flex-col"
        >
          {/* Pre-Feathered Layered Glacier Blue Atmospheric Glow Behind Card */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3.5 sm:-inset-4 rounded-[32px] sm:rounded-[34px] opacity-46"
            style={{
              background:
                'radial-gradient(ellipse 74% 66% at 50% 56%, rgba(142,197,252,0.19) 0%, rgba(16,28,48,0.42) 48%, transparent 76%)',
              transform: 'translate3d(0px, 8px, 0px) scale(0.98)',
            }}
          />

          {/* 3D Interactive Why Card Slab */}
          <article
            ref={cardRef}
            className={`pricing-3d-card relative flex flex-1 flex-col justify-between ${
              compact
                ? 'rounded-[22px] p-5 min-h-[142px]'
                : 'rounded-[24px] p-8 min-h-[185px]'
            }`}
          >
            {/* Outer 1.5px Crystalline Glacier Blue Border Frame + Layered Obsidian Surface */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-br from-[#CBE6FF]/34 via-[#8EC5FC]/18 to-white/10 ${
                compact ? 'rounded-[22px]' : 'rounded-[24px]'
              }`}
              style={{ transform: 'translateZ(0px)' }}
            >
              {/* GPU-translated crystalline edge spotlight */}
              <div
                ref={rimSpotRef}
                className="gpu-rim-spot-why absolute left-1/2 top-1/2 h-[240px] w-[240px] -ml-[120px] -mt-[120px] sm:h-[380px] sm:w-[380px] sm:-ml-[190px] sm:-mt-[190px] opacity-14"
              />

              {/* Inner machined obsidian-glass surface inset 1.5px */}
              <div
                className={`why-card-surface absolute inset-[1.5px] overflow-hidden [contain:paint] ${
                  compact ? 'rounded-[20.5px]' : 'rounded-[22.5px]'
                }`}
              >
                {/* Subtle diagonal crystalline reflection responsive to pointer/touch */}
                <div
                  ref={prismSweepRef}
                  className="pointer-events-none absolute -inset-y-8 left-1/4 w-[58%] opacity-14"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent 0%, rgba(142,197,252,0.06) 30%, rgba(226,244,255,0.13) 50%, rgba(142,197,252,0.05) 70%, transparent 100%)',
                    transform: 'translate3d(-18%, 0px, 0px) skewX(-22deg)',
                  }}
                />

                {/* Soft cursor/touch-following internal atmospheric bloom */}
                <div
                  ref={glareSpotRef}
                  className="gpu-glare-why absolute left-1/2 top-1/2 h-[280px] w-[280px] -ml-[140px] -mt-[140px] sm:h-[440px] sm:w-[440px] sm:-ml-[220px] sm:-mt-[220px] opacity-8"
                />
              </div>
            </div>

            {/* Dual-Plane Parallax Content (Preserved Verbatim) */}
            <span
              ref={numberRef}
              className={`relative z-10 inline-block w-fit font-mono text-xs text-[#8EC5FC]/90 tabular-nums ${
                compact ? 'mb-3.5' : 'mb-6'
              }`}
              style={{ transform: 'translate3d(0px, 0px, 24px)' }}
            >
              {card.number}
            </span>

            <div
              ref={copyRef}
              className="relative z-10"
              style={{ transform: 'translate3d(0px, 0px, 16px)' }}
            >
              <h3
                className={`font-display font-bold tracking-tight text-white ${
                  compact ? 'text-lg' : 'text-[26px]'
                }`}
              >
                {card.title}
              </h3>
              <p
                className={`glacier-copy leading-relaxed max-w-md ${
                  compact ? 'mt-1.5 text-sm' : 'mt-2.5 text-base'
                }`}
              >
                {card.description}
              </p>
            </div>
          </article>
        </div>
      </div>
    </motion.div>
  );
}
