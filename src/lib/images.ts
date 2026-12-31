/**
 * Shared law-themed imagery.
 *
 * Generated on demand from the platform image service so no binary assets are
 * committed to the repo. Every URL is a plain string, so it works identically
 * on Netlify and Cloudflare (no provider-specific image CDN or runtime).
 */

type Size =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9';

function image(prompt: string, size: Size = 'landscape_16_9'): string {
  return (
    'https://core-normal.trae.ai/api/ide/v1/text_to_image?image_size=' +
    size +
    '&prompt=' +
    encodeURIComponent(prompt)
  );
}

const grade =
  'deep navy blue and royal blue tones, warm gold accents, elegant professional, cinematic architectural photography, high detail';

export const legalImages = {
  courtroom: image(`grand courtroom interior, judge's bench and rows of seating, ${grade}`),
  lawLibrary: image(`cinematic law library interior, tall shelves of legal books, brass scales of justice on a desk, ${grade}`),
  scalesOfJustice: image(`close-up of polished brass scales of justice on a dark desk, ${grade}`),
  judgesBench: image(`judge's wooden bench with a gavel and law books, ${grade}`),
  legalBooks: image(`stack of leather-bound law books on a wooden table, ${grade}`),
  courthouse: image(`classical courthouse architecture with tall columns at dusk, ${grade}`),
  gavel: image(`wooden judge's gavel on a sound block, dramatic lighting, ${grade}`),
  statue: image(`Lady Justice statue with scales, softly lit, ${grade}`),
  studyDesk: image(`law student study desk with notes, books and a laptop, ${grade}`),
  graduation: image(`graduation cap and rolled scroll on a law book, ${grade}`),
} as const;

export type LegalImage = keyof typeof legalImages;
