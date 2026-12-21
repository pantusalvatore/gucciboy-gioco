// Schermate di pausa, game over, vittoria e crediti.
window.GB = window.GB || {};

function dim(scene, a) {
  return scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, 0x14162e, a === undefined ? 0.8 : a).setOrigin(0).setInteractive();
}

GB.PauseScene = class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }
  create() {
    const W = this.scale.width, H = this.scale.height, cx = W / 2;
    dim(this, 0.75);
    GB.text(this, cx, 40, 'Pausa', { size: 3, align: 'center' });
    GB.text(this, cx, 72, 'La gamba rotta si riposa un attimo.', { align: 'center', color: 0xc9c4b5 });
    GB.button(this, cx, 108, 'Riprendi', () => this.resumeGame(), { size: 2, width: 170 });
    GB.button(this, cx, 144, 'Ricomincia livello', () => {
      GB.state.checkpoint = false;
      this.scene.stop();
      this.scene.get('Game').scene.restart();
    }, { width: 170, bg: 0x1e5631 });
    GB.button(this, cx, 174, 'Menu principale', () => {
      this.scene.stop('Game'); this.scene.stop('UI');
      GB.Sound.stopMusic();
      this.scene.start('Menu');
    }, { width: 170, bg: 0x14162e });
    this.muteB = GB.button(this, cx, 204, GB.Sound.isMuted() ? 'Audio: no' : 'Audio: si\'', () => {
      GB.Sound.toggleMute();
      this.muteB.label.setText(GB.txt(GB.Sound.isMuted() ? 'Audio: no' : 'Audio: si\''));
    }, { width: 170, bg: 0x14162e });
    this.input.keyboard.once('keydown-ESC', () => this.resumeGame());
    this.input.keyboard.once('keydown-P', () => this.resumeGame());
  }
  resumeGame() {
    this.scene.stop();
    this.scene.resume('Game');
  }
};

GB.GameOverScene = class GameOverScene extends Phaser.Scene {
  constructor() { super('GameOver'); }
  create() {
    const W = this.scale.width, H = this.scale.height, cx = W / 2;
    GB.Sound.stopMusic();
    GB.Sound.play('gameover');
    this.add.rectangle(0, 0, W, H, 0x14162e).setOrigin(0);
    GB.text(this, cx, 44, 'Game over', { size: 3, align: 'center', color: 0xd12a2a });
    const p = this.add.sprite(cx, 116, 'player', 4).setScale(3).setAngle(90);
    GB.say(this, p, 'La gamba... sempre la gamba!', 60000);
    GB.text(this, cx, 146, 'Livello ' + GB.state.level + ' - panettoni: ' + GB.state.coins, { align: 'center', color: 0xc9c4b5 });
    GB.button(this, cx, 176, 'Riprova il livello', () => { GB.newRun(GB.state.level); this.scene.start('Game'); }, { width: 190 });
    GB.button(this, cx, 210, 'Menu principale', () => this.scene.start('Menu'), { width: 190, bg: 0x14162e });
  }
};

