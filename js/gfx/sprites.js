// ============================================================
// SPRITE PIXEL ART — disegnati da array di stringhe.
// Ogni carattere è un colore della PALETTE ('.' = trasparente).
// Per sostituire uno sprite con un PNG vedi GB.CONFIG.ASSETS.
// ============================================================
window.GB = window.GB || {};

GB.OUTLINE = '#1a1020';

GB.PAL = {
  k: '#2e211b', K: '#6b4226', o: '#ee7a2c', O: '#b8501a',
  s: '#eec3a0', S: '#c98f6b', e: '#1a1020', W: '#ffffff', m: '#8a2c2c',
  h: '#2f7a46', H: '#1d4f2e', c: '#e0b43a', j: '#34507e', l: '#34507e', L: '#22365a',
  w: '#f7f5ee', g: '#c9c4b5', r: '#d12a2a', R: '#8e1a1a', n: '#e8e8e8', N: '#333333',
  b: '#3a6ea5', B: '#24476e', y: '#f5d76e', Y: '#c99a2e', p: '#f49ac2', P: '#c86494',
  v: '#5a1a2e', V: '#7d2440', G: '#2d6a3e', D: '#1b4027', t: '#9a6630', T: '#5e3a17',
  u: '#7a5230', U: '#4e3219', a: '#a7a7b5', A: '#6c6c7a', z: '#7cf04a',
  q: '#f28a1e', Q: '#7a3600', x: '#f0dcb4', X: '#b06c2a',
};

// Crea un frame derivato sostituendo alcune righe.
function deriveFrame(base, rows) {
  const f = base.slice();
  Object.keys(rows).forEach((i) => { f[+i] = rows[i]; });
  return f;
}

const PLAYER_IDLE = [
  '................',
  '.....kkkkkk.....',
  '....kkkkkkkk....',
  '...kkkkkkkkkk...',
  '...kkkssssssk...',
  '...kksseessees..',
  '...ksssWesWess..',
  '....sssssssssS..',
  '....sssemmmesS..',
  '.....ssssssS....',
  '....hhhhcchhh...',
  '...hhhhhcchhhh..',
  '..shhhhhhchhhhs.',
  '..shhhhhhhhhhhs.',
  '..SHhhhhhhhhhHS.',
  '....HHHHHHHH....',
  '....jjjjwwwwww..',
  '....lll.wwwwwwg.',
  '....lll.wrrwwwg.',
  '....lll.wrrwbwg.',
  '....lLl..wwwbg..',
  '....lLl..wwwwg..',
  '...nnnn..wwwwwss',
  '...NNNN..ggggg..',
];

const PLAYER_WALK1 = deriveFrame(PLAYER_IDLE, {
  17: '...lll..wwwwwwg.',
  18: '...lll..wrrwwwg.',
  19: '..lll...wrrwbwg.',
  20: '..lLl....wwwbg..',
  21: '.lLl.....wwwwg..',
  22: 'nnnn.....wwwwwss',
  23: 'NNNN.....ggggg..',
});

const PLAYER_WALK2 = deriveFrame(PLAYER_IDLE, {
  17: '.....ll.wwwwwwg.',
  18: '.....ll.wrrwwwg.',
  19: '.....ll.wrrwbwg.',
  20: '.....lL..wwwbg..',
  21: '.....lL..wwwwg..',
  22: '....nnn..wwwwwss',
  23: '....NNN..ggggg..',
});

const PLAYER_JUMP = deriveFrame(PLAYER_IDLE, {
  10: '..s.hhhcchhh.s..',
  11: '..shhhhhcchhhhs.',
  12: '...hhhhhhchhhh..',
  13: '...hhhhhhhhhhh..',
  14: '...HhhhhhhhhhH..',
  15: '....HHHHHHHH....',
  16: '....jjjjjjwwwwww',
  17: '....lll.wrrwbwss',
  18: '....lll.gggggggg',
  19: '.....lll........',
  20: '......lLl.......',
  21: '......nnnn......',
  22: '......NNNN......',
  23: '................',
});

const PLAYER_DEAD = deriveFrame(PLAYER_JUMP, {
  5: '...kksssssss....',
  6: '...kssesssesss..',
  7: '....ssssssssss..',
  8: '....ssssmmssS...',
});

