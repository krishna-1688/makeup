import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const bi = z.object({ en: z.string(), ta: z.string() });
const json = (base: string) => glob({ pattern: '**/*.json', base: `./src/content/${base}` });

export const collections = {
  looks: defineCollection({
    loader: json('looks'),
    schema: z.object({
      name: bi,
      ceremony: z.enum(['muhurtham', 'reception', 'engagement', 'nikah', 'church', 'haldi-mehendi']),
      finish: z.enum(['dewy', 'satin', 'matte']),
      style: z.enum(['natural', 'soft-glam', 'full-glam']),
      longevity: z.string(),
      tags: z.array(z.string()).length(3),
      used: z.array(z.string()),
      hero: z.string(),
      gallery: z.array(z.string()).min(5).max(8),
      colourFamilies: z.array(z.string()),
      order: z.number(),
    }),
  }),
  packages: defineCollection({
    loader: json('packages'),
    schema: z.object({
      name: bi, key: z.enum(['muhurtham', 'reception', 'engagement', 'family']),
      blurb: bi, includes: z.array(z.string()), order: z.number(),
    }),
  }),
  faqs: defineCollection({
    loader: json('faqs'),
    schema: z.object({ q: bi, a: bi, order: z.number() }),
  }),
  testimonials: defineCollection({
    loader: json('testimonials'),
    schema: z.object({ name: z.string(), place: z.string(), text: bi, order: z.number() }),
  }),
  bookedDates: defineCollection({
    loader: json('bookedDates'),
    schema: z.object({ dates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)) }),
  }),
  serviceAreas: defineCollection({
    loader: json('serviceAreas'),
    schema: z.object({
      name: bi, lat: z.number(), lng: z.number(),
    }),
  }),
};
