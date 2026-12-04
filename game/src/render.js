// render.js — canvas painting: nebulae, chart, planets, ship, HUD, log.
import { CHART_GOAL, routeCost } from './state.js';

const INK = '#e8ecf7', DIM = '#93a0c4', GOLD = '#ffcf7a', TEAL = '#6fe3c1';

function planet(ctx, s, t) {
  const g = ctx.createRadialGradient(s.x - s.r * 0.4, s.y - s.r * 0.4, s.r * 0.15, s.x, s.y, s.r);
  g.addColorStop(0, `hsl(${s.hue} 85% 78%)`);
  g.addColorStop(0.55, `hsl(${s.hue} 70% 52%)`);
  g.addColorStop(1, `hsl(${s.hue} 75% 26%)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.fill();
  // Surface bands clipped to the disc: a place, not a marble.
  ctx.save(); ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.29); ctx.clip();
  ctx.fillStyle = `hsla(${s.hue} 80% 88% / .28)`;
  for (let i = -2; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(s.x + Math.sin(s.seed + i) * s.r * 0.3, s.y + i * s.r * 0.34,
      s.r * 0.85, s.r * 0.13, 0.25, 0, 6.29); ctx.fill();
  }
  ctx.restore();
  if (s.ring) {
    ctx.strokeStyle = `hsla(${s.hue} 90% 82% / .75)`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 1.65, s.r * 0.42, -0.35, 0, 6.29); ctx.stroke();
  }
  if (s.wonder && !s.surveyed) {
    const p = 1 + Math.sin(t * 2.4 + s.id) * 0.12;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x, s.y, (s.r + 9) * p, 0, 6.29); ctx.stroke();
    ctx.fillStyle = GOLD; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✦', s.x, s.y - s.r - 14);
  }
  if (s.surveyed && !s.home) {
    ctx.fillStyle = TEAL; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('✓', s.x + s.r * 0.8, s.y - s.r * 0.8);
  }
}

function ship(ctx, state, t) {
  const s = state.ship;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.angle);
  if (s.thrust) {
    const fl = 16 + Math.sin(t * 31) * 5;
    const g = ctx.createLinearGradient(-12, 0, -12 - fl, 0);
    g.addColorStop(0, '#ffe9b0'); g.addColorStop(0.5, '#ff9a4d'); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-11, -5); ctx.lineTo(-12 - fl, 0); ctx.lineTo(-11, 5); ctx.fill();
  }
  // Lantern-ship silhouette: brass hull, glass dome, lit prow.
  ctx.fillStyle = '#d9a45b';
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(6, -8); ctx.lineTo(-13, -6); ctx.lineTo(-9, 0);
  ctx.lineTo(-13, 6); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-14, -9, 5, 18);
  const dome = ctx.createRadialGradient(4, -3, 1, 4, 0, 8);
  dome.addColorStop(0, '#fff6d8'); dome.addColorStop(1, '#ffb84d');
  ctx.fillStyle = dome;
  ctx.beginPath(); ctx.arc(4, 0, 7, 0, 6.29); ctx.fill();
  ctx.restore();
  const glow = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 74);
  glow.addColorStop(0, 'rgba(255,207,122,.30)'); glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(s.x, s.y, 74, 0, 6.29); ctx.fill();
}

function bar(ctx, x, y, w, frac, color) {
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x, y, w, 9);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), 9);
}

function hud(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,28,.88)'; ctx.fillRect(0, 0, 1280, 62);
  ctx.strokeStyle = 'rgba(255,207,122,.35)'; ctx.beginPath();
  ctx.moveTo(0, 62); ctx.lineTo(1280, 62); ctx.stroke();
  ctx.textAlign = 'left'; ctx.fillStyle = GOLD;
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('LANTERN DRIFT', 22, 30);
  ctx.fillStyle = DIM; ctx.font = '13px Georgia, serif';
  ctx.fillText('chart the Veil — 8 wonders, then home', 22, 50);
  const cells = [
    ['FUEL', `${Math.floor(state.fuel)}/${state.fuelMax}`, state.fuel / state.fuelMax, '#ffb84d'],
    ['HULL', `${Math.max(0, Math.floor(state.hull))}`, state.hull / 100, '#6fe3c1'],
    ['SUPPLIES', `${Math.floor(state.supplies)}`, state.supplies / 80, '#9ecbff'],
  ];
  cells.forEach(([label, val, frac, color], i) => {
    const x = 330 + i * 185;
    ctx.fillStyle = DIM; ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.fillText(label, x, 22);
    ctx.fillStyle = INK; ctx.font = 'bold 19px Verdana, sans-serif';
    ctx.fillText(val, x + 78, 24);
    bar(ctx, x, 34, 158, frac, color);
  });
  ctx.fillStyle = DIM; ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('CREDITS', 900, 22); ctx.fillText('DAY', 1010, 22); ctx.fillText('WONDERS', 1090, 22);
  ctx.fillStyle = GOLD; ctx.font = 'bold 21px Verdana, sans-serif';
  ctx.fillText(String(state.credits), 900, 48);
  ctx.fillStyle = INK;
  ctx.fillText(String(Math.floor(state.day)), 1010, 48);
  ctx.fillText(`${state.charted} / ${CHART_GOAL}`, 1090, 48);
  ctx.fillStyle = TEAL; ctx.font = '15px Georgia, serif';
  ctx.fillText('✦'.repeat(state.charted) + '·'.repeat(CHART_GOAL - state.charted), 1090, 60);
}

function panel(ctx, state) {
  const x = 902, w = 356;
  ctx.fillStyle = 'rgba(10,15,34,.92)'; ctx.fillRect(x, 62, w, 658);
  ctx.strokeStyle = 'rgba(147,160,196,.35)'; ctx.strokeRect(x + 0.5, 62.5, w - 1, 657);
  const s = state.selected;
  ctx.textAlign = 'left';
  if (s) {
    ctx.fillStyle = GOLD; ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(s.name, x + 20, 104);
    ctx.fillStyle = DIM; ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(s.kind + (s.station ? ' · station' : '') + (s.wonder ? ' · ✦ wonder' : ''), x + 20, 128);
    const cost = routeCost(state, s);
    ctx.fillStyle = INK; ctx.font = '15px Verdana, sans-serif';
    ctx.fillText(`Distance  ${cost.ly.toFixed(1)} ly`, x + 20, 158);
    ctx.fillText(`Route fuel  ${cost.fuel}  (tank ${Math.floor(state.fuel)})`, x + 20, 182);
    ctx.fillText(`Yield  ${s.yield}`, x + 20, 206);
    ctx.fillText(`Danger  ${'◆'.repeat(s.danger)}${'◇'.repeat(3 - s.danger)}`, x + 20, 230);
    ctx.fillStyle = cost.fuel <= state.fuel ? TEAL : '#ff8a7a';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText(state.docked === s ? '● In orbit — press E to survey'
      : cost.fuel <= state.fuel ? 'Press T or double-click to sail here'
      : '✕ Out of fuel range — refuel first', x + 20, 258);
    if (s.station && state.docked === s) {
      ctx.fillStyle = INK; ctx.font = '14px Verdana, sans-serif';
      ctx.fillText('[1] Refuel 40   [2] Repair+food 45', x + 20, 284);
      ctx.fillText('[3] Engine refit 120', x + 20, 306);
    }
  }
  ctx.fillStyle = GOLD; ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('DISCOVERY LOG', x + 20, 348);
  ctx.strokeStyle = 'rgba(255,207,122,.4)'; ctx.beginPath();
  ctx.moveTo(x + 20, 358); ctx.lineTo(x + w - 20, 358); ctx.stroke();
  ctx.font = '14px Georgia, serif';
  state.log.slice(0, 8).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? INK : DIM;
    wrap(ctx, line, x + 20, 384 + i * 40, w - 40, 17);
  });
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line, x, yy); yy += lh; line = '';
    }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}

export function drawGame(ctx, state, t) {
  const bg = ctx.createLinearGradient(0, 0, 900, 720);
  bg.addColorStop(0, '#070b1e'); bg.addColorStop(0.6, '#0b1230'); bg.addColorStop(1, '#120e2e');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  if (state.shake > 0) ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);
  for (const n of state.world.nebulae) {
    const g = ctx.createRadialGradient(n.x, n.y, 8, n.x, n.y, n.r);
    g.addColorStop(0, `hsla(${n.hue} 85% 62% / .20)`); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 6.29); ctx.fill();
  }
  for (const st of state.world.stars) {
    ctx.fillStyle = `rgba(232,236,247,${0.45 + Math.sin(t * 1.7 + st.tw) * 0.3})`;
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.29); ctx.fill();
  }
  // Chart grid + surveyed routes: the map fills in as you explore.
  ctx.strokeStyle = 'rgba(147,160,196,.10)'; ctx.lineWidth = 1;
  for (let gx = 100; gx < 900; gx += 100) { ctx.beginPath(); ctx.moveTo(gx, 62); ctx.lineTo(gx, 720); ctx.stroke(); }
  for (let gy = 162; gy < 720; gy += 100) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(902, gy); ctx.stroke(); }
  const home = state.world.sites[0];
  ctx.strokeStyle = 'rgba(111,227,193,.35)'; ctx.setLineDash([2, 6]);
  for (const s of state.world.sites) {
    if (s.surveyed && !s.home) {
      ctx.beginPath(); ctx.moveTo(home.x, home.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  if (state.selected && state.docked !== state.selected) {
    const s = state.selected;
    ctx.strokeStyle = 'rgba(255,207,122,.75)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.moveTo(state.ship.x, state.ship.y); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r + 13 + Math.sin(t * 3) * 2, 0, 6.29); ctx.stroke();
  }
  if (state.scanPulse > 0) {
    ctx.strokeStyle = `rgba(111,227,193,${state.scanPulse * 0.8})`; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(state.ship.x, state.ship.y, (1 - state.scanPulse) * 300 + 30, 0, 6.29); ctx.stroke();
  }
  for (const s of state.world.sites) {
    if (!s.discovered) {
      ctx.fillStyle = 'rgba(147,160,196,.55)';
      ctx.font = '17px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('?', s.x, s.y + 6);
      continue;
    }
    planet(ctx, s, t);
    ctx.fillStyle = INK; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(s.name, s.x, s.y + s.r + 19);
    ctx.fillStyle = DIM; ctx.font = '11px Verdana, sans-serif';
    ctx.fillText(s.station ? '⚓ station' : s.kind, s.x, s.y + s.r + 34);
  }
  ship(ctx, state, t);
  ctx.restore();
  hud(ctx, state);
  panel(ctx, state);
  ctx.fillStyle = 'rgba(8,12,28,.85)'; ctx.fillRect(0, 688, 902, 32);
  ctx.fillStyle = DIM; ctx.font = '13.5px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Click a world · T sail · WASD thrust & drift · Space brake · F scan · E survey · 1/2/3 station · R new expedition', 18, 709);
  if (state.bannerT > 0 && state.banner) {
    ctx.fillStyle = 'rgba(20,16,6,.92)';
    ctx.font = 'bold 16.5px Georgia, serif';
    const w = Math.min(860, ctx.measureText(state.banner).width + 90);
    ctx.fillRect(451 - w / 2, 76, w, 42);
    ctx.strokeStyle = GOLD; ctx.strokeRect(451 - w / 2 + 0.5, 76.5, w - 1, 41);
    ctx.fillStyle = GOLD; ctx.font = 'bold 16.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(state.banner, 451, 103);
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(5,8,20,.78)'; ctx.fillRect(0, 62, 902, 626);
    ctx.fillStyle = GOLD; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'left';
    wrap(ctx, state.over, 121, 330, 660, 48);
    ctx.textAlign = 'center';
    ctx.fillStyle = INK; ctx.font = '18px Verdana, sans-serif';
    ctx.fillText(`Credits ${state.credits} · samples ${state.samples} · wonders ${state.charted}/${CHART_GOAL} — press R to sail again`, 451, 470);
  }
}