const RIZZU_IDLE = [
  '....................',
  '....................',
  '........kkkk........',
  '.......kkkkkk.......',
  '.......ssssss.......',
  '.......sesses.......',
  '.......ssssss.......',
  '.......ssmmss.......',
  '........ssss........',
  '....SSsWWWWWWsSS....',
  '...SssWWWWWWWWssS...',
  '..SsssWWWWWWWWsssS..',
  '..sssSWWWWWWWWSsss..',
  '..sss.WWWWWWWW.sss..',
  '..sss.WWWWWWWW.sss..',
  '..SSs.WWWWWWWW.sSS..',
  '..ss..bbbbbbbb..ss..',
  '......bbbbbbbb......',
  '......bbb..bbb......',
  '......bbb..bbb......',
  '......sss..sss......',
  '......sSs..sSs......',
  '......sss..sss......',
  '.....NNNN..NNNN.....',
];

const RIZZU_FLEX = deriveFrame(RIZZU_IDLE, {
  4: '...s...ssssss...s...',
  5: '..ss...sesses...ss..',
  6: '..ss...ssssss...ss..',
  7: '..ss...ssmmss...ss..',
  8: '..ss....ssss....ss..',
  9: '..SSsSWWWWWWWWSsSS..',
  10: '...SssWWWWWWWWssS...',
  11: '....ssWWWWWWWWss....',
  12: '......WWWWWWWW......',
  13: '......WWWWWWWW......',
  14: '......WWWWWWWW......',
  15: '......WWWWWWWW......',
  16: '......bbbbbbbb......',
});

const MOJI_IDLE = [
  '....o.o.o.o.....',
  '...ooooooooo....',
  '..oOoooooOooo...',
  '..ooOsssssoOo...',
  '..ooseWsseWs....',
  '..oosssssssS....',
  '...ossmmmssS....',
  '....sssssss.....',
  '...WWWAsAWWW....',
  '..WWWAWbWAWWW...',
  '..WWWAWbWAWWW...',
  '..WWWWaAaWWWW...',
  '.sWWWWWbWWWWWs..',
  '.sWWWWWbWWWWWs..',
  '..WWWWWbWWWWW...',
  '..WWWWWWWWWWW...',
  '..WWWWWWWWWWW...',
  '....BBB.BBB.....',
  '....BBB.BBB.....',
  '....BBB.BBB.....',
  '....BBB.BBB.....',
  '....BBB.BBB.....',
  '...NNNN.NNNN....',
  '................',
];

const MOJI_GIVE = deriveFrame(MOJI_IDLE, {
  12: '.sWWWWWbWWWWWWss',
  13: '..WWWWWbWWWWW...',
});

const WINE_A = [
  '................',
  '.......DD.......',
  '.......vv.......',
  '.......GG.......',
  '......GGGG......',
  '......GGGG......',
  '.....GGGGGG.....',
  '.....eWGeWG.....',
  '.....GeGGeG.....',
  '.....rrrrrr.....',
  '.....ryyyyr.....',
  '.....rrrrrr.....',
  '.....GGGGGG.....',
  '.....DDDDDD.....',
  '.....N....N.....',
  '....NN...NN.....',
];
const WINE_B = deriveFrame(WINE_A, {
  14: '......N..N......',
  15: '.....NN.NN......',
});

const BEER_A = [
  '.......aa.......',
  '.......tt.......',
  '......tttt......',
  '......tttt......',
  '.....tttttt.....',
  '.....eWtteW.....',
  '.....tttttt.....',
  '.....yyyyyy.....',
  '.....yYYYYy.....',
  '.....yyyyyy.....',
  '.....tttttt.....',
  '.....tttttt.....',
  '.....TTTTTT.....',
  '......N..N......',
  '.....NN..NN.....',
  '................',
];
const BEER_B = deriveFrame(BEER_A, {
  13: '.....N....N.....',
  14: '....NN....NN....',
});

