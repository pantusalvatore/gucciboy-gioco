# Le avventure di Gucciboy: il pranzo della vigilia

Platform 2D per il browser del telefono (in orizzontale, comandi touch). Regalo di Natale per Franzo.
Tutto è generato via codice: personaggi, scenari, font, musiche e suoni. Le uniche immagini sono le icone dell'app in `icons/`.

## Giocare
- **Telefono**: apri il link e gira il telefono in orizzontale. Sotto a sinistra ci sono le frecce, sotto a destra SALTA e LANCIA. Il pulsante "Schermo intero" del menu funziona su Android (su iPhone, da Safari: Condividi → "Aggiungi alla schermata Home").
- **PC**: frecce o A/D per muoversi, Spazio/Z/↑ per saltare, X/J per lanciare, P o Esc per la pausa, M per il muto.
- Serve la connessione solo la prima volta: poi il gioco funziona anche senza internet (vedi "App da installare").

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

## App da installare
Il gioco è una web app: dal link pubblicato si installa come un'app, con icona e a tutto schermo.
- **iPhone**: apri il link in Safari → Condividi → "Aggiungi alla schermata Home".
- **Android**: apri il link in Chrome → menu ⋮ → "Installa app" (o "Aggiungi a schermata Home").

Dopo il primo avvio con internet funziona anche offline. Serve un link `https` (Netlify e GitHub Pages lo sono).

| File | A cosa serve |
|---|---|
| `manifest.webmanifest` | nome, icona, schermo intero e orientamento orizzontale |
| `sw.js` | salva i file del gioco per giocare senza internet; con internet carica sempre l'ultima versione |
| `icons/` | icone dell'app |
| `js/vendor/phaser.min.js` | Phaser 3.80.1, copiato qui per non dipendere da internet |

**Aggiungere un file al gioco**: inseriscilo anche nell'elenco `FILES` di `sw.js` (i test lo controllano).

**Rigenerare le icone** (se cambi l'aspetto di Gucciboy), con il server locale acceso sulla porta 8765:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --window-size=512,512 --virtual-time-budget=3000 --screenshot="$PWD/icons/icon-512.png" http://127.0.0.1:8765/tools/icon.html
```

poi `sips -z 192 192 icons/icon-512.png --out icons/icon-192.png`, e lo stesso con 180 (`apple-touch-icon.png`) e 32 (`favicon-32.png`).
