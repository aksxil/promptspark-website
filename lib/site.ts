/** Site-wide constants. Everything here is public. This site uses no secrets or environment keys. */
export const SITE = {
  name: 'PromptSpark',
  tagline: 'Discover. Copy. Create.',
  description:
    'PromptSpark is an Android app with a curated library of AI prompts. Browse 196 prompts in 11 categories, fill in the blanks, and copy them into the AI tools you already use.',
  /** The deployed Cloudflare Pages address. (promptspark.pages.dev belongs to an unrelated site: never use it.) */
  url: 'https://promptspark-website.pages.dev',
  developer: 'Aksxil Studios',
  supportEmail: 'aksx3u@gmail.com',
  androidPackage: 'in.aksxil.promptspark',
  /** Public Google Play listing (the app is live). */
  playStoreUrl: 'https://play.google.com/store/apps/details?id=in.aksxil.promptspark',
  locale: 'en_IN',
  /** Effective date for the legal pages (Privacy, Terms, Data deletion): updated for Pro, RevenueCat and online content. */
  legalUpdated: '6 December 2026',
  legalUpdatedIso: '2026-12-06',
} as const;

export const NAV = [
  { href: '/features/', label: 'Features' },
  { href: '/categories/', label: 'Categories' },
  { href: '/about/', label: 'About' },
  { href: '/support/', label: 'Support' },
] as const;

export const LEGAL_NAV = [
  { href: '/privacy/', label: 'Privacy Policy' },
  { href: '/terms/', label: 'Terms and Conditions' },
  { href: '/data-deletion/', label: 'Data deletion' },
] as const;
