// world.js — the Veil: seeded star chart, planets, sites and wonders.
export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const NAMES = [
  'Vesperine', 'Ondine', 'Caldera', 'Thistledown', 'Marisol', 'Umbra-9',
  'Kestrel Deep', 'Aldermere', 'Pale Orchard', 'Gloam', 'Sirocco',
  'The Ninth Bell', 'Vantablue', 'Orison', 'Cinderwick', 'Lullaby',
  'Tessellate', 'Hollow Crown', 'Far Lantern', 'Mistral',
];
const KINDS = [
  { kind: 'ocean world', hue: 205, yield: 'kelp glass', danger: 1 },
  { kind: 'ember desert', hue: 24, yield: 'sun salts', danger: 2 },
  { kind: 'garden moon', hue: 130, yield: 'seed vaults', danger: 0 },
  { kind: 'ice cathedral', hue: 190, yield: 'blue ice', danger: 1 },
  { kind: 'gas giant', hue: 275, yield: 'storm pearls', danger: 3 },
  { kind: 'ruined ark', hue: 45, yield: 'old charts', danger: 2 },
  { kind: 'crystal reef', hue: 320, yield: 'singing quartz', danger: 1 },
  { kind: 'ashen forge', hue: 8, yield: 'forge hearts', danger: 3 },
];
const WONDERS = [
  'a sea that glows when sung to', 'trees growing in perfect spirals',
  'a bell tower with no bell, still tolling', 'rain that falls upward at dusk',
  'a city of doors opening onto other skies', 'whales migrating through cloud',
  'a desert of black glass reflecting another sun', 'gardens tended by patient machines',
];

export function buildWorld(seed) {
  const rnd = makeRng(seed);
  const sites = [];
  // Home lantern-station anchors the chart at left.
  sites.push({
    id: 0, name: 'Lantern Home', kind: 'lantern station', x: 120, y: 360,
    r: 17, hue: 42, yield: 'fuel & repairs', danger: 0, home: true,
    station: true, discovered: true, surveyed: true, wonder: false, ring: false,
  });
  for (let i = 1; i < 19; i++) {
    const k = KINDS[Math.floor(rnd() * KINDS.length)];
    // Scatter with a minimum separation so the chart reads at a glance.
    let x = 0, y = 0, ok = false;
    for (let tries = 0; tries < 80 && !ok; tries++) {
      x = 90 + rnd() * 740; y = 90 + rnd() * 540;
      ok = sites.every((s) => Math.hypot(s.x - x, s.y - y) > 105);
    }
    sites.push({
      id: i, name: NAMES[i - 1], kind: k.kind, x, y,
      r: 13 + rnd() * 17, hue: k.hue + Math.floor(rnd() * 24 - 12),
      yield: k.yield, danger: k.danger, home: false,
      station: i % 6 === 3, discovered: i <= 4, surveyed: false,
      wonder: false, ring: rnd() < 0.3, seed: Math.floor(rnd() * 1e9),
    });
  }
  // Eight wonders, biased far from home: going further pays.
  const far = sites.slice(1).sort((a, b) =>
    Math.hypot(b.x - 120, b.y - 360) - Math.hypot(a.x - 120, a.y - 360));
  far.slice(0, 8).forEach((s, i) => { s.wonder = true; s.wonderText = WONDERS[i]; });
  const stars = Array.from({ length: 260 }, () => ({
    x: rnd() * 1280, y: rnd() * 720, r: rnd() * 1.6 + 0.3, tw: rnd() * 6.28,
  }));
  const nebulae = Array.from({ length: 7 }, (_, i) => ({
    x: 120 + rnd() * 760, y: 80 + rnd() * 560, r: 130 + rnd() * 190,
    hue: [255, 205, 320, 170, 35, 275, 200][i],
  }));
  return { sites, stars, nebulae };
}

export function distanceLy(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) / 26;
}
