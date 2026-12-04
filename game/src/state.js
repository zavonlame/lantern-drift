// state.js — expedition rules: fuel, routes, surveys, stations, endings.
import { buildWorld, distanceLy, makeRng } from './world.js';

export const CHART_GOAL = 8;

export function newExpedition(seed) {
  const world = buildWorld(seed);
  return {
    seed, world, rng: makeRng(seed * 7 + 13),
    ship: { x: 165, y: 330, vx: 0, vy: 0, angle: -0.5, thrust: 0 },
    fuel: 100, fuelMax: 100, hull: 100, supplies: 60, credits: 140,
    samples: 0, day: 1, clock: 0, charted: 0, engine: 1, scanner: 1,
    selected: world.sites[1], route: null, docked: world.sites[0],
    log: [
      'Day 1 — Lantern lit. Chart 8 wonders, then bring the light home.',
      'Vesperine, Ondine and Caldera already sing on the chart.',
    ],
    banner: '', bannerT: 0, over: '', scanPulse: 0, shake: 0,
  };
}

export function routeCost(state, site) {
  const ly = distanceLy(state.ship, site);
  return { ly, fuel: Math.ceil(ly * (5.2 - state.engine * 0.7)) };
}

export function logLine(state, text) {
  state.log.unshift(`Day ${Math.floor(state.day)} — ${text}`);
  state.log = state.log.slice(0, 9);
}

export function startRoute(state, site) {
  if (!site || state.over) return;
  const cost = routeCost(state, site);
  if (cost.fuel > state.fuel) {
    state.banner = `Not enough fuel for ${site.name} — needs ${cost.fuel}, tank holds ${Math.floor(state.fuel)}`;
    state.bannerT = 3; return;
  }
  state.route = { site, t: 0, dur: Math.max(1.2, cost.ly * 0.55), fuel: cost.fuel };
  state.docked = null;
  logLine(state, `Course laid for ${site.name} (${cost.ly.toFixed(1)} ly, ${cost.fuel} fuel).`);
}

const FINDS = [
  'Survey complete: {yield} crated and stowed.',
  'Landing party reports {yield} in abundance.',
  'Orbital pass maps {yield} across the dawn side.',
];
const TROUBLE = [
  'Micrometeor shower — hull scarred on approach.',
  'Static storm fried a relay; repairs ate supplies.',
  'Gravity shear: a hard burn to stay on course.',
];

export function surveySite(state, site) {
  if (site.surveyed || state.over) return;
  site.surveyed = true; site.discovered = true;
  const gain = 30 + Math.floor(state.rng() * 50) + site.danger * 18;
  state.credits += gain; state.samples += 1 + site.danger;
  state.supplies = Math.max(0, state.supplies - 3);
  const find = FINDS[Math.floor(state.rng() * FINDS.length)].replace('{yield}', site.yield);
  logLine(state, `${site.name}: ${find} +${gain} credits.`);
  if (site.wonder) {
    state.charted += 1;
    state.banner = `WONDER CHARTED ${state.charted}/${CHART_GOAL} — ${site.name}: ${site.wonderText}`;
    state.bannerT = 4.5;
    logLine(state, `Wonder ${state.charted}/${CHART_GOAL}: ${site.wonderText}.`);
  } else {
    state.banner = `${site.name} surveyed — +${gain} credits, ${site.yield} aboard`;
    state.bannerT = 3;
  }
  if (state.rng() < site.danger * 0.16) {
    const hurt = 6 + Math.floor(state.rng() * 12);
    state.hull -= hurt; state.shake = 0.5;
    logLine(state, `${TROUBLE[Math.floor(state.rng() * TROUBLE.length)]} Hull -${hurt}.`);
  }
  checkEnding(state, site);
}

export function stationService(state, which) {
  const s = state.docked;
  if (!s || !s.station || state.over) return;
  if (which === 1 && state.credits >= 40) {
    state.credits -= 40; state.fuel = state.fuelMax;
    logLine(state, `${s.name}: tanks brimmed with lantern oil. -40 credits.`);
  } else if (which === 2 && state.credits >= 45) {
    state.credits -= 45; state.hull = 100; state.supplies += 25;
    logLine(state, `${s.name}: hull patched, pantry restocked. -45 credits.`);
  } else if (which === 3 && state.credits >= 120 && state.engine < 3) {
    state.credits -= 120; state.engine += 1; state.fuelMax += 25; state.fuel = state.fuelMax;
    logLine(state, `${s.name}: engine refit Mk.${state.engine} — cheaper burns, bigger tank.`);
    state.banner = `ENGINE Mk.${state.engine} FITTED — routes burn less fuel`;
    state.bannerT = 3.5;
  } else {
    state.banner = 'The station keeper shakes her head: not enough credits.';
    state.bannerT = 2.5;
  }
}

