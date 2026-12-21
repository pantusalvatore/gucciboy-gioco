const test = require('node:test');
const assert = require('node:assert');
const load = require('./load');

const GB = load(['js/config/game.js', 'js/gfx/sprites.js']);

test('ogni sprite ha frame rettangolari della stessa misura', () => {
  for (const [key, def] of Object.entries(GB.SPRITES)) {
    const h = def.frames[0].length, w = def.frames[0][0].length;
    def.frames.forEach((rows, fi) => {
      assert.strictEqual(rows.length, h, `${key} frame ${fi}: altezza ${rows.length} != ${h}`);
      rows.forEach((row, y) => assert.strictEqual(row.length, w, `${key} frame ${fi} riga ${y}: "${row}" largo ${row.length} != ${w}`));
    });
  }
});

test('ogni colore usato esiste nella palette', () => {
  for (const [key, def] of Object.entries(GB.SPRITES)) {
    const pal = Object.assign({}, GB.PAL, def.pal || {});
    def.frames.forEach((rows) => rows.forEach((row) => [...row].forEach((ch) => {
      if (ch !== '.') assert.ok(pal[ch], `${key}: colore "${ch}" mancante`);
    })));
  }
});