const FLYER_A = [
  '...W.W.W....W.W.W.........',
  '...WWWWWW..WWWWWW.........',
  '....WgWgWWWWgWgW..........',
  '......WWWWWWWW............',
  '.........WWWW.......PPP...',
  '......pppppppppppppPPePP..',
  '......ppppppppppppPPPWePP.',
  '......ppppppppppppPPPPPPP.',
  '......ppppppppppppPPPeePP.',
  '..ppp.PPPPPPPPPPPPPPPPPP..',
  '.ppppPpppp..........PPP...',
  '.pPppPpPppp...............',
  '.ppppPppppp...............',
  '..pppPppPpp...............',
  '......pppp................',
];
const FLYER_B = [
  '..........................',
  '..........................',
  '..........................',
  '..........................',
  '.WgWgWWWWWWWWWgWgW..PPP...',
  '..W.W.pppppppppppppPPePP..',
  '......ppppppppppppPPPWePP.',
  '......ppppppppppppPPPPPPP.',
  '......ppppppppppppPPPeePP.',
  '..ppp.PPPPPPPPPPPPPPPPPP..',
  '.ppppPpppp..........PPP...',
  '.pPppPpPppp...............',
  '.ppppPppppp...............',
  '..pppPppPpp...............',
  '......pppp................',
];

const PESTI_A = [
  '................',
  '.....kkkkkk.....',
  '....kkkkkkkk....',
  '....kssssssk....',
  '....seesseess...',
  '....sWsssWss....',
  '....ssmmmmss....',
  '.....ssssss.....',
  '..SsrrrrrrrrsS..',
  '.SssrrrrrrrrssS.',
  '.sssrrrrrrrrsss.',
  '.ss.rrrrrrrr.ss.',
  '.SS.rrrrrrrr.SS.',
  '....BBBBBBBB....',
  '....BBBBBBBB....',
  '....BBB..BBB....',
  '....sss..sss....',
  '...ssss..ssss...',
  '..sssss..sssss..',
  '..sssSs..sSsss..',
  '...ssss..ssss...',
  '....ss....ss....',
  '...NNNN..NNNN...',
  '...NNNN..NNNN...',
];
const PESTI_B = deriveFrame(PESTI_A, {
  15: '...BBB....BBB...',
  16: '..sss......sss..',
  17: '.ssss......ssss.',
  18: 'sssss......sssss',
  19: 'sssSs......sSsss',
  20: '.ssss......ssss.',
  21: '..ss........ss..',
  22: '.NNNN......NNNN.',
  23: '................',
});

const STECO_A = [
  '......BBBB......',
  '.....BBBBBB.....',
  '....BbbbbbbB....',
  '....ssssssss....',
  '....sWesWess....',
  '....ssssssss....',
  '....sssmmsss....',
  '.....ssssss.....',
  '......ssss......',
  '.....yyyyyy.....',
  '....yyyyyyyy....',
  '....syyyyyys....',
  '....syyyyyys....',
  '....s.yyyy.s....',
  '......yyyy......',
  '......LLLL......',
  '......L..L......',
  '......L..L......',
  '......L..L......',
  '......L..L......',
  '......L..L......',
  '......L..L......',
  '.....NN..NN.....',
  '................',
];
const STECO_B = deriveFrame(STECO_A, {
  19: '.....L....L.....',
  20: '.....L....L.....',
  21: '....L......L....',
  22: '...NN......NN...',
});
const STECO_SCREAM = deriveFrame(STECO_A, {
  4: '....seesesss....',
  5: '....ssmmmmss....',
  6: '....smRRRRms....',
  7: '....ssmmmmss....',
  10: '..s.yyyyyyyy.s..',
  11: '...syyyyyyyys...',
  12: '.....yyyyyy.....',
  13: '......yyyy......',
});

