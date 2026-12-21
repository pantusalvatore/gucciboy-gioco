// Dialoghi: una striscia fissa IN ALTO sullo schermo con il nome di chi parla,
// così le dita sui comandi non coprono mai le battute.
// Sopra al personaggio che parla compare solo un piccolo fumetto "...".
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
  const W = scene.scale.width;
  const inGame = scene.sys.settings.key === 'Game';
  // In gioco la striscia sta a destra dei contatori (vite e panettoni); altrove occupa tutta la larghezza.
  const bossBar = inGame && scene.boss && scene.boss.active2;
  let x0 = inGame ? 158 : 6, x1 = inGame ? W - 70 : W - 6, y0 = bossBar ? 30 : 4;
  // schermi stretti: la striscia scende sotto i pulsanti in alto e si allarga
  if (inGame && x1 - x0 < 220) { x0 = 140; x1 = W - 6; y0 = bossBar ? 58 : 32; }
  const name = opts.name || GB.speakerName(target);
  const maxW = Math.min(300, x1 - x0) - 12;

  const nameT = name ? GB.text(inGame && scene.scene.get('UI').sys.isActive() ? scene.scene.get('UI') : scene, 0, 0, name + ':', { color: opts.nameColor || 0xffd24a }) : null;
  const txt = GB.text(inGame && scene.scene.get('UI').sys.isActive() ? scene.scene.get('UI') : scene, 0, 0, text, { maxWidth: maxW });
  const pad = 5;
  const nameH = nameT ? Math.ceil(nameT.height) + 2 : 0;
  const w = Math.max(nameT ? nameT.width : 0, txt.width) + pad * 2, h = nameH + Math.ceil(txt.height) + pad * 2;
  // in gioco la striscia sta nella scena dei contatori, che non è ingrandita dallo zoom
  const ui = inGame && scene.scene.get('UI');
  const host = ui && ui.sys.isActive() ? ui : scene;
  const g = host.add.graphics();
  g.fillStyle(0x1a1020, 1).fillRoundedRect(-1, -1, w + 2, h + 2, 5);
  g.fillStyle(0x14162e, 0.92).fillRoundedRect(0, 0, w, h, 4);
  g.fillStyle(opts.bg || 0xffffff, 1).fillRect(0, 3, 2, h - 6); // bordino colorato per personaggio
  if (nameT) nameT.setPosition(pad, pad);
  txt.setPosition(pad, pad + nameH);
  const parts = nameT ? [g, nameT, txt] : [g, txt];
  const c = host.add.container(Math.round((x0 + x1) / 2 - w / 2), y0, parts).setDepth(200).setScrollFactor(0);
  c.bh = h;

  // Più battute insieme si impilano (massimo 2 visibili).
  const list = host._dialogs = (host._dialogs || []).filter((d) => d.scene);
  if (target._bubble && target._bubble.scene) target._bubble.destroy();
  list.push(c);
  while (list.length > 2) list.shift().destroy();
  host._dialogY = y0;
  const layout = () => { let y = host._dialogY; host._dialogs.filter((d) => d.scene).forEach((d) => { d.y = y; y += d.bh + 3; }); };
  layout();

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

  c.once('destroy', () => {
    scene.events.off('postupdate', follow);
    if (tick.scene) tick.destroy();
    if (target._bubble === c) target._bubble = null;
    scene.events.off('shutdown', kill);
    if (host._dialogs) { host._dialogs = host._dialogs.filter((d) => d !== c && d.scene); if (host.sys.isActive()) layout(); }
  });
  target._bubble = c;
  // se il livello ricomincia, la striscia sparisce con lui
  const kill = () => { if (c.scene) c.destroy(); };
  scene.events.once('shutdown', kill);

  // "voce" a bip
  const n = Math.min(6, Math.ceil(String(text).length / 5));
  for (let i = 0; i < n; i++) scene.time.delayedCall(i * 55, () => GB.Sound.play('blip'));
  // tempo di lettura: almeno quanto richiesto, di più per le frasi lunghe
  const dur = Math.max(ms || 1800, 900 + String(text).length * 55);
  scene.time.delayedCall(dur, () => { if (c.scene) c.destroy(); });
  return c;
};
