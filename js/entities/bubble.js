// Dialoghi: UNA striscia alla volta, fissa IN ALTO, con il nome di chi parla.
// Sopra al personaggio che parla compare un piccolo fumetto "...".
//
// Con { pause: true } (personaggi incontrati: aiutanti, boss, Beppe, Pesti…)
// il gioco si ferma per il tempo di lettura e poi riparte da solo
// (toccando lo schermo si va avanti prima). Le battute di Gucciboy non fermano il gioco.
window.GB = window.GB || {};

// Nome di chi parla, ricavato dalla grafica del personaggio.
GB.SPEAKERS = {
  player: 'Gucciboy', player_undies: 'Gucciboy',
  beppe: 'Beppe Ribes',
  rizzu: 'Rizzu', moji: 'Moji',
  wine: 'Vino rosso', beer: 'Birretta', flyer: 'Cotechino volante', pesti: 'Pesti', steco: 'Stecozzzz',
  sign: 'Cartello',
};
GB.speakerName = function (target) {
  if (target.speakerName) return target.speakerName;
  const key = target.texture && target.texture.key;
  if (key && key.indexOf('boss') === 0) return GB.CHARACTERS.boss.name;
  return GB.SPEAKERS[key] || '';
};

GB.say = function (scene, target, text, ms, opts) {
  opts = opts || {};
  if (!target || !target.scene) return null;
  const inGame = scene.sys.settings.key === 'Game';
  // In gioco la striscia sta nella scena dei contatori: non è ingrandita dallo zoom e resta attiva col gioco in pausa.
  const ui = inGame && scene.scene.get('UI');
  const host = ui && ui.sys.isActive() ? ui : scene;
  // Nel livello del boss i dialoghi non fermano mai il gioco.
  const pause = !!opts.pause && host !== scene && !scene.boss;

  // Il gioco si ferma solo con Gucciboy fermo a terra: se è in aria la battuta aspetta l'atterraggio.
  const P = inGame && scene.player;
  const grounded = () => P && !P.dead && P.body && (P.body.blocked.down || P.body.touching.down);
  if (pause && !grounded() && !(host._dlg && host._dlg.c.scene && host._dlg.pause)) {
    (host._dlgQueue = host._dlgQueue || []).push([scene, target, text, ms, opts]);
    if (!scene._dlgWatch) {
      scene._dlgWatch = () => {
        const busy = host._dlg && host._dlg.c.scene && host._dlg.pause;
        if (busy || !(host._dlgQueue || []).length || !grounded()) return;
        const next = host._dlgQueue.shift();
        if (next[1].scene) GB.say.apply(null, next);
      };
      scene.events.on('postupdate', scene._dlgWatch);
      scene.events.once('shutdown', () => { scene.events.off('postupdate', scene._dlgWatch); scene._dlgWatch = null; });
    }
    return null;
  }

  // Una battuta alla volta: quelle che fermano il gioco hanno la precedenza e si mettono in fila.
  const cur = host._dlg && host._dlg.c.scene ? host._dlg : null;
  if (cur && cur.pause) {
    if (pause) (host._dlgQueue = host._dlgQueue || []).push([scene, target, text, ms, opts]);
    return null;
  }
  if (cur) cur.c.destroy();

  const W = GB.LW;
  const name = opts.name || GB.speakerName(target);
  const pad = 4;
  let c;
  if (inGame) {
    // In gioco: dentro la barra in alto (sopra il campo di gioco), al posto dei contatori finché dura.
    const BAR = GB.CONFIG.BAR, x0 = 0, x1 = W - 60, w = x1 - x0;
    const nameT = name ? GB.text(host, 0, 0, name + ':', { color: opts.nameColor || 0xffd24a }) : null;
    const tx = pad + 2 + (nameT ? Math.ceil(nameT.width) + 5 : 0);
    const txt = GB.text(host, 0, 0, text, { maxWidth: w - tx - (pause ? 16 : pad) });
    const h = Math.max(BAR, Math.ceil(txt.height) + 4);
    const g = host.add.graphics();
    g.fillStyle(0x14162e, 1).fillRect(0, 0, w, h);
    g.fillStyle(opts.bg || 0xffffff, 1).fillRect(0, 0, 3, h); // bordino colorato per personaggio
    g.fillStyle(0x3a3f66, 1).fillRect(0, h - 1, w, 1);
    const ty = Math.round((h - txt.height) / 2) + 1;
    if (nameT) nameT.setPosition(pad + 2, ty);
    txt.setPosition(tx, ty);
    const parts = [g, nameT, txt].filter(Boolean);
    if (pause) {
      // freccina che lampeggia: tocca per continuare
      const arrow = host.add.graphics();
      arrow.fillStyle(0xffd24a, 1).fillTriangle(w - 12, h / 2 - 5, w - 12, h / 2 + 5, w - 5, h / 2);
      host.tweens.add({ targets: arrow, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });
      parts.push(arrow);
    }
    c = host.add.container(x0, 0, parts).setDepth(200).setScrollFactor(0);
  } else {
    // Fuori dal gioco (storia, game over, vittoria): striscia in alto a tutta larghezza.
    const x0 = 6, x1 = W - 6, maxW = Math.min(300, x1 - x0) - 12;
    const nameT = name ? GB.text(host, 0, 0, name + ':', { color: opts.nameColor || 0xffd24a }) : null;
    const txt = GB.text(host, 0, 0, text, { maxWidth: maxW });
    const nameH = nameT ? Math.ceil(nameT.height) + 2 : 0;
    const w = Math.max(nameT ? nameT.width : 0, txt.width) + pad * 2 + 2;
    const h = nameH + Math.ceil(txt.height) + pad * 2;
    const g = host.add.graphics();
    g.fillStyle(0x1a1020, 1).fillRoundedRect(-1, -1, w + 2, h + 2, 5);
    g.fillStyle(0x14162e, 0.94).fillRoundedRect(0, 0, w, h, 4);
    g.fillStyle(opts.bg || 0xffffff, 1).fillRect(0, 3, 2, h - 6);
    if (nameT) nameT.setPosition(pad + 1, pad);
    txt.setPosition(pad + 1, pad + nameH);
    c = host.add.container(Math.round((x0 + x1) / 2 - w / 2), 4, [g, nameT, txt].filter(Boolean)).setDepth(200).setScrollFactor(0);
  }

  // piccolo fumetto sopra chi parla, per capire subito chi è
  const tick = scene.add.container(0, 0).setDepth(60);
  const tg = scene.add.graphics();
  tg.fillStyle(0x1a1020, 1).fillRoundedRect(-8, -6, 16, 10, 3);
  tg.fillStyle(0xffffff, 1).fillRoundedRect(-7, -5, 14, 8, 2);
  tg.fillStyle(0xffffff, 1).fillTriangle(-2, 3, 2, 3, 0, 6);
  tg.fillStyle(0x1a1020, 1).fillRect(-4, -2, 2, 2).fillRect(-1, -2, 2, 2).fillRect(2, -2, 2, 2);
  tick.add(tg);
  const follow = () => {
    if (!target.scene || !tick.scene) return;
    const top = target.getBounds ? target.getBounds().top : target.y;
    tick.setPosition(Math.round(target.x), Math.round(top - 8));
  };
  follow();
  scene.events.on('postupdate', follow);

  const state = { c, pause };
  host._dlg = state;
  // se il livello ricomincia, la striscia sparisce con lui
  const kill = () => { host._dlgQueue = []; if (c.scene) c.destroy(); };
  scene.events.once('shutdown', kill);

  c.once('destroy', () => {
    scene.events.off('postupdate', follow);
    scene.events.off('shutdown', kill);
    if (tick.scene) tick.destroy();
    if (host._dlg === state) host._dlg = null;
    if (!pause) return;
    // fine della battuta: il gioco riparte (se non è aperto il menu di pausa) e passa alla prossima in fila
    if (scene.sys.isPaused() && !scene.scene.isActive('Pause')) scene.scene.resume();
    scene.inputLock = true;
    const next = (host._dlgQueue || []).shift();
    if (next && next[0].sys.isActive()) GB.say.apply(null, next);
  });

  // "voce" a bip
  const n = Math.min(6, Math.ceil(String(text).length / 5));
  for (let i = 0; i < n; i++) host.time.delayedCall(i * 55, () => GB.Sound.play('blip'));

  if (pause) {
    // il gioco si ferma per il tempo di lettura; un tocco fa andare avanti prima
    // Gucciboy si ferma dov'è: niente slancio da riprendere dopo il dialogo
    if (P && P.body) { P.body.setVelocityX(0); P.jumpBufferedAt = -1000; }
    scene.scene.pause();
    const dur = Math.max(ms || 1800, 1400 + String(text).length * 60);
    host.time.delayedCall(dur, () => { if (c.scene) c.destroy(); });
    host.time.delayedCall(400, () => {
      if (!c.scene) return;
      host.input.once('pointerdown', () => { if (c.scene) c.destroy(); });
      if (host.input.keyboard) host.input.keyboard.once('keydown', () => { if (c.scene) c.destroy(); });
    });
  } else {
    const dur = Math.max(ms || 1800, 900 + String(text).length * 55);
    scene.time.delayedCall(dur, () => { if (c.scene) c.destroy(); });
  }
  return c;
};
