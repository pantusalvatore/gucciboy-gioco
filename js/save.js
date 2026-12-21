// Salvataggio del livello raggiunto (localStorage).
window.GB = window.GB || {};

GB.Save = (function () {
  const KEY = 'gucciboy-save-v1';
  function read() {
    try { return Object.assign({ unlocked: 1, best: 0 }, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch (e) { return { unlocked: 1, best: 0 }; }
  }
  function write(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage pieno o bloccato */ } }
  return {
    get: read,
    unlock(level) { const d = read(); if (level > d.unlocked) { d.unlocked = level; write(d); } },
    setBest(coins) { const d = read(); if (coins > d.best) { d.best = coins; write(d); } },
    reset() { write({ unlocked: 1, best: 0 }); },
  };
})();
