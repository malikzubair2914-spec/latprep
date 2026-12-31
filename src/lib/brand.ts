/**
 * Brand configuration — SEO-optimised, white-labelable.
 *
 * Chosen identity: "LATPrep" (domain: latprep.pk)
 * Rationale (SEO):
 *  - Contains the exact primary keyword "LAT" that students search for.
 *  - Short, pronounceable, brandable and easy to share.
 *  - Pairs naturally with high-intent modifiers: "LAT test", "LAT preparation",
 *    "LAT mcqs", "LAT past papers", "LAT mock test", "HEC LAT syllabus".
 *  - The domain latprep.pk reinforces geo-relevance for Pakistan searches.
 *
 * Everything below is env-overridable (PUBLIC_BRAND_NAME, PUBLIC_SITE_URL, …)
 * so the platform can be white-labelled without code changes.
 */

const env = import.meta.env;

export const brand = {
  /** Display name used in the logo lockup and across the UI. */
  name: env.PUBLIC_BRAND_NAME || 'LATPrep',
  /** Compact mark for tight spots (favicons, avatars). */
  shortName: 'LP',
  /** Canonical domain (no protocol) — used in copy and structured data. */
  domain: 'latprep.pk',
  /** Primary SEO tagline / value proposition. */
  tagline: 'Free LAT Test Preparation',
  /** One-line positioning statement. */
  positioning: "Pakistan's structured Law Admission Test (LAT) preparation platform",
  /** Primary keyword cluster targeted site-wide. */
  primaryKeyword: 'LAT Test Preparation',
  keywords: [
    'LAT test preparation',
    'LAT preparation online',
    'HEC LAT syllabus',
    'LAT mock test',
    'LAT past papers',
    'LAT MCQs with answers',
    'Law Admission Test Pakistan',
    'LAT essay and personal statement',
    'free LAT practice test',
    'LAT online test 2026',
  ],
  contactEmail: 'support@latprep.pk',
  contactPhone: '+92 300 000 0000',
  address: 'Lahore, Punjab, Pakistan',
  social: {
    facebook: 'https://facebook.com/latprep',
    instagram: 'https://instagram.com/latprep',
    youtube: 'https://youtube.com/@latprep',
    x: 'https://x.com/latprep',
  },
  colors: {
    deepNavy: '#080F1F',
    navy: '#101A30',
    royalBlue: '#2F6BFF',
    royalBlueDeep: '#1F52E0',
    gold: '#E0A93F',
    goldLight: '#F2D38C',
    light: '#F5F7FC',
    white: '#FFFFFF',
  },
  /** Absolute site origin used for canonicals / OG / sitemap. */
  origin: (env.PUBLIC_SITE_URL || 'https://latprep.pk').replace(/\/$/, ''),
} as const;

export type Brand = typeof brand;
