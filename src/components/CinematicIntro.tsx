import { memo, type RefObject } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { MacBookBuilderScene } from './MacBookBuilderScene';

interface CinematicIntroProps {
  containerRef: RefObject<HTMLElement | null>;
  smoothProgress: MotionValue<number>;
  onStartProject: () => void;
  introSettled?: boolean;
}

/**
 * Scroll-controlled five-act cinematic opening for CreateWebStack.
 * Outer section is strictly `pointer-events-none` so it NEVER intercepts clicks
 * over the real `#home` hero section once the visitor enters the homepage.
 */
export const CinematicIntro = memo(function CinematicIntro({
  containerRef,
  smoothProgress,
  onStartProject,
  introSettled = false,
}: CinematicIntroProps) {
  const skipToHomepage = () => {
    const homeEl = document.getElementById('home');
    if (homeEl) {
      homeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const targetY = el.offsetTop + el.offsetHeight - window.innerHeight + 8;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // --- ACT 1: Brand Opening (0.00 -> 0.16) ---
  const act1Opacity = useTransform(smoothProgress, [0, 0.11, 0.16], [1, 1, 0]);
  const act1Scale = useTransform(smoothProgress, [0, 0.06, 0.16], [1.06, 1, 0.95]);
  const act1Y = useTransform(smoothProgress, [0, 0.11, 0.16], [0, 0, -20]);
  const taglineOpacity = useTransform(smoothProgress, [0.012, 0.05, 0.11, 0.155], [0, 1, 1, 0]);
  const taglineY = useTransform(smoothProgress, [0.012, 0.05], [14, 0]);
  const scrollCueOpacity = useTransform(smoothProgress, [0, 0.04], [1, 0]);

  // --- ACT 2: Natural Official Logo Reveal (0.15 -> 0.28) ---
  const act2Opacity = useTransform(smoothProgress, [0.15, 0.19, 0.24, 0.28], [0, 1, 1, 0]);
  const act2Scale = useTransform(smoothProgress, [0.15, 0.20, 0.28], [0.9, 1, 1.035]);
  const act2Y = useTransform(smoothProgress, [0.15, 0.20, 0.28], [18, 0, -12]);

  // --- ACT 3: Vision & Three Squircle Navigation Cards (0.27 -> 0.41) ---
  const act3Opacity = useTransform(smoothProgress, [0.27, 0.31, 0.37, 0.41], [0, 1, 1, 0]);
  const act3Y = useTransform(smoothProgress, [0.27, 0.31, 0.41], [22, 0, -18]);
  const act3PointerEvents = useTransform(smoothProgress, (v) =>
    v >= 0.29 && v <= 0.39 ? 'auto' : 'none'
  );
  const card1Y = useTransform(smoothProgress, [0.285, 0.33], [20, 0]);
  const card2Y = useTransform(smoothProgress, [0.30, 0.345], [24, 0]);
  const card3Y = useTransform(smoothProgress, [0.315, 0.36], [28, 0]);

  // --- ACT 4 & 5: MacBook Build + Launch + Smooth Camera Entry (0.40 -> 0.945) ---
  const act45Opacity = useTransform(smoothProgress, [0.395, 0.44, 0.915, 0.95], [0, 1, 1, 0]);
  const macLocalProgress = useTransform(smoothProgress, [0.40, 0.945], [0, 1]);

  // Top intro header fades smoothly out as camera begins entering the MacBook screen
  const topBarOpacity = useTransform(smoothProgress, [0, 0.74, 0.81], [1, 1, 0]);
  const topBarPointerEvents = useTransform(smoothProgress, (v) => (v < 0.79 ? 'auto' : 'none'));

  // Entire sticky intro stage becomes fully transparent once inside real Homepage
  const stageOpacity = useTransform(smoothProgress, [0.91, 0.955], [1, 0]);

  return (
    <section
      ref={containerRef}
      aria-label="CreateWebStack cinematic opening experience"
      className="pointer-events-none relative z-30 intro-scroll-track bg-transparent text-white"
    >
      <motion.div
        style={{
          opacity: stageOpacity,
          visibility: introSettled ? 'hidden' : 'visible',
        }}
        className="pointer-events-none sticky top-0 intro-sticky-viewport w-full overflow-hidden"
      >
        {/* Top Bar inside Opening Stage with Pill Skip Intro Button */}
        <motion.div
          style={{ opacity: topBarOpacity, pointerEvents: topBarPointerEvents }}
          className="absolute top-0 inset-x-0 z-40 flex items-center justify-between px-5 sm:px-10 pt-[calc(1.25rem+env(safe-area-inset-top))] sm:pt-6"
        >
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <span className="font-display text-xs sm:text-sm font-semibold tracking-tight text-white">
              CreateWebStack
            </span>
          </div>

          <button
            type="button"
            onClick={skipToHomepage}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#8EC5FC]/32 bg-black/65 backdrop-blur-md px-4 py-2 text-xs font-medium text-zinc-200 hover:border-[#8EC5FC] hover:bg-[#8EC5FC] hover:text-[#04080F] hover:shadow-[0_0_22px_rgba(142,197,252,0.3)] transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
          >
            <span>Skip Intro</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>

        {/* Full-Height Viewport Stage */}
        <div className="relative z-20 h-full w-full flex items-center justify-center">
          {/* ACT 1: OPENING BRAND ANIMATION */}
          <motion.div
            style={{ opacity: act1Opacity, scale: act1Scale, y: act1Y }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center transform-gpu"
          >
            <h1 className="font-display opening-title-glow text-[clamp(2.25rem,8.8vw,7.5rem)] font-extrabold tracking-[-0.035em] text-white leading-[0.95]">
              CreateWebStack
            </h1>

            <div className="my-5 sm:my-6 h-px w-24 sm:w-52 bg-gradient-to-r from-transparent via-[#8EC5FC]/55 to-transparent" />

            <motion.p
              style={{ opacity: taglineOpacity, y: taglineY }}
              className="text-base sm:text-2xl md:text-[28px] font-normal text-zinc-200 tracking-tight"
            >
              We build websites that matter.
            </motion.p>

            <motion.div
              style={{ opacity: scrollCueOpacity }}
              className="mt-10 sm:mt-14 flex flex-col items-center gap-2.5 text-zinc-400"
            >
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] leading-none">
                <span className="scroll-word-highlight font-semibold">Scroll</span>to Experience
              </span>
              <ArrowDown className="h-4 w-4 text-[#8EC5FC] animate-bounce" />
            </motion.div>
          </motion.div>

          {/* ACT 2: NATURAL OFFICIAL LOGO REVEAL (Sharp, Unbloomed, Whisper-Subtle Edge Light) */}
          <motion.div
            style={{ opacity: act2Opacity, scale: act2Scale, y: act2Y }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center transform-gpu"
          >
            <div className="relative flex items-center justify-center">
              {/* Ultra-subtle, tight perimeter accent (zero excessive bloom on mobile or desktop) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1.5 sm:-inset-2.5 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(142,197,252,0) 48%, rgba(142,197,252,0.04) 60%, rgba(0,0,0,0) 72%)',
                }}
              />
              <BrandLogo size="xl" className="relative z-10" />
            </div>
          </motion.div>

          {/* ACT 3: VISION & THREE SQUIRCLE GLACIER BLUE NAVIGATION CARDS */}
          <motion.div
            style={{
              opacity: act3Opacity,
              y: act3Y,
              pointerEvents: act3PointerEvents,
            }}
            className="absolute inset-0 flex flex-col items-center justify-center px-5 pt-14 sm:pt-0 text-center transform-gpu"
          >
            <div className="max-w-4xl w-full">
              <h2 className="font-display text-2xl sm:text-4xl md:text-[50px] font-bold tracking-tight text-white leading-[1.12] mb-6 sm:mb-11">
                Your vision, our creativity,{' '}
                <span className="text-[#CBE6FF]">your digital future.</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
                <motion.button
                  type="button"
                  style={{ y: card1Y }}
                  onClick={() => scrollToSection('services')}
                  className="group flex flex-col justify-between rounded-[20px] sm:rounded-[22px] border border-[#8EC5FC]/28 bg-[#070B14]/90 p-4 sm:p-6 text-left hover:border-[#8EC5FC]/85 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(142,197,252,0.16)] transition-all duration-300 cursor-pointer"
                >
                  <span className="font-mono text-xs text-[#8EC5FC]/85">01</span>
                  <div className="mt-3 sm:mt-6 flex items-center justify-between gap-2">
                    <span className="font-display text-base sm:text-lg font-semibold text-white whitespace-nowrap">
                      Explore Our Work
                    </span>
                    <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-[#CBE6FF] transition-all shrink-0" />
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  style={{ y: card2Y }}
                  onClick={() => scrollToSection('process')}
                  className="group flex flex-col justify-between rounded-[20px] sm:rounded-[22px] border border-[#8EC5FC]/28 bg-[#070B14]/90 p-4 sm:p-6 text-left hover:border-[#8EC5FC]/85 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(142,197,252,0.16)] transition-all duration-300 cursor-pointer"
                >
                  <span className="font-mono text-xs text-[#8EC5FC]/85">02</span>
                  <div className="mt-3 sm:mt-6 flex items-center justify-between gap-2">
                    <span className="font-display text-base sm:text-lg font-semibold text-white whitespace-nowrap">
                      Our Process
                    </span>
                    <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-[#CBE6FF] transition-all shrink-0" />
                  </div>
                </motion.button>

                <motion.button
                  type="button"
                  style={{ y: card3Y }}
                  onClick={onStartProject}
                  className="group flex flex-col justify-between rounded-[20px] sm:rounded-[22px] border border-[#8EC5FC]/28 bg-[#070B14]/90 p-4 sm:p-6 text-left hover:border-[#8EC5FC]/85 hover:-translate-y-1 hover:shadow-[0_0_24px_rgba(142,197,252,0.16)] transition-all duration-300 cursor-pointer"
                >
                  <span className="font-mono text-xs text-[#8EC5FC]/85">03</span>
                  <div className="mt-3 sm:mt-6 flex items-center justify-between gap-2">
                    <span className="font-display text-base sm:text-lg font-semibold text-white whitespace-nowrap">
                      Contact Us
                    </span>
                    <ArrowRight className="h-4 w-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-[#CBE6FF] transition-all shrink-0" />
                  </div>
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* ACT 4 & 5: FLOATING MACBOOK PRO -> CAMERA ZOOM INTO REAL HOMEPAGE */}
          <motion.div
            style={{ opacity: act45Opacity }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center transform-gpu"
          >
            <MacBookBuilderScene progress={macLocalProgress} />
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
});
