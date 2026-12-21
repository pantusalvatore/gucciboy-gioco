// ============================================================
// HUD (vite, panettoni, timer power-up, vita boss) + comandi touch.
// I tasti touch sono letti ogni frame da tutti i puntatori attivi:
// si può tenere premuto DESTRA e SALTA insieme e far scivolare il pollice.
// ============================================================
window.GB = window.GB || {};
GB.touch = { left: false, right: false, jump: false, throw: false };

GB.UIScene = class UIScene extends Phaser.Scene {
  constructor() { super('UI'); }

  create() {
    GB.hdCam(this);
    const W = GB.LW, H = GB.LH;
    this.W = W; this.H = H;
    this.input.addPointer(3);

    // --- HUD in alto a sinistra ---
    // barra fissa in alto: qui stanno contatori, pulsanti, barra del boss e dialoghi
    const panel = this.add.graphics();
    panel.fillStyle(0x14162e, 1).fillRect(0, 0, W, GB.CONFIG.BAR);
    panel.fillStyle(0x3a3f66, 1).fillRect(0, GB.CONFIG.BAR - 1, W, 1);
    this.add.image(14, 16, 'heart').setScale(2);
    this.livesText = GB.text(this, 24, 6, 'x5', { size: 2 });
    this.add.image(76, 16, 'panettone').setScale(1.5);
    this.coinText = GB.text(this, 86, 6, 'x000', { size: 2, color: 0xffd24a });

    // --- timer dei power-up ---
    this.timers = {};
    const mk = (key, icon, color, y) => {
      const g = this.add.graphics();
      const img = this.add.image(12, y, icon).setScale(icon === 'syringe' ? 0.8 : 1);
      const t = GB.text(this, 22, y - 4, '');
      this.timers[key] = { g, img, t, color, y };
    };
    mk('ball', 'ball', 0xf28a1e, 34);
    mk('giant', 'syringe', 0x7cf04a, 48);
    mk('undies', 'heart', 0xe23b8a, 62);

    // --- barra del boss ---
    this.bossG = this.add.graphics();
    this.bossName = GB.text(this, W / 2, 6, '', { align: 'center', color: 0xe8b04a });

    // --- pausa e muto in alto a destra ---
    this.makeIconBtn(W - 16, 14, 'pause', () => this.scene.get('Game').pauseGame());
    this.muteBtn = this.makeIconBtn(W - 42, 14, 'mute', () => { GB.Sound.toggleMute(); this.drawIcons(); });

    // --- comandi touch ---
    this.showTouch = this.sys.game.device.input.touch || GB.CONFIG.DEBUG || /touch/.test(location.search);
    this.pad = this.add.graphics().setDepth(5);
    this.btnLabels = [
      GB.text(this, W - 38, H - 44, 'SALTA', { align: 'center' }).setDepth(6),
      GB.text(this, W - 96, H - 30, 'LANCIA', { align: 'center' }).setDepth(6),
    ];
    if (!this.showTouch) {
      this.btnLabels.forEach((l) => l.setVisible(false));
      GB.text(this, W / 2, H - 12, 'Frecce  Spazio: salta  X: lancia  P: pausa', { align: 'center', color: 0xc9c4b5 }).setAlpha(0.7);
    }
  }

  makeIconBtn(x, y, kind, cb) {
    const g = this.add.graphics();
    const zone = this.add.zone(x, y, 26, 24).setInteractive();
    zone.on('pointerdown', () => { GB.Sound.unlock(); cb(); });
    const b = { g, x, y, kind };
    this.iconBtns = this.iconBtns || [];
    this.iconBtns.push(b);
    this.drawIcons();
    return b;
  }

  drawIcons() {
    (this.iconBtns || []).forEach((b) => {
      const g = b.g; g.clear();
      g.fillStyle(0x14162e, 0.6).fillRoundedRect(b.x - 11, b.y - 10, 22, 20, 3);
      g.fillStyle(0xf2f0e6, 1);
      if (b.kind === 'pause') { g.fillRect(b.x - 4, b.y - 5, 3, 10); g.fillRect(b.x + 1, b.y - 5, 3, 10); }
      else {
        g.fillRect(b.x - 6, b.y - 2, 3, 5); g.fillTriangle(b.x - 3, b.y - 2, b.x + 2, b.y - 6, b.x + 2, b.y + 7).fillTriangle(b.x - 3, b.y + 3, b.x + 2, b.y - 6, b.x + 2, b.y + 7);
        if (GB.Sound.isMuted()) { g.lineStyle(2, 0xd12a2a, 1).lineBetween(b.x - 7, b.y - 7, b.x + 7, b.y + 7); }
        else { g.fillRect(b.x + 4, b.y - 2, 1, 5); g.fillRect(b.x + 6, b.y - 4, 1, 9); }
      }
    });
  }

  readTouch() {
    const W = this.W, H = this.H;
    const t = { left: false, right: false, jump: false, throw: false };
    const jx = W - 38, jy = H - 40, tx = W - 96, ty = H - 26;
    const R = GB.CONFIG.RES;
    this.input.manager.pointers.forEach((q) => {
      if (!q.isDown) return;
      const p = { x: q.x / R, y: q.y / R };   // da pixel veri a misure logiche
      if (p.y < 70) return;
      if (p.x < W * 0.34) {
        if (p.x < 60) t.left = true; else t.right = true;
      } else if (p.x > W * 0.55) {
        const dj = Phaser.Math.Distance.Between(p.x, p.y, jx, jy), dt = Phaser.Math.Distance.Between(p.x, p.y, tx, ty);
        if (dj <= dt) t.jump = true; else t.throw = true;
      }
    });
    return t;
  }

  drawPad(t, canThrow) {
    const g = this.pad, W = this.W, H = this.H;
    g.clear();
    if (!this.showTouch) return;
    const btn = (x, y, r, on, col) => {
      g.fillStyle(0x000000, 0.25).fillCircle(x + 2, y + 2, r);
      g.fillStyle(col, on ? 0.75 : 0.35).fillCircle(x, y, r);
      g.lineStyle(2, 0xf2f0e6, on ? 0.9 : 0.5).strokeCircle(x, y, r);
    };
    btn(32, H - 32, 24, t.left, 0x14162e);
    btn(88, H - 32, 24, t.right, 0x14162e);
    g.fillStyle(0xf2f0e6, 0.9);
    g.fillTriangle(22, H - 32, 38, H - 42, 38, H - 22);
    g.fillTriangle(98, H - 32, 82, H - 42, 82, H - 22);
    btn(W - 38, H - 40, 28, t.jump, 0x1e5631);
    btn(W - 96, H - 26, 20, t.throw, canThrow ? 0xf28a1e : 0x555555);
    this.btnLabels[1].setAlpha(canThrow ? 1 : 0.4);
    this.btnLabels[0].setPosition(W - 38, H - 44);
    this.btnLabels[1].setPosition(W - 96, H - 30);
  }

  update() {
    const game = this.scene.get('Game');
    const st = GB.state;
    const t = this.readTouch();
    GB.touch = t;
    if (!game || !game.player || !st) return;
    const P = game.player;

    this.livesText.setText(GB.txt('x' + st.lives));
    this.coinText.setText(GB.txt('x' + String(st.coins).padStart(3, '0')));
    this.drawPad(t, P.canThrow);

    // Timer dei power-up (barra che si svuota)
    const C = GB.CONFIG.POWER;
    const vals = {
      ball: P.power.ballInfinite ? { r: 1, label: 'PALLE INFINITE' } : P.power.ballCount > 0 && !(P.power.ball > 0) ? { r: Math.min(1, P.power.ballCount / GB.CONFIG.POWER.ballRain), label: 'PALLE x' + P.power.ballCount } : P.power.ball > 0 ? { r: P.power.ball / C.ballMs, label: 'PALLA ' + Math.ceil(P.power.ball / 1000) + 's' + (P.isGiant ? ' (pausa)' : '') } : null,
      giant: P.power.giant > 0 ? { r: P.power.giant / C.giantMs, label: 'GIGANTE ' + Math.ceil(P.power.giant / 1000) + 's' } : null,
      undies: P.power.undies > 0 ? { r: P.power.undies / C.undiesMs, label: 'MUTANDE ' + Math.ceil(P.power.undies / 1000) + 's' } : null,
    };
    let row = 0;
    Object.keys(this.timers).forEach((k) => {
      const tm = this.timers[k], v = vals[k];
      tm.g.clear();
      const vis = !!v;
      tm.img.setVisible(vis); tm.t.setVisible(vis);
      if (!vis) return;
      const y = 42 + row * 15; row++;
      tm.img.setY(y); tm.t.setY(y - 4);
      tm.g.fillStyle(0x14162e, 0.6).fillRoundedRect(4, y - 7, 130, 14, 4);
      tm.g.fillStyle(tm.color, 0.9).fillRect(22, y + 4, Math.max(0, 106 * v.r), 2);
      tm.t.setText(GB.txt(v.label));
      if (v.r < 0.25 && !P.power.ballInfinite) tm.img.setAlpha(Math.floor(this.time.now / 150) % 2 ? 0.3 : 1); else tm.img.setAlpha(1);
    });
    if (this.timers.undies.img.visible) this.timers.undies.img.setTint(0xe23b8a);

    // Barra vita del boss
    this.bossG.clear();
    const boss = game.boss;
    if (boss && boss.active2) {
      const total = GB.CONFIG.BOSS.hpPerPhase * GB.CONFIG.BOSS.phases;
      // nella barra in alto, tra i contatori e i pulsanti
      const zx0 = 160, zx1 = this.W - 62, cxz = (zx0 + zx1) / 2;
      const w = Math.min(200, zx1 - zx0 - 8), x = cxz - w / 2;
      const label = GB.CHARACTERS.boss.name + ' ' + (boss.phase + 1) + '/' + GB.CONFIG.BOSS.phases;
      this.bossName.setPosition(cxz, 3);
      this.bossName.setText(GB.txt(label.length * 9 < zx1 - zx0 ? label : 'Boss ' + (boss.phase + 1) + '/' + GB.CONFIG.BOSS.phases));
      this.bossG.fillStyle(0x000000, 0.6).fillRect(x - 2, 17, w + 4, 8);
      this.bossG.fillStyle(0xd12a2a, 1).fillRect(x, 19, w * (1 - boss.hits / total), 4);
      for (let i = 1; i < GB.CONFIG.BOSS.phases; i++) this.bossG.fillStyle(0xf2f0e6, 1).fillRect(x + (w * i) / GB.CONFIG.BOSS.phases, 17, 1, 8);
    } else this.bossName.setText('');
  }
};
