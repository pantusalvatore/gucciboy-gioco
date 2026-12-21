// Fumetti di dialogo che seguono un personaggio.
window.GB = window.GB || {};

GB.say = function (scene, target, text, ms, opts) {
  opts = opts || {};
  if (!target || !target.scene) return null;
  if (target._bubble) target._bubble.destroy();
  const txt = GB.text(scene, 0, 0, text, { dark: true, maxWidth: opts.maxWidth || 150 });
  const pad = 4, w = Math.ceil(txt.width) + pad * 2, h = Math.ceil(txt.height) + pad * 2;
  const g = scene.add.graphics();
  const border = opts.color || 0x1a1020;
  g.fillStyle(border, 1).fillRoundedRect(-1, -1, w + 2, h + 2, 4);
  g.fillStyle(opts.bg || 0xffffff, 1).fillRoundedRect(0, 0, w, h, 3);
  g.fillStyle(border, 1).fillTriangle(w / 2 - 4, h, w / 2 + 4, h, w / 2, h + 5);
  g.fillStyle(opts.bg || 0xffffff, 1).fillTriangle(w / 2 - 3, h - 1, w / 2 + 3, h - 1, w / 2, h + 3);
  txt.setPosition(pad, pad);
  const c = scene.add.container(0, 0, [g, txt]).setDepth(50);
  c.bw = w; c.bh = h;
  const follow = () => {
    if (!target.scene || !c.scene) return;
    const top = target.getBounds ? target.getBounds().top : target.y;
    const cam = scene.cameras.main;
    let x = Math.round(target.x - w / 2);
    x = Phaser.Math.Clamp(x, cam.scrollX + 2, cam.scrollX + cam.width - w - 2);
    c.setPosition(x, Math.round(top - h - 8));
  };
  follow();
  scene.events.on('postupdate', follow);
  c.once('destroy', () => { scene.events.off('postupdate', follow); if (target._bubble === c) target._bubble = null; });
  target._bubble = c;
  // "voce" a bip
  const n = Math.min(6, Math.ceil(String(text).length / 5));
  for (let i = 0; i < n; i++) scene.time.delayedCall(i * 55, () => GB.Sound.play('blip'));
  scene.time.delayedCall(ms || 1800, () => { if (c.scene) c.destroy(); });
  return c;
};
