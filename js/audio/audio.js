// ============================================================
// AUDIO — chiptune sintetizzato con Web Audio API (tutto originale).
// Si attiva al primo tocco (regola dei browser mobili).
// ============================================================
window.GB = window.GB || {};

GB.SONGS = {
  // Ogni nota = un ottavo. '-' = pausa. Batteria: k cassa, s rullante, h charleston.
  menu: { bpm: 112, lead: 'E5 - D5 C5 D5 - G4 - C5 - E5 G5 A5 - G5 - F5 - E5 D5 E5 - C5 - D5 - - - - - - -',
    bass: 'C3 - G3 - C3 - G3 - A2 - E3 - A2 - E3 - F2 - C3 - F2 - C3 - G2 - D3 - G2 - D3 -', drums: 'k...h...s...h...' },
  prato: { bpm: 140, lead: 'C5 E5 G5 E5 F5 A5 G5 - E5 G5 C6 G5 A5 F5 G5 - C5 E5 G5 E5 F5 A5 G5 E5 D5 F5 E5 D5 C5 - - -',
    bass: 'C3 - G2 - F2 - G2 - C3 - E3 - F3 - G3 - C3 - G2 - F2 - G2 - G2 - G2 - C3 - - -', drums: 'k.h.s.h.k.h.s.hh' },
  cucina: { bpm: 160, lead: 'A4 C5 E5 C5 A4 C5 E5 A5 G5 E5 C5 E5 G5 - - - F5 A5 C6 A5 F5 A5 G5 F5 E5 D5 C5 B4 A4 - - -',
    bass: 'A2 - E3 - A2 - E3 - C3 - G3 - C3 - G3 - F2 - C3 - F2 - C3 - E3 - E2 - A2 - - -', drums: 'k.hks.h.k.hks.h.' },
  salotto: { bpm: 124, lead: 'G4 - B4 D5 G5 - F#5 E5 D5 - B4 G4 A4 - - - C5 - E5 G5 C6 - B5 A5 G5 - E5 C5 D5 - - -',
    bass: 'G2 - D3 - G2 - D3 - G2 - D3 - D2 - A2 - C3 - G3 - C3 - G3 - D3 - A2 - D3 - - -', drums: 'k...h.h.s...h.h.' },
  cantina: { bpm: 132, lead: 'E4 - G4 - B4 - A4 G4 F#4 - E4 - D#4 - - - E4 - G4 - C5 - B4 A4 B4 - G4 - E4 - - -',
    bass: 'E2 E2 - E2 E2 - E2 - C2 C2 - C2 B1 - B1 - E2 E2 - E2 C2 - C2 - B1 B1 - B1 E2 - - -', drums: 'k..hs..hk.khs..h' },
  boss: { bpm: 172, lead: 'E5 E5 - E5 D5 E5 G5 - E5 E5 - E5 D5 C5 B4 - A4 A4 - C5 E5 - D5 C5 B4 - G#4 - B4 - E5 -',
    bass: 'A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 F2 F3 F2 F3 G2 G3 G2 G3 G2 G3 G2 G3 E2 E3 E2 E3 E2 E3 E2 E3', drums: 'k.hsk.hsk.hsk.ss' },
  victory: { bpm: 120, lead: 'C5 E5 G5 C6 - G5 E5 G5 A5 - F5 A5 C6 - - - D5 F5 A5 D6 - C6 B5 A5 G5 - - - C6 - - -',
    bass: 'C3 - G3 - C3 - G3 - F2 - C3 - F2 - C3 - D3 - A3 - G2 - D3 - C3 - G3 - C3 - - -', drums: 'k...h...s...h...' },
};

