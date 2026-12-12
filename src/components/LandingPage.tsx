import { memo, useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useTransform, type MotionValue } from 'motion/react';
import { ArrowRight, ChevronDown, Globe, Mail } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { WhatsAppIcon } from './InteractiveModals';
import { PortfolioSection } from './PortfolioSection';
import { PricingSection } from './PricingSection';
import { ProcessStepItem } from './ProcessStepItem';
import { ServiceCard3D } from './ServiceCard3D';
import { WhyCard3D } from './WhyCard3D';
import {
  CinematicHeading,
  CinematicSubtext,
  CINEMATIC_EASE,
} from './CinematicReveal';
import {
  NAV_ITEMS,
  PROCESS_STEPS,
  SERVICES,
  WHY_CARDS,
  type PricingPlan,
} from '../data/siteData';
import { CONTACT_CONFIG, getWhatsAppUrl } from '../config/contact';

interface LandingPageProps {
  onStartProject: () => void;
  onSelectPlan: (planId: PricingPlan['id']) => void;
  introProgress: MotionValue<number>;
  introSettled: boolean;
  contactRef: RefObject<HTMLElement | null>;
  footerRef: RefObject<HTMLElement | null>;
}

/**
 * The single, real CreateWebStack homepage.
 * Emerges smoothly in lockstep with the MacBook camera zoom, preserves full desktop
 * layout, provides a smooth expandable accordion for Why CreateWebStack on mobile,
 * and optimizes spacing into the final Contact section.
 */
