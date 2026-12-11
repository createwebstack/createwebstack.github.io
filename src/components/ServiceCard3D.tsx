import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { ServiceCard } from '../data/siteData';
import { CINEMATIC_EASE } from './CinematicReveal';

interface ServiceCard3DProps {
  service: ServiceCard;
  index: number;
}

const REVEAL_VIEWPORT = { once: true, amount: 0.16 } as const;

// Staggered organic floating durations & delays so the 3 cards never float in unison
const FLOAT_TIMINGS = [
  { duration: '5.5s', delay: '0s' },
  { duration: '6.2s', delay: '-2.1s' },
  { duration: '5.8s', delay: '-3.7s' },
] as const;

/**
 * Floating Interactive 3D Service Card for the What We Do section.
 * - Independent gentle continuous floating animation (paused off-screen & reduced motion).
 * - Smooth cursor-based 3D perspective tilt, hover lift, and layered content parallax.
 * - Soft, diffused Glacier Blue atmospheric glow behind and along card edges.
 * - 100% GPU-composited (zero filter: blur() per-frame cost, cached bounding rect on enter).
 */
export function ServiceCard3D({ service, index }: ServiceCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rimSpotRef = useRef<HTMLDivElement>(null);
  const glareSpotRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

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
    const lerp = s.targetHover > 0.5 ? 0.13 : 0.085;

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

    const rotX = -cy * 7.2;
    const rotY = cx * 8.4;
    const liftY = -hv * 6.5;
    const liftZ = hv * 12;

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, ${liftZ.toFixed(2)}px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    }

    // Soft diffused Glacier Blue atmospheric glow responding smoothly to pointer position
    if (glowRef.current) {
      const gx = cx * 14;
      const gy = cy * 10;
      glowRef.current.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0px) scale(${(1 + hv * 0.045).toFixed(3)})`;
      glowRef.current.style.opacity = `${(0.55 + hv * 0.4).toFixed(3)}`;
    }

    const w = rectRef.current?.width ?? 360;
    const h = rectRef.current?.height ?? 240;
    const spotX = cx * (w * 0.48);
    const spotY = cy * (h * 0.48);

    // Pure GPU translate3d edge highlight & inner specular glare (zero gradient repaints)
    if (rimSpotRef.current) {
      rimSpotRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      rimSpotRef.current.style.opacity = `${(hv * 0.92).toFixed(3)}`;
    }

    if (glareSpotRef.current) {
      glareSpotRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      glareSpotRef.current.style.opacity = `${(0.12 + hv * 0.78).toFixed(3)}`;
    }

    // Subtle parallax between card surface and typography
    if (contentRef.current) {
      const tx = cx * 4;
      const ty = cy * 3;
      const tz = 18 + hv * 6;
      contentRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px)`;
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

  const floatConfig = FLOAT_TIMINGS[index % FLOAT_TIMINGS.length];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{
        duration: 0.62,
        delay: 0.16 + index * 0.11,
        ease: CINEMATIC_EASE,
      }}
      className="relative flex flex-col"
    >
      {/* Independent Continuous Gentle Floating Wrapper (Never Conflicts with Inner 3D Tilt) */}
      <div
        className="animate-service-float flex flex-1 flex-col"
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
          {/* Soft Diffused Glacier Blue Atmospheric Glow Behind & Around Card (Zero filter: blur!) */}
          <div
            ref={glowRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-[34px] opacity-55"
            style={{
              background:
                'radial-gradient(ellipse 72% 68% at 50% 52%, rgba(142,197,252,0.18) 0%, rgba(142,197,252,0.06) 48%, transparent 74%)',
            }}
          />

          {/* 3D Interactive Service Card */}
          <article
            ref={cardRef}
            className="pricing-3d-card relative flex flex-1 flex-col rounded-[24px] p-6 sm:p-8 min-h-[200px] sm:min-h-[230px]"
          >
            {/* Outer 1.5px Illuminated Border Frame + Inner Surface Shell (Zero mask-composite!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden bg-[#8EC5FC]/24"
              style={{ transform: 'translateZ(0px)' }}
            >
              {/* GPU-translated Glacier Blue border spotlight (right-sized for mobile & desktop) */}
              <div
                ref={rimSpotRef}
                className="gpu-rim-spot-glacier absolute left-1/2 top-1/2 h-[240px] w-[240px] -ml-[120px] -mt-[120px] sm:h-[340px] sm:w-[340px] sm:-ml-[170px] sm:-mt-[170px] opacity-0"
              />

              {/* Inner card obsidian + Glacier Blue surface inset 1.5px */}
              <div className="service-card-surface absolute inset-[1.5px] rounded-[22.5px] overflow-hidden [contain:paint]">
                {/* GPU-translated subtle specular reflection */}
                <div
                  ref={glareSpotRef}
                  className="gpu-glare-glacier absolute left-1/2 top-1/2 h-[280px] w-[280px] -ml-[140px] -mt-[140px] sm:h-[400px] sm:w-[400px] sm:-ml-[200px] sm:-mt-[200px] opacity-12"
                />
              </div>
            </div>

            {/* Layered 3D Service Content (Preserved Verbatim) */}
            <div
              ref={contentRef}
              className="relative z-10 flex flex-1 flex-col justify-between"
              style={{ transform: 'translate3d(0px, 0px, 18px)' }}
            >
              <span className="font-mono text-xs text-[#8EC5FC]/85 tabular-nums mb-6">
                {service.number}
              </span>

              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm sm:text-base glacier-copy leading-relaxed">
                  {service.description}
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </motion.div>
  );
}
