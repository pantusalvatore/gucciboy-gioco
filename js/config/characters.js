// ============================================================
// PERSONAGGI, AIUTANTI, NEMICI, BOSS — battute e statistiche
// ============================================================
window.GB = window.GB || {};

GB.CHARACTERS = {
  player: {
    name: 'Gucciboy',
    // Battute gangster casuali (salto su nemico, power-up, ecc.)
    quotes: [
      'Gang!',
      'Aight, bet!',
      'Cut that sh*t out, bro!',
      'Shut yo bit** ass up!',
      'Pizza, pasta, panettone, ciaœ!',
    ],
    startQuotes: ['Aight, bet!', 'Gang!', 'Si mangia, bro.'],
    deathQuotes: ['La gamba... sempre la gamba!', 'Ahia, il gesso!', 'Stupido gesso!'],
    winQuote: 'Anche col gesso, sono il più forte!',
    ballQuote: 'Palla! Gang!',
    giantQuote: 'Sono un armadio, bro!',
    giantEndQuote: 'Uff... di nuovo piccolo.',
    undiesQuote: 'Ridammi i jeans, doc!',
    checkpointQuote: 'Pausa gesso.',
  },

  helpers: {
    rizzu: {
      name: 'RIZZU',
      hint: 'Psst, Gucciboy!',
      lines: ['Una punturina e diventi un armadio!', 'Fidati, è solo vitamina... credo.'],
      gives: 'giant',
    },
    moji: {
      name: 'MOJI',
      hint: 'Il dottore è qui!',
      lines: ['Ecco una vita in più!', 'Bit** ass, dammi i soldi per la visita!'],
      gives: 'life',
    },
  },

  enemies: {
    wine:   { name: 'Vino rosso', speed: 35, stompable: true, score: 1 },
    beer:   { name: 'Birretta', speed: 30, hopEveryMs: 1400, hop: 260, stompable: true },
    flyer:  { name: 'Cotechino volante', speed: 45, waveAmp: 18, waveHz: 0.6, stompable: true },
    pesti:  { name: 'PESTI', speed: 88, sight: 170, stompable: true, quote: 'PESTI!' },
    steco:  { name: 'STECOZZZZ', speed: 14, screamEveryMs: 3200, chargeMs: 900, waveSpeed: 85, waveLifeMs: 1500, scream: 'GNAAA!', stompable: true },
  },

  boss: {
    name: 'Lo Zio Astemio',
    quotes: {
      intro: 'Sono troppo responsabile!',
      phase2: 'Che sfigato!',
      phase3: 'Sentivo puzza di sfigato!',
      hit: ['Sono troppo responsabile!', 'Che sfigato!', 'Ahia!'],
      defeat: 'Va bene... salto il dolce.',
    },
  },

  princess: {
    name: 'Principessa Beppe Ribes',
    rescued: 'Mio eroe! Anche col gesso!',
    captive: 'Aiuto! Il pranzo si fredda!',
  },
};
