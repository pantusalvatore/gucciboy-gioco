// LIVELLO 1 — Il prato fuori casa (tutorial)
GB.defineLevel({
  id: 1,
  name: 'Il prato fuori casa',
  theme: 'prato',
  music: 'prato',
  intro: 'Tutorial: salta, schiaccia, occhio alla gamba rotta.',
  snow: true,
  width: 190,
  start: 3,
  checkpoint: 92,
  goal: 182,

  ground: [[0, 30], [32, 56], [56, 80], [83, 110], [113, 140], [143, 190]],
  pillars: [{ x: 58, h: 2 }, { x: 124, h: 1, w: 1 }, { x: 125, h: 2, w: 1 }, { x: 126, h: 3, w: 1 }, { x: 127, h: 3, w: 1 }],
  solids: [{ x: 14, y: 8, w: 3 }, { x: 116, y: 8, w: 3 }, { x: 38, y: 8, w: 2 }, { x: 41, y: 8, w: 2 }, { x: 160, y: 8, w: 4 }],
  oneway: [{ x: 98, y: 9, w: 3 }, { x: 103, y: 7, w: 3 }],
  specials: [{ x: 40, y: 8 }],
  gifts: [{ x: 15, y: 8, n: 3 }, { x: 22, y: 8 }, { x: 161, y: 8, n: 3 }, { x: 66, y: 8 }, { x: 117, y: 8 }],
  secrets: [{ x: 108, y: 8, n: 6 }],

  coins: [
    { x: 14, y: 7, n: 3 }, { x: 29, y: 9, n: 4, arc: 2 }, { x: 47, n: 4 }, { x: 79, y: 9, n: 5, arc: 2 },
    { x: 98, y: 8, n: 3 }, { x: 103, y: 6, n: 3 }, { x: 109, y: 9, n: 5, arc: 2 }, { x: 124, y: 7, n: 4 },
    { x: 139, y: 9, n: 5, arc: 2 }, { x: 160, y: 7, n: 4 }, { x: 170, n: 6 },
  ],

  signs: [
    { x: 6, text: 'Frecce per muoverti, SALTA per saltare!' },
    { x: 24, text: 'Salta sulle bottiglie per schiacciarle!' },
    { x: 34, text: 'Colpisci da sotto il muro speciale: palla da basket!' },
    { x: 61, text: 'Quello e\' Rizzu. Fidati di lui (piu\' o meno).' },
    { x: 86, text: 'L\'alberello e\' il checkpoint.' },
  ],

  helpers: [{ t: 'rizzu', x: 63 }],

  enemies: [
    { t: 'wine', x: 20 }, { t: 'wine', x: 46 }, { t: 'wine', x: 52 },
    { t: 'wine', x: 68 }, { t: 'wine', x: 71 }, { t: 'wine', x: 74 }, { t: 'wine', x: 77 },
    { t: 'wine', x: 100 }, { t: 'wine', x: 120 }, { t: 'wine', x: 135 },
    { t: 'wine', x: 150 }, { t: 'wine', x: 156 }, { t: 'wine', x: 168 },
  ],
});
