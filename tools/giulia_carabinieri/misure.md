# Alfa Romeo Giulia dei Carabinieri

Modellata da zero in Blender sulle quattro viste della scheda (lato, fronte, dietro, alto). Nessun modello scaricato.

- `giulia.py`: carrozzeria, vetri, fari, fanali, tasche; `dettagli.py`: calandra, targhe, specchi, scarichi, ruote, barra, interni, unione ed esportazione; `anteprima.py`: viste di controllo.
- `scritte.mjs` disegna la livrea, `vernice.mjs` compone le tavole (vernice, fari, fanali, griglia, stemma).
- Volante (posti di controllo e inseguimenti): `blender -b --factory-startup --python giulia.py -- <gioco>/src/assets/cars/shop/pol_carabinieri.glb`
- Auto da guidare: lo stesso con `INTERO=1`, in `src/assets/cars/strada/giulia.glb`. Poi rifare `src/cabine/pelle.js` per `giulia`.
- Anteprime: aggiungere una cartella in fondo al comando e `VISTE=lato,fronte,dietro,tre,quarti,muso,coda`.

Misure: lunga 4,646 m, larga 1,86 (1,90 con gli specchi), alta 1,436. Assi a -1,558 e 1,375, raggio ruota 0,335. Linee porta in `src/fessure.js`, abitacolo in `src/cabine/misure.js`.
