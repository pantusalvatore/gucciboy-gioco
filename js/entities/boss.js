// ============================================================
// BOSS FINALE — Lil Gioielliere. 3 fasi da 10 colpi:
//  1) lancia bottiglie   2) schizzi di alcol a ventaglio + salti
//  3) palline di cacca rimbalzanti; compare il MURO INFINITO
// Si colpisce saltandogli in testa o con le palle da basket.
// ============================================================
window.GB = window.GB || {};

GB.BossShot = class BossShot extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, vx, vy) {
    super(scene, x, y, kind, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.hazards.add(this);
    this.kind = kind;
    this.body.setVelocity(vx, vy);
    const k = this.frame.customData.k || 1; // le misure del corpo sono in unità del vecchio disegno
    this.body.setSize((this.width - 2) / k, (this.height - 2) / k);
    this.bounces = 0;
    this.setDepth(12);
  }
  preUpdate(t, dt) {
    super.preUpdate(t, dt);
    if (this.kind !== 'poop') this.angle += 12;
    const b = this.body;
    if (this.y > this.scene.levelBottom) return this.destroy();
    if (b.velocity.y > 0 && this.scene.solidAt(this.x, this.y + this.height / 2)) {
      if (this.kind === 'poop' && this.bounces < 3) {
        this.bounces++;
        b.setVelocityY(-260 + this.bounces * 50);
        GB.Sound.play('bounce');
      } else this.splat();
    }
  }
  splat() {
    if (!this.scene) return;
    GB.Sound.play('splat');
    this.scene.burst(this.x, this.y, this.kind === 'poop' ? 0x7a5230 : 0x7d2440, 8);
    this.destroy();
  }
};

