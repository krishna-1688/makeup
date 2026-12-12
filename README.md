# Mitra: bridal makeup artist site template (Astro 5)

## Re-skin in 60 minutes
1. **Photos**: put 4:5 portraits in `src/assets/photos/` named `<look>-1..6.jpg`, `process-1..7.jpg`, `detail-1..6.jpg`.
   Edit looks in `src/content/looks/*.json` (name, ceremony, finish, tags, products). Delete `src/content/credits.json` entries for sample photos.
   Sample photos came from Wikimedia Commons: `node scripts/fetch-commons.mjs` then `node scripts/curate.mjs`.
   With keys: `UNSPLASH_ACCESS_KEY` / `PEXELS_API_KEY` + `node scripts/fetch-photos.mjs`.
2. **Brand**: edit `src/config/brand.ts` (name, signature, city, `base` coordinates, `whatsappDigits`, email, instagram, prices, travel fee, early-morning rule, planner minutes, accent colour). Booked dates: `src/content/bookedDates/*.json`. Towns: `src/content/serviceAreas/`.
3. **Build and deploy**: `npm run build`, then `vercel --prod` (or drag `dist/` onto Vercel Drop). Set `site` in `astro.config.mjs`.

Commands: `npm run dev`, `npm run build`, `npx playwright test`.
Set `sampleMode: false` and add real before/after images to use the slider component.
Tamil strings: `src/scripts/i18n.ts` (keyed by the English text).
