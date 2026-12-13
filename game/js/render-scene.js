// Scene renderer: dusk-to-night sky, lantern pier, animated water, the fisher,
// the line and whatever is on the end of it. Everything is drawn in code.
import { SPOTS, WATER_Y, ROD_TIP, FISHER } from './spots.js';
import { drawFish } from './species.js';
import { lanternsLit, LANTERN_COUNT } from './state.js';

const W = 896, H = 720;
const lerp = (a, b, t) => a + (b - a) * t;
function mix(c1, c2, t) {
  return `rgb(${c1.map((v, i) => Math.round(lerp(v, c2[i], t))).join(',')})`;
}
const SKY = [
  { top: [58, 52, 110], mid: [196, 96, 84], low: [250, 166, 92] },   // dusk
  { top: [16, 18, 52], mid: [52, 44, 96], low: [120, 70, 92] },      // last light
  { top: [6, 8, 34], mid: [18, 24, 62], low: [44, 40, 84] },         // night
];
function skyColors(phase) {
  const seg = Math.min(1.999, phase * 2), i = Math.floor(seg), t = seg - i;
  const a = SKY[i], b = SKY[i + 1];
  return { top: mix(a.top, b.top, t), mid: mix(a.mid, b.mid, t), low: mix(a.low, b.low, t) };
}

function drawSky(ctx, s) {
  const c = skyColors(s.phase);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, c.top); g.addColorStop(0.55, c.mid); g.addColorStop(1, c.low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER_Y);
  // stars fade in with the dark
  ctx.fillStyle = '#fff6dd';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % 300;
    ctx.globalAlpha = Math.max(0, s.phase - 0.25) * (0.35 + ((i * 37) % 10) / 14) * (0.7 + 0.3 * Math.sin(s.time * 2 + i));
    ctx.fillRect(x, y, i % 7 === 0 ? 2.6 : 1.6, i % 7 === 0 ? 2.6 : 1.6);
  }
  ctx.globalAlpha = 1;
  // sun sinking, then the moon climbing
  if (s.phase < 0.55) {
    const t = s.phase / 0.55, sx = 688, sy = lerp(238, WATER_Y - 6, t);
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 150);
    glow.addColorStop(0, 'rgba(255,190,100,0.85)'); glow.addColorStop(1, 'rgba(255,140,70,0)');
    ctx.fillStyle = glow; ctx.fillRect(sx - 160, sy - 160, 320, 320);
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(sx, sy, 34, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb45e'; ctx.beginPath(); ctx.arc(sx, sy, 27, 0, 7); ctx.fill();
  }
  if (s.phase > 0.3) {
    const t = (s.phase - 0.3) / 0.7, mx = 742, my = lerp(210, 92, t);
    ctx.globalAlpha = Math.min(1, t * 2);
    const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
    glow.addColorStop(0, 'rgba(240,240,210,0.5)'); glow.addColorStop(1, 'rgba(240,240,210,0)');
    ctx.fillStyle = glow; ctx.fillRect(mx - 120, my - 120, 240, 240);
    ctx.fillStyle = '#f5efdb'; ctx.beginPath(); ctx.arc(mx, my, 30, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(190,185,160,0.55)';
    for (const [dx, dy, r] of [[-9, -6, 6], [8, 9, 4.5], [12, -11, 3.5]]) {
      ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // distant headland + lighthouse
  ctx.fillStyle = mix([74, 54, 92], [10, 12, 36], s.phase);
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y); ctx.lineTo(0, 392); ctx.quadraticCurveTo(150, 348, 330, 404);
  ctx.quadraticCurveTo(520, 428, 700, 408); ctx.quadraticCurveTo(830, 396, W, 416);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  const lx = 118, ly = 372;
  ctx.fillStyle = mix([120, 84, 84], [26, 26, 52], s.phase);
  ctx.beginPath(); ctx.moveTo(lx - 11, ly + 34); ctx.lineTo(lx - 7, ly - 34); ctx.lineTo(lx + 7, ly - 34); ctx.lineTo(lx + 11, ly + 34); ctx.fill();
  ctx.fillStyle = s.phase > 0.35 ? '#ffe9a8' : '#8a7a72';
  ctx.fillRect(lx - 6, ly - 44, 12, 11);
  if (s.phase > 0.35) {
    const beam = ctx.createLinearGradient(lx, ly - 38, lx + 330, ly - 6);
    beam.addColorStop(0, 'rgba(255,233,168,0.34)'); beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(lx + 6, ly - 44); ctx.lineTo(lx + 340, ly + 22); ctx.lineTo(lx + 340, ly - 52); ctx.closePath(); ctx.fill();
  }
  // birds heading home at dusk
  if (s.phase < 0.5) {
    ctx.strokeStyle = 'rgba(30,22,44,0.8)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const bx = ((s.time * 22 + i * 150) % (W + 120)) - 60, by = 92 + i * 26 + Math.sin(s.time * 3 + i) * 5;
      const flap = Math.sin(s.time * 9 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by - flap); ctx.quadraticCurveTo(bx, by + 3, bx, by);
      ctx.quadraticCurveTo(bx, by + 3, bx + 11, by - flap); ctx.stroke();
    }
  }
}

