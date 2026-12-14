import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { planMorning, travelEstimate, pickLook, packageFor, waUrl, ymd, type Hair } from '../lib/logic';
import { TA } from './i18n';

gsap.registerPlugin(ScrollTrigger);
const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T;
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll(s)] as T[];
const D = JSON.parse($('#data').textContent!);
D.sampleBy = 'Krishna Kumar';
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const mobile = () => innerWidth < 900;
if (reduce) root.classList.add('reduce');
const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} } };
export const track = (event: string, props: Record<string, unknown> = {}) => { (window as any).__track?.(event, props); };

/* ---------- i18n ---------- */
let lang = store.get('mitra-lang') === 'ta' ? 'ta' : 'en';
const orig = new WeakMap<HTMLElement, string>();
const t = (s: string) => (lang === 'ta' ? TA[s] ?? s : s);
function applyLang() {
  root.lang = lang;
  $$('[data-t]').forEach((el) => { if (!orig.has(el)) orig.set(el, el.innerHTML); const k = el.dataset.t!; el.innerHTML = lang === 'ta' && TA[k] ? TA[k] : orig.get(el)!; });
  $$('[data-en]').forEach((el) => { el.textContent = lang === 'ta' ? el.dataset.ta! : el.dataset.en!; });
  $('#lang').textContent = lang === 'ta' ? 'English' : 'தமிழ்';
  renderQuiz(); renderPlan(); renderCal(); updateTravel(); updatePkgDesc();
}
$('#lang').addEventListener('click', () => { lang = lang === 'ta' ? 'en' : 'ta'; store.set('mitra-lang', lang); applyLang(); track('lang', { lang }); });

/* ---------- loader + hero ---------- */
const heroBulbs = $$('#mirror .bulb');
function lightHero(delay = 0) { heroBulbs.forEach((b, i) => setTimeout(() => b.classList.add('on'), delay + (reduce ? 0 : i * 18))); }
function revealHero() { $('#heroArch').classList.add('in'); $$('.hero .rise').forEach((r) => r.classList.add('in')); lightHero(200); }
if (root.classList.contains('loading') && !reduce) {
  const lb = $$('#loader .bulb'); lb.forEach((b, i) => setTimeout(() => b.classList.add('on'), i * 18));
  setTimeout(() => { $('#loader').classList.add('out'); root.classList.remove('loading'); store.set('mitra-seen', '1'); revealHero(); }, 850);
} else { root.classList.remove('loading'); requestAnimationFrame(revealHero); }

if (!touch && !reduce) {
  const hero = $('#top'), svg = $('#mirror svg');
  hero.addEventListener('pointermove', (e) => {
    const r = svg.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 130;
    heroBulbs.forEach((b) => { const d = Math.hypot(+b.getAttribute('cx')! - x, +b.getAttribute('cy')! - y); b.classList.toggle('hot', d < 14); });
  });
}
$('.bulb.hot') || null;

/* ---------- smooth scroll ---------- */
let lenis: Lenis | null = null;
if (!touch && !reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000)); gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const h = a.getAttribute('href')!; if (h.length > 1 && $(h)) { e.preventDefault(); lenis!.scrollTo(h); } }));
}

/* ---------- scroll progress bulbs ---------- */
const prog = $$('.progress i');
const setProg = () => { const p = scrollY / Math.max(1, document.body.scrollHeight - innerHeight); const n = Math.round(p * prog.length); prog.forEach((el, i) => el.classList.toggle('on', i < n)); };
const topbar = $('.top');
function theme() { const s = document.elementsFromPoint(innerWidth / 2, 46).map((e) => e.closest('section, footer')).find(Boolean) as HTMLElement | null; if (!s) return;
  let light = !(s.classList.contains('night') || s.classList.contains('hero') || s.tagName === 'FOOTER');
  if (s.classList.contains('story')) light = s.style.color.replace(/\s/g, '').includes('28,22,20') || s.style.color === 'rgb(28, 22, 20)';
  topbar.classList.toggle('light', light); }
