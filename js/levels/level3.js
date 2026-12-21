// LIVELLO 3 — Il salotto del pranzo (Pesti, cotechini volanti, primo Stecozzzz)
GB.defineLevel({
  id: 3,
  name: 'Il salotto del pranzo',
  theme: 'salotto',
  music: 'salotto',
  intro: 'Occhio ai polpacci di Pesti.',
  width: 220,
  start: 3,
  checkpoint: 116,
  goal: 212,

  ground: [[0, 40], [43, 70], [70, 90, 5], [90, 110], [114, 140], [140, 160, 4], [160, 185], [189, 220]],
  pillars: [{ x: 36, h: 1 }],
  oneway: [
    { x: 20, y: 9, w: 5 }, { x: 48, y: 9, w: 4 }, { x: 54, y: 7, w: 4 }, { x: 96, y: 9, w: 6 },
    { x: 120, y: 8, w: 4 }, { x: 126, y: 6, w: 4 }, { x: 165, y: 9, w: 5 }, { x: 200, y: 9, w: 5 },
  ],
  specials: [{ x: 22, y: 5 }, { x: 128, y: 3 }],
  solids: [{ x: 9, y: 8, w: 5 }, { x: 148, y: 7, w: 4 }, { x: 192, y: 8, w: 3 }],
  gifts: [{ x: 11, y: 8, n: 3 }, { x: 149, y: 7 }, { x: 193, y: 8, n: 2 }],
  secrets: [{ x: 60, y: 3, n: 6 }, { x: 203, y: 5, n: 6 }],

  coins: [
    { x: 20, y: 8, n: 5 }, { x: 39, y: 9, n: 5, arc: 2 }, { x: 54, y: 6, n: 4 }, { x: 74, y: 9, n: 6 },
    { x: 96, y: 8, n: 6 }, { x: 109, y: 9, n: 6, arc: 2 }, { x: 126, y: 5, n: 4 }, { x: 146, y: 8, n: 6 },
    { x: 165, y: 8, n: 5 }, { x: 184, y: 9, n: 6, arc: 2 },
  ],

  signs: [
    { x: 44, text: 'Pesti corre forte. Saltagli in testa!' },
    { x: 92, text: 'Stecozzzz carica... e poi GNAAA! Schiva le onde!' },
  ],

  enemies: [
    { t: 'wine', x: 15 }, { t: 'wine', x: 30 }, { t: 'flyer', x: 35, y: 7 }, { t: 'pesti', x: 62 },
    { t: 'flyer', x: 80, y: 6 }, { t: 'wine', x: 85 }, { t: 'steco', x: 103 }, { t: 'flyer', x: 118, y: 5 },
    { t: 'wine', x: 132 }, { t: 'beer', x: 146 }, { t: 'pesti', x: 155 }, { t: 'flyer', x: 175, y: 7 },
    { t: 'steco', x: 180 }, { t: 'wine', x: 195 }, { t: 'flyer', x: 205, y: 6 },
  ],
});
