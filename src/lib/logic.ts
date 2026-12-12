import { brand } from '../config/brand';

export const waUrl = (text: string, digits = brand.whatsappDigits) =>
  `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

/* ---------- travel ---------- */
export const ROAD_FACTOR = 1.25; // straight line -> typical road distance
export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371, rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
export function travelEstimate(to: { lat: number; lng: number }, cfg = brand.travel, base = brand.base) {
  const km = Math.round(haversineKm(base, to) * ROAD_FACTOR);
  const billable = Math.max(0, km - cfg.freeKm);
  const charge = Math.round(billable * cfg.perKm * (cfg.roundTrip ? 2 : 1));
  return { km, charge };
}

/* ---------- morning planner ---------- */
export type Hair = 'simple' | 'jadai' | 'bun' | 'elaborate';
export interface PlanInput { muhurtham: string; /* HH:MM */ family: number; hair: Hair; ceremony?: string; city?: string }
export const fmt = (mins: number) => {
  const m = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60), mm = m % 60, h12 = h24 % 12 || 12;
  return `${h12}:${String(mm).padStart(2, '0')} ${h24 < 12 ? 'AM' : 'PM'}`;
};
export const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

export function planMorning(inp: PlanInput, p = brand.planner, early = brand.earlyMorning) {
  const T = toMin(inp.muhurtham);
  const brideDur = p.brideBaseMinutes + p.hair[inp.hair] + p.draping + p.jewellery;
  const brideReady = T - p.readyBeforeMuhurthamMinutes;
  const brideDone = brideReady - p.bufferMinutes;
  const brideStart = brideDone - brideDur;
  const famDur = inp.family * p.perFamilyMember;
  const famStart = brideStart - famDur;
  const first = inp.family > 0 ? famStart : brideStart;
  const arrive = first - 15; // 15 min set-up
  const steps = [
    { t: arrive, label: 'Mitra arrives and sets up', key: 'arrive' },
    ...(inp.family > 0 ? [{ t: famStart, label: `Family makeup begins (${inp.family} ${inp.family === 1 ? 'person' : 'people'})`, key: 'family' }] : []),
    { t: brideStart, label: 'Bride makeup, hair, draping and jewellery begin', key: 'bride' },
    { t: brideDone, label: 'Final touches done, buffer starts', key: 'buffer' },
    { t: brideReady, label: 'Bride is camera-ready', key: 'ready' },
    { t: T, label: 'Muhurtham', key: 'muhurtham' },
  ];
  const isEarly = arrive < early.beforeHour * 60;
  return { steps: steps.map((s) => ({ ...s, time: fmt(s.t) })), arrive: fmt(arrive), ready: fmt(brideReady), early: isEarly, surcharge: isEarly ? early.surcharge : 0, note: isEarly ? early.note : '' };
}

/* ---------- quiz ---------- */
export interface LookLite { id: string; name: string; ceremony: string; style: string; finish: string; colourFamilies: string[] }
export function pickLook(looks: LookLite[], a: { ceremony: string; colour: string; style: string; finish: string }) {
  const score = (l: LookLite) =>
    (l.ceremony === a.ceremony ? 8 : 0) + (l.style === a.style ? 3 : 0) + (l.finish === a.finish ? 2 : 0) + (l.colourFamilies.includes(a.colour) ? 1 : 0);
  return [...looks].sort((x, y) => score(y) - score(x))[0];
}
export const packageFor = (ceremony: string) =>
  ({ muhurtham: 'muhurtham', reception: 'reception', engagement: 'engagement', nikah: 'muhurtham', church: 'reception', 'haldi-mehendi': 'engagement' } as Record<string, string>)[ceremony] ?? 'muhurtham';

/* ---------- dates ---------- */
export const ymd = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