export const LandingPage = memo(function LandingPage({
  onStartProject,
  onSelectPlan,
  introProgress,
  introSettled,
  contactRef,
  footerRef,
}: LandingPageProps) {
  const whatsappUrl = getWhatsAppUrl();
  const [mobileWhyOpen, setMobileWhyOpen] = useState(false);
  const isDesktopAnimated =
    typeof window !== 'undefined' &&
    window.innerWidth >= 1024 &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const servicesSectionRef = useRef<HTMLElement>(null);
  const whySectionRef = useRef<HTMLElement>(null);
  const mobileWhyRef = useRef<HTMLDivElement>(null);
  const landingWrapperRef = useRef<HTMLDivElement>(null);
  const heroInnerRef = useRef<HTMLDivElement>(null);

  // Guarantee zero lingering inline opacity/transform/will-change layers from Motion once intro finishes
  useEffect(() => {
    if (!introSettled) return;
    const wrapper = landingWrapperRef.current;
    if (wrapper) {
      wrapper.style.removeProperty('opacity');
      wrapper.style.removeProperty('pointer-events');
      wrapper.style.removeProperty('transform');
      wrapper.style.removeProperty('will-change');
    }
    const heroInner = heroInnerRef.current;
    if (heroInner) {
      heroInner.style.removeProperty('transform');
      heroInner.style.removeProperty('will-change');
    }
  }, [introSettled]);

  useEffect(() => {
    const servicesEl = servicesSectionRef.current;
    const whyEl = whySectionRef.current;
    if (typeof IntersectionObserver === 'undefined') {
      if (servicesEl) servicesEl.dataset.inView = 'true';
      if (whyEl) whyEl.dataset.inView = 'true';
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === servicesEl && servicesEl) {
            servicesEl.dataset.inView = entry.isIntersecting ? 'true' : 'false';
          } else if (entry.target === whyEl && whyEl) {
            whyEl.dataset.inView = entry.isIntersecting ? 'true' : 'false';
            if (mobileWhyRef.current) {
              mobileWhyRef.current.dataset.inView =
                entry.isIntersecting && mobileWhyRef.current.dataset.open === 'true'
                  ? 'true'
                  : 'false';
            }
          }
        }
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );

    if (servicesEl) observer.observe(servicesEl);
    if (whyEl) observer.observe(whyEl);
    return () => observer.disconnect();
  }, []);

  // Synchronized depth entrance overlapping cleanly with MacBook screen dissolve (0.865 -> 0.94)
  const pageOpacity = useTransform(introProgress, [0.865, 0.94], [0, 1]);
  const heroScale = useTransform(introProgress, [0.865, 0.955], [0.955, 1]);
  const heroY = useTransform(introProgress, [0.865, 0.955], [16, 0]);
  const pagePointerEvents = useTransform(introProgress, (v) => (v >= 0.89 ? 'auto' : 'none'));

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.div
      ref={landingWrapperRef}
      style={
        introSettled
          ? undefined
          : { opacity: pageOpacity, pointerEvents: pagePointerEvents }
      }
      className="relative z-20 landing-overlap-intro bg-transparent text-white"
    >
      <main>
        {/* ================================================================ */}
        {/* SECTION 1: MAIN HERO                                             */}
        {/* ================================================================ */}
        <section
          id="home"
          className="relative hero-viewport-min flex flex-col justify-center pt-24 sm:pt-28 pb-16 sm:pb-20 overflow-x-clip"
        >
          <motion.div
            ref={heroInnerRef}
            style={introSettled ? undefined : { scale: heroScale, y: heroY }}
            className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 origin-center"
          >
            <div className="flex flex-col items-start">
              <h1 className="font-display opening-title-glow text-[clamp(2.25rem,9.4vw,8.25rem)] font-extrabold tracking-[-0.04em] text-white leading-[0.94] w-full">
                CreateWebStack
              </h1>

              <p className="mt-5 sm:mt-7 text-lg sm:text-2xl md:text-3xl font-normal glacier-copy tracking-tight max-w-2xl">
                We build websites that matter.
              </p>

              <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#8EC5FC] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#04080F] shadow-[0_0_24px_rgba(142,197,252,0.32)] hover:bg-[#A8D5FF] hover:shadow-[0_0_32px_rgba(142,197,252,0.48)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
                >
                  <span>START YOUR PROJECT</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('work')}
                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#8EC5FC]/38 bg-white/[0.05] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-white hover:border-[#8EC5FC] hover:bg-[#8EC5FC]/12 hover:shadow-[0_0_22px_rgba(142,197,252,0.2)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
                >
                  <span>EXPLORE OUR WORK</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('pricing')}
                  className="hero-pricing-glow inline-flex items-center justify-center gap-2.5 rounded-full px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-white hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
                >
                  <span>PRICING</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Subtle Glacier Blue Section Hairline Transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8EC5FC]/25 to-transparent"
          />
        </section>

        {/* ================================================================ */}
        {/* SECTION 2: WHAT WE DO (Distinct Tonal Surface + Squircle Cards)  */}
        {/* ================================================================ */}
        <section
          id="services"
          ref={servicesSectionRef}
          data-in-view="false"
          className="relative bg-[#050810]/65 pt-14 sm:pt-20 pb-14 sm:pb-20 scroll-mt-20 sm:scroll-mt-24 overflow-x-clip"
        >
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
            {/* Two-Column Editorial Intro Header: What We Do (Left) + Main Statement & Copy (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start mb-10 sm:mb-12">
              <div className="lg:col-span-5">
                <CinematicHeading>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-tight">
                    What We Do
                  </h2>
                </CinematicHeading>
                <CinematicSubtext delay={0.14}>
                  <p className="mt-2.5 text-base sm:text-xl glacier-copy font-normal">
                    Everything your website needs.
                  </p>
                </CinematicSubtext>
              </div>

              <div className="lg:col-span-7 lg:pt-1">
                <CinematicHeading delay={0.12}>
                  <p className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-[-0.025em] text-white leading-[1.16]">
                    Your ideas deserve a powerful digital presence.
                  </p>
                </CinematicHeading>
                <CinematicSubtext delay={0.24}>
                  <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
                    CreateWebStack is focused on helping businesses and individuals create a strong
                    digital presence through modern websites.
                  </p>
                </CinematicSubtext>
              </div>
            </div>

            {/* Three Floating Interactive 3D Service Cards with Glacier Blue Atmospheric Glow */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {SERVICES.map((service, index) => (
                <ServiceCard3D key={service.id} service={service} index={index} />
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/12 to-transparent"
          />
        </section>

        {/* ================================================================ */}
        {/* SECTION 3: OUR PROCESS (Deep Black Editorial Band)               */}
        {/* ================================================================ */}
        <section
          id="process"
          className="relative bg-black/40 pt-14 sm:pt-20 pb-14 sm:pb-20 scroll-mt-20 sm:scroll-mt-24 overflow-x-clip"
        >
          <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-3xl mb-8 sm:mb-11">
              <CinematicHeading>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-tight">
                  Our Process
                </h2>
              </CinematicHeading>
              <CinematicSubtext delay={0.14}>
                <p className="mt-2.5 text-base sm:text-xl glacier-copy font-normal">
                  From idea to launch.
                </p>
              </CinematicSubtext>
            </div>

            <div className="divide-y divide-[#8EC5FC]/15 border-y border-[#8EC5FC]/15">
              {PROCESS_STEPS.map((step, index) => (
                <ProcessStepItem key={step.number} step={step} index={index} />
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8EC5FC]/20 to-transparent"
          />
        </section>

        {/* ================================================================ */}
        {/* SECTION 4: OUR WORK (Two Live Client Website Showcase Cards)     */}
        {/* ================================================================ */}
        <PortfolioSection />

        {/* ================================================================ */}
        {/* SECTION 5: WHY CREATEWEBSTACK?                                   */}
        {/* Desktop: 4 visible squircle cards | Mobile: Expandable accordion */}
        {/* ================================================================ */}
        <section
          id="why-createwebstack"
          ref={whySectionRef}
          data-in-view="false"
          className="relative bg-black/45 pt-12 sm:pt-16 pb-10 sm:pb-14 scroll-mt-20 sm:scroll-mt-24 overflow-x-clip"
        >
          <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-3xl mb-6 md:mb-10">
              <CinematicHeading>
                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white leading-tight">
                  Why CreateWebStack?
                </h2>
              </CinematicHeading>
              <CinematicSubtext delay={0.14}>
                <p className="mt-2.5 text-base sm:text-xl glacier-copy font-medium">
                  More than just a website.
                </p>
              </CinematicSubtext>
              <CinematicSubtext delay={0.24}>
                <p className="mt-2 text-sm sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
                  We focus on the details that make a website feel professional, useful, and
                  memorable.
                </p>
              </CinematicSubtext>
            </div>

            {/* MOBILE ACCORDION EXPERIENCE (Collapsed by Default, Smooth Native Grid Transition) */}
            <div className="md:hidden">
              <button
                type="button"
                aria-expanded={mobileWhyOpen}
                aria-controls="mobile-why-benefits"
                aria-label={
                  mobileWhyOpen
                    ? 'Collapse Why CreateWebStack benefits'
                    : 'Expand Why CreateWebStack benefits'
                }
                onClick={() => setMobileWhyOpen((prev) => !prev)}
                className="w-full min-h-[54px] flex items-center justify-between gap-4 rounded-[20px] border border-[#8EC5FC]/30 bg-gradient-to-b from-[#0C1324]/92 to-[#070B14]/96 px-5 py-3.5 text-left active:scale-[0.99] transition-[border-color,background,transform] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
              >
                <div className="flex flex-col">
                  <span className="font-display text-[15px] font-semibold text-white tracking-tight">
                    {mobileWhyOpen ? 'Hide Benefits' : 'Explore Our 4 Benefits'}
                  </span>
                  <span className="text-xs glacier-copy mt-0.5">
                    Premium Designs · Mobile Ready · Performance · Support
                  </span>
                </div>

                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#8EC5FC]/32 bg-[#8EC5FC]/10 text-[#8EC5FC]"
                >
                  <ChevronDown
                    className={`h-4.5 w-4.5 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      mobileWhyOpen ? 'rotate-180' : 'rotate-0'
                    }`}
                  />
                </span>
              </button>

              {/* Smooth height + opacity CSS grid accordion with interactive floating 3D Why cards */}
              <div
                ref={mobileWhyRef}
                id="mobile-why-benefits"
                aria-hidden={!mobileWhyOpen}
                data-open={mobileWhyOpen ? 'true' : 'false'}
                data-in-view={mobileWhyOpen ? 'true' : 'false'}
                className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  mobileWhyOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-1 gap-4 pt-4 pb-2 px-1">
                    {WHY_CARDS.map((card, index) => (
                      <WhyCard3D key={card.id} card={card} index={index} compact />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* DESKTOP FOUR FLOATING INTERACTIVE 3D CARDS (Preserved 2x2 Layout & Content) */}
            <div className="hidden md:grid md:grid-cols-2 gap-5">
              {WHY_CARDS.map((card, index) => (
                <WhyCard3D key={card.id} card={card} index={index} />
              ))}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#8EC5FC]/25 to-transparent"
          />
        </section>

        {/* ================================================================ */}
        {/* SECTION 6: PRICING (Starter, Business MOST CHOSEN, Professional) */}
        {/* ================================================================ */}
        <PricingSection onSelectPlan={onSelectPlan} />

        {/* ================================================================ */}
        {/* SECTION 7: LET'S WORK TOGETHER (Tight Balanced Transition)       */}
        {/* ================================================================ */}
        <section
          id="contact"
          ref={contactRef}
          className="relative bg-gradient-to-b from-[#070B14]/75 via-black/84 to-black/95 pt-12 sm:pt-15 pb-14 sm:pb-18 scroll-mt-12 overflow-x-clip"
        >
          <div className="relative mx-auto max-w-[1280px] px-5 sm:px-8">
            <div className="max-w-4xl">
              <CinematicHeading disableOnMobile>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] text-white leading-[1.06]">
                  Ready to build your website?
                </h2>
              </CinematicHeading>
              <CinematicSubtext delay={0.14} disableOnMobile>
                <p className="mt-3 text-lg sm:text-2xl glacier-copy font-normal">
                  Let's turn your idea into something real.
                </p>
              </CinematicSubtext>

              <CinematicSubtext delay={0.24} disableOnMobile>
                <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onStartProject}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#8EC5FC] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-[#04080F] shadow-[0_0_24px_rgba(142,197,252,0.32)] lg:hover:bg-[#A8D5FF] lg:hover:shadow-[0_0_32px_rgba(142,197,252,0.48)] lg:hover:-translate-y-0.5 lg:active:scale-[0.98] lg:transition-all lg:duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC]"
                  >
                    <span>BUILD YOUR WEBSITE</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] lg:hover:bg-[#20BD5A] px-6 sm:px-7 py-3.5 sm:py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-white lg:hover:-translate-y-0.5 lg:active:scale-[0.98] lg:hover:shadow-[0_10px_28px_rgba(37,211,102,0.26)] lg:transition-all lg:duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
                  >
                    <WhatsAppIcon className="h-4.5 w-4.5" />
                    <span>CHAT ON WHATSAPP</span>
                  </a>
                </div>
              </CinematicSubtext>
            </div>
          </div>
        </section>
      </main>

      {/* ================================================================== */}
      {/* SECTION 8: FOOTER + INLINE SOCIAL ICONS + GLACIER WORDMARK         */}
      {/* ================================================================== */}
      <footer
        ref={footerRef}
        className="relative border-t border-white/10 bg-black pt-11 sm:pt-14 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-6 overflow-x-clip"
      >
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            {/* Brand Lockup + Inline Social & Website Icons: WhatsApp -> Instagram -> Website -> LinkedIn */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex items-center gap-2.5 shrink-0">
                <BrandLogo size="sm" />
                <span className="font-display text-lg font-bold tracking-tight text-white">
                  CreateWebStack
                </span>
              </div>

              <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/15" />

              <div className="flex items-center gap-4">
                {/* 1. WhatsApp (Direct Official Number) */}
                <a
                  href={CONTACT_CONFIG.whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Chat with CreateWebStack on WhatsApp"
                  title="WhatsApp"
                  className="inline-flex items-center justify-center text-zinc-400 hover:text-[#8EC5FC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC] rounded-sm"
                >
                  <WhatsAppIcon className="h-[18px] w-[18px]" />
                </a>

                {/* 2. Instagram (Official CreateWebStack Profile) */}
                <a
                  href={CONTACT_CONFIG.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Follow CreateWebStack on Instagram"
                  title="Instagram"
                  className="inline-flex items-center justify-center text-zinc-400 hover:text-[#8EC5FC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC] rounded-sm"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-[18px] w-[18px]"
                    aria-hidden="true"
                  >
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                    <circle cx="12" cy="12" r="4.3" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                {/* 3. Website (Actual CreateWebStack Homepage) */}
                <a
                  href={CONTACT_CONFIG.websiteUrl}
                  aria-label="CreateWebStack official website"
                  title="CreateWebStack Website"
                  className="inline-flex items-center justify-center text-zinc-400 hover:text-[#8EC5FC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC] rounded-sm"
                >
                  <Globe className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                </a>

                {/* 4. Mail (Direct Business Email) */}
                <a
                  href={CONTACT_CONFIG.mailtoUrl}
                  aria-label="Email CreateWebStack at createwebstack@gmail.com"
                  title="Email CreateWebStack"
                  className="inline-flex items-center justify-center text-zinc-400 hover:text-[#8EC5FC] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8EC5FC] rounded-sm"
                >
                  <Mail className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                </a>

                {/* 5. LinkedIn (Visual Icon Only — Non-Clickable) */}
                <span
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="inline-flex items-center justify-center text-zinc-500 cursor-default select-none"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-[18px] w-[18px]"
                    aria-hidden="true"
                  >
                    <path d="M19 3A2 2 0 0 1 21 5V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V5A2 2 0 0 1 5 3H19ZM8.34 17.34V10.17H5.95V17.34H8.34ZM7.14 9.19C7.98 9.19 8.5 8.64 8.5 7.95C8.48 7.24 7.98 6.7 7.16 6.7C6.34 6.7 5.8 7.24 5.8 7.95C5.8 8.64 6.32 9.19 7.13 9.19H7.14ZM18.05 17.34V13.23C18.05 11.03 16.88 10.01 15.31 10.01C14.04 10.01 13.48 10.71 13.17 11.2V10.17H10.78C10.81 10.84 10.78 17.34 10.78 17.34H13.17V13.34C13.17 13.13 13.19 12.91 13.25 12.76C13.42 12.33 13.81 11.89 14.47 11.89C15.32 11.89 15.66 12.54 15.66 13.5V17.34H18.05Z" />
                  </svg>
                </span>
              </div>
            </div>

            <nav
              aria-label="Footer Navigation"
              className="flex flex-wrap items-center gap-6 sm:gap-7 text-sm font-medium text-zinc-400"
            >
              {NAV_ITEMS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-white transition-colors whitespace-nowrap"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          <div className="pt-6 pb-4 sm:pb-8">
            <p className="text-xs sm:text-sm text-zinc-500">
              © 2026 CreateWebStack. All rights reserved.
            </p>
          </div>
        </div>

        {/* Oversized Edge-to-Edge White Wordmark with Subtle Glacier Blue Lower Edge Fade */}
        {isDesktopAnimated ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.72, ease: CINEMATIC_EASE }}
            className="w-full max-w-[1680px] mx-auto px-2 sm:px-5 select-none overflow-hidden"
          >
            <svg
              viewBox="0 0 1440 196"
              className="block w-full h-auto"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="CreateWebStack"
            >
              <defs>
                <linearGradient id="cws-footer-wordmark-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                  <stop offset="46%" stopColor="#FFFFFF" stopOpacity="0.92" />
                  <stop offset="72%" stopColor="#8EC5FC" stopOpacity="0.54" />
                  <stop offset="90%" stopColor="#8EC5FC" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#8EC5FC" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <text
                x="720"
                y="156"
                textAnchor="middle"
                fill="url(#cws-footer-wordmark-fade)"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '166px',
                  letterSpacing: '-0.035em',
                }}
              >
                CreateWebStack
              </text>
            </svg>
          </motion.div>
        ) : (
          <div className="w-full max-w-[1680px] mx-auto px-2 sm:px-5 select-none overflow-hidden">
            <svg
              viewBox="0 0 1440 196"
              className="block w-full h-auto"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="CreateWebStack"
            >
              <defs>
                <linearGradient id="cws-footer-wordmark-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                  <stop offset="46%" stopColor="#FFFFFF" stopOpacity="0.92" />
                  <stop offset="72%" stopColor="#8EC5FC" stopOpacity="0.54" />
                  <stop offset="90%" stopColor="#8EC5FC" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#8EC5FC" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <text
                x="720"
                y="156"
                textAnchor="middle"
                fill="url(#cws-footer-wordmark-fade)"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '166px',
                  letterSpacing: '-0.035em',
                }}
              >
                CreateWebStack
              </text>
            </svg>
          </div>
        )}
      </footer>
    </motion.div>
  );
});
