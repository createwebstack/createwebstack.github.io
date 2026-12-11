export interface ServiceCard {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface WhyCard {
  id: string;
  number: string;
  title: string;
  description: string;
}

export const SERVICES: ServiceCard[] = [
  {
    id: 'business-websites',
    number: '01',
    title: 'Business Websites',
    description:
      'Professional websites that help businesses build trust and grow online.',
  },
  {
    id: 'ecommerce-websites',
    number: '02',
    title: 'E-commerce Websites',
    description:
      'Online stores designed to showcase products and make selling simple.',
  },
  {
    id: 'custom-website-design',
    number: '03',
    title: 'Custom Website Design',
    description:
      "Tell us what you need. We'll design and build a website tailored to your vision, requirements, and business goals.",
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Design',
    description:
      'We create a modern visual direction based on your brand, ideas, and requirements.',
  },
  {
    number: '02',
    title: 'Development',
    description:
      'We build your website with responsive layouts, clean code, and a smooth user experience.',
  },
  {
    number: '03',
    title: 'Launch',
    description:
      'After final testing and approval, your website is ready to go live.',
  },
];

export interface WorkProject {
  id: string;
  number: string;
  name: string;
  category: string;
  description: string;
  url: string;
  displayHost: string;
}

export const WORK_PROJECTS: WorkProject[] = [
  {
    id: 'cn-nutrition-centre',
    number: '01',
    name: 'CN Nutrition Centre',
    category: 'Website Design & Development',
    description:
      'A nutrition and wellness website focused on personalized nutrition guidance, healthy lifestyle coaching, and body analysis.',
    url: 'https://cnnutritioncenter.github.io/',
    displayHost: 'cnnutritioncenter.github.io',
  },
  {
    id: 'sapwithsai',
    number: '02',
    name: 'SAPwithSAI',
    category: 'Website Design & Development',
    description:
      'An SAP learning platform featuring SAP SuccessFactors Employee Central, SAP CPI learning resources, practical project scenarios, and interview preparation.',
    url: 'https://sapwithsai.github.io/index.html',
    displayHost: 'sapwithsai.github.io',
  },
];

export const WHY_CARDS: WhyCard[] = [
  {
    id: 'premium-designs',
    number: '01',
    title: 'Premium Designs',
    description:
      'Modern visual experiences that make your brand stand out.',
  },
  {
    id: 'mobile-ready',
    number: '02',
    title: 'Mobile Ready',
    description:
      'Designed to work beautifully across mobile, tablet, and desktop.',
  },
  {
    id: 'performance',
    number: '03',
    title: 'Performance',
    description:
      'Fast, smooth, and optimized website experiences.',
  },
  {
    id: 'personal-support',
    number: '04',
    title: 'Personal Support',
    description:
      'Clear communication and support throughout your project.',
  },
];

export interface PricingPlan {
  id: 'starter' | 'business' | 'professional';
  heading: string;
  planName: string;
  price: string;
  billingLabel: string;
  dropdownLabel: string;
  description: string;
  features: string[];
  buttonLabel: string;
  featured?: boolean;
  badge?: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    heading: 'STARTER',
    planName: 'Starter',
    price: '₹9,999',
    billingLabel: 'One time',
    dropdownLabel: 'Starter — ₹9,999',
    description: 'A one-page website to get you online fast.',
    features: [
      'One page with your services',
      'Call and WhatsApp buttons',
      'Works on every phone',
    ],
    buttonLabel: 'CHOOSE STARTER',
  },
  {
    id: 'business',
    heading: 'BUSINESS',
    planName: 'Business',
    price: '₹15,999',
    billingLabel: 'One time',
    dropdownLabel: 'Business — ₹15,999',
    description: 'Everything a local business needs to get customers.',
    features: [
      'Up to 5 pages',
      'Booking or inquiry form',
      'Google Maps and reviews section',
      'Basic Google Search setup',
    ],
    buttonLabel: 'CHOOSE BUSINESS',
    featured: true,
    badge: 'MOST CHOSEN',
  },
  {
    id: 'professional',
    heading: 'PROFESSIONAL',
    planName: 'Professional',
    price: 'Starting at ₹24,999',
    billingLabel: 'One time',
    dropdownLabel: 'Professional — Starting at ₹24,999',
    description: 'For businesses that want to sell or serve more people.',
    features: [
      'Everything included in the Business plan',
      'UI/UX design with smooth animations',
      'Online product and store functionality',
      'Multiple language support',
      'Photo gallery and offers section',
    ],
    buttonLabel: 'CHOOSE PROFESSIONAL',
  },
];

export const WEBSITE_TYPES = [
  'Business Website',
  'E-commerce Website',
  'Portfolio Website',
  'Personal Website',
  'Other',
] as const;

export const NAV_ITEMS = [
  { label: 'Home', href: '#home', sectionId: 'home' },
  { label: 'Services', href: '#services', sectionId: 'services' },
  { label: 'Our Process', href: '#process', sectionId: 'process' },
  { label: 'Our Work', href: '#work', sectionId: 'work' },
  { label: 'Pricing', href: '#pricing', sectionId: 'pricing' },
] as const;
