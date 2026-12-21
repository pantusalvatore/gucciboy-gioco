// ============================================================
// TILE, SFONDI E OGGETTI — disegnati su canvas via codice.
// ============================================================
window.GB = window.GB || {};

GB.THEMES = {
  prato:   { sky: ['#3f9bff', '#bfe6ff'], top: '#f4f8ff', top2: '#3fae3a', fill: '#b5652e', fill2: '#8a4520', brick: '#c8582e', brick2: '#8a3a1c', plat: '#a8642b' },
  cucina:  { sky: ['#e3f4f5', '#b9e0e4'], top: '#f2f2f2', top2: '#2a2a2a', fill: '#8f9aa6', fill2: '#6f7a86', brick: '#e8e2d0', brick2: '#b9b09a', plat: '#c0c6cc' },
  salotto: { sky: ['#8a4a52', '#b8706a'], top: '#b9783e', top2: '#8a5229', fill: '#6b3d1e', fill2: '#552f16', brick: '#c0392b', brick2: '#f1c232', plat: '#7a4a24' },
  cantina: { sky: ['#3e342c', '#5e4e40'], top: '#77716a', top2: '#5c5751', fill: '#3d3935', fill2: '#2e2b28', brick: '#7a5230', brick2: '#4e3219', plat: '#6b4a2b' },
  sala:    { sky: ['#7a2430', '#b0434a'], top: '#b3202a', top2: '#e8b04a', fill: '#4a3a34', fill2: '#3a2c27', brick: '#e8b04a', brick2: '#a87a22', plat: '#f2f0e6' },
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

  // grana: piccole variazioni di colore pixel per pixel, come un materiale vero
  function grain(ctx, w, h, amt, seed) {
    const r = rng(seed), img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const f = 1 + (r() - 0.5) * amt;
      d[i] = Math.min(255, d[i] * f); d[i + 1] = Math.min(255, d[i + 1] * f); d[i + 2] = Math.min(255, d[i + 2] * f);
    }
    ctx.putImageData(img, 0, 0);
  }

  function tileset(scene, name, t) {
    const DARK = 'rgba(26,16,32,0.45)', LIGHT = 'rgba(255,255,255,0.22)';
    const key = 'tiles_' + name;
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, 16 * 4, 16);
    const full = tex.getContext();
    for (let f = 0; f < 4; f++) {
      const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16;
      const ctx = cv.getContext('2d');
      const r = rng(f * 131 + name.length * 7);
      if (f === 0 || f === 1) {
        R(ctx, t.fill, 0, 0, 16, 16);
        if (name === 'prato') {
          // terra con sassolini
          for (let i = 0; i < 7; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); R(ctx, t.fill2, x, y + 1, 2, 1); R(ctx, '#c9a27a', x, y, 2, 1); }
          for (let i = 0; i < 6; i++) R(ctx, t.fill2, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1);
        } else if (name === 'cucina') {
          // piastrelle lucide con le fughe
          R(ctx, '#9aa3ad', 0, 7, 16, 1); R(ctx, '#9aa3ad', 7, 0, 1, 16); R(ctx, '#9aa3ad', 15, 0, 1, 16); R(ctx, '#9aa3ad', 0, 15, 16, 1);
          [[0, 0], [8, 0], [0, 8], [8, 8]].forEach(([x, y]) => { R(ctx, LIGHT, x + 1, y, 5, 1); R(ctx, LIGHT, x, y + 1, 1, 4); });
        } else if (name === 'salotto') {
          // parquet: assi di legno con venature
          [0, 4, 8, 12].forEach((y, i) => { R(ctx, t.fill2, 0, y + 3, 16, 1); R(ctx, t.fill2, (i * 5) % 16, y, 1, 3); R(ctx, 'rgba(0,0,0,0.12)', (i * 7 + 3) % 14, y + 1, 3, 1); R(ctx, LIGHT, 0, y, 16, 1); });
        } else if (name === 'cantina') {
          // pietra grezza
          [[0, 0, 9, 7], [9, 0, 7, 7], [0, 7, 5, 9], [5, 7, 11, 9]].forEach(([x, y, w, h]) => { R(ctx, t.fill2, x + w - 1, y, 1, h); R(ctx, t.fill2, x, y + h - 1, w, 1); R(ctx, LIGHT, x, y, w - 1, 1); });
        } else {
          // marmo con venature
          for (let i = 0; i < 3; i++) { let x = Math.floor(r() * 16); for (let y = 0; y < 16; y++) { x += Math.floor(r() * 3) - 1; R(ctx, t.fill2, x, y, 1, 1); } }
        }
      }
      if (f === 0) {
        if (name === 'prato') {
          // erba con fili e neve sopra
          R(ctx, t.top2, 0, 0, 16, 6); R(ctx, '#2c8a2a', 0, 5, 16, 1);
          for (let x = 0; x < 16; x++) R(ctx, x % 3 ? '#4fc24a' : '#2c8a2a', x, 4 + (x % 2), 1, 2);
          R(ctx, t.top, 0, 0, 16, 3); for (let x = 0; x < 16; x += 4) R(ctx, t.top, x + 1, 3, 2, 1 + (x % 8 ? 1 : 0));
          R(ctx, '#dbe6f5', 0, 2, 16, 1);
        } else if (name === 'cucina') { for (let x = 0; x < 16; x += 4) R(ctx, (x / 4) % 2 ? t.top2 : t.top, x, 0, 4, 4); R(ctx, '#555', 0, 4, 16, 1); R(ctx, LIGHT, 0, 0, 16, 1); }
        else if (name === 'salotto') { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 0, 5, 16, 1); R(ctx, t.top2, 7, 0, 1, 5); R(ctx, LIGHT, 0, 0, 16, 1); }
        else if (name === 'cantina') { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 3, 1, 4, 2); R(ctx, t.top2, 10, 2, 3, 2); R(ctx, LIGHT, 0, 0, 16, 1); }
        else { R(ctx, t.top, 0, 0, 16, 5); R(ctx, t.top2, 0, 4, 16, 1); for (let x = 1; x < 16; x += 5) R(ctx, t.top2, x, 1, 2, 2); }
        R(ctx, '#1a1020', 0, 0, 16, 1); // bordo netto in cima
      }
      if (f === 2) { // mattone fisso
        R(ctx, t.brick2, 0, 0, 16, 16); R(ctx, t.brick, 1, 1, 14, 6); R(ctx, t.brick, 0, 9, 7, 6); R(ctx, t.brick, 9, 9, 7, 6);
        R(ctx, LIGHT, 1, 1, 14, 1); R(ctx, LIGHT, 0, 9, 7, 1); R(ctx, LIGHT, 9, 9, 7, 1);
      }
      if (f === 3) { // blocco a rilievo (pilastri)
        R(ctx, '#1a1020', 0, 0, 16, 16); R(ctx, t.fill2, 1, 1, 14, 14); R(ctx, t.fill, 1, 1, 13, 13);
        R(ctx, LIGHT, 1, 1, 13, 2); R(ctx, LIGHT, 1, 1, 2, 13);
        R(ctx, DARK, 3, 3, 2, 2); R(ctx, DARK, 11, 3, 2, 2); R(ctx, DARK, 3, 11, 2, 2); R(ctx, DARK, 11, 11, 2, 2);
      }
      grain(ctx, 16, 16, name === 'cucina' ? 0.05 : 0.16, f * 17 + name.length);
      full.drawImage(cv, f * 16, 0);
      tex.add(f, 0, f * 16, 0, 16, 16);
    }
    tex.refresh();
  }

  function background(scene, name, t) {
    const W = 384, H = 240;
    canvas(scene, 'bg_' + name, W, H, (ctx) => {
      drawBackground(ctx, name, t, W, H);
      // luce: gli interni sono più scuri in alto e ai lati, l'esterno ha una luce calda morbida
      const lg = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, W * 0.75);
      lg.addColorStop(0, name === 'prato' ? 'rgba(255,248,220,0.10)' : 'rgba(255,220,160,0.12)');
      lg.addColorStop(1, name === 'prato' ? 'rgba(0,0,40,0.10)' : 'rgba(20,8,0,0.35)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
      grain(ctx, W, H, 0.06, name.length * 13);
    });
  }

  function drawBackground(ctx, name, t, W, H) {
    {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, t.sky[0]); g.addColorStop(1, t.sky[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const r = rng(name.charCodeAt(0) * 31);
      if (name === 'prato') {
        // nuvole morbide
        const cloud = (x, y, k) => {
          [['#dbeeff', 2], ['#ffffff', 0]].forEach(([c, dy0]) => {
            ctx.fillStyle = c;
            [[0, 4, 9], [10, 0, 12], [24, 4, 9]].forEach(([dx, dy, rr]) => { ctx.beginPath(); ctx.arc(x + dx * k, y + dy * k + dy0, rr * k, 0, 7); ctx.fill(); });
          });
        };
        cloud(40, 40, 1); cloud(200, 24, 0.8); cloud(310, 56, 1.1);
        // montagne lontane, azzurrine per la foschia
        const mount = (x0, w, h, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, 200); ctx.lineTo(x0 + w / 2, 200 - h); ctx.lineTo(x0 + w, 200); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.moveTo(x0 + w / 2 - w * 0.12, 200 - h * 0.76); ctx.lineTo(x0 + w / 2, 200 - h); ctx.lineTo(x0 + w / 2 + w * 0.12, 200 - h * 0.76); ctx.fill(); };
        [[-60, 200, 80], [90, 240, 105], [260, 220, 75], [324, 200, 80]].forEach(([x, w, h]) => mount(x, w, h, '#a7c4e2'));
        const haze = ctx.createLinearGradient(0, 80, 0, 200); haze.addColorStop(0, 'rgba(191,230,255,0)'); haze.addColorStop(1, 'rgba(220,240,255,0.75)');
        ctx.fillStyle = haze; ctx.fillRect(0, 80, W, 120);
        // colline innevate con contorno
        const hill = (cx0, w, h, col) => [cx0 - W, cx0, cx0 + W].forEach((cx) => {
          ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.ellipse(cx, 200, w + 1, h + 1, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, 200, w, h, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#f4f8ff'; ctx.beginPath(); ctx.ellipse(cx, 200 - h * 0.72, w * 0.5, h * 0.3, 0, Math.PI, 0); ctx.fill();
        });
        hill(70, 80, 60, '#4cb84a'); hill(250, 110, 44, '#3a9e3c'); hill(380, 60, 70, '#4cb84a');
        R(ctx, '#f4f8ff', 0, 200, W, H - 200);
        // case addobbate
        [[130, 150], [300, 156]].forEach(([x, y]) => {
          R(ctx, '#1a1020', x - 1, y - 1, 58, 52); R(ctx, '#e8d8b8', x, y, 56, 50);
          ctx.fillStyle = '#1a1020'; ctx.beginPath(); ctx.moveTo(x - 10, y + 2); ctx.lineTo(x + 28, y - 25); ctx.lineTo(x + 66, y + 2); ctx.fill();
          ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.moveTo(x - 8, y + 1); ctx.lineTo(x + 28, y - 24); ctx.lineTo(x + 64, y + 1); ctx.fill();
          R(ctx, '#f4f8ff', x - 6, y - 2, 68, 3);
          R(ctx, '#ffd36e', x + 8, y + 12, 10, 10); R(ctx, '#ffd36e', x + 38, y + 12, 10, 10); R(ctx, '#7a4a24', x + 24, y + 28, 10, 22);
          for (let k = 0; k < 12; k++) R(ctx, ['#ff3a3a', '#2ecc40', '#ffdc00', '#0074d9'][k % 4], x - 4 + k * 5, y + 2 + (k % 2), 2, 2);
        });
      } else if (name === 'cucina') {
        for (let y = 0; y < H; y += 12) for (let x = 0; x < W; x += 12) R(ctx, (x + y) % 24 ? '#bfe0e3' : '#d8eff1', x + 1, y + 1, 11, 11);
        for (let x = 10; x < W; x += 96) { R(ctx, '#e9d8b8', x, 20, 76, 44); R(ctx, '#c4ab83', x + 37, 20, 2, 44); R(ctx, '#6b5a3a', x + 30, 40, 4, 4); R(ctx, '#6b5a3a', x + 42, 40, 4, 4); }
        R(ctx, '#2b3a73', 150, 80, 60, 50); R(ctx, '#ffffff', 150, 104, 60, 2); R(ctx, '#ffffff', 179, 80, 2, 50); R(ctx, '#8a5a2b', 146, 128, 68, 4);
        for (let i = 0; i < 12; i++) R(ctx, '#ffffff', 152 + Math.floor(r() * 56), 82 + Math.floor(r() * 20), 1, 1);
        for (let x = 40; x < W; x += 120) { R(ctx, '#a7a7b5', x, 150, 30, 20); R(ctx, '#6c6c7a', x - 2, 148, 34, 3); for (let s = 0; s < 3; s++) R(ctx, 'rgba(255,255,255,.5)', x + 6 + s * 8, 136 - s * 3, 2, 10); }
      } else if (name === 'salotto') {
        for (let x = 0; x < W; x += 16) R(ctx, x % 32 ? '#b9605e' : '#c76e68', x, 0, 16, H);
        for (let x = 0; x < W; x += 16) { R(ctx, '#7a4524', x, 190, 15, 50); R(ctx, '#f2e6cf', x, 186, 16, 4); }
        [[40, 50], [230, 50]].forEach(([x, y]) => { R(ctx, '#1a1020', x - 4, y - 4, 68, 78); R(ctx, '#f2e6cf', x - 3, y - 3, 66, 76); R(ctx, '#2b3a73', x, y, 60, 70); R(ctx, '#f2e6cf', x + 29, y, 2, 70); for (let i = 0; i < 15; i++) R(ctx, '#ffffff', x + Math.floor(r() * 60), y + Math.floor(r() * 70), 1, 1); });
        // albero di Natale
        const tx = 150; for (let i = 0; i < 5; i++) { ctx.fillStyle = '#1e5631'; ctx.beginPath(); ctx.moveTo(tx - 12 - i * 6, 90 + i * 20); ctx.lineTo(tx, 60 + i * 20); ctx.lineTo(tx + 12 + i * 6, 90 + i * 20); ctx.fill(); }
        R(ctx, '#5e3a17', tx - 4, 160, 8, 30); R(ctx, '#f1c232', tx - 3, 54, 6, 6);
        for (let i = 0; i < 18; i++) R(ctx, ['#ff4a4a', '#ffe24a', '#4ac0ff'][i % 3], tx - 30 + Math.floor(r() * 60), 75 + Math.floor(r() * 80), 2, 2);
        R(ctx, '#c0392b', 120, 176, 14, 14); R(ctx, '#f1c232', 126, 176, 2, 14); R(ctx, '#2d6a3e', 168, 172, 18, 18); R(ctx, '#f1c232', 176, 172, 2, 18);
      } else if (name === 'cantina') {
        for (let y = 0; y < H; y += 10) for (let x = (y / 10) % 2 ? -8 : 0; x < W; x += 16) R(ctx, r() > 0.5 ? '#6a5a4c' : '#76665a', x + 1, y + 1, 14, 8);
        for (let x = 30; x < W; x += 110) { for (let b = 0; b < 3; b++) { R(ctx, '#5e3a17', x + b * 22, 160, 20, 26); R(ctx, '#2a1d17', x + b * 22, 166, 20, 2); R(ctx, '#2a1d17', x + b * 22, 178, 20, 2); } }
        for (let x = 0; x < W; x += 64) { R(ctx, '#3a3530', x + 10, 60, 40, 3); for (let b = 0; b < 5; b++) R(ctx, b % 2 ? '#2d6a3e' : '#5a1a2e', x + 12 + b * 7, 46, 4, 14); }
        ctx.strokeStyle = 'rgba(220,220,220,.35)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 24); ctx.moveTo(0, 12); ctx.lineTo(22, 0); ctx.stroke();
      } else {
        for (let x = 0; x < W; x += 24) { R(ctx, '#a8323e', x, 0, 12, H); }
        for (let y = 20; y < 180; y += 40) for (let x = 6; x < W; x += 24) R(ctx, '#e8b04a', x, y, 2, 2);
        [[60, 20], [250, 20]].forEach(([x, y]) => { R(ctx, '#e8b04a', x, y, 2, 20); R(ctx, '#e8b04a', x - 20, y + 20, 42, 4); for (let k = 0; k < 5; k++) R(ctx, '#fff4c2', x - 18 + k * 9, y + 14, 3, 6); });
        R(ctx, '#f2f0e6', 0, 168, W, 10); R(ctx, '#c9c4b5', 0, 178, W, 3); R(ctx, '#5e3a17', 0, 181, W, 59);
        for (let x = 10; x < W; x += 48) { R(ctx, '#ffffff', x, 160, 16, 6); R(ctx, '#e8b04a', x + 22, 154, 3, 12); R(ctx, '#7d2440', x + 30, 152, 5, 14); }
      }
    }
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
    canvas(scene, 'brick', 16, 16, (ctx) => {
      R(ctx, '#1a1020', 0, 0, 16, 16); R(ctx, '#8a3a1c', 1, 1, 14, 14);
      [[1, 1, 14, 6], [1, 9, 6, 6], [9, 9, 6, 6]].forEach(([x, y, w, h]) => { R(ctx, '#d0632f', x, y, w, h); R(ctx, '#f08a52', x, y, w, 1); });
    });
    canvas(scene, 'gift', 16, 16, (ctx, f) => {
      R(ctx, '#1a1020', 0, 0, 16, 16); R(ctx, '#e0303a', 1, 1, 14, 14); R(ctx, '#ff5a5f', 1, 1, 14, 2);
      R(ctx, '#ffd24a', 7, 1, 2, 14); R(ctx, '#ffd24a', 1, 7, 14, 2);
      R(ctx, '#ffd24a', 4, 3, 3, 2); R(ctx, '#ffd24a', 9, 3, 3, 2);
      if (f) { R(ctx, '#ffffff', 3, 11, 1, 1); R(ctx, '#ffffff', 12, 4, 1, 1); R(ctx, '#ffffff', 11, 12, 1, 1); }
    }, 2);
    canvas(scene, 'brickbit', 5, 5, (ctx) => { R(ctx, '#1a1020', 0, 0, 5, 5); R(ctx, '#d0632f', 1, 1, 3, 3); });
    canvas(scene, 'used', 16, 16, (ctx) => { R(ctx, '#3b3540', 0, 0, 16, 16); R(ctx, '#56505c', 1, 1, 14, 14); R(ctx, '#3b3540', 3, 3, 2, 2); R(ctx, '#3b3540', 11, 3, 2, 2); R(ctx, '#3b3540', 3, 11, 2, 2); R(ctx, '#3b3540', 11, 11, 2, 2); });
    canvas(scene, 'infinite', 16, 16, (ctx, f) => {
      R(ctx, f ? '#f1c232' : '#ffffff', 0, 0, 16, 16); R(ctx, '#7a1aa8', 1, 1, 14, 14);
      ctx.strokeStyle = f ? '#ffffff' : '#f28a1e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(5, 8, 3, 3, 0, 0, 7); ctx.moveTo(14, 8); ctx.ellipse(11, 8, 3, 3, 0, 0, 7); ctx.stroke();
    }, 2);
    canvas(scene, 'secret', 16, 16, (ctx) => { R(ctx, '#f1c232', 0, 0, 16, 16); R(ctx, '#c99a2e', 2, 2, 12, 12); R(ctx, '#f1c232', 6, 4, 4, 8); });
    // Forchette (trappola)
    // Forchette piantate per terra: argento con contorno scuro, punte in alto
    canvas(scene, 'spike', 16, 16, (ctx) => {
      const O = '#1a1020', S = '#eef1f5', D = '#9aa0a8';
      [1, 9].forEach((x) => {
        // contorno
        R(ctx, O, x - 1, 0, 7, 9); R(ctx, O, x + 1, 8, 3, 8);
        // tre punte
        [0, 2, 4].forEach((dx) => { R(ctx, S, x + dx, 1, 1, 6); R(ctx, '#ffffff', x + dx, 1, 1, 1); });
        R(ctx, O, x + 1, 1, 1, 5); R(ctx, O, x + 3, 1, 1, 5);
        // base delle punte e manico
        R(ctx, S, x, 6, 5, 2); R(ctx, D, x, 7, 5, 1);
        R(ctx, S, x + 2, 8, 1, 7); R(ctx, D, x + 2, 12, 1, 3);
      });
      R(ctx, '#b3202a', 0, 15, 16, 1); // tovaglietta rossa sotto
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
    // Pentola che si muove: ci si sale sopra. Vista un po' dall'alto: si vede il ragù dentro.
    canvas(scene, 'mover', 48, 22, (ctx) => {
      const O = '#1a1020';
      const ell = (cx, cy, rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
      // manici
      R(ctx, O, 0, 6, 6, 6); R(ctx, '#3a3a40', 1, 7, 4, 4); R(ctx, O, 2, 8, 2, 2);
      R(ctx, O, 42, 6, 6, 6); R(ctx, '#3a3a40', 43, 7, 4, 4); R(ctx, O, 44, 8, 2, 2);
      // corpo con il fondo arrotondato
      R(ctx, O, 4, 4, 40, 15); ell(24, 18, 20, 4, O);
      R(ctx, '#c62f2f', 5, 4, 38, 14); ell(24, 17, 19, 3.2, '#c62f2f');
      R(ctx, '#8e1a1a', 5, 15, 38, 2); ell(24, 17.5, 18, 2.5, '#8e1a1a');
      R(ctx, '#ffffff', 8, 8, 2, 7); R(ctx, '#ffffff', 11, 8, 1, 4); // riflesso
      // bocca della pentola: bordo argento e ragù che bolle
      ell(24, 4, 21.5, 4.2, O);
      ell(24, 4, 20.5, 3.5, '#e6e9ee');
      ell(24, 4.4, 18, 2.4, '#7a1a10');
      [[14, 4], [22, 5], [30, 4], [36, 5]].forEach(([x, y]) => R(ctx, '#d0502e', x, y, 2, 1));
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