const BOSS_IDLE = [
  '........................',
  '........KKKKKKK.........',
  '.......KKKKKKKKK........',
  '......KKKKKKKKKKK.......',
  '......KKsssssssKK.......',
  '......KsssssssssK.......',
  '......ssWesssWess.......',
  '......sssssssssss.......',
  '......sssssSsssss.......',
  '......ssssmmmssss.......',
  '.......sssssssss........',
  '........sssssss.........',
  '.....rrrrrrrrrrrrr......',
  '....rrrrWrrrrrWrrrr.....',
  '...rrrrWWWrrrWWWrrrr....',
  '...rrrrrWrrrrrWrrrrr....',
  '...ssrrrrrrrrrrrrrss....',
  '...ssrWrWrWrWrWrWrss....',
  '...ss.rrrrrrrrrrr.ss....',
  '......rrrrrrrrrrr.......',
  '......jjjjjjjjjjj.......',
  '......jjjjjjjjjjj.......',
  '......jjjjj.jjjjj.......',
  '......jjjj...jjjj.......',
  '......jjjj...jjjj.......',
  '......jjjj...jjjj.......',
  '......jjjj...jjjj.......',
  '......jjjj...jjjj.......',
  '......jjjj...jjjj.......',
  '.....TTTTT...TTTTT......',
  '.....TTTTT...TTTTT......',
  '........................',
];
const BOSS_THROW = deriveFrame(BOSS_IDLE, {
  9: '......ssssmmmssss..ss...',
  10: '.......sssssssss...ss...',
  11: '........sssssss....ss...',
  12: '.....rrrrrrrrrrrrrrrr...',
  16: '...ssrrrrrrrrrrrrr......',
  17: '...ssrWrWrWrWrWrWr......',
  18: '...ss.rrrrrrrrrrr.......',
});
const BOSS_HURT = deriveFrame(BOSS_IDLE, {
  6: '......sseesssseess.......'.slice(0, 24),
  9: '......sssmmmmmsss.......',
});

const BEPPE = [
  '......c.c.c.....',
  '......ccccc.....',
  '.....kkkkkkk....',
  '.....ksssssk....',
  '.....sWesWes....',
  '.....sssssss....',
  '.....kmmmmmk....',
  '.....kkkkkkk....',
  '......kkkkk.....',
  '.....pppppppp...',
  '....sppppppppps.',
  '....sppPppPppps.',
  '....s.pppppp.s..',
  '.....pppppppp...',
  '....pppppppppp..',
  '....pPpppppPpp..',
  '...pppppppppppp.',
  '...pPppppPpppPp.',
  '...pppppppppppp.',
  '......s...s.....',
  '......s...s.....',
  '......S...S.....',
  '.....rr...rr....',
  '................',
];
const BEPPE_CHEER = deriveFrame(BEPPE, {
  9: '..s..pppppppp.s.',
  10: '..sspppppppppss.',
  11: '.....ppPppPpp...',
  12: '......pppppp....',
});

const PANETTONE_A = [
  '....XXXX....',
  '..XXxxxxXX..',
  '.XxxxxkxxxX.',
  '.XxkxxxxxxX.',
  'XxxxxxxkxxxX',
  'XXxxkxxxxxXX',
  '.YYYYYYYYYY.',
  '.ccYccYccYc.',
  '.ccYccYccYc.',
  '.ccYccYccYc.',
  '.ccYccYccYc.',
  '.ccYccYccYc.',
  '.ccYccYccYc.',
  '..YYYYYYYY..',
];
const PANETTONE_B = PANETTONE_A;

