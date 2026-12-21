// ============================================================
// SFONDI A STRATI — tre livelli di profondità per ogni ambiente,
// disegnati in alta definizione e fatti scorrere a velocità diverse.
// Ogni strato è largo W unità e si ripete senza giunture.
// ============================================================
window.GB = window.GB || {};

(function () {
  const W = 512, H = 240, S = 3;                 // unità logiche, risoluzione
  const FACT = [0.04, 0.16, 0.38];               // velocità di scorrimento degli strati
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const lin = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const glow = (ctx, x, y, r, col, a) => GB.hdGlow(ctx, x, y, r, col, a);
  // disegna tre volte (x-W, x, x+W) così lo strato si ripete senza tagli
  const wrap = (fn) => [-W, 0, W].forEach((o) => fn(o));
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const fillRR = (ctx, x, y, w, h, r, c) => { rr(ctx, x, y, w, h, r); ctx.fillStyle = c; ctx.fill(); };

  function pine(ctx, x, base, h, col, snow) {
    ctx.fillStyle = '#3a2614'; ctx.fillRect(x - h * 0.04, base - h * 0.12, h * 0.08, h * 0.12);
    for (let i = 0; i < 4; i++) {
      const y = base - h * 0.1 - i * h * 0.21, w = h * (0.36 - i * 0.07);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w * 0.3, y - h * 0.12, x, y - h * 0.3); ctx.quadraticCurveTo(x + w * 0.3, y - h * 0.12, x + w, y); ctx.closePath(); ctx.fill();
      if (snow) { ctx.fillStyle = snow; ctx.beginPath(); ctx.moveTo(x - w * 0.55, y - h * 0.1); ctx.quadraticCurveTo(x, y - h * 0.05, x + w * 0.55, y - h * 0.12); ctx.lineTo(x, y - h * 0.3); ctx.closePath(); ctx.fill(); }
    }
  }
  function cloud(ctx, x, y, s, a) {
    [[0, 6, 11], [13, 0, 15], [30, 5, 12], [20, 9, 12], [6, 10, 9]].forEach(([dx, dy, r]) => {
      const g = ctx.createRadialGradient(x + dx * s, y + dy * s - r * s * 0.4, 1, x + dx * s, y + dy * s, r * s);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.75, 'rgba(240,246,255,' + a + ')'); g.addColorStop(1, 'rgba(200,220,245,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
    });
  }
  function windowNight(ctx, x, y, w, h, r) {
    fillRR(ctx, x - 3, y - 3, w + 6, h + 6, 2, '#f2e6cf');
    ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, '#0e1a40'], [1, '#2b3a73']]); ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < w * h / 60; i++) { ctx.beginPath(); ctx.arc(x + r() * w, y + r() * h, 0.4 + r() * 0.6, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#e9eef7'; ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + w * 0.3, y + h - 8, x + w * 0.6, y + h - 4); ctx.quadraticCurveTo(x + w * 0.85, y + h - 9, x + w, y + h - 3); ctx.lineTo(x + w, y + h); ctx.fill();
    ctx.fillStyle = '#f2e6cf'; ctx.fillRect(x + w / 2 - 1, y, 2, h); ctx.fillRect(x, y + h / 2 - 1, w, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 2, y + h * 0.6); ctx.lineTo(x, y + h * 0.6); ctx.fill();
  }
  function lightsString(ctx, x0, x1, y, sag, r) {
    ctx.strokeStyle = '#1a2a1a'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); ctx.stroke();
    for (let t = 0.05; t < 1; t += 0.08) {
      const x = x0 + (x1 - x0) * t, yy = y + sag * 2 * 2 * t * (1 - t) * 1;
      const c = ['rgb(255,80,80)', 'rgb(255,220,80)', 'rgb(90,200,255)', 'rgb(120,255,120)'][Math.floor(r() * 4)];
      glow(ctx, x, yy + 1.5, 5, c, 0.55); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, yy + 1.5, 1, 1.5, 0, 0, 7); ctx.fill();
    }
  }
  function chandelier(ctx, x, y, r) {
    glow(ctx, x, y + 14, 40, 'rgb(255,210,130)', 0.35);
    ctx.strokeStyle = '#b8862a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y); ctx.stroke();
    ctx.fillStyle = '#d4a73a'; ctx.beginPath(); ctx.ellipse(x, y + 8, 18, 4, 0, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + 3, 4, 6, 0, 0, 7); ctx.fill();
    [-16, -8, 0, 8, 16].forEach((dx) => { ctx.fillStyle = '#f7f1df'; ctx.fillRect(x + dx - 1, y + 2, 2, 6); glow(ctx, x + dx, y + 1, 5, 'rgb(255,220,120)', 0.8); });
    for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(230,240,255,0.8)'; ctx.beginPath(); ctx.ellipse(x - 16 + i * 4, y + 12 + (i % 2) * 2, 0.8, 1.6, 0, 0, 7); ctx.fill(); }
  }

  // ---- per ogni ambiente: [cielo/parete, lontano, vicino] ----
  const LAYERS = {
    prato: [
      (ctx, r) => {
        ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#2f7fe0'], [0.55, '#8cc7ff'], [1, '#e2f3ff']]); ctx.fillRect(0, 0, W, H);
        glow(ctx, 400, 50, 90, 'rgb(255,245,200)', 0.55); glow(ctx, 400, 50, 22, 'rgb(255,255,235)', 0.9);
        [[30, 40, 1.1], [180, 22, 0.8], [300, 60, 1.25], [440, 30, 0.7]].forEach(([x, y, s]) => wrap((o) => cloud(ctx, x + o, y, s, 0.95)));
      },
      (ctx, r) => {
        const ridge = (base, amp, col, snow, seed) => {
          const rr2 = rng(seed); const pts = []; for (let x = 0; x <= W; x += 32) pts.push([x, base - amp * (0.35 + rr2() * 0.65)]); pts[pts.length - 1][1] = pts[0][1];
          wrap((o) => {
            ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(o, H);
            pts.forEach(([x, y], i) => { if (!i) ctx.lineTo(x + o, y); else { const [px, py] = pts[i - 1]; ctx.quadraticCurveTo(px + o + 16, Math.min(py, y) - amp * 0.25, x + o, y); } });
            ctx.lineTo(W + o, H); ctx.fill();
            if (snow) { ctx.save(); ctx.clip(); ctx.fillStyle = snow; ctx.fillRect(o, 0, W, base - amp * 0.55); ctx.restore(); }
          });
        };
        ridge(170, 95, '#93b4d8', 'rgba(250,252,255,0.9)', 7);
        ridge(185, 60, '#7ea4cc', 'rgba(240,246,255,0.8)', 11);
        ctx.fillStyle = lin(ctx, 0, 110, 0, 200, [[0, 'rgba(225,240,255,0)'], [1, 'rgba(235,245,255,0.85)']]); ctx.fillRect(0, 110, W, 130);
      },
      (ctx, r) => {
        const hill = (cx, w, h, col) => wrap((o) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx + o, 205, w, h, 0, Math.PI, 0); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(cx + o, 205 - h * 0.78, w * 0.55, h * 0.26, 0, Math.PI, 0); ctx.fill();
        });
        hill(80, 120, 52, '#5aa858'); hill(330, 150, 40, '#4c9a4e');
        ctx.fillStyle = lin(ctx, 0, 196, 0, H, [[0, '#f4f8ff'], [1, '#dbe6f5']]); ctx.fillRect(0, 196, W, 44);
        [[40, 200, 34], [62, 200, 26], [250, 202, 30], [470, 200, 38], [490, 201, 24]].forEach(([x, b, h]) => wrap((o) => pine(ctx, x + o, b, h, '#24683a', 'rgba(250,252,255,0.95)')));
        // case con le finestre accese e le luci
        [[130, 152], [360, 158]].forEach(([x, y]) => wrap((o) => {
          const X = x + o;
          ctx.fillStyle = lin(ctx, X, 0, X + 60, 0, [[0, '#f0e2c4'], [1, '#cdb894']]); ctx.fillRect(X, y, 60, 48);
          ctx.fillStyle = '#9a3226'; ctx.beginPath(); ctx.moveTo(X - 9, y + 2); ctx.lineTo(X + 30, y - 26); ctx.lineTo(X + 69, y + 2); ctx.fill();
          ctx.fillStyle = '#f7fbff'; ctx.beginPath(); ctx.moveTo(X - 10, y + 2); ctx.lineTo(X + 30, y - 27); ctx.lineTo(X + 70, y + 2); ctx.lineTo(X + 66, y + 5); ctx.lineTo(X + 30, y - 21); ctx.lineTo(X - 6, y + 5); ctx.fill();
          ctx.fillStyle = '#7a3a2a'; ctx.fillRect(X + 44, y - 22, 7, 14); ctx.fillStyle = '#f7fbff'; ctx.fillRect(X + 43, y - 24, 9, 3);
          [[8, 14], [40, 14]].forEach(([dx, dy]) => { glow(ctx, X + dx + 6, y + dy + 6, 14, 'rgb(255,200,100)', 0.5); ctx.fillStyle = '#ffd36e'; ctx.fillRect(X + dx, y + dy, 12, 12); ctx.fillStyle = '#7a4a24'; ctx.fillRect(X + dx + 5.5, y + dy, 1, 12); ctx.fillRect(X + dx, y + dy + 5.5, 12, 1); });
          ctx.fillStyle = '#6b3a1c'; fillRR(ctx, X + 25, y + 28, 11, 20, 4, '#6b3a1c'); ctx.fillStyle = '#2d8a4e'; ctx.beginPath(); ctx.arc(X + 30.5, y + 34, 3, 0, 7); ctx.lineWidth = 1.2; ctx.strokeStyle = '#2d8a4e'; ctx.stroke();
          lightsString(ctx, X - 4, X + 64, y + 3, 3, r);
        }));
      },
    ],
    cucina: [
      (ctx, r) => {
        ctx.fillStyle = '#dfeef0'; ctx.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 10) for (let x = (y / 10) % 2 ? -10 : 0; x < W; x += 20) {
          rr(ctx, x + 0.6, y + 0.6, 18.8, 8.8, 1.5); ctx.fillStyle = lin(ctx, 0, y, 0, y + 9, [[0, '#f4fbfc'], [1, '#c9e2e6']]); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(x + 2, y + 1.6, 7, 0.8);
        }
        ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, 'rgba(60,70,80,0.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(60,70,80,0.2)']]); ctx.fillRect(0, 0, W, H);
      },
      (ctx, r) => {
        wrap((o) => {
          windowNight(ctx, 200 + o, 70, 80, 60, r);
          ctx.fillStyle = '#8a5a2b'; ctx.fillRect(194 + o, 133, 92, 5);
          [[10, 'a'], [100, 'b'], [330, 'a'], [420, 'b']].forEach(([x]) => {
            const X = x + o; ctx.fillStyle = lin(ctx, X, 0, X + 80, 0, [[0, '#f2e4c6'], [1, '#d9c39c']]); ctx.fillRect(X, 14, 80, 50);
            ctx.strokeStyle = '#b89c6c'; ctx.lineWidth = 1; ctx.strokeRect(X + 4, 18, 34, 42); ctx.strokeRect(X + 42, 18, 34, 42);
            ctx.fillStyle = '#7a6a4a'; ctx.fillRect(X + 34, 38, 2, 6); ctx.fillRect(X + 44, 38, 2, 6);
            ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(X, 64, 80, 4);
          });
          // mensola con barattoli
          ctx.fillStyle = '#8a5a2b'; ctx.fillRect(300 + o, 100, 90, 4);
          [[305, '#d9a35a'], [322, '#c0392b'], [340, '#f2f0e6'], [358, '#2d6a3e'], [374, '#e8b04a']].forEach(([x, c]) => { fillRR(ctx, x + o, 84, 12, 16, 2, c); ctx.fillStyle = '#5e5e66'; ctx.fillRect(x + o + 1, 82, 10, 3); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x + o + 2, 86, 2, 10); });
          // pentole appese
          [[60, 22], [90, 28], [120, 18]].forEach(([x, rad]) => { ctx.strokeStyle = '#555'; ctx.beginPath(); ctx.moveTo(x + o, 64); ctx.lineTo(x + o, 82); ctx.stroke(); ctx.fillStyle = lin(ctx, x + o - rad / 2, 0, x + o + rad / 2, 0, [[0, '#c9ced6'], [0.4, '#ffffff'], [1, '#8a9099']]); ctx.beginPath(); ctx.arc(x + o, 82 + rad / 2, rad / 2, 0, 7); ctx.fill(); });
        });
      },
      (ctx, r) => {
        wrap((o) => {
          [[30, 1], [280, 0]].forEach(([x, stove]) => {
            const X = x + o;
            ctx.fillStyle = lin(ctx, 0, 160, 0, 205, [[0, '#f4f1ea'], [1, '#cfc8b8']]); ctx.fillRect(X, 160, 170, 45);
            ctx.fillStyle = '#e8e8e8'; ctx.fillRect(X - 4, 154, 178, 7); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(X - 4, 160, 178, 2);
            [0, 1, 2, 3].forEach((i) => { ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 1; ctx.strokeRect(X + 4 + i * 42, 166, 38, 36); ctx.fillStyle = '#8a8070'; ctx.fillRect(X + 18 + i * 42, 170, 10, 2); });
            if (stove) {
              ctx.fillStyle = '#2a2a2e'; ctx.fillRect(X + 40, 150, 80, 5);
              [[58, '#c62f2f', 18], [100, '#8a9099', 22]].forEach(([dx, c, w]) => {
                fillRR(ctx, X + dx - w / 2, 128, w, 22, 3, c); ctx.fillStyle = '#e6e9ee'; ctx.beginPath(); ctx.ellipse(X + dx, 128, w / 2 + 1, 3, 0, 0, 7); ctx.fill();
                for (let s = 0; s < 3; s++) { ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + dx - 5 + s * 5, 124); ctx.bezierCurveTo(X + dx - 9 + s * 5, 114, X + dx - 1 + s * 5, 108, X + dx - 5 + s * 5, 96); ctx.stroke(); }
              });
            } else {
              ctx.fillStyle = '#b87a3a'; fillRR(ctx, X + 20, 140, 50, 14, 6, '#b87a3a');
              [[30, 138], [42, 136], [55, 138]].forEach(([dx, dy]) => { ctx.fillStyle = '#f28a1e'; ctx.beginPath(); ctx.arc(X + dx, dy, 6, 0, 7); ctx.fill(); });
              fillRR(ctx, X + 100, 132, 28, 22, 3, '#c9b48a'); ctx.fillStyle = '#e8d6a8'; ctx.beginPath(); ctx.ellipse(X + 114, 132, 14, 3, 0, 0, 7); ctx.fill();
            }
          });
        });
      },
    ],
    salotto: [
      (ctx, r) => {
        for (let x = 0; x < W; x += 16) { ctx.fillStyle = x % 32 ? '#a94a4c' : '#b85656'; ctx.fillRect(x, 0, 16, H); }
        ctx.fillStyle = 'rgba(255,215,150,0.18)'; for (let y = 8; y < H; y += 24) for (let x = 8; x < W; x += 32) { ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 4, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 4, y); ctx.fill(); }
        ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, 'rgba(40,10,10,0.45)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(40,10,10,0.35)']]); ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#5a2f16'; ctx.fillRect(0, 186, W, 54); ctx.fillStyle = '#f2e6cf'; ctx.fillRect(0, 182, W, 5);
      },
      (ctx, r) => {
        wrap((o) => {
          [[40], [300]].forEach(([x]) => {
            windowNight(ctx, x + o, 40, 64, 84, r);
            ctx.fillStyle = '#7d1f2a'; [[-14, 1], [64, -1]].forEach(([dx, s]) => { ctx.beginPath(); ctx.moveTo(x + o + dx, 30); ctx.lineTo(x + o + dx + 14, 30); ctx.quadraticCurveTo(x + o + dx + 14 - s * 6, 90, x + o + dx + 14, 134); ctx.lineTo(x + o + dx, 134); ctx.fill(); });
            ctx.fillStyle = '#d4a73a'; ctx.fillRect(x + o - 18, 28, 100, 4);
          });
          // camino acceso
          const X = 160 + o;
          ctx.fillStyle = lin(ctx, X, 0, X + 100, 0, [[0, '#e6dccb'], [1, '#bdb09a']]); ctx.fillRect(X, 110, 100, 76);
          ctx.fillStyle = '#d8ccb6'; ctx.fillRect(X - 8, 104, 116, 8);
          ctx.fillStyle = '#1a0e0a'; rr(ctx, X + 22, 134, 56, 52, 18); ctx.fill();
          glow(ctx, X + 50, 172, 46, 'rgb(255,140,40)', 0.55);
          [[44, 20, '#ff7a1a'], [56, 16, '#ffb21e'], [50, 26, '#ff5a1a']].forEach(([dx, h, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X + dx - 7, 182); ctx.quadraticCurveTo(X + dx - 6, 182 - h * 0.6, X + dx, 182 - h); ctx.quadraticCurveTo(X + dx + 6, 182 - h * 0.6, X + dx + 7, 182); ctx.fill(); });
          ctx.fillStyle = '#5e3a17'; ctx.fillRect(X + 32, 180, 36, 5);
          [[8, '#d12a2a'], [30, '#2d8a4e'], [64, '#d12a2a'], [86, '#2d8a4e']].forEach(([dx, c]) => { fillRR(ctx, X + dx, 112, 9, 14, 3, c); ctx.fillStyle = '#f2f0e6'; ctx.fillRect(X + dx, 112, 9, 3); });
          lightsString(ctx, X - 8, X + 108, 104, 4, r);
          // quadri
          [[120, 54, '#2d6a3e'], [420, 60, '#2b3a73']].forEach(([x, y, c]) => { fillRR(ctx, x + o - 3, y - 3, 34, 30, 1, '#d4a73a'); ctx.fillStyle = c; ctx.fillRect(x + o, y, 28, 24); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(x + o + 18, y + 9, 4, 0, 7); ctx.fill(); });
        });
      },
      (ctx, r) => {
        wrap((o) => {
          // albero di Natale illuminato
          const tx = 420 + o;
          glow(ctx, tx, 140, 70, 'rgb(255,220,140)', 0.3);
          ctx.fillStyle = '#5e3a17'; ctx.fillRect(tx - 5, 176, 10, 14);
          for (let i = 0; i < 5; i++) { const y = 80 + i * 22, w = 14 + i * 9; ctx.fillStyle = i % 2 ? '#256a3a' : '#1e5631'; ctx.beginPath(); ctx.moveTo(tx - w, y + 22); ctx.quadraticCurveTo(tx - w * 0.3, y + 6, tx, y - 10); ctx.quadraticCurveTo(tx + w * 0.3, y + 6, tx + w, y + 22); ctx.closePath(); ctx.fill(); }
          for (let i = 0; i < 26; i++) { const y = 80 + r() * 105, half = 6 + (y - 72) * 0.42, x = tx + (r() * 2 - 1) * half * 0.85; const c = ['rgb(255,80,80)', 'rgb(255,220,80)', 'rgb(90,200,255)'][i % 3]; glow(ctx, x, y, 5, c, 0.6); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
          glow(ctx, tx, 70, 14, 'rgb(255,230,120)', 0.9); ctx.fillStyle = '#ffe24a'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 3 : 7; ctx.lineTo(tx + Math.cos(a) * q, 70 + Math.sin(a) * q); } ctx.fill();
          [[-30, '#c0392b', 18], [-8, '#2b6cc4', 14], [14, '#f1c232', 16]].forEach(([dx, c, s]) => { fillRR(ctx, tx + dx, 188 - s, s, s, 2, c); ctx.fillStyle = '#ffffff'; ctx.fillRect(tx + dx + s / 2 - 1, 188 - s, 2, s); });
          // divano
          const sx = 120 + o;
          fillRR(ctx, sx, 150, 130, 40, 10, '#2d5a3a'); fillRR(ctx, sx + 6, 132, 118, 30, 10, '#36704a'); fillRR(ctx, sx - 8, 146, 22, 44, 8, '#25503a'); fillRR(ctx, sx + 116, 146, 22, 44, 8, '#25503a');
          fillRR(ctx, sx + 20, 140, 24, 18, 5, '#d12a2a'); fillRR(ctx, sx + 86, 140, 24, 18, 5, '#f1c232');
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(sx - 8, 188, 146, 3);
        });
      },
    ],
    cantina: [
      (ctx, r) => {
        ctx.fillStyle = '#2a241f'; ctx.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? -10 : 0; x < W; x += 20) {
          const c = ['#5e544a', '#544a40', '#665a4e'][Math.floor(r() * 3)];
          rr(ctx, x + 0.8, y + 0.8, 18.4, 10.4, 3); ctx.fillStyle = lin(ctx, 0, y, 0, y + 11, [[0, GB.mixColor(c, 0.15)], [1, GB.mixColor(c, -0.2)]]); ctx.fill();
        }
        const v = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, W * 0.7); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
      },
      (ctx, r) => {
        wrap((o) => {
          [[20], [276]].forEach(([x]) => {
            const X = x + o;
            ctx.fillStyle = '#1e1a16'; ctx.beginPath(); ctx.moveTo(X, 200); ctx.lineTo(X, 90); ctx.arc(X + 110, 90, 110, Math.PI, 0); ctx.lineTo(X + 220, 200); ctx.fill();
            ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(X + 110, 90, 106, Math.PI, 0); ctx.stroke();
            ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1; for (let a = 0; a <= 12; a++) { const t = Math.PI + a * Math.PI / 12; ctx.beginPath(); ctx.moveTo(X + 110 + Math.cos(t) * 101, 90 + Math.sin(t) * 101); ctx.lineTo(X + 110 + Math.cos(t) * 111, 90 + Math.sin(t) * 111); ctx.stroke(); }
            // scaffale di bottiglie
            for (let row = 0; row < 5; row++) for (let i = 0; i < 9; i++) {
              const bx = X + 34 + i * 17, by = 92 + row * 20; ctx.fillStyle = '#3a2414'; ctx.fillRect(bx - 8, by + 7, 17, 2);
              ctx.fillStyle = r() > 0.5 ? '#2d4a2a' : '#4a1626'; ctx.beginPath(); ctx.ellipse(bx, by, 5, 5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c9a27a'; ctx.beginPath(); ctx.arc(bx, by, 1.6, 0, 7); ctx.fill();
            }
          });
        });
      },
      (ctx, r) => {
        wrap((o) => {
          [[130, 0], [400, 1]].forEach(([x, k]) => {
            const X = x + o;
            glow(ctx, X, 40, 60, 'rgb(255,180,90)', 0.4);
            ctx.strokeStyle = '#222'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X, 0); ctx.lineTo(X, 30); ctx.stroke();
            ctx.fillStyle = '#3a3530'; ctx.beginPath(); ctx.moveTo(X - 10, 40); ctx.lineTo(X - 5, 30); ctx.lineTo(X + 5, 30); ctx.lineTo(X + 10, 40); ctx.fill();
            glow(ctx, X, 42, 8, 'rgb(255,230,160)', 1);
          });
          // botti
          [[30, 168, 30], [92, 168, 30], [61, 120, 28], [330, 168, 30], [392, 168, 30]].forEach(([x, y, rad]) => {
            const X = x + o; ctx.fillStyle = lin(ctx, 0, y - rad, 0, y + rad, [[0, '#a8743e'], [0.5, '#7a4e26'], [1, '#4e3016']]); ctx.beginPath(); ctx.arc(X, y, rad, 0, 7); ctx.fill();
            ctx.strokeStyle = '#2a2622'; ctx.lineWidth = 3; [rad - 2, rad * 0.62].forEach((q) => { ctx.beginPath(); ctx.arc(X, y, q, 0, 7); ctx.stroke(); });
            ctx.fillStyle = '#5e3a17'; ctx.beginPath(); ctx.arc(X, y, 3, 0, 7); ctx.fill();
          });
          // ragnatela
          const cx = 250 + o; ctx.strokeStyle = 'rgba(230,230,230,0.35)'; ctx.lineWidth = 0.6;
          for (let a = 0; a < 5; a++) { ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx + Math.cos(a * 0.35 + 0.3) * 40, Math.sin(a * 0.35 + 0.3) * 40); ctx.stroke(); }
          for (let q = 10; q < 40; q += 9) { ctx.beginPath(); ctx.arc(cx, 0, q, 0.3, 1.7); ctx.stroke(); }
        });
      },
    ],
    sala: [
      (ctx, r) => {
        for (let x = 0; x < W; x += 24) { ctx.fillStyle = '#8e2a34'; ctx.fillRect(x, 0, 12, H); ctx.fillStyle = '#a8343e'; ctx.fillRect(x + 12, 0, 12, H); }
        ctx.fillStyle = 'rgba(232,176,74,0.35)'; for (let x = 0; x < W; x += 24) ctx.fillRect(x + 11.5, 0, 1, H);
        ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, 'rgba(30,0,0,0.45)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(30,0,0,0.3)']]); ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#f2f0e6'; ctx.fillRect(0, 168, W, 8); ctx.fillStyle = '#d4a73a'; ctx.fillRect(0, 176, W, 3); ctx.fillStyle = '#4a2a1a'; ctx.fillRect(0, 179, W, 61);
      },
      (ctx, r) => {
        wrap((o) => {
          [[60], [320]].forEach(([x]) => {
            const X = x + o; windowNight(ctx, X, 30, 70, 120, r);
            ctx.fillStyle = '#d4a73a'; [[-18, 1], [70, -1]].forEach(([dx, s]) => { ctx.beginPath(); ctx.moveTo(X + dx, 22); ctx.lineTo(X + dx + 18, 22); ctx.quadraticCurveTo(X + dx + 18 - s * 8, 100, X + dx + 18, 160); ctx.lineTo(X + dx, 160); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(X + dx + 6, 22, 2, 138); ctx.fillStyle = '#d4a73a'; });
            ctx.fillStyle = '#b8862a'; ctx.fillRect(X - 22, 18, 114, 5);
          });
          [[200, 30], [450, 30]].forEach(([x, y]) => chandelier(ctx, x + o, y, r));
        });
      },
      (ctx, r) => {
        wrap((o) => {
          const X = 30 + o;
          ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(X, 186, 220, 4);
          ctx.fillStyle = '#4a2a1a'; [10, 200].forEach((dx) => ctx.fillRect(X + dx, 160, 8, 28));
          ctx.fillStyle = lin(ctx, 0, 146, 0, 172, [[0, '#ffffff'], [1, '#dcd6c8']]); ctx.beginPath(); ctx.moveTo(X - 4, 146); ctx.lineTo(X + 224, 146); ctx.lineTo(X + 224, 168); ctx.quadraticCurveTo(X + 110, 176, X - 4, 168); ctx.fill();
          ctx.fillStyle = '#b3202a'; ctx.fillRect(X + 60, 146, 100, 26);
          [[20, 'p'], [50, 'c'], [80, 'b'], [110, 'g'], [140, 'p'], [172, 'c'], [200, 'b']].forEach(([dx, k]) => {
            const x = X + dx;
            if (k === 'p') { ctx.fillStyle = '#f2f0e6'; ctx.beginPath(); ctx.ellipse(x, 145, 10, 3, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#c99a3e'; ctx.beginPath(); ctx.moveTo(x - 6, 144); ctx.quadraticCurveTo(x - 6, 130, x, 128); ctx.quadraticCurveTo(x + 6, 130, x + 6, 144); ctx.fill(); ctx.fillStyle = '#5e3a17'; ctx.beginPath(); ctx.ellipse(x, 129, 5, 2.4, 0, 0, 7); ctx.fill(); }
            if (k === 'c') { ctx.fillStyle = '#f2f0e6'; ctx.fillRect(x - 1.5, 126, 3, 18); glow(ctx, x, 124, 10, 'rgb(255,210,110)', 0.7); ctx.fillStyle = '#ffb21e'; ctx.beginPath(); ctx.ellipse(x, 123.5, 1.4, 2.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#d4a73a'; ctx.fillRect(x - 4, 143, 8, 3); }
            if (k === 'b') { ctx.fillStyle = '#1f4a2a'; fillRR(ctx, x - 3.5, 126, 7, 19, 2, '#1f4a2a'); ctx.fillRect(x - 1.5, 120, 3, 7); ctx.fillStyle = '#e8b04a'; ctx.fillRect(x - 2, 118, 4, 3); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - 2.5, 128, 1, 14); }
            if (k === 'g') { ctx.fillStyle = 'rgba(220,240,255,0.7)'; ctx.beginPath(); ctx.moveTo(x - 4, 130); ctx.lineTo(x + 4, 130); ctx.lineTo(x + 1, 138); ctx.lineTo(x + 1, 144); ctx.lineTo(x - 1, 144); ctx.lineTo(x - 1, 138); ctx.fill(); ctx.fillStyle = 'rgba(200,30,60,0.7)'; ctx.fillRect(x - 3, 131, 6, 3); }
          });
          // sedie
          [[300], [360], [420]].forEach(([x]) => { const XX = x + o; ctx.fillStyle = '#6b3a1c'; fillRR(ctx, XX, 120, 26, 50, 8, '#6b3a1c'); fillRR(ctx, XX + 4, 126, 18, 30, 6, '#b3202a'); ctx.fillStyle = '#4a2a14'; ctx.fillRect(XX + 2, 168, 4, 20); ctx.fillRect(XX + 20, 168, 4, 20); });
        });
      },
    ],
  };

  function makeLayers(scene, theme) {
    const keys = [];
    LAYERS[theme].forEach((draw, i) => {
      const key = 'bgL_' + theme + '_' + i;
      keys.push(key);
      if (scene.textures.exists(key)) return;
      const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
      const ctx = cv.getContext('2d'); ctx.scale(S, S);
      draw(ctx, rng(theme.length * 53 + i * 7));
      scene.textures.addCanvas(key, cv).setFilter(Phaser.Textures.FilterMode.LINEAR);
    });
    // libera la memoria degli altri ambienti
    Object.keys(LAYERS).forEach((t) => { if (t !== theme) for (let i = 0; i < 3; i++) if (scene.textures.exists('bgL_' + t + '_' + i)) scene.textures.remove('bgL_' + t + '_' + i); });
    return keys;
  }

  // Aggiunge lo sfondo: x, y, sx, sy = posizione e scala come se l'immagine fosse W x 240 unità.
  GB.addBackdrop = function (scene, theme, x, y, w, sx, sy, depth) {
    const keys = makeLayers(scene, theme);
    const layers = keys.map((key, i) => ({
      f: FACT[i],
      ts: scene.add.tileSprite(x, y, w * S, H * S, key).setOrigin(0).setScrollFactor(0).setDepth((depth || -10) + i * 0.1).setScale(sx / S, sy / S),
    }));
    return { layers, scroll(px) { layers.forEach((l) => { l.ts.tilePositionX = px * l.f * S; }); } };
  };
})();
