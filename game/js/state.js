// One evening on the pier: clock phase, coins, the catch log, gear levels and
// the live cast/reel machine fields the renderer reads.
import { makeRng } from './rng.js';

export const LANTERN_COUNT = 14;

export function createState(seed = 7) {
  return {
    rng: makeRng(seed),
    seed,
    time: 0,              // seconds played (animation clock)
    phase: 0.06,          // 0 = 17:40 dusk, 1 = 23:50 deep night
    coins: 60,
    catches: [],          // {species, kg, value, clock}
    dayValue: 0,
    spot: 0,
    tab: 'log',
    gear: { rod: 0, line: 0, bait: 0, lamp: 0 },
    mode: 'ready',        // ready | charging | flight | waiting | bite | reeling | caught | snapped
    power: 0,
    wind: 0,              // -1..1, shifts the landing point
    bobber: null,         // {x, y, vx, vy}
    splashAt: null,
    biteIn: 0,
    biteWindow: 0,
    hooked: null,         // {sp, kg, value, x, y, run, runT, stamina}
    tension: 0,           // 0..100, snap at 100
    reel: 0,              // 0..1 progress to the pier
    holding: false,
    message: 'Pick a spot, then hold Space to charge your cast.',
    messageT: 0,
    ripples: [],
    particles: [],
    swimmers: [],         // ambient fish silhouettes under the surface
    lastCatch: null,
    muted: false,
    casts: 0,
    snaps: 0,
  };
}

export function clockLabel(phase) {
  const mins = 17 * 60 + 40 + phase * (23 * 60 + 50 - (17 * 60 + 40));
  const h = Math.floor(mins / 60), m = Math.floor(mins % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
export function phaseLabel(phase) {
  if (phase < 0.25) return 'Dusk';
  if (phase < 0.55) return 'Last light';
  if (phase < 0.82) return 'Lantern dark';
  return 'Deep night';
}
export const lanternsLit = (s) => Math.min(LANTERN_COUNT, s.catches.length);

export function recordCatch(s, sp, kg) {
  const value = Math.max(3, Math.round(kg * sp.coinsPerKg));
  const entry = { species: sp.name, kg: Math.round(kg * 10) / 10, value, clock: clockLabel(s.phase) };
  s.catches.push(entry);
  s.dayValue += value;
  s.coins += value;
  s.lastCatch = { ...entry, sp };
  return entry;
}