addEventListener('scroll', () => { setProg(); theme(); }, { passive: true }); setProg(); theme();

/* ---------- reveals ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15 });
$$('.blend:not(.moment .blend):not(#heroArch), .rise:not(.hero .rise), .drape').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

/* ---------- looks filter + tilt ---------- */
const chips = $$('.chip');
chips.forEach((c) => c.addEventListener('click', () => { chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c))); const f = c.dataset.f; $$('.card').forEach((card) => { card.hidden = f !== 'all' && card.dataset.c !== f; }); $('#rail').scrollTo({ left: 0 }); track('filter', { f }); }));
if (!reduce && !touch) $$('.card').forEach((c) => {
  c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(700px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
  c.addEventListener('pointerleave', () => (c.style.transform = ''));
});
if (!reduce && touch && 'DeviceOrientationEvent' in window) addEventListener('deviceorientation', (e) => { const g = Math.max(-12, Math.min(12, (e.gamma ?? 0) / 3)); $$('.card').forEach((c) => (c.style.transform = `perspective(700px) rotateY(${g}deg)`)); }, { passive: true });

/* ---------- Muhurtham Morning ---------- */
const moments = $$('.moment'), edge = $$('#edge i'), N = moments.length;
const hHand = $('#hHand'), mHand = $('#mHand');
const dawn = ['#2A2F3A', '#5B4A55', '#C98B6B', '#F3E7D7'];
const story = $('#story');
let cur = -1;
function setMoment(i: number) { if (i === cur) return; cur = i; moments.forEach((m, k) => { m.classList.toggle('on', k === i); if (k === i) $('.blend', m).classList.add('in'); }); edge.forEach((e, k) => e.classList.toggle('on', k <= i)); }
function setClock(p: number) { const mins = 210 + 210 * p; mHand.setAttribute('transform', `rotate(${(mins % 60) * 6} 50 50)`); hHand.setAttribute('transform', `rotate(${((mins / 60) % 12) * 30} 50 50)`); }
if (reduce) { root.classList.add('static'); story.style.background = 'var(--sandal)'; story.style.color = 'var(--kajal)'; moments.forEach((m) => $('.blend', m).classList.add('in')); }
else {
  const mm = gsap.matchMedia();
  mm.add('(max-width: 899px)', () => build(0.6)); mm.add('(min-width: 900px)', () => build(0.9));
  function build(per: number) {
    setMoment(0);
    const st = ScrollTrigger.create({ trigger: '#pin', start: 'top top', end: () => `+=${Math.round(innerHeight * per * N)}`, pin: true, scrub: true, onUpdate(self) {
      const p = self.progress; setMoment(Math.min(N - 1, Math.floor(p * N * 0.9999))); setClock(p);
      const c = gsap.utils.interpolate(dawn, p) as string; story.style.background = c; story.style.color = p > 0.62 ? '#1C1614' : '#FBF8F1';
    } });
    return () => st.kill();
  }
}

/* ---------- light test ---------- */
const MODES: Record<string, [string, string]> = {
  day: ['none', 'transparent'],
  mandapam: ['sepia(.38) saturate(1.25) hue-rotate(-10deg) brightness(.96)', 'linear-gradient(180deg,#ffb52e55,#ff8a0033)'],
  flash: ['brightness(1.2) contrast(1.18) saturate(.82)', 'radial-gradient(circle at 50% 35%,#ffffffaa,#ffffff00 60%)'],
  night: ['brightness(.62) contrast(1.18) saturate(1.1) hue-rotate(12deg)', 'linear-gradient(180deg,#3a2c7a88,#b3267a55)'],
};
$$('.lt-mode button').forEach((b) => b.addEventListener('click', () => {
  $$('.lt-mode button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  const [f, ov] = MODES[b.dataset.m!]; $('.lt-img').style.setProperty('--f', f); $('#ltov').style.background = ov; track('light', { m: b.dataset.m });
}));

/* ---------- quiz ---------- */
const CER: Record<string, string> = { muhurtham: 'Muhurtham', reception: 'Reception', engagement: 'Engagement', nikah: 'Nikah', church: 'Church wedding', 'haldi-mehendi': 'Haldi / Mehendi' };
const STEPS: { q: string; k: string; o: [string, string][] }[] = [
  { q: 'Which ceremony?', k: 'ceremony', o: Object.entries(CER) },
  { q: 'Your outfit colour family?', k: 'colour', o: [['red', 'Red / maroon'], ['pink', 'Pink / peach'], ['green', 'Green'], ['yellow', 'Yellow / gold'], ['white', 'White / ivory'], ['blue', 'Blue / purple']] },
  { q: 'Your style?', k: 'style', o: [['natural', 'Natural'], ['soft-glam', 'Soft glam'], ['full-glam', 'Full glam']] },
  { q: 'Your finish?', k: 'finish', o: [['dewy', 'Dewy'], ['satin', 'Satin'], ['matte', 'Matte']] },
];
const qa: Record<string, string> = {}; let qs = 0;
const label = (k: string, v: string) => STEPS.find((s) => s.k === k)!.o.find((o) => o[0] === v)![1];
function renderQuiz() {
  const box = $('#quizBox'); const dots = (n: number) => `<div class="dots">${STEPS.map((_, i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;
  if (qs < STEPS.length) {
    const s = STEPS[qs]; box.innerHTML = `<div class="q">${dots(qs)}<h3>${t(s.q)}</h3><div class="opts">${s.o.map(([v, l]) => `<button class="opt" type="button" data-v="${v}">${t(l)}</button>`).join('')}</div></div>`;
    $$('.opt', box).forEach((b) => b.addEventListener('click', () => { qa[s.k] = b.dataset.v!; qs++; track('quiz_step', { step: qs }); renderQuiz(); }));
  } else {
    const look = pickLook(D.looks, qa as any); const pkgKey = packageFor(qa.ceremony); const price = D.brand.prices[pkgKey].hd;
    const card = $(`[data-look="${look.id}"]`).cloneNode(true) as HTMLElement; card.hidden = false;
    const msg = `Hi ${D.brand.artist}! I took the "Find your look" quiz.\nCeremony: ${CER[qa.ceremony]}\nOutfit colour: ${label('colour', qa.colour)}\nStyle: ${label('style', qa.style)}\nFinish: ${label('finish', qa.finish)}\nRecommended look: ${look.name}\nPackage: ${pkgKey}\nCan we talk?`;
    box.innerHTML = `<div class="res">${dots(4)}${card.outerHTML}<div style="text-align:center"><span class="label">${t('Your look')}</span><h3>${look.name}</h3><p class="tiny">${t('Suggested package')}: ${pkgKey} · ${t('Starting from')} ₹${price.toLocaleString('en-IN')}</p></div><div class="btns" style="justify-content:center"><a class="btn primary" id="qSend" target="_blank" rel="noopener" href="${waUrl(msg, D.brand.digits)}">${t('Send my look on WhatsApp')}</a><button class="btn ghost" type="button" id="qAgain">${t('Start again')}</button></div></div>`;
    $('#qAgain').addEventListener('click', () => { qs = 0; renderQuiz(); }); track('quiz_done', { look: look.id });
  }
}

/* ---------- planner ---------- */
function renderPlan() {
  const r = planMorning({ muhurtham: ($('#pTime') as HTMLInputElement).value || '07:30', family: +($('#pFam') as HTMLSelectElement).value, hair: ($('#pHair') as HTMLSelectElement).value as Hair });
  $('#tl').innerHTML = r.steps.map((s) => `<li><b>${s.time}</b>${t(s.label.replace(/\(.*\)/, '').trim()) || s.label}${s.key === 'family' ? ` ${s.label.match(/\(.*\)/)?.[0] ?? ''}` : ''}</li>`).join('');
  const n = $('#pNote'); n.hidden = !r.early; n.textContent = r.early ? `${r.note} (+₹${r.surcharge.toLocaleString('en-IN')})` : '';
  const city = D.areas.find((a: any) => a.id === ($('#pCity') as HTMLSelectElement).value);
  const msg = `Hi ${D.brand.artist}! Please plan my morning.\nCeremony: ${CER[($('#pCer') as HTMLSelectElement).value]}\nVenue city: ${city.name.en}\nMuhurtham: ${r.steps.at(-1)!.time}\n\n${r.steps.map((s) => `${s.time} - ${s.label}`).join('\n')}${r.early ? `\n\nNote: ${r.note}` : ''}`;
  ($('#pSend') as HTMLAnchorElement).href = waUrl(msg, D.brand.digits);
}
$('#plan').addEventListener('input', () => { renderPlan(); track('planner'); });
$('#plan').addEventListener('submit', (e) => e.preventDefault());

/* ---------- packages ---------- */
let kind: 'hd' | 'airbrush' = 'hd';
const KD = { hd: 'HD: a skin-like, camera-ready finish applied by hand. Great for most skins.', airbrush: 'Airbrush: a fine mist of makeup for a weightless, flawless finish that suits long, humid events.' };
function updatePkgDesc() { $('#kdesc').textContent = t(KD[kind]); }
$$('.seg [data-k]').forEach((b) => b.addEventListener('click', () => {
  kind = b.dataset.k as any; $$('.seg [data-k]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $$('.pkg').forEach((p) => { $('.amt', p).textContent = '₹' + D.brand.prices[p.dataset.p!][kind].toLocaleString('en-IN'); }); updatePkgDesc();
}));
let chosenPkg = '';
$$('[data-pkg]').forEach((a) => a.addEventListener('click', () => { chosenPkg = a.dataset.pkg + ' (' + (kind === 'hd' ? 'HD' : 'Airbrush') + ')'; }));

/* ---------- travel ---------- */
const town = $('#tTown') as HTMLSelectElement;
function updateTravel() {
  const a = D.areas.find((x: any) => x.id === town.value); const r = travelEstimate(a, D.brand.travel, D.brand.base);
  $('#tKm').textContent = r.km + ' km'; $('#tCh').textContent = r.charge ? '₹' + r.charge.toLocaleString('en-IN') : t('Included');
  $$('.town').forEach((c) => c.classList.toggle('sel', c.dataset.id === a.id));
}
town.addEventListener('change', updateTravel);
$$('.town').forEach((c) => { const go = () => { town.value = c.dataset.id!; updateTravel(); }; c.addEventListener('click', go); c.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); go(); } }); });

/* ---------- calendar ---------- */
const booked = new Set<string>(D.booked); const now = new Date(); let cy = now.getFullYear(), cm = now.getMonth(); let selDate = '', mode = 'Wedding';
const today = ymd(now.getFullYear(), now.getMonth(), now.getDate());
function renderCal() {
  const first = new Date(cy, cm, 1), days = new Date(cy, cm + 1, 0).getDate(); const dn = lang === 'ta' ? ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const mon = first.toLocaleString(lang === 'ta' ? 'ta-IN' : 'en-IN', { month: 'long', year: 'numeric' });
  let h = `<div class="cal-h"><button type="button" id="cPrev" aria-label="Previous month">‹</button><span>${mon}</span><button type="button" id="cNext" aria-label="Next month">›</button></div><div class="cal-g">${dn.map((d) => `<b>${d}</b>`).join('')}`;
  for (let i = 0; i < first.getDay(); i++) h += '<span></span>';
  for (let d = 1; d <= days; d++) { const k = ymd(cy, cm, d); const b = booked.has(k), past = k < today; h += `<button type="button" class="day ${b ? 'booked' : ''}" data-d="${k}" ${b || past ? 'disabled' : ''} aria-pressed="${k === selDate}" aria-label="${k}${b ? ' booked' : ''}">${d}</button>`; }
  $('#cal').innerHTML = h + '</div>';
  $('#cPrev').addEventListener('click', () => { cm--; if (cm < 0) { cm = 11; cy--; } renderCal(); }); $('#cNext').addEventListener('click', () => { cm++; if (cm > 11) { cm = 0; cy++; } renderCal(); });
  $$('.day:not(:disabled)').forEach((b) => b.addEventListener('click', () => { selDate = b.dataset.d!; ($('#eDate') as HTMLInputElement).value = selDate; renderCal(); track('date', { d: selDate }); window.open(waUrl(`Hi ${D.brand.artist}! Is ${selDate} available for bridal makeup?`, D.brand.digits), '_blank', 'noopener'); }));
}
$$('.seg [data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode!; $$('.seg [data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));

/* ---------- enquiry ---------- */
let es = 0; const steps = $$('[data-s]'), dots = $$('#eDots i');
const showStep = () => { steps.forEach((s, i) => (s.hidden = i !== es)); dots.forEach((d, i) => d.classList.toggle('on', i <= es)); $('#eBack').hidden = es === 0; $('#eNext').textContent = t(es === 2 ? 'Send on WhatsApp' : 'Next'); };
$('#eBack').addEventListener('click', () => { es--; showStep(); });
$('#enq').addEventListener('submit', async (e) => {
  e.preventDefault(); const err = $('#eErr'); err.hidden = true;
  const v = (id: string) => ($('#' + id) as HTMLInputElement).value.trim();
  if (es === 0) { if (!v('eName')) return fail(t('Please enter your name.')); if (v('ePhone').replace(/\D/g, '').length < 10) return fail(t('Please enter a valid phone number.')); }
  if (es < 2) { es++; showStep(); return; }
  const msg = `Hi ${D.brand.artist}! New enquiry from ${v('eName')}\nPhone: ${v('ePhone')}\nType: ${mode}\nDate: ${v('eDate') || 'not decided'}\nCity / venue: ${v('eCity') || '-'}\nCeremonies: ${v('eCer') || '-'}\nStyle: ${v('eStyle')}${chosenPkg ? `\nPackage: ${chosenPkg}` : ''}\nFound you via: ${v('eHow')}`;
  track('enquiry_submit'); window.open(waUrl(msg, D.brand.digits), '_blank', 'noopener');
  function fail(m: string) { err.textContent = m; err.hidden = false; }
});
$('#dateGo').addEventListener('click', () => { if (selDate) ($('#eDate') as HTMLInputElement).value = selDate; });

/* ---------- sticky bar ---------- */
const sticky = $('#sticky'); let pastHero = false, atEnq = false;
const upd = () => sticky.classList.toggle('show', pastHero && !atEnq);
new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; upd(); }).observe($('#top'));
new IntersectionObserver(([e]) => { atEnq = e.isIntersecting; upd(); }).observe($('#enquiry'));

/* ---------- personalised preview (?for=Name) ---------- */
const forRaw = new URLSearchParams(location.search).get('for') ?? '';
const forName = forRaw.replace(/[^\p{L} .,'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30);
if (forName) {
  const banner = $('#forBanner');
  banner.textContent = `Preview made for ${forName} by ${D.sampleBy}`;
  banner.hidden = false;
  root.classList.add('has-banner');
  $('#heroLabel').textContent = `${forName} · Bridal makeup`;
}

/* ---------- init ---------- */
renderQuiz(); renderPlan(); renderCal(); updateTravel(); showStep(); if (lang === 'ta') applyLang();
$$('.btn, .opt, .chip').forEach((b) => b.addEventListener('pointerdown', () => track('tap')));
