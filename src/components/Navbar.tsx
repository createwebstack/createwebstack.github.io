import {
  memo,
  useCallback,
  useEffect,
  useRef,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { motion } from 'motion/react';
import { BrandLogo } from './BrandLogo';
import { NAV_ITEMS } from '../data/siteData';

interface NavbarProps {
  onStartProject: () => void;
  visible: boolean;
  activeSection: string;
  onSelectSection: (sectionId: string) => void;
}

const TOTAL_DOCK_ITEMS = NAV_ITEMS.length + 2; // Brand + 5 nav links + CTA
const DOCK_INFLUENCE_RADIUS = 152; // px horizontal Gaussian/cosine falloff

/**
 * Single floating Liquid Glass navigation island rendered once at app level.
 * - Desktop: CreateWebStack brand pill, uniform neutral Liquid Glass links
 *   (Home, Services, Our Process, Our Work, Pricing) with active-section-only
 *   Glacier Blue highlight, Start Your Project CTA, and refined macOS Dock-style
 *   pointer magnification & gentle lift with zero layout shift.
 * - Mobile: Compact floating Liquid Glass island with ONLY Logo + CreateWebStack
 *   on the left and BUILD YOUR WEBSITE on the right (no dock magnification on touch).
 * - Smoothly hides when reaching the final Contact section ("Ready to build your website?").
 */
export const Navbar = memo(function Navbar({
  onStartProject,
  visible,
  activeSection,
  onSelectSection,
}: NavbarProps) {
  const dockRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const centersRef = useRef<number[]>([]);
  const rafRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(false);

  // Per-item spring-interpolated transforms kept in refs (zero React re-renders per mouse move)
  const dockStateRef = useRef({
    pointerX: null as number | null,
    scales: Array<number>(TOTAL_DOCK_ITEMS).fill(1),
    lifts: Array<number>(TOTAL_DOCK_ITEMS).fill(0),
    shifts: Array<number>(TOTAL_DOCK_ITEMS).fill(0),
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
    };
  }, []);

  const cacheItemCenters = useCallback(() => {
    const centers: number[] = [];
    for (let i = 0; i < TOTAL_DOCK_ITEMS; i++) {
      const el = itemRefs.current[i];
      if (el) {
        const rect = el.getBoundingClientRect();
        centers[i] = rect.left + rect.width * 0.5;
      } else {
        centers[i] = 0;
      }
    }
    centersRef.current = centers;
  }, []);

  const applyDockFrame = useCallback(() => {
    const state = dockStateRef.current;
    const pointerX = state.pointerX;
    const centers = centersRef.current;
    const lerp = pointerX !== null ? 0.2 : 0.14;

    let allSettled = true;

    for (let i = 0; i < TOTAL_DOCK_ITEMS; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;

      const isOuter = i === 0 || i === TOTAL_DOCK_ITEMS - 1;
      const maxScale = isOuter ? 1.075 : 1.135;
      const maxLift = isOuter ? -3.5 : -5.5;
      const maxShift = isOuter ? 1.5 : 3.5;

      let targetScale = 1;
      let targetLift = 0;
      let targetShift = 0;
      let proximity = 0;

      if (pointerX !== null && centers[i]) {
        const dx = centers[i] - pointerX;
        const absDx = Math.abs(dx);
        if (absDx < DOCK_INFLUENCE_RADIUS) {
          // Smooth cosine bell curve inspired by macOS Dock physics
          const normalized = absDx / DOCK_INFLUENCE_RADIUS;
          proximity = 0.5 * (1 + Math.cos(Math.PI * normalized));
          const eased = proximity * proximity;
          targetScale = 1 + (maxScale - 1) * eased;
          targetLift = maxLift * eased;
          // Subtle outward neighbor breathing so enlarged pills never overlap or crowd
          const sinePush = Math.sin(Math.PI * normalized);
          targetShift = Math.sign(dx) * maxShift * sinePush;
        }
      }

      const nextScale = state.scales[i] + (targetScale - state.scales[i]) * lerp;
      const nextLift = state.lifts[i] + (targetLift - state.lifts[i]) * lerp;
      const nextShift = state.shifts[i] + (targetShift - state.shifts[i]) * lerp;

      const itemSettled =
        Math.abs(targetScale - nextScale) < 0.0008 &&
        Math.abs(targetLift - nextLift) < 0.03 &&
        Math.abs(targetShift - nextShift) < 0.03;

      if (itemSettled) {
        state.scales[i] = targetScale;
        state.lifts[i] = targetLift;
        state.shifts[i] = targetShift;
      } else {
        state.scales[i] = nextScale;
        state.lifts[i] = nextLift;
        state.shifts[i] = nextShift;
        allSettled = false;
      }

      if (
        state.scales[i] === 1 &&
        state.lifts[i] === 0 &&
        state.shifts[i] === 0
      ) {
        el.style.transform = '';
        el.style.zIndex = '';
      } else {
        el.style.transform = `translate3d(${state.shifts[i].toFixed(2)}px, ${state.lifts[i].toFixed(2)}px, 0px) scale(${state.scales[i].toFixed(4)})`;
        el.style.zIndex = proximity > 0.55 ? '10' : proximity > 0.15 ? '5' : '1';
      }
    }

    if (!allSettled) {
      rafRef.current = requestAnimationFrame(applyDockFrame);
    } else {
      rafRef.current = 0;
    }
  }, []);

  const scheduleDockFrame = useCallback(() => {
    if (reducedMotionRef.current) return;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(applyDockFrame);
    }
  }, [applyDockFrame]);

  const handleDockPointerEnter = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch' || reducedMotionRef.current) return;
      cacheItemCenters();
      dockStateRef.current.pointerX = e.clientX;
      scheduleDockFrame();
    },
    [cacheItemCenters, scheduleDockFrame]
  );

  const handleDockPointerMove = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch' || reducedMotionRef.current) return;
      if (centersRef.current.length === 0) {
        cacheItemCenters();
      }
      dockStateRef.current.pointerX = e.clientX;
      scheduleDockFrame();
    },
    [cacheItemCenters, scheduleDockFrame]
  );

  const handleDockPointerLeave = useCallback(() => {
    dockStateRef.current.pointerX = null;
    centersRef.current = [];
    scheduleDockFrame();
  }, [scheduleDockFrame]);

  // Reset dock smoothly whenever header hides (e.g., entering Contact section)
  useEffect(() => {
    if (!visible) {
      handleDockPointerLeave();
    }
  }, [visible, handleDockPointerLeave]);

  const handleNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    href: string,
    sectionId: string
  ) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      onSelectSection(sectionId);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.header
      aria-label="Primary Navigation"
      initial={false}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible ? 0 : -20,
      }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      style={{ pointerEvents: visible ? 'auto' : 'none' }}
      className="fixed top-[calc(0.875rem+env(safe-area-inset-top))] sm:top-5 inset-x-0 z-40 px-3 sm:px-6 transform-gpu"
    >
      {/* ================================================================ */}
      {/* DESKTOP LIQUID GLASS FLOATING NAVIGATION ISLAND (macOS Dock Feel)*/}
      {/* Order: Home -> Services -> Our Process -> Our Work -> Pricing    */}
      {/* ================================================================ */}
      <div
        ref={dockRef}
        onPointerEnter={handleDockPointerEnter}
        onPointerMove={handleDockPointerMove}
        onPointerLeave={handleDockPointerLeave}
        className="hidden md:flex mx-auto max-w-[1060px] items-center justify-between gap-2 lg:gap-2.5 rounded-full border border-white/15 liquid-glass px-2 lg:px-2.5 py-2 overflow-visible"
      >
        {/* Clean Neutral Liquid Glass Branding Pill */}
        <a
          ref={(el) => {
            itemRefs.current[0] = el;
          }}
          href="#home"
          onClick={(e) => handleNavClick(e, '#home', 'home')}
          tabIndex={visible ? 0 : -1}
          style={{ transformOrigin: 'center bottom' }}
          className="liquid-glass-pill relative inline-flex items-center gap-2 rounded-full pl-2 pr-3.5 lg:pr-4 py-1.5 text-xs lg:text-sm font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
        >
          <BrandLogo size="sm" className="h-6.5 w-6.5 lg:h-7 lg:w-7" />
          <span className="font-display">CreateWebStack</span>
        </a>

        {/* Ordered Individual Liquid Glass Links — Active Section Highlighted Only */}
        <nav aria-label="Main Sections" className="flex items-center gap-1.5 lg:gap-2">
          {NAV_ITEMS.map((link, idx) => {
            const isActive = activeSection === link.sectionId;

            return (
              <a
                key={link.href}
                ref={(el) => {
                  itemRefs.current[idx + 1] = el;
                }}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href, link.sectionId)}
                tabIndex={visible ? 0 : -1}
                aria-current={isActive ? 'location' : undefined}
                style={{ transformOrigin: 'center bottom' }}
                className={`relative inline-flex items-center justify-center rounded-full px-3 lg:px-4 py-2 text-xs lg:text-[13px] font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC] ${
                  isActive
                    ? 'liquid-glass-pill-active text-white'
                    : 'liquid-glass-pill text-zinc-300 hover:text-white'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Individual Liquid Glass Glacier Blue CTA Pill */}
        <button
          ref={(el) => {
            itemRefs.current[TOTAL_DOCK_ITEMS - 1] = el;
          }}
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={onStartProject}
          style={{ transformOrigin: 'center bottom' }}
          className="liquid-glass-cta relative inline-flex items-center justify-center rounded-full px-3.5 lg:px-5 py-2 text-[11px] lg:text-xs font-bold tracking-wider uppercase text-[#04080F] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
        >
          Start Your Project
        </button>
      </div>

      {/* ================================================================ */}
      {/* MOBILE LIQUID GLASS FLOATING NAVIGATION ISLAND                   */}
      {/* Left: Logo + CreateWebStack | Right: BUILD YOUR WEBSITE          */}
      {/* ================================================================ */}
      <div className="flex md:hidden mx-auto max-w-[520px] items-center justify-between gap-2 rounded-full border border-white/15 liquid-glass px-2.5 py-1.5">
        <a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home', 'home')}
          tabIndex={visible ? 0 : -1}
          className="liquid-glass-pill inline-flex items-center gap-2 min-w-0 rounded-full pl-1.5 pr-3 py-1 active:scale-[0.95] active:-translate-y-0.5 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
        >
          <BrandLogo size="sm" className="h-6.5 w-6.5 shrink-0" />
          <span className="font-display text-sm font-bold tracking-tight text-white truncate">
            CreateWebStack
          </span>
        </a>

        <button
          type="button"
          tabIndex={visible ? 0 : -1}
          onClick={onStartProject}
          className="liquid-glass-cta inline-flex items-center justify-center rounded-full px-3.5 py-2 text-[10px] font-bold tracking-[0.08em] uppercase text-[#04080F] active:scale-[0.95] active:-translate-y-0.5 transition-transform duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
        >
          BUILD YOUR WEBSITE
        </button>
      </div>
    </motion.header>
  );
});
