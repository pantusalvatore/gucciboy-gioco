# Gucciboy Implementation Plan

**Goal:** platform 2D mobile-first in Phaser 3, no build. **Spec:** `docs/design.md`. Esecuzione: nativa, per tappe, commit a ogni tappa.

## File
- `index.html`, `css/style.css` — pagina, overlay rotazione, no zoom/scroll.
- `js/config/game.js` — costanti fisica/durate/testi/dedica. `js/config/characters.js` — battute, statistiche nemici/aiutanti/boss.
- `js/gfx/sprites.js` — pixel art da array → texture; `js/gfx/tiles.js` — tile e sfondi da canvas; registro `ASSETS`.
- `js/audio/audio.js` — `Sound.play(name)`, `Sound.music(theme)`, `Sound.toggleMute()`.
- `js/levels/*.js` — dati livello; `js/levels/builder.js` — `buildLevel(def) -> {w,h,grid,entities}`.
- `js/entities/*.js` — Player, Enemies, Helper, Boss, Ball.
- `js/scenes/*.js` — Boot, Menu, Story, Game, UI (HUD+touch), Pause, GameOver, Victory, Credits.
- `js/save.js` — `Save.get()`, `Save.unlock(n)`.
- `tests/levels.test.js` — Node: griglia valida, start/checkpoint/goal presenti, buche ≤ 4 tile.

## Tappe
1. Livello 1, Player (gesso), bottiglia di vino, touch, morte/checkpoint/traguardo. Test Node + browser 812×375.
2. Menu, storia, HUD, pausa, game over, vittoria, audio, salvataggio.
3. Muro speciale/palla, Rizzu/siringa, Moji/mutande, fumetti battute.
4. Birra, cotechino volante, Pesti, Stecozzzz, piattaforme mobili, spuntoni, livelli 2–4, segreti.
5. Boss 3 fasi + muro infinito, Beppe Ribes, crediti.

## Review Focus
- Multi-touch: tenere DESTRA e premere SALTA insieme, trascinare il pollice da sinistra a destra.
- Rotazione schermo a metà partita: ridimensionamento senza rompere HUD.
- Audio bloccato prima del primo tocco: nessun errore.
- Morte durante power-up: tutti i timer azzerati alla ripartenza.
- Caduta nel vuoto da gigante: muore comunque.
