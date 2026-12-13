// Deterministic staged states for screenshots (?shot=cover|cast|reel|shop).
// Each one plays the real machine forward with a fixed seed: catches go
// through recordCatch, so the log, coins and lanterns are genuine game state.
import { SPECIES } from './species.js';
import { recordCatch } from './state.js';
import { randRange } from './rng.js';
import { say } from './fishing.js';

const byId = (id) => SPECIES.find((sp) => sp.id === id);

// Land `n` fish across the evening, phase advancing as it does in play.
function playEvening(s, plan) {
  for (const [id, kgFrac, phase] of plan) {
    s.phase = phase;
    const sp = byId(id);
    recordCatch(s, sp, sp.kg[0] + (sp.kg[1] - sp.kg[0]) * kgFrac);
    s.casts += 1;
  }
}
function hookStaged(s, id, kg, x, tension, reel, run) {
  const sp = byId(id);
  s.hooked = { sp, kg, x, y: 430, run, runT: 2, stamina: 1 };
  s.bobber = { x: x + 190, y: 452, vx: 0, vy: 0 };
  s.mode = 'reeling'; s.tension = tension; s.reel = reel; s.holding = !run;
}

export function stageShot(s, shot) {
  s.muted = true;
  if (shot === 'cast') {
    playEvening(s, [['sprat', 0.7, 0.05], ['perch', 0.6, 0.1], ['mullet', 0.5, 0.15]]);
    s.phase = 0.17; s.spot = 1; s.wind = 0.45;
    s.mode = 'charging'; s.power = 71;
    say(s, 'Charging a cast to The Channel — release near the green tick.');
  } else if (shot === 'reel') {
    playEvening(s, [
      ['sprat', 0.8, 0.05], ['perch', 0.7, 0.12], ['mullet', 0.6, 0.2], ['bream', 0.55, 0.3],
      ['perch', 0.9, 0.38], ['pike', 0.5, 0.46], ['bream', 0.8, 0.52], ['mullet', 0.85, 0.57],
    ]);
    s.phase = 0.6; s.spot = 1; s.gear = { rod: 1, line: 1, bait: 0, lamp: 0 };
    hookStaged(s, 'pike', 3.4, 598, 87, 0.46, true);
    say(s, 'It runs! Release the reel or the line snaps at 100%.');
  } else if (shot === 'shop') {
    playEvening(s, [
      ['sprat', 0.7, 0.05], ['perch', 0.8, 0.13], ['mullet', 0.7, 0.22], ['bream', 0.6, 0.32],
      ['pike', 0.55, 0.42], ['catfish', 0.5, 0.55], ['bream', 0.9, 0.63], ['eel', 0.6, 0.7],
    ]);
    s.phase = 0.74; s.spot = 2; s.tab = 'shop';
    s.gear = { rod: 2, line: 1, bait: 1, lamp: 0 };
    s.coins += 640; // unspent evening takings, so every price reads affordable-or-not honestly
    s.mode = 'caught';
    say(s, 'Glass Eel sold. Spend the evening coins before the deep hole wakes.');
  } else { // cover: deep night, every lantern lit, a Moon Koi on a taut line
    playEvening(s, [
      ['sprat', 0.8, 0.04], ['perch', 0.75, 0.1], ['mullet', 0.65, 0.17], ['bream', 0.6, 0.25],
      ['perch', 0.95, 0.32], ['pike', 0.55, 0.4], ['bream', 0.85, 0.47], ['mullet', 0.9, 0.54],
      ['catfish', 0.55, 0.62], ['pike', 0.8, 0.69], ['eel', 0.7, 0.76], ['catfish', 0.85, 0.82],
      ['eel', 0.95, 0.88], ['koi', 0.6, 0.93],
    ]);
    s.phase = 0.95; s.spot = 2; s.tab = 'log';
    s.gear = { rod: 2, line: 2, bait: 2, lamp: 1 };
    hookStaged(s, 'koi', 4.6, 556, 78, 0.62, false);
    s.hooked.y = 424;
    say(s, 'Deep night, all 14 lanterns lit — a Moon Koi on the line!');
  }
  // ambient swimmers for the staged frame
  s.swimmers = SPECIES.slice(0, 6).map((sp, i) => ({
    sp, x: 470 + i * 74 + randRange(s.rng, -18, 18), y: 540 + (i % 3) * 52,
    len: 74 + (i % 4) * 16, vx: i % 2 ? -14 : 14, seed: i * 1.7,
  }));
  s.ambientSp = byId('bream');
  s.time = 12.5;
}
