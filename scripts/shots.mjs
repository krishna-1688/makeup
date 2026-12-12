import { chromium } from '@playwright/test';
const base = process.env.BASE || 'http://localhost:4321';
const b = await chromium.launch();
for (const [w, h, tag] of [[390, 844, 'm'], [1440, 900, 'd']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 500, isMobile: w < 500 });
  const p = await ctx.newPage(); const errs = [];
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(base, { waitUntil: 'networkidle' }); await p.waitForTimeout(1800);
  await p.screenshot({ path: `.scratch/shots/${tag}-hero.png` });
  const ids = ['looks', 'light', 'quiz', 'planner', 'packages', 'travel', 'date', 'hygiene', 'love', 'faq', 'enquiry'];
  for (const id of ids) { await p.evaluate((i) => document.getElementById(i).scrollIntoView(), id); await p.waitForTimeout(1300); await p.screenshot({ path: `.scratch/shots/${tag}-${id}.png` }); }
  // story at several progress points
  const top = await p.evaluate(() => document.getElementById('story').getBoundingClientRect().top + scrollY);
  const len = await p.evaluate(() => document.querySelector('.pin-spacer')?.offsetHeight ?? 0);
  for (const f of [0.02, 0.35, 0.7, 0.98]) { await p.evaluate((y) => scrollTo(0, y), top + (len - h) * f); await p.waitForTimeout(1200); await p.screenshot({ path: `.scratch/shots/${tag}-story-${Math.round(f * 100)}.png` }); }
  const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log(tag, 'overflowX', ov, 'errors', JSON.stringify(errs));
  await ctx.close();
}
await b.close();
