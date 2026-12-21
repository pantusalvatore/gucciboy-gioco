// ============================================================
// NEMICI — statistiche in js/config/characters.js
// ============================================================
window.GB = window.GB || {};

GB.Enemy = class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, key, cfg) {
    super(scene, x, y, key, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.enemies.add(this);
    this.cfg = cfg;
    this.alive = true;
    this.awake = false;
    this.dir = -1;
    this.stompable = cfg.stompable !== false;
    this.setDepth(8);
  }

  get onGround() { return this.body.blocked.down || this.body.touching.down; }

  // I nemici si svegliano quando entrano nell'inquadratura.
  wakeCheck() {
    if (this.awake) return true;
    const cam = this.scene.cameras.main;
    if (this.x < cam.worldView.right + 40 && this.x > cam.worldView.x - 64) this.awake = true;
    return this.awake;
  }

  walk(speed, edges) {
    const b = this.body;
    if (b.blocked.left) this.dir = 1;
    else if (b.blocked.right) this.dir = -1;
    else if (edges && this.onGround) {
      const aheadX = this.x + this.dir * (b.halfWidth + 3);
      if (!this.scene.solidAt(aheadX, b.bottom + 4)) this.dir *= -1;
    }
    b.setVelocityX(this.dir * speed);
    this.setFlipX(this.dir > 0);
  }

  tick() {}

  preUpdate(time, dt) {
    super.preUpdate(time, dt);
    if (this.y > this.scene.levelBottom + 64) this.destroy();
  }

  // Schiacciato saltandoci sopra
  stomp() {
    if (!this.alive) return;
    this.alive = false;
    this.body.enable = false;
    this.anims.stop();
    GB.Sound.play('stomp');
    this.scene.tweens.add({ targets: this, scaleY: 0.25, y: this.y + this.height * 0.35, duration: 120 });
    this.scene.tweens.add({ targets: this, alpha: 0, delay: 300, duration: 200, onComplete: () => this.destroy() });
    this.scene.addScore(this.x, this.y);
  }

  // Colpito da palla o da Gucciboy gigante
  kill(fromX) {
    if (!this.alive) return;
    this.alive = false;
    this.anims.stop();
    this.setFlipY(true);
    this.body.checkCollision.none = true;
    this.body.setAllowGravity(true);
    this.body.setVelocity((this.x >= (fromX || 0) ? 1 : -1) * 70, -220);
    this.setDepth(40);
    GB.Sound.play('stomp');
    this.scene.time.delayedCall(1500, () => this.destroy());
    this.scene.addScore(this.x, this.y);
  }
};

// 1. Bottiglia di vino: cammina avanti e indietro
GB.Wine = class Wine extends GB.Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'wine', GB.CHARACTERS.enemies.wine);
    this.body.setSize(8, 14).setOffset(4, 2);
    this.play('wine_walk');
  }
  tick() { if (this.alive && this.wakeCheck()) this.walk(this.cfg.speed, true); }
};

// 3. Bottiglia di birra: saltella
GB.Beer = class Beer extends GB.Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'beer', GB.CHARACTERS.enemies.beer);
    this.body.setSize(8, 13).setOffset(4, 1);
    this.nextHop = 0;
  }
  tick(time, dt, player) {
    if (!this.alive || !this.wakeCheck()) return;
    const b = this.body;
    if (this.onGround) {
      b.setVelocityX(0);
      this.setFrame(0);
      if (time > this.nextHop) {
        if (Math.abs(player.x - this.x) < 220) this.dir = player.x < this.x ? -1 : 1;
        b.setVelocity(this.dir * this.cfg.speed * 2, -this.cfg.hop);
        this.nextHop = time + this.cfg.hopEveryMs;
      }
    } else {
      this.setFrame(1);
      if (b.blocked.left) this.dir = 1; else if (b.blocked.right) this.dir = -1;
      b.setVelocityX(this.dir * this.cfg.speed * 2);
    }
    this.setFlipX(this.dir > 0);
  }
};

// 2. Volante a forma di cotechino: vola in orizzontale a onda
GB.Flyer = class Flyer extends GB.Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'flyer', GB.CHARACTERS.enemies.flyer);
    this.body.setAllowGravity(false);
    this.body.setSize(20, 9).setOffset(3, 5);
    this.baseY = y; this.homeX = x; this.t0 = Math.random() * 1000;
    this.play('flyer_fly');
  }
  tick(time) {
    if (!this.alive || !this.wakeCheck()) return;
    const c = this.cfg;
    if (this.x < this.homeX - 70) this.dir = 1;
    if (this.x > this.homeX + 70) this.dir = -1;
    this.body.setVelocityX(this.dir * c.speed);
    this.y = this.baseY + Math.sin((time + this.t0) / 1000 * Math.PI * 2 * c.waveHz) * c.waveAmp;
    this.setFlipX(this.dir < 0);
  }
};