export function scan(state) {
  if (state.over) return;
  state.scanPulse = 1;
  let found = 0;
  for (const s of state.world.sites) {
    if (!s.discovered && Math.hypot(s.x - state.ship.x, s.y - state.ship.y) < 190 + state.scanner * 70) {
      s.discovered = true; found++;
      logLine(state, `Scan resolves ${s.name}, a ${s.kind}${s.wonder ? ' — something wonderful glitters there' : ''}.`);
    }
  }
  state.banner = found ? `SCAN — ${found} new ${found === 1 ? 'world' : 'worlds'} on the chart`
    : 'SCAN — nothing new in range. Sail further.';
  state.bannerT = 3;
}

export function checkEnding(state, site) {
  if (state.hull <= 0) state.over = 'The lantern guttered out among the stars.';
  else if (state.supplies <= 0 && state.fuel < 8) state.over = 'Adrift, hungry, and out of light.';
  else if (site && site.home && state.charted >= CHART_GOAL) {
    state.over = `HOME — all ${CHART_GOAL} wonders charted in ${Math.floor(state.day)} days. The Veil has a map now.`;
  }
}

export function tickExpedition(state, dt, keys) {
  if (state.over) return;
  state.clock += dt; state.day += dt / 22;
  state.supplies = Math.max(0, state.supplies - dt * 0.12);
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.scanPulse > 0) state.scanPulse = Math.max(0, state.scanPulse - dt * 0.7);
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
  const ship = state.ship;
  if (state.route) {
    const r = state.route;
    r.t += dt / r.dur;
    const e = r.t < 0.5 ? 2 * r.t * r.t : 1 - Math.pow(-2 * r.t + 2, 2) / 2;
    ship.x += (r.site.x - ship.x) * Math.min(1, dt * 2.2) * (0.4 + e);
    ship.y += (r.site.y - ship.y) * Math.min(1, dt * 2.2) * (0.4 + e);
    ship.angle = Math.atan2(r.site.y - ship.y, r.site.x - ship.x);
    ship.thrust = 1;
    if (r.t >= 1 || Math.hypot(r.site.x - ship.x, r.site.y - ship.y) < r.site.r + 14) {
      state.fuel = Math.max(0, state.fuel - r.fuel);
      ship.x = r.site.x + r.site.r + 16; ship.y = r.site.y - 6;
      ship.vx = ship.vy = 0; ship.thrust = 0;
      state.docked = r.site; state.selected = r.site; state.route = null;
      r.site.discovered = true;
      logLine(state, `Arrived at ${r.site.name}. Fuel ${Math.floor(state.fuel)}/${state.fuelMax}.`);
      checkEnding(state, r.site);
    }
    return;
  }
  // Free flight: thrust and drift, fuel only while burning.
  const ax = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  const ay = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  ship.thrust = (ax || ay) && state.fuel > 0 ? 1 : 0;
  if (ship.thrust) {
    ship.vx += ax * 130 * dt; ship.vy += ay * 130 * dt;
    ship.angle = Math.atan2(ay, ax);
    state.fuel = Math.max(0, state.fuel - dt * 2.4);
    state.docked = null;
  }
  if (keys.brake) { ship.vx *= 0.9; ship.vy *= 0.9; }
  ship.vx *= 0.985; ship.vy *= 0.985;
  ship.x = Math.max(24, Math.min(876, ship.x + ship.vx * dt));
  ship.y = Math.max(84, Math.min(676, ship.y + ship.vy * dt));
  const near = state.world.sites.find((s) =>
    Math.hypot(s.x - ship.x, s.y - ship.y) < s.r + 22);
  if (near && !state.docked) { state.docked = near; near.discovered = true; }
  if (!near) state.docked = null;
  checkEnding(state, state.docked);
}