function drawWater(ctx, s) {
  const top = mix([64, 84, 140], [10, 22, 58], s.phase);
  const deep = mix([26, 40, 92], [4, 8, 34], s.phase);
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, deep);
  ctx.fillStyle = g; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun / moon glitter path
  const gx = s.phase < 0.55 ? 688 : 742;
  for (let i = 0; i < 70; i++) {
    const y = WATER_Y + 8 + ((i * 53.7) % (H - WATER_Y - 16));
    const spread = 26 + (y - WATER_Y) * 0.55;
    const x = gx + Math.sin(i * 12.9898) * spread + Math.sin(s.time * 2.4 + i * 1.7) * 7;
    const wdt = 12 + ((i * 29) % 34);
    ctx.fillStyle = s.phase < 0.55 ? 'rgba(255,190,110,0.5)' : 'rgba(235,238,215,0.42)';
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(s.time * 1.8 + i * 2.3));
    ctx.fillRect(x - wdt / 2, y, wdt, 2.6);
  }
  ctx.globalAlpha = 1;
  // wave strokes
  ctx.strokeStyle = 'rgba(210,228,255,0.20)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 26 + row * 36;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 131 + row * 57 + s.time * (9 + row * 2)) % (W + 90)) - 45;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 16, y - 4, x + 34, y); ctx.stroke();
    }
  }
  // ambient swimmers under the surface
  for (const f of s.swimmers) {
    ctx.globalAlpha = 0.34;
    drawFish(ctx, f.sp, f.x, f.y, f.len, f.vx < 0, Math.sin(s.time * 4 + f.seed) * 0.4);
    ctx.globalAlpha = 1;
  }
  // ripples
  ctx.strokeStyle = 'rgba(230,242,255,0.55)'; ctx.lineWidth = 2;
  for (const r of s.ripples) {
    ctx.globalAlpha = Math.max(0, r.life) * 0.8;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // spot markers
  SPOTS.forEach((spot, i) => {
    const on = i === s.spot;
    const bob = Math.sin(s.time * 2.2 + i * 2) * 3;
    ctx.strokeStyle = on ? '#ffb45e' : 'rgba(220,225,245,0.4)';
    ctx.lineWidth = on ? 3 : 2;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.ellipse(spot.x, WATER_Y + 16 + bob * 0.3, 52, 13, 0, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = on ? '#ffd98a' : 'rgba(220,225,245,0.65)';
    ctx.font = 'bold 13px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(spot.name.toUpperCase(), spot.x, WATER_Y + 48 + bob * 0.3);
  });
}

function drawPier(ctx, s) {
  const deckY = FISHER.deckY;
  // posts into the water
  ctx.fillStyle = '#3a2a34';
  for (const px of [36, 128, 220, 312, 384]) ctx.fillRect(px, deckY + 8, 17, H - deckY);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (const px of [36, 128, 220, 312, 384]) ctx.fillRect(px + 11, deckY + 8, 6, H - deckY);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#6e4a36' : '#7d5540';
    ctx.fillRect(0, deckY + i * 4, 428 - i * 3, 4);
  }
  ctx.fillStyle = '#8a6248'; ctx.fillRect(0, deckY - 7, 432, 9);
  ctx.strokeStyle = 'rgba(40,22,16,0.5)'; ctx.lineWidth = 1.6;
  for (let x = 22; x < 432; x += 36) { ctx.beginPath(); ctx.moveTo(x, deckY - 7); ctx.lineTo(x - 4, deckY + 30); ctx.stroke(); }
  // crates, barrel, coiled rope, tackle box, bucket of bait
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(28, deckY - 52, 56, 45);
  ctx.strokeStyle = '#4c3620'; ctx.lineWidth = 3; ctx.strokeRect(28, deckY - 52, 56, 45);
  ctx.beginPath(); ctx.moveTo(28, deckY - 52); ctx.lineTo(84, deckY - 7); ctx.moveTo(84, deckY - 52); ctx.lineTo(28, deckY - 7); ctx.stroke();
  ctx.fillStyle = '#5d6e7e'; ctx.beginPath(); ctx.ellipse(112, deckY - 30, 19, 25, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#39485a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(112, deckY - 44, 19, 6, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(112, deckY - 18, 19, 6, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  for (let r = 16; r > 4; r -= 5) { ctx.beginPath(); ctx.ellipse(168, deckY - 10, r + 8, r * 0.42, 0, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#a8433a'; ctx.fillRect(196, deckY - 34, 46, 27);
  ctx.fillStyle = '#c95a4c'; ctx.fillRect(196, deckY - 40, 46, 9);
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(212, deckY - 46, 14, 7);
  ctx.fillStyle = '#49606e';
  ctx.beginPath(); ctx.moveTo(338, deckY - 30); ctx.lineTo(372, deckY - 30); ctx.lineTo(367, deckY - 6); ctx.lineTo(343, deckY - 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd8d2'; ctx.beginPath(); ctx.ellipse(355, deckY - 30, 17, 5, 0, 0, 7); ctx.fill();
  // lantern posts along the pier edge: one lights per catch
  const lit = lanternsLit(s);
  for (let i = 0; i < LANTERN_COUNT; i++) {
    const x = 24 + i * 30.5, topY = deckY - 108 + Math.sin(i * 1.3) * 3;
    ctx.strokeStyle = '#2c2030'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, deckY - 6); ctx.lineTo(x, topY + 16); ctx.stroke();
    const on = i < lit;
    if (on) {
      const glow = ctx.createRadialGradient(x, topY, 4, x, topY, 58);
      glow.addColorStop(0, 'rgba(255,180,94,0.55)'); glow.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = glow; ctx.fillRect(x - 60, topY - 60, 120, 120);
    }
    ctx.fillStyle = on ? '#ffb45e' : '#4a4258';
    ctx.beginPath(); ctx.ellipse(x, topY, 9, 12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = on ? '#d98a3a' : '#322c40'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x, topY, 5, 12, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 9, topY); ctx.lineTo(x + 9, topY); ctx.stroke();
    ctx.fillStyle = '#2c2030'; ctx.fillRect(x - 6, topY - 16, 12, 5); ctx.fillRect(x - 6, topY + 11, 12, 5);
  }
  // string of bunting between the end posts
  ctx.strokeStyle = 'rgba(40,28,44,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(24, deckY - 122); ctx.quadraticCurveTo(216, deckY - 88, 420, deckY - 122); ctx.stroke();
  const flagCols = ['#d94f30', '#e8b04b', '#4f9a92', '#7a6fc0', '#e8834f'];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = lerp(24, 420, t), y = deckY - 122 + Math.sin(t * Math.PI) * 30;
    ctx.fillStyle = flagCols[i % flagCols.length];
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.lineTo(x, y + 17); ctx.closePath(); ctx.fill();
  }
}

