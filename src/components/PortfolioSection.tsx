import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { WORK_PROJECTS, type WorkProject } from '../data/siteData';
import {
  CinematicHeading,
  CinematicSubtext,
  CINEMATIC_EASE,
} from './CinematicReveal';

const REVEAL_VIEWPORT = { once: true, amount: 0.14 } as const;

const PREVIEW_VIEWPORT_WIDTH = 1440;
const PREVIEW_VIEWPORT_HEIGHT = 900;

interface LiveSitePreviewProps {
  project: WorkProject;
}

/**
 * Renders a crisp, proportionally scaled live desktop preview (1440x900)
 * of the real published website inside a 16:10 frame.
 */
function LiveSitePreview({ project }: LiveSitePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(0.38);
  const [shouldMount, setShouldMount] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = (width: number) => {
      if (width > 0) {
        setScale(width / PREVIEW_VIEWPORT_WIDTH);
      }
    };

    updateScale(el.getBoundingClientRect().width);

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          updateScale(entry.contentRect.width);
        }
      });
      ro.observe(el);
      return () => ro.disconnect();
    }

    const onResize = () => updateScale(el.getBoundingClientRect().width);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldMount) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px 0px', threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount]);

  useEffect(() => {
    if (!shouldMount || loaded) return;
    const timer = window.setTimeout(() => setLoaded(true), 2400);
    return () => window.clearTimeout(timer);
  }, [shouldMount, loaded]);

  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open ${project.name} live website in a new tab`}
      className="block relative overflow-hidden rounded-[18px] border border-[#CBE6FF]/22 bg-[#050810] shadow-[0_12px_28px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(232,245,255,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
    >
      <div
        ref={containerRef}
        className="relative aspect-[16/10] w-full overflow-hidden bg-[#060A14]"
      >
        <div
          aria-hidden="true"
          className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0C1426] to-[#050811] transition-opacity duration-500 ${
            loaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <span className="font-display text-base sm:text-lg font-semibold text-white/85 tracking-tight">
            {project.name}
          </span>
          <span className="mt-1.5 font-mono text-[11px] text-[#8EC5FC]/70 tracking-wide">
            {project.displayHost}
          </span>
        </div>

        <div
          className={`absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] transform-gpu ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transitionProperty: 'transform, opacity' }}
        >
          {shouldMount && (
            <iframe
              src={project.url}
              title={`${project.name} live website preview`}
              loading="lazy"
              scrolling="no"
              tabIndex={-1}
              referrerPolicy="no-referrer"
              sandbox="allow-scripts allow-same-origin"
              onLoad={() => setLoaded(true)}
              style={{
                width: `${PREVIEW_VIEWPORT_WIDTH}px`,
                height: `${PREVIEW_VIEWPORT_HEIGHT}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
              className="pointer-events-none select-none border-0 bg-[#050810] block"
            />
          )}
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-[#E4F2FF]/14 bg-gradient-to-t from-[#050810]/32 via-transparent to-white/[0.04]"
        />
      </div>
    </a>
  );
}

interface PortfolioCard3DProps {
  project: WorkProject;
  index: number;
}

/**
 * Interactive 3D Metallic Portfolio Showcase Card
 * - 100% GPU-composited border spotlight & surface glare (zero mask-composite, zero filter: blur).
 * - Caches bounding rect on pointerenter; preserves exact content, live previews, and URLs.
 */
function PortfolioCard3D({ project, index }: PortfolioCard3DProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const previewLayerRef = useRef<HTMLDivElement>(null);
  const contentLayerRef = useRef<HTMLDivElement>(null);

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
    const lerp = s.targetHover > 0.5 ? 0.11 : 0.075;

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
    const rotY = cx * 7.6;
    const liftY = -hv * 6.5;

    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(0px, ${liftY.toFixed(2)}px, 0px) rotateX(${rotX.toFixed(3)}deg) rotateY(${rotY.toFixed(3)}deg)`;
    }

    if (shadowRef.current) {
      const shX = -cx * 16;
      const shY = 16 - cy * 11 + hv * 8;
      const shScale = 0.96 + hv * 0.04;
      shadowRef.current.style.transform = `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0px) scale(${shScale.toFixed(3)})`;
      shadowRef.current.style.opacity = `${(0.46 + hv * 0.32).toFixed(3)}`;
    }

    const w = rectRef.current?.width ?? 560;
    const h = rectRef.current?.height ?? 520;
    const spotX = cx * (w * 0.48);
    const spotY = cy * (h * 0.48);

    if (glareRef.current) {
      glareRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      glareRef.current.style.opacity = `${(0.14 + hv * 0.72).toFixed(3)}`;
    }

    if (rimRef.current) {
      rimRef.current.style.transform = `translate3d(${spotX.toFixed(1)}px, ${spotY.toFixed(1)}px, 0px)`;
      rimRef.current.style.opacity = `${(hv * 0.92).toFixed(3)}`;
    }

    // Distinct physical parallax between the metallic outer box and the inner website preview frame
    if (previewLayerRef.current) {
      const px = cx * 7;
      const py = cy * 4.5;
      const pz = 22 + hv * 16;
      previewLayerRef.current.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, ${pz.toFixed(2)}px)`;
    }

    if (contentLayerRef.current) {
      const tx = cx * 3.5;
      const ty = cy * 2.2;
      const tz = 15 + hv * 8;
      contentLayerRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px)`;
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
      touchResetTimerRef.current = window.setTimeout(resetTilt, 190);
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

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{
        duration: 0.66,
        delay: 0.16 + index * 0.14,
        ease: CINEMATIC_EASE,
      }}
      className="relative flex flex-col"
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
        {/* Pre-Feathered Dimensional Ambient Shadow Shifting Opposite to Cursor/Touch */}
        <div
          ref={shadowRef}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-4 -bottom-6 top-4 rounded-[36px] opacity-46"
          style={{
            background:
              'radial-gradient(ellipse 72% 66% at 50% 56%, rgba(142,197,252,0.18) 0%, rgba(12,18,30,0.52) 48%, transparent 76%)',
            transform: 'translate3d(0px, 16px, 0px) scale(0.96)',
          }}
        />

        {/* Metallic 3D Showcase Card */}
        <article
          ref={cardRef}
          className="pricing-3d-card group relative flex flex-1 flex-col rounded-[26px] p-4 sm:p-5"
        >
          {/* GPU-Composited 1.5px Metallic Rim Shell + Inner Obsidian Surface */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[26px] overflow-hidden bg-[#8EC5FC]/28"
            style={{ transform: 'translateZ(0px)' }}
          >
            {/* Cursor/Touch-Illuminated Metallic Glacier Blue Edge Spotlight */}
            <div
              ref={rimRef}
              className="gpu-rim-spot-glacier absolute left-1/2 top-1/2 h-[300px] w-[300px] -ml-[150px] -mt-[150px] sm:h-[480px] sm:w-[480px] sm:-ml-[240px] sm:-mt-[240px]"
              style={{ opacity: 0 }}
            />

            {/* Inner Machined Metallic Card Surface Inset 1.5px */}
            <div className="portfolio-metallic-card absolute inset-[1.5px] rounded-[24.5px] overflow-hidden [contain:paint]">
              <div
                ref={glareRef}
                className="gpu-glare-glacier absolute left-1/2 top-1/2 h-[340px] w-[340px] -ml-[170px] -mt-[170px] sm:h-[560px] sm:w-[560px] sm:-ml-[280px] sm:-mt-[280px]"
                style={{ opacity: 0.14 }}
              />
            </div>
          </div>

          {/* Layered 3D Live Website Preview Frame */}
          <div
            ref={previewLayerRef}
            className="relative z-10"
            style={{ transform: 'translate3d(0px, 0px, 22px)' }}
          >
            <LiveSitePreview project={project} />
          </div>

          {/* Layered 3D Project Details & Aligned CTA */}
          <div
            ref={contentLayerRef}
            className="relative z-10 flex flex-1 flex-col justify-between px-1.5 sm:px-2 pt-5 sm:pt-6 pb-1"
            style={{ transform: 'translate3d(0px, 0px, 14px)' }}
          >
            <div>
              {/* Clean Unboxed Typographic Metadata */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#8EC5FC]/90">
                <span className="font-mono tabular-nums">{project.number}</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="tracking-wide">{project.category}</span>
              </div>

              <h3 className="mt-2.5 font-display text-2xl sm:text-[28px] font-bold tracking-[-0.025em] text-white leading-tight">
                {project.name}
              </h3>

              <p className="mt-3 text-sm sm:text-[15px] glacier-copy leading-relaxed">
                {project.description}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-4">
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#8EC5FC]/42 bg-[#8EC5FC]/10 px-5 sm:px-6 py-2.5 text-xs font-bold tracking-[0.12em] uppercase text-white hover:border-[#8EC5FC] hover:bg-[#8EC5FC] hover:text-[#04080F] hover:shadow-[0_0_24px_rgba(142,197,252,0.34)] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
              >
                <span>VIEW LIVE WEBSITE</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </article>
      </div>
    </motion.div>
  );
}

/**
 * Our Work — Premium two-project agency portfolio showcasing real published websites
 * with interactive 3D metallic depth and layered preview parallax.
 */
export function PortfolioSection() {
  return (
    <section
      id="work"
      className="relative bg-[#060912]/68 pt-14 sm:pt-20 pb-12 sm:pb-16 scroll-mt-20 sm:scroll-mt-24 [contain:layout_style]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
        <div className="max-w-3xl mb-9 sm:mb-12">
          <CinematicHeading>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-tight">
              Our Work
            </h2>
          </CinematicHeading>
          <CinematicSubtext delay={0.15}>
            <p className="mt-2.5 text-base sm:text-xl glacier-copy font-normal">
              Real websites. Built for real businesses and ideas.
            </p>
          </CinematicSubtext>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-7 items-stretch">
          {WORK_PROJECTS.map((project, index) => (
            <PortfolioCard3D key={project.id} project={project} index={index} />
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/12 to-transparent"
      />
    </section>
  );
}
