import { useEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ArrowUpRight, Check } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { getDevicePerformanceProfile } from '../utils/devicePerformance';

interface MacBookBuilderSceneProps {
  /**
   * Local scroll progress (0.0 -> 1.0) covering:
   * - 0.00 -> 0.56: MacBook entry, Build My Website click, structuring, building, launch click
   * - 0.56 -> 0.67: "YOUR WEBSITE IS LIVE!" celebration hold with launched preview inside MacBook
   * - 0.67 -> 0.95: Smooth GPU-composited camera zoom directly into the MacBook display
   *                 while bezel & chassis dissolve cleanly into the real full-screen homepage
   */
  progress: MotionValue<number>;
}

const BUILD_MILESTONES = [
  { label: 'Premium Custom Design', end: 0.34 },
  { label: 'Responsive Development', end: 0.39 },
  { label: 'Speed & Performance', end: 0.44 },
  { label: 'Launch Readiness', end: 0.49 },
];

const ARCHITECTURE_PILLARS = [
  {
    code: '01 — PREMIUM CUSTOM DESIGN',
    description: 'Unique visual experiences designed around your brand.',
  },
  {
    code: '02 — RESPONSIVE DEVELOPMENT',
    description: 'Beautifully designed for mobile, tablet, and desktop.',
  },
  {
    code: '03 — SPEED & PERFORMANCE',
    description: 'Fast-loading websites built for a smooth experience.',
  },
];

interface ZoomMetrics {
  targetScale: number;
  shiftY: number;
  screenOriginY: string;
}

