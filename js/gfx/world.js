// ============================================================
// MONDO IN ALTA DEFINIZIONE — terreno, blocchi, oggetti e decorazioni
// disegnati in vettoriale come i personaggi (vedi hd.js).
// Ogni texture è disegnata nelle misure logiche di sempre (es. 16x16)
// ma resa a GB.CONFIG.HR pixel per unità: la fisica non cambia.
// ============================================================
window.GB = window.GB || {};

(function () {
  const O = '#1a1020';
  const mix = (c, f) => GB.mixColor(c, f);
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // Crea una texture a più frame: draw(P, ctx, frame) disegna in unità logiche.
  function hdTex(scene, key, w, h, frames, draw) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const S = GB.CONFIG.HR || 4, gap = 2, fw = w * S, fh = h * S;
    const cv = document.createElement('canvas');
    cv.width = (fw + gap) * frames + gap; cv.height = fh + gap * 2;
    const ctx = cv.getContext('2d');
    for (let f = 0; f < frames; f++) {
      ctx.save();
      ctx.translate(gap + f * (fw + gap), gap);
      ctx.beginPath(); ctx.rect(0, 0, fw, fh); ctx.clip();
      ctx.scale(S, S);
      draw(GB.hdPainter(ctx), ctx, f);
      ctx.restore();
    }
    const tex = scene.textures.addCanvas(key, cv);
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
    for (let f = 0; f < frames; f++) {
      const x = gap + f * (fw + gap);
      const fr = tex.add(f, 0, x, gap, w, h);
      fr.setUVs(fw, fh, x / cv.width, gap / cv.height, (x + fw) / cv.width, (gap + fh) / cv.height);
      fr.customData.k = 1;
    }
  }
  GB.hdTex = hdTex;

  const lin = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rect = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const rrPath = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const glow = (ctx, x, y, r, col, a) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col.replace(')', ',' + (a || 0.8) + ')').replace('rgb', 'rgba')); g.addColorStop(1, col.replace(')', ',0)').replace('rgb', 'rgba'));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  };
  GB.hdGlow = glow;

  // ---------------- TERRENO ----------------
  // Frame: 0-2 superficie, 3-5 riempimento, 6 riempimento sotto la superficie,
  //        7 mattone fisso, 8 blocco dei pilastri, 9/10 bordo sinistro/destro
  const GROUND = {
    prato: {
      fill(ctx, r) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 16, [[0, '#9a5a2e'], [1, '#7a4220']]); ctx.fillRect(0, 0, 16, 16);
        for (let i = 0; i < 5; i++) {
          const x = r() * 16, y = r() * 16, rx = 0.8 + r() * 1.4;
          ctx.fillStyle = '#5e3218'; ctx.beginPath(); ctx.ellipse(x, y + 0.35, rx, rx * 0.7, 0, 0, 7); ctx.fill();
          ctx.fillStyle = r() > 0.5 ? '#b89a7a' : '#a07a58'; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.65, 0, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(x - rx * 0.3, y - rx * 0.25, rx * 0.4, rx * 0.2, 0, 0, 7); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(60,30,10,0.5)'; ctx.lineWidth = 0.3;
        for (let i = 0; i < 3; i++) { const x = r() * 16, y = r() * 16; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 2, y + 1, x + 3, y + 2.5); ctx.stroke(); }
      },
      top(ctx, r) {
        ctx.fillStyle = lin(ctx, 0, 3, 0, 8, [[0, '#5cc94a'], [1, '#2f8a2c']]); ctx.fillRect(0, 3, 16, 5);
        ctx.lineCap = 'round';
        for (let x = 0.4; x < 16; x += 0.9) {
          const h = 1.2 + r() * 1.8; ctx.strokeStyle = r() > 0.5 ? '#3a9a34' : '#6cd858'; ctx.lineWidth = 0.45;
          ctx.beginPath(); ctx.moveTo(x, 8.2); ctx.quadraticCurveTo(x + 0.4, 8.2 - h / 2, x + (r() - 0.5), 8.2 - h); ctx.stroke();
        }
        // neve con gocce che pendono
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(16, 0); ctx.lineTo(16, 3.4);
        for (let x = 16; x >= 0; x -= 2) ctx.quadraticCurveTo(x - 0.5, 3.2 + r() * 2.2, x - 2, 3.2 + r() * 0.8);
        ctx.closePath();
        ctx.fillStyle = lin(ctx, 0, 0, 0, 5, [[0, '#ffffff'], [0.6, '#f1f6ff'], [1, '#c9d9f2']]); ctx.fill();
        ctx.strokeStyle = 'rgba(120,150,200,0.6)'; ctx.lineWidth = 0.3; ctx.stroke();
        for (let i = 0; i < 4; i++) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(r() * 16, 0.8 + r() * 1.4, 0.25, 0, 7); ctx.fill(); }
      },
      brick: ['#c8582e', '#8a3a1c'], block: ['#a8723e', '#7a4a24'],
    },
    cucina: {
      fill(ctx) {
        rect(ctx, 0, 0, 16, 16, '#7d8b98');
        [[0, 0], [8, 0], [0, 8], [8, 8]].forEach(([x, y], i) => {
          rrPath(ctx, x + 0.4, y + 0.4, 7.2, 7.2, 1);
          ctx.fillStyle = lin(ctx, x, y, x + 7, y + 7, [[0, i % 3 ? '#b9c7d4' : '#c8d5e0'], [1, '#8c9cab']]); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x + 2.2, y + 1.6, 1.6, 0.55, -0.5, 0, 7); ctx.fill();
        });
      },
      top(ctx, r) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 5, [[0, '#ffffff'], [1, '#dcdcdc']]); ctx.fillRect(0, 0, 16, 4.5);
        ctx.strokeStyle = 'rgba(140,140,150,0.55)'; ctx.lineWidth = 0.25;
        for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(r() * 16, 0); ctx.bezierCurveTo(r() * 16, 1.5, r() * 16, 2.5, r() * 16, 4.5); ctx.stroke(); }
        ctx.fillStyle = lin(ctx, 0, 4.5, 0, 6.5, [[0, '#9aa3ad'], [1, '#4c5560']]); ctx.fillRect(0, 4.5, 16, 2);
        rect(ctx, 0, 0, 16, 0.6, 'rgba(255,255,255,0.9)');
      },
      brick: ['#efe8d6', '#b9b09a'], block: ['#c9d2da', '#8c98a4'],
    },
    salotto: {
      fill(ctx, r) {
        [0, 4, 8, 12].forEach((y, i) => {
          const c = ['#7a4524', '#6b3d1e', '#82502c', '#70401f'][(i + Math.floor(r() * 4)) % 4];
          ctx.fillStyle = lin(ctx, 0, y, 0, y + 4, [[0, mix(c, 0.12)], [1, mix(c, -0.15)]]); ctx.fillRect(0, y, 16, 4);
          rect(ctx, 0, y + 3.7, 16, 0.3, 'rgba(30,12,4,0.6)');
          const sx = (i * 5 + r() * 6) % 16; rect(ctx, sx, y, 0.3, 4, 'rgba(30,12,4,0.6)');
          ctx.strokeStyle = 'rgba(40,18,6,0.35)'; ctx.lineWidth = 0.2;
          ctx.beginPath(); ctx.moveTo(0, y + 1.5 + r()); ctx.bezierCurveTo(5, y + 1 + r() * 2, 10, y + 2 + r(), 16, y + 1.6 + r()); ctx.stroke();
        });
      },
      top(ctx) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 5, [[0, '#d99a5a'], [1, '#a8642b']]); ctx.fillRect(0, 0, 16, 5);
        rect(ctx, 0, 0.5, 16, 0.5, 'rgba(255,240,210,0.7)');
        rect(ctx, 0, 4.4, 16, 0.6, '#5a2f12');
        rect(ctx, 7.7, 0, 0.3, 4.4, 'rgba(60,25,8,0.6)');
        ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.ellipse(4, 2.2, 3, 0.5, 0, 0, 7); ctx.fill();
      },
      brick: ['#c0392b', '#7e1f16'], block: ['#9a5a2e', '#5a2f12'],
    },
    cantina: {
      fill(ctx, r) {
        rect(ctx, 0, 0, 16, 16, '#24211e');
        [[0, 0, 9, 7], [9, 0, 7, 7], [0, 7, 5, 9], [5, 7, 11, 9]].forEach(([x, y, w, h]) => {
          rrPath(ctx, x + 0.4, y + 0.4, w - 0.8, h - 0.8, 1.6);
          const c = ['#5a5550', '#4e4a45', '#625c55'][Math.floor(r() * 3)];
          ctx.fillStyle = lin(ctx, x, y, x + w * 0.5, y + h, [[0, mix(c, 0.2)], [1, mix(c, -0.25)]]); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 0.25; ctx.stroke();
          if (r() > 0.6) { ctx.fillStyle = 'rgba(90,130,60,0.55)'; ctx.beginPath(); ctx.ellipse(x + r() * w, y + h - 1, 1.2, 0.5, 0, 0, 7); ctx.fill(); }
        });
      },
      top(ctx, r) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 5, [[0, '#8e877e'], [1, '#5c5751']]); ctx.fillRect(0, 0, 16, 5);
        rect(ctx, 0, 4.6, 16, 0.5, '#2a2622');
        for (let i = 0; i < 3; i++) { const x = r() * 15; ctx.fillStyle = '#5f8a3a'; ctx.beginPath(); ctx.ellipse(x, 0.6, 1.4 + r(), 0.8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#7fb04e'; ctx.beginPath(); ctx.ellipse(x - 0.3, 0.3, 0.8, 0.35, 0, 0, 7); ctx.fill(); }
        rect(ctx, 0, 0, 16, 0.4, 'rgba(255,255,255,0.3)');
      },
      brick: ['#7a5230', '#4e3219'], block: ['#6a645c', '#3d3935'],
    },
    sala: {
      fill(ctx, r) {
        ctx.fillStyle = lin(ctx, 0, 0, 16, 16, [[0, '#f3ece6'], [1, '#d9cdc4']]); ctx.fillRect(0, 0, 16, 16);
        ctx.strokeStyle = 'rgba(170,140,120,0.7)'; ctx.lineWidth = 0.25;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); let x = r() * 16; ctx.moveTo(x, 0); for (let y = 2; y <= 16; y += 2) { x += (r() - 0.5) * 3; ctx.lineTo(x, y); } ctx.stroke(); }
        ctx.strokeStyle = 'rgba(200,160,70,0.6)'; ctx.lineWidth = 0.18;
        ctx.beginPath(); ctx.moveTo(r() * 16, 0); ctx.bezierCurveTo(r() * 16, 6, r() * 16, 10, r() * 16, 16); ctx.stroke();
        rect(ctx, 15.7, 0, 0.3, 16, 'rgba(120,90,70,0.4)'); rect(ctx, 0, 15.7, 16, 0.3, 'rgba(120,90,70,0.4)');
      },
      top(ctx) {
        ctx.fillStyle = lin(ctx, 0, 0, 0, 5, [[0, '#d8323c'], [1, '#8e1820']]); ctx.fillRect(0, 0, 16, 5);
        ctx.fillStyle = lin(ctx, 0, 4, 0, 6, [[0, '#ffe08a'], [1, '#b8862a']]); ctx.fillRect(0, 4.2, 16, 1.4);
        for (let x = 1; x < 16; x += 4) { ctx.fillStyle = '#f1c232'; ctx.beginPath(); ctx.moveTo(x, 2.3); ctx.lineTo(x + 1, 1.3); ctx.lineTo(x + 2, 2.3); ctx.lineTo(x + 1, 3.3); ctx.closePath(); ctx.fill(); }
        rect(ctx, 0, 0, 16, 0.5, 'rgba(255,200,200,0.5)');
      },
      brick: ['#e8b04a', '#a87a22'], block: ['#e8dcd2', '#b8a898'],
    },
  };

  function drawBrick(ctx, cols) {
    rect(ctx, 0, 0, 16, 16, mix(cols[1], -0.35));
    [[0.4, 0.4, 15.2, 7], [0.4, 8.4, 7.2, 7.2], [8.4, 8.4, 7.2, 7.2]].forEach(([x, y, w, h]) => {
      rrPath(ctx, x, y, w, h, 0.9);
      ctx.fillStyle = lin(ctx, x, y, x + w * 0.4, y + h, [[0, mix(cols[0], 0.22)], [0.5, cols[0]], [1, mix(cols[0], -0.25)]]); ctx.fill();
      rect(ctx, x + 0.8, y + 0.5, w - 1.6, 0.5, 'rgba(255,255,255,0.35)');
    });
  }
  function drawBlock(ctx, cols) {
    rrPath(ctx, 0.3, 0.3, 15.4, 15.4, 1.6);
    ctx.fillStyle = lin(ctx, 0, 0, 16, 16, [[0, mix(cols[0], 0.25)], [0.5, cols[0]], [1, mix(cols[1], -0.2)]]); ctx.fill();
    ctx.lineWidth = 0.5; ctx.strokeStyle = O; ctx.stroke();
    rrPath(ctx, 3, 3, 10, 10, 1);
    ctx.fillStyle = lin(ctx, 3, 3, 13, 13, [[0, mix(cols[1], -0.1)], [1, mix(cols[0], 0.15)]]); ctx.fill();
    [[2, 2], [14, 2], [2, 14], [14, 14]].forEach(([x, y]) => { ctx.fillStyle = mix(cols[1], -0.3); ctx.beginPath(); ctx.arc(x, y, 0.7, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(x - 0.2, y - 0.2, 0.25, 0, 7); ctx.fill(); });
  }

  function tilesFor(scene, theme) {
    const G = GROUND[theme];
    hdTex(scene, 'wtiles_' + theme, 16, 16, 11, (P, ctx, f) => {
      const r = rng(f * 977 + theme.length * 31);
      if (f <= 6) G.fill(ctx, r);
      if (f <= 2) { G.top(ctx, r); rect(ctx, 0, 0, 16, 0.35, O); }
      if (f === 6) { ctx.fillStyle = lin(ctx, 0, 0, 0, 6, [[0, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, 16, 6); }
      if (f === 7) drawBrick(ctx, G.brick);
      if (f === 8) drawBlock(ctx, G.block);
      if (f === 9) { ctx.fillStyle = lin(ctx, 0, 0, 4, 0, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, 4, 16); rect(ctx, 0, 0, 0.4, 16, O); }
      if (f === 10) { ctx.fillStyle = lin(ctx, 16, 0, 12, 0, [[0, 'rgba(0,0,0,0.5)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(12, 0, 4, 16); rect(ctx, 15.6, 0, 0.4, 16, O); }
    });
  }

  // Le tile della mappa restano per la fisica; sopra mettiamo le immagini HD.
  GB.paintTiles = function (scene, theme) {
    if (!scene.textures.exists('wtiles_' + theme)) tilesFor(scene, theme);
    const L = scene.layer, data = L.layer.data, T = 16;
    const key = 'wtiles_' + theme;
    const imgs = new Map();
    const idx = (c, r) => (data[r] && data[r][c] ? data[r][c].index : -1);
    const solid = (c, r) => (c < 0 || c >= data[0].length ? true : idx(c, r) >= 0);
    for (let r = 0; r < data.length; r++) {
      for (let c = 0; c < data[r].length; c++) {
        const i = idx(c, r);
        if (i < 0) continue;
        const v = (c * 7 + r * 3) % 3;
        let f = i === GB.TILE.TOP ? v : i === GB.TILE.FILL ? (idx(c, r - 1) === GB.TILE.TOP ? 6 : 3 + v) : i === GB.TILE.BRICK ? 7 : 8;
        const list = [scene.add.image(c * T + 8, r * T + 8, key, f).setDepth(2)];
        if (i <= 1) {
          if (!solid(c - 1, r)) list.push(scene.add.image(c * T + 8, r * T + 8, key, 9).setDepth(2));
          if (!solid(c + 1, r)) list.push(scene.add.image(c * T + 8, r * T + 8, key, 10).setDepth(2));
        }
        imgs.set(c + ',' + r, list);
      }
    }
    L.setVisible(false);
    scene.tileImgs = imgs;
    GB.decorate(scene, theme, idx);
  };
  GB.unpaintTile = function (scene, c, r) {
    const l = scene.tileImgs && scene.tileImgs.get(c + ',' + r);
    if (l) { l.forEach((i) => i.destroy()); scene.tileImgs.delete(c + ',' + r); }
  };

  // ---------------- DECORAZIONI ----------------
  // 4 oggetti per tema, 24x24, appoggiati sul terreno dietro ai personaggi.
  function pine(P, x, base, h, snow) {
    P.rr(x - 1, base - 3, 2, 3, 0.4, '#5e3a17');
    for (let i = 0; i < 3; i++) {
      const y = base - 3 - i * h * 0.26, w = h * (0.5 - i * 0.12);
      P.poly([[x - w, y], [x, y - h * 0.42], [x + w, y]], i % 2 ? '#2a7a3c' : '#1f6630');
      if (snow) P.poly([[x - w * 0.5, y - h * 0.2], [x, y - h * 0.42], [x + w * 0.5, y - h * 0.2], [x, y - h * 0.3]], '#f4f8ff', { line: false });
    }
  }
  const DECOR = {
    prato: [
      (P) => pine(P, 12, 24, 20, true),
      (P) => { P.ell(12, 18, 6, 5.5, '#f4f8ff'); P.ell(12, 9.5, 4.2, 4, '#f4f8ff'); P.dot(10.6, 8.8, 0.5, O); P.dot(13.2, 8.8, 0.5, O);
        P.poly([[12, 10], [16, 10.6], [12, 11.2]], '#f28a1e', { lw: 0.3 }); P.rr(8, 4, 8, 1.2, 0.3, '#2a2a2a'); P.rr(9.5, 0.5, 5, 4, 0.5, '#2a2a2a');
        P.rr(8.5, 12.5, 7, 1.6, 0.6, '#d12a2a'); [15.5, 18.5].forEach((y) => P.dot(12, y, 0.5, O)); P.limb(7, 15, 3, 12, 0.6, '#5e3a17'); P.limb(17, 15, 21, 12, 0.6, '#5e3a17'); },
      (P) => { P.ell(12, 19, 9, 5, '#2f8a3a'); P.ell(7, 18, 5, 4, '#3a9e44'); P.ell(17, 18, 5, 4, '#3a9e44');
        P.ell(12, 14.8, 7, 1.8, '#f4f8ff', { line: false }); [[8, 18], [11, 20], [15, 17.5], [17, 20]].forEach(([x, y]) => { P.dot(x, y, 0.9, '#d12a2a'); P.dot(x - 0.3, y - 0.3, 0.3, '#ff9a9a'); }); },
      (P) => { P.limb(12, 23.5, 12, 8, 2, '#ffffff'); P.ctx.save(); P.ctx.beginPath(); P.ctx.rect(10.5, 4, 3, 20); P.ctx.clip();
        for (let y = 4; y < 24; y += 3) P.line(10, y + 2, 14, y, '#d12a2a', 1); P.ctx.restore();
        P.ctx.lineCap = 'round'; P.ctx.beginPath(); P.ctx.arc(9, 8, 3, 0, Math.PI, true); P.ctx.strokeStyle = O; P.ctx.lineWidth = 2.6; P.ctx.stroke(); P.ctx.strokeStyle = '#ffffff'; P.ctx.lineWidth = 1.8; P.ctx.stroke(); P.limb(12, 23.5, 12, 8, 1.8, '#ffffff', { line: false });
        for (let y = 9; y < 24; y += 3) P.line(11.2, y + 1.4, 12.8, y, '#d12a2a', 0.8); },
    ],
    cucina: [
      (P) => { P.rr(6, 8, 12, 16, 2, '#cfe6ee', { amt: 0.15 }); P.rr(5.5, 5, 13, 3.5, 1, '#c0392b'); P.dot(12, 4.5, 1.2, '#c0392b');
        [[9, 14], [14, 12], [11, 19], [15, 18]].forEach(([x, y]) => { P.ell(x, y, 2, 1.8, '#d9a35a'); P.dot(x - 0.6, y - 0.4, 0.35, '#5e3a17'); P.dot(x + 0.6, y + 0.3, 0.35, '#5e3a17'); }); P.shine(8, 11, 0.6, 3, 0.6); },
      (P) => { P.rr(5, 10, 14, 14, 4, '#e9dcc0'); P.ell(12, 10.5, 6.5, 2.2, '#d6c6a4'); P.line(7, 9.5, 17, 9.5, '#8a6a3a', 0.6);
        P.rr(8, 15, 8, 5, 1, '#c0392b'); P.line(12, 19.4, 12, 15.8, '#f6cf4a', 0.4); [16.4, 17.4, 18.4].forEach((y) => { P.ell(11.2, y, 0.8, 0.4, '#f6cf4a', { line: false, rot: -0.6 }); P.ell(12.8, y, 0.8, 0.4, '#f6cf4a', { line: false, rot: 0.6 }); }); },
      (P) => { P.rr(4, 14, 16, 10, 3, '#b87a3a'); P.line(4.5, 17, 19.5, 17, '#7a4a24', 0.5); P.line(4.5, 20, 19.5, 20, '#7a4a24', 0.5);
        [[7, 12.5], [11, 11.5], [15, 12.5], [9, 9], [13, 9]].forEach(([x, y]) => { P.dot(x, y, 2.4, '#f28a1e'); P.shine(x - 0.7, y - 0.8, 0.6, 0.4, 0.7); }); P.ell(13, 7, 1.4, 0.6, '#3a9e44', { rot: -0.6 }); },
      (P) => { P.rr(8, 16, 8, 8, 1.4, '#c0392b'); P.rr(7.4, 15, 9.2, 2, 0.6, '#a02a1e');
        [[12, 15, 12, 5], [12, 15, 8, 8], [12, 15, 16, 8]].forEach(([a, b, c, d]) => P.line(a, b, c, d, '#2a6a2a', 0.5));
        [[12, 5], [8, 8], [16, 8], [10, 11], [14, 11], [12, 9]].forEach(([x, y]) => P.ell(x, y, 2, 1.2, '#3aa64a', { rot: (x - 12) * 0.2 })); },
    ],
    salotto: [
      (P) => { P.rr(3, 13, 11, 11, 1, '#2b6cc4'); P.rr(8.6, 13, 1.6, 11, 0, '#f1c232', { line: false }); P.rr(12, 9, 9, 15, 1, '#c0392b'); P.rr(15.7, 9, 1.6, 15, 0, '#f1c232', { line: false });
        P.ell(14.8, 8, 2.2, 1.4, '#f1c232', { rot: -0.4 }); P.ell(18, 8, 2.2, 1.4, '#f1c232', { rot: 0.4 }); P.rr(6, 6, 6, 7, 1, '#2d8a4e'); P.rr(8.3, 6, 1.4, 7, 0, '#ffffff', { line: false }); },
      (P) => { P.poly([[7, 16], [17, 16], [15.5, 24], [8.5, 24]], '#b8862a'); P.rr(6.5, 15, 11, 2, 0.6, '#d4a73a');
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P.ell(12 + Math.cos(a) * 4, 10 + Math.sin(a) * 3, 3.2, 1.4, '#d12a2a', { rot: a }); }
        P.dot(12, 10, 1.2, '#f1c232'); [[6, 14], [18, 14]].forEach(([x, y]) => P.ell(x, y, 2.4, 1.1, '#2a7a3c', { rot: x < 12 ? 0.4 : -0.4 })); },
      (P) => { P.rr(8, 6, 8, 16, 1.5, '#2a2a2a'); P.rr(9.5, 8, 5, 12, 0.8, '#ffe9a8', { line: false }); P.poly([[7, 6], [12, 2], [17, 6]], '#2a2a2a'); P.rr(7, 21.5, 10, 2.5, 0.6, '#2a2a2a');
        P.rr(11, 13, 2, 6, 0.4, '#f2f0e6'); P.ell(12, 11.6, 0.8, 1.4, '#ffb21e', { line: false }); GB.hdGlow(P.ctx, 12, 12, 6, 'rgb(255,190,80)', 0.6); },
      (P) => { [[4, 20, 16, '#7d2440'], [5, 16, 14, '#2b3a73'], [3.5, 12, 15, '#2d6a3e']].forEach(([x, y, w, c]) => { P.rr(x, y, w, 4, 0.6, c); P.rr(x + w - 2.5, y + 0.6, 1.8, 2.8, 0.3, '#f2e6cf', { line: false }); }); P.rr(8, 6, 6, 6, 1, '#f2e6cf'); P.ell(11, 6, 3.4, 1, '#d6c6a4'); },
    ],
    cantina: [
      (P) => { P.ell(12, 15, 8, 9, '#8a5a2e'); [8, 14, 20].forEach((y) => P.rr(3.6, y - 0.8, 16.8, 1.6, 0.4, '#3a3530')); P.line(12, 6.5, 12, 23.5, 'rgba(40,20,8,0.5)', 0.4); P.line(8, 7.5, 8, 22.5, 'rgba(40,20,8,0.4)', 0.3); P.line(16, 7.5, 16, 22.5, 'rgba(40,20,8,0.4)', 0.3); P.shine(8, 11, 1, 3.5, 0.25); },
      (P) => { P.rr(2, 14, 20, 10, 0.6, '#9a6a3a'); P.line(2, 19, 22, 19, '#5e3a17', 0.5); P.line(12, 14, 12, 24, '#5e3a17', 0.5);
        [5, 9, 13, 17].forEach((x, i) => { P.rr(x, 5 + (i % 2), 3, 10, 1, i % 2 ? '#2d6a3e' : '#5a1a2e'); P.rr(x + 0.8, 3 + (i % 2), 1.4, 3, 0.4, '#7d2440'); P.shine(x + 0.8, 9, 0.35, 2, 0.5); }); },
      (P) => { P.ell(12, 16, 8.5, 8, '#3a7a4a', { amt: 0.35 }); P.rr(9.5, 3, 5, 6, 1, '#3a7a4a'); P.rr(9, 2, 6, 2, 0.6, '#c9a27a');
        P.ctx.save(); P.ctx.beginPath(); P.ctx.ellipse(12, 16, 8.5, 8, 0, 0, 7); P.ctx.clip(); P.ctx.strokeStyle = '#c9a27a'; P.ctx.lineWidth = 0.7;
        for (let x = -2; x < 26; x += 3) { P.ctx.beginPath(); P.ctx.moveTo(x, 8); P.ctx.lineTo(x + 8, 24); P.ctx.moveTo(x + 8, 8); P.ctx.lineTo(x, 24); P.ctx.stroke(); } P.ctx.restore(); P.shine(8.5, 12, 1.2, 2.5, 0.45); },
      (P) => { P.ell(12, 20, 9, 3.6, '#e8c25a'); P.rr(3, 15, 18, 5, 0, '#f2d27a', { line: false }); P.ell(12, 15, 9, 3.6, '#f6dc8a'); P.line(3, 15, 3, 20, O, 0.5); P.line(21, 15, 21, 20, O, 0.5); P.ell(12, 20, 9, 3.6, 'rgba(0,0,0,0)', { flat: true });
        P.poly([[12, 15], [20.5, 13.5], [20, 16.5]], '#f9e7b0', { lw: 0.3 }); [[7, 15], [15, 14.5]].forEach(([x, y]) => P.ell(x, y, 1, 0.5, '#d9b458', { line: false })); },
    ],
    sala: [
      (P) => { P.rr(10.5, 10, 3, 13, 0.6, '#d4a73a'); P.ell(12, 23, 5, 1.2, '#b8862a'); P.curve([[5, 10], [5, 13], [12, 14], [19, 13], [19, 10]], '#b8862a', 1.4);
        [5, 12, 19].forEach((x) => { P.rr(x - 0.9, 3, 1.8, 7, 0.4, '#f2f0e6'); P.ell(x, 1.8, 0.7, 1.3, '#ffb21e', { line: false }); GB.hdGlow(P.ctx, x, 2, 5, 'rgb(255,200,90)', 0.55); }); },
      (P) => { P.rr(4, 12, 16, 12, 1, '#f2f0e6'); P.rr(4, 12, 16, 3, 0.6, '#e8b04a'); P.rr(10.8, 12, 2.4, 12, 0, '#d12a2a', { line: false }); P.rr(4, 17, 16, 2.4, 0, '#d12a2a', { line: false }); P.ell(10, 10.8, 2.6, 1.5, '#d12a2a', { rot: -0.4 }); P.ell(14, 10.8, 2.6, 1.5, '#d12a2a', { rot: 0.4 }); },
      (P) => { P.poly([[6, 14], [18, 14], [16.5, 24], [7.5, 24]], '#c9cdd6', { amt: 0.4 }); P.rr(5.5, 13, 13, 2, 0.6, '#e6e9ee');
        P.rr(10, 3, 3.2, 12, 1, '#1f4a2a'); P.rr(10.3, 1, 2.6, 3, 0.5, '#e8b04a'); P.rr(10, 8, 3.2, 3, 0.4, '#f2e6cf', { line: false });
        [[8, 13.5], [15, 13.5], [12, 14]].forEach(([x, y]) => P.ell(x, y, 1.4, 0.8, '#dff3ff', { line: false })); P.shine(8, 18, 0.6, 3, 0.6); },
      (P) => { P.rr(8, 19, 8, 5, 1, '#7d2440'); P.ell(12, 19, 5.5, 1.5, '#8e2a4a'); P.rr(11.2, 14, 1.6, 5, 0.3, '#5e3a17'); pine(P, 12, 15.5, 14, false);
        [[9, 10], [14, 8], [12, 5], [10, 7]].forEach(([x, y], i) => P.dot(x, y, 0.8, ['#f1c232', '#d12a2a', '#4ac0ff', '#ffffff'][i])); P.poly([[12, 0.4], [12.8, 2], [11.2, 2]], '#f1c232', { lw: 0.3 }); },
    ],
  };

  function decorFor(scene, theme) {
    hdTex(scene, 'decor_' + theme, 24, 24, 4, (P, ctx, f) => DECOR[theme][f](P));
  }

  GB.decorate = function (scene, theme, idx) {
    if (!scene.textures.exists('decor_' + theme)) decorFor(scene, theme);
    const lv = scene.levelData, T = 16, r = rng(theme.length * 101 + (lv ? lv.cols : 0));
    const busy = new Set();
    if (lv) {
      [lv.start && lv.start.x].concat((lv.helpers || []).map((h) => h.x), (lv.signs || []).map((s) => s.x)).forEach((x) => { if (x !== undefined) for (let d = -2; d <= 2; d++) busy.add(x + d); });
      if (lv.def && lv.def.goal) for (let d = -3; d <= 3; d++) busy.add(lv.def.goal + d);
    }
    const cols = scene.layer.layer.data[0].length;
    for (let c = 2; c < cols - 2; c += 5 + Math.floor(r() * 7)) {
      if (busy.has(c)) continue;
      let top = -1;
      for (let row = 0; row < 15; row++) if (idx(c, row) >= 0) { top = row; break; }
      if (top < 3 || idx(c, top) !== GB.TILE.TOP || idx(c - 1, top) !== GB.TILE.TOP || idx(c + 1, top) !== GB.TILE.TOP) continue;
      const f = Math.floor(r() * 4);
      scene.add.image(c * T + 8, top * T + 1, 'decor_' + theme, f).setOrigin(0.5, 1).setDepth(1).setFlipX(r() > 0.5);
    }
  };

  // ---------------- BLOCCHI E OGGETTI ----------------
  GB.generateWorldHD = function (scene) {
    Object.keys(GROUND).forEach((t) => tilesFor(scene, t));

    hdTex(scene, 'brick', 16, 16, 1, (P, ctx) => { drawBrick(ctx, ['#d8683a', '#8a3a1c']); ctx.lineWidth = 0.5; ctx.strokeStyle = O; ctx.strokeRect(0.25, 0.25, 15.5, 15.5); });
    hdTex(scene, 'gift', 16, 16, 2, (P, ctx, f) => {
      P.rr(0.5, 0.5, 15, 15, 1.6, '#e0303a', { amt: 0.3 });
      P.rr(6.8, 0.5, 2.4, 15, 0, '#f6cf4a', { line: false }); P.rr(0.5, 6.8, 15, 2.4, 0, '#f6cf4a', { line: false });
      P.line(6.8, 0.5, 6.8, 15.5, '#b8862a', 0.25); P.line(9.2, 0.5, 9.2, 15.5, '#b8862a', 0.25);
      P.ell(5.5, 3, 2.4, 1.5, '#ffd84a', { rot: 0.4, lw: 0.35 }); P.ell(10.5, 3, 2.4, 1.5, '#ffd84a', { rot: -0.4, lw: 0.35 }); P.dot(8, 3.6, 1, '#f1c232');
      P.shine(3.5, 11.5, 1.6, 0.6, 0.35, -0.5);
      if (f) { [[3, 12], [12.5, 4.5], [12, 12.5]].forEach(([x, y]) => { P.poly([[x, y - 1.6], [x + 0.4, y - 0.4], [x + 1.6, y], [x + 0.4, y + 0.4], [x, y + 1.6], [x - 0.4, y + 0.4], [x - 1.6, y], [x - 0.4, y - 0.4]], '#ffffff', { line: false }); }); }
    });
    hdTex(scene, 'special', 16, 16, 2, (P, ctx, f) => {
      P.rr(0.5, 0.5, 15, 15, 1.6, '#5a2588', { amt: 0.3 });
      ctx.lineWidth = 1; ctx.strokeStyle = f ? '#ffd84a' : '#f28a1e'; rrPath(ctx, 1.4, 1.4, 13.2, 13.2, 1.2); ctx.stroke();
      if (f) GB.hdGlow(ctx, 8, 8, 9, 'rgb(255,200,80)', 0.35);
      P.dot(8, 8, 4.4, '#f28a1e'); P.ctx.lineWidth = 0.5; P.ctx.strokeStyle = O; P.ctx.beginPath(); P.ctx.arc(8, 8, 4.4, 0, 7); P.ctx.stroke();
      P.line(3.8, 8, 12.2, 8, '#6a2a00', 0.4); P.line(8, 3.8, 8, 12.2, '#6a2a00', 0.4);
      ctx.strokeStyle = '#6a2a00'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.arc(4.4, 8, 3, -1.1, 1.1); ctx.stroke(); ctx.beginPath(); ctx.arc(11.6, 8, 3, Math.PI - 1.1, Math.PI + 1.1); ctx.stroke();
      P.shine(6.5, 6, 1.4, 0.8, 0.5, -0.5);
    });
    hdTex(scene, 'used', 16, 16, 1, (P, ctx) => { drawBlock(ctx, ['#7a7480', '#4a4450']); });
    hdTex(scene, 'infinite', 16, 16, 2, (P, ctx, f) => {
      P.rr(0.5, 0.5, 15, 15, 1.6, '#6a1a9a', { amt: 0.3 });
      if (f) GB.hdGlow(ctx, 8, 8, 10, 'rgb(255,220,120)', 0.5);
      ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.beginPath(); ctx.ellipse(5, 8, 2.8, 2.6, 0, 0, 7); ctx.moveTo(13.8, 8); ctx.ellipse(11, 8, 2.8, 2.6, 0, 0, 7); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.strokeStyle = f ? '#ffffff' : '#f6a43a'; ctx.stroke();
    });
    hdTex(scene, 'secret', 16, 16, 1, (P) => { P.rr(0.5, 0.5, 15, 15, 1.6, '#e8b04a', { amt: 0.35 }); P.shine(5, 4, 3, 1, 0.5); });
    hdTex(scene, 'spike', 16, 16, 1, (P) => {
      P.rr(0, 14.6, 16, 1.4, 0.4, '#b3202a', { line: false });
      [3.5, 12.5].forEach((x) => {
        P.limb(x, 15, x, 8.5, 1.4, '#dfe3ea');
        P.rr(x - 2.6, 6.2, 5.2, 2.6, 1.2, '#dfe3ea', { lw: 0.35 });
        [-2, 0, 2].forEach((dx) => { P.poly([[x + dx - 0.55, 6.6], [x + dx, 0.6], [x + dx + 0.55, 6.6]], '#eef1f5', { lw: 0.3 }); });
        P.line(x - 0.3, 9, x - 0.3, 14, 'rgba(255,255,255,0.8)', 0.3);
      });
    });
    hdTex(scene, 'sign', 16, 16, 1, (P) => {
      P.rr(7, 8, 2, 8, 0.5, '#6b4220');
      P.rr(0.6, 1, 14.8, 8, 1.2, '#b07a3e', { amt: 0.25 });
      P.line(1, 3.7, 15, 3.7, 'rgba(80,40,10,0.5)', 0.25); P.line(1, 6.4, 15, 6.4, 'rgba(80,40,10,0.5)', 0.25);
      P.line(3, 3, 10, 3, '#3a2210', 0.6); P.line(3, 5.2, 8.5, 5.2, '#3a2210', 0.6);
      P.poly([[11.5, 4], [13.6, 5], [11.5, 6]], '#f1c232', { lw: 0.3 });
      P.dot(2, 2, 0.35, '#3a2210'); P.dot(14, 2, 0.35, '#3a2210');
      P.ell(8, 1.2, 7.2, 0.9, '#f4f8ff', { line: false });
    });
    hdTex(scene, 'checkpoint', 16, 32, 2, (P, ctx, f) => {
      if (f) GB.hdGlow(ctx, 8, 16, 13, 'rgb(255,220,120)', 0.35);
      P.rr(6.5, 25, 3, 7, 0.6, '#5e3a17');
      for (let i = 0; i < 3; i++) { const y = 12 + i * 6.5, w = 4 + i * 2; P.poly([[8 - w, y], [8, y - 9], [8 + w, y]], f ? '#2f9a54' : '#1f6630'); }
      P.ell(8, 26.5, 3, 0.8, 'rgba(0,0,0,0.3)', { line: false });
      const star = (x, y, r, c) => { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); } P.poly(pts, c, { lw: 0.3 }); };
      star(8, 3, 2.6, f ? '#ffe24a' : '#8a8a8a');
      if (f) [[5, 10], [10.5, 14], [4, 18], [11.5, 22], [7.5, 20], [8, 9]].forEach(([x, y], i) => { const c = ['#ff4a4a', '#4ac0ff', '#ffe24a'][i % 3]; P.dot(x, y, 0.9, c); GB.hdGlow(ctx, x, y, 2.4, 'rgb(255,230,150)', 0.5); });
    });
    hdTex(scene, 'pole', 4, 112, 1, (P, ctx) => {
      ctx.fillStyle = lin(ctx, 0.8, 0, 3.2, 0, [[0, '#ffffff'], [1, '#bfbab0']]); ctx.fillRect(1, 2, 2, 110);
      ctx.save(); ctx.beginPath(); ctx.rect(1, 2, 2, 110); ctx.clip(); for (let y = 0; y < 112; y += 6) { ctx.fillStyle = '#d12a2a'; ctx.beginPath(); ctx.moveTo(1, y); ctx.lineTo(3, y - 2); ctx.lineTo(3, y + 1); ctx.lineTo(1, y + 3); ctx.fill(); } ctx.restore();
      P.dot(2, 2, 1.8, '#f1c232');
    });
    hdTex(scene, 'flag', 14, 16, 1, (P) => {
      P.rr(0.5, 0.5, 9, 3.5, 1.2, '#f4f2ea');
      P.shape((c) => { c.moveTo(1.5, 4); c.lineTo(8.5, 4); c.lineTo(8.5, 9.5); c.quadraticCurveTo(13.5, 10, 13.2, 13); c.quadraticCurveTo(12.5, 15.5, 7.5, 15.2); c.quadraticCurveTo(3, 15, 2.8, 11); c.closePath(); }, '#d12a2a', [1, 4, 12, 11]);
      P.dot(5, 7, 0.8, '#f1c232'); P.dot(7, 11, 0.8, '#ffffff'); P.dot(10.5, 13, 0.8, '#2d8a4e');
    });
    Object.keys(GROUND).forEach((n) => hdTex(scene, 'oneway_' + n, 16, 8, 1, (P, ctx) => {
      const c = { prato: '#a8642b', cucina: '#c9d0d6', salotto: '#8a5229', cantina: '#6b4a2b', sala: '#f2f0e6' }[n];
      P.rr(0, 0.3, 16, 4.6, 0.8, c, { amt: 0.3 });
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.2; ctx.beginPath(); ctx.moveTo(0, 2.6); ctx.bezierCurveTo(5, 2, 10, 3.2, 16, 2.5); ctx.stroke();
      if (n === 'prato') P.ell(8, 0.6, 8, 0.9, '#f4f8ff', { line: false });
      if (n === 'salotto' || n === 'sala') { P.rr(0, 3.2, 16, 1.6, 0, '#d12a2a', { line: false }); for (let x = 1; x < 16; x += 3) P.dot(x, 5.4, 0.6, '#f1c232'); }
      rect(ctx, 0, 4.9, 16, 1.2, 'rgba(0,0,0,0.22)');
    }));
    hdTex(scene, 'mover', 48, 22, 1, (P, ctx) => {
      [[3, 9], [45, 9]].forEach(([x, y]) => P.rr(x - 3, y - 3, 6, 5, 1.5, '#3a3a40'));
      P.shape((c) => { c.moveTo(4, 4); c.lineTo(44, 4); c.lineTo(43.5, 15); c.quadraticCurveTo(43, 21, 24, 21); c.quadraticCurveTo(5, 21, 4.5, 15); c.closePath(); }, '#c62f2f', [4, 4, 40, 17], { amt: 0.32 });
      P.shine(9, 11, 1, 4, 0.55); P.shine(12, 9.5, 0.5, 2, 0.4);
      P.ell(24, 4, 21, 3.8, '#e6e9ee');
      P.ell(24, 4.3, 18.5, 2.6, '#7a1a10', { line: false });
      [[14, 4], [22, 5], [30, 4], [36, 4.6], [18, 3.6]].forEach(([x, y]) => { P.ell(x, y, 1.6, 0.7, '#c8442a', { line: false }); P.dot(x - 0.3, y - 0.2, 0.3, '#ff9a7a'); });
    });
    hdTex(scene, 'cage', 28, 36, 1, (P) => {
      for (let x = 1.5; x < 28; x += 5) { P.limb(x, 2, x, 34, 1.1, '#9aa0ae'); }
      P.rr(0, 0, 28, 3, 1, '#b8bcc8'); P.rr(0, 33, 28, 3, 1, '#b8bcc8');
      P.rr(10, 15, 8, 6, 1, '#d4a73a'); P.dot(14, 17.5, 1, O); P.rr(13.5, 17.5, 1, 2, 0, O, { line: false });
    });
    hdTex(scene, 'puff', 8, 8, 1, (P, ctx) => { const g = ctx.createRadialGradient(4, 4, 0, 4, 4, 4); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 8, 8); });
    hdTex(scene, 'mote', 6, 6, 1, (P, ctx) => { GB.hdGlow(ctx, 3, 3, 3, 'rgb(255,230,170)', 1); });
  };
})();
