// ============================================================
// TILE, SFONDI E OGGETTI — disegnati su canvas via codice.
// ============================================================
window.GB = window.GB || {};

GB.THEMES = {
  prato:   { sky: ['#0f1433', '#2b3a73'], top: '#eef4ff', top2: '#3f8f3a', fill: '#6b4a2b', fill2: '#56391f', brick: '#a8452e', brick2: '#7a2f1f', plat: '#8a5a2b' },
  cucina:  { sky: ['#cfe6e8', '#a9d0d4'], top: '#f2f2f2', top2: '#2a2a2a', fill: '#8f9aa6', fill2: '#6f7a86', brick: '#e8e2d0', brick2: '#b9b09a', plat: '#c0c6cc' },
  salotto: { sky: ['#3b1d2a', '#5a2a3a'], top: '#b9783e', top2: '#8a5229', fill: '#6b3d1e', fill2: '#552f16', brick: '#c0392b', brick2: '#f1c232', plat: '#7a4a24' },
  cantina: { sky: ['#14110f', '#2a231e'], top: '#77716a', top2: '#5c5751', fill: '#3d3935', fill2: '#2e2b28', brick: '#7a5230', brick2: '#4e3219', plat: '#6b4a2b' },
  sala:    { sky: ['#2b0d12', '#5a1520'], top: '#b3202a', top2: '#e8b04a', fill: '#4a3a34', fill2: '#3a2c27', brick: '#e8b04a', brick2: '#a87a22', plat: '#f2f0e6' },
};

