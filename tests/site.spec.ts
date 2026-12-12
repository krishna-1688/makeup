import { test, expect, type Page } from '@playwright/test';
import { brand } from '../src/config/brand';

const hav = (a: any, b: any) => { const R = 6371, r = (d: number) => d * Math.PI / 180; const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

for (const [w, h] of [[390, 844], [1440, 900]]) {
  test(`no console errors at ${w}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); const errs: string[] = [];
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text())); p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto('/', { waitUntil: 'networkidle' });
    for (const u of ['/looks/temple-gold/', '/credits/', '/nope']) { await p.goto(u); }
    expect(errs.filter((e) => !/404/.test(e))).toEqual([]);
    await p.goto('/'); expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}

test('quiz yields a WhatsApp URL with the answers', async ({ page }) => {
  await page.goto('/');
  const pick = async (t: string) => page.locator('#quizBox .opt', { hasText: t }).click();
  await pick('Reception'); await pick('Pink'); await pick('Full glam'); await pick('Matte');
  const href = await page.locator('#qSend').getAttribute('href'); expect(href).toContain('https://wa.me/');
  const msg = decodeURIComponent(href!.split('text=')[1]);
  expect(msg).toContain('Ceremony: Reception'); expect(msg).toContain('Style: Full glam'); expect(msg).toContain('Finish: Matte'); expect(msg).toContain('Rosewood evening glam');
});

const cases = [
  { t: '07:30', fam: '2', hair: 'jadai', arrive: '1:45 AM', ready: '7:05 AM', early: true },
  { t: '10:30', fam: '0', hair: 'simple', arrive: '6:15 AM', ready: '10:05 AM', early: false },
  { t: '06:00', fam: '4', hair: 'elaborate', arrive: '10:45 PM', ready: '5:35 AM', early: true },
];
for (const c of cases) test(`planner ${c.t}/${c.fam}/${c.hair}`, async ({ page }) => {
  await page.goto('/');
  await page.locator('#pTime').fill(c.t); await page.locator('#pFam').selectOption(c.fam); await page.locator('#pHair').selectOption(c.hair);
  const items = await page.locator('#tl li').allInnerTexts();
  expect(items[0]).toContain(c.arrive); expect(items.find((i) => i.includes('camera-ready'))).toContain(c.ready);
  await expect(page.locator('#pNote')).toBeHidden({ timeout: 100 }).catch(() => {});
  expect(await page.locator('#pNote').isVisible()).toBe(c.early);
  expect(await page.locator('#pSend').getAttribute('href')).toContain(encodeURIComponent(c.arrive));
});

test('travel charge matches config', async ({ page }) => {
  await page.goto('/');
  const towns = { madurai: { lat: 9.9252, lng: 78.1198 }, chennai: { lat: 13.0827, lng: 80.2707 }, pudukkottai: { lat: 10.3797, lng: 78.8205 } };
  for (const [id, to] of Object.entries(towns)) {
    await page.locator('#tTown').selectOption(id);
    const km = Math.round(hav(brand.base, to) * 1.25); const ch = Math.round(Math.max(0, km - brand.travel.freeKm) * brand.travel.perKm * (brand.travel.roundTrip ? 2 : 1));
    await expect(page.locator('#tKm')).toHaveText(`${km} km`);
    if (ch) await expect(page.locator('#tCh')).toHaveText('₹' + ch.toLocaleString('en-IN')); else await expect(page.locator('#tCh')).toHaveText('Included');
  }
});

test('booked dates are blocked', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 24 && !(await page.locator('.cal-h span').innerText()).includes('January 2027'); i++) await page.locator('#cNext').click();
  const d = page.locator('.day[data-d="2027-01-15"]'); await expect(d).toBeDisabled(); await expect(d).toHaveClass(/booked/);
  await expect(page.locator('.day[data-d="2027-01-18"]')).toBeEnabled();
});

test('language toggle switches all translated strings', async ({ page }) => {
  await page.goto('/');
  const before = await page.$$eval('[data-t]', (els) => els.map((e) => [e.getAttribute('data-t'), e.innerHTML]));
  await page.locator('#lang').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  const after = await page.$$eval('[data-t]', (els) => els.map((e) => e.innerHTML));
  const same = before.filter((b, i) => b[1] === after[i]).map((b) => b[0]);
  expect(same, 'untranslated data-t keys').toEqual([]);
  expect(await page.locator('.card h3').first().innerText()).toMatch(/[஀-௿]/);
  await page.reload(); await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
});

test('reduced motion disables loader and pinning', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto('/', { waitUntil: 'networkidle' });
  expect(await p.evaluate(() => document.documentElement.classList.contains('loading'))).toBe(false);
  expect(await p.locator('.pin-spacer').count()).toBe(0);
  expect(await p.locator('.moment').first().isVisible()).toBe(true);
});

test('enquiry opens whatsapp with formatted message', async ({ page, context }) => {
  await page.goto('/');
  await page.locator('#eName').fill('Test Bride'); await page.locator('#ePhone').fill('9876543210'); await page.locator('#eNext').click();
  await page.locator('#eCity').fill('Trichy'); await page.locator('#eNext').click();
  const [pop] = await Promise.all([context.waitForEvent('page'), page.locator('#eNext').click()]);
  expect(decodeURIComponent(pop.url()).replace(/\+/g, ' ')).toContain('New enquiry from Test Bride');
});
