// ============================================================
// OGGETTI: palla da basket, muri speciali, panettoni, trappole,
// checkpoint, traguardo, piattaforme.
// ============================================================
window.GB = window.GB || {};

// Palla lanciata da Gucciboy
GB.Ball = class Ball extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir) {
    super(scene, x, y, 'ball', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.balls.add(this);
    this.body.setCircle(5, 0.5, 0.5);
    this.body.setVelocity(dir * GB.CONFIG.POWER.ballSpeed, -80);
    this.dir = dir;
    this.bounces = 0;
    this.bornAt = scene.time.now;
    this.setDepth(11);
  }
  preUpdate(time, dt) {
    super.preUpdate(time, dt);
    this.angle += this.dir * 18;
    const b = this.body;
    if (b.blocked.left || b.blocked.right || time - this.bornAt > 2200 || this.y > this.scene.levelBottom) return this.pop();
    if (b.blocked.down) {
      this.bounces++;
      if (this.bounces > 4) return this.pop();
      b.setVelocityY(-210);
      GB.Sound.play('bounce');
    }
    b.setVelocityX(this.dir * GB.CONFIG.POWER.ballSpeed);
  }
  pop() {
    if (!this.scene) return;
    this.scene.burst(this.x, this.y, 0xf28a1e, 5);
    this.destroy();
  }
};

// Palla da raccogliere che esce dal muro speciale
GB.BallPickup = class BallPickup extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, infinite) {
    super(scene, x, y, 'ball', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.pickups.add(this);
    this.body.setAllowGravity(false);
    this.body.setCircle(7, -1.5, -1.5);
    this.kind = 'ball';
    this.infinite = infinite;
    this.spawnY = y;
    this.setDepth(7).setScale(1.25);
    // esce dal muro e rimbalza davanti, così si raccoglie da terra
    scene.tweens.add({ targets: this, y: y - 18, duration: 220, ease: 'Quad.Out', onComplete: () => {
      if (!this.body) return;
      this.body.setAllowGravity(true);
      this.body.setBounce(0.45).setDragX(40);
      this.body.setVelocity(infinite ? 0 : 55, -140);
      this.body.setCollideWorldBounds(false);
    } });
  }
  preUpdate(t, dt) {
    super.preUpdate(t, dt);
    if (this.body && this.body.allowGravity) this.angle += this.body.velocity.x * 0.1;
    if (this.y > this.scene.levelBottom + 40) this.destroy();
  }
  collect(player) {
    player.giveBall(this.infinite);
    this.destroy();
  }
};

