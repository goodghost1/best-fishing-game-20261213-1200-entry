// The cast → wait → bite → hook → reel machine. Spot depth and time of day
// pick the fish; gear levels bend cast reach, bite speed and tension.
import { SPECIES } from './species.js';
import { SPOTS, WATER_Y, ROD_TIP } from './spots.js';
import { recordCatch } from './state.js';
import { randRange, weightedPick } from './rng.js';
import { sfx } from './audio.js';

export function say(s, text) { s.message = text; s.messageT = 0; }

export function startCharge(s) {
  if (s.mode !== 'ready') return;
  s.mode = 'charging'; s.power = 0;
}
export function releaseCast(s) {
  if (s.mode !== 'charging') return;
  const spot = SPOTS[s.spot];
  const reach = 0.82 + s.gear.rod * 0.09;
  const landX = ROD_TIP.x + (s.power / 100) * 560 * reach + s.wind * 34;
  const flightT = 0.85;
  s.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (landX - ROD_TIP.x) / flightT,
    vy: (WATER_Y - ROD_TIP.y) / flightT - 0.5 * 620 * flightT,
  };
  s.mode = 'flight'; s.casts += 1;
  if (!s.muted) sfx.cast();
  const off = Math.abs(landX - spot.x);
  s.landingQuality = off < 46 + s.gear.rod * 16 ? 'clean' : off < 120 ? 'near' : 'wild';
}
function splash(s, x, y, n = 16, spread = 90) {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y, vx: randRange(s.rng, -spread, spread), vy: randRange(s.rng, -190, -40),
      life: randRange(s.rng, 0.35, 0.8), r: randRange(s.rng, 1.6, 4.2),
    });
  }
  s.ripples.push({ x, y: WATER_Y + 4, r: 6, life: 1 });
}
function pickFish(s) {
  const spot = SPOTS[s.spot];
  const pool = SPECIES.filter((sp) => sp.depth === spot.depth || (s.gear.bait >= 2 && sp.depth === 'deep'));
  return weightedPick(s.rng, pool, (sp) => {
    const inPhase = s.phase >= sp.phase[0] - 0.12 && s.phase <= sp.phase[1] + 0.12;
    let w = inPhase ? 3 : 0.35;
    if (sp.coinsPerKg > 120) w *= 0.45 + s.gear.bait * 0.35;
    if (s.landingQuality === 'clean') w *= 1.5;
    if (s.landingQuality === 'wild') w *= 0.6;
    return w;
  });
}
export function pressAction(s) {
  if (s.mode === 'ready') startCharge(s);
  else if (s.mode === 'bite') hookFish(s);
  else if (s.mode === 'caught' || s.mode === 'snapped') { s.mode = 'ready'; s.hooked = null; say(s, 'Hold Space to charge the next cast.'); }
}
export function hookFish(s) {
  const sp = pickFish(s);
  const kg = randRange(s.rng, sp.kg[0], sp.kg[1]) * (s.landingQuality === 'clean' ? 1.18 : 1);
  s.hooked = {
    sp, kg, x: s.bobber.x, y: WATER_Y + 26,
    run: false, runT: randRange(s.rng, 0.8, 1.6), stamina: 1,
  };
  s.mode = 'reeling'; s.tension = 34; s.reel = 0;
  say(s, `Hooked! Something ${kg > 2.5 ? 'heavy' : 'lively'} — hold to reel, release when it runs.`);
  splash(s, s.hooked.x, WATER_Y, 22, 120);
  if (!s.muted) sfx.hook();
}
function landFish(s) {
  const h = s.hooked;
  const entry = recordCatch(s, h.sp, h.kg);
  s.phase = Math.min(1, s.phase + 0.045);
  s.mode = 'caught';
  s.wind = randRange(s.rng, -1, 1);
  say(s, `${entry.species}, ${entry.kg.toFixed(1)} kg — sold for ${entry.value} coins. Lantern ${Math.min(14, s.catches.length)} of 14 lit.`);
  splash(s, 392, WATER_Y, 30, 140);
  if (!s.muted) { sfx.land(); setTimeout(() => sfx.coin(), 220); }
}
function snapLine(s) {
  s.mode = 'snapped'; s.snaps += 1;
  say(s, 'The line snapped at full tension. Ease off while the fish runs.');
  splash(s, s.hooked.x, WATER_Y, 18, 110);
  if (!s.muted) sfx.snap();
}