function drawFisher(ctx, s) {
  const x = FISHER.x, deckY = FISHER.deckY;
  const lean = s.mode === 'charging' ? -s.power * 0.0012 : s.mode === 'reeling' ? 0.1 + s.tension * 0.0012 : 0.03;
  ctx.save();
  ctx.translate(x, deckY - 6); ctx.rotate(lean);
  // legs + boots
  ctx.strokeStyle = '#33415e'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -58); ctx.lineTo(-12, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -58); ctx.lineTo(20, -4); ctx.stroke();
  ctx.fillStyle = '#2c2030';
  ctx.fillRect(-22, -9, 22, 9); ctx.fillRect(12, -9, 24, 9);
  // coat
  ctx.fillStyle = '#b3543a';
  ctx.beginPath();
  ctx.moveTo(-19, -122); ctx.quadraticCurveTo(0, -134, 19, -122);
  ctx.lineTo(15, -52); ctx.quadraticCurveTo(0, -44, -16, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8b04b'; ctx.fillRect(-17, -84, 34, 7);
  ctx.fillStyle = '#8a3b28'; ctx.fillRect(-3, -122, 6, 66);
  // scarf
  ctx.fillStyle = '#4f9a92';
  ctx.beginPath(); ctx.ellipse(2, -124, 15, 8, 0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-8, -120); ctx.lineTo(-20 + Math.sin(s.time * 3) * 3, -88); ctx.lineTo(-4, -86); ctx.closePath(); ctx.fill();
  // head + hat
  ctx.fillStyle = '#eec39a'; ctx.beginPath(); ctx.arc(3, -142, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#5d4630'; ctx.beginPath(); ctx.arc(-4, -148, 13, Math.PI * 0.7, Math.PI * 1.75); ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath(); ctx.ellipse(3, -154, 27, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -156, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b3543a'; ctx.fillRect(-12, -160, 30, 6);
  ctx.fillStyle = '#2c2030'; ctx.beginPath(); ctx.arc(11, -142, 2.2, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a8764e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(10, -134, 5, 0.3, 1.9); ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#b3543a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10, -112); ctx.quadraticCurveTo(34, -104, 46, -88); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -104); ctx.quadraticCurveTo(26, -92, 34, -76); ctx.stroke();
  ctx.fillStyle = '#eec39a';
  ctx.beginPath(); ctx.arc(47, -87, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(35, -75, 6.5, 0, 7); ctx.fill();
  ctx.restore();
  // rod: grip at hands, tip bends with power / tension
  const grip = { x: x + 44, y: deckY - 92 };
  const bend = s.mode === 'charging' ? s.power * 0.35 : s.mode === 'reeling' ? s.tension * 0.55 : 6;
  const tip = { x: ROD_TIP.x + bend * 0.35, y: ROD_TIP.y + bend * 0.5 };
  ctx.strokeStyle = '#4c3620'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 14); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo(lerp(grip.x, tip.x, 0.55), lerp(grip.y, tip.y, 0.55) - 14, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9d4'; ctx.lineWidth = 1.6;
  for (const t of [0.3, 0.55, 0.8]) {
    const gx = lerp(grip.x, tip.x, t), gy = lerp(grip.y, tip.y, t) - Math.sin(t * Math.PI) * 10;
    ctx.beginPath(); ctx.arc(gx, gy + 4, 3.4, 0, 7); ctx.stroke();
  }
  // reel
  ctx.fillStyle = '#39485a'; ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#c9c9d4'; ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 12, 4, 0, 7); ctx.fill();
  return tip;
}

function drawLineAndCatch(ctx, s, tip) {
  const lineCol = s.mode === 'reeling' && s.tension > 75 ? '#ff8a70' : 'rgba(245,242,230,0.92)';
  ctx.strokeStyle = lineCol; ctx.lineWidth = s.mode === 'reeling' ? 2.4 : 1.8;
  if (s.mode === 'flight' && s.bobber) {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + s.bobber.x) / 2, Math.min(tip.y, s.bobber.y) - 46, s.bobber.x, s.bobber.y);
    ctx.stroke();
    drawBobber(ctx, s.bobber.x, s.bobber.y);
  } else if ((s.mode === 'waiting' || s.mode === 'bite') && s.bobber) {
    const dip = s.mode === 'bite' ? 9 + Math.sin(s.time * 26) * 3 : Math.sin(s.time * 2.6) * 2.5;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + s.bobber.x) / 2, (tip.y + WATER_Y) / 2 + 34, s.bobber.x, WATER_Y + dip);
    ctx.stroke();
    drawBobber(ctx, s.bobber.x, WATER_Y + dip);
    // the fish nosing the bait under the surface
    ctx.globalAlpha = 0.5;
    const fx = s.bobber.x + Math.sin(s.time * 1.4) * 26;
    drawFish(ctx, s.ambientSp, fx, WATER_Y + 44, 92, Math.cos(s.time * 1.4) < 0, Math.sin(s.time * 6) * 0.3);
    ctx.globalAlpha = 1;
    if (s.mode === 'bite') {
      const bx = s.bobber.x, by = WATER_Y - 66 + Math.sin(s.time * 10) * 4;
      ctx.fillStyle = '#ff5d47';
      ctx.beginPath(); ctx.arc(bx, by, 21, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff3da'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('!', bx, by + 11);
    }
  } else if (s.mode === 'reeling' && s.hooked) {
    const h = s.hooked;
    const len = 96 + Math.min(90, h.kg * 17);
    const mouthX = h.x - len * 0.5, mouthY = h.y - 4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, 42 - s.tension * 0.55);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + sag, mouthX, mouthY);
    ctx.stroke();
    drawFish(ctx, h.sp, h.x, h.y, len, true, Math.sin(s.time * 7) * (h.run ? 0.85 : 0.4));
    // name + weight tag over the fighting fish
    ctx.font = 'bold 15px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    const label = `${h.sp.name} · ${h.kg.toFixed(1)} kg`;
    const tw = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(16,12,30,0.78)';
    ctx.beginPath(); ctx.roundRect(h.x - tw / 2, h.y - len * 0.42 - 34, tw, 26, 8); ctx.fill();
    ctx.fillStyle = '#ffe9bd'; ctx.fillText(label, h.x, h.y - len * 0.42 - 16);
  } else if (s.mode === 'caught' && s.lastCatch) {
    // the landed fish hangs from the line beside the pier
    const hx = 486, hy = 404 + Math.sin(s.time * 2.2) * 4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(hx - 52, hy - 6); ctx.stroke();
    drawFish(ctx, s.lastCatch.sp, hx, hy, 118, true, Math.sin(s.time * 3.4) * 0.25);
  } else if (s.mode === 'charging') {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + 30, tip.y + 44, tip.x + 58, tip.y + 30 - s.power * 0.3);
    ctx.stroke();
    drawBobber(ctx, tip.x + 58, tip.y + 30 - s.power * 0.3);
  }
  // splash particles
  ctx.fillStyle = 'rgba(225,242,255,0.9)';
  for (const p of s.particles) {
    ctx.globalAlpha = Math.min(1, p.life * 1.8);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#d94f30'; ctx.beginPath(); ctx.arc(x, y, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f5efdb'; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#2c2030'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, 8, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x, y - 17); ctx.stroke();
  ctx.fillStyle = '#ffb45e'; ctx.beginPath(); ctx.arc(x, y - 19, 3.4, 0, 7); ctx.fill();
}