GB.Boss = class Boss extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, cfg) {
    const T = 16;
    super(scene, cfg.x * T, 12 * T - 24, 'boss', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.cfg = cfg;
    this.C = GB.CONFIG.BOSS;
    this.Q = GB.CHARACTERS.boss.quotes;
    this.setScale(1.5).setDepth(9);
    this.body.setSize(14, 28).setOffset(5, 3);
    this.hits = GB.state.bossHits || 0;
    this.phase = Math.min(this.C.phases - 1, Math.floor(this.hits / this.C.hpPerPhase));
    this.active2 = false;
    this.defeated = false;
    this.busy = false;
    this.invulnUntil = 0;
    this.nextAttack = 0;
    this.dir = -1;
    this.applyPhaseLook();

    // Beppe Ribes in gabbia
    const gy = 12 * T;
    this.beppe = scene.add.sprite(cfg.cageX * T, gy, 'beppe', 0).setOrigin(0.5, 1).setDepth(5);
    this.cage = scene.add.image(cfg.cageX * T, gy + 1, 'cage').setOrigin(0.5, 1).setDepth(6);

    scene.physics.add.collider(this, scene.layer);
    scene.physics.add.overlap(scene.player, this, (p) => this.onPlayer(p));
    scene.physics.add.overlap(scene.balls, this, (a, b) => {
      const ball = a === this ? b : a;
      ball.pop();
      this.hit(350);
    });
    this.wall = null;
  }

  applyPhaseLook() {
    this.setTexture(['boss', 'boss2', 'boss3'][this.phase], 0);
    if (this.phase === 2 && !this.stink) {
      this.stink = this.scene.add.particles(0, 0, 'stink', {
        follow: this, followOffset: { y: -20 }, x: { min: -14, max: 14 }, lifespan: 900, speedY: -25, alpha: { start: 0.9, end: 0 }, frequency: 220,
      }).setDepth(10);
    }
    if (this.phase === 2) this.revealInfinite();
  }

  revealInfinite() {
    this.scene.infiniteBlocks.forEach((b) => {
      if (b.visible) return;
      b.setVisible(true); b.body.enable = true;
      b.setScale(0.1);
      this.scene.tweens.add({ targets: b, scale: 1, duration: 400, ease: 'Back.Out' });
      if (this.active2) GB.say(this.scene, b, 'Muro infinito: palle senza fine!', 2200, { bg: 0xffe9b0 });
    });
  }

  startFight() {
    const s = this.scene, T = 16;
    this.active2 = true;
    GB.state.checkpoint = true;   // morendo si riparte dall'ingresso dell'arena
    const x0 = this.cfg.arenaStart * T, x1 = this.cfg.arenaEnd * T;
    // chiude l'arena
    const cam = s.cameras.main, w = Math.max(cam.width, x1 - x0);
    cam.setBounds(x1 - w, 0, w, GB.CONFIG.VIEW_H);
    this.wall = s.add.rectangle(x0 - 4, 0, 8, GB.CONFIG.VIEW_H * 2, 0x000000, 0);
    s.physics.add.existing(this.wall, true);
    s.physics.add.collider(s.player, this.wall);
    s.physics.add.collider(s.enemies, this.wall);
    GB.Sound.music('boss');
    GB.say(s, this, this.phase === 0 ? this.Q.intro : this.phase === 1 ? this.Q.phase2 : this.Q.phase3, 2200, { bg: 0xffe0e0, pause: true });
    s.time.delayedCall(2300, () => GB.say(s, this.beppe, GB.CHARACTERS.princess.captive, 2000, { bg: 0xffe0f0, pause: true }));
    this.nextAttack = s.time.now + 1800;
    if (this.phase === 2) this.revealInfinite();
  }

  tick(time, dt, P) {
    if (this.defeated) return;
    const T = 16;
    if (!this.active2) {
      if (!P.dead && P.x > this.cfg.arenaStart * T + 24) this.startFight();
      this.body.setVelocityX(0);
      return;
    }
    this.setFlipX(P.x > this.x);
    if (this.busy) { if (this.body.blocked.down) this.body.setVelocityX(0); return; }

    // cammina avanti e indietro
    const speed = [32, 45, 55][this.phase];
    const minX = (this.cfg.arenaStart + 3) * T, maxX = (this.cfg.arenaEnd - 5) * T;
    if (this.x < minX) this.dir = 1; else if (this.x > maxX) this.dir = -1;
    if (this.body.blocked.down) this.body.setVelocityX(this.dir * speed);

    if (time > this.nextAttack && !P.dead) {
      this.attack(P);
      this.nextAttack = time + [2600, 2200, 2000][this.phase];
    }
  }

  attack(P) {
    const s = this.scene;
    this.setFrame(1);
    s.time.delayedCall(320, () => { if (!this.defeated) this.setFrame(0); });
    GB.Sound.play('bossthrow');
    const g = GB.CONFIG.GRAVITY;
    const aim = (tt, spreadX) => {
      const dx = (P.x + (spreadX || 0)) - this.x, dy = P.y - (this.y - 20);
      return [dx / tt, (dy - 0.5 * g * tt * tt) / tt];
    };
    if (this.phase === 0) {
      const [vx, vy] = aim(1.2);
      new GB.BossShot(s, this.x, this.y - 20, 'bottle', vx, vy);
    } else if (this.phase === 1) {
      [-40, 0, 40].forEach((sp, i) => { const [vx, vy] = aim(1.0 + i * 0.2, sp * 1.5); new GB.BossShot(s, this.x, this.y - 20, 'splash', vx, vy); });
      if (Math.random() < 0.5 && this.body.blocked.down) {
        this.body.setVelocityY(-330);
        s.time.delayedCall(750, () => s.cameras.main.shake(120, 0.006));
      }
    } else {
      [0, 1].forEach((i) => {
        const dir = P.x < this.x ? -1 : 1;
        new GB.BossShot(s, this.x, this.y - 20, 'poop', dir * (70 + i * 50), -220 - i * 60);
      });
    }
  }

  onPlayer(P) {
    if (this.defeated || P.dead || !this.active2) return;
    const falling = P.body.velocity.y > 0;
    const above = P.body.bottom <= this.body.top + 12;
    if (falling && above) {
      P.bounce(true);
      P.body.setVelocityY(-380);
      if (this.hit(900)) P.giveBallRain(GB.CONFIG.POWER.ballRain);
    } else if (this.scene.time.now > this.invulnUntil - 600) {
      P.hurt();
    }
  }

  hit(invulnMs) {
    const s = this.scene;
    if (this.defeated || !this.active2 || s.time.now < this.invulnUntil) return false;
    this.invulnUntil = s.time.now + invulnMs;
    this.hits++;
    GB.Sound.play('bosshit');
    this.setTint(0xffffff).setTintFill(0xffffff);
    s.time.delayedCall(90, () => this.clearTint());
    this.setFrame(2);
    s.time.delayedCall(300, () => { if (!this.defeated) this.setFrame(0); });
    if (Math.random() < 0.5) GB.say(s, this, Phaser.Utils.Array.GetRandom(this.Q.hit), 1200, { bg: 0xffe0e0 });

    const total = this.C.hpPerPhase * this.C.phases;
    if (this.hits >= total) { this.defeat(); return true; }
    const newPhase = Math.floor(this.hits / this.C.hpPerPhase);
    if (newPhase !== this.phase) {
      this.phase = newPhase;
      GB.state.bossHits = this.hits;   // checkpoint della fase
      this.busy = true;
      s.cameras.main.shake(300, 0.012);
      this.body.setVelocityY(-300);
      GB.say(s, this, this.phase === 1 ? this.Q.phase2 : this.Q.phase3, 2200, { bg: 0xffe0e0, pause: true });
      s.time.delayedCall(700, () => this.applyPhaseLook());
      s.time.delayedCall(1300, () => { this.busy = false; this.nextAttack = s.time.now + 800; });
    }
    return true;
  }

  defeat() {
    const s = this.scene;
    this.defeated = true;
    this.active2 = false;
    GB.Sound.stopMusic();
    GB.Sound.play('flag');
    s.hazards.getChildren().slice().forEach((h) => h.destroy());
    if (this.stink) this.stink.stop();
    GB.say(s, this, this.Q.defeat, 1800, { bg: 0xffe0e0, pause: true });
    this.setFrame(2);
    s.time.delayedCall(1200, () => {
      this.body.checkCollision.none = true;
      this.setFlipY(true);
      this.body.setVelocity(0, -250);
    });
    // la gabbia si apre e Beppe corre da Gucciboy
    s.time.delayedCall(1800, () => {
      s.tweens.add({ targets: this.cage, y: -40, duration: 700, ease: 'Quad.In' });
      this.beppe.play('beppe_cheer');
      s.tweens.add({ targets: this.beppe, x: s.player.x + 20, duration: 1200, delay: 500 });
      s.player.frozen = true;
      GB.say(s, this.beppe, GB.CHARACTERS.princess.rescued, 2500, { bg: 0xffe0f0, pause: true });
    });
    s.time.delayedCall(4600, () => GB.say(s, s.player, GB.CHARACTERS.player.winQuote, 2200));
    s.time.delayedCall(7000, () => {
      GB.Save.unlock(GB.LEVELS.length);
      GB.Save.setBest(GB.state.coins);
      s.scene.stop('UI');
      s.scene.start('Victory');
    });
  }
};
