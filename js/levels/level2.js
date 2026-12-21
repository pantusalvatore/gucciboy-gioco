// LIVELLO 2 — La cucina (bottiglie, pentole mobili, primo incontro con Moji)
GB.defineLevel({
  id: 2,
  name: 'La cucina',
  theme: 'cucina',
  music: 'cucina',
  intro: 'Pentole che volano e birrette che saltano.',
  width: 200,
  start: 3,
  checkpoint: 100,
  goal: 192,

  ground: [[0, 24], [27, 45], [45, 60, 4], [60, 70], [78, 95], [95, 120], [127, 140], [140, 160, 4], [160, 175], [181, 200]],
  pillars: [{ x: 52, h: 2 }, { x: 110, h: 3 }],
  oneway: [{ x: 30, y: 8, w: 4 }, { x: 85, y: 8, w: 3 }, { x: 90, y: 6, w: 3 }, { x: 146, y: 6, w: 4 }],
  movers: [
    { x: 71, y: 10, dx: 3, speed: 35 },
    { x: 122, y: 8, dy: 2, speed: 30 },
    { x: 176, y: 10, dx: 2, speed: 30 },
  ],
  solids: [{ x: 18, y: 8, w: 2 }, { x: 21, y: 8, w: 1 }, { x: 130, y: 8, w: 2 }, { x: 133, y: 8, w: 2 }],
  specials: [{ x: 20, y: 8 }, { x: 132, y: 8 }],
  gifts: [{ x: 19, y: 8, n: 3 }, { x: 134, y: 8 }, { x: 8, y: 8 }, { x: 100, y: 8 }],
  secrets: [{ x: 91, y: 3, n: 8 }],
  spikes: [{ x: 63, w: 3 }, { x: 155, w: 2 }, { x: 186, w: 2 }],

  coins: [
    { x: 8, n: 4 }, { x: 30, y: 7, n: 4 }, { x: 46, y: 8, n: 5, arc: 1 }, { x: 70, y: 7, n: 8 },
    { x: 85, y: 7, n: 3 }, { x: 90, y: 5, n: 3 }, { x: 104, n: 4 }, { x: 121, y: 6, n: 5 },
    { x: 146, y: 5, n: 4 }, { x: 163, n: 5 }, { x: 176, y: 8, n: 5 },
  ],

  signs: [
    { x: 6, text: 'Le forchette pungono. Saltale!' },
    { x: 68, text: 'Sali sulla pentola: ti porta lei.' },
    { x: 96, text: 'Moji ti cura... ma la visita si paga.' },
  ],

  helpers: [{ t: 'moji', x: 98 }],

  enemies: [
    { t: 'wine', x: 15 }, { t: 'beer', x: 35 }, { t: 'wine', x: 40 }, { t: 'beer', x: 50 }, { t: 'wine', x: 57 },
    { t: 'beer', x: 67 }, { t: 'wine', x: 82 }, { t: 'beer', x: 88 }, { t: 'wine', x: 106 }, { t: 'beer', x: 116 },
    { t: 'wine', x: 130 }, { t: 'beer', x: 136 }, { t: 'wine', x: 145 }, { t: 'beer', x: 151 },
    { t: 'wine', x: 165 }, { t: 'beer', x: 171 }, { t: 'wine', x: 185 },
  ],
});
