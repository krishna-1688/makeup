#!/usr/bin/env node
// Keyless fallback: openly licensed photos from Wikimedia Commons (CC0 / PD / CC BY / CC BY-SA only).
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
const UA = { 'User-Agent': 'MitraTemplate/1.0 (bridal portfolio demo)' };
const out = process.env.OUT || 'src/assets/photos/candidates';
await mkdir(out, { recursive: true });
const Q = process.env.QS ? process.env.QS.split('|') : [
  'tamil bride','south indian bride'];
const ok = (l='') => /^(cc0|pd|public domain|cc[- ]by(-sa)?[- ]\d)/i.test(l.trim()) && !/nc|nd/i.test(l);
const strip = (s='') => s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const manifest = {};
for (const q of Q) {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  u.search = new URLSearchParams({ action:'query', format:'json', generator:'search', gsrnamespace:'6', gsrsearch:`${q} filetype:bitmap`, gsrlimit:'25', prop:'imageinfo', iiprop:'url|size|extmetadata', iiurlwidth:'1800' });
  const j = await (await fetch(u, { headers: UA })).json();
  for (const p of Object.values(j.query?.pages ?? {})) {
    const i = p.imageinfo?.[0]; if (!i) continue;
    const m = i.extmetadata ?? {}; const lic = m.LicenseShortName?.value ?? '';
    if (!ok(lic) || i.width < 1400 || i.height < 1000 || !/\.jpe?g$/i.test(p.title)) continue;
    const id = 'c' + p.pageid; if (manifest[id]) continue;
    try {
      const r = await fetch(i.thumburl, { headers: UA }); if (!r.ok) throw new Error(r.status);
      await writeFile(path.join(out, id + '.jpg'), Buffer.from(await r.arrayBuffer()));
      manifest[id] = { file: id + '.jpg', source: 'Wikimedia Commons', query: q, title: p.title.replace('File:',''), name: strip(m.Artist?.value) || 'Unknown', licence: lic, url: i.descriptionurl, w: i.width, h: i.height };
      console.log('+', id, lic, q);
    } catch (e) { console.warn('!', id, e.message); }
    await new Promise(r => setTimeout(r, 1200));
  }
}
await writeFile(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(Object.keys(manifest).length, 'candidates');
