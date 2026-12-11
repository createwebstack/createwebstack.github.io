import type { PricingPlan } from '../data/siteData';

/**
 * Configurable contact destinations for CreateWebStack.
 * Business WhatsApp number: +91 9703591860
 */
export const CONTACT_CONFIG = {
  brandName: 'CreateWebStack',
  whatsappNumber: '919703591860',
  whatsappDirectUrl: 'https://wa.me/919703591860',
  whatsappDefaultMessage:
    'Hello CreateWebStack, I would like to discuss building a website.',
  instagramUrl: 'https://www.instagram.com/createwebstack?gwpx=dTZ2MGpxMGo1NGRu',
  websiteUrl: import.meta.env.BASE_URL || '/',
  email: 'createwebstack@gmail.com',
  mailtoUrl: 'mailto:createwebstack@gmail.com',
} as const;

export function getWhatsAppUrl(customMessage?: string): string {
  const cleanNumber = CONTACT_CONFIG.whatsappNumber.replace(/[^\d]/g, '');
  const message = encodeURIComponent(
    customMessage || CONTACT_CONFIG.whatsappDefaultMessage
  );
  return `https://wa.me/${cleanNumber}?text=${message}`;
}

/**
 * Generates the prefilled WhatsApp message when a visitor submits the Build Your Website enquiry form.
 */
export function buildEnquiryWhatsAppMessage({
  name,
  websiteType,
  plan,
  details,
}: {
  name: string;
  websiteType: string;
  plan: PricingPlan;
  details?: string;
}): string {
  const lines = [
    'Hi CreateWebStack!',
    '',
    'I want a website for my business.',
    '',
    'Here are my details:',
    '',
    `Name: ${name.trim()}`,
    `Website Type: ${websiteType}`,
    `Selected Plan: ${plan.planName}`,
    `Price: ${plan.price} – ${plan.billingLabel}`,
  ];

  const trimmedDetails = details?.trim();
  if (trimmedDetails) {
    lines.push('', `My Requirements: ${trimmedDetails}`);
  }

  lines.push(
    '',
    "I'm interested in this plan and would like to discuss my website requirements.",
    '',
    'Please guide me through the next steps.'
  );

  return lines.join('\n');
}
