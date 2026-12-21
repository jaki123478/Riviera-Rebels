**NON FERMARTI MAI finché TUTTA la lista non è completata e verificata. Quando finisci un punto, passa subito al successivo senza aspettare l'utente.**

**Dopo ogni punto esegui `anteprima.cmd`: fa la build e apre il gioco, così l'utente vede i progressi.**

**RISPONDI SEMPRE IN ITALIANO. Quando l'utente ti scrive, rispondi prima a lui, poi continua il lavoro.**

# Istruzioni per Qwen Code — Midnight Rebels / Riviera Rebels

Gioco 3D in Three.js 0.180, raggruppato da esbuild in un solo file `Midnight Rebels.html`.
Rispondi in italiano.

## Come lavorare
- Prima di ogni passo, scrivi all'utente in italiano, in frasi chiare e brevi:
  - cosa stai per fare e perché;
  - dopo, cosa hai fatto e cosa hai verificato.
  Non mostrare solo codice.
- In chat rispondi all'utente in italiano, con testo normale e semplice.
  Niente blocchi di codice, salvo quando servono davvero. Il codice va nei file, non in chat.
- Tieni una lista di cosa è fatto e cosa manca, e aggiornala a ogni punto.
- Dopo ogni punto: build, controllo che non ci siano errori, poi passa al successivo.
- Non fermarti finché TUTTI i punti della lista "Da completare" non sono fatti e verificati, cioè finché il gioco non è completo al 100%.
  Fermati prima solo se ti serve una cosa che solo l'utente può fare (login, file da scaricare); in quel caso chiedila chiaramente.

## Autovalutazione obbligatoria
- Dopo ogni punto, datti un voto da 0 a 100 e scrivilo all'utente, con il motivo.
- Sotto 100 riprendi lo stesso punto e lo migliori finché non arriva a 100 e lode.
- Non fermarti mai finché il gioco non è completamente giocabile al 100%, senza glitch.
- Tutto deve restare in 3D realistico, con Three.js. Non uscire mai dal 3D: niente versioni 2D, niente scene piatte, niente sostituzioni con cubi o grafica semplificata.
- Niente stile low-poly, cioè forme squadrate a pochi poligoni. Usa modelli dettagliati, texture PBR, luci e ombre realistiche, come in un gioco moderno.

## Build
```
$env:Path="C:\Users\Jaki1\tools\node-v24.19.0-win-x64;$env:Path"; node build.mjs
```
Dopo la build copia `Midnight Rebels.html` sul Desktop.

## Regole
- Modifica i file in UTF-8 senza BOM.
- Mantieni separati:
  - `createGiuliettaPolizia`;
  - la fisica di drift (`src/free.js`);
  - gli stati IN_CAR / EXITING / ON_FOOT / ENTERING;
  - la camera.
- La polizia arriva SOLO per crimini veri (rapine, colpi agli NPC), scende dall'auto e spara, e non sperona il giocatore.
- Non mettere chiavi API né dati personali nel codice.
- Il gioco deve restare apribile con doppio clic: niente Vite, niente server.

## Da completare, in ordine
1. Auto diverse: BMW, Porsche, Audi, Fiat e altre nel traffico e nel garage, non solo Ferrari.
   - Per ora sono modelli procedurali in `src/render.js` (funzione `coupe`) e `src/realcar.js`.
   - I GLB veri si mettono in `src/assets/` se l'utente li fornisce.
2. La camera non deve entrare nei palazzi: raycast dalla macchina alla camera contro gli edifici.
3. Gestire `webglcontextlost` / `webglcontextrestored` sul canvas.
4. Meteo: pioggia e neve, con l'asfalto bagnato già presente in `src/light.js`.
5. Mappa più grande (`src/town.js`, `src/world.js`).
6. Edifici in cui entrare, arredati e segnati sulla minimappa.
7. Più missioni e rapine.
8. Personaggi migliori: pedoni realistici e vari (`src/human.js`), animazioni, reazioni, dialoghi.
9. Open world completo e giocabile al 100%: tutto collegato, senza errori in console e senza blocchi, dall'intro alla fine.
