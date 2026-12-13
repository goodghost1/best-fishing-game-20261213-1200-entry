// The eight fish of Ember Pier. Each has its own body shape, palette, phase of
// day it prefers, depth band and coin value per kilo, so a catch is read at a
// glance in the log and on the line.
export const SPECIES = [
  { id: 'sprat',   name: 'Ember Sprat',    shape: 'slim',  body: '#e8834f', belly: '#f7c873', fin: '#b34a2e', kg: [0.1, 0.5],  coinsPerKg: 40,  phase: [0.0, 0.45], depth: 'shallow', fight: 0.25 },
  { id: 'perch',   name: 'Dusk Perch',     shape: 'deep',  body: '#c96f4a', belly: '#eec27f', fin: '#7e3b2c', stripes: '#8a4530', kg: [0.4, 1.6], coinsPerKg: 55, phase: [0.0, 0.7], depth: 'shallow', fight: 0.45 },
  { id: 'mullet',  name: 'Lantern Mullet', shape: 'slim',  body: '#9aa3b8', belly: '#e8e4d2', fin: '#5d6884', kg: [0.6, 2.2],  coinsPerKg: 60,  phase: [0.1, 0.8],  depth: 'channel', fight: 0.55 },
  { id: 'bream',   name: 'Copper Bream',   shape: 'deep',  body: '#b87333', belly: '#f0d29a', fin: '#7c4a1e', stripes: '#8f5a26', kg: [0.8, 3.0], coinsPerKg: 75, phase: [0.2, 0.9], depth: 'channel', fight: 0.65 },
  { id: 'pike',    name: 'Pier Pike',      shape: 'long',  body: '#5f7d5a', belly: '#cfd6a4', fin: '#3c5538', spots: '#dce6b8', kg: [1.2, 4.5], coinsPerKg: 85, phase: [0.15, 0.85], depth: 'channel', fight: 0.85 },
  { id: 'catfish', name: 'Mudwhisker',     shape: 'broad', body: '#6b5a72', belly: '#b8a6b8', fin: '#463a4e', whiskers: true, kg: [2.0, 7.0], coinsPerKg: 95, phase: [0.45, 1.0], depth: 'deep', fight: 1.0 },
  { id: 'eel',     name: 'Glass Eel',      shape: 'eel',   body: '#7fd4c9', belly: '#d8f6ee', fin: '#3f9a92', glow: '#9ff5e4', kg: [0.5, 1.8], coinsPerKg: 160, phase: [0.6, 1.0], depth: 'deep', fight: 0.7 },
  { id: 'koi',     name: 'Moon Koi',       shape: 'deep',  body: '#f2ead8', belly: '#ffffff', fin: '#e8b04b', patches: '#d94f30', glow: '#ffe9a8', kg: [1.5, 5.0], coinsPerKg: 220, phase: [0.7, 1.0], depth: 'deep', fight: 0.9 },
];

// Draw one fish centred at (x, y), `len` pixels nose-to-tail, facing left when
// flip is true. `bend` curves the body while it fights on the line.
export function drawFish(ctx, sp, x, y, len, flip, bend = 0) {
  const dir = flip ? -1 : 1;
  const h = len * (sp.shape === 'deep' ? 0.52 : sp.shape === 'broad' ? 0.44 : sp.shape === 'eel' ? 0.2 : sp.shape === 'long' ? 0.3 : 0.36);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(bend * 0.35);
  if (sp.glow) { ctx.shadowColor = sp.glow; ctx.shadowBlur = 26; }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.38, 0);
  ctx.lineTo(-len * 0.62, -h * 0.62);
  ctx.quadraticCurveTo(-len * 0.5, 0, -len * 0.62, h * 0.62);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  if (sp.shape === 'eel') {
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.1, -h * 0.9, -len * 0.45, -h * 0.2 + bend * 14);
    ctx.quadraticCurveTo(-len * 0.1, h * 0.75, len * 0.5, h * 0.28);
  } else {
    ctx.moveTo(len * 0.52, 0);
    ctx.quadraticCurveTo(len * 0.18, -h * 0.58, -len * 0.3, -h * 0.34);
    ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.3, h * 0.34);
    ctx.quadraticCurveTo(len * 0.18, h * 0.58, len * 0.52, 0);
  }
  ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // markings
  ctx.save(); ctx.clip();
  if (sp.stripes) {
    ctx.fillStyle = sp.stripes;
    for (let i = 0; i < 4; i++) ctx.fillRect(len * (0.22 - i * 0.17), -h / 2, len * 0.07, h);
  }
  if (sp.spots) {
    ctx.fillStyle = sp.spots;
    const pts = [[0.3, -0.14], [0.12, 0.1], [-0.05, -0.18], [-0.22, 0.06], [0.38, 0.12]];
    for (const [px, py] of pts) { ctx.beginPath(); ctx.arc(len * px, h * py, len * 0.045, 0, 7); ctx.fill(); }
  }
  if (sp.patches) {
    ctx.fillStyle = sp.patches;
    for (const [px, py, r] of [[0.28, -0.12, 0.16], [-0.02, 0.14, 0.2], [-0.3, -0.08, 0.13]]) {
      ctx.beginPath(); ctx.ellipse(len * px, h * py, len * r, h * r * 0.9, 0.4, 0, 7); ctx.fill();
    }
  }
  // scale sheen
  ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 1.4;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    ctx.beginPath();
    ctx.arc(len * (0.32 - c * 0.16), h * (-0.22 + r * 0.22), len * 0.075, 0.3, 2.4);
    ctx.stroke();
  }
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(len * 0.16, -h * 0.42);
  ctx.quadraticCurveTo(-len * 0.08, -h * 0.85, -len * 0.3, -h * 0.3);
  ctx.quadraticCurveTo(-len * 0.05, -h * 0.3, len * 0.16, -h * 0.42);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(len * 0.14, h * 0.3, len * 0.13, h * 0.16, 0.7, 0, 7);
  ctx.fill();
  // gill + eye + mouth (the hook point)
  ctx.strokeStyle = 'rgba(40,20,20,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(len * 0.3, 0, h * 0.34, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.14, len * 0.055, 0, 7); ctx.fill();
  ctx.fillStyle = '#1c1420'; ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.14, len * 0.03, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(40,20,20,0.6)';
  ctx.beginPath(); ctx.arc(len * 0.5, h * 0.05, len * 0.05, 0.4, 2.2); ctx.stroke();
  if (sp.whiskers) {
    ctx.strokeStyle = sp.belly; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(len * 0.48, h * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.72, h * 0.3 * s, len * 0.66, h * 0.62 * s); ctx.stroke();
    }
  }
  ctx.restore();
}
