// ============================================================
// SCENA DI GIOCO — costruisce il livello e gestisce le regole.
// ============================================================
window.GB = window.GB || {};

GB.GameScene = class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    if (!GB.state) GB.newRun(1);
    const st = this.st = GB.state;
    const def = this.def = GB.LEVELS.find((l) => l.id === st.level) || GB.LEVELS[0];
    const lv = this.lv = GB.buildLevel(def);
    const T = 16;
    this.over = false;
    this.won = false;
    // la scena viene riusata tra un livello e l'altro: azzera tutto
    this.boss = null; this.inputLock = false;
    this.shadowG = this.add.graphics().setDepth(2); this.headHit = null; this.goalX = null; this.flag = null; this.cpSprite = null; this.infiniteBlocks = [];
    this.levelBottom = GB.CONFIG.VIEW_H + 24;
    this.physics.world.setBounds(0, -200, lv.pixelW, GB.CONFIG.VIEW_H + 400, true, true, false, false);

    // Sfondo a tre strati con parallasse: riempie esattamente il campo di gioco sotto la barra
    {
      const R = GB.CONFIG.RES, z = (GB.CONFIG.ZOOM || 1) * R, cw = this.scale.width, ch = this.scale.height - GB.CONFIG.BAR * R;
      this.backdrop = GB.addBackdrop(this, def.theme, cw / 2 - cw / (2 * z), ch / 2 - ch / (2 * z), GB.LW, cw / (z * GB.LW), ch / GB.CONFIG.VIEW_H / z, -10);
    }

    // Tilemap
    const map = this.make.tilemap({ data: lv.grid, tileWidth: T, tileHeight: T });
    const ts = map.addTilesetImage('tiles', 'tiles_' + def.theme, T, T, 0, 0);
    this.layer = map.createLayer(0, ts, 0, 0).setDepth(2);
    this.layer.setCollisionByExclusion([-1]);
    this.levelData = lv;
    GB.paintTiles(this, def.theme); // terreno in alta definizione sopra la mappa

    // Gruppi
    this.enemies = this.physics.add.group();
    this.hazards = this.physics.add.group();
    this.balls = this.physics.add.group();
    this.pickups = this.physics.add.group();
    this.movers = this.physics.add.group();
    this.blocks = this.physics.add.staticGroup();
    this.oneways = this.physics.add.staticGroup();
    this.coins = this.physics.add.staticGroup();
    this.spikes = this.physics.add.staticGroup();
    this.helpers = [];
    this.signs = [];

    // Oggetti del livello
    lv.oneways.forEach((o) => {
      for (let i = 0; i < o.w; i++) {
        const p = this.oneways.create(o.x * T + i * T + 8, o.y * T + 4, 'oneway_' + def.theme).setDepth(3);
        p.body.checkCollision.down = p.body.checkCollision.left = p.body.checkCollision.right = false;
      }
    });
    lv.specials.forEach((s) => new GB.HitBlock(this, s.x * T + 8, s.y * T + 8, 'special'));
    lv.bricks.forEach((s) => new GB.HitBlock(this, s.x * T + 8, s.y * T + 8, 'brick'));
    lv.gifts.forEach((s) => new GB.HitBlock(this, s.x * T + 8, s.y * T + 8, 'gift', { n: s.n }));
    lv.secrets.forEach((s) => new GB.HitBlock(this, s.x * T + 8, s.y * T + 8, 'secret', { n: s.n }));
    this.infiniteBlocks = lv.infinite.map((s) => {
      const b = new GB.HitBlock(this, s.x * T + 8, s.y * T + 8, 'infinite');
      b.setVisible(false); b.body.enable = false;
      return b;
    });
    lv.coins.forEach((c) => {
      const key = c.x + ',' + c.y;
      if (st.collected.has(key)) return;
      const s = this.coins.create(c.x * T + 8, c.y * T + 8, 'panettone').play('coin_spin').setDepth(4);
      s.coinKey = key;
      s.body.setSize(10, 10);
    });
    lv.spikes.forEach((s) => {
      const sp = this.spikes.create(s.x * T + 8, s.y * T + 8, 'spike').setDepth(3);
      sp.body.setSize(12, 8).setOffset(2, 8);
    });
    lv.movers.forEach((m) => new GB.Mover(this, m.x * T + 24, m.y * T + 4, m));
    lv.signs.forEach((s) => {
      const img = this.add.image(s.x * T + 8, s.y * T + 8, 'sign').setDepth(1);
      img.text = s.text; img.shown = false;
      this.signs.push(img);
    });

    // Checkpoint e traguardo
    if (lv.checkpoint) {
      this.cpSprite = this.add.sprite(lv.checkpoint.x * T + 8, (lv.checkpoint.y + 2) * T - 16, 'checkpoint', st.checkpoint ? 1 : 0).setDepth(1);
    }
    if (lv.goal) {
      const gx = lv.goal.x * T + 8, gy = lv.goal.y * T;
      this.add.image(gx, gy, 'pole').setOrigin(0.5, 1).setDepth(1);
      this.flag = this.add.image(gx + 8, gy - 104, 'flag').setDepth(1);
      this.goalX = gx;
    }

    // Nemici
    lv.enemies.forEach((e) => {
      const C = GB.ENEMY_TYPES[e.t];
      if (C) new C(this, e.x * T + 8, e.y * T + 8);
    });
    // Aiutanti
    if (GB.Helper) lv.helpers.forEach((h) => this.helpers.push(new GB.Helper(this, h.x * T + 8, (h.y + 1) * T, h.t)));

    // Giocatore
    const sp = st.checkpoint && lv.checkpoint ? lv.checkpoint : lv.start;
    this.player = new GB.Player(this, sp.x * T + 8, (sp.y + 2) * T - 12);
    if (st.checkpoint && lv.checkpoint) this.player.x += 20;

    // Boss
    if (lv.boss && GB.Boss) this.boss = new GB.Boss(this, lv.boss);

    // Collisioni
    const P = this.player;
    // da gigante Gucciboy sfonda pilastri e mattoni fissi (il terreno no)
    this.physics.add.collider(P, this.layer, null, (p, t) => !(p.isGiant && this.giantSmashTile(t)));
    this.physics.add.collider(P, this.oneways, null, () => !P.dead);
    this.physics.add.collider(P, this.movers, (p, m) => { if (p.body.touching.down) p.riding = m; }, () => !P.dead);
    this.physics.add.collider(P, this.blocks, (p, b) => this.onBlock(p, b), (p, b) => !p.dead && !(p.isGiant && this.giantSmashBlock(b)));
    [this.layer, this.oneways, this.blocks, this.movers].forEach((g) => {
      this.physics.add.collider(this.enemies, g);
      this.physics.add.collider(this.balls, g);
    });
    // la palla raccoglibile attraversa i mattoni da cui esce e si ferma a terra
    this.physics.add.collider(this.pickups, this.layer, null, (k) => k.y > k.spawnY + 24);
    this.physics.add.overlap(P, this.enemies, (p, e) => this.onPlayerEnemy(p, e));
    this.physics.add.overlap(this.balls, this.enemies, (b, e) => { if (e.alive) { e.kill(b.x); b.pop(); } });
    this.physics.add.overlap(P, this.coins, (p, c) => this.collectCoin(c));
    this.physics.add.overlap(P, this.pickups, (p, k) => k.collect(p));
    this.physics.add.overlap(P, this.spikes, (p) => p.hurt());
    this.physics.add.overlap(P, this.hazards, (p, h) => { if (p.hurt() && h.splat) h.splat(); });

    // Telecamera
    const cam = this.cameras.main;
    // il campo di gioco comincia sotto la barra in alto
    const R = GB.CONFIG.RES;
    cam.setViewport(0, GB.CONFIG.BAR * R, this.scale.width, this.scale.height - GB.CONFIG.BAR * R);
    cam.setBounds(0, 0, lv.pixelW, GB.CONFIG.VIEW_H);
    cam.setZoom((GB.CONFIG.ZOOM || 1) * R);
    cam.startFollow(P, true, 0.15, 0.12, 0, 0);
    cam.setDeadzone(24, 40);
    cam.setRoundPixels(true);

    // Atmosfera: bordi dello schermo un po' più scuri e, al chiuso, pulviscolo dorato nella luce
    if (cam.postFX) { cam.postFX.clear(); cam.postFX.addVignette(0.5, 0.5, 0.82, 0.32); }
    if (def.theme !== 'prato') {
      const motes = this.add.particles(0, 0, 'mote', {
        x: { min: 0, max: lv.pixelW }, y: { min: 10, max: GB.CONFIG.VIEW_H - 50 }, lifespan: { min: 4000, max: 7000 },
        speedX: { min: -5, max: 5 }, speedY: { min: -6, max: 2 }, scale: { min: 0.5, max: 1.2 }, frequency: 90, maxParticles: 90,
        blendMode: 'ADD', alpha: { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.75 },
      }).setDepth(1.5);
      this.events.once('shutdown', () => motes.destroy());
    }
    this.wasGround = true; this.dustAt = 0;

    // Tastiera (extra per PC)
    this.keys = this.input.keyboard.addKeys({
      left: 'LEFT', right: 'RIGHT', up: 'UP', a: 'A', d: 'D', w: 'W', space: 'SPACE', z: 'Z', x: 'X', j: 'J', k: 'K', esc: 'ESC', p: 'P', m: 'M',
    });
    this.prevJump = false; this.prevThrow = false;
    this.keys.esc.on('down', () => this.pauseGame());
    this.keys.p.on('down', () => this.pauseGame());
    this.keys.m.on('down', () => GB.Sound.toggleMute());

    // HUD + comandi touch
    if (!this.scene.isActive('UI')) this.scene.launch('UI');
    else this.scene.get('UI').events.emit('level-start');
    this.scene.bringToTop('UI');

    // Neve sul prato (disegnata sullo schermo, sopra il gioco)
    const ui = this.scene.get('UI');
    if (def.snow && ui.sys.displayList) {
      const snow = ui.add.particles(0, 0, 'dot', {
        x: { min: 0, max: GB.LW }, y: GB.CONFIG.BAR - 4, lifespan: 7000, speedY: { min: 15, max: 30 }, speedX: { min: -8, max: 8 },
        scale: { min: 0.5, max: 1 }, alpha: { min: 0.5, max: 0.9 }, frequency: 120,
      }).setDepth(1);
      this.events.once('shutdown', () => snow.destroy());
    }

    GB.Sound.music(def.music);
    this.showIntro();
    this.lastGag = 0;

    // per i test automatici
    window.__gb = this;
  }

  showIntro() {
    // titolo del livello sullo schermo (scena UI), sotto la barra in alto
    const ui = this.scene.get('UI');
    if (!ui.sys.displayList) return;
    const cx = GB.LW / 2, y0 = GB.CONFIG.BAR + 14;
    const title = GB.text(ui, cx, y0, 'Livello ' + this.def.id, { size: 1, align: 'center', color: 0xe8b04a }).setDepth(80);
    const name = GB.text(ui, cx, y0 + 14, this.def.name, { size: 2, align: 'center' }).setDepth(80);
    const sub = GB.text(ui, cx, y0 + 38, this.def.intro || '', { size: 1, align: 'center', color: 0xc9c4b5 }).setDepth(80);
    const parts = [title, name, sub];
    if (this.st.checkpoint) { name.setText(GB.txt('Si riparte!')); sub.setText(GB.txt('Vite: ' + this.st.lives)); }
    ui.tweens.add({ targets: parts, alpha: 0, delay: 1800, duration: 500, onComplete: () => parts.forEach((p) => p.destroy()) });
    this.events.once('shutdown', () => parts.forEach((p) => p.scene && p.destroy()));
    this.time.delayedCall(500, () => {
      if (!this.player.dead) GB.say(this, this.player, Phaser.Utils.Array.GetRandom(GB.CHARACTERS.player.startQuotes), 1400);
    });
  }

  readControls() {
    const k = this.keys, t = GB.touch || {};
    const jump = k.space.isDown || k.up.isDown || k.w.isDown || k.z.isDown || k.k.isDown || !!t.jump;
    const thr = k.x.isDown || k.j.isDown || !!t.throw;
    const c = {
      left: k.left.isDown || k.a.isDown || !!t.left,
      right: k.right.isDown || k.d.isDown || !!t.right,
      jump, jumpPressed: jump && !this.prevJump,
      throwPressed: thr && !this.prevThrow,
    };
    if (GB.forceControls) Object.assign(c, GB.forceControls); // test automatici
    this.prevJump = jump; this.prevThrow = thr;
    // dopo un dialogo i comandi ripartono solo quando si sono staccate le dita:
    // il tocco per chiudere il dialogo non deve diventare un salto
    if (this.inputLock) {
      if (c.left || c.right || c.jump || thr) return { left: false, right: false, jump: false, jumpPressed: false, throwPressed: false };
      this.inputLock = false;
    }
    return c;
  }

  update(time, dt) {
    dt = Math.min(dt, 50);
    const P = this.player;
    const ctrl = this.ctrl = this.readControls();
    if (this.headHit) { if (this.headHit.active) this.headHit.hit(P); this.headHit = null; }
    P.tick(ctrl, time, dt);
    // la pentola mobile trasporta Gucciboy
    if (P.riding && !P.dead) { P.x += P.riding.body.deltaX(); }
    P.riding = null;

    // Bordo sinistro e caduta nel vuoto
    if (P.x < 8) { P.x = 8; P.body.setVelocityX(Math.max(0, P.body.velocity.x)); }
    if (!P.dead && P.body.top > this.levelBottom) P.die(true);

    this.enemies.getChildren().forEach((e) => e.tick(time, dt, P));
    this.movers.getChildren().forEach((m) => m.tick(time, dt));
    this.helpers.forEach((h) => h.tick(P, time));
    if (this.boss) this.boss.tick(time, dt, P);

    // Polvere (o neve) sotto i piedi: all'atterraggio e quando corre
    if (!P.dead) {
      const g = P.onGround, vx = P.body.velocity.x;
      if (g && !this.wasGround) this.puff(P.x, P.body.bottom, 6);
      else if (g && Math.abs(vx) > 70 && time > this.dustAt) { this.dustAt = time + 120; this.puff(P.x - Math.sign(vx) * 4, P.body.bottom, 1); }
      this.wasGround = g;
    }

    // Ombre morbide sotto chi tocca terra
    const sg = this.shadowG; sg.clear();
    const shadow = (o) => {
      if (!o || !o.active || !o.body || !o.visible) return;
      if (!(o.body.blocked.down || o.body.touching.down)) return;
      sg.fillStyle(0x000000, 0.28).fillEllipse(o.x, o.body.bottom, Math.max(10, o.body.width * 1.3), 4);
    };
    shadow(P); this.enemies.getChildren().forEach(shadow); this.helpers.forEach(shadow);
    if (this.boss) { shadow(this.boss); shadow(this.boss.beppe); }

    // Parallasse
    this.backdrop.scroll(this.cameras.main.scrollX);

    // Cartelli del tutorial
    this.signs.forEach((s) => {
      const near = Math.abs(P.x - s.x) < 40;
      if (near && !s.shown) { s.shown = true; GB.say(this, s, s.text, 2800, { maxWidth: 170, bg: 0xfff3d6 }); }
      if (!near && Math.abs(P.x - s.x) > 120) s.shown = false;
    });

    // Checkpoint
    if (this.cpSprite && !this.st.checkpoint && !P.dead && Math.abs(P.x - this.cpSprite.x) < 12) {
      this.st.checkpoint = true;
      this.cpSprite.setFrame(1);
      GB.Sound.play('checkpoint');
      GB.say(this, P, GB.CHARACTERS.player.checkpointQuote, 1200);
    }

    // Traguardo
    if (this.goalX && !this.won && !P.dead && P.x >= this.goalX - 4) this.levelComplete();

    // Gag delle mutande: i nemici fischiano e ridono
    if (P.power.undies > 0 && time - this.lastGag > 2600) {
      this.lastGag = time;
      const cam = this.cameras.main;
      const vis = this.enemies.getChildren().filter((e) => e.alive && e.x > cam.worldView.x && e.x < cam.worldView.right);
      if (vis.length) {
        GB.say(this, Phaser.Utils.Array.GetRandom(vis), Phaser.Utils.Array.GetRandom(['Fiuuu!', 'Ahahah!', 'Bei boxer!', 'Ahah, la gamba rotta!']), 1200, { bg: 0xffe0f0 });
        GB.Sound.play('whistle');
      }
    }
  }

  // Gucciboy tocca un nemico
  onPlayerEnemy(P, e) {
    if (!e.alive || P.dead || this.won) return;
    if (P.isGiant) {
      e.kill(P.x);
      this.cameras.main.shake(80, 0.004);
      return;
    }
    // schiacciata generosa: basta arrivare dall'alto
    const falling = P.body.velocity.y > -40;
    const above = P.body.bottom <= e.body.top + 12;
    if (e.stompable && falling && above) {
      e.stomp();
      P.bounce(this.ctrl && this.ctrl.jump);
      if (Math.random() < 0.25) GB.say(this, P, Phaser.Utils.Array.GetRandom(GB.CHARACTERS.player.quotes), 1300);
    } else {
      P.hurt();
    }
  }

  // Testata contro un blocco: si colpisce solo quello più vicino al centro di Gucciboy
  onBlock(P, b) {
    const fromBelow = P.body.touching.up && b.body.touching.down;
    if (fromBelow && (!this.headHit || Math.abs(b.x - P.x) < Math.abs(this.headHit.x - P.x))) this.headHit = b;
  }

  // Gucciboy gigante tocca un blocco: lo sfonda (il muro infinito lo attraversa)
  giantSmashBlock(b) {
    if (!b.active) return true;
    if (b.kind !== 'infinite') b.smash(this.player);
    return true;
  }

  // Gucciboy gigante tocca una tile: pilastri e mattoni fissi vanno in pezzi
  giantSmashTile(t) {
    if (!t || (t.index !== GB.TILE.BRICK && t.index !== GB.TILE.BLOCK)) return false;
    this.layer.removeTileAt(t.x, t.y);
    GB.unpaintTile(this, t.x, t.y);
    this.debris(t.pixelX + 8, t.pixelY + 8, t.index === GB.TILE.BRICK ? 'brickbit' : undefined);
    GB.Sound.play('break');
    this.cameras.main.shake(60, 0.003);
    return true;
  }

  // Un punto è solido? (per i nemici che si girano sui bordi)
  solidAt(x, y) {
    const t = this.layer.getTileAtWorldXY(x, y);
    if (t && t.collides) return true;
    const hit = (g) => g.getChildren().some((o) => o.body && o.body.enable && x >= o.body.left && x <= o.body.right && y >= o.body.top && y <= o.body.bottom + 2);
    return hit(this.oneways) || hit(this.blocks) || hit(this.movers);
  }

  collectCoin(c) {
    if (!c.active) return;
    this.st.collected.add(c.coinKey);
    c.destroy();
    this.addCoins(1);
  }

  addCoins(n) {
    this.st.coins += n;
    GB.Sound.play('coin');
    if (Math.floor(this.st.coins / 100) > Math.floor((this.st.coins - n) / 100)) this.addLife('100 panettoni!');
  }

  addLife(why) {
    this.st.lives = Math.min(GB.CONFIG.PLAYER.maxLives, this.st.lives + 1);
    GB.Sound.play('oneup');
    this.floatText(this.player.x, this.player.y - 30, '+1 VITA' + (why ? ' - ' + why : ''), 0x7cf04a);
  }

  popCoin(x, y) {
    const s = this.add.sprite(x, y, 'panettone').setDepth(20).play('coin_spin');
    this.tweens.add({ targets: s, y: y - 30, duration: 250, yoyo: true, onComplete: () => s.destroy() });
    this.addCoins(1);
  }

  addScore() { /* nessun punteggio: solo panettoni */ }

  floatText(x, y, s, color) {
    const t = GB.text(this, x, y, s, { align: 'center', color: color || 0xffffff }).setDepth(70);
    this.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
  }

  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const d = this.add.rectangle(x, y, 2, 2, color).setDepth(30);
      this.tweens.add({ targets: d, x: x + Phaser.Math.Between(-14, 14), y: y + Phaser.Math.Between(-14, 6), alpha: 0, duration: 300, onComplete: () => d.destroy() });
    }
  }

  puff(x, y, n) {
    const tint = this.levelData.def.theme === 'prato' ? 0xffffff : 0xe8dcc4;
    for (let i = 0; i < n; i++) {
      const d = this.add.image(x + Phaser.Math.Between(-5, 5), y - 1, 'puff').setDepth(8).setTint(tint).setAlpha(0.8).setScale(0.5);
      this.tweens.add({ targets: d, x: d.x + Phaser.Math.Between(-10, 10), y: y - Phaser.Math.Between(3, 9), scale: 1.3 + Math.random(), alpha: 0, duration: 380 + Math.random() * 200, ease: 'Quad.Out', onComplete: () => d.destroy() });
    }
  }

  debris(x, y, key) {
    [[-1, -1], [1, -1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
      const d = this.physics.add.image(x + dx * 4, y + dy * 4, key || 'debris').setDepth(30);
      d.body.setVelocity(dx * 80, -200 + dy * 60);
      this.time.delayedCall(900, () => d.destroy());
    });
  }

  onPlayerDied() {
    this.cameras.main.stopFollow();
    GB.Sound.stopMusic();
    this.time.delayedCall(2000, () => {
      this.st.lives--;
      if (this.st.lives <= 0) {
        if (!GB.GameOverScene) { GB.newRun(this.st.level); this.scene.restart(); return; }
        this.scene.stop('UI');
        this.scene.start('GameOver');
      } else {
        this.scene.restart();
      }
    });
  }

  levelComplete() {
    this.won = true;
    const P = this.player;
    P.frozen = true;
    P.power.giant = Math.min(P.power.giant, 1);
    P.body.setVelocity(0, 0);
    GB.Sound.stopMusic();
    GB.Sound.play('flag');
    this.tweens.add({ targets: this.flag, y: this.lv.goal.y * 16 - 16, duration: 900 });
    GB.say(this, P, GB.CHARACTERS.player.winQuote, 2600);
    this.time.delayedCall(2800, () => this.nextLevel());
  }

  nextLevel() {
    const st = this.st;
    GB.Save.setBest(st.coins);
    st.level++;
    st.checkpoint = false;
    st.collected = new Set();
    st.bossHits = 0;
    GB.Save.unlock(st.level);
    if (!GB.LEVELS.find((l) => l.id === st.level)) {
      this.scene.stop('UI');
      this.scene.start(this.scene.get('Victory') ? 'Victory' : 'Menu');
      return;
    }
    this.scene.restart();
  }

  pauseGame() {
    if (this.player.dead || this.won || !this.scene.get('Pause')) return;
    GB.Sound.play('pause');
    this.scene.pause();
    this.scene.launch('Pause');
  }
};