// Blocchi colpibili da sotto: muro speciale, segreto, muro infinito
GB.HitBlock = class HitBlock extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, kind, data) {
    const tex = { special: 'special', infinite: 'infinite', secret: 'secret', brick: 'brick', gift: 'gift' }[kind];
    super(scene, x, y, tex, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    scene.blocks.add(this);
    this.kind = kind;
    this.data2 = data || {};
    this.used = false;
    this.homeY = y;
    this.setDepth(5);
    if (kind === 'special') this.play('special_glow');
    if (kind === 'infinite') this.play('infinite_glow');
    if (kind === 'gift') { this.play('gift_glow'); this.left = this.data2.n || 1; }
    if (kind === 'secret') {
      this.setAlpha(0);
      this.body.checkCollision.up = this.body.checkCollision.left = this.body.checkCollision.right = false;
    }
  }

  // Sfondato da Gucciboy gigante: rilascia quello che contiene e sparisce
  smash(player) {
    const s = this.scene, x = this.x, y = this.y;
    s.enemies.getChildren().forEach((e) => {
      if (e.alive && Math.abs(e.x - this.x) < 14 && Math.abs(e.body.bottom - this.body.top) < 4) e.kill(this.x);
    });
    if (!this.used) {
      if (this.kind === 'brick') s.popCoin(this.x, this.y - 10);
      else if (this.kind === 'gift') for (let i = 0; i < this.left; i++) s.time.delayedCall(i * 110, () => s.popCoin(x, y - 10));
      else if (this.kind === 'secret') for (let i = 0; i < (this.data2.n || 5); i++) s.time.delayedCall(i * 110, () => s.popCoin(x, y - 10));
      else if (this.kind === 'special') new GB.BallPickup(s, this.x, this.y - 8, false);
    }
    GB.Sound.play('break');
    s.debris(this.x, this.y, this.kind === 'brick' ? 'brickbit' : undefined);
    s.cameras.main.shake(60, 0.003);
    this.destroy();
  }

  hit(player) {
    if (this.bumping) return;
    if (this.kind !== 'infinite' && this.used) { GB.Sound.play('bump'); return; }
    this.bumping = true;
    this.scene.tweens.add({ targets: this, y: this.homeY - 5, duration: 70, yoyo: true, onComplete: () => { this.bumping = false; this.y = this.homeY; } });
    // nemici sopra il blocco vengono colpiti
    this.scene.enemies.getChildren().forEach((e) => {
      if (e.alive && Math.abs(e.x - this.x) < 14 && Math.abs(e.body.bottom - this.body.top) < 4) e.kill(this.x);
    });
    if (this.kind === 'brick') {
      // il mattone si rompe e lascia un panettone
      GB.Sound.play('break');
      this.scene.debris(this.x, this.y, 'brickbit');
      this.scene.popCoin(this.x, this.y - 10);
      this.destroy();
      return;
    }
    if (this.kind === 'gift') {
      this.scene.popCoin(this.x, this.y - 10);
      this.left--;
      if (this.left <= 0) { this.used = true; this.anims.stop(); this.setTexture('used'); }
      return;
    }
    if (this.kind === 'special') {
      this.used = true;
      GB.Sound.play('break');
      this.anims.stop();
      this.setTexture('used');
      this.scene.debris(this.x, this.y);
      new GB.BallPickup(this.scene, this.x, this.y - 8, false);
    } else if (this.kind === 'secret') {
      this.used = true;
      this.setAlpha(1).setTexture('used');
      this.body.checkCollision.up = this.body.checkCollision.left = this.body.checkCollision.right = true;
      const n = this.data2.n || 5;
      for (let i = 0; i < n; i++) this.scene.time.delayedCall(i * 110, () => this.scene.popCoin(this.x, this.y - 10));
    } else if (this.kind === 'infinite') {
      GB.Sound.play('power');
      if (!player.power.ballInfinite) player.giveBall(true);
      const pk = this.scene.add.image(this.x, this.y - 10, 'ball').setDepth(7);
      this.scene.tweens.add({ targets: pk, y: this.y - 34, alpha: 0, duration: 400, onComplete: () => pk.destroy() });
    }
  }
};

// Piattaforma mobile (pentola). Il trasporto di Gucciboy è gestito in GameScene.update.
GB.Mover = class Mover extends Phaser.Physics.Arcade.Image {
  constructor(scene, x, y, m) {
    super(scene, x, y, 'mover');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.movers.add(this);
    this.body.setAllowGravity(false).setImmovable(true);
    this.body.setSize(44, 8).setOffset(2, 1); // si sta in piedi sul bordo della pentola
    this.body.checkCollision.down = this.body.checkCollision.left = this.body.checkCollision.right = false;
    this.ox = x; this.oy = y;
    this.rx = m.dx * 16; this.ry = m.dy * 16;
    this.speed = m.speed;
    this.dirX = this.rx ? 1 : 0; this.dirY = this.ry ? 1 : 0;
    this.setDepth(4);
    // vapore che sale dalla pentola
    this.steam = scene.add.particles(0, 0, 'dot', {
      follow: this, followOffset: { x: 0, y: -10 }, x: { min: -14, max: 14 },
      lifespan: 900, speedY: { min: -26, max: -14 }, scale: { start: 1.2, end: 0.2 }, alpha: { start: 0.6, end: 0 }, frequency: 220,
    }).setDepth(3);
  }
  tick() {
    if (this.rx) {
      if (this.x >= this.ox + this.rx) this.dirX = -1; else if (this.x <= this.ox) this.dirX = 1;
      this.body.setVelocityX(this.dirX * this.speed);
    }
    if (this.ry) {
      if (this.y >= this.oy + this.ry) this.dirY = -1; else if (this.y <= this.oy) this.dirY = 1;
      this.body.setVelocityY(this.dirY * this.speed);
    }
  }
};