GB.SPRITES = {
  player: { frames: [PLAYER_IDLE, PLAYER_WALK1, PLAYER_WALK2, PLAYER_JUMP, PLAYER_DEAD] },
  // Variante in mutande: stesso disegno, palette diversa (gesso sempre in vista)
  player_undies: {
    frames: [PLAYER_IDLE, PLAYER_WALK1, PLAYER_WALK2, PLAYER_JUMP, PLAYER_DEAD],
    pal: { h: '#f2c9a5', H: '#d9a07c', j: '#e23b8a', l: '#f2c9a5', L: '#d9a07c' },
  },
  rizzu: { frames: [RIZZU_IDLE, RIZZU_FLEX] },
  moji: { frames: [MOJI_IDLE, MOJI_GIVE] },
  wine: { frames: [WINE_A, WINE_B] },
  beer: { frames: [BEER_A, BEER_B] },
  flyer: { frames: [FLYER_A, FLYER_B] },
  pesti: { frames: [PESTI_A, PESTI_B] },
  steco: { frames: [STECO_A, STECO_B, STECO_SCREAM] },
  boss: { frames: [BOSS_IDLE, BOSS_THROW, BOSS_HURT] },
  boss2: { frames: [BOSS_IDLE, BOSS_THROW, BOSS_HURT], pal: { r: '#7d2440', R: '#5a1a2e' } },
  boss3: { frames: [BOSS_IDLE, BOSS_THROW, BOSS_HURT], pal: { r: '#7a5230', W: '#c9a27a', j: '#4e3219' } },
  beppe: { frames: [BEPPE, BEPPE_CHEER] },
  panettone: { frames: [PANETTONE_A, PANETTONE_B] },
  ball: { frames: [[
    '...qqqqq...',
    '..qqqQqqq..',
    '.QqqqQqqqQ.',
    'qqQqqQqqQqq',
    'qqqQqQqQqqq',
    'QQQQQQQQQQQ',
    'qqqQqQqQqqq',
    'qqQqqQqqQqq',
    '.QqqqQqqqQ.',
    '..qqqQqqq..',
    '...qqqqq...',
  ]] },
  syringe: { frames: [[
    '...................',
    'aaa..WWWWWWWWW.....',
    'aaa.AWzzzzzzzWA....',
    'aaaAAWzzzzzzzWAaaaa',
    'aaa.AWzzzzzzzWA....',
    'aaa..WWWWWWWWW.....',
    '...................',
  ]] },
  heart: { frames: [[
    '.rrr.rrr.',
    'rrWrrrrrr',
    'rWrrrrrrr',
    'rrrrrrrrr',
    '.rrrrrrr.',
    '..rrrrr..',
    '...rrr...',
    '....r....',
  ]] },
  bottle: { frames: [[
    '...DD...',
    '...vv...',
    '...GG...',
    '..GGGG..',
    '..GGGG..',
    '..rrrr..',
    '..ryyr..',
    '..rrrr..',
    '..GGGG..',
    '..DDDD..',
  ]] },
  poop: { frames: [[
    '....u.....',
    '...uu.....',
    '..uUuu....',
    '..uuuuu...',
    '.uUuuuUu..',
    '.uuWeuWeu.',
    'uuuuuuuuuu',
    'uUuummuuUu',
    'uuuuuuuuuu',
    '.uuuuuuuu.',
  ]] },
  splash: { frames: [[
    '...V....',
    '..VVV...',
    '.VVVVV..',
    'VVVvVVV.',
    'VVvvvVV.',
    '.VVVVV..',
    '..VVV...',
    '........',
  ]] },
};

// Genera tutte le texture (salta quelle caricate da PNG via ASSETS).
GB.generateSprites = function (scene) {
  Object.keys(GB.SPRITES).forEach((key) => {
    if (scene.textures.exists(key)) return; // sostituita da immagine vera
    const def = GB.SPRITES[key];
    const pal = Object.assign({}, GB.PAL, def.pal || {});
    const h = def.frames[0].length, w = def.frames[0][0].length;
    const tex = scene.textures.createCanvas(key, w * def.frames.length, h);
    const ctx = tex.getContext();
    def.frames.forEach((rows, fi) => {
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const ch = row[x];
          if (ch === '.') continue;
          ctx.fillStyle = pal[ch] || '#ff00ff';
          ctx.fillRect(fi * w + x, y, 1, 1);
        }
      });
      // volume: luce dall'alto a sinistra, ombra in basso a destra (look più realistico)
      if (def.shade !== false) {
        const img = ctx.getImageData(fi * w, 0, w, h), d = img.data;
        const A = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
        const out = new Uint8ClampedArray(d);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          if (!d[i + 3]) continue;
          let f = 1 + 0.10 - 0.22 * (y / h);           // più chiaro in alto, più scuro in basso
          if (!A(x, y - 1)) f += 0.16;                   // bordo illuminato
          if (!A(x - 1, y)) f += 0.07;
          if (!A(x, y + 1)) f -= 0.18;                   // bordo in ombra
          if (!A(x + 1, y)) f -= 0.10;
          if (!A(x, y - 2) && A(x, y - 1)) f += 0.05;    // luce morbida sotto il bordo
          for (let k = 0; k < 3; k++) out[i + k] = Math.max(0, Math.min(255, d[i + k] * f + (f > 1 ? 10 * (f - 1) : 0)));
        }
        img.data.set(out);
        ctx.putImageData(img, fi * w, 0);
      }
      // contorno scuro di 1 pixel: look più pulito e moderno
      if (def.outline !== false) {
        const img = ctx.getImageData(fi * w, 0, w, h), d = img.data;
        const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
        ctx.fillStyle = GB.OUTLINE;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) ctx.fillRect(fi * w + x, y, 1, 1);
        }
      }
      tex.add(fi, 0, fi * w, 0, w, h);
    });
    tex.refresh();
  });
};