export function MacBookBuilderScene({ progress }: MacBookBuilderSceneProps) {
  const laptopShellRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  const [zoomMetrics, setZoomMetrics] = useState<ZoomMetrics>({
    targetScale: 2.15,
    shiftY: -8,
    screenOriginY: '46%',
  });

  // Compute responsive camera zoom geometry once on mount and debounced resize.
  // Caps mobile zoom sensibly so smartphone GPUs stay locked at 60fps with zero texture blowup.
  useEffect(() => {
    let timer = 0;
    let lastWidth = 0;
    let lastHeight = 0;

    const computeMetrics = (force = false) => {
      const shell = laptopShellRef.current;
      const screen = screenRef.current;
      if (!shell || !screen) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (!force && lastWidth === vw && Math.abs(vh - lastHeight) < 120) {
        return;
      }
      lastWidth = vw;
      lastHeight = vh;

      const sw = Math.max(1, screen.offsetWidth);
      const sh = Math.max(1, screen.offsetHeight);
      const shellH = Math.max(1, shell.offsetHeight);

      let offsetTop = 0;
      let node: HTMLElement | null = screen;
      while (node && node !== shell) {
        offsetTop += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      const screenCenterInShell = offsetTop + sh / 2;
      const originYPercent = Math.min(58, Math.max(34, (screenCenterInShell / shellH) * 100));

      const isPortrait = vh > vw;
      const scaleW = vw / sw;
      const scaleH = vh / sh;
      const perf = getDevicePerformanceProfile();

      // Cap zoom scale conservatively on older/low-power phones so GPU tile memory stays light
      const portraitCap = perf.tier === 'low' ? 2.15 : 2.45;
      const desiredScale = isPortrait
        ? Math.min(portraitCap, Math.max(1.85, scaleW * 1.42))
        : Math.min(2.6, Math.max(1.9, Math.max(scaleW, scaleH) * 1.12));

      const shiftY = isPortrait ? -14 : -10;

      setZoomMetrics((prev) => {
        const nextScale = Number(desiredScale.toFixed(2));
        const nextOrigin = `${originYPercent.toFixed(1)}%`;
        if (
          prev.targetScale === nextScale &&
          prev.shiftY === shiftY &&
          prev.screenOriginY === nextOrigin
        ) {
          return prev;
        }
        return {
          targetScale: nextScale,
          shiftY,
          screenOriginY: nextOrigin,
        };
      });
    };

    const handleResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => computeMetrics(false), 180);
    };

    computeMetrics(true);
    const rafId = requestAnimationFrame(() => computeMetrics(true));
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // --- SMOOTH EASED CAMERA ZOOM DIRECTLY INTO THE MACBOOK DISPLAY ---
  const midScale1 = 1 + (zoomMetrics.targetScale - 1) * 0.16;
  const midScale2 = 1 + (zoomMetrics.targetScale - 1) * 0.52;

  const laptopScale = useTransform(
    progress,
    [0, 0.08, 0.56, 0.67, 0.74, 0.83, 0.94],
    [0.92, 1, 1, 1.02, midScale1, midScale2, zoomMetrics.targetScale]
  );
  const laptopY = useTransform(
    progress,
    [0, 0.08, 0.67, 0.93],
    [22, 0, 0, zoomMetrics.shiftY]
  );
  const laptopRotateX = useTransform(progress, [0, 0.09], [6, 0]);

  // Progressive fade-out of MacBook bezel, keyboard base, and window chrome before peak zoom
  const chassisOpacity = useTransform(progress, [0.68, 0.80], [1, 0]);
  const windowBarOpacity = useTransform(progress, [0.66, 0.77], [1, 0]);

  // Seamless cross-dissolve directly into the single real Homepage (overlaps cleanly with LandingPage)
  const sceneOpacity = useTransform(progress, [0.84, 0.96], [1, 0]);

  // Zero-blur radial Glacier Blue ambient glow behind MacBook
  const ambientGlowOpacity = useTransform(
    progress,
    [0, 0.08, 0.54, 0.62, 0.72, 0.82],
    [0.18, 0.34, 0.38, 0.72, 0.44, 0]
  );
  const ambientGlowScale = useTransform(progress, [0.54, 0.65, 0.82], [0.94, 1.18, 1.32]);
  const launchRingOpacity = useTransform(progress, [0.55, 0.60, 0.70], [0, 0.52, 0]);
  const launchRingScale = useTransform(progress, [0.55, 0.70], [0.66, 1.48]);

  // Top Keynote Captions
  const captionBuildOpacity = useTransform(progress, [0, 0.05, 0.53, 0.57], [0, 1, 1, 0]);
  const captionLaunchOpacity = useTransform(progress, [0.56, 0.61, 0.67, 0.74], [0, 1, 1, 0]);
  const captionLaunchY = useTransform(progress, [0.56, 0.61, 0.67, 0.74], [12, 0, 0, -20]);

  // --- INTERNAL MACBOOK BUILD SUB-STAGES (0.00 -> 0.95) ---
  const startOpacity = useTransform(progress, [0, 0.03, 0.14, 0.17], [1, 1, 1, 0]);
  const structureOpacity = useTransform(progress, [0.16, 0.19, 0.28, 0.31], [0, 1, 1, 0]);
  const buildOpacity = useTransform(progress, [0.30, 0.33, 0.47, 0.50], [0, 1, 1, 0]);
  const readyOpacity = useTransform(progress, [0.49, 0.51, 0.56, 0.59], [0, 1, 1, 0]);
  const liveScreenOpacity = useTransform(progress, [0.57, 0.61, 0.84, 0.95], [0, 1, 1, 0]);

  // Build progress bar
  const buildBarScaleX = useTransform(progress, [0.31, 0.48], [0.02, 1]);

  // Preview wireframe assembly inside "Getting Your Website Ready..."
  const previewNavOpacity = useTransform(progress, [0.49, 0.52], [0, 1]);
  const previewHeroOpacity = useTransform(progress, [0.50, 0.53], [0, 1]);
  const previewCardsOpacity = useTransform(progress, [0.51, 0.54], [0, 1]);

  // Bottom bar inside ready screen switches to LAUNCH WEBSITE
  const gettingReadyTextOpacity = useTransform(progress, [0.49, 0.52, 0.535], [1, 1, 0]);
  const launchBtnOpacity = useTransform(progress, [0.52, 0.54, 0.58], [0, 1, 1]);
  const launchBtnScale = useTransform(progress, [0.52, 0.545, 0.56, 0.575], [0.92, 1, 0.94, 1]);

  // "Build My Website" button press feel
  const buildBtnScale = useTransform(progress, [0.11, 0.13, 0.15], [1, 0.94, 1]);

  // Simulated macOS cursor strictly inside the MacBook viewport
  const cursorLeft = useTransform(
    progress,
    [0.01, 0.11, 0.16, 0.24, 0.30, 0.51, 0.555, 0.59],
    ['84%', '51%', '51%', '51%', '84%', '82%', '51%', '86%']
  );
  const cursorTop = useTransform(
    progress,
    [0.01, 0.11, 0.16, 0.24, 0.30, 0.51, 0.555, 0.59],
    ['80%', '66%', '66%', '56%', '84%', '76%', '85%', '88%']
  );
  const cursorOpacity = useTransform(
    progress,
    [0.01, 0.04, 0.27, 0.31, 0.51, 0.53, 0.57, 0.595],
    [0, 1, 1, 0, 0, 1, 1, 0]
  );
  const cursorScale = useTransform(
    progress,
    [0.11, 0.13, 0.15, 0.545, 0.56, 0.575],
    [1, 0.82, 1, 1, 0.82, 1]
  );

  // Glacier Blue click ripples
  const rippleBuildScale = useTransform(progress, [0.12, 0.155], [0.4, 2.6]);
  const rippleBuildOpacity = useTransform(progress, [0.12, 0.132, 0.158], [0, 0.9, 0]);
  const rippleLaunchScale = useTransform(progress, [0.55, 0.585], [0.4, 2.6]);
  const rippleLaunchOpacity = useTransform(progress, [0.55, 0.562, 0.588], [0, 0.9, 0]);

  return (
    <motion.div
      style={{ opacity: sceneOpacity }}
      className="relative flex h-full w-full flex-col items-center justify-center px-3 sm:px-6 transform-gpu"
    >
      {/* Pure CSS Radial-Gradient Glacier Blue Illumination (Zero CSS Blur Overhead) */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: ambientGlowOpacity, scale: ambientGlowScale }}
        className="pointer-events-none absolute inset-0 flex items-center justify-center transform-gpu"
      >
        <div
          className="h-[520px] w-[520px] sm:h-[780px] sm:w-[920px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(142,197,252,0.22) 0%, rgba(104,178,248,0.09) 38%, rgba(104,178,248,0.02) 60%, rgba(0,0,0,0) 76%)',
          }}
        />
      </motion.div>

      {/* Expanding Glacier Blue Launch Ring */}
      <motion.div
        aria-hidden="true"
        style={{ opacity: launchRingOpacity, scale: launchRingScale }}
        className="pointer-events-none absolute w-[320px] h-[320px] sm:w-[620px] sm:h-[620px] rounded-full border border-[#8EC5FC]/45 transform-gpu"
      />

      {/* Top Keynote Caption / Launch Moment Header */}
      <div className="relative z-20 h-[56px] sm:h-[76px] mb-3 sm:mb-4 w-full max-w-[780px] flex items-end justify-center text-center">
        <motion.div
          style={{ opacity: captionBuildOpacity }}
          className="absolute inset-x-0 bottom-0 flex flex-col items-center space-y-1"
        >
          <h3 className="font-display text-base sm:text-2xl font-semibold tracking-tight text-white">
            From concept to live launch.
          </h3>
        </motion.div>

        <motion.div
          style={{ opacity: captionLaunchOpacity, y: captionLaunchY }}
          className="absolute inset-x-0 bottom-0 flex flex-col items-center space-y-1"
        >
          <h2 className="font-display text-2xl sm:text-4xl md:text-[42px] font-bold tracking-tight text-white leading-none [text-shadow:0_0_24px_rgba(142,197,252,0.34)]">
            YOUR WEBSITE IS LIVE!
          </h2>
          <p className="text-xs sm:text-sm glacier-copy font-medium tracking-wide">
            Successfully Designed. Successfully Launched.
          </p>
        </motion.div>
      </div>

      {/* Realistic Space-Black MacBook Pro — Zooms Smoothly Into Measured Screen Center */}
      <motion.div
        ref={laptopShellRef}
        style={{
          scale: laptopScale,
          y: laptopY,
          rotateX: laptopRotateX,
          transformOrigin: `50% ${zoomMetrics.screenOriginY}`,
          perspective: 1400,
        }}
        className="relative z-10 w-full max-w-[780px] transform-gpu will-change-transform"
      >
        {/* Display Lid Container */}
        <div className="relative mx-auto w-[96%] sm:w-[94%]">
          {/* Outer Aluminum Lid Bezel & Notch (fades cleanly away before peak zoom) */}
          <motion.div
            aria-hidden="true"
            style={{ opacity: chassisOpacity }}
            className="pointer-events-none absolute -inset-[7px] sm:-inset-[12px] -bottom-[10px] sm:-bottom-[15px] rounded-t-[18px] sm:rounded-t-[24px] bg-gradient-to-b from-[#333842] via-[#16181e] to-[#0a0b0e] p-[1.5px] shadow-[0_28px_72px_rgba(0,0,0,0.88),0_0_36px_rgba(142,197,252,0.08)]"
          >
            <div className="h-full w-full rounded-t-[17px] sm:rounded-t-[23px] bg-[#050507] relative">
              {/* Camera Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[10px] sm:h-[15px] w-[58px] sm:w-[94px] rounded-b-[8px] bg-[#050507] flex items-center justify-center">
                <div className="h-[4px] w-[4px] rounded-full bg-[#1a202c] ring-1 ring-[#8EC5FC]/25" />
              </div>
            </div>
          </motion.div>

          {/* Inner 16:10 Retina Display */}
          <div
            ref={screenRef}
            className="relative z-10 w-full aspect-[16/10] overflow-hidden rounded-[10px] sm:rounded-[12px] bg-[#050609] border border-[#8EC5FC]/18 select-none"
          >
            {/* Subtle Glass Reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-40 bg-gradient-to-tr from-transparent via-white/[0.015] to-[#CBE6FF]/[0.04]"
            />

            {/* Simulated macOS Cursor Strictly Inside Screen */}
            <motion.div
              style={{
                left: cursorLeft,
                top: cursorTop,
                opacity: cursorOpacity,
                scale: cursorScale,
              }}
              className="pointer-events-none absolute z-50"
            >
              <motion.span
                style={{ scale: rippleBuildScale, opacity: rippleBuildOpacity }}
                className="absolute -left-3 -top-3 h-7 w-7 rounded-full border border-[#8EC5FC] bg-[#8EC5FC]/20"
              />
              <motion.span
                style={{ scale: rippleLaunchScale, opacity: rippleLaunchOpacity }}
                className="absolute -left-3 -top-3 h-7 w-7 rounded-full border border-[#8EC5FC] bg-[#8EC5FC]/20"
              />
              <svg
                width="20"
                height="24"
                viewBox="0 0 22 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2.2 1.8L19.4 13.6L11.6 15.1L8.1 22.8L2.2 1.8Z"
                  fill="#FFFFFF"
                  stroke="#000000"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>

            {/* Authentic macOS Top Window Bar (Red/Yellow/Green + Plain Centered CreateWebStack Text) */}
            <motion.div
              style={{ opacity: windowBarOpacity }}
              className="relative z-20 flex items-center justify-between px-3 sm:px-4 h-7 sm:h-8 bg-[#0A0B0F] border-b border-white/[0.08]"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#FF5F56] border border-[#E0443E]/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]"
                />
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]"
                />
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-[#27C93F] border border-[#1AAB29]/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)]"
                />
              </div>

              <span className="font-display text-[10px] sm:text-xs font-semibold tracking-tight text-zinc-200">
                CreateWebStack
              </span>

              <div className="w-10 sm:w-12" aria-hidden="true" />
            </motion.div>

            {/* Screen Content Layers */}
            <div className="relative h-[calc(100%-28px)] sm:h-[calc(100%-32px)] w-full overflow-hidden">
              {/* SUB-STAGE 1: Start Screen with Official Logo + CreateWebStack + Pill Build Button */}
              <motion.div
                style={{ opacity: startOpacity }}
                className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center"
              >
                <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                  <BrandLogo size="sm" className="sm:h-12 sm:w-12" />
                  <span className="font-display text-lg sm:text-3xl font-bold tracking-tight text-white">
                    CreateWebStack
                  </span>
                </div>
                <p className="text-[11px] sm:text-base glacier-copy max-w-md mb-4 sm:mb-6">
                  We build websites that matter.
                </p>

                <motion.div
                  style={{ scale: buildBtnScale }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#8EC5FC] px-5 sm:px-6 py-2 sm:py-2.5 text-[10px] sm:text-xs font-bold tracking-wider text-[#04080F] uppercase shadow-[0_0_24px_rgba(142,197,252,0.38)]"
                >
                  <span>Build My Website</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </motion.div>
              </motion.div>

              {/* SUB-STAGE 2: Structuring Your Website */}
              <motion.div
                style={{ opacity: structureOpacity }}
                className="absolute inset-0 flex flex-col justify-center px-3.5 sm:px-8 py-3 sm:py-4"
              >
                <div className="text-center mb-2.5 sm:mb-5">
                  <p className="text-xs sm:text-sm font-semibold text-white">
                    Structuring Your Website...
                  </p>
                  <p className="text-[10px] sm:text-xs glacier-copy mt-0.5">
                    Aligning goals, responsive layout, and brand direction
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
                  {ARCHITECTURE_PILLARS.map((pillar, idx) => (
                    <div
                      key={pillar.code}
                      className={`rounded-[11px] sm:rounded-[16px] border p-1.5 sm:p-4 text-left flex flex-col justify-between ${
                        idx === 0
                          ? 'border-[#8EC5FC]/65 bg-[#8EC5FC]/[0.07] shadow-[0_0_20px_rgba(142,197,252,0.14)]'
                          : 'border-[#8EC5FC]/24 bg-white/[0.02]'
                      }`}
                    >
                      <p className="font-mono text-[6.5px] sm:text-[10px] font-semibold tracking-wider text-white leading-snug">
                        {pillar.code}
                      </p>
                      <p className="mt-1 sm:mt-2.5 text-[7.5px] sm:text-xs glacier-copy leading-snug sm:leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* SUB-STAGE 3: Clean Uncluttered Building Progress */}
              <motion.div
                style={{ opacity: buildOpacity }}
                className="absolute inset-0 flex flex-col justify-center px-5 sm:px-12 py-4 sm:py-5"
              >
                <div className="mb-2.5 sm:mb-3 text-left">
                  <p className="text-xs sm:text-base font-semibold text-white">
                    Building Your Website...
                  </p>
                  <p className="text-[10px] sm:text-xs glacier-copy mt-0.5">
                    Custom design · Responsive layout · High performance
                  </p>
                </div>

                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-4 sm:mb-6">
                  <motion.div
                    style={{ scaleX: buildBarScaleX, transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-[#8EC5FC] via-[#CBE6FF] to-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 sm:gap-3">
                  {BUILD_MILESTONES.map((m) => (
                    <MilestoneRow
                      key={m.label}
                      progress={progress}
                      label={m.label}
                      threshold={m.end}
                    />
                  ))}
                </div>
              </motion.div>

              {/* SUB-STAGE 4: Getting Ready + LAUNCH WEBSITE Pill Button */}
              <motion.div
                style={{ opacity: readyOpacity }}
                className="absolute inset-0 flex flex-col bg-[#050609]"
              >
                <div className="flex-1 p-3.5 sm:p-6 flex flex-col justify-between overflow-hidden">
                  <motion.div
                    style={{ opacity: previewNavOpacity }}
                    className="flex items-center justify-between border-b border-white/10 pb-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <BrandLogo size="xs" />
                      <span className="font-display text-[10px] sm:text-xs font-bold tracking-tight text-white">
                        CreateWebStack
                      </span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 text-[8px] sm:text-[10px] text-zinc-400">
                      <span>Home</span>
                      <span>Services</span>
                      <span>Our Process</span>
                      <span>Our Work</span>
                    </div>
                  </motion.div>

                  <motion.div
                    style={{ opacity: previewHeroOpacity }}
                    className="my-auto py-1 text-left"
                  >
                    <p className="font-display text-lg sm:text-3xl font-bold tracking-tight text-white leading-none">
                      CreateWebStack
                    </p>
                    <p className="mt-1 text-[9px] sm:text-xs glacier-copy">
                      We build websites that matter.
                    </p>
                  </motion.div>

                  <motion.div
                    style={{ opacity: previewCardsOpacity }}
                    className="grid grid-cols-3 gap-1.5 sm:gap-3"
                  >
                    {['Business Websites', 'E-commerce Websites', 'Custom Website Design'].map((card) => (
                      <div
                        key={card}
                        className="rounded-[10px] sm:rounded-[12px] border border-[#8EC5FC]/25 bg-white/[0.02] p-1.5 sm:p-3 text-left"
                      >
                        <div className="h-0.5 w-5 rounded-full bg-[#8EC5FC]/70 mb-1.5" />
                        <p className="text-[7.5px] sm:text-[11px] font-medium glacier-copy truncate">
                          {card}
                        </p>
                      </div>
                    ))}
                  </motion.div>
                </div>

                {/* Bottom Launch Bar */}
                <div className="relative h-10 sm:h-12 border-t border-white/10 bg-[#0A0B0F] px-4 flex items-center justify-center">
                  <motion.div
                    style={{ opacity: gettingReadyTextOpacity }}
                    className="absolute inset-0 flex items-center justify-between px-4 sm:px-5"
                  >
                    <span className="text-[10px] sm:text-xs font-medium text-zinc-200">
                      Getting Your Website Ready...
                    </span>
                    <span className="font-mono text-[9px] sm:text-[10px] glacier-copy">
                      Final checks
                    </span>
                  </motion.div>

                  <motion.div
                    style={{ opacity: launchBtnOpacity, scale: launchBtnScale }}
                    className="relative overflow-hidden rounded-full bg-[#8EC5FC] px-5 sm:px-7 py-1.5 sm:py-2 text-[9px] sm:text-xs font-bold tracking-[0.14em] text-[#04080F] uppercase shadow-[0_0_24px_rgba(142,197,252,0.45)]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-subtle-sweep"
                    />
                    <span className="relative z-10">LAUNCH WEBSITE</span>
                  </motion.div>
                </div>
              </motion.div>

              {/* SUB-STAGE 5: LAUNCHED PREVIEW ALIGNED WITH REAL HOMEPAGE HERO */}
              <motion.div
                style={{ opacity: liveScreenOpacity }}
                className="absolute inset-0 flex flex-col justify-center bg-[#040508] px-5 sm:px-10 text-left"
              >
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <BrandLogo size="xs" className="sm:h-6 sm:w-6" />
                  <span className="font-display text-[10px] sm:text-xs font-semibold text-zinc-300">
                    CreateWebStack
                  </span>
                </div>

                <p className="font-display text-xl sm:text-[42px] font-extrabold tracking-[-0.04em] text-white leading-[0.94]">
                  CreateWebStack
                </p>
                <p className="mt-1.5 sm:mt-2.5 text-[10px] sm:text-base glacier-copy">
                  We build websites that matter.
                </p>

                <div className="mt-3.5 sm:mt-5 flex items-center gap-2 sm:gap-3">
                  <span className="rounded-full bg-[#8EC5FC] px-3 sm:px-4 py-1 sm:py-1.5 text-[8px] sm:text-[10px] font-bold tracking-wider text-[#04080F] uppercase">
                    START YOUR PROJECT
                  </span>
                  <span className="rounded-full border border-[#8EC5FC]/40 px-3 sm:px-4 py-1 sm:py-1.5 text-[8px] sm:text-[10px] font-semibold tracking-wider text-white uppercase">
                    EXPLORE OUR WORK
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* MacBook Pro Lower Aluminum Base (fades progressively with bezel during zoom) */}
        <motion.div style={{ opacity: chassisOpacity }} className="mt-[10px] sm:mt-[15px]">
          <div className="relative mx-auto w-full h-[10px] sm:h-[16px] rounded-b-[12px] sm:rounded-b-[16px] bg-gradient-to-b from-[#343842] via-[#1b1d23] to-[#0e0f13] shadow-[0_20px_42px_rgba(0,0,0,0.88)] border-t border-[#CBE6FF]/15">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[4px] sm:h-[6px] w-[66px] sm:w-[110px] rounded-b-md bg-[#09090b] border-x border-b border-white/10" />
          </div>
          <div
            aria-hidden="true"
            className="mx-auto mt-2 h-4 w-[82%] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0) 72%)',
            }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

function MilestoneRow({
  progress,
  label,
  threshold,
}: {
  progress: MotionValue<number>;
  label: string;
  threshold: number;
}) {
  const opacity = useTransform(progress, [threshold - 0.06, threshold], [0.45, 1]);
  const checkOpacity = useTransform(progress, [threshold - 0.015, threshold], [0, 1]);

  return (
    <motion.div
      style={{ opacity }}
      className="flex items-center justify-between rounded-[10px] sm:rounded-[12px] border border-[#8EC5FC]/24 bg-white/[0.025] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[9px] sm:text-xs"
    >
      <span className="truncate pr-1.5 glacier-copy font-medium">{label}</span>
      <motion.span style={{ opacity: checkOpacity }} className="shrink-0 text-[#8EC5FC]">
        <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      </motion.span>
    </motion.div>
  );
}
