import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ExternalLink, X } from 'lucide-react';
import { PRICING_PLANS, WEBSITE_TYPES, type PricingPlan } from '../data/siteData';
import { buildEnquiryWhatsAppMessage, getWhatsAppUrl } from '../config/contact';
import { BrandLogo } from './BrandLogo';

/**
 * Official WhatsApp vector mark.
 */
export function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16.003 3.2c-7.058 0-12.8 5.742-12.8 12.8 0 2.256.592 4.458 1.714 6.396L3.1 29.05l6.835-1.792a12.752 12.752 0 0 0 6.068 1.544h.006c7.056 0 12.796-5.742 12.796-12.8 0-3.42-1.332-6.635-3.75-9.052A12.718 12.718 0 0 0 16.003 3.2Zm7.466 18.23c-.318.896-1.856 1.714-2.568 1.822-.656.098-1.484.138-2.396-.152-.552-.176-1.262-.41-2.168-.802-3.812-1.646-6.302-5.48-6.494-5.736-.19-.254-1.552-2.066-1.552-3.942 0-1.876.982-2.798 1.332-3.18.35-.38.762-.476 1.016-.476.254 0 .508.002.73.014.234.012.548-.088.858.654.318.762 1.08 2.638 1.176 2.83.096.19.16.412.032.666-.126.254-.19.412-.382.636-.19.222-.402.496-.572.666-.19.19-.39.396-.168.778.222.382.99 1.634 2.126 2.646 1.462 1.304 2.694 1.708 3.076 1.898.382.19.604.158.826-.096.222-.254.954-1.112 1.208-1.494.254-.38.508-.318.858-.19.35.128 2.224 1.048 2.606 1.24.382.19.636.286.73.444.096.16.096.922-.222 1.818Z" />
    </svg>
  );
}

interface ProjectInquiryModalProps {
  open: boolean;
  onClose: () => void;
  initialPlanId?: PricingPlan['id'] | '';
}

