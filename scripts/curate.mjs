// Curated photo map: slot -> candidate id + crop (fractions l,t,w,h) -> 4:5 frame, gentle shared warm grade.
import sharp from 'sharp'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const dirs = ['candidates', 'cand2', 'cand3'].map(d => `src/assets/photos/${d}`);
const man = Object.assign({}, ...dirs.map(d => existsSync(`${d}/manifest.json`) ? JSON.parse(readFileSync(`${d}/manifest.json`, 'utf8')) : {}));
const where = id => dirs.find(d => existsSync(`${d}/${id}.jpg`));
const S = {
  'temple-gold-1': ['c172121317'], 'temple-gold-2': ['c157993884'], 'temple-gold-3': ['c100089349'], 'temple-gold-4': ['c100089348'], 'temple-gold-5': ['c58374038'], 'temple-gold-6': ['c58373217'],
  'rosewood-glam-1': ['c86631650'], 'rosewood-glam-2': ['c77888801'], 'rosewood-glam-3': ['c69907306', [.13,0,.74,1]], 'rosewood-glam-4': ['c99688658'], 'rosewood-glam-5': ['c47283694'], 'rosewood-glam-6': ['c58373905'],
  'peach-silk-1': ['c45543501'], 'peach-silk-2': ['c45544363'], 'peach-silk-3': ['c45544479', [.2,0,.533,1]], 'peach-silk-4': ['c20127962'], 'peach-silk-5': ['c18338691', [.15,0,.595,1]], 'peach-silk-6': ['c39254286'],
  'ivory-kohl-1': ['c100385005'], 'ivory-kohl-2': ['c100276157'], 'ivory-kohl-3': ['c100277058'], 'ivory-kohl-4': ['c100314806'], 'ivory-kohl-5': ['c86727796', [.15,0,.533,1]], 'ivory-kohl-6': ['c100385005', [.2,.4,.6,.5]],
  'veil-and-pearl-1': ['c28046119'], 'veil-and-pearl-2': ['c5978873'], 'veil-and-pearl-3': ['c2202249', [.3,0,.5,1]], 'veil-and-pearl-4': ['c11165452', [.1,0,.6,1]], 'veil-and-pearl-5': ['c28046119', [.3,.05,.5,.45]], 'veil-and-pearl-6': ['c5978873', [.2,.1,.6,.5]],
  'marigold-haldi-1': ['c130181721'], 'marigold-haldi-2': ['c204137002', [.23,0,.533,1]], 'marigold-haldi-3': ['c76319518'], 'marigold-haldi-4': ['c159928534', [0,0,.6,1]], 'marigold-haldi-5': ['c115343558'], 'marigold-haldi-6': ['c24401041', [.2,0,.55,1]],
  'process-1': ['c197940647'], 'process-2': ['c196834569', [.3,0,.6,1]], 'process-3': ['c100278811', [.4,0,.6,1]], 'process-4': ['c93271000', [.35,0,.5,1]], 'process-5': ['c2868831'], 'process-6': ['c76496378', [.25,0,.533,1]], 'process-7': ['c197150935', [.2,0,.55,1]],
  'detail-1': ['c102145754', [.2,0,.55,1]], 'detail-2': ['c102145751', [.25,0,.55,1]], 'detail-3': ['c40618781'], 'detail-4': ['c175294101'], 'detail-5': ['c92361129'], 'detail-6': ['c81916142', [.2,0,.55,1]],
};
mkdirSync('src/assets/photos', { recursive: true });
const used = {};
for (const [slot, [id, crop]] of Object.entries(S)) {
  const d = where(id); if (!d) { console.warn('missing', id); continue; }
  const img = sharp(`${d}/${id}.jpg`).rotate(); const m = await img.metadata();
  let p = img;
  if (crop) p = p.extract({ left: Math.round(crop[0]*m.width), top: Math.round(crop[1]*m.height), width: Math.round(crop[2]*m.width), height: Math.round(crop[3]*m.height) });
  const buf = await p.toBuffer();
  await sharp(buf).resize(1400, 1750, { fit: 'cover', position: sharp.strategy.attention })
    .modulate({ saturation: 0.96, brightness: 1.01 }).tint ? null : null;
  await sharp(buf).resize(1400, 1750, { fit: 'cover', position: sharp.strategy.attention })
    .modulate({ saturation: 0.95 }).linear(1.02, -2).jpeg({ quality: 82, mozjpeg: true }).toFile(`src/assets/photos/${slot}.jpg`);
  used[id] = man[id];
}
const credits = Object.values(used).filter(Boolean).map(v => ({ name: v.name, licence: v.licence, title: v.title, url: v.url, source: v.source }));
writeFileSync('src/content/credits.json', JSON.stringify(credits, null, 2));
console.log(Object.keys(S).length, 'slots,', credits.length, 'credits');