GB.VictoryScene = class VictoryScene extends Phaser.Scene {
  constructor() { super('Victory'); }
  create() {
    const W = this.scale.width, H = this.scale.height, cx = W / 2;
    GB.Save.setBest(GB.state ? GB.state.coins : 0);
    GB.Sound.music('victory');
    this.add.tileSprite(0, 0, W, H, 'bg_sala').setOrigin(0);
    this.add.rectangle(0, 0, W, H, 0x14162e, 0.45).setOrigin(0);
    GB.text(this, cx, 44, 'Vittoria!', { size: 3, align: 'center', color: 0xe8b04a });
    GB.text(this, cx, 78, 'Il pranzo della vigilia è salvo.', { align: 'center' });
    const hero = this.add.sprite(cx - 30, 154, 'player', 3).setScale(3);
    const beppe = this.add.sprite(cx + 30, 154, 'beppe', 0).setScale(3).play('beppe_cheer');
    this.tweens.add({ targets: [hero, beppe], y: 144, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.time.delayedCall(400, () => GB.say(this, beppe, GB.CHARACTERS.princess.rescued, 3000));
    this.time.delayedCall(3600, () => GB.say(this, hero, GB.CHARACTERS.player.winQuote, 3500));
    for (let i = 0; i < 14; i++) {
      const h = this.add.image(Phaser.Math.Between(20, W - 20), H + 10, 'heart').setScale(1.5);
      this.tweens.add({ targets: h, y: -10, duration: Phaser.Math.Between(3000, 6000), delay: i * 400, repeat: -1 });
    }
    GB.text(this, cx, 92, 'Panettoni raccolti: ' + (GB.state ? GB.state.coins : 0), { align: 'center', color: 0xe8b04a });
    GB.button(this, cx, H - 18, 'Continua', () => this.scene.start('Credits'), { width: 150 });
  }
};

GB.CreditsScene = class CreditsScene extends Phaser.Scene {
  constructor() { super('Credits'); }
  create() {
    const W = this.scale.width, H = this.scale.height, cx = W / 2;
    const T = GB.CONFIG.TEXT;
    this.add.rectangle(0, 0, W, H, 0x14162e).setOrigin(0);
    this.add.particles(0, 0, 'dot', { x: { min: 0, max: W }, y: -4, lifespan: 7000, speedY: { min: 15, max: 30 }, alpha: 0.7, frequency: 120 });
    // La dedica, scritta su un gesso
    const g = this.add.graphics();
    const cw = Math.min(380, W - 30);
    const dedi = GB.text(this, cx, 30, T.dedication, { size: 2, align: 'center', dark: true, maxWidth: cw - 24 });
    const sub = GB.text(this, cx, 30 + dedi.height + 6, T.dedicationSub, { align: 'center', color: 0xb3202a });
    const castH = dedi.height + sub.height + 30;
    g.fillStyle(0xf7f5ee, 1).fillRoundedRect(cx - cw / 2, 18, cw, castH, 16);
    g.fillStyle(0xc9c4b5, 1);
    for (let x = cx - cw / 2 + 14; x < cx + cw / 2 - 10; x += 22) g.fillRect(x, 21, 1, castH - 6);
    this.topY = 18 + castH + 8;
    this.botY = H - 30;

    const roll = this.add.container(0, this.botY);
    let y = 0;
    const lines = [GB.CONFIG.TEXT.title + ': ' + GB.CONFIG.TEXT.subtitle, ''].concat(T.credits, ['',
      'Cast', 'Gucciboy - se stesso, con la gamba rotta', 'Principessa Beppe Ribes', 'Rizzu - il fornitore di muscoli',
      'Moji il medico - visita a pagamento', 'Pesti e i suoi polpacci', 'Stecozzzz - GNAAA!', GB.CHARACTERS.boss.name, '', 'Fine.']);
    lines.forEach((s) => { roll.add(GB.text(this, cx, y, s, { align: 'center', color: s === 'Cast' ? 0xe8b04a : 0xf2f0e6 })); y += 14; });
    this.roll = roll; this.rollH = y;
    const hero = this.add.sprite(26, H - 14, 'player', 1).play('p_walk');
    this.tweens.add({ targets: hero, x: W - 26, duration: 9000, yoyo: true, repeat: -1, onYoyo: () => hero.setFlipX(true), onRepeat: () => hero.setFlipX(false) });
    GB.button(this, W - 40, H - 16, 'Menu', () => { GB.Sound.stopMusic(); this.scene.start('Menu'); }, { depth: 200 });
    GB.Sound.music('victory');
  }
  update(t, dt) {
    this.roll.y -= dt * 0.018;
    if (this.roll.y < this.topY - this.rollH) this.roll.y = this.botY;
    this.roll.list.forEach((c) => { const y = this.roll.y + c.y; c.setAlpha(y < this.topY || y > this.botY ? 0 : 1); });
  }
};
