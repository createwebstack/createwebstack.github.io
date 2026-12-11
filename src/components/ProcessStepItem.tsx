import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { ProcessStep } from '../data/siteData';
import { CINEMATIC_EASE } from './CinematicReveal';

interface ProcessStepItemProps {
  step: ProcessStep;
  index: number;
}

const REVEAL_VIEWPORT = { once: true, amount: 0.16 } as const;

/**
 * Individual interactive Our Process card (01 Design, 02 Development, 03 Launch).
 * - Lifts smoothly upward independently when hovered, with subtle 3D perspective depth,
 *   pre-feathered dimensional shadow, and GPU-composited Glacier Blue surface lighting.
 * - Preserves exact text, typography, spacing, and responsive 12-column grid layout.
 */
export function ProcessStepItem({ step, index }: ProcessStepItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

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
    const handleChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
    };
    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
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

    // Refined individual upward lift + gentle subtle 3D perspective tilt
    const liftY = -hv * 6.5;
    const rotX = -cy * 2.2;
    const rotY = cx * 2.6;

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, 0px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    }

    if (shadowRef.current) {
      const shX = -cx * 10;
      const shY = 10 - cy * 5 + hv * 6;
      shadowRef.current.style.transform = `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0px) scale(${(0.97 + hv * 0.03).toFixed(3)})`;
      shadowRef.current.style.opacity = `${(hv * 0.72).toFixed(3)}`;
    }

    if (glareRef.current) {
      const w = rectRef.current?.width ?? 900;
      const h = rectRef.current?.height ?? 140;
      const spotX = cx * (w * 0.46);
      const spotY = cy * (h * 0.46);
      glareRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      glareRef.current.style.opacity = `${(hv * 0.88).toFixed(3)}`;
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

  const resetLift = useCallback(() => {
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
      touchResetTimerRef.current = window.setTimeout(resetLift, 180);
    },
    [resetLift]
  );

  const handlePointerCancel = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      resetLift();
    },
    [resetLift]
  );

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{
        duration: 0.6,
        delay: 0.14 + index * 0.11,
        ease: CINEMATIC_EASE,
      }}
      className="py-1.5"
    >
      <div
        ref={stageRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetLift}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className="pricing-3d-stage relative"
      >
        {/* Pre-Feathered Soft Dimensional Shadow Appearing Beneath Only the Hovered/Touched Step */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-2 -bottom-4 top-2 rounded-[26px] opacity-0"
          style={{
            background:
              'radial-gradient(ellipse 76% 68% at 50% 58%, rgba(142,197,252,0.16) 0%, rgba(10,16,28,0.46) 52%, transparent 78%)',
            transform: 'translate3d(0px, 10px, 0px) scale(0.97)',
          }}
        />

        {/* Individual Liftable Process Card */}
        <div
          ref={cardRef}
          className="process-step-card group relative rounded-[20px] border border-transparent bg-transparent px-4 sm:px-6 -mx-4 sm:-mx-6 py-6 sm:py-8 hover:border-[#8EC5FC]/34 hover:bg-gradient-to-b hover:from-[#0C1426]/86 hover:to-[#060A13]/92 hover:shadow-[inset_0_1px_0_rgba(218,238,255,0.18)] transition-[border-color,background-color,box-shadow] duration-300"
        >
          {/* Clipped GPU-Composited Cursor/Touch-Following Glacier Blue Surface Lighting */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[20px] overflow-hidden [contain:paint]"
            style={{ transform: 'translateZ(1px)' }}
          >
            <div
              ref={glareRef}
              className="gpu-glare-glacier absolute left-1/2 top-1/2 h-[260px] w-[260px] -ml-[130px] -mt-[130px] sm:h-[420px] sm:w-[420px] sm:-ml-[210px] sm:-mt-[210px] opacity-0"
            />
          </div>

          <div
            className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
            style={{ transform: 'translateZ(12px)' }}
          >
            <div className="md:col-span-2">
              <span className="font-display font-mono tabular-nums text-4xl sm:text-6xl font-bold tracking-tighter text-[#CBE6FF] group-hover:text-white transition-colors duration-300">
                {step.number}
              </span>
            </div>

            <div className="md:col-span-4">
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {step.title}
              </h3>
            </div>

            <div className="md:col-span-6">
              <p className="text-sm sm:text-lg glacier-copy leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
