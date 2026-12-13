// The pier shop: four upgrade tracks bought with fish coins. Each level
// changes a real number in the cast / bite / reel machine.
export const UPGRADES = [
  { id: 'rod', icon: '🎣', name: 'Emberwood Rod', desc: 'Longer casts, wider landing zone', prices: [90, 220, 460] },
  { id: 'line', icon: '🧵', name: 'Braided Line', desc: 'Tension climbs slower, snaps rarer', prices: [80, 200, 420] },
  { id: 'bait', icon: '🦐', name: 'Glow Bait', desc: 'Bites come faster, rarer fish lean in', prices: [100, 240, 500] },
  { id: 'lamp', icon: '🏮', name: 'Storm Lantern', desc: 'Night spots stay open, bite window wider', prices: [110, 260, 540] },
];
export const MAX_LEVEL = 3;
export function nextPrice(s, up) {
  const lvl = s.gear[up.id];
  return lvl >= MAX_LEVEL ? null : up.prices[lvl];
}
export function buyUpgrade(s, id) {
  const up = UPGRADES.find((u) => u.id === id);
  const price = nextPrice(s, up);
  if (price === null || s.coins < price) return false;
  s.coins -= price;
  s.gear[id] += 1;
  s.message = `${up.name} upgraded to level ${s.gear[id]}.`;
  return true;
}
