// Storia iniziale a vignette. Tocca per andare avanti.
window.GB = window.GB || {};

GB.STORY = [
  { sprite: 'player', text: '24 dicembre. La tavola è apparecchiata, il ragù sobbolle dalle sei del mattino.' },
  { sprite: 'beppe', text: 'Ma la principessa Beppe Ribes (sì, è un maschio col vestito: lunga storia) è stato rapito!' },
  { sprite: 'boss', text: 'A rapirlo è stato Lil Gioielliere: vuole portarselo con sé a Mendrisio!' },
  { sprite: 'player', frame: 3, text: 'Gucciboy ha una gamba rotta. Ma il pranzo non aspetta nessuno.', quote: 'Aight, bet!' },
];

GB.StoryScene = class StoryScene extends Phaser.Scene {
  constructor() { super('Story'); }

  create() {
    GB.hdCam(this);
    const W = GB.LW, H = GB.LH;
    this.page = 0;
    this.add.rectangle(0, 0, W, H, 0x14162e).setOrigin(0);
    // cornice a tovaglia
    const g = this.add.graphics();
    for (let x = 0; x < W; x += 12) for (let y = 0; y < H; y += 12) if (((x + y) / 12) % 2 === 0) g.fillStyle(0xb3202a, 0.25).fillRect(x, y, 12, 12);
    g.fillStyle(0x14162e, 1).fillRect(16, 16, W - 32, H - 32);
    g.lineStyle(2, 0xf2f0e6, 1).strokeRect(16, 16, W - 32, H - 32);

    this.spr = this.add.sprite(W / 2, 88, 'player', 0).setScale(2.4);
    this.txt = GB.text(this, W / 2, 140, '', { align: 'center', maxWidth: W - 80 });
    this.quote = null;
    GB.text(this, W / 2, H - 30, 'Tocca per continuare', { align: 'center', color: 0xe8b04a }).setAlpha(0.8);
    GB.button(this, W - 44, 32, 'Salta', () => this.done(), { bg: 0x1e5631, depth: 10 });

    this.show();
    this.input.on('pointerdown', (p, over) => { if (over.length) return; GB.Sound.unlock(); GB.Sound.play('select'); this.next(); });
    this.input.keyboard.on('keydown', () => this.next());
    GB.Sound.music('menu');
  }

  show() {
    const p = GB.STORY[this.page];
    this.spr.setTexture(p.sprite, p.frame || 0);
    this.spr.setScale(p.sprite === 'boss' ? 1.8 : p.sprite === 'beppe' ? 2.7 : 2.4);
    this.txt.setText(GB.txt(p.text));
    if (this.quote) { this.quote.destroy(); this.quote = null; }
    if (p.quote) this.quote = GB.say(this, this.spr, p.quote, 5000);
    this.spr.setAlpha(0);
    this.tweens.add({ targets: this.spr, alpha: 1, duration: 250 });
  }

  next() {
    this.page++;
    if (this.page >= GB.STORY.length) return this.done();
    this.show();
  }

  done() {
    if (this.leaving) return;
    this.leaving = true;
    GB.Sound.stopMusic();
    this.scene.start('Game');
  }
};