export function updateFishing(s, dt) {
  s.messageT += dt;
  if (s.mode === 'charging') {
    s.power = Math.min(100, s.power + dt * 62);
  } else if (s.mode === 'flight' && s.bobber) {
    const b = s.bobber;
    b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.y >= WATER_Y) {
      b.y = WATER_Y; s.mode = 'waiting';
      const spot = SPOTS[s.spot];
      s.biteIn = randRange(s.rng, spot.biteWait[0], spot.biteWait[1]) * (1 - s.gear.bait * 0.13);
      say(s, s.landingQuality === 'clean'
        ? `Clean landing in ${spot.name}. Watch the bobber…`
        : `Landed ${s.landingQuality === 'near' ? 'near' : 'wide of'} ${spot.name}. Watch the bobber…`);
      splash(s, b.x, WATER_Y, 14, 70);
      if (!s.muted) sfx.splash();
    }
  } else if (s.mode === 'waiting') {
    s.biteIn -= dt;
    if (s.rng() < dt * 0.7) s.ripples.push({ x: s.bobber.x + randRange(s.rng, -26, 26), y: WATER_Y + 5, r: 4, life: 0.8 });
    if (s.biteIn <= 0) {
      s.mode = 'bite';
      s.biteWindow = 0.85 + s.gear.lamp * 0.22;
      say(s, 'BITE! Press Space now to set the hook!');
      splash(s, s.bobber.x, WATER_Y, 10, 60);
      if (!s.muted) sfx.bite();
    }
  } else if (s.mode === 'bite') {
    s.biteWindow -= dt;
    if (s.biteWindow <= 0) {
      s.mode = 'ready'; s.bobber = null;
      say(s, 'Too slow — it took the bait and left. Cast again.');
    }
  } else if (s.mode === 'reeling' && s.hooked) {
    const h = s.hooked;
    h.runT -= dt;
    if (h.runT <= 0) {
      h.run = !h.run;
      h.runT = h.run ? randRange(s.rng, 0.7, 1.5) * (0.6 + h.sp.fight) : randRange(s.rng, 0.9, 1.9);
      if (h.run) splash(s, h.x, WATER_Y, 12, 90);
    }
    const lineEase = 1 - s.gear.line * 0.16;
    if (s.holding) {
      s.reel += dt * (h.run ? 0.028 : 0.16) * (1.15 - h.sp.fight * 0.35);
      s.tension += dt * (h.run ? 46 : 13) * h.sp.fight * lineEase + dt * 4;
      if (!s.muted && s.rng() < dt * 9) sfx.click();
    } else {
      s.tension -= dt * 30;
      if (h.run) s.reel -= dt * 0.02;
    }
    s.tension = Math.max(6, Math.min(100, s.tension));
    s.reel = Math.max(0, Math.min(1, s.reel));
    const startX = s.bobber ? s.bobber.x : 700;
    h.x = startX + (404 - startX) * s.reel + Math.sin(s.time * 3.1) * (h.run ? 16 : 6);
    h.y = WATER_Y + 24 - s.reel * 30 + Math.sin(s.time * 5.2) * 7;
    if (h.run && s.rng() < dt * 6) splash(s, h.x, WATER_Y, 3, 60);
    if (s.tension >= 100) snapLine(s);
    else if (s.reel >= 1) landFish(s);
  }
  // particles + ripples always settle
  for (const p of s.particles) { p.vy += 540 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
  s.particles = s.particles.filter((p) => p.life > 0 && p.y < WATER_Y + 60);
  for (const r of s.ripples) { r.r += dt * 46; r.life -= dt * 0.7; }
  s.ripples = s.ripples.filter((r) => r.life > 0);
}
export { splash };