export function ProjectInquiryModal({
  open,
  onClose,
  initialPlanId = '',
}: ProjectInquiryModalProps) {
  const [name, setName] = useState('');
  const [websiteType, setWebsiteType] = useState<string>(WEBSITE_TYPES[0]);
  const [pricingPlanId, setPricingPlanId] = useState<string>(initialPlanId);
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [whatsappHref, setWhatsappHref] = useState<string | null>(null);
  const [submittedPlan, setSubmittedPlan] = useState<PricingPlan | null>(null);

  const selectedPlan = PRICING_PLANS.find((p) => p.id === pricingPlanId);

  // Sync the Pricing dropdown whenever the modal opens:
  // - Opened via a Pricing card -> auto-selects Starter / Business / Professional
  // - Opened via normal Start Your Project / Build Your Website -> leaves Pricing unselected
  useEffect(() => {
    if (open) {
      setPricingPlanId(initialPlanId);
      setError('');
      setWhatsappHref(null);
      setSubmittedPlan(null);
    }
  }, [open, initialPlanId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const validateForm = (): PricingPlan | null => {
    if (!name.trim()) {
      setError('Please enter your name.');
      return null;
    }
    if (!websiteType) {
      setError('Please select your type of website.');
      return null;
    }
    if (!selectedPlan) {
      setError('Please select a pricing plan.');
      return null;
    }
    setError('');
    return selectedPlan;
  };

  const handleWhatsAppSubmit = (e: FormEvent) => {
    e.preventDefault();

    // Prevent duplicate submission if already dispatched
    if (whatsappHref) return;

    const validPlan = validateForm();
    if (!validPlan) return;

    const formattedMessage = buildEnquiryWhatsAppMessage({
      name,
      websiteType,
      plan: validPlan,
      details,
    });
    const url = getWhatsAppUrl(formattedMessage);
    setSubmittedPlan(validPlan);
    setWhatsappHref(url);

    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/82 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[28px] border border-[#8EC5FC]/28 bg-[#070910]/95 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_28px_90px_rgba(0,0,0,0.92),0_0_45px_rgba(142,197,252,0.12)]"
          >
            {/* Prominent Official Logo & CreateWebStack Branding */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="flex items-center gap-3.5 sm:gap-4">
                <BrandLogo size="md" />
                <div>
                  <p className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                    CreateWebStack
                  </p>
                  <h2
                    id="enquiry-modal-title"
                    className="mt-0.5 text-sm sm:text-base font-medium glacier-copy"
                  >
                    Build Your Website
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close enquiry form"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-zinc-300 hover:border-[#8EC5FC]/60 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {whatsappHref ? (
              <div className="py-8 text-center space-y-5">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366]/15 border border-[#25D366]/50 text-[#25D366]">
                  <Check className="h-6 w-6" />
                </div>

                <div className="space-y-2 max-w-md mx-auto">
                  <h3 className="font-display text-2xl font-bold text-white">
                    Opening WhatsApp
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Your prefilled enquiry for the{' '}
                    <span className="text-white font-medium">
                      {submittedPlan?.planName} plan ({submittedPlan?.price})
                    </span>{' '}
                    is ready to send to CreateWebStack. Tap below if WhatsApp did not open
                    automatically.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] hover:bg-[#20BD5A] px-6 py-3.5 text-xs font-bold tracking-wider uppercase text-white transition-colors whitespace-nowrap"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    <span>Open WhatsApp Chat</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-zinc-200 hover:border-white hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleWhatsAppSubmit}
                className="mt-6 space-y-4 sm:space-y-5"
                noValidate
              >
                {/* FIELD 1 — YOUR NAME (Required) */}
                <div>
                  <label
                    htmlFor="enquiry-name"
                    className="block text-xs font-semibold tracking-wide text-zinc-200 mb-2"
                  >
                    Your Name <span className="text-[#8EC5FC]">*</span>
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-[14px] border border-[#8EC5FC]/24 bg-black/75 px-4 py-3.5 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#8EC5FC] focus:outline-none transition-colors"
                  />
                </div>

                {/* FIELD 2 — WHAT'S YOUR TYPE OF WEBSITE? (Required) */}
                <div>
                  <label
                    htmlFor="enquiry-type"
                    className="block text-xs font-semibold tracking-wide text-zinc-200 mb-2"
                  >
                    What&apos;s your type of website? <span className="text-[#8EC5FC]">*</span>
                  </label>
                  <select
                    id="enquiry-type"
                    required
                    value={websiteType}
                    onChange={(e) => setWebsiteType(e.target.value)}
                    className="w-full rounded-[14px] border border-[#8EC5FC]/24 bg-[#090B12] px-4 py-3.5 text-base sm:text-sm text-white focus:border-[#8EC5FC] focus:outline-none transition-colors"
                  >
                    {WEBSITE_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#090B12] text-white">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* FIELD 3 — PRICING (Required — Auto-populated from Pricing Card or User-selected) */}
                <div>
                  <label
                    htmlFor="enquiry-pricing"
                    className="block text-xs font-semibold tracking-wide text-zinc-200 mb-2"
                  >
                    Pricing <span className="text-[#8EC5FC]">*</span>
                  </label>
                  <select
                    id="enquiry-pricing"
                    required
                    value={pricingPlanId}
                    onChange={(e) => setPricingPlanId(e.target.value)}
                    className={`w-full rounded-[14px] border bg-[#090B12] px-4 py-3.5 text-base sm:text-sm focus:border-[#8EC5FC] focus:outline-none transition-colors ${
                      pricingPlanId
                        ? 'border-[#8EC5FC]/45 text-white'
                        : 'border-[#8EC5FC]/24 text-zinc-400'
                    }`}
                  >
                    <option value="" disabled className="bg-[#090B12] text-zinc-400">
                      Select a pricing plan
                    </option>
                    {PRICING_PLANS.map((plan) => (
                      <option
                        key={plan.id}
                        value={plan.id}
                        className="bg-[#090B12] text-white"
                      >
                        {plan.dropdownLabel}
                      </option>
                    ))}
                  </select>
                </div>

                {/* FIELD 4 — TELL US ABOUT YOUR WEBSITE (Optional) */}
                <div>
                  <label
                    htmlFor="enquiry-details"
                    className="block text-xs font-semibold tracking-wide text-zinc-200 mb-2"
                  >
                    Tell us about your website{' '}
                    <span className="font-normal text-zinc-500">(Optional)</span>
                  </label>
                  <textarea
                    id="enquiry-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share your business, ideas, website requirements, or additional details..."
                    className="w-full rounded-[14px] border border-[#8EC5FC]/24 bg-black/75 px-4 py-3 text-base sm:text-sm text-white placeholder:text-zinc-500 focus:border-[#8EC5FC] focus:outline-none resize-none transition-colors"
                  />
                </div>

                {error && (
                  <p
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-300 leading-relaxed"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                {/* SUBMISSION ACTION — SEND TO WHATSAPP */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] hover:bg-[#20BD5A] px-6 py-4 text-xs sm:text-sm font-bold tracking-[0.12em] uppercase text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(37,211,102,0.28)] active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25D366]"
                  >
                    <WhatsAppIcon className="h-4.5 w-4.5 shrink-0" />
                    <span>SEND TO WHATSAPP</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
