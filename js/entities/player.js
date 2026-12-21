// ============================================================
// GUCCIBOY — il giocatore (con gamba ingessata).
// Regole dei power-up (vedi docs/design.md):
//  - Siringa (gigante) ha priorità: invincibile, uccide toccando,
//    la palla da basket va in pausa e non si lancia finché si è giganti.
//  - Mutande: solo estetica + gag, si somma a tutto.
//  - Ripreso lo stesso power-up: il timer riparte da capo.
// ============================================================
window.GB = window.GB || {};

GB.Player = class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(10);
    this.body.setSize(10, 22).setOffset(3, 2);
    this.body.setMaxVelocity(400, 600);
    this.C = GB.CONFIG.PLAYER;
    this.P = GB.CONFIG.POWER;
    this.facing = 1;
    this.dead = false;
    this.frozen = false;
    this.power = { ball: 0, giant: 0, undies: 0, ballInfinite: false, ballCount: 0 };
    this.lastGroundAt = 0;
    this.jumpBufferedAt = -1000;
    this.jumping = false;
    this.lastThrowAt = 0;
    this.invulnUntil = scene.time.now + this.C.spawnInvulnMs;
    this.shrinking = false;
    this.play('p_idle');
  }

  get onGround() { return this.body.blocked.down || this.body.touching.down; }
  get isGiant() { return this.power.giant > 0; }
  get hasBalls() { return this.power.ball > 0 || this.power.ballInfinite || this.power.ballCount > 0; }
  get canThrow() { return !this.isGiant && this.hasBalls; }
  get prefix() { return this.power.undies > 0 ? 'u_' : 'p_'; }

  tick(ctrl, time, dt) {
    if (this.dead) return;
    const body = this.body;
    this.updatePowers(time, dt);
    if (this.frozen) { body.setVelocityX(0); this.anim('idle'); return; }

    // --- movimento orizzontale ---
    const dir = (ctrl.right ? 1 : 0) - (ctrl.left ? 1 : 0);
    const accel = this.onGround ? this.C.accel : this.C.airAccel;
    const target = dir * this.C.speed;
    const vx = body.velocity.x;
    const step = accel * dt / 1000;
    if (dir !== 0) {
      body.setVelocityX(Math.abs(target - vx) <= step ? target : vx + Math.sign(target - vx) * step);
      this.facing = dir;
    } else {
      const fr = (this.onGround ? 1400 : 300) * dt / 1000;
      body.setVelocityX(Math.abs(vx) <= fr ? 0 : vx - Math.sign(vx) * fr);
    }
    this.setFlipX(this.facing < 0);

    // --- salto (con coyote time e buffer) ---
    if (this.onGround) { this.lastGroundAt = time; if (body.velocity.y >= 0) this.jumping = false; }
    if (ctrl.jumpPressed) this.jumpBufferedAt = time;
    const canJump = this.onGround || (time - this.lastGroundAt < this.C.coyoteMs && !this.jumping);
    if (time - this.jumpBufferedAt < this.C.bufferMs && canJump) {
      body.setVelocityY(-this.C.jump);
      this.jumping = true;
      this.jumpBufferedAt = -1000;
      this.lastGroundAt = -1000;
      GB.Sound.play('jump');
    }
    if (this.jumping && !ctrl.jump && body.velocity.y < -120) {
      body.setVelocityY(body.velocity.y * this.C.jumpCut);
      this.jumping = false;
    }

    // --- lancio palla ---
    if (ctrl.throwPressed) this.tryThrow(time);

    // --- animazione ---
    if (!this.onGround) this.anim('jump');
    else if (Math.abs(body.velocity.x) > 10) this.anim('walk');
    else this.anim('idle');

    // lampeggio durante l'invulnerabilità
    if (time < this.invulnUntil && !this.isGiant) this.setAlpha(Math.floor(time / 80) % 2 ? 0.4 : 1);
    else this.setAlpha(1);
  }

  anim(name) {
    const key = this.prefix + name;
    if (this.anims.currentAnim && this.anims.currentAnim.key === key) return;
    this.play(key, true);
  }

  tryThrow(time) {
    if (!this.canThrow) {
      if (this.isGiant && this.hasBalls) GB.Sound.play('bump');
      return;
    }
    // con le palle del boss (a numero) si tira più svelti e se ne possono avere più in aria
    const rain = this.power.ballCount > 0 && !this.power.ballInfinite && !(this.power.ball > 0);
    if (time - this.lastThrowAt < (rain ? this.P.ballRainCooldownMs : this.P.ballCooldownMs)) return;
    if (this.scene.balls.countActive(true) >= (rain ? this.P.ballRainMax : this.P.maxBalls)) return;
    this.lastThrowAt = time;
    if (rain) this.power.ballCount--;
    new GB.Ball(this.scene, this.x + this.facing * 8, this.y - 2, this.facing);
    GB.Sound.play('throw');
  }

  updatePowers(time, dt) {
    const p = this.power;
    if (p.giant > 0) {
      p.giant -= dt;
      if (p.giant <= 0) { p.giant = 0; this.endGiant(); }
    } else if (p.ball > 0) {
      p.ball -= dt;               // la palla scorre solo quando non si è giganti
      if (p.ball <= 0) { p.ball = 0; this.scene.events.emit('power-end', 'ball'); }
    }
    if (p.undies > 0) {
      p.undies -= dt;
      if (p.undies <= 0) { p.undies = 0; this.scene.events.emit('power-end', 'undies'); }
    }
  }

  // 20 palle da basket ogni volta che si schiaccia Lil Gioielliere
  giveBallRain(n) {
    this.power.ballCount += n;
    GB.Sound.play('power');
    GB.say(this.scene, this, GB.CHARACTERS.player.ballRainQuote, 1100);
  }

  giveBall(infinite) {
    if (infinite) this.power.ballInfinite = true;
    else this.power.ball = this.P.ballMs;
    GB.Sound.play('power');
    GB.say(this.scene, this, GB.CHARACTERS.player.ballQuote, 1400);
  }

  giveGiant() {
    const wasGiant = this.isGiant;
    this.power.giant = this.P.giantMs;
    if (wasGiant) return;
    this.setScale(this.P.giantScale);
    this.y -= 12 * (this.P.giantScale - 1); // i piedi restano a terra
    this.body.updateFromGameObject();
    GB.Sound.play('giant');
    this.scene.cameras.main.shake(250, 0.01);
    GB.say(this.scene, this, GB.CHARACTERS.player.giantQuote, 1600);
  }

  endGiant() {
    GB.Sound.play('shrink');
    this.shrinking = true;
    let n = 0;
    this.scene.time.addEvent({
      delay: 90, repeat: 5, callback: () => {
        n++;
        this.setScale(n % 2 ? 1.4 : this.P.giantScale);
        if (n === 6) {
          this.setScale(1);
          this.body.updateFromGameObject();
          this.shrinking = false;
          this.invulnUntil = this.scene.time.now + 1200;
          GB.say(this.scene, this, GB.CHARACTERS.player.giantEndQuote, 1300);
        }
      },
    });
  }

  giveUndies() {
    this.power.undies = this.P.undiesMs;
    this.anims.stop();
    this.anim('idle');
  }

  // Colpito da un nemico o da un attacco
  hurt() {
    if (this.dead || this.isGiant || this.shrinking) return false;
    if (this.scene.time.now < this.invulnUntil) return false;
    this.die(false);
    return true;
  }

  die(fell) {
    if (this.dead) return;
    this.dead = true;
    this.setAlpha(1);
    this.anims.stop();
    this.setTexture(this.power.undies > 0 ? 'player_undies' : 'player', 4);
    this.setScale(1);
    this.body.checkCollision.none = true;
    this.body.setVelocity(0, fell ? 0 : -320);
    this.body.setAccelerationX(0);
    this.setDepth(60);
    GB.Sound.play('die');
    const q = GB.CHARACTERS.player.deathQuotes;
    GB.say(this.scene, this, Phaser.Utils.Array.GetRandom(q.slice(0, 1).concat(q)), 1500);
    this.scene.onPlayerDied();
  }

  bounce(held) {
    this.body.setVelocityY(-(held ? this.C.jump : this.C.stompBounce));
    this.jumping = held;
  }
};
