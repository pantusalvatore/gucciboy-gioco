# Le avventure di Gucciboy: il pranzo della vigilia

Platform 2D per il browser del telefono (in orizzontale, comandi touch). Regalo di Natale per Franzo.
Tutto è generato via codice: grafica pixel art, font, musiche e suoni. Non ci sono file immagine o audio.

## Giocare
- **Telefono**: apri il link e gira il telefono in orizzontale. Sotto a sinistra ci sono le frecce, sotto a destra SALTA e LANCIA. Il pulsante "Schermo intero" del menu funziona su Android (su iPhone, da Safari: Condividi → "Aggiungi alla schermata Home").
- **PC**: frecce o A/D per muoversi, Spazio/Z/↑ per saltare, X/J per lanciare, P o Esc per la pausa, M per il muto.
- Serve la connessione la prima volta, perché Phaser arriva da CDN (vedi "Offline").

## Provarlo sul computer
Aprire `index.html` con doppio clic di solito funziona. Se il browser fa storie, avvia un piccolo server dalla cartella:

```bash
python3 -m http.server 8000
```

e apri http://localhost:8000.

## Pubblicarlo con un link
**Netlify Drop** (il modo più semplice): vai su https://app.netlify.com/drop e trascina l'intera cartella del gioco. Ti dà subito un link da mandare.

**GitHub Pages**: crea un repository, carica questi file, poi Settings → Pages → "Deploy from a branch" → `main` / root. Il link sarà `https://<utente>.github.io/<repository>/`.

## Modificare il gioco
| Cosa | Dove |
|---|---|
| Dedica finale, titolo, crediti, durate, fisica | `js/config/game.js` |
| Battute di Gucciboy, aiutanti, nemici, boss | `js/config/characters.js` |
| Livelli (terreno, buche, nemici, monete, segreti) | `js/levels/level1.js` … `level5.js` |
| Testi della storia iniziale | `js/scenes/story.js` (`GB.STORY`) |
| Sprite pixel art | `js/gfx/sprites.js` |
| Musiche | `js/audio/audio.js` (`GB.SONGS`) |

**Sostituire uno sprite con un'immagine vera**: metti il PNG in `assets/` e aggiungi una riga a `GB.CONFIG.ASSETS.images` in `js/config/game.js`, ad esempio
`player: { url: 'assets/player.png', frameWidth: 16, frameHeight: 24 }`. I frame devono avere lo stesso ordine e la stessa misura di quelli disegnati in `sprites.js`.

## Blocchi
- **Mattoni arancioni**: colpiti di testa da sotto si rompono e danno 1 panettone.
- **Pacchi regalo**: a ogni testata danno un panettone (alcuni ne contengono più d'uno), poi diventano grigi.
- **Muro viola**: contiene la palla da basket.

## Regole dei power-up
- **Palla da basket** (muro speciale viola): 10 secondi di lanci. Se la riprendi, il timer riparte da 10.
- **Siringa di Rizzu**: 10 secondi da gigante. Uccidi toccando e sei immune a tutto tranne che alle cadute nel vuoto. Ha la precedenza: mentre sei gigante il timer della palla va in pausa e non puoi lanciare.
- **Moji il medico**: +1 vita, ma resti in mutande per 10 secondi (cambia solo l'aspetto e i nemici ti prendono in giro). Si somma a tutto.
- **Boss, fase 3**: il muro infinito dà palle illimitate senza timer.
- Morendo si perdono tutti i power-up e si riparte dal checkpoint. Contro il boss si riparte dall'inizio della fase raggiunta.

## Test
```bash
node --test tests/*.test.js
```
I test controllano che gli sprite siano ben formati e che ogni livello sia completabile: buche saltabili o coperte da piattaforme, gradini non troppo alti, partenza, checkpoint e traguardo appoggiati a terra.

## Offline
Scarica https://cdn.jsdelivr.net/npm/phaser@3.80.1/dist/phaser.min.js in `js/lib/` e cambia lo `src` dello script in `index.html`.
