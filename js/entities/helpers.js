// ============================================================
// AIUTANTI: Rizzu (siringa → gigante) e Moji il medico (+1 vita, ma in mutande)
// ============================================================
window.GB = window.GB || {};

GB.Helper = class Helper extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y, type) {
    super(scene, x, y, type, 0);
    scene.add.existing(this);
    this.setOrigin(0.5, 1).setDepth(6);
    this.type = type;
    this.cfg = GB.CHARACTERS.helpers[type];
    this.used = false;
    this.hinted = false;
    this.label = GB.text(scene, x, y + 2, this.cfg.name, { align: 'center', color: type === 'moji' ? 0xee7a2c : 0x7cf04a }).setDepth(6);
    this.idle = scene.tweens.add({ targets: this, scaleY: 1.04, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // un piccolo "!" sopra la testa finché non è stato usato
    this.mark = GB.text(scene, x, y - this.height - 14, '!', { size: 2, align: 'center', color: 0xe8b04a }).setDepth(6);
    scene.tweens.add({ targets: this.mark, y: this.mark.y - 4, duration: 400, yoyo: true, repeat: -1 });
  }

  tick(player) {
    if (this.used || player.dead) return;
    const dx = Math.abs(player.x - this.x), dy = Math.abs(player.body.bottom - this.y);
    if (!this.hinted && dx < 90) { this.hinted = true; GB.say(this.scene, this, this.cfg.hint, 1500, { pause: true }); }
    if (dx < 14 + player.body.halfWidth && dy < 30) this.interact(player);
  }

  interact(player) {
    this.used = true;
    this.mark.destroy();
    player.frozen = true;
    player.body.setVelocity(0, player.body.velocity.y);
    player.setFlipX(player.x > this.x);
    const s = this.scene;
    if (this.type === 'rizzu') {
      this.play('rizzu_flex');
      GB.say(s, this, this.cfg.lines[0], 1400, { pause: true });
      const syr = s.add.image(this.x, this.y - 18, 'syringe').setDepth(55).setScale(1.5);
      GB.Sound.play('gift');
      s.tweens.add({
        targets: syr, x: player.x, y: player.y - 4, angle: 360, duration: 600, delay: 400,
        onComplete: () => {
          syr.destroy();
          player.frozen = false;
          player.giveGiant();
          GB.say(s, this, this.cfg.lines[1], 1800, { pause: true });
          s.time.delayedCall(1200, () => { this.anims.stop(); this.setFrame(0); });
        },
      });
    } else if (this.type === 'moji') {
      this.setFrame(1);
      GB.say(s, this, this.cfg.lines[0], 1300, { pause: true });
      s.time.delayedCall(500, () => s.addLife('visita medica'));
      s.time.delayedCall(1400, () => {
        GB.say(s, this, this.cfg.lines[1], 2200, { bg: 0xfff3d6, pause: true });
        // i vestiti volano via: Gucciboy resta in mutande (gamba rotta sempre in vista)
        const clothes = s.add.rectangle(player.x, player.y, 10, 8, 0x1e7a3c).setDepth(55);
        const jeans = s.add.rectangle(player.x, player.y + 6, 8, 8, 0x2b3d6b).setDepth(55);
        s.tweens.add({ targets: [clothes, jeans], x: this.x, y: this.y - 20, angle: 540, duration: 600, onComplete: () => { clothes.destroy(); jeans.destroy(); } });
        player.giveUndies();
        GB.Sound.play('whistle');
        s.time.delayedCall(700, () => {
          player.frozen = false;
          GB.say(s, player, GB.CHARACTERS.player.undiesQuote, 1500);
          this.setFrame(0);
        });
      });
    }
  }

  destroy(fromScene) {
    if (this.label) this.label.destroy();
    if (this.mark) this.mark.destroy();
    super.destroy(fromScene);
  }
};
