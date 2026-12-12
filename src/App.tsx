import { useCallback, useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { CosmicBackground } from './components/CosmicBackground';
import { CinematicIntro } from './components/CinematicIntro';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { ProjectInquiryModal } from './components/InteractiveModals';
import { getDevicePerformanceProfile } from './utils/devicePerformance';
import type { PricingPlan } from './data/siteData';

export default function App() {
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<PricingPlan['id'] | ''>('');
  const [afterIntro, setAfterIntro] = useState(false);
  const [introSettled, setIntroSettled] = useState(false);
  const [hideNavForBottom, setHideNavForBottom] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const introRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const navLockUntilRef = useRef<number>(0);

  // Tag document root with detected device tier so older mobiles use lighter glass blur
  useEffect(() => {
    const profile = getDevicePerformanceProfile();
    document.documentElement.dataset.perfTier = profile.tier;
  }, []);

  // Single authoritative scroll tracker for the entire intro -> homepage transition
  const { scrollYProgress } = useScroll({
    target: introRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 25,
    mass: 0.26,
    restDelta: 0.0005,
  });

  // Show the single Liquid Glass Navigation Island immediately upon entering the real Homepage,
  // and release whole-page opacity/sticky intro compositing layers once intro settles.
  useMotionValueEvent(smoothProgress, 'change', (latest) => {
    setAfterIntro((prev) => {
      const next = latest >= 0.905;
      return prev === next ? prev : next;
    });
    setIntroSettled((prev) => {
      if (!prev && latest >= 0.965) return true;
      if (prev && latest < 0.95) return false;
      return prev;
    });
  });

  useEffect(() => {
    const current = smoothProgress.get();
    setAfterIntro(current >= 0.905);
    setIntroSettled(current >= 0.965);
  }, [smoothProgress]);

  // Zero-layout-thrash IntersectionObserver: hide floating Liquid Glass navigation island
  // once "Ready to build your website?" (#contact) enters the main focal zone or footer is visible.
  useEffect(() => {
    const contactEl = contactRef.current;
    const footerEl = footerRef.current;
    if (!contactEl) return;

    let contactInView = false;
    let footerInView = false;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === contactEl) {
            contactInView = entry.isIntersecting;
          } else if (entry.target === footerEl) {
            footerInView = entry.isIntersecting;
          }
        }
        const shouldHide = contactInView || footerInView;
        setHideNavForBottom((prev) => (prev === shouldHide ? prev : shouldHide));
      },
      {
        rootMargin: '0px 0px -36% 0px',
        threshold: 0,
      }
    );

    observer.observe(contactEl);
    if (footerEl) observer.observe(footerEl);

    return () => observer.disconnect();
  }, []);

  // Accurate, flicker-free active-section tracking for desktop navigation links.
  // Skipped on mobile (< 768px) where the mobile navbar hides section links, eliminating
  // unnecessary scroll-time layout reads and state updates on Android/iOS phones.
  useEffect(() => {
    const trackedSections: Array<{ id: string; navId: string }> = [
      { id: 'home', navId: 'home' },
      { id: 'services', navId: 'services' },
      { id: 'process', navId: 'process' },
      { id: 'work', navId: 'work' },
      { id: 'why-createwebstack', navId: 'work' },
      { id: 'pricing', navId: 'pricing' },
    ];

    const elements = trackedSections
      .map((item) => ({
        ...item,
        el: document.getElementById(item.id),
      }))
      .filter((item): item is { id: string; navId: string; el: HTMLElement } => item.el !== null);

    if (elements.length === 0) return;

    let rafId = 0;

    const evaluateActiveSection = () => {
      rafId = 0;
      if (window.innerWidth < 768) return;
      if (performance.now() < navLockUntilRef.current) return;

      // Activation line sits cleanly below the fixed floating navbar (~135px–180px from top)
      const activationY = Math.min(180, Math.max(130, Math.round(window.innerHeight * 0.2)));

      let resolvedNavId = 'home';
      for (let i = 0; i < elements.length; i++) {
        const rect = elements[i].el.getBoundingClientRect();
        if (rect.top <= activationY) {
          resolvedNavId = elements[i].navId;
        } else {
          break;
        }
      }

      setActiveSection((prev) => (prev === resolvedNavId ? prev : resolvedNavId));
    };

    const scheduleEvaluation = () => {
      if (window.innerWidth < 768) return;
      if (rafId !== 0) return;
      rafId = requestAnimationFrame(evaluateActiveSection);
    };

    evaluateActiveSection();
    window.addEventListener('scroll', scheduleEvaluation, { passive: true });
    window.addEventListener('resize', scheduleEvaluation, { passive: true });

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleEvaluation);
      window.removeEventListener('resize', scheduleEvaluation);
    };
  }, []);

  const handleSelectSection = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    navLockUntilRef.current = performance.now() + 680;
  }, []);

  // Normal Start Your Project / Build Your Website flow: leaves Pricing dropdown unselected
  const openProjectModal = useCallback(() => {
    setSelectedPlanId('');
    setProjectModalOpen(true);
  }, []);

  // Pricing card CTA flow: automatically selects Starter / Business / Professional in the form
  const openProjectModalWithPlan = useCallback((planId: PricingPlan['id']) => {
    setSelectedPlanId(planId);
    setProjectModalOpen(true);
  }, []);

  const closeProjectModal = useCallback(() => {
    setProjectModalOpen(false);
  }, []);

  const showFloatingNav = afterIntro && !hideNavForBottom;

  return (
    <div className="relative min-h-screen bg-black text-white">
      {/* Unified Glacier Blue cosmic particle & falling trail background behind all content */}
      <CosmicBackground />

      {/* Single Liquid Glass Floating Navigation Island (Desktop + Mobile variants) */}
      <Navbar
        onStartProject={openProjectModal}
        visible={showFloatingNav}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
      />

      {/* Scroll-controlled cinematic opening ending in a smooth responsive MacBook zoom */}
      <CinematicIntro
        containerRef={introRef}
        smoothProgress={smoothProgress}
        onStartProject={openProjectModal}
        introSettled={introSettled}
      />

      {/* Single real CreateWebStack homepage (zero duplicate rendering) */}
      <LandingPage
        onStartProject={openProjectModal}
        onSelectPlan={openProjectModalWithPlan}
        introProgress={smoothProgress}
        introSettled={introSettled}
        contactRef={contactRef}
        footerRef={footerRef}
      />

      {/* Functional Build Your Website -> WhatsApp enquiry modal with optional plan pre-selection */}
      <ProjectInquiryModal
        open={projectModalOpen}
        onClose={closeProjectModal}
        initialPlanId={selectedPlanId}
      />
    </div>
  );
}
