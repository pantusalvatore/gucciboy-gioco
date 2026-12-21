// Carica i file di dati del gioco in un contesto Node (senza Phaser) per i test.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

module.exports = function load(files) {
  const ctx = { window: {}, console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of files) {
    const code = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    vm.runInContext(code, ctx, { filename: f });
  }
  return ctx.GB;
};
