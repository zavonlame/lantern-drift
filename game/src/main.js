// main.js — Lantern Drift: sail the Veil, chart 8 wonders, bring the light home.
import { newExpedition, startRoute, surveySite, stationService, scan, tickExpedition, logLine } from './state.js';
import { drawGame } from './render.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('chart');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || 20261205;
let state = newExpedition(seed);

// Screenshot staging (?shot=map|planet|log|win): real game states, mid-expedition.
function stageShot(name) {
  const sites = state.world.sites;
  sites.forEach((s, i) => { if (i <= 11) s.discovered = true; });
  [1, 2, 5].forEach((i) => { sites[i].surveyed = true; });
  state.charted = 2; state.credits = 386; state.samples = 7;
  state.fuel = 64; state.hull = 82; state.supplies = 41; state.day = 9;
  state.ship.x = 430; state.ship.y = 300; state.ship.angle = -0.35; state.ship.thrust = 1;
  state.docked = null;
  state.log = [
    'Day 9 — Wonder 2/8: rain that falls upward at dusk.',
    'Day 8 — Marisol: orbital pass maps seed vaults. +74 credits.',
    'Day 7 — Scan resolves The Ninth Bell, a ruined ark — something wonderful glitters there.',
    'Day 6 — Course laid for Marisol (9.4 ly, 44 fuel).',
    'Day 5 — Kestrel Deep station: tanks brimmed with lantern oil.',
    'Day 4 — Wonder 1/8: a sea that glows when sung to.',
    'Day 3 — Ondine: landing party reports kelp glass in abundance.',
    'Day 1 — Lantern lit. Chart 8 wonders, then bring the light home.',
  ];
  const wonder = sites.find((s) => s.wonder && !s.surveyed);
  if (name === 'map') {
    state.selected = wonder;
    state.banner = 'WONDER CHARTED 2/8 — Marisol: rain that falls upward at dusk';
    state.bannerT = 99;
  } else if (name === 'planet') {
    const target = sites.find((s) => s.ring && s.discovered) || sites[6];
    target.discovered = true;
    state.selected = target; state.docked = target;
    state.ship.x = target.x + target.r + 18; state.ship.y = target.y - 8;
    state.banner = `${target.name} in orbit — press E to survey`;
    state.bannerT = 99;
  } else if (name === 'log') {
    state.selected = sites[3]; state.scanPulse = 0.55;
    state.banner = 'SCAN — 3 new worlds on the chart';
    state.bannerT = 99;
  } else if (name === 'win') {
    state.charted = 8; state.day = 23; state.credits = 912; state.samples = 19;
    sites.forEach((s) => { s.discovered = true; if (s.wonder) s.surveyed = true; });
    state.ship.x = 170; state.ship.y = 330;
    state.over = 'HOME — all 8 wonders charted in 23 days. The Veil has a map now.';
  }
}
if (params.get('shot')) stageShot(params.get('shot'));

function pickSite(x, y) {
  return state.world.sites
    .filter((s) => s.discovered)
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
    .find((s) => Math.hypot(s.x - x, s.y - y) < s.r + 26);
}

const keys = bindInput(canvas, {
  click(x, y, dbl) {
    const s = pickSite(x, y);
    if (!s) return;
    state.selected = s;
    if (dbl) { startRoute(state, s); sfx.sail(); }
  },
  key(code) {
    if (code === 'KeyT' && state.selected) { startRoute(state, state.selected); sfx.sail(); }
    if (code === 'KeyF') { scan(state); sfx.scan(); }
    if (code === 'KeyE' && state.docked) {
      const wasWonder = state.docked.wonder && !state.docked.surveyed;
      surveySite(state, state.docked);
      if (wasWonder) sfx.wonder(); else sfx.survey();
    }
    if (code === 'Digit1') { stationService(state, 1); sfx.clunk(); }
    if (code === 'Digit2') { stationService(state, 2); sfx.clunk(); }
    if (code === 'Digit3') { stationService(state, 3); sfx.wonder(); }
    if (code === 'KeyR') { seed += 1; state = newExpedition(seed); }
  },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!params.get('shot')) tickExpedition(state, dt, keys);
  drawGame(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
