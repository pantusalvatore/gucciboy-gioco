// Menu principale: il titolo è scritto sul gesso, con le firme degli amici.
window.GB = window.GB || {};

GB.MenuScene = class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    GB.hdCam(this);
    const W = GB.LW, H = GB.LH, cx = W / 2;
    const save = GB.Save.get();
    this.bg = this.add.tileSprite(0, 0, W, H, 'bg_prato').setOrigin(0);
    this.add.particles(0, 0, 'dot', { x: { min: 0, max: W }, y: -4, lifespan: 7000, speedY: { min: 15, max: 30 }, speedX: { min: -8, max: 8 }, scale: { min: 0.5, max: 1 }, alpha: 0.8, frequency: 140 }).setDepth(30);

    // Il gesso con il titolo
    const castW = Math.min(310, W - 140), castH = 100, castY = 54;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35).fillRoundedRect(cx - castW / 2 + 4, castY - castH / 2 + 4, castW, castH, 18);
    g.fillStyle(0xf7f5ee, 1).fillRoundedRect(cx - castW / 2, castY - castH / 2, castW, castH, 18);
    g.fillStyle(0xc9c4b5, 1);
    for (let x = cx - castW / 2 + 14; x < cx + castW / 2 - 10; x += 22) g.fillRect(x, castY - castH / 2 + 3, 1, castH - 6);
    GB.text(this, cx, castY - 44, 'Le avventure di', { align: 'center', dark: true });
    const title = GB.text(this, cx, castY - 31, 'Gucciboy', { size: 3, align: 'center', color: 0x1e5631 });
    GB.text(this, cx, castY + 8, GB.CONFIG.TEXT.subtitle, { size: 1, align: 'center', color: 0xb3202a });
    // firme a pennarello sul gesso
    [['Guarisci!', -castW / 2 + 14, castY + 28, 0x2b5fd9, -4], ['Forza bro', -40, castY + 30, 0xd12a2a, 3], ['GANG', castW / 2 - 50, castY + 27, 0x1e7a3c, -3]].forEach(([s, dx, y, col, ang]) => {
      GB.text(this, cx + dx, y, s, { color: col }).setAngle(ang).setAlpha(0.9);
    });
    this.tweens.add({ targets: title, y: title.y - 2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Gucciboy arrabbiato e la principessa
    const hero = this.add.sprite(46, H - 46, 'player', 0).setScale(2.4);
    this.tweens.add({ targets: hero, y: hero.y - 3, duration: 600, yoyo: true, repeat: -1 });
    const beppe = this.add.sprite(W - 54, H - 52, 'beppe', 0).setScale(2.7).play('beppe_cheer');
    this.add.image(W - 54, H - 54, 'cage').setScale(2.2).setAlpha(0.9);
    GB.text(this, W - 54, H - 12, 'Beppe Ribes', { align: 'center', color: 0xf49ac2 });

    // Pulsanti
    let y = 130;
    const startLevel = Math.min(save.unlocked, GB.LEVELS.length);
    GB.button(this, cx, y, startLevel > 1 ? 'Continua - livello ' + startLevel : 'Gioca', () => this.play(startLevel), { size: 2, width: 170 });
    y += 38;
    if (startLevel > 1) {
      GB.button(this, cx, y, 'Nuova partita', () => this.play(1, true), { width: 170, bg: 0x1e5631 });
      y += 24;
      // selezione livelli sbloccati
      GB.text(this, cx, y - 6, 'Livelli sbloccati', { align: 'center', color: 0xc9c4b5 });
      y += 14;
      const n = GB.LEVELS.length, step = 26, x0 = cx - ((n - 1) * step) / 2;
      GB.LEVELS.forEach((l, i) => {
        const ok = l.id <= save.unlocked;
        const b = GB.button(this, x0 + i * step, y, String(l.id), () => { if (ok) this.play(l.id); }, { bg: ok ? 0xb3202a : 0x444444, width: 18, padX: 4 });
        if (!ok) b.setAlpha(0.5);
      });
      y += 24;
    } else {
      GB.button(this, cx, y, 'Crediti', () => this.scene.start('Credits'), { width: 170, bg: 0x1e5631 });
      y += 30;
    }
    if (this.scale.fullscreenAvailable && !this.scale.isFullscreen) {
      GB.button(this, cx, Math.min(y + 2, H - 13), 'Schermo intero', () => {
        this.scale.startFullscreen();
        try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* non supportato */ }
      }, { bg: 0x14162e });
    }
    if (save.best) GB.text(this, 8, H - 12, 'Record panettoni: ' + save.best, { color: 0xe8b04a });

    // muto
    this.muteT = GB.text(this, W - 8, 6, '', { align: 'right', color: 0xc9c4b5 });
    const mz = this.add.zone(W - 30, 10, 60, 20).setInteractive();
    mz.on('pointerdown', () => { GB.Sound.unlock(); GB.Sound.toggleMute(); this.refreshMute(); });
    this.refreshMute();
    if (GB.Sound.isMuted() === false) GB.Sound.music('menu');
    this.input.once('pointerdown', () => { GB.Sound.unlock(); GB.Sound.music('menu'); });
    this.input.keyboard.once('keydown-ENTER', () => this.play(startLevel));
  }

  refreshMute() { this.muteT.setText(GB.txt(GB.Sound.isMuted() ? 'Audio: no' : 'Audio: si\'')); }

  update(t) { this.bg.tilePositionX = t * 0.01; }

  play(level, reset) {
    if (reset) GB.Save.reset();
    GB.newRun(level);
    GB.Sound.stopMusic();
    if (level === 1) this.scene.start('Story');
    else this.scene.start('Game');
  }
};
