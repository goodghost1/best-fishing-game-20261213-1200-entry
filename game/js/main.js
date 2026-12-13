// EMBER PIER entry point: wires input, the animation loop, ambient swimmers
// and the side panels to the fishing machine.
import { createState } from './state.js';
import { SPECIES } from './species.js';
import { updateFishing, pressAction, releaseCast, say } from './fishing.js';
import { drawScene } from './render-scene.js';
import { renderPanels } from './panels.js';
import { buyUpgrade } from './shop.js';
import { stageShot } from './autopilot.js';
import { randRange, randPick } from './rng.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const s = createState(seed);
s.ambientSp = SPECIES[3];
s.wind = randRange(s.rng, -1, 1);
for (let i = 0; i < 6; i++) {
  s.swimmers.push({
    sp: randPick(s.rng, SPECIES), x: randRange(s.rng, 430, 880),
    y: randRange(s.rng, 520, 660), len: randRange(s.rng, 62, 118),
    vx: (i % 2 ? -1 : 1) * randRange(s.rng, 9, 22), seed: i * 1.7,
  });
}
const shot = params.get('shot');
if (shot) stageShot(s, shot);

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const els = {
  hud: document.getElementById('hud'),
  spots: document.getElementById('spots'),
  body: document.getElementById('tab-body'),
  tabLog: document.getElementById('tab-log'),
  tabShop: document.getElementById('tab-shop'),
};
const onSpot = (i) => { if (s.mode === 'ready' || s.mode === 'caught') { s.spot = i; } };
const onTab = (tab) => { s.tab = tab; };
const onBuy = (id) => { buyUpgrade(s, id); };

function press() {
  s.holding = true;
  pressAction(s);
}
function release() {
  s.holding = false;
  if (s.mode === 'charging') releaseCast(s);
}
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.key >= '1' && e.key <= '3') onSpot(Number(e.key) - 1);
  else if (e.key === 'l' || e.key === 'L') onTab('log');
  else if (e.key === 'b' || e.key === 'B') onTab('shop');
  else if (e.key === 'm' || e.key === 'M') { s.muted = !s.muted; say(s, s.muted ? 'Sound off.' : 'Sound on.'); }
});
addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });
canvas.addEventListener('pointerdown', press);
addEventListener('pointerup', release);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    s.time += dt;
    updateFishing(s, dt);
    for (const f of s.swimmers) {
      f.x += f.vx * dt;
      if (f.x < 410) f.vx = Math.abs(f.vx);
      if (f.x > 900) f.vx = -Math.abs(f.vx);
    }
  } else {
    s.time += dt * 0.25; // staged frames breathe slowly, state stays put
  }
  drawScene(ctx, s);
  renderPanels(s, els, onSpot, onTab, onBuy);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
