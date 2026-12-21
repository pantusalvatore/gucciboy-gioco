// Font pixel 5x7 originale, generato via codice (con ombra incorporata).
window.GB = window.GB || {};

GB.FONT = (function () {
  // Ogni glifo: 7 righe, ogni riga è un numero a 5 bit (16 = pixel più a sinistra).
  const G = {
    'A': [14,17,17,31,17,17,17], 'B': [30,17,17,30,17,17,30], 'C': [14,17,16,16,16,17,14],
    'D': [28,18,17,17,17,18,28], 'E': [31,16,16,30,16,16,31], 'F': [31,16,16,30,16,16,16],
    'G': [14,17,16,23,17,17,15], 'H': [17,17,17,31,17,17,17], 'I': [14,4,4,4,4,4,14],
    'J': [7,2,2,2,2,18,12], 'K': [17,18,20,24,20,18,17], 'L': [16,16,16,16,16,16,31],
    'M': [17,27,21,21,17,17,17], 'N': [17,17,25,21,19,17,17], 'O': [14,17,17,17,17,17,14],
    'P': [30,17,17,30,16,16,16], 'Q': [14,17,17,17,21,18,13], 'R': [30,17,17,30,20,18,17],
    'S': [15,16,16,14,1,1,30], 'T': [31,4,4,4,4,4,4], 'U': [17,17,17,17,17,17,14],
    'V': [17,17,17,17,17,10,4], 'W': [17,17,17,21,21,21,10], 'X': [17,17,10,4,10,17,17],
    'Y': [17,17,10,4,4,4,4], 'Z': [31,1,2,4,8,16,31],
    '0': [14,17,19,21,25,17,14], '1': [4,12,4,4,4,4,14], '2': [14,17,1,2,4,8,31],
    '3': [31,2,4,2,1,17,14], '4': [2,6,10,18,31,2,2], '5': [31,16,30,1,1,17,14],
    '6': [6,8,16,30,17,17,14], '7': [31,1,2,4,8,8,8], '8': [14,17,17,14,17,17,14],
    '9': [14,17,17,15,1,2,12],
    ' ': [0,0,0,0,0,0,0], '!': [4,4,4,4,4,0,4], '?': [14,17,1,2,4,0,4],
    '.': [0,0,0,0,0,12,12], ',': [0,0,0,0,12,4,8], "'": [4,4,8,0,0,0,0],
    '-': [0,0,0,31,0,0,0], ':': [0,12,12,0,12,12,0], '*': [0,4,21,14,21,4,0],
    '/': [1,1,2,4,8,16,16], '(': [2,4,8,8,8,4,2], ')': [8,4,2,2,2,4,8],
    '+': [0,4,4,31,4,4,0], '"': [10,10,0,0,0,0,0], 'Œ': [15,20,20,23,20,20,15],
    'x': [0,0,17,10,4,10,17], '<': [2,4,8,16,8,4,2], '>': [8,4,2,1,2,4,8],
    '#': [10,31,10,10,31,10,0], '%': [24,25,2,4,8,19,3], '=': [0,0,31,0,31,0,0],
  };
  const CHARS = Object.keys(G).join('');
  const CW = 7, CH = 10, PER_ROW = 16;

  function build(scene, key, color, shadow) {
    const rows = Math.ceil(CHARS.length / PER_ROW);
    const tex = scene.textures.createCanvas(key, CW * PER_ROW, CH * rows);
    const ctx = tex.getContext();
    [...CHARS].forEach((ch, i) => {
      const ox = (i % PER_ROW) * CW, oy = Math.floor(i / PER_ROW) * CH;
      const g = G[ch];
      const on = (x, y) => x >= 0 && x < 5 && y >= 0 && y < 7 && (g[y] & (16 >> x));
      // contorno scuro tutto intorno (leggibile su qualsiasi sfondo)
      if (shadow) {
        ctx.fillStyle = shadow;
        for (let y = -1; y < 8; y++) for (let x = -1; x < 6; x++) {
          if (on(x, y)) continue;
          let near = false;
          for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (on(x + dx, y + dy)) { near = true; break; }
          if (near) ctx.fillRect(ox + x + 1, oy + y + 1, 1, 1);
        }
      }
      ctx.fillStyle = color;
      for (let y = 0; y < 7; y++) for (let x = 0; x < 5; x++) if (on(x, y)) ctx.fillRect(ox + x + 1, oy + y + 1, 1, 1);
    });
    tex.refresh();
    const data = Phaser.GameObjects.RetroFont.Parse(scene, {
      image: key, width: CW, height: CH, chars: CHARS, charsPerRow: PER_ROW,
      spacing: { x: 0, y: 0 }, offset: { x: 0, y: 0 }, lineSpacing: 1,
    });
    scene.cache.bitmapFont.add(key, data);
  }

  return {
    CHARS,
    create(scene) {
      build(scene, 'px', '#ffffff', '#1a1020');   // testo chiaro con contorno (tingibile con setTint)
      build(scene, 'pxdark', '#1a1020', null);     // testo scuro per fumetti e gesso
    },
  };
})();

// Normalizza un testo per il font pixel (maiuscole, accenti, simboli).
GB.txt = function (s) {
  return String(s)
    .replace(/…/g, '...')
    .replace(/[àá]/g, "a'").replace(/[èé]/g, "e'").replace(/[ìí]/g, "i'")
    .replace(/[òó]/g, "o'").replace(/[ùú]/g, "u'")
    .replace(/[ÀÁ]/g, "A'").replace(/[ÈÉ]/g, "E'").replace(/[ÌÍ]/g, "I'")
    .replace(/[ÒÓ]/g, "O'").replace(/[ÙÚ]/g, "U'")
    .toUpperCase()
    .replace(/×/g, 'x')
    .split('').map((c) => (GB.FONT.CHARS.includes(c) || c === '\n') ? c : ' ').join('');
};

// Scrive un testo pixel. opts: {size:1|2|3, color:0xRRGGBB, align:'left'|'center'|'right', dark:true}
GB.text = function (scene, x, y, s, opts = {}) {
  const t = scene.add.bitmapText(x, y, opts.dark ? 'pxdark' : 'px', GB.txt(s), 9 * (opts.size || 1)); // 9 px per lettera (il font è largo 7)
  if (opts.color !== undefined) t.setTint(opts.color);
  if (opts.maxWidth) t.setMaxWidth(opts.maxWidth);
  const ax = opts.align === 'center' ? 0.5 : opts.align === 'right' ? 1 : 0;
  t.setOrigin(ax, opts.originY !== undefined ? opts.originY : 0);
  if (opts.align === 'center') t.setCenterAlign();
  return t;
};
