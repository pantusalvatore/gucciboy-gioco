// ============================================================
// CONFIGURAZIONE GENERALE — modifica qui testi, fisica e durate
// ============================================================
window.GB = window.GB || {};

GB.CONFIG = {
  TILE: 16,
  VIEW_H: 240,       // altezza interna del gioco in pixel (15 tile)
  ROWS: 15,
  GRAVITY: 900,
  BAR: 30,            // altezza della barra in alto (contatori e dialoghi), fuori dal campo di gioco
  RES: 3,            // risoluzione interna: 3 pixel veri per ogni pixel logico (grafica in alta definizione)
  HR: 4,             // pixel per unità degli sprite in alta definizione
  ZOOM: 1.3,          // ingrandimento della telecamera in gioco (personaggi e oggetti più grandi)
  DEBUG: false,

  PLAYER: {
    speed: 110,          // velocità normale
    accel: 1100,
    airAccel: 800,
    jump: 400,           // salto (più alto: arriva comodo sui blocchi)
    jumpCut: 0.45,       // rilasciando SALTA presto il salto è più basso
    stompBounce: 280,
    coyoteMs: 140,       // si può saltare ancora per un attimo dopo il bordo
    bufferMs: 170,       // un tocco di SALTA poco prima di atterrare vale
    lives: 5,
    maxLives: 9,
    spawnInvulnMs: 2000,
  },

  POWER: {
    ballMs: 10000,       // durata palla da basket
    giantMs: 10000,      // durata siringa (gigante)
    undiesMs: 10000,     // durata mutande
    giantScale: 2,
    ballSpeed: 250,
    ballCooldownMs: 260,
    ballRainCooldownMs: 150, // palle regalate dal boss: si tira più svelti
    ballRain: 20,            // palle da basket per ogni schiacciata su Lil Gioielliere
    maxBalls: 3,
    ballRainMax: 8,
  },

  BOSS: {
    hpPerPhase: 6,       // colpi per fase (3 fasi)
    phases: 3,
  },

  TEXT: {
    title: 'Le avventure di Gucciboy',
    subtitle: 'il pranzo della vigilia',
    // Dedica finale: cambiala come vuoi
    dedication: 'Buon Natale, Franzo! Guarisci presto!',
    dedicationSub: 'Con affetto, dai tuoi amici',
    credits: [
      'Un gioco fatto a mano per Gucciboy',
      'Grafica, musica e gamba rotta: originali',
      'Nessuna gamba è stata maltrattata',
      '(tranne una)',
    ],
  },

  // Per sostituire uno sprite generato con un'immagine vera:
  //   'player': { url: 'assets/player.png', frameWidth: 16, frameHeight: 24 }
  // Le chiavi sono quelle definite in js/gfx/sprites.js (stesse dimensioni dei frame).
  ASSETS: {
    images: {},
  },
};
