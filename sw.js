// Service worker: rende il gioco installabile e giocabile anche senza internet.
// Strategia "prima la rete": con internet arriva sempre l'ultima versione pubblicata,
// senza internet si usa la copia salvata. Se aggiungi un file al gioco, aggiungilo a FILES
// (il test tests/pwa.test.js controlla che l'elenco sia completo).
const CACHE = 'gucciboy-v3';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'js/vendor/phaser.min.js',
  'js/config/game.js',
  'js/config/characters.js',
  'js/gfx/font.js',
  'js/gfx/sprites.js',
  'js/gfx/hd.js',
  'js/gfx/tiles.js',
  'js/gfx/world.js',
  'js/gfx/backdrop.js',
  'js/audio/audio.js',
  'js/save.js',
  'js/levels/builder.js',
  'js/levels/level1.js',
  'js/levels/level2.js',
  'js/levels/level3.js',
  'js/levels/level4.js',
  'js/levels/level5.js',
  'js/entities/bubble.js',
  'js/entities/player.js',
  'js/entities/enemies.js',
  'js/entities/items.js',
  'js/entities/helpers.js',
  'js/entities/boss.js',
  'js/scenes/boot.js',
  'js/scenes/menu.js',
  'js/scenes/story.js',
  'js/scenes/game.js',
  'js/scenes/ui.js',
  'js/scenes/overlays.js',
  'js/main.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // rete con un limite di tempo: con una connessione lenta si gioca con la copia salvata
      const res = await Promise.race([
        fetch(req),
        new Promise((_, no) => setTimeout(() => no(new Error('lenta')), 4000)),
      ]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('index.html'));
      if (hit) return hit;
      throw err;
    }
  })());
});
