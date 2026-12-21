// ============================================================
// SPRITE IN ALTA DEFINIZIONE — disegnati in vettoriale (canvas 2D).
// Ogni personaggio si disegna nelle stesse coordinate del vecchio
// pixel art (es. Gucciboy 16x24); il generatore lo rende a GB.CONFIG.HR
// pixel per unità e lo ingrandisce di "k". Il gioco continua a vedere
// le misure logiche: la fisica e i livelli non cambiano.
// ============================================================
window.GB = window.GB || {};

(function () {
  const O = '#1a1020', LW = 0.5;

  function rgb(h) {
    if (h.startsWith('rgb')) return h.match(/[\d.]+/g).slice(0, 3).map(Number);
    h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  // f > 0 schiarisce verso il bianco, f < 0 scurisce
  function mix(h, f) {
    const c = rgb(h).map((v) => (f >= 0 ? v + (255 - v) * f : v * (1 + f)));
    return 'rgb(' + c.map((v) => Math.round(v)).join(',') + ')';
  }
  GB.mixColor = mix;
  GB.hdPainter = (ctx) => painter(ctx); // usato anche per disegnare l'icona dell'app

  // ---------- pennello: forme con luce, ombra e contorno ----------
  function painter(ctx) {
    const P = {
      ctx,
      grad(x, y, w, h, col, amt) {
        amt = amt === undefined ? 0.24 : amt;
        const g = ctx.createLinearGradient(x, y, x + w * 0.55, y + h);
        g.addColorStop(0, mix(col, amt)); g.addColorStop(0.5, col); g.addColorStop(1, mix(col, -amt));
        return g;
      },
      fillPath(fn, col, b, o) {
        o = o || {};
        ctx.beginPath(); fn(ctx);
        ctx.fillStyle = o.flat ? col : P.grad(b[0], b[1], b[2], b[3], col, o.amt);
        ctx.fill();
        if (o.line !== false) { ctx.lineWidth = o.lw || LW; ctx.strokeStyle = o.stroke || O; ctx.lineJoin = 'round'; ctx.stroke(); }
      },
      ell(cx, cy, rx, ry, col, o) { P.fillPath((c) => c.ellipse(cx, cy, rx, ry, (o && o.rot) || 0, 0, Math.PI * 2), col, [cx - rx, cy - ry, rx * 2, ry * 2], o); },
      rr(x, y, w, h, r, col, o) {
        P.fillPath((c) => {
          r = Math.min(r, w / 2, h / 2);
          c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
          c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
        }, col, [x, y, w, h], o);
      },
      poly(pts, col, o) {
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const x0 = Math.min(...xs), y0 = Math.min(...ys);
        P.fillPath((c) => { c.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); },
          col, [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0], o);
      },
      shape(fn, col, b, o) { P.fillPath(fn, col, b, o); },
      // arto: un cilindro con contorno, ombreggiato di lato
      limb(x1, y1, x2, y2, w, col, o) {
        o = o || {};
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        if (o.line !== false) { ctx.strokeStyle = O; ctx.lineWidth = w + LW * 2; ctx.stroke(); }
        const len = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const g = ctx.createLinearGradient(mx + nx * w / 2, my + ny * w / 2, mx - nx * w / 2, my - ny * w / 2);
        g.addColorStop(0, mix(col, -0.22)); g.addColorStop(0.45, col); g.addColorStop(1, mix(col, 0.25));
        ctx.strokeStyle = g; ctx.lineWidth = w; ctx.stroke();
      },
      line(x1, y1, x2, y2, col, lw) { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw || 0.4; ctx.stroke(); },
      curve(pts, col, lw) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = col; ctx.lineWidth = lw || 0.4; ctx.stroke();
      },
      dot(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); },
      // riflesso di luce
      shine(cx, cy, rx, ry, a, rot) { ctx.save(); ctx.globalAlpha = a || 0.45; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); },
      at(x, y, rot, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); fn(); ctx.restore(); },
    };
    return P;
  }

  // ---------- parti del corpo ----------
  const rot = (a, L) => [-Math.sin(a) * L, Math.cos(a) * L];

  function shoe(P, x, y, col, a, big) {
    const w = big ? 4.6 : 3.9, h = big ? 2.2 : 1.8;
    P.at(x, y, a, () => {
      P.rr(-1.5, -0.7, w, h, 0.9, col);
      P.ctx.save(); P.ctx.globalAlpha = 0.9;
      P.rr(-1.5, h - 1.2, w, 0.6, 0.3, mix(col, col === '#f4f4f0' ? -0.6 : -0.45), { line: false, flat: true });
      P.ctx.restore();
    });
  }

  function leg(P, s, hx, hy, pose, back) {
    const a = (pose && pose[0]) || 0, bend = (pose && pose[1]) || 0;
    const L1 = s.leg1 || 3.1, L2 = s.leg2 || 3.0, w = s.legW || 2.7;
    const [kx, ky] = rot(a, L1).map((v, i) => v + (i ? hy : hx));
    const [fx, fy] = rot(a + bend, L2).map((v, i) => v + (i ? ky : kx));
    const dk = back ? -0.18 : 0;
    const thigh = s.bareLegs || s.shorts ? s.skin : s.pants;
    const shin = s.bareLegs || s.shorts ? s.skin : s.pants;
    P.limb(hx, hy, kx, ky, w, mix(thigh, dk));
    P.limb(kx, ky, fx, fy, w * 0.92, mix(shin, dk));
    shoe(P, fx, fy, back ? mix(s.shoe, -0.15) : s.shoe, (a + bend) * 0.45, s.bigShoe);
  }

  function arm(P, s, x, y, pose, back) {
    const a = (pose && pose[0]) || 0, e = (pose && pose[1]) || 0;
    const L1 = s.arm1 || 2.7, L2 = s.arm2 || 2.5, w = s.armW || 2.3;
    const [ex, ey] = rot(a, L1).map((v, i) => v + (i ? y : x));
    const [hx, hy] = rot(a + e, L2).map((v, i) => v + (i ? ey : ex));
    const dk = back ? -0.2 : 0;
    const up = s.sleeve === 'none' ? s.skin : s.shirt;
    const lo = s.sleeve === 'long' ? s.shirt : s.skin;
    P.limb(x, y, ex, ey, w, mix(up, dk));
    if (s.muscle) P.ell((x + ex) / 2, (y + ey) / 2, w * 0.75, 1.5, mix(s.skin, dk), { rot: a });
    P.limb(ex, ey, hx, hy, w * 0.88, mix(lo, dk));
    if (s.sleeve === 'long') P.limb(hx - (hx - ex) * 0.12, hy - (hy - ey) * 0.12, hx - (hx - ex) * 0.02, hy - (hy - ey) * 0.02, w * 1.0, mix(s.shirt, -0.25 + dk), { line: false });
    P.ell(hx, hy, 1.05, 1.1, mix(s.skin, dk));
    return [hx, hy];
  }

  // volto di tre quarti, girato a destra. ex/ey = posizione del primo occhio
  function face(P, s, hx, hy, f) {
    f = f || {};
    const e1 = [hx + 1.45, hy + 0.35], e2 = [hx + 3.25, hy + 0.35];
    const c = P.ctx;
    // guance
    c.save(); c.globalAlpha = 0.28; P.dot(hx + 1.0, hy + 2.0, 0.9, '#e86a6a'); P.dot(hx + 3.6, hy + 2.0, 0.7, '#e86a6a'); c.restore();
    if (f.eyes === 'x') {
      [e1, e2].forEach(([x, y]) => { P.line(x - 0.6, y - 0.6, x + 0.6, y + 0.6, O, 0.42); P.line(x - 0.6, y + 0.6, x + 0.6, y - 0.6, O, 0.42); });
    } else if (f.eyes === 'squint') {
      P.curve([[e1[0] - 0.7, e1[1] - 0.4], [e1[0] + 0.5, e1[1]], [e1[0] - 0.7, e1[1] + 0.4]], O, 0.42);
      P.curve([[e2[0] + 0.6, e2[1] - 0.4], [e2[0] - 0.5, e2[1]], [e2[0] + 0.6, e2[1] + 0.4]], O, 0.42);
    } else {
      const big = f.eyes === 'wide' ? 1.25 : 1;
      [[e1, 0.82], [e2, 0.72]].forEach(([[x, y], r]) => {
        P.ell(x, y, r * big, (r + 0.25) * big, '#ffffff', { lw: 0.3, amt: 0.08 });
        P.dot(x + 0.28, y + 0.12, 0.48 * (f.eyes === 'wide' ? 0.8 : 1), f.iris || '#3a2a20');
        P.dot(x + 0.32, y + 0.16, 0.26, O);
        P.dot(x + 0.12, y - 0.18, 0.16, '#ffffff');
      });
    }
    // sopracciglia
    const bc = f.brow || s.hairCol || O;
    if (f.angry) { P.line(e1[0] - 0.8, e1[1] - 1.5, e1[0] + 0.7, e1[1] - 0.85, bc, 0.5); P.line(e2[0] - 0.6, e2[1] - 0.85, e2[0] + 0.7, e2[1] - 1.45, bc, 0.5); }
    else { P.curve([[e1[0] - 0.8, e1[1] - 1.25], [e1[0], e1[1] - 1.55], [e1[0] + 0.7, e1[1] - 1.35]], bc, 0.45); P.curve([[e2[0] - 0.55, e2[1] - 1.35], [e2[0] + 0.15, e2[1] - 1.55], [e2[0] + 0.75, e2[1] - 1.25]], bc, 0.45); }
    // naso
    P.curve([[hx + 4.0, hy + 0.6], [hx + 4.55, hy + 1.65], [hx + 3.9, hy + 1.85]], mix(s.skin, -0.35), 0.38);
    // bocca
    const mx = hx + 2.6, my = hy + 3.05;
    if (f.mouth === 'open' || f.mouth === 'scream') {
      const big = f.mouth === 'scream' ? 1.5 : 1;
      P.ell(mx, my + 0.2 * big, 1.0 * big, 0.75 * big, '#7a1e22', { lw: 0.35 });
      P.ell(mx, my + 0.55 * big, 0.6 * big, 0.3 * big, '#e8737a', { line: false, flat: true });
    } else if (f.mouth === 'o') {
      P.ell(mx, my + 0.2, 0.55, 0.6, '#7a1e22', { lw: 0.35 });
    } else if (f.mouth === 'grin') {
      P.shape((c) => { c.moveTo(mx - 1.5, my - 0.3); c.quadraticCurveTo(mx, my + 1.8, mx + 1.5, my - 0.4); c.closePath(); }, '#ffffff', [mx - 1.5, my - 0.4, 3, 1.8], { lw: 0.35, amt: 0.05 });
      if (f.gold) { P.rr(mx - 0.9, my - 0.25, 0.8, 0.7, 0.2, '#f5c542', { lw: 0.15 }); P.rr(mx + 0.1, my - 0.25, 0.8, 0.7, 0.2, '#f5c542', { lw: 0.15 }); }
    } else if (f.mouth === 'wavy') {
      P.curve([[mx - 1.1, my + 0.2], [mx - 0.55, my - 0.2], [mx, my + 0.2], [mx + 0.55, my - 0.2], [mx + 1.1, my + 0.2]], O, 0.4);
    } else {
      P.curve([[mx - 1.1, my - 0.15], [mx - 0.3, my + 0.55], [mx + 0.6, my + 0.45], [mx + 1.1, my - 0.25]], O, 0.42);
    }
  }

  function hair(P, s, hx, hy, r) {
    const col = s.hairCol, c = P.ctx;
    switch (s.hair) {
      case 'quiff': // Gucciboy: ciuffo in avanti
        P.shape((p) => {
          p.moveTo(hx - r + 0.1, hy + 1.4);
          p.quadraticCurveTo(hx - r - 0.4, hy - r * 0.9, hx + 0.6, hy - r - 0.5);
          p.quadraticCurveTo(hx + r + 0.8, hy - r - 0.6, hx + r + 1.0, hy - 1.1);
          p.lineTo(hx + r - 0.6, hy - 1.6); p.lineTo(hx + r - 1.1, hy - 0.8); p.lineTo(hx + 2.0, hy - 1.7);
          p.lineTo(hx + 1.1, hy - 0.9); p.lineTo(hx + 0.2, hy - 1.7);
          p.quadraticCurveTo(hx - 1.3, hy - 0.6, hx - 1.6, hy + 1.1);
          p.lineTo(hx - 2.4, hy + 2.0); p.closePath();
        }, col, [hx - r, hy - r, r * 2, r * 2]);
        P.curve([[hx - 1.6, hy - r + 0.4], [hx + 0.8, hy - r - 0.1], [hx + 2.8, hy - r + 0.6]], mix(col, 0.35), 0.45);
        break;
      case 'buzz':
        P.shape((p) => { p.ellipse(hx, hy - 0.4, r + 0.15, r * 0.95, 0, Math.PI * 1.02, Math.PI * 1.98); p.closePath(); }, col, [hx - r, hy - r, r * 2, r]);
        break;
      case 'curly': // ricci arancioni
        [[-3.4, -1.0], [-2.6, -3.0], [-0.9, -4.2], [1.1, -4.4], [3.0, -3.5], [3.9, -2.0], [-3.8, 1.0]].forEach(([dx, dy], i) =>
          P.ell(hx + dx, hy + dy, 1.75, 1.65, i % 2 ? mix(col, -0.08) : col));
        P.ell(hx - 0.2, hy - 2.6, 3.4, 1.7, col, { line: false });
        break;
      case 'messy':
        P.shape((p) => {
          p.moveTo(hx - r, hy + 1.2); p.lineTo(hx - r - 0.6, hy - 1.4); p.lineTo(hx - r + 0.6, hy - 1.6);
          p.lineTo(hx - 2.6, hy - r - 0.6); p.lineTo(hx - 1.2, hy - r + 0.2); p.lineTo(hx + 0.2, hy - r - 0.8);
          p.lineTo(hx + 1.4, hy - r + 0.1); p.lineTo(hx + 3.0, hy - r - 0.4); p.lineTo(hx + r + 0.2, hy - 1.2);
          p.lineTo(hx + 2.2, hy - 1.6); p.lineTo(hx - 1.4, hy - 1.0); p.lineTo(hx - 1.9, hy + 1.0); p.closePath();
        }, col, [hx - r, hy - r, r * 2, r * 1.5]);
        break;
      case 'beanie':
        P.shape((p) => { p.ellipse(hx, hy - 0.6, r + 0.5, r + 0.3, 0, Math.PI, Math.PI * 2); p.closePath(); }, col, [hx - r, hy - r, r * 2, r]);
        P.rr(hx - r - 0.6, hy - 1.4, r * 2 + 1.2, 1.9, 0.8, mix(col, 0.25));
        for (let i = 0; i < 6; i++) P.line(hx - r + 0.4 + i * 1.45, hy - 1.2, hx - r + 0.4 + i * 1.45, hy + 0.3, mix(col, -0.2), 0.3);
        P.ell(hx - 0.2, hy - r - 1.0, 1.1, 1.0, mix(col, 0.35));
        break;
      case 'volume': // boss: capelli voluminosi
        P.shape((p) => {
          p.moveTo(hx - r - 0.3, hy + 1.8);
          p.bezierCurveTo(hx - r - 1.6, hy - r - 1.0, hx + r + 1.2, hy - r - 2.6, hx + r + 0.9, hy - 0.2);
          p.lineTo(hx + r - 0.6, hy - 1.2); p.quadraticCurveTo(hx + 0.4, hy - 2.4, hx - 1.4, hy - 1.0);
          p.lineTo(hx - 1.9, hy + 1.8); p.closePath();
        }, col, [hx - r, hy - r - 2, r * 2, r * 2]);
        P.curve([[hx - 2.0, hy - r + 0.9], [hx + 0.6, hy - r + 0.3], [hx + 3.0, hy - r + 1.2]], mix(col, 0.35), 0.5);
        break;
      case 'princess': // Beppe: frangetta scura (il resto dei capelli è dietro la testa)
        P.shape((p) => { p.ellipse(hx, hy - 1.3, r + 0.25, r - 0.2, 0, Math.PI, Math.PI * 2); p.quadraticCurveTo(hx + 1.0, hy - 2.6, hx - r - 0.25, hy - 1.3); p.closePath(); }, col, [hx - r, hy - r, r * 2, r]);
        break;
      default: break;
    }
    c.restore && 0;
  }

  // ---------- persona generica (girata a destra, coordinate 16x24) ----------
  function human(P, s, p) {
    p = p || {};
    const by = p.bob || 0, cx = 8.2 + (s.cx || 0), tw = s.torsoW || 8.4;
    const hipY = s.hipY || 16.6, topY = s.topY || 10.2;
    const sx0 = cx - tw / 2 + 1.0, sx1 = cx + tw / 2 - 1.0;
    // braccio e gamba dietro
    if (!s.dress) arm(P, s, sx0, topY + 1.3 + by, p.armBack || [0.18, -0.1], true);
    (s.backLeg || leg)(P, s, cx - 1.7, hipY, p.legBack || [0, 0], true);
    (s.frontLeg || leg)(P, s, cx + 1.5, hipY, p.legFront || [0, 0], false);
    if (s.dress) arm(P, s, sx0, topY + 1.3 + by, p.armBack || [0.18, -0.1], true);
    // bacino
    if (!s.dress) {
      if (s.shorts) P.rr(cx - tw / 2 + 0.6, hipY - 1.2, tw - 1.2, 3.6, 1.0, s.pants);
      else if (!s.noHips) P.rr(cx - tw / 2 + 0.7, hipY - 1.0, tw - 1.4, 2.2, 1.0, s.pants);
    }
    // busto
    if (s.torso) s.torso(P, s, cx, topY + by, tw, hipY, p);
    else P.rr(cx - tw / 2, topY + by, tw, hipY - topY - 0.2, 2.4, s.shirt);
    if (s.chest) s.chest(P, s, cx, topY + by, tw, hipY, p);
    // testa
    const hr = s.headR || 4.1, hx = cx + 0.4 + (s.headDx || 0), hy = (s.headY || 5.6) + by;
    P.limb(cx + 0.2, hy + hr - 1.0, cx + 0.3, topY + 0.6 + by, 2.4, mix(s.skin, -0.12));
    if (s.hairBack) s.hairBack(P, s, hx, hy, hr);
    P.ell(hx, hy, hr, hr * 0.98, s.skin);
    P.ell(hx - hr + 0.7, hy + 0.7, 0.85, 1.15, s.skin);
    P.curve([[hx - hr + 0.55, hy + 0.2], [hx - hr + 0.9, hy + 0.9], [hx - hr + 0.6, hy + 1.4]], mix(s.skin, -0.35), 0.3);
    if (s.beard) s.beard(P, s, hx, hy, hr);
    face(P, s, hx - 1.2, hy - 0.2, p.face);
    hair(P, s, hx, hy, hr);
    if (s.hat) s.hat(P, s, hx, hy, hr);
    // braccio davanti
    const hand = arm(P, s, sx1, topY + 1.3 + by, p.armFront || [-0.12, -0.15], false);
    if (s.after) s.after(P, s, cx, topY + by, hand, p);
  }

  // ============================================================
  // GUCCIBOY
  // ============================================================
  const castLeg = (P, s, hx, hy, pose) => {
    const a = (pose && pose[0]) || 0;
    P.at(hx, hy, a, () => {
      // coscia (jeans o pelle) e gesso a forma di gamba
      P.limb(0, 0, 0.1, 2.2, 3.0, s.bareLegs ? s.skin : s.pants);
      const W = '#f7f5ee';
      P.shape((c) => {
        c.moveTo(-2.2, 1.3); c.lineTo(2.2, 1.3);
        c.quadraticCurveTo(2.7, 3.6, 1.5, 5.5);   // polpaccio che si stringe alla caviglia
        c.lineTo(1.7, 5.9); c.lineTo(4.6, 6.0);
        c.quadraticCurveTo(5.6, 6.5, 5.2, 7.6); c.lineTo(-1.6, 7.6);
        c.quadraticCurveTo(-2.1, 6.4, -1.5, 5.5);
        c.quadraticCurveTo(-2.8, 3.6, -2.2, 1.3); c.closePath();
      }, W, [-2, 1.6, 6.5, 6], { amt: 0.18 });
      // bende del gesso
      [3.0, 4.4].forEach((y) => P.curve([[-1.7, y], [0, y + 0.35], [1.8, y - 0.1]], '#d8d3c4', 0.3));
      // firme rosse e blu
      P.curve([[-1.0, 2.5], [-0.4, 2.1], [0.1, 2.7], [0.6, 2.2], [1.1, 2.6]], '#d12a2a', 0.32);
      P.curve([[-0.9, 5.0], [-0.2, 4.6], [0.4, 5.2]], '#3a6ea5', 0.32);
      P.dot(0.9, 4.9, 0.3, '#3a6ea5');
      // dita che spuntano
      [[5.3, 6.45], [5.6, 7.0], [5.3, 7.5]].forEach(([x, y]) => P.ell(x, y, 0.48, 0.34, s.skin, { lw: 0.25 }));
    });
  };

  const hoodie = (P, s, cx, ty, tw, hipY) => {
    // cappuccio dietro il collo
    P.ell(cx - 1.6, ty + 0.6, 2.6, 1.6, mix(s.shirt, -0.2));
    P.rr(cx - tw / 2, ty, tw, hipY - ty + 0.2, 2.4, s.shirt);
    P.rr(cx - tw / 2 + 0.3, hipY - 1.2, tw - 0.6, 1.4, 0.6, mix(s.shirt, -0.18), { lw: 0.35 });
    P.rr(cx - 1.8, ty + 3.6, 4.6, 2.0, 0.8, mix(s.shirt, -0.1), { lw: 0.3 });
    // cordini gialli e catenina d'oro
    P.line(cx + 0.2, ty + 0.5, cx + 0.0, ty + 3.0, '#f1d04a', 0.4); P.dot(cx + 0.0, ty + 3.1, 0.35, '#f1d04a');
    P.line(cx + 1.6, ty + 0.5, cx + 1.9, ty + 2.7, '#f1d04a', 0.4); P.dot(cx + 1.9, ty + 2.8, 0.35, '#f1d04a');
    P.ctx.beginPath(); P.ctx.ellipse(cx + 0.9, ty + 0.4, 2.1, 1.9, 0, 0.15, Math.PI - 0.15); P.ctx.strokeStyle = '#e0b43a'; P.ctx.lineWidth = 0.38; P.ctx.stroke();
    P.ell(cx + 0.9, ty + 2.4, 0.5, 0.55, '#f5c542', { lw: 0.25 });
  };

  const undiesTorso = (P, s, cx, ty, tw, hipY) => {
    P.rr(cx - tw / 2 + 0.4, ty, tw - 0.8, hipY - ty + 0.2, 2.6, s.skin);
    P.dot(cx + 1.8, ty + 2.4, 0.3, mix(s.skin, -0.35)); P.dot(cx - 0.8, ty + 2.4, 0.3, mix(s.skin, -0.35));
    P.dot(cx + 0.6, ty + 4.6, 0.25, mix(s.skin, -0.4));
    P.rr(cx - tw / 2 + 0.5, hipY - 1.0, tw - 1.0, 2.6, 1.0, '#e23b8a');
    P.dot(cx - 1.6, hipY + 0.2, 0.35, '#ffffff'); P.dot(cx + 0.4, hipY + 0.6, 0.35, '#ffffff'); P.dot(cx + 2.2, hipY + 0.1, 0.35, '#ffffff');
  };

  const GUCCI = {
    skin: '#efc19c', hair: 'quiff', hairCol: '#2e211b', shirt: '#2f8a4e', pants: '#3b5a8c', shoe: '#f4f4f0',
    sleeve: 'long', frontLeg: castLeg, torso: hoodie, bigShoe: false, cx: -1.0,
  };
  const GUCCI_UNDIES = Object.assign({}, GUCCI, { sleeve: 'none', bareLegs: true, torso: undiesTorso, noHips: true });

  const gucciPoses = [
    {},
    { bob: -0.3, legBack: [-0.5, 0.35], legFront: [0.3], armBack: [-0.35, -0.3], armFront: [0.4, -0.3] },
    { bob: -0.3, legBack: [0.45, 0.6], legFront: [-0.35], armBack: [0.45, -0.2], armFront: [-0.45, -0.5] },
    { legBack: [-0.3, 1.3], legFront: [-1.2], armBack: [2.5, 0.3], armFront: [-2.4, -0.3], face: { mouth: 'open' } },
    { face: { eyes: 'x', mouth: 'o' }, armBack: [0.9, 0], armFront: [-0.9, 0] },
  ];

  // ============================================================
  // ALTRI PERSONAGGI
  // ============================================================
  const RIZZU = {
    skin: '#e9b48e', hair: 'buzz', hairCol: '#3a2a20', shirt: '#f4f4f0', pants: '#3a6ea5', shoe: '#2c2c34',
    sleeve: 'none', torsoW: 10.6, armW: 2.9, muscle: true, cx: 0.6, legW: 3.0, headR: 3.8, headY: 5.4,
    torso: (P, s, cx, ty, tw, hipY) => {
      P.rr(cx - tw / 2 + 0.6, ty + 0.2, tw - 1.2, hipY - ty, 2.2, s.shirt);
      P.shape((c) => { c.moveTo(cx - 1.4, ty + 0.2); c.quadraticCurveTo(cx + 0.4, ty + 2.4, cx + 2.2, ty + 0.2); }, s.skin, [cx - 1.4, ty, 3.6, 2.2], { lw: 0.35 });
      P.curve([[cx - 2.2, ty + 4.0], [cx - 0.2, ty + 4.6]], mix(s.shirt, -0.2), 0.3);
      P.curve([[cx + 0.8, ty + 4.6], [cx + 2.8, ty + 4.0]], mix(s.shirt, -0.2), 0.3);
    },
  };
  const MOJI = {
    skin: '#f0c7a4', hair: 'curly', hairCol: '#ee7a2c', shirt: '#f6f6f2', pants: '#24476e', shoe: '#2c2c34', sleeve: 'long',
    torso: (P, s, cx, ty, tw, hipY) => {
      P.rr(cx - tw / 2, ty, tw, hipY - ty + 2.2, 2.0, s.shirt);
      P.poly([[cx - 1.2, ty + 0.2], [cx + 2.2, ty + 0.2], [cx + 1.6, ty + 4.6], [cx - 0.6, ty + 4.6]], '#cfe2f5', { lw: 0.3 });
      P.poly([[cx + 0.1, ty + 0.6], [cx + 0.9, ty + 0.6], [cx + 1.2, ty + 4.2], [cx + 0.5, ty + 5.0], [cx - 0.2, ty + 4.2]], '#3a6ea5', { lw: 0.3 });
      P.poly([[cx - 1.4, ty + 0.1], [cx - 0.4, ty + 4.8], [cx - 2.6, ty + 2.0]], '#c9cdd6', { lw: 0.3 });
      P.poly([[cx + 2.4, ty + 0.1], [cx + 1.4, ty + 4.8], [cx + 3.6, ty + 2.0]], '#c9cdd6', { lw: 0.3 });
      P.rr(cx + 2.3, ty + 3.0, 1.6, 1.4, 0.3, mix(s.shirt, -0.08), { lw: 0.3 });
      P.line(cx + 2.6, ty + 2.6, cx + 2.6, ty + 3.5, '#d12a2a', 0.35);
      P.line(cx - 0.1, hipY - 0.5, cx - 0.1, hipY + 1.8, mix(s.shirt, -0.2), 0.3);
    },
  };
  const PESTI = {
    skin: '#e3ad86', hair: 'messy', hairCol: '#241a15', shirt: '#d63b33', pants: '#2f5d9c', shoe: '#2c2c34',
    sleeve: 'short', shorts: true, torsoW: 8.8,
    chest: (P, s, cx, ty) => { P.rr(cx - 0.8, ty + 2.2, 3.0, 2.2, 0.6, mix(s.shirt, 0.35), { lw: 0.3 }); P.line(cx - 0.2, ty + 3.3, cx + 1.6, ty + 3.3, '#ffffff', 0.45); },
  };
  const STECO = {
    skin: '#eec09b', hair: 'beanie', hairCol: '#2f5fae', shirt: '#f2c230', pants: '#2b2f45', shoe: '#2c2c34',
    sleeve: 'long', legW: 2.0, armW: 2.0, torsoW: 7.6,
    chest: (P, s, cx, ty) => { P.rr(cx - 1.4, ty + 3.2, 4.0, 1.8, 0.7, mix(s.shirt, -0.12), { lw: 0.3 }); P.line(cx + 0.3, ty + 0.4, cx + 0.2, ty + 2.4, '#ffffff', 0.35); },
  };
  const bossSweater = (col, pat) => (P, s, cx, ty, tw, hipY) => {
    P.rr(cx - tw / 2, ty, tw, hipY - ty + 0.4, 2.8, col);
    // fascia natalizia a zig-zag e fiocchi di neve
    const c = P.ctx; c.save(); c.beginPath(); c.rect(cx - tw / 2 + 0.3, ty, tw - 0.6, hipY - ty); c.clip();
    P.rr(cx - tw / 2, ty + 3.4, tw, 1.6, 0, mix(col, -0.2), { line: false, flat: true });
    const zz = []; for (let x = cx - tw / 2; x <= cx + tw / 2 + 1; x += 1.0) zz.push([x, ty + (Math.round(x * 2) % 2 ? 3.6 : 4.8)]);
    P.curve(zz, pat, 0.4);
    [[cx - 2.8, ty + 1.6], [cx + 2.6, ty + 1.6], [cx - 1.0, ty + 6.4], [cx + 3.0, ty + 6.6], [cx - 3.6, ty + 6.8]].forEach(([x, y]) => {
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; P.line(x - Math.cos(a) * 0.8, y - Math.sin(a) * 0.8, x + Math.cos(a) * 0.8, y + Math.sin(a) * 0.8, pat, 0.28); }
    });
    c.restore();
    P.rr(cx - tw / 2 + 0.2, hipY - 1.0, tw - 0.4, 1.4, 0.6, mix(col, -0.25), { lw: 0.35 });
    // catene d'oro: è pur sempre il Gioielliere
    c.lineCap = 'round';
    [[2.4, 1.7], [3.2, 2.9]].forEach(([rx, ry], i) => {
      c.beginPath(); c.ellipse(cx + 0.8, ty + 0.2, rx, ry, 0, 0.2, Math.PI - 0.2);
      c.strokeStyle = '#8a6514'; c.lineWidth = 0.7; c.stroke(); c.strokeStyle = i ? '#f5c542' : '#ffe27a'; c.lineWidth = 0.45; c.stroke();
    });
    P.poly([[cx + 0.8, ty + 2.6], [cx + 1.8, ty + 3.6], [cx + 0.8, ty + 4.8], [cx - 0.2, ty + 3.6]], '#9be7ff', { lw: 0.3 });
    P.shine(cx + 0.55, ty + 3.3, 0.3, 0.45, 0.9);
  };
  const bossSpec = (col, pat, pants) => ({
    skin: '#e9b896', hair: 'volume', hairCol: '#5a3518', shirt: col, pants, shoe: '#6b3f1d', bigShoe: true,
    sleeve: 'long', torsoW: 11.4, armW: 2.9, legW: 3.1, cx: 0.4, headR: 4.0, headY: 5.6,
    torso: bossSweater(col, pat),
    after: (P, s, cx, ty, hand) => { P.ell(hand[0] + 0.2, hand[1] - 0.6, 0.5, 0.4, '#f5c542', { lw: 0.25 }); P.shine(hand[0] + 0.1, hand[1] - 0.75, 0.2, 0.15, 1); },
  });
  const BEPPE = {
    skin: '#efc19c', hair: 'princess', hairCol: '#2b1d16', shirt: '#f49ac2', pants: '#f49ac2', shoe: '#d12a2a',
    sleeve: 'puff', dress: true, bareLegs: true, legW: 1.8, leg1: 2.6, leg2: 2.6, hipY: 17.6, torsoW: 7.4, armW: 1.9,
    torso: (P, s, cx, ty, tw) => {
      // gonna a campana con le balze
      P.shape((c) => { c.moveTo(cx - 2.6, ty + 3.6); c.lineTo(cx + 3.0, ty + 3.6); c.quadraticCurveTo(cx + 5.6, ty + 7.2, cx + 6.2, ty + 9.8); c.lineTo(cx - 5.8, ty + 9.8); c.quadraticCurveTo(cx - 5.2, ty + 7.2, cx - 2.6, ty + 3.6); c.closePath(); }, s.shirt, [cx - 6, ty + 3.6, 12, 6.2]);
      for (let i = 0; i < 6; i++) P.ell(cx - 5.0 + i * 2.1, ty + 9.8, 1.15, 0.7, mix(s.shirt, 0.35), { lw: 0.3 });
      P.curve([[cx - 3.4, ty + 6.4], [cx - 1.6, ty + 6.9], [cx + 0.2, ty + 6.4], [cx + 2.0, ty + 6.9], [cx + 3.8, ty + 6.4]], mix(s.shirt, -0.2), 0.3);
      P.rr(cx - tw / 2 + 0.8, ty, tw - 1.6, 4.4, 1.8, mix(s.shirt, 0.08));
      P.rr(cx - tw / 2 + 0.8, ty + 3.2, tw - 1.6, 1.1, 0.4, '#f5c542', { lw: 0.3 });
      P.ell(cx + 0.4, ty + 1.4, 0.6, 0.6, '#d12a2a', { lw: 0.25 });
    },
    beard: (P, s, hx, hy, r) => {
      P.shape((c) => { c.moveTo(hx - r + 0.9, hy + 1.6); c.quadraticCurveTo(hx - 0.4, hy + r + 1.9, hx + r - 0.3, hy + 2.0); c.lineTo(hx + r - 1.0, hy + 2.3); c.quadraticCurveTo(hx + 0.2, hy + 3.5, hx - r + 1.9, hy + 2.0); c.closePath(); }, s.hairCol, [hx - r, hy + 1.5, r * 2, r]);
      // baffi
      P.shape((c) => { c.moveTo(hx + 0.0, hy + 2.45); c.quadraticCurveTo(hx + 1.4, hy + 1.7, hx + 2.6, hy + 2.5); c.quadraticCurveTo(hx + 1.3, hy + 2.25, hx + 0.0, hy + 2.45); c.closePath(); }, s.hairCol, [hx, hy + 1.7, 2.6, 0.8], { lw: 0.3 });
    },
    hairBack: (P, s, hx, hy, r) => { P.ell(hx - 0.9, hy + 0.6, r + 0.7, r + 0.8, s.hairCol); },
    hat: (P, s, hx, hy, r) => {
      P.poly([[hx - 2.6, hy - r + 0.6], [hx - 2.9, hy - r - 2.2], [hx - 1.4, hy - r - 0.8], [hx, hy - r - 2.8], [hx + 1.4, hy - r - 0.8], [hx + 2.9, hy - r - 2.2], [hx + 2.6, hy - r + 0.6]], '#f5c542', { lw: 0.4 });
      P.dot(hx, hy - r - 0.2, 0.45, '#d12a2a'); P.dot(hx - 1.6, hy - r - 0.1, 0.35, '#3a6ea5'); P.dot(hx + 1.6, hy - r - 0.1, 0.35, '#3a6ea5');
    },
  };
  // maniche a sbuffo: spalle tonde rosa
  BEPPE.sleeve = 'none';
  BEPPE.after = (P, s, cx, ty) => { P.ell(cx + 2.6, ty + 1.2, 1.4, 1.2, mix(s.shirt, 0.15), { lw: 0.35 }); };

  // ---------- bottiglie nemiche ----------
  function bottle(P, f, o) {
    const { glass, neck, cap, label, band } = o;
    // gambette
    const legs = f ? [[6.4, 11.9, 5.2, 14.0], [9.6, 11.9, 10.8, 14.0]] : [[6.6, 11.9, 6.4, 14.1], [9.4, 11.9, 9.6, 14.1]];
    legs.forEach(([x1, y1, x2, y2]) => { P.limb(x1, y1, x2, y2, 1.2, '#2c2c34'); P.ell(x2 + 0.4, y2 + 0.25, 1.0, 0.6, '#2c2c34'); });
    P.rr(6.7, 0.9, 2.6, 4.2, 0.9, neck);
    P.rr(6.5, -0.1, 3.0, 1.5, 0.6, cap);
    P.shape((c) => { c.moveTo(6.8, 3.8); c.quadraticCurveTo(4.6, 4.4, 4.6, 6.6); c.lineTo(4.6, 11.2); c.quadraticCurveTo(4.6, 12.6, 6.0, 12.6); c.lineTo(10.0, 12.6); c.quadraticCurveTo(11.4, 12.6, 11.4, 11.2); c.lineTo(11.4, 6.6); c.quadraticCurveTo(11.4, 4.4, 9.2, 3.8); c.closePath(); }, glass, [4.6, 3.8, 6.8, 8.8]);
    P.rr(4.7, 8.2, 6.6, 2.8, 0.3, label, { lw: 0.35 });
    P.rr(4.7, 9.1, 6.6, 0.9, 0, band, { line: false, flat: true });
    // occhi arrabbiati
    [[6.6, 6.4], [9.4, 6.4]].forEach(([x, y]) => { P.ell(x, y, 0.95, 1.05, '#ffffff', { lw: 0.3, amt: 0.05 }); P.dot(x + 0.25, y + 0.2, 0.5, O); P.dot(x + 0.1, y - 0.1, 0.17, '#ffffff'); });
    P.line(5.6, 4.9, 7.4, 5.6, O, 0.5); P.line(8.6, 5.6, 10.4, 4.9, O, 0.5);
    P.shine(5.6, 6.8, 0.45, 1.8, 0.45);
  }

  // ---------- il fallo volante (cartone animato) ----------
  function flyer(P, up) {
    const wing = (back) => {
      const col = back ? '#d9dce6' : '#ffffff';
      P.ctx.save();
      P.ctx.translate(back ? 11.4 : 13.4, up ? 4.6 : 4.2);
      if (!up) P.ctx.scale(1, -0.75);
      P.ctx.scale(1.3, 1.3);
      if (back) P.ctx.scale(0.85, 0.85);
      // ala d'angelo: bordo superiore curvo e tre piume in basso
      P.shape((c) => {
        c.moveTo(-1.0, 0.6); c.bezierCurveTo(-1.6, -3.8, -6.4, -5.2, -8.2, -4.4);
        c.quadraticCurveTo(-7.0, -3.2, -7.4, -2.4); c.quadraticCurveTo(-5.8, -2.2, -5.6, -1.2);
        c.quadraticCurveTo(-4.2, -1.4, -3.8, -0.2); c.quadraticCurveTo(-2.6, -0.6, -2.2, 0.8); c.closePath();
      }, col, [-8.2, -5.2, 7.2, 6], { amt: 0.12 });
      P.curve([[-2.0, -1.2], [-4.4, -2.6], [-6.6, -3.6]], '#c3c8d4', 0.3);
      P.ctx.restore();
    };
    const by = up ? 4.4 : 0.6;
    P.ctx.save(); P.ctx.translate(0, up ? 0 : 0);
    wing(true);
    // palle
    P.ell(5.2, by + 6.6, 2.7, 2.5, '#efa0c4');
    P.ell(7.9, by + 7.4, 2.6, 2.4, '#f4a9cb');
    // asta
    P.limb(7.0, by + 4.0, 19.4, by + 3.6, 5.6, '#f6a8ca');
    P.curve([[9.0, by + 2.0], [14.0, by + 1.8], [18.0, by + 1.7]], '#ffffff', 0.45);
    P.curve([[10, by + 5.6], [15, by + 5.4]], '#d9789f', 0.35);
    // punta con la faccia
    P.ell(21.2, by + 3.4, 3.9, 3.3, '#e77aa8');
    P.curve([[19.8, by + 0.6], [19.4, by + 3.4], [19.8, by + 6.2]], '#c95c8a', 0.35);
    P.ell(21.0, by + 2.4, 0.75, 0.9, '#ffffff', { lw: 0.25, amt: 0.05 }); P.dot(21.25, by + 2.55, 0.42, O);
    P.ell(23.0, by + 2.4, 0.65, 0.8, '#ffffff', { lw: 0.25, amt: 0.05 }); P.dot(23.2, by + 2.55, 0.38, O);
    P.curve([[20.8, by + 4.4], [21.9, by + 5.2], [23.2, by + 4.3]], O, 0.38);
    P.shine(20.4, by + 1.6, 0.9, 0.5, 0.5, -0.3);
    P.ctx.restore();
    wing(false);
  }

  // ---------- oggetti ----------
  function panettone(P) {
    P.shape((c) => { c.moveTo(1.0, 6.0); c.lineTo(11.0, 6.0); c.lineTo(10.6, 13.6); c.lineTo(1.4, 13.6); c.closePath(); }, '#e9c04a', [1, 6, 10, 7.6]);
    for (let x = 2.6; x < 10.5; x += 1.6) P.line(x, 6.4, x + 0.05, 13.3, '#b8902a', 0.3);
    P.shape((c) => { c.moveTo(0.4, 6.8); c.bezierCurveTo(0.0, 0.6, 12.0, 0.6, 11.6, 6.8); c.closePath(); }, '#c4822f', [0.4, 1.5, 11.2, 5.3], { amt: 0.3 });
    P.curve([[2.0, 4.6], [3.6, 3.4], [5.6, 4.2], [7.6, 3.0], [9.8, 4.4]], '#f2d6a0', 0.4);
    [[3.0, 5.6], [5.8, 5.4], [8.4, 5.7], [4.6, 3.0], [7.2, 2.6]].forEach(([x, y]) => P.ell(x, y, 0.45, 0.35, '#4a2116', { lw: 0.15 }));
    P.rr(0.8, 6.0, 10.4, 1.0, 0.3, '#f5d76e', { lw: 0.3 });
    P.shine(3.2, 2.8, 1.2, 0.6, 0.55, -0.4);
  }
  function basketball(P) {
    P.ell(5.5, 5.5, 5.0, 5.0, '#f28a1e', { amt: 0.32 });
    const c = P.ctx;
    c.save(); c.beginPath(); c.arc(5.5, 5.5, 4.9, 0, Math.PI * 2); c.clip();
    P.line(5.5, 0.3, 5.5, 10.7, O, 0.42); P.line(0.3, 5.5, 10.7, 5.5, O, 0.42);
    c.beginPath(); c.ellipse(0.6, 5.5, 2.8, 5.4, 0, -Math.PI / 2, Math.PI / 2); c.strokeStyle = O; c.lineWidth = 0.42; c.stroke();
    c.beginPath(); c.ellipse(10.4, 5.5, 2.8, 5.4, 0, Math.PI / 2, Math.PI * 1.5); c.stroke();
    c.restore();
    P.shine(3.6, 3.2, 1.3, 0.8, 0.5, -0.6);
  }
  function syringe(P) {
    P.rr(0.2, 1.0, 1.4, 5.0, 0.4, '#a7a7b5');
    P.rr(1.4, 3.0, 3.6, 1.0, 0.3, '#c9cdd6', { lw: 0.3 });
    P.rr(4.6, 0.9, 10.0, 5.2, 0.9, '#e8f2f6', { amt: 0.1 });
    P.rr(6.4, 1.8, 7.6, 3.4, 0.5, '#7cf04a', { lw: 0.25 });
    for (let x = 7.4; x < 14; x += 1.5) P.line(x, 1.0, x, 2.0, '#6c6c7a', 0.25);
    P.rr(4.4, 0.5, 1.0, 6.0, 0.3, '#c9cdd6', { lw: 0.3 });
    P.rr(14.4, 2.6, 1.4, 1.8, 0.3, '#c9cdd6', { lw: 0.3 });
    P.line(15.8, 3.5, 18.8, 3.5, '#8a8a96', 0.45);
    P.shine(9.0, 2.4, 3.0, 0.45, 0.6);
  }
  function heart(P) {
    P.shape((c) => { c.moveTo(4.5, 7.8); c.bezierCurveTo(-1.2, 3.6, 0.6, -1.0, 4.5, 2.0); c.bezierCurveTo(8.4, -1.0, 10.2, 3.6, 4.5, 7.8); c.closePath(); }, '#e0303a', [0, 0, 9, 8], { amt: 0.3 });
    P.shine(2.6, 2.4, 1.0, 0.6, 0.65, -0.6);
  }
  function wineBottle(P) {
    P.rr(3.0, 0.0, 2.0, 1.2, 0.4, '#7d2440');
    P.rr(3.1, 0.8, 1.8, 2.6, 0.6, '#2d6a3e');
    P.shape((c) => { c.moveTo(3.2, 2.8); c.quadraticCurveTo(1.6, 3.2, 1.6, 4.8); c.lineTo(1.6, 9.0); c.quadraticCurveTo(1.6, 9.9, 2.6, 9.9); c.lineTo(5.4, 9.9); c.quadraticCurveTo(6.4, 9.9, 6.4, 9.0); c.lineTo(6.4, 4.8); c.quadraticCurveTo(6.4, 3.2, 4.8, 2.8); c.closePath(); }, '#2d6a3e', [1.6, 2.8, 4.8, 7.1]);
    P.rr(1.7, 5.4, 4.6, 2.2, 0.2, '#d12a2a', { lw: 0.3 }); P.rr(1.7, 6.2, 4.6, 0.6, 0, '#f5d76e', { line: false, flat: true });
    P.shine(2.5, 4.6, 0.35, 1.2, 0.5);
  }
  function poop(P) {
    P.ell(5.0, 8.4, 4.7, 1.6, '#7a5230');
    P.ell(5.0, 6.4, 3.8, 1.6, '#86592f');
    P.ell(5.0, 4.4, 2.8, 1.4, '#7a5230');
    P.shape((c) => { c.moveTo(3.6, 3.8); c.quadraticCurveTo(4.4, 0.4, 5.6, 0.2); c.quadraticCurveTo(5.2, 2.0, 6.4, 3.6); c.closePath(); }, '#86592f', [3.6, 0, 3, 3.8]);
    [[3.6, 6.2], [6.4, 6.2]].forEach(([x, y]) => { P.ell(x, y, 0.8, 0.9, '#ffffff', { lw: 0.25, amt: 0.05 }); P.dot(x + 0.2, y + 0.15, 0.4, O); });
    P.curve([[3.8, 8.2], [5.0, 8.9], [6.2, 8.2]], O, 0.35);
    P.shine(3.4, 4.0, 0.7, 0.35, 0.4);
  }
  function splash(P) {
    P.ell(4.0, 4.6, 2.6, 2.1, '#7d2440');
    [[1.0, 1.6, 0.8], [6.8, 1.4, 0.7], [7.2, 6.6, 0.6], [1.0, 7.0, 0.7], [4.2, 0.8, 0.6]].forEach(([x, y, r]) => P.ell(x, y, r, r, '#9a2e50', { lw: 0.3 }));
    P.shine(3.2, 3.8, 0.8, 0.5, 0.45);
  }

  // ============================================================
  // ELENCO: ogni chiave sostituisce lo sprite pixel art con lo stesso nome
  // k = quanto è più grande del vecchio disegno
  // ============================================================
  // la persona è disegnata alta 24: la adattiamo al riquadro del vecchio disegno
  const fit = (P, bw, bh, sx) => { const s = bh / 24; P.ctx.translate((bw - 16 * s * (sx || 1)) / 2, 0); P.ctx.scale(s * (sx || 1), s); };
  const H = (spec) => (poses) => (P, i, bw, bh) => { fit(P, bw, bh); human(P, spec, poses[i]); };
  const K = 1.25;
  GB.HD = {
    player: { k: K, frames: 5, draw: H(GUCCI)(gucciPoses) },
    player_undies: { k: K, frames: 5, draw: H(GUCCI_UNDIES)(gucciPoses) },
    rizzu: {
      k: K, frames: 2,
      draw: (P, i, bw, bh) => { fit(P, bw, bh, 1.1); human(P, RIZZU, i ? { armBack: [Math.PI / 2 + 0.2, Math.PI / 2 + 0.3], armFront: [-Math.PI / 2 - 0.2, -Math.PI / 2 - 0.3], face: { mouth: 'grin' } } : { face: { mouth: 'grin' } }); },
    },
    moji: { k: K, frames: 2, draw: (P, i, bw, bh) => { fit(P, bw, bh); human(P, MOJI, i ? { armFront: [-1.45, -0.1], face: { mouth: 'open' } } : {}); } },
    pesti: {
      k: K, frames: 2,
      draw: (P, i, bw, bh) => fit(P, bw, bh) || human(P, PESTI, i
        ? { bob: -0.4, legBack: [0.75, 0.7], legFront: [-0.8, 0.5], armBack: [-0.8, -0.6], armFront: [0.8, -0.8], face: { angry: true, mouth: 'open' } }
        : { legBack: [-0.4, 0.4], legFront: [0.45, 0.6], armBack: [0.6, -0.6], armFront: [-0.6, -0.8], face: { angry: true, mouth: 'open' } }),
    },
    steco: {
      k: K, frames: 3,
      draw: (P, i, bw, bh) => { fit(P, bw, bh); human(P, STECO, [
        { face: {} },
        { legBack: [-0.35, 0.2], legFront: [0.35, 0.2], armBack: [0.3, -0.2], armFront: [-0.3, -0.2] },
        { armBack: [2.3, 0.3], armFront: [-2.3, -0.3], face: { eyes: 'wide', mouth: 'scream' } },
      ][i]); },
    },
    boss: bossDef('#c8242b', '#ffffff', '#2f4f86'),
    boss2: bossDef('#7d2440', '#f5c542', '#2f4f86'),
    boss3: bossDef('#6e4626', '#e8d2a8', '#3a2a1c'),
    beppe: { k: 1.1, frames: 2, draw: (P, i, bw, bh) => { fit(P, bw, bh); human(P, BEPPE, i ? { armBack: [2.6, 0.2], armFront: [-2.6, -0.2], face: { mouth: 'open' } } : { face: { mouth: 'o' } }); } },
    wine: { k: K, frames: 2, draw: (P, i) => bottle(P, i, { glass: '#2f7a46', neck: '#2f7a46', cap: '#7d2440', label: '#d12a2a', band: '#f5d76e' }) },
    beer: { k: K, frames: 2, draw: (P, i) => bottle(P, i, { glass: '#9a5a1e', neck: '#9a5a1e', cap: '#c9cdd6', label: '#f5d76e', band: '#c99a2e' }) },
    flyer: { k: 1.2, frames: 2, draw: (P, i) => flyer(P, i === 0) },
    panettone: { k: 1.15, frames: 2, draw: (P) => panettone(P) },
    ball: { k: 1.1, frames: 1, draw: (P) => basketball(P) },
    syringe: { k: 1, frames: 1, draw: (P) => syringe(P) },
    heart: { k: 1, frames: 1, draw: (P) => heart(P) },
    bottle: { k: 1.15, frames: 1, draw: (P) => wineBottle(P) },
    poop: { k: 1.1, frames: 1, draw: (P) => poop(P) },
    splash: { k: 1, frames: 1, draw: (P) => splash(P) },
  };
  function bossDef(col, pat, pants) {
    const s = bossSpec(col, pat, pants);
    return {
      k: 1.1, frames: 3,
      draw: (P, i, bw, bh) => {
        fit(P, bw, bh, 1.08);
        human(P, s, [
          { face: { mouth: 'grin', gold: true, angry: true } },
          { armFront: [-2.9, -0.3], armBack: [0.5, -0.4], face: { mouth: 'open', angry: true } },
          { armFront: [-0.6, -0.5], armBack: [0.6, -0.4], face: { eyes: 'squint', mouth: 'wavy' } },
        ][i]);
      },
    };
  }

  // ============================================================
  // GENERATORE
  // ============================================================
  GB.generateHD = function (scene) {
    const HR = GB.CONFIG.HR || 4;
    Object.keys(GB.HD).forEach((key) => {
      if (scene.textures.exists(key)) return;
      const def = GB.HD[key];
      const base = GB.SPRITES[key].frames[0];
      const bw = base[0].length, bh = base.length, k = def.k || 1;
      const lw = Math.round(bw * k), lh = Math.round(bh * k);
      const fw = lw * HR, fh = lh * HR, gap = 2;
      const cv = document.createElement('canvas');
      cv.width = (fw + gap) * def.frames + gap; cv.height = fh + gap * 2;
      const ctx = cv.getContext('2d');
      for (let i = 0; i < def.frames; i++) {
        ctx.save();
        ctx.translate(gap + i * (fw + gap), gap);
        ctx.beginPath(); ctx.rect(0, 0, fw, fh); ctx.clip();
        ctx.scale(fw / bw, fh / bh);
        def.draw(painter(ctx), i, bw, bh);
        ctx.restore();
      }
      const tex = scene.textures.addCanvas(key, cv);
      tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
      for (let i = 0; i < def.frames; i++) {
        const x = gap + i * (fw + gap);
        // il frame "dice" di essere grande lw x lh (misure logiche) ma pesca i pixel in alta definizione
        const fr = tex.add(i, 0, x, gap, lw, lh);
        fr.setUVs(fw, fh, x / cv.width, gap / cv.height, (x + fw) / cv.width, (gap + fh) / cv.height);
        fr.customData.k = k;
      }
    });
  };

  // I corpi fisici sono scritti nelle misure del vecchio disegno: li ingrandiamo di k.
  const BP = Phaser.Physics.Arcade.Body.prototype;
  const kOf = (b) => (b.gameObject && b.gameObject.frame && b.gameObject.frame.customData && b.gameObject.frame.customData.k) || 1;
  const oSize = BP.setSize, oOff = BP.setOffset, oCircle = BP.setCircle;
  BP.setSize = function (w, h, c) { const f = kOf(this); return oSize.call(this, w && w * f, h && h * f, c); };
  BP.setOffset = function (x, y) { const f = kOf(this); if (y === undefined) y = x; return oOff.call(this, x * f, y * f); };
  BP.setCircle = function (r, ox, oy) { const f = kOf(this); return oCircle.call(this, r * f, ox === undefined ? ox : ox * f, oy === undefined ? oy : oy * f); };
})();
