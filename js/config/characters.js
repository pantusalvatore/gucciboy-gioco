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
    deathQuotes: ['La gamba... sempre la gamba!', 'Ahia, la gamba!', 'Stupida gamba rotta!'],
    winQuote: 'Anche con la gamba rotta, sono il più forte!',
    ballQuote: 'Palla! Gang!',
    ballRainQuote: 'Venti palle, bro!',
    giantQuote: 'Sono un armadio, bro!',
    giantEndQuote: 'Uff... di nuovo piccolo.',
    undiesQuote: 'Ridammi i jeans, doc!',
    checkpointQuote: 'Pausa gamba.',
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
    wine:   { name: 'Vino rosso', speed: 26, stompable: true, score: 1 },
    beer:   { name: 'Birretta', speed: 24, hopEveryMs: 1800, hop: 220, stompable: true },
    flyer:  { name: 'Cotechino volante', speed: 34, waveAmp: 12, waveHz: 0.5, stompable: true },
    pesti:  { name: 'PESTI', speed: 68, sight: 150, stompable: true, quote: 'PESTI!' },
    steco:  { name: 'STECOZZZZ', speed: 12, screamEveryMs: 4200, chargeMs: 1300, waveSpeed: 70, waveLifeMs: 1100, scream: 'GNAAA!', stompable: true },
  },

  boss: {
    name: 'Lil Gioielliere',
    quotes: {
      intro: 'LECCO ALE, LECCO ALE, LECCO ALEEE!',
      phase2: 'Sei un molle del c***o!',
      phase3: 'Sentivo puzza di sfigato!',
      hit: ['Schifoso comasco!', 'Sei un molle del c***o!', 'LECCO ALE, LECCO ALE, LECCO ALEEE!', 'Sentivo puzza di sfigato!', 'Sono troppo responsabile!'],
      defeat: 'Va bene... a Mendrisio ci torno da solo.',
    },
  },

  princess: {
    name: 'Principessa Beppe Ribes',
    rescued: 'Mio eroe! Niente Mendrisio, si torna a pranzo!',
    captive: 'Aiuto! Non voglio andare a Mendrisio!',
  },
};
