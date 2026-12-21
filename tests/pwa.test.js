// L'app installabile: manifest, icone e service worker devono essere coerenti con i file del gioco.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('il manifest è valido e le sue icone esistono', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.strictEqual(m.short_name, 'Gucciboy');
  assert.strictEqual(m.orientation, 'landscape');
  assert.ok(m.icons.some((i) => i.sizes === '192x192'));
  assert.ok(m.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));
  m.icons.forEach((i) => assert.ok(fs.existsSync(path.join(root, i.src)), 'manca ' + i.src));
});

test('il service worker salva tutti i file che il gioco carica', () => {
  const sw = read('sw.js');
  const files = [...sw.match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  files.filter((f) => f !== './').forEach((f) => assert.ok(fs.existsSync(path.join(root, f)), 'nel service worker ma non esiste: ' + f));
  const html = read('index.html');
  const used = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
  used.forEach((u) => assert.ok(files.includes(u), 'il gioco usa ' + u + ' ma il service worker non lo salva'));
  assert.ok(!/https?:\/\/[^"]*\.js/.test(html), 'nessuno script deve arrivare da internet');
});
