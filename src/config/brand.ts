/**
 * Single source of truth for one artist. Re-skin = edit this file + swap photos + looks JSON.
 * Everything here is SAMPLE data for the demo studio.
 */
export const brand = {
  artistName: 'Mitra',
  signature: 'Mitra',
  studioName: 'Mitra Bridal Studio',
  city: 'Trichy',
  region: 'Tamil Nadu',
  tagline: 'Bridal makeup & hair',
  domain: 'TODO_DOMAIN',
  whatsappDigits: 'TODO_WHATSAPP_DIGITS', // country code + number, no "+", e.g. 919876543210
  email: 'TODO_EMAIL',
  instagram: 'TODO_INSTAGRAM', // handle without @
  sampleMode: true,

  /** Base location for travel charge (haversine). Trichy city centre is a placeholder. */
  base: { lat: 10.7905, lng: 78.7047, label: 'Trichy' }, // TODO_BASE_COORDS

  travel: {
    freeKm: 25,
    perKm: 18, // ₹ per km beyond freeKm, one way
    roundTrip: true,
    destinationNote: 'Destination weddings on request.',
  },

  earlyMorning: {
    // Muhurtham before this hour (24h) triggers surcharge + note
    beforeHour: 5, // applies to Mitra's arrival time (24h)
    surcharge: 2000,
    note: 'Arrival before 5 AM: a flat early-morning surcharge applies.',
  },

  /** Morning planner rules (minutes). */
  planner: {
    brideBaseMinutes: 120, // makeup
    hair: { simple: 30, jadai: 50, bun: 40, elaborate: 70 },
    draping: 25,
    jewellery: 20,
    perFamilyMember: 35,
    bufferMinutes: 20,
    readyBeforeMuhurthamMinutes: 25, // bride camera-ready this long before muhurtham
    familyFinishBeforeBrideStartsMinutes: 0,
  },

  prices: {
    // Starting prices in ₹, sample
    muhurtham: { hd: 18000, airbrush: 24000 },
    reception: { hd: 15000, airbrush: 20000 },
    engagement: { hd: 9000, airbrush: 13000 },
    family: { hd: 3500, airbrush: 5000 },
    trial: 3000,
    advancePercent: 30,
  },

  bookedDates: [] as string[], // see src/content/bookedDates for sample data
  web3forms: { enabled: false, accessKey: '' }, // optional email copy of enquiries (WhatsApp stays primary)
  products: ['Skin-prep serums', 'Long-wear foundations', 'Waterproof liners', 'Setting sprays'],

  palette: {
    // override per client; CSS variables are set from these in Base layout
    kumkum: '#9E1B32',
  },
} as const;

export type Brand = typeof brand;

export const waLink = (text: string) =>
  `https://wa.me/${brand.whatsappDigits}?text=${encodeURIComponent(text)}`;