(function () {
  // Piccolo generatore pseudo-casuale con seme, così la grafica è sempre uguale.
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function canvas(scene, key, w, h, draw, frames) {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, w * (frames || 1), h);
    const ctx = tex.getContext();
    for (let f = 0; f < (frames || 1); f++) {
      ctx.save(); ctx.translate(f * w, 0); draw(ctx, f); ctx.restore();
      tex.add(f, 0, f * w, 0, w, h);
    }
    tex.refresh();
  }
  const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  function tileset(scene, name, t) {
    canvas(scene, 'tiles_' + name, 16, 16, (ctx, f) => {
      const r = rng(f * 77 + name.length);
      if (f === 0 || f === 1) {
        R(ctx, t.fill, 0, 0, 16, 16);
        for (let i = 0; i < 10; i++) R(ctx, t.fill2, Math.floor(r() * 15), Math.floor(r() * 15), 2, 1);
      }
      if (f === 0) {
        if (name === 'prato') { R(ctx, t.top2, 0, 0, 16, 6); R(ctx, t.top, 0, 0, 16, 3); for (let x = 0; x < 16; x += 3) R(ctx, t.top, x, 3, 2, 1 + (x % 2)); }
        else if (name === 'cucina') { for (let x = 0; x < 16; x += 4) R(ctx, (x / 4) % 2 ? t.top2 : t.top, x, 0, 4, 4); R(ctx, '#555', 0, 4, 16, 1); }
        else if (name === 'salotto') { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 0, 5, 16, 1); R(ctx, t.top2, 7, 0, 1, 5); }
        else if (name === 'cantina') { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 3, 1, 4, 2); R(ctx, t.top2, 10, 2, 3, 2); }
        else { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 0, 4, 16, 1); for (let x = 1; x < 16; x += 5) R(ctx, t.top2, x, 1, 2, 2); }
      }
      if (f === 2) { // mattone / blocco solido
        R(ctx, t.brick2, 0, 0, 16, 16); R(ctx, t.brick, 1, 1, 14, 6); R(ctx, t.brick, 0, 9, 7, 6); R(ctx, t.brick, 9, 9, 7, 6);
        R(ctx, 'rgba(255,255,255,0.25)', 1, 1, 14, 1);
      }
      if (f === 3) { R(ctx, t.fill2, 0, 0, 16, 16); R(ctx, t.fill, 2, 2, 12, 12); }
    }, 4);
  }

  function background(scene, name, t) {
    const W = 384, H = 240;
    canvas(scene, 'bg_' + name, W, H, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const r = rng(name.charCodeAt(0) * 31);
      if (name === 'prato') {
        for (let i = 0; i < 60; i++) R(ctx, r() > 0.8 ? '#ffe9a8' : '#ffffff', Math.floor(r() * W), Math.floor(r() * 120), 1, 1);
        ctx.fillStyle = '#f6f1c9'; ctx.beginPath(); ctx.arc(306, 34, 9, 0, 7); ctx.fill(); ctx.fillStyle = t.sky[0]; ctx.beginPath(); ctx.arc(311, 31, 8, 0, 7); ctx.fill(); // luna
        ctx.fillStyle = '#e4ecff';
        for (let x = 0; x < W; x += 2) { const y = 170 + Math.sin(x / 40) * 12 + Math.sin(x / 13) * 3; ctx.fillRect(x, y, 2, H - y); }
        // case addobbate
        [[30, 118], [150, 126], [260, 112]].forEach(([x, y], i) => {
          R(ctx, '#3b2a4a', x, y, 56, 60); ctx.fillStyle = '#5c3a3a';
          ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 28, y - 26); ctx.lineTo(x + 62, y); ctx.fill();
          R(ctx, '#ffd36e', x + 8, y + 14, 10, 10); R(ctx, '#ffd36e', x + 38, y + 14, 10, 10); R(ctx, '#2a1d17', x + 24, y + 36, 10, 24);
          for (let k = 0; k < 12; k++) R(ctx, ['#ff4a4a', '#4aff7a', '#ffe24a', '#4ac0ff'][k % 4], x - 4 + k * 5, y + 1 + (k % 2), 2, 2);
        });
      } else if (name === 'cucina') {
        for (let y = 0; y < H; y += 12) for (let x = 0; x < W; x += 12) R(ctx, (x + y) % 24 ? '#bfe0e3' : '#d8eff1', x + 1, y + 1, 11, 11);
        for (let x = 10; x < W; x += 96) { R(ctx, '#e9d8b8', x, 20, 76, 44); R(ctx, '#c4ab83', x + 37, 20, 2, 44); R(ctx, '#6b5a3a', x + 30, 40, 4, 4); R(ctx, '#6b5a3a', x + 42, 40, 4, 4); }
        R(ctx, '#2b3a73', 150, 80, 60, 50); R(ctx, '#ffffff', 150, 104, 60, 2); R(ctx, '#ffffff', 179, 80, 2, 50); R(ctx, '#8a5a2b', 146, 128, 68, 4);
        for (let i = 0; i < 12; i++) R(ctx, '#ffffff', 152 + Math.floor(r() * 56), 82 + Math.floor(r() * 20), 1, 1);
        for (let x = 40; x < W; x += 120) { R(ctx, '#a7a7b5', x, 150, 30, 20); R(ctx, '#6c6c7a', x - 2, 148, 34, 3); for (let s = 0; s < 3; s++) R(ctx, 'rgba(255,255,255,.5)', x + 6 + s * 8, 136 - s * 3, 2, 10); }
      } else if (name === 'salotto') {
        for (let x = 0; x < W; x += 16) R(ctx, x % 32 ? '#4a2232' : '#55293a', x, 0, 16, H);
        for (let x = 0; x < W; x += 16) R(ctx, '#6a3a1a', x, 190, 15, 50);
        [[40, 50], [230, 50]].forEach(([x, y]) => { R(ctx, '#e8b04a', x - 3, y - 3, 66, 76); R(ctx, '#0f1433', x, y, 60, 70); R(ctx, '#e8b04a', x + 29, y, 2, 70); for (let i = 0; i < 15; i++) R(ctx, '#ffffff', x + Math.floor(r() * 60), y + Math.floor(r() * 70), 1, 1); });
        // albero di Natale
        const tx = 150; for (let i = 0; i < 5; i++) { ctx.fillStyle = '#1e5631'; ctx.beginPath(); ctx.moveTo(tx - 12 - i * 6, 90 + i * 20); ctx.lineTo(tx, 60 + i * 20); ctx.lineTo(tx + 12 + i * 6, 90 + i * 20); ctx.fill(); }
        R(ctx, '#5e3a17', tx - 4, 160, 8, 30); R(ctx, '#f1c232', tx - 3, 54, 6, 6);
        for (let i = 0; i < 18; i++) R(ctx, ['#ff4a4a', '#ffe24a', '#4ac0ff'][i % 3], tx - 30 + Math.floor(r() * 60), 75 + Math.floor(r() * 80), 2, 2);
        R(ctx, '#c0392b', 120, 176, 14, 14); R(ctx, '#f1c232', 126, 176, 2, 14); R(ctx, '#2d6a3e', 168, 172, 18, 18); R(ctx, '#f1c232', 176, 172, 2, 18);
      } else if (name === 'cantina') {
        for (let y = 0; y < H; y += 10) for (let x = (y / 10) % 2 ? -8 : 0; x < W; x += 16) R(ctx, r() > 0.5 ? '#2f2925' : '#362f2a', x + 1, y + 1, 14, 8);
        for (let x = 30; x < W; x += 110) { for (let b = 0; b < 3; b++) { R(ctx, '#5e3a17', x + b * 22, 160, 20, 26); R(ctx, '#2a1d17', x + b * 22, 166, 20, 2); R(ctx, '#2a1d17', x + b * 22, 178, 20, 2); } }
        for (let x = 0; x < W; x += 64) { R(ctx, '#3a3530', x + 10, 60, 40, 3); for (let b = 0; b < 5; b++) R(ctx, b % 2 ? '#2d6a3e' : '#5a1a2e', x + 12 + b * 7, 46, 4, 14); }
        ctx.strokeStyle = 'rgba(220,220,220,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 24); ctx.moveTo(0, 12); ctx.lineTo(22, 0); ctx.stroke();
      } else {
        for (let x = 0; x < W; x += 24) { R(ctx, '#6a1a26', x, 0, 12, H); }
        for (let y = 20; y < 180; y += 40) for (let x = 6; x < W; x += 24) R(ctx, '#e8b04a', x, y, 2, 2);
        [[60, 20], [250, 20]].forEach(([x, y]) => { R(ctx, '#e8b04a', x, y, 2, 20); R(ctx, '#e8b04a', x - 20, y + 20, 42, 4); for (let k = 0; k < 5; k++) R(ctx, '#fff4c2', x - 18 + k * 9, y + 14, 3, 6); });
        R(ctx, '#f2f0e6', 0, 168, W, 10); R(ctx, '#c9c4b5', 0, 178, W, 3); R(ctx, '#5e3a17', 0, 181, W, 59);
        for (let x = 10; x < W; x += 48) { R(ctx, '#ffffff', x, 160, 16, 6); R(ctx, '#e8b04a', x + 22, 154, 3, 12); R(ctx, '#7d2440', x + 30, 152, 5, 14); }
      }
    });
  }

  GB.generateTiles = function (scene) {
    Object.keys(GB.THEMES).forEach((n) => { tileset(scene, n, GB.THEMES[n]); background(scene, n, GB.THEMES[n]); });

    // Muro speciale: mattoni con palla da basket, lampeggia
    canvas(scene, 'special', 16, 16, (ctx, f) => {
      R(ctx, '#4a1d6b', 0, 0, 16, 16); R(ctx, f ? '#f1c232' : '#e8742a', 0, 0, 16, 1); R(ctx, f ? '#f1c232' : '#e8742a', 0, 15, 16, 1);
      R(ctx, f ? '#f1c232' : '#e8742a', 0, 0, 1, 16); R(ctx, f ? '#f1c232' : '#e8742a', 15, 0, 1, 16);
      R(ctx, '#6a2d94', 2, 2, 5, 3); R(ctx, '#6a2d94', 9, 2, 5, 3); R(ctx, '#6a2d94', 2, 11, 5, 3); R(ctx, '#6a2d94', 9, 11, 5, 3);
      ctx.fillStyle = '#f28a1e'; ctx.beginPath(); ctx.arc(8, 8, 4.5, 0, Math.PI * 2); ctx.fill();
      R(ctx, '#7a3600', 4, 8, 9, 1); R(ctx, '#7a3600', 8, 4, 1, 9);
    }, 2);
    canvas(scene, 'used', 16, 16, (ctx) => { R(ctx, '#3b3540', 0, 0, 16, 16); R(ctx, '#56505c', 1, 1, 14, 14); R(ctx, '#3b3540', 3, 3, 2, 2); R(ctx, '#3b3540', 11, 3, 2, 2); R(ctx, '#3b3540', 3, 11, 2, 2); R(ctx, '#3b3540', 11, 11, 2, 2); });
    canvas(scene, 'infinite', 16, 16, (ctx, f) => {
      R(ctx, f ? '#f1c232' : '#ffffff', 0, 0, 16, 16); R(ctx, '#7a1aa8', 1, 1, 14, 14);
      ctx.strokeStyle = f ? '#ffffff' : '#f28a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(5, 8, 3, 3, 0, 0, 7); ctx.moveTo(14, 8); ctx.ellipse(11, 8, 3, 3, 0, 0, 7); ctx.stroke();
    }, 2);
    canvas(scene, 'secret', 16, 16, (ctx) => { R(ctx, '#f1c232', 0, 0, 16, 16); R(ctx, '#c99a2e', 2, 2, 12, 12); R(ctx, '#f1c232', 6, 4, 4, 8); });
    // Forchette (trappola)
    canvas(scene, 'spike', 16, 16, (ctx) => {
      for (let i = 0; i < 2; i++) { const x = 1 + i * 8; R(ctx, '#d7dbe0', x, 2, 1, 6); R(ctx, '#d7dbe0', x + 2, 2, 1, 6); R(ctx, '#d7dbe0', x + 4, 2, 1, 6); R(ctx, '#d7dbe0', x, 7, 5, 2); R(ctx, '#a7abb0', x + 2, 9, 1, 7); R(ctx, '#ffffff', x, 2, 1, 1); }
    });
    // Checkpoint: alberello che si accende
    canvas(scene, 'checkpoint', 16, 32, (ctx, f) => {
      for (let i = 0; i < 3; i++) { ctx.fillStyle = f ? '#2d8a4e' : '#1e5631'; ctx.beginPath(); ctx.moveTo(2 - i, 12 + i * 7); ctx.lineTo(8, 2 + i * 7); ctx.lineTo(14 + i, 12 + i * 7); ctx.fill(); }
      R(ctx, '#5e3a17', 6, 26, 4, 6); R(ctx, f ? '#ffe24a' : '#777', 7, 0, 2, 3);
      if (f) [[5, 9], [10, 14], [4, 18], [11, 22], [7, 20]].forEach(([x, y], i) => R(ctx, ['#ff4a4a', '#4ac0ff', '#ffe24a'][i % 3], x, y, 2, 2));
    }, 2);
    // Traguardo: asta con calza della Befana
    canvas(scene, 'pole', 4, 112, (ctx) => { R(ctx, '#f2f0e6', 1, 0, 2, 112); R(ctx, '#d12a2a', 1, 0, 2, 2); for (let y = 6; y < 112; y += 8) R(ctx, '#d12a2a', 1, y, 2, 3); R(ctx, '#f1c232', 0, 0, 4, 4); });
    canvas(scene, 'flag', 14, 16, (ctx) => { R(ctx, '#f2f0e6', 0, 0, 10, 4); R(ctx, '#d12a2a', 1, 4, 8, 7); R(ctx, '#d12a2a', 3, 10, 10, 5); R(ctx, '#f1c232', 3, 6, 2, 2); });
    // Piattaforme
    Object.keys(GB.THEMES).forEach((n) => {
      const t = GB.THEMES[n];
      canvas(scene, 'oneway_' + n, 16, 8, (ctx) => { R(ctx, t.plat, 0, 0, 16, 5); R(ctx, 'rgba(255,255,255,.3)', 0, 0, 16, 1); R(ctx, 'rgba(0,0,0,.35)', 0, 4, 16, 1); if (n === 'salotto' || n === 'sala') { R(ctx, '#f2f0e6', 0, 0, 16, 3); R(ctx, '#d12a2a', 0, 3, 16, 2); } });
    });
    canvas(scene, 'mover', 48, 14, (ctx) => {
      R(ctx, '#6c6c7a', 0, 0, 48, 3); R(ctx, '#d7dbe0', 1, 3, 46, 9); R(ctx, '#a7a7b5', 1, 10, 46, 2); R(ctx, '#2a2a2a', -1, 4, 3, 4); R(ctx, '#2a2a2a', 46, 4, 3, 4); R(ctx, '#ffffff', 4, 4, 10, 1);
    });
    // Onda sonora dell'urlo
    canvas(scene, 'wave', 14, 24, (ctx, f) => {
      ctx.strokeStyle = f ? '#ffe24a' : '#ffffff'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-4 + i * 5, 12, 6 + i * 3, -1.0, 1.0); ctx.stroke(); }
    }, 2);
    canvas(scene, 'cage', 28, 36, (ctx) => { R(ctx, '#a7a7b5', 0, 0, 28, 3); R(ctx, '#a7a7b5', 0, 33, 28, 3); for (let x = 0; x < 28; x += 5) R(ctx, '#6c6c7a', x, 0, 2, 36); });
    canvas(scene, 'debris', 4, 4, (ctx) => { R(ctx, '#6a2d94', 0, 0, 4, 4); R(ctx, '#f28a1e', 1, 1, 2, 2); });
    canvas(scene, 'sign', 16, 16, (ctx) => { R(ctx, '#5e3a17', 7, 8, 2, 8); R(ctx, '#9a6630', 1, 1, 14, 8); R(ctx, '#5e3a17', 1, 8, 14, 1); R(ctx, '#2a1d17', 3, 3, 8, 1); R(ctx, '#2a1d17', 3, 5, 6, 1); R(ctx, '#f1c232', 12, 3, 1, 3); });
    canvas(scene, 'dot', 2, 2, (ctx) => R(ctx, '#ffffff', 0, 0, 2, 2));
    canvas(scene, 'stink', 6, 10, (ctx) => { ctx.strokeStyle = '#9acd32'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(3, 10); ctx.bezierCurveTo(0, 7, 6, 4, 3, 0); ctx.stroke(); });
  };
})();
