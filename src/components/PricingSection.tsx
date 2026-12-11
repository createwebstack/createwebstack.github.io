import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { PRICING_PLANS, type PricingPlan } from '../data/siteData';
import { CINEMATIC_EASE } from './CinematicReveal';
import { PricingCipherHeading } from './PricingCipherHeading';

interface PricingSectionProps {
  onSelectPlan: (planId: PricingPlan['id']) => void;
}

interface PricingCard3DProps {
  plan: PricingPlan;
  index: number;
  onSelectPlan: (planId: PricingPlan['id']) => void;
}

interface MetallicEditionTheme {
  cardSurfaceClass: string;
  diagonalShineClass: string;
  orbitSpinnerClass: string;
  rimSpotClass: string;
  glareSpotClass: string;
  borderBaseClass: string;
  ambientGlowGradient: string;
  baseShadowOpacity: number;
  dividerClass: string;
  checkClass: string;
  cwsBackplateClass: string;
  cwsFaceClass: string;
  cwsChipClass: string;
  cwsLineClass: string;
  cwsTextClass: string;
  cwsIndexClass: string;
  cwsSheenGradient: string;
  cwsBottomRimClass: string;
  buttonClass: string;
  buttonSheenClass: string;
  buttonFocusClass: string;
}

const METALLIC_THEMES: Record<PricingPlan['id'], MetallicEditionTheme> = {
  starter: {
    cardSurfaceClass: 'pricing-card-bronze',
    diagonalShineClass: 'pricing-diagonal-shine-bronze',
    orbitSpinnerClass: 'pricing-orbit-spinner-bronze',
    rimSpotClass: 'gpu-rim-spot-bronze',
    glareSpotClass: 'gpu-glare-bronze',
    borderBaseClass: 'bg-[#B87D52]/28',
    ambientGlowGradient:
      'radial-gradient(ellipse 72% 66% at 50% 56%, rgba(202,142,96,0.22) 0%, rgba(36,22,12,0.52) 48%, transparent 76%)',
    baseShadowOpacity: 0.54,
    dividerClass: 'bg-gradient-to-r from-[#D9A782]/34 via-white/10 to-transparent',
    checkClass: 'border-[#D9A782]/42 bg-[#B87D52]/14 text-[#E8C1A0]',
    cwsBackplateClass: 'border-[#B87D52]/42 bg-[#23150C]',
    cwsFaceClass: 'cws-mini-card-bronze border-[#E2B592]/55',
    cwsChipClass:
      'border-[#E8C1A0]/60 bg-gradient-to-br from-[#F2D2B6]/50 to-[#B87D52]/24',
    cwsLineClass:
      'bg-gradient-to-r from-transparent via-[#D9A782]/65 to-[#F4D6BA]/88',
    cwsTextClass:
      'bg-gradient-to-b from-[#FFF6EC] via-[#ECC6A6] to-[#B87D52] bg-clip-text text-transparent',
    cwsIndexClass: 'text-[#E0B38E]/85',
    cwsSheenGradient:
      'linear-gradient(108deg, transparent 22%, rgba(250,224,198,0.38) 47%, rgba(196,138,94,0.18) 55%, transparent 76%)',
    cwsBottomRimClass:
      'bg-gradient-to-r from-transparent via-[#E5BA96]/65 to-transparent',
    buttonClass: 'pricing-btn-bronze',
    buttonSheenClass: 'btn-metallic-sheen-bronze',
    buttonFocusClass: 'focus-visible:ring-[#E2B592]',
  },
  business: {
    cardSurfaceClass: 'pricing-card-silver',
    diagonalShineClass: 'pricing-diagonal-shine-silver',
    orbitSpinnerClass: 'pricing-orbit-spinner-silver',
    rimSpotClass: 'gpu-rim-spot-silver',
    glareSpotClass: 'gpu-glare-silver',
    borderBaseClass: 'bg-[#CFD7E2]/36',
    ambientGlowGradient:
      'radial-gradient(ellipse 74% 66% at 50% 54%, rgba(214,222,232,0.24) 0%, rgba(28,32,40,0.56) 48%, transparent 76%)',
    baseShadowOpacity: 0.66,
    dividerClass: 'bg-gradient-to-r from-[#DCE2EA]/42 via-[#DCE2EA]/16 to-transparent',
    checkClass: 'border-[#DCE2EA]/52 bg-white/12 text-[#F2F5F9]',
    cwsBackplateClass: 'border-[#B6C0CC]/48 bg-[#15181E]',
    cwsFaceClass: 'cws-mini-card-silver border-[#E8EDF4]/70',
    cwsChipClass:
      'border-white/75 bg-gradient-to-br from-white/58 to-[#B8C0CC]/26',
    cwsLineClass:
      'bg-gradient-to-r from-transparent via-[#DCE2EA]/75 to-white/95',
    cwsTextClass:
      'bg-gradient-to-b from-white via-[#EEF1F5] to-[#A8B0BC] bg-clip-text text-transparent',
    cwsIndexClass: 'text-[#E0E5EC]/90',
    cwsSheenGradient:
      'linear-gradient(108deg, transparent 22%, rgba(255,255,255,0.46) 47%, rgba(212,218,228,0.2) 55%, transparent 76%)',
    cwsBottomRimClass:
      'bg-gradient-to-r from-transparent via-white/82 to-transparent',
    buttonClass: 'pricing-btn-silver',
    buttonSheenClass: 'btn-metallic-sheen-silver',
    buttonFocusClass: 'focus-visible:ring-[#E2E8F0]',
  },
  professional: {
    cardSurfaceClass: 'pricing-card-gold',
    diagonalShineClass: 'pricing-diagonal-shine-gold',
    orbitSpinnerClass: 'pricing-orbit-spinner-gold',
    rimSpotClass: 'gpu-rim-spot-gold',
    glareSpotClass: 'gpu-glare-gold',
    borderBaseClass: 'bg-[#D6AE56]/32',
    ambientGlowGradient:
      'radial-gradient(ellipse 72% 66% at 50% 56%, rgba(226,184,88,0.26) 0%, rgba(40,30,12,0.54) 48%, transparent 76%)',
    baseShadowOpacity: 0.6,
    dividerClass: 'bg-gradient-to-r from-[#E8C56E]/42 via-[#D6AE56]/16 to-transparent',
    checkClass: 'border-[#E8C56E]/52 bg-[#D6AE56]/16 text-[#F9E6AC]',
    cwsBackplateClass: 'border-[#C9A04A]/46 bg-[#221A0A]',
    cwsFaceClass: 'cws-mini-card-gold border-[#F4DA92]/62',
    cwsChipClass:
      'border-[#F7E2A6]/68 bg-gradient-to-br from-[#FFF1C4]/54 to-[#C89B3C]/26',
    cwsLineClass:
      'bg-gradient-to-r from-transparent via-[#E5C470]/72 to-[#FFF2C4]/92',
    cwsTextClass:
      'bg-gradient-to-b from-[#FFFBE8] via-[#F5DC94] to-[#C89B3C] bg-clip-text text-transparent',
    cwsIndexClass: 'text-[#ECD084]/88',
    cwsSheenGradient:
      'linear-gradient(108deg, transparent 22%, rgba(255,244,200,0.42) 47%, rgba(218,178,90,0.2) 55%, transparent 76%)',
    cwsBottomRimClass:
      'bg-gradient-to-r from-transparent via-[#F6DF9C]/75 to-transparent',
    buttonClass: 'pricing-btn-gold',
    buttonSheenClass: 'btn-metallic-sheen-gold',
    buttonFocusClass: 'focus-visible:ring-[#F4DA92]',
  },
};

