#!/usr/bin/env node
/**
 * Fetch free-licence candidate photos from Unsplash and/or Pexels.
 * Candidates land in src/assets/photos/candidates/ with a credits manifest.
 * Curate by eye, then run `node scripts/curate.mjs` (moves keepers, writes src/content/credits.json).
 *
 *   UNSPLASH_ACCESS_KEY=... PEXELS_API_KEY=... node scripts/fetch-photos.mjs [--per=6]
 */
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const U = process.env.UNSPLASH_ACCESS_KEY;
const P = process.env.PEXELS_API_KEY;
if (!U && !P) {
  console.error(`\nNo photo API key found. Add at least one:\n
  UNSPLASH_ACCESS_KEY  (free: https://unsplash.com/developers, create an app)
  PEXELS_API_KEY       (free: https://www.pexels.com/api/)\n
PowerShell:  $env:UNSPLASH_ACCESS_KEY="your_key"; node scripts/fetch-photos.mjs\n`);
  process.exit(1);
}

const per = Number((process.argv.find((a) => a.startsWith('--per=')) || '--per=8').split('=')[1]);
const QUERIES = [
  'indian bride makeup', 'south indian bride', 'tamil bride', 'kanjeevaram saree bride',
  'bridal makeup closeup eyes', 'indian bride portrait jewellery', 'jasmine flowers hair bride',
  'bride getting ready india', 'makeup artist applying makeup', 'makeup brushes flatlay',
  'indian reception bride glam', 'muslim bride india', 'christian bride india', 'mehendi bride',
  'bride portrait natural light',
];

const out = 'src/assets/photos/candidates';
await mkdir(out, { recursive: true });
const manifestPath = path.join(out, 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : {};
const slug = (s) => s.replace(/[^a-z0-9]+/gi, '-').toLowerCase();

async function download(url, file) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${r.status}`);
  await writeFile(file, Buffer.from(await r.arrayBuffer()));
}

async function unsplash(q) {
  const u = new URL('https://api.unsplash.com/search/photos');
  u.search = new URLSearchParams({ query: q, per_page: String(per), orientation: 'portrait', content_filter: 'high' });
  const r = await fetch(u, { headers: { Authorization: `Client-ID ${U}`, 'Accept-Version': 'v1' } });
  if (!r.ok) throw new Error(`unsplash ${r.status}`);
  const { results } = await r.json();
  for (const p of results) {
    if (p.premium || p.plus || p.asset_type === 'plus') continue; // skip Unsplash+
    const id = `u-${p.id}`;
    if (manifest[id]) continue;
    const file = path.join(out, `${id}.jpg`);
    const raw = new URL(p.urls.raw);
    raw.searchParams.set('w', '2400'); raw.searchParams.set('fm', 'jpg'); raw.searchParams.set('q', '85');
    await download(raw, file);
    // Unsplash API guideline: trigger the download endpoint when a photo is used.
    fetch(p.links.download_location, { headers: { Authorization: `Client-ID ${U}` } }).catch(() => {});
    manifest[id] = {
      file: path.basename(file), source: 'Unsplash', query: q, alt: p.alt_description || '',
      name: p.user.name, profile: `${p.user.links.html}?utm_source=mitra_template&utm_medium=referral`,
      url: `${p.links.html}?utm_source=mitra_template&utm_medium=referral`,
    };
    console.log('+', id, q);
  }
}

async function pexels(q) {
  const u = new URL('https://api.pexels.com/v1/search');
  u.search = new URLSearchParams({ query: q, per_page: String(per), orientation: 'portrait' });
  const r = await fetch(u, { headers: { Authorization: P } });
  if (!r.ok) throw new Error(`pexels ${r.status}`);
  const { photos } = await r.json();
  for (const p of photos) {
    const id = `p-${p.id}`;
    if (manifest[id]) continue;
    const file = path.join(out, `${id}.jpg`);
    await download(`${p.src.original}?auto=compress&cs=tinysrgb&h=2400`, file);
    manifest[id] = {
      file: path.basename(file), source: 'Pexels', query: q, alt: p.alt || '',
      name: p.photographer, profile: p.photographer_url, url: p.url,
    };
    console.log('+', id, q);
  }
}

for (const q of QUERIES) {
  for (const [on, fn] of [[U, unsplash], [P, pexels]]) {
    if (!on) continue;
    try { await fn(q); } catch (e) { console.warn(`! ${q}: ${e.message}`); }
    await new Promise((r) => setTimeout(r, 400));
  }
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
}
console.log(`\nDone. ${Object.keys(manifest).length} candidates in ${out}. Review them, then curate.`);