GB.Sound = (function () {
  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  let muted = false;
  try { muted = localStorage.getItem('gucciboy-mute') === '1'; } catch (e) { /* storage non disponibile */ }
  let song = null, songName = null, step = 0, nextTime = 0, timer = null;

  function freq(n) {
    const m = /^([A-G]#?)(\d)$/.exec(n);
    if (!m) return 0;
    const midi = (parseInt(m[2], 10) + 1) * 12 + NOTE[m[1]];
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function unlock() {
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = muted ? 0 : 0.6; master.connect(ctx.destination);
        musicBus = ctx.createGain(); musicBus.gain.value = 0.35; musicBus.connect(master);
        sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        document.addEventListener('visibilitychange', () => {
          if (!ctx) return;
          if (document.hidden) ctx.suspend(); else ctx.resume();
        });
      }
      if (ctx.state === 'suspended') ctx.resume();
      if (songName && !timer) startScheduler();
    } catch (e) { /* audio non disponibile: il gioco va avanti in silenzio */ }
  }

  function tone(o) {
    if (!ctx) return;
    const t = o.when || ctx.currentTime;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + o.dur);
    if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = o.f * 0.06; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + o.dur); }
    const v = o.vol === undefined ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    osc.connect(g); g.connect(o.dest || sfxBus);
    osc.start(t); osc.stop(t + o.dur + 0.02);
  }

  function noise(o) {
    if (!ctx) return;
    const t = o.when || ctx.currentTime;
    const src = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    src.buffer = noiseBuf; f.type = o.filter || 'lowpass'; f.frequency.value = o.freq || 3000;
    g.gain.setValueAtTime(o.vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
    src.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    src.start(t); src.stop(t + o.dur + 0.02);
  }

  function arp(notes, gap, type, vol) {
    if (!ctx) return;
    notes.forEach((n, i) => tone({ f: freq(n), dur: gap * 1.6, type: type || 'square', vol: vol || 0.2, when: ctx.currentTime + i * gap }));
  }

  const SFX = {
    jump: () => tone({ f: 280, f2: 620, dur: 0.14, vol: 0.18 }),
    coin: () => { tone({ f: 988, dur: 0.06, vol: 0.15 }); tone({ f: 1319, dur: 0.22, vol: 0.15, when: ctx.currentTime + 0.06 }); },
    stomp: () => { tone({ f: 260, f2: 70, dur: 0.15, vol: 0.3 }); noise({ dur: 0.08, vol: 0.2, freq: 1500 }); },
    throw: () => tone({ f: 700, f2: 220, dur: 0.12, type: 'triangle', vol: 0.3 }),
    bounce: () => tone({ f: 180, f2: 120, dur: 0.06, type: 'triangle', vol: 0.15 }),
    bump: () => tone({ f: 160, f2: 90, dur: 0.08, vol: 0.2 }),
    break: () => { noise({ dur: 0.25, vol: 0.4, freq: 2500 }); tone({ f: 200, f2: 60, dur: 0.2, vol: 0.2 }); },
    power: () => arp(['C5', 'E5', 'G5', 'C6', 'E6', 'G6'], 0.06),
    giant: () => { arp(['C3', 'G3', 'C4', 'G4', 'C5'], 0.09, 'sawtooth', 0.18); },
    shrink: () => arp(['C5', 'G4', 'C4', 'G3'], 0.08, 'square', 0.15),
    oneup: () => arp(['E5', 'G5', 'E6', 'C6', 'D6', 'G6'], 0.08),
    hurt: () => tone({ f: 400, f2: 100, dur: 0.3, type: 'sawtooth', vol: 0.25 }),
    die: () => arp(['B4', 'F5', 'F5', 'F5', 'E5', 'D5', 'C5', 'G4', 'E4', 'C4'], 0.11, 'square', 0.2),
    gameover: () => arp(['G4', 'F4', 'E4', 'D4', 'C4', 'C3'], 0.22, 'triangle', 0.3),
    flag: () => arp(['G4', 'C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'], 0.07),
    checkpoint: () => arp(['C5', 'G5', 'C6'], 0.08, 'triangle', 0.25),
    charge: () => tone({ f: 180, f2: 900, dur: 0.85, vol: 0.12, vib: 18 }),
    gnaaa: () => { tone({ f: 190, f2: 120, dur: 0.6, type: 'sawtooth', vol: 0.35, vib: 22 }); tone({ f: 285, f2: 170, dur: 0.6, type: 'square', vol: 0.12, vib: 22 }); noise({ dur: 0.5, vol: 0.12, freq: 1800 }); },
    pesti: () => arp(['D4', 'D4', 'A4'], 0.1, 'sawtooth', 0.2),
    bosshit: () => { tone({ f: 120, f2: 60, dur: 0.2, type: 'square', vol: 0.35 }); noise({ dur: 0.12, vol: 0.3, freq: 1200 }); },
    bossthrow: () => tone({ f: 500, f2: 900, dur: 0.15, type: 'triangle', vol: 0.2 }),
    splat: () => { noise({ dur: 0.2, vol: 0.3, freq: 800 }); tone({ f: 120, f2: 50, dur: 0.15, vol: 0.2 }); },
    whistle: () => { tone({ f: 900, f2: 1900, dur: 0.22, type: 'sine', vol: 0.2 }); tone({ f: 700, f2: 1500, dur: 0.35, type: 'sine', vol: 0.2, when: ctx.currentTime + 0.3 }); },
    blip: () => tone({ f: 450 + Math.random() * 300, dur: 0.04, vol: 0.08 }),
    select: () => tone({ f: 660, f2: 990, dur: 0.08, vol: 0.15 }),
    pause: () => arp(['E5', 'C5'], 0.08, 'square', 0.15),
    gift: () => { tone({ f: 1046, dur: 0.1, vol: 0.12 }); },
  };

  function play(name) { if (!ctx || muted) return; const fn = SFX[name]; if (fn) { try { fn(); } catch (e) { /* ignora */ } } }

  // ---------- Musica ----------
  function parse(str) { return str.trim().split(/\s+/); }
  function startScheduler() {
    if (!ctx || !song) return;
    nextTime = ctx.currentTime + 0.05;
    clearInterval(timer);
    timer = setInterval(schedule, 25);
  }
  function schedule() {
    if (!ctx || !song) return;
    const stepDur = 60 / song.bpm / 2;
    while (nextTime < ctx.currentTime + 0.12) {
      const L = song.lead[step % song.lead.length], B = song.bass[step % song.bass.length], D = song.drums[step % song.drums.length];
      if (L && L !== '-') tone({ f: freq(L), dur: stepDur * 0.9, type: 'square', vol: 0.11, when: nextTime, dest: musicBus });
      if (B && B !== '-') tone({ f: freq(B), dur: stepDur * 0.95, type: 'triangle', vol: 0.3, when: nextTime, dest: musicBus });
      if (D === 'k') tone({ f: 140, f2: 40, dur: 0.12, type: 'sine', vol: 0.45, when: nextTime, dest: musicBus });
      if (D === 's') noise({ dur: 0.1, vol: 0.18, freq: 4000, when: nextTime, dest: musicBus });
      if (D === 'h') noise({ dur: 0.03, vol: 0.06, freq: 9000, filter: 'highpass', when: nextTime, dest: musicBus });
      nextTime += stepDur;
      step++;
      if (song.once && step >= song.lead.length) { stopMusic(); return; }
    }
  }
  function music(name, opts) {
    if (songName === name && timer) return;
    stopMusic();
    const s = GB.SONGS[name];
    if (!s) return;
    songName = name;
    song = { bpm: s.bpm, lead: parse(s.lead), bass: parse(s.bass), drums: s.drums.split(''), once: opts && opts.once };
    step = 0;
    if (ctx) startScheduler();
  }
  function stopMusic() { clearInterval(timer); timer = null; songName = null; song = null; }

  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('gucciboy-mute', m ? '1' : '0'); } catch (e) { /* ignora */ }
    if (master) master.gain.value = m ? 0 : 0.6;
  }

  return {
    unlock, play, music, stopMusic,
    toggleMute() { setMuted(!muted); return muted; },
    isMuted: () => muted,
    // Per i test automatici
    _state: () => ({ hasCtx: !!ctx, state: ctx && ctx.state, songName }),
  };
})();