const REVEAL_VIEWPORT = { once: true, amount: 0.12 } as const;

/**
 * High-Performance Interactive 3D Metallic Pricing Card
 * - Zero CPU gradient repaints: uses GPU-rotated conic spinner + GPU-translated spotlight disks
 *   behind a 1.5px-inset metallic surface (no @property animation, no mask-composite, no filter: blur).
 * - Caches bounding rect on pointerenter and skips pointer physics on touch devices.
 * - Preserves all 3 metallic editions (Bronze, Silver, Gold), floating dimensional CWS cards,
 *   silver/platinum MOST CHOSEN badge, brushed sterling-silver Business CTA, and modal integration.
 */
function PricingCard3D({ plan, index, onSelectPlan }: PricingCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const isFeatured = Boolean(plan.featured);
  const theme = METALLIC_THEMES[plan.id];

  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const badgeWrapRef = useRef<HTMLDivElement>(null);
  const badgeShadowRef = useRef<HTMLDivElement>(null);
  const badgeSheenRef = useRef<HTMLDivElement>(null);

  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const touchResetTimerRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);

  // Physics state kept in refs so pointer & touch tracking run smoothly with zero React re-renders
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

    const cx = s.currentX; // [-1, 1]
    const cy = s.currentY; // [-1, 1]
    const hv = s.currentHover; // [0, 1]

    const maxTiltX = isFeatured ? 8.0 : 7.2;
    const maxTiltY = isFeatured ? 9.2 : 8.4;
    const rotX = -cy * maxTiltX;
    const rotY = cx * maxTiltY;
    const liftY = -hv * (isFeatured ? 7 : 5.5);

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, 0px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    }

    // Pre-feathered ambient ground shadow shifting opposite to cursor tilt (zero filter: blur!)
    if (shadowRef.current) {
      const shX = -cx * 15;
      const shY = 16 - cy * 11 + hv * 7;
      const shScale = 0.96 + hv * 0.04;
      shadowRef.current.style.transform = `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0px) scale(${shScale.toFixed(3)})`;
      shadowRef.current.style.opacity = `${Math.min(1, theme.baseShadowOpacity + hv * 0.28).toFixed(3)}`;
    }

    const w = rectRef.current?.width ?? 380;
    const h = rectRef.current?.height ?? 560;
    const spotX = cx * (w * 0.48);
    const spotY = cy * (h * 0.48);

    // Pure GPU translate3d specular glare & cursor-following metallic border spotlight
    if (glareRef.current) {
      glareRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      glareRef.current.style.opacity = `${((isFeatured ? 0.2 : 0.14) + hv * (isFeatured ? 0.72 : 0.66)).toFixed(3)}`;
    }

    // Idle rotating metallic border dims subtly on hover as cursor-tracking light takes focus
    if (orbitRef.current) {
      const baseOrbitOpacity = isFeatured ? 0.92 : 0.84;
      orbitRef.current.style.opacity = `${(baseOrbitOpacity - hv * 0.54).toFixed(3)}`;
    }

    if (rimRef.current) {
      rimRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      rimRef.current.style.opacity = `${(hv * 0.98).toFixed(3)}`;
    }

    // Floating 3D CWS brand card — preserved independent amplified parallax & 3D rotation
    if (badgeWrapRef.current) {
      const bx = cx * 13;
      const by = cy * 9 - hv * 7.5;
      const bz = 38 + hv * 26;
      const bRotX = 7 - cy * 16;
      const bRotY = -11 + cx * 21;
      const bRotZ = -4 + cx * 4.5;
      badgeWrapRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, ${bz.toFixed(2)}px) rotateX(${bRotX.toFixed(2)}deg) rotateY(${bRotY.toFixed(2)}deg) rotateZ(${bRotZ.toFixed(2)}deg)`;
    }

    // Pre-feathered floating shadow cast by the CWS card onto the main pricing card
    if (badgeShadowRef.current) {
      const bsX = -4 - cx * 10;
      const bsY = 12 - cy * 7 + hv * 7;
      const bsScale = 0.96 + hv * 0.12;
      badgeShadowRef.current.style.transform = `translate3d(${bsX.toFixed(2)}px, ${bsY.toFixed(2)}px, 6px) scale(${bsScale.toFixed(3)})`;
      badgeShadowRef.current.style.opacity = `${(0.54 + hv * 0.24).toFixed(3)}`;
    }

    // Dynamic metallic light sweep across the CWS card surface
    if (badgeSheenRef.current) {
      const sheenShift = -22 + cx * 54 - cy * 18;
      badgeSheenRef.current.style.transform = `translate3d(${sheenShift.toFixed(2)}%, 0px, 0px) skewX(-18deg)`;
      badgeSheenRef.current.style.opacity = `${(0.34 + hv * 0.56).toFixed(3)}`;
    }

    if (!settled) {
      rafRef.current = requestAnimationFrame(applyFrame);
    } else {
      rafRef.current = 0;
    }
  }, [isFeatured, theme.baseShadowOpacity]);

  const scheduleFrame = useCallback(() => {
    if (reducedMotionRef.current) return;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(applyFrame);
    }
  }, [applyFrame]);

  const updateTargetFromPointer = useCallback(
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
      updateTargetFromPointer(e, 1);
    },
    [updateTargetFromPointer]
  );

  const handlePointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') {
        if (!rectRef.current) return;
        updateTargetFromPointer(e, 0.85);
        return;
      }
      updateTargetFromPointer(e, 1);
    },
    [updateTargetFromPointer]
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
      updateTargetFromPointer(e, 0.85);
    },
    [updateTargetFromPointer]
  );

  const handlePointerUp = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      if (touchResetTimerRef.current) window.clearTimeout(touchResetTimerRef.current);
      touchResetTimerRef.current = window.setTimeout(resetTilt, 200);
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

  const floatDelay = `${index * 0.75}s`;
  const buttonSweepDelay = `${index * 1.15}s`;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{
        duration: 0.64,
        delay: 0.14 + index * 0.12,
        ease: CINEMATIC_EASE,
      }}
      className={`relative flex flex-col ${
        isFeatured ? 'mt-3 lg:mt-0 lg:-translate-y-2.5' : ''
      }`}
    >
      {/* Interactive 3D Perspective Stage Container */}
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
        {/* Pre-Feathered Dimensional Ambient Glow Beneath the 3D Card (Zero filter: blur!) */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -bottom-6 top-4 rounded-[36px]"
          style={{
            background: theme.ambientGlowGradient,
            opacity: theme.baseShadowOpacity,
            transform: 'translate3d(0px, 16px, 0px) scale(0.96)',
          }}
        />

        {/* True 3D Transformable Card Slab */}
        <div
          ref={cardRef}
          className="pricing-3d-card relative flex flex-1 flex-col rounded-[26px] p-6 sm:p-8 pt-7 sm:pt-8"
        >
          {/* ============================================================== */}
          {/* 100% GPU-COMPOSITED 1.5px METALLIC BORDER SHELL & CLEAN SURFACE */}
          {/* Zero @property repaints, zero mask-composite, zero dot pattern */}
          {/* ============================================================== */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[26px] overflow-hidden ${theme.borderBaseClass}`}
            style={{ transform: 'translateZ(0px)' }}
          >
            {/* Slow Rotating Metallic Border Light (Bronze / Silver / Gold — Paused Off-Screen) */}
            <div
              ref={orbitRef}
              className={`pricing-orbit-spinner ${theme.orbitSpinnerClass}`}
              style={{ opacity: isFeatured ? 0.92 : 0.84 }}
            />

            {/* Cursor/Touch-Following Metallic Edge Spotlight (Right-Sized for Mobile & Desktop) */}
            <div
              ref={rimRef}
              className={`${theme.rimSpotClass} absolute left-1/2 top-1/2 h-[280px] w-[280px] -ml-[140px] -mt-[140px] sm:h-[440px] sm:w-[440px] sm:-ml-[220px] sm:-mt-[220px]`}
              style={{ opacity: 0 }}
            />

            {/* Clean Metallic Surface Inset 1.5px Inside Animated Border */}
            <div
              className={`absolute inset-[1.5px] rounded-[24.5px] overflow-hidden [contain:paint] ${theme.cardSurfaceClass}`}
            >
              {/* Full-Card Diagonal Metallic Shine (Lower-Left -> Upper-Right Reflection) */}
              <div
                className={`pricing-diagonal-shine ${theme.diagonalShineClass}`}
                style={{ animationDelay: `${index * 1.45}s` }}
              />

              {/* Cursor/Touch-Tracked Soft Specular Reflection Disk (Pure GPU translate3d) */}
              <div
                ref={glareRef}
                className={`${theme.glareSpotClass} absolute left-1/2 top-1/2 h-[320px] w-[320px] -ml-[160px] -mt-[160px] sm:h-[540px] sm:w-[540px] sm:-ml-[270px] sm:-mt-[270px]`}
                style={{ opacity: isFeatured ? 0.2 : 0.14 }}
              />
            </div>
          </div>

          {/* ============================================================== */}
          {/* SILVER / PLATINUM "MOST CHOSEN" BADGE (Zero Glacier Blue)      */}
          {/* ============================================================== */}
          {plan.badge && (
            <div
              className="absolute -top-3.5 left-1/2 z-20"
              style={{ transform: 'translateX(-50%) translateZ(30px)' }}
            >
              <span className="most-chosen-silver-badge relative isolate overflow-hidden inline-flex items-center rounded-full px-4 py-1 font-mono text-[10px] sm:text-[11px] font-bold tracking-[0.16em] uppercase whitespace-nowrap">
                <span aria-hidden="true" className="most-chosen-badge-sheen" />
                <span className="relative z-10">{plan.badge}</span>
              </span>
            </div>
          )}

          {/* ============================================================== */}
          {/* FLOATING 3D METALLIC "CWS" BRAND CARD (Bronze / Silver / Gold) */}
          {/* ============================================================== */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-4 sm:top-5 sm:right-5 z-20 [transform-style:preserve-3d]"
          >
            {/* Pre-Feathered Soft Shadow Cast onto the Pricing Card Surface (Zero filter: blur!) */}
            <div
              ref={badgeShadowRef}
              className="absolute -inset-2.5 rounded-[16px]"
              style={{
                background:
                  'radial-gradient(ellipse 68% 68% at 50% 50%, rgba(0,0,0,0.74) 0%, rgba(0,0,0,0.34) 48%, transparent 74%)',
                transform: 'translate3d(-4px, 12px, 6px) scale(0.96)',
                opacity: 0.54,
              }}
            />

            {/* Independent Parallax & 3D Rotation Layer */}
            <div
              ref={badgeWrapRef}
              className="relative [transform-style:preserve-3d]"
              style={{
                transform:
                  'translate3d(0px, 0px, 38px) rotateX(7deg) rotateY(-11deg) rotateZ(-4deg)',
              }}
            >
              {/* Subtle Idle Float Wrapper */}
              <div
                className="animate-cws-float relative w-[84px] h-[52px] sm:w-[94px] sm:h-[58px] [transform-style:preserve-3d]"
                style={{ animationDelay: floatDelay }}
              >
                {/* Extruded Back Metallic Thickness Plate */}
                <div
                  className={`absolute inset-0 rounded-[12px] border ${theme.cwsBackplateClass}`}
                  style={{ transform: 'translateZ(-3.5px)' }}
                />

                {/* Physical Front Metallic Card Face */}
                <div
                  className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[12px] border px-2.5 py-2 ${theme.cwsFaceClass}`}
                >
                  {/* Dynamic Metallic Specular Sweep Tracking Cursor */}
                  <div
                    ref={badgeSheenRef}
                    className="pointer-events-none absolute -inset-y-4 -left-1/2 w-[110%]"
                    style={{
                      background: theme.cwsSheenGradient,
                      transform: 'translate3d(-22%, 0px, 0px) skewX(-18deg)',
                      opacity: 0.34,
                    }}
                  />

                  {/* Top Mini Architectural Detail: Subtle Metallic Chip + Accent Hairline */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className={`h-[6px] w-[11px] rounded-[2px] border ${theme.cwsChipClass}`} />
                    <span className={`h-[1px] w-4 ${theme.cwsLineClass}`} />
                  </div>

                  {/* Prominent Embossed "CWS" Lettering */}
                  <div className="relative z-10 flex items-end justify-between">
                    <span
                      className={`font-display text-[17px] sm:text-[19px] font-extrabold leading-none tracking-[0.12em] drop-shadow-[0_1px_4px_rgba(0,0,0,0.68)] ${theme.cwsTextClass}`}
                    >
                      CWS
                    </span>
                    <span className={`font-mono text-[7px] tracking-[0.14em] ${theme.cwsIndexClass}`}>
                      {index === 0 ? '01' : index === 1 ? '02' : '03'}
                    </span>
                  </div>

                  {/* Subtle Bottom Edge Metallic Rim Highlight */}
                  <div
                    className={`pointer-events-none absolute inset-x-2 bottom-0 h-px ${theme.cwsBottomRimClass}`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* LAYERED 3D CARD CONTENT (Preserved Verbatim, Elevated in Z)    */}
          {/* ============================================================== */}
          <div
            className="relative z-10 flex flex-1 flex-col"
            style={{ transform: 'translateZ(18px)' }}
          >
            {/* Plan Heading (Glacier Blue) — Clear Right Margin Beside Floating CWS Card */}
            <h3 className="pr-24 sm:pr-28 font-mono text-xs sm:text-[13px] font-bold tracking-[0.18em] uppercase text-[#8EC5FC]">
              {plan.heading}
            </h3>

            {/* Price (White) + Small "One time" Label Beside Price */}
            <div className="mt-7 sm:mt-8 min-h-[44px] sm:min-h-[48px] flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span
                className={`font-display font-extrabold tracking-[-0.03em] text-white leading-none ${
                  plan.id === 'professional'
                    ? 'text-[26px] sm:text-[30px] xl:text-[32px]'
                    : 'text-3xl sm:text-4xl'
                }`}
              >
                {plan.price}
              </span>
              <span className="text-xs sm:text-[13px] font-medium text-zinc-400 whitespace-nowrap">
                {plan.billingLabel}
              </span>
            </div>

            {/* Plan Description */}
            <p className="mt-4 min-h-[44px] text-sm sm:text-[15px] glacier-copy leading-relaxed">
              {plan.description}
            </p>

            {/* Subtle Divider */}
            <div
              aria-hidden="true"
              className={`my-6 h-px w-full ${theme.dividerClass}`}
            />

            {/* Feature List */}
            <ul className="flex-1 space-y-3.5">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm sm:text-[15px] text-zinc-200 leading-snug"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${theme.checkClass}`}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.6} />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            {/* CTA Button with Matching Metallic Finish & Left-to-Right Directional Light Sweep */}
            <div className="mt-9 pt-2">
              <button
                type="button"
                onClick={() => onSelectPlan(plan.id)}
                className={`group/cta relative isolate overflow-hidden [transform:translateZ(0)] w-full inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-xs sm:text-[13px] font-bold tracking-[0.12em] uppercase transition-[border-color,background,box-shadow,transform] duration-200 active:scale-[0.98] hover:-translate-y-0.5 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 ${theme.buttonFocusClass} ${theme.buttonClass}`}
              >
                {/* Continuous Left-to-Right Metallic Reflection Sweep */}
                <span
                  aria-hidden="true"
                  className={`btn-metallic-sheen ${theme.buttonSheenClass} opacity-80 group-hover/cta:opacity-100 transition-opacity duration-300`}
                  style={{ animationDelay: buttonSweepDelay }}
                />

                {/* Subtle Polished Hover Highlight Layer */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/15 via-transparent to-transparent opacity-0 group-hover/cta:opacity-100 transition-opacity duration-300"
                />

                <span className="relative z-10">{plan.buttonLabel}</span>
                <ArrowRight className="relative z-10 h-4 w-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * CreateWebStack Pricing Section
 * - Three metallic editions with zero-repaint GPU-composited 3D depth physics:
 *   STARTER (Bronze), BUSINESS / MOST CHOSEN (Silver), PROFESSIONAL (Premium Gold).
 * - Viewport-aware IntersectionObserver automatically pauses all ambient CSS animations
 *   when the section is outside the viewport so page scrolling remains 60fps everywhere.
 * - Clicking any plan CTA opens the Build Your Website enquiry form with that plan selected.
 */
export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '100px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="pricing"
      ref={sectionRef}
      data-in-view={inView ? 'true' : 'false'}
      className="relative bg-[#050810]/70 pt-14 sm:pt-20 pb-14 sm:pb-20 scroll-mt-20 sm:scroll-mt-24 [contain:layout_style]"
    >
      <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
        {/* Section Heading — One-Time ~2s Numeric & Symbol Transformation into "Pricing" */}
        <div className="max-w-3xl mb-10 sm:mb-14">
          <PricingCipherHeading />
        </div>

        {/* Three 3D Interactive Metallic Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-7 lg:gap-6 items-stretch pt-2">
          {PRICING_PLANS.map((plan, index) => (
            <PricingCard3D
              key={plan.id}
              plan={plan}
              index={index}
              onSelectPlan={onSelectPlan}
            />
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8EC5FC]/25 to-transparent"
      />
    </section>
  );
}