function drawMeters(ctx, s) {
  // message banner
  ctx.font = 'bold 19px Trebuchet MS, sans-serif'; ctx.textAlign = 'left';
  const tw = Math.min(856, ctx.measureText(s.message).width + 34);
  ctx.fillStyle = 'rgba(14,10,28,0.72)';
  ctx.beginPath(); ctx.roundRect(18, 16, tw, 40, 11); ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,94,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText(s.message, 35, 42, 826);
  // wind flag
  const wx = 836, wy = 74;
  ctx.strokeStyle = '#2c2030'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(wx, wy - 26); ctx.lineTo(wx, wy + 22); ctx.stroke();
  ctx.fillStyle = '#4f9a92';
  const dir = s.wind >= 0 ? 1 : -1, wl = 14 + Math.abs(s.wind) * 26;
  ctx.beginPath(); ctx.moveTo(wx, wy - 26); ctx.lineTo(wx + dir * wl, wy - 19 + Math.sin(s.time * 6) * 2.4); ctx.lineTo(wx, wy - 11); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,233,189,0.9)'; ctx.font = 'bold 12px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('WIND', wx, wy + 38);
  if (s.mode === 'charging') {
    meter(ctx, 250, 636, 420, 30, s.power / 100, '#ffb45e', `CAST POWER ${Math.round(s.power)}% · sweet spot ${SPOTS[s.spot].power}%`);
    // sweet-spot tick
    const sx = 250 + (SPOTS[s.spot].power / 100) * 420;
    ctx.fillStyle = '#7fe8a8'; ctx.fillRect(sx - 3, 630, 6, 42);
  }
  if (s.mode === 'reeling') {
    const col = s.tension > 78 ? '#ff5d47' : s.tension > 55 ? '#ffb45e' : '#7fe8a8';
    meter(ctx, 250, 636, 420, 30, s.tension / 100, col,
      `LINE TENSION ${Math.round(s.tension)}%${s.hooked && s.hooked.run ? ' — IT RUNS, RELEASE!' : ''}`);
    meter(ctx, 250, 676, 420, 20, s.reel, '#6fc3e8', `REEL PROGRESS ${Math.round(s.reel * 100)}%`);
  }
  if (s.mode === 'caught' && s.lastCatch) {
    const c = s.lastCatch;
    ctx.fillStyle = 'rgba(14,10,28,0.82)';
    ctx.beginPath(); ctx.roundRect(468, 556, 396, 128, 14); ctx.fill();
    ctx.strokeStyle = '#ffb45e'; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb45e'; ctx.font = 'bold 15px Trebuchet MS, sans-serif';
    ctx.fillText(`CATCH #${s.catches.length} LANDED`, 492, 586);
    ctx.fillStyle = '#ffe9bd'; ctx.font = 'bold 30px Trebuchet MS, sans-serif';
    ctx.fillText(c.species, 492, 620);
    ctx.font = 'bold 19px Trebuchet MS, sans-serif'; ctx.fillStyle = '#d8c9a8';
    ctx.fillText(`${c.kg.toFixed(1)} kg · sold for ${c.value} coins`, 492, 650);
    drawFish(ctx, c.sp, 792, 616, 108, false, 0.15);
  }
}
function meter(ctx, x, y, w, h, frac, col, label) {
  ctx.fillStyle = 'rgba(14,10,28,0.78)';
  ctx.beginPath(); ctx.roundRect(x - 8, y - 8, w + 16, h + 16, 11); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(10, w * Math.min(1, frac)), h, 8); ctx.fill();
  ctx.fillStyle = '#fff8ea'; ctx.font = 'bold 15.5px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 5.5);
}

export function drawScene(ctx, s) {
  drawSky(ctx, s);
  drawWater(ctx, s);
  drawPier(ctx, s);
  const tip = drawFisher(ctx, s);
  drawLineAndCatch(ctx, s, tip);
  drawMeters(ctx, s);
}
