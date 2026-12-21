// ============================================================
// COSTRUTTORE LIVELLI — trasforma la descrizione di un livello
// (in tile, vedi level1.js) in griglia + lista di oggetti.
//
// Coordinate in tile: x = colonna (0 = sinistra), y = riga (0 = alto, 14 = fondo).
// Il terreno normale è alto 3 tile: la sua superficie è la riga 12.
// ============================================================
window.GB = window.GB || {};
GB.LEVELS = GB.LEVELS || [];

GB.defineLevel = function (def) {
  GB.LEVELS.push(def);
  GB.LEVELS.sort((a, b) => a.id - b.id);
};

// Indici delle tile nel tileset: 0 superficie, 1 riempimento, 2 mattone, 3 blocco
GB.TILE = { EMPTY: -1, TOP: 0, FILL: 1, BRICK: 2, BLOCK: 3 };

GB.buildLevel = function (def) {
  const ROWS = 15, cols = def.width;
  const grid = [];
  for (let r = 0; r < ROWS; r++) grid.push(new Array(cols).fill(-1));
  const set = (c, r, v) => { if (c >= 0 && c < cols && r >= 0 && r < ROWS) grid[r][c] = v; };

  // Terreno: [x0, x1 (escluso), altezza=3]
  (def.ground || []).forEach(([x0, x1, h = 3]) => {
    for (let c = x0; c < x1; c++) for (let r = ROWS - h; r < ROWS; r++) set(c, r, r === ROWS - h ? GB.TILE.TOP : GB.TILE.FILL);
  });

  const groundTop = (c) => { for (let r = 0; r < ROWS; r++) if (grid[r][c] !== -1) return r; return null; };

  // Colonne (pilastri) appoggiate al terreno: {x, h, w=2}
  (def.pillars || []).forEach((p) => {
    for (let c = p.x; c < p.x + (p.w || 2); c++) {
      const top = groundTop(c); if (top === null) continue;
      for (let r = top - p.h; r < top; r++) set(c, r, GB.TILE.BLOCK);
    }
  });

  // Mattoni sospesi: {x, y, w=1, h=1}. Colpiti da sotto si rompono e danno un panettone.
  // Con solid: true restano blocchi fissi della mappa.
  // Pacchi regalo (gifts): {x, y, n=1} danno n panettoni, poi restano spenti.
  const giftAt = new Set((def.gifts || []).map((g) => g.x + ',' + g.y));
  const bricks = [];
  (def.solids || []).forEach((s) => {
    for (let c = s.x; c < s.x + (s.w || 1); c++) for (let r = s.y; r < s.y + (s.h || 1); r++) {
      if (s.solid) set(c, r, GB.TILE.BRICK);
      else if (!giftAt.has(c + ',' + r)) bricks.push({ x: c, y: r });
    }
  });

  const surface = (c) => groundTop(c);
  const T = 16;
  const onSurface = (x, hTiles) => { const top = surface(x); return top === null ? 11 : top - (hTiles || 1); };

  const coins = [];
  (def.coins || []).forEach((g) => {
    const n = g.n || 1;
    for (let i = 0; i < n; i++) {
      const arcY = g.arc ? Math.round(-Math.sin((i / Math.max(1, n - 1)) * Math.PI) * g.arc) : 0;
      coins.push({ x: g.x + i * (g.dx || 1), y: (g.y !== undefined ? g.y : onSurface(g.x + i) - 1) + arcY });
    }
  });

  const out = {
    def, cols, rows: ROWS, grid, surface,
    pixelW: cols * T,
    coins,
    specials: (def.specials || []).map((s) => ({ x: s.x, y: s.y })),
    bricks,
    gifts: (def.gifts || []).map((g) => ({ x: g.x, y: g.y, n: g.n || 1 })),
    secrets: (def.secrets || []).map((s) => ({ x: s.x, y: s.y, n: s.n || 5 })),
    infinite: (def.infinite || []).map((s) => ({ x: s.x, y: s.y })),
    oneways: (def.oneway || []).map((o) => ({ x: o.x, y: o.y, w: o.w || 3 })),
    movers: (def.movers || []).map((m) => ({ x: m.x, y: m.y, dx: m.dx || 0, dy: m.dy || 0, speed: m.speed || 40 })),
    spikes: [],
    enemies: (def.enemies || []).map((e) => ({ t: e.t, x: e.x, y: e.y !== undefined ? e.y : onSurface(e.x, 1) })),
    helpers: (def.helpers || []).map((h) => ({ t: h.t, x: h.x, y: onSurface(h.x, 1) })),
    signs: (def.signs || []).map((s) => ({ x: s.x, y: onSurface(s.x, 1), text: s.text })),
    start: { x: def.start, y: onSurface(def.start, 2) },
    checkpoint: def.checkpoint !== undefined ? { x: def.checkpoint, y: onSurface(def.checkpoint, 2) } : null,
    goal: def.goal !== undefined ? { x: def.goal, y: surface(def.goal) } : null,
    boss: def.boss || null,
  };
  (def.spikes || []).forEach((s) => {
    for (let c = s.x; c < s.x + (s.w || 1); c++) out.spikes.push({ x: c, y: (s.y !== undefined ? s.y : surface(c) - 1) });
  });
  return out;
};
