// Prepara font, sprite, tile e animazioni. Carica eventuali PNG sostitutivi.
window.GB = window.GB || {};

GB.BootScene = class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    const imgs = GB.CONFIG.ASSETS.images || {};
    Object.keys(imgs).forEach((key) => {
      const a = imgs[key];
      if (a.frameWidth) this.load.spritesheet(key, a.url, { frameWidth: a.frameWidth, frameHeight: a.frameHeight });
      else this.load.image(key, a.url);
    });
  }

  create() {
    GB.FONT.create(this);
    GB.generateHD(this);      // personaggi e oggetti in alta definizione
    GB.generateSprites(this); // il resto in pixel art
    GB.generateTiles(this);
    GB.generateWorldHD(this); // terreno, blocchi e oggetti in alta definizione
    this.makeAnims();
    this.scene.start(GB.START_SCENE || (GB.MenuScene ? 'Menu' : 'Game'));
  }

  makeAnims() {
    const A = (key, tex, frames, fps, repeat) => {
      if (this.anims.exists(key)) return;
      this.anims.create({ key, frames: frames.map((f) => ({ key: tex, frame: f })), frameRate: fps, repeat: repeat === undefined ? -1 : repeat });
    };
    ['player', 'player_undies'].forEach((tex) => {
      const p = tex === 'player' ? 'p_' : 'u_';
      A(p + 'idle', tex, [0], 1);
      A(p + 'walk', tex, [1, 0, 2, 0], 10);
      A(p + 'jump', tex, [3], 1);
    });
    A('wine_walk', 'wine', [0, 1], 6);
    A('flyer_fly', 'flyer', [0, 1], 8);
    A('pesti_run', 'pesti', [0, 1], 10);
    A('steco_walk', 'steco', [0, 1], 4);
    A('wave_pulse', 'wave', [0, 1], 12);
    A('coin_spin', 'panettone', [0], 1); // fermo: girando sembrava una bottiglia
    A('special_glow', 'special', [0, 1], 3);
    A('gift_glow', 'gift', [0, 1], 2);
    A('infinite_glow', 'infinite', [0, 1], 5);
    A('beppe_cheer', 'beppe', [0, 1], 4);
    A('rizzu_flex', 'rizzu', [0, 1], 3);
  }
};
