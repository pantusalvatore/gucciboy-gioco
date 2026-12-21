// Avvio del gioco.
window.GB = window.GB || {};

// Stato della partita in corso
GB.newRun = function (level) {
  GB.state = { level: level || 1, lives: GB.CONFIG.PLAYER.lives, coins: 0, checkpoint: false, collected: new Set(), bossHits: 0 };
  return GB.state;
};

// Pulsante pixel riutilizzabile
GB.button = function (scene, x, y, label, onClick, opts) {
  opts = opts || {};
  const t = GB.text(scene, 0, 0, label, { size: opts.size || 1, color: opts.color });
  const padX = opts.padX || 8, padY = opts.padY || 5;
  const w = Math.max(opts.width || 0, Math.ceil(t.width) + padX * 2), h = Math.ceil(t.height) + padY * 2;
  const g = scene.add.graphics();
  const draw = (pressed) => {
    g.clear();
    g.fillStyle(0x000000, 0.5).fillRect(-w / 2 + 3, -h / 2 + 3, w, h);
    g.fillStyle(0xf2f0e6, 1).fillRect(-w / 2 - 1 + (pressed ? 2 : 0), -h / 2 - 1 + (pressed ? 2 : 0), w + 2, h + 2);
    g.fillStyle(opts.bg || 0xb3202a, 1).fillRect(-w / 2 + (pressed ? 2 : 0), -h / 2 + (pressed ? 2 : 0), w, h);
    t.setPosition(-t.width / 2 + (pressed ? 2 : 0), -t.height / 2 + 1 + (pressed ? 2 : 0));
  };
  draw(false);
  const c = scene.add.container(x, y, [g, t]).setSize(w + 8, h + 8).setDepth(opts.depth || 100);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => draw(true));
  c.on('pointerout', () => draw(false));
  c.on('pointerup', () => { draw(false); GB.Sound.unlock(); GB.Sound.play('select'); onClick(); });
  c.label = t;
  return c;
};

(function () {
  const vw = Math.max(window.innerWidth, window.innerHeight);
  const vh = Math.min(window.innerWidth, window.innerHeight) || 1;
  const aspect = Phaser.Math.Clamp(vw / vh, 1.5, 2.2);
  const W = Math.round((GB.CONFIG.VIEW_H * aspect) / 2) * 2;
  GB.VIEW_W = W;

  // Niente zoom col doppio tocco / pinch, niente menu contestuale
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || e.scale !== 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  let lastTouch = 0;
  document.addEventListener('touchend', (e) => { const now = Date.now(); if (now - lastTouch < 300) e.preventDefault(); lastTouch = now; }, { passive: false });
  // Audio sbloccato al primo tocco
  ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, () => GB.Sound.unlock(), { passive: true }));

  // Pausa automatica se si gira il telefono in verticale o si cambia app
  const autoPause = () => {
    if (!GB.game) return;
    const portrait = window.innerHeight > window.innerWidth && GB.game.device.input.touch;
    if (!(document.hidden || portrait)) return;
    const g = GB.game.scene.getScene('Game');
    if (g && GB.game.scene.isActive('Game')) g.pauseGame();
  };
  window.addEventListener('resize', autoPause);

  // App installabile e gioco senza internet (serve https o localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  document.addEventListener('visibilitychange', autoPause);

  // misure logiche dello schermo (quelle usate da tutte le scene)
  GB.LW = W; GB.LH = GB.CONFIG.VIEW_H;
  // le scene disegnano in misure logiche; la telecamera le ingrandisce alla risoluzione vera
  GB.hdCam = (scene) => scene.cameras.main.setZoom(GB.CONFIG.RES).setOrigin(0, 0);

  GB.game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W * GB.CONFIG.RES,
    height: GB.CONFIG.VIEW_H * GB.CONFIG.RES,
    backgroundColor: '#14162e',
    pixelArt: true,
    roundPixels: true,
    physics: { default: 'arcade', arcade: { gravity: { y: GB.CONFIG.GRAVITY }, debug: GB.CONFIG.DEBUG, tileBias: 20 } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    scene: [GB.BootScene, GB.MenuScene, GB.StoryScene, GB.GameScene, GB.UIScene,
      GB.PauseScene, GB.GameOverScene, GB.VictoryScene, GB.CreditsScene].filter(Boolean),
  });
})();
