const test = require('node:test');
const assert = require('node:assert');
const load = require('./load');

const GB = load([
  'js/config/game.js', 'js/config/characters.js', 'js/levels/builder.js',
  'js/levels/level1.js', 'js/levels/level2.js', 'js/levels/level3.js', 'js/levels/level4.js', 'js/levels/level5.js',
]);

const MAX_GAP = 4;   // tile saltabili senza piattaforme
const MAX_RISE = 3;  // gradino massimo in salita

test('ci sono livelli con id consecutivi da 1', () => {
  assert.ok(GB.LEVELS.length >= 1);
  GB.LEVELS.forEach((l, i) => assert.strictEqual(l.id, i + 1));
});

for (const def of GB.LEVELS) {
  test(`livello ${def.id} (${def.name}) è giocabile`, () => {
    const lv = GB.buildLevel(def);
    assert.strictEqual(lv.grid.length, 15);
    assert.ok(lv.surface(def.start) !== null, 'partenza senza terreno');
    if (def.checkpoint !== undefined) assert.ok(lv.surface(def.checkpoint) !== null, 'checkpoint senza terreno');
    if (def.goal !== undefined) assert.ok(lv.surface(def.goal) !== null, 'traguardo senza terreno');
    assert.ok(def.goal !== undefined || def.boss, 'serve un traguardo o un boss');

    // superficie del solo terreno + pilastri (le piattaforme sospese non contano)
    const groundOnly = GB.buildLevel(Object.assign({}, def, { solids: [] }));
    let gap = 0, prev = null;
    for (let c = 0; c < def.width; c++) {
      const s = groundOnly.surface(c);
      if (s === null) { gap++; continue; }
      if (gap > MAX_GAP) {
        const x0 = c - gap, x1 = c - 1;
        const bridged = (def.movers || []).some((m) => m.x <= x1 && m.x + 3 + (m.dx || 0) >= x0)
          || (def.oneway || []).some((o) => o.x <= x1 && o.x + (o.w || 3) >= x0);
        assert.ok(bridged, `buca troppo larga (${gap}) alle colonne ${x0}-${x1} senza piattaforme`);
      }
      if (prev !== null && gap === 0) assert.ok(prev - s <= MAX_RISE, `gradino troppo alto alla colonna ${c}`);
      gap = 0; prev = s;
    }

    // nemici e aiutanti dentro il livello
    lv.enemies.forEach((e) => assert.ok(e.x >= 0 && e.x < def.width, `nemico fuori livello: ${e.t}@${e.x}`));
    lv.helpers.forEach((h) => assert.ok(lv.surface(h.x) !== null, `aiutante ${h.t} sospeso nel vuoto`));
    lv.enemies.forEach((e) => assert.ok(['wine', 'beer', 'flyer', 'pesti', 'steco'].includes(e.t), `tipo nemico sconosciuto ${e.t}`));
    // mattoni e pacchi regalo: in aria libera e raggiungibili con una testata
    [...lv.bricks, ...lv.gifts].forEach((b) => {
      assert.ok(!(lv.grid[b.y] && lv.grid[b.y][b.x] >= 0), `blocco dentro un muro a ${b.x},${b.y}`);
      const s = lv.surface(b.x);
      if (s !== null) assert.ok(s - b.y >= 3 && s - b.y <= 5, `blocco a ${b.x},${b.y} non raggiungibile di testa`);
    });
    // nessun nemico troppo vicino alla partenza
    lv.enemies.forEach((e) => assert.ok(Math.abs(e.x - def.start) > 8, `nemico troppo vicino alla partenza: ${e.x}`));
  });
}
