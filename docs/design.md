# Le avventure di Gucciboy: il pranzo della vigilia — Design

## Intento
Regalo di Natale comico per Franzo ("Gucciboy", gamba ingessata). Platform 2D orizzontale,
giocabile dal browser del telefono tramite link. Tutto originale (grafica, nomi, musiche).

## Approcci considerati
1. **Phaser 3 da CDN, script classici, niente build** (scelto): apri `index.html` o pubblica la cartella.
2. Canvas puro senza engine: più leggero ma fisica/collisioni/scale da riscrivere.
3. Phaser + bundler (Vite): più ordinato ma richiede build, contro il requisito.

## Decisioni
- Risoluzione interna alta 240 px, larghezza adattata al rapporto dello schermo (FIT). In verticale: overlay "ruota il telefono".
- Sprite pixel-art generati da array di stringhe (personaggi) e canvas (tile/sfondi) in `js/gfx/`.
  Registro texture: se `ASSETS.images[chiave]` è definito si carica un PNG al posto del generato.
- Livelli come dati (segmenti di terreno, buche, piattaforme, entità) in `js/levels/`. Test Node controlla buche saltabili.
- Ogni colpo senza power-up = vita persa, ripartenza dal checkpoint. 0 vite = game over, il livello riparte con 3 vite.
- Power-up:
  - Palla da basket (muro speciale): 10 s di lanci. Ripresa = timer a 10.
  - Siringa (Rizzu) = GIGANTE 10 s: invincibile, uccide al tocco, muore solo cadendo. Ha priorità:
    il timer palla va in pausa e non si lancia finché si è giganti.
  - Moji: +1 vita, e 10 s in mutande (solo estetica + gag, si somma a tutto).
- Boss: 30 colpi (3 fasi × 10), muro infinito nella fase 3 (palle senza timer).
- Battute in `js/config/characters.js`. Tre battute con insulti (razziale/omofobo) sostituite su richiesta approvata.
- Salvataggio del livello sbloccato in localStorage.
- Audio Web Audio: musiche chiptune originali per tema, effetti, mute; sblocco al primo tocco.