// 4. PESTI: polpacci enormi, ti insegue quando ti vede
GB.Pesti = class Pesti extends GB.Enemy {
  constructor(scene, x, y) {
    super(scene, x, y - 4, 'pesti', GB.CHARACTERS.enemies.pesti);
    this.body.setSize(10, 22).setOffset(3, 2);
    this.chasing = false; this.announced = false;
  }
  tick(time, dt, player) {
    if (!this.alive || !this.wakeCheck()) return;
    const dx = player.x - this.x, dy = player.y - this.y;
    if (!this.chasing && !player.dead && Math.abs(dx) < this.cfg.sight && Math.abs(dy) < 90) {
      this.chasing = true;
      if (!this.announced) {
        this.announced = true;
        GB.Sound.play('pesti');
        GB.say(this.scene, this, this.cfg.quote, 1500, { bg: 0xffe0e0, pause: true });
      }
    }
    if (this.chasing && (Math.abs(dx) > 340 || player.dead)) this.chasing = false;
    const b = this.body;
    if (this.chasing) {
      this.dir = dx < 0 ? -1 : 1;
      b.setVelocityX(this.dir * this.cfg.speed);
      if (this.onGround && ((this.dir < 0 && b.blocked.left) || (this.dir > 0 && b.blocked.right))) b.setVelocityY(-300);
      this.anims.play('pesti_run', true);
    } else {
      b.setVelocityX(0);
      this.anims.stop(); this.setFrame(0);
    }
    this.setFlipX(this.dir < 0);
  }
};

// 5. STECOZZZZ: lento, carica e urla GNAAA! sparando onde sonore
GB.Steco = class Steco extends GB.Enemy {
  constructor(scene, x, y) {
    super(scene, x, y - 4, 'steco', GB.CHARACTERS.enemies.steco);
    this.body.setSize(8, 22).setOffset(4, 1);
    this.mode = 'walk';
    this.nextScream = 0;
  }
  tick(time) {
    if (!this.alive || !this.wakeCheck()) return;
    const c = this.cfg;
    if (!this.nextScream) this.nextScream = time + 1500;
    if (this.mode === 'walk') {
      this.walk(c.speed, true);
      this.anims.play('steco_walk', true);
      this.setFlipX(this.dir < 0);
      if (time > this.nextScream) this.startCharge(time);
    } else {
      this.body.setVelocityX(0);
    }
  }
  startCharge() {
    const c = this.cfg;
    this.mode = 'charge';
    this.anims.stop(); this.setFrame(0);
    GB.Sound.play('charge');
    GB.say(this.scene, this, '...', c.chargeMs - 100, { bg: 0xfff3b0 });
    // avviso: trema e diventa rosso
    this.chargeTween = this.scene.tweens.add({ targets: this, x: this.x + 1, duration: 40, yoyo: true, repeat: Math.floor(c.chargeMs / 80) });
    this.chargeFlash = this.scene.time.addEvent({ delay: 100, repeat: Math.floor(c.chargeMs / 100), callback: () => { if (this.alive) this.isTinted ? this.clearTint() : this.setTint(0xff6060); } });
    this.scene.time.delayedCall(c.chargeMs, () => this.scream());
  }
  scream() {
    if (!this.alive) return;
    const c = this.cfg;
    this.clearTint();
    this.mode = 'scream';
    this.setFrame(2);
    GB.Sound.play('gnaaa');
    GB.say(this.scene, this, c.scream, 900, { bg: 0xfff3b0 });
    new GB.Wave(this.scene, this.x - 8, this.y - 2, -1, c);
    new GB.Wave(this.scene, this.x + 8, this.y - 2, 1, c);
    this.scene.time.delayedCall(700, () => {
      if (!this.alive) return;
      this.mode = 'walk';
      this.nextScream = this.scene.time.now + c.screamEveryMs;
    });
  }
  stomp() { if (this.chargeTween) this.chargeTween.stop(); super.stomp(); }
  kill(x) { if (this.chargeTween) this.chargeTween.stop(); this.clearTint(); super.kill(x); }
};

// Onda sonora: se ti tocca perdi una vita
GB.Wave = class Wave extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, dir, cfg) {
    super(scene, x, y, 'wave', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    scene.hazards.add(this);
    this.body.setAllowGravity(false);
    this.body.setSize(8, 18).setOffset(dir > 0 ? 4 : 2, 3);
    this.setFlipX(dir < 0);
    this.body.setVelocityX(dir * cfg.waveSpeed);
    this.setDepth(9);
    this.play('wave_pulse');
    this.setScale(0.6);
    scene.tweens.add({ targets: this, scale: 1.2, duration: 400 });
    scene.tweens.add({ targets: this, alpha: 0, delay: cfg.waveLifeMs - 300, duration: 300, onComplete: () => this.destroy() });
  }
};

GB.ENEMY_TYPES = { wine: GB.Wine, beer: GB.Beer, flyer: GB.Flyer, pesti: GB.Pesti, steco: GB.Steco };
