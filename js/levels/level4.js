// LIVELLO 4 — La cantina (tutti i nemici, trappole, entrambi gli aiutanti)
GB.defineLevel({
  id: 4,
  name: 'La cantina',
  theme: 'cantina',
  music: 'cantina',
  intro: 'Buio, botti e forchette. Tutti contro la gamba rotta.',
  width: 240,
  start: 3,
  checkpoint: 127,
  goal: 234,

  ground: [[0, 30], [33, 50], [50, 62, 5], [62, 80], [88, 110], [110, 125, 4], [125, 140], [146, 170], [170, 190], [197, 215], [218, 240]],
  pillars: [{ x: 92, h: 2 }, { x: 172, h: 2 }],
  oneway: [{ x: 40, y: 8, w: 3 }, { x: 100, y: 8, w: 4 }, { x: 160, y: 8, w: 3 }, { x: 225, y: 8, w: 3 }],
  movers: [
    { x: 81, y: 10, dx: 3, speed: 40 },
    { x: 141, y: 8, dy: 3, speed: 35 },
    { x: 191, y: 10, dx: 3, speed: 45 },
  ],
  specials: [{ x: 46, y: 8 }, { x: 130, y: 8 }, { x: 207, y: 8 }],
  solids: [{ x: 8, y: 8, w: 4 }, { x: 148, y: 8, w: 4 }, { x: 211, y: 8, w: 3 }],
  gifts: [{ x: 9, y: 8, n: 3 }, { x: 150, y: 8, n: 2 }, { x: 212, y: 8 }],
  secrets: [{ x: 102, y: 4, n: 6 }, { x: 228, y: 4, n: 6 }],
  spikes: [{ x: 20, w: 2 }, { x: 70, w: 3 }, { x: 118, w: 2 }, { x: 155, w: 2 }, { x: 180, w: 3 }, { x: 203, w: 2 }],

  coins: [
    { x: 10, n: 4 }, { x: 29, y: 9, n: 5, arc: 2 }, { x: 40, y: 7, n: 3 }, { x: 52, y: 8, n: 6 },
    { x: 81, y: 8, n: 6 }, { x: 100, y: 7, n: 4 }, { x: 113, y: 9, n: 5 }, { x: 141, y: 6, n: 4 },
    { x: 160, y: 7, n: 3 }, { x: 175, y: 9, n: 5 }, { x: 191, y: 8, n: 6 }, { x: 222, n: 6 },
  ],

  signs: [
    { x: 6, text: 'Ultimo sforzo prima del pranzo!' },
    { x: 130, text: 'Moji e\' di turno anche in cantina.' },
  ],

  helpers: [{ t: 'rizzu', x: 36 }, { t: 'moji', x: 134 }],

  enemies: [
    { t: 'wine', x: 15 }, { t: 'wine', x: 25 }, { t: 'beer', x: 45 }, { t: 'beer', x: 56 },
    { t: 'flyer', x: 65, y: 7 }, { t: 'pesti', x: 75 }, { t: 'steco', x: 96 }, { t: 'wine', x: 106 },
    { t: 'flyer', x: 115, y: 6 }, { t: 'beer', x: 121 }, { t: 'wine', x: 150 }, { t: 'pesti', x: 165 },
    { t: 'steco', x: 176 }, { t: 'flyer', x: 185, y: 7 }, { t: 'beer', x: 200 }, { t: 'wine', x: 211 },
    { t: 'steco', x: 225 }, { t: 'flyer', x: 230, y: 6 },
  ],
});
