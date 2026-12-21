// LIVELLO 5 — Sala del pranzo della vigilia: il boss finale
GB.defineLevel({
  id: 5,
  name: 'La sala del pranzo',
  theme: 'sala',
  music: 'cantina',
  intro: 'Beppe Ribes è qui. E anche Lil Gioielliere.',
  width: 80,
  start: 3,
  checkpoint: 40,

  ground: [[0, 80]],
  oneway: [{ x: 51, y: 9, w: 3 }, { x: 70, y: 9, w: 3 }],
  // Il muro infinito compare nella terza fase del boss
  infinite: [{ x: 61, y: 8 }],
  solids: [{ x: 9, y: 8, w: 5 }, { x: 26, y: 8, w: 3 }],
  gifts: [{ x: 11, y: 8, n: 5 }, { x: 27, y: 8, n: 2 }],
  coins: [{ x: 8, n: 5 }, { x: 20, y: 9, n: 6, arc: 2 }, { x: 33, n: 5 }],

  boss: { x: 72, arenaStart: 46, arenaEnd: 80, cageX: 77 },

  enemies: [{ t: 'wine', x: 15 }, { t: 'beer', x: 24 }, { t: 'flyer', x: 32, y: 7 }],
});
