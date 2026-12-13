// The three casting spots off the pier. Depth decides which species can bite;
// distance decides how much cast power a clean landing takes.
export const SPOTS = [
  { id: 'shallow', name: 'Pier Posts', sub: 'shallow · quick bites', depth: 'shallow', x: 492, power: 38, biteWait: [1.6, 4.2] },
  { id: 'channel', name: 'The Channel', sub: 'mid-water · steady', depth: 'channel', x: 652, power: 62, biteWait: [2.4, 5.6] },
  { id: 'deep', name: 'The Deep Hole', sub: 'deep · rare night fish', depth: 'deep', x: 812, power: 86, biteWait: [3.2, 7.0] },
];
export const WATER_Y = 452; // surface line in scene coordinates
export const ROD_TIP = { x: 356, y: 318 };
export const FISHER = { x: 292, deckY: 486 };
