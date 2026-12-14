/**
 * Contact + site settings. The ONLY place these values live.
 * Empty `instagram` / `email` => those links are not rendered anywhere.
 */
export const site = {
  whatsapp: '917010526681', // digits only, with country code 91
  instagram: '', // handle without @; empty = hidden
  email: '', // empty = hidden
  siteUrl: 'https://makeup-ashy.vercel.app/',
  sampleBy: 'Krishna Kumar',
} as const;

export const waHref = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
