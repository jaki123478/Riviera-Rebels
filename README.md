# Riviera Rebels (Midnight Rebels)

Gioco 3D a mondo aperto ambientato in una riviera italiana inventata. Gira nel browser con Three.js: niente da installare per chi gioca.

**[Guarda il trailer](https://github.com/jaki123478/Riviera-Rebels/raw/main/gioco/trailer.mp4)** (52 secondi, girato dentro il gioco).

## Giocare

**[Scarica Midnight Rebels.html](https://github.com/jaki123478/Riviera-Rebels/raw/main/gioco/Midnight%20Rebels.html)** (155 MB): è il gioco completo in un solo file. Salvalo sul computer e aprilo in Chrome o Edge.

Funziona anche in Firefox, ma lì il primo avvio è più lungo e il gioco è meno fluido.
All'avvio ogni persona crea il proprio account di gioco (nome e password): soldi e progressi restano lì. Chi entra come ospite non salva.
Il primo clic o tasto accende l'audio. Se il PC fatica: Opzioni → Grafica → Leggera.

## Creare il gioco dal codice

Serve [Node.js](https://nodejs.org) 22 o più recente.

```
npm install
node build.mjs
```

Il risultato è `Midnight Rebels.html` nella cartella principale. La copia in `gioco/` è conservata con Git LFS.

## Comandi principali

| Azione | Tastiera | Controller |
|---|---|---|
| Muoversi, guidare | WASD o frecce | levetta sinistra, RT, LT |
| Entrare e uscire dal veicolo | E | Y |
| Interagire | F | LB |
| Visuale | C | RB, levetta destra per girare, R3 per ricentrare |
| Telefono | P | freccia su |
| Mappa | Tab | Select |
| Clacson | B | L3 |
| Radio | N | freccia sinistra |
| Rifornimento in auto | R | LB vicino alla pompa |
| Scavalcare un cancello, tuffarsi, uscire dall'acqua | F | LB |
| Nuotare | WASD, Maiusc per lo stile libero | levetta sinistra |
| Ballare al Disco Club, cambiare passo | F sulla pista | LB |
| Salire sulla ruota panoramica (10 CR), scendere | F, poi E | LB, poi Y |

I comandi giusti compaiono sullo schermo secondo quello che stai usando.

Attento ai marciapiedi: SUV, furgoni e moto ci salgono, le auto normali prendono un colpo, le sportive basse sbattono e si rovinano. Per loro ci sono i passi carrabili.

## Giocare online

1. Chi ospita apre `Avvia server online.cmd` e lascia aperta la finestra. Servono Node.js e il gioco già creato con `node build.mjs`.
2. La finestra mostra due indirizzi: uno per sé (`http://localhost:2567`) e uno per chi è sulla stessa rete.
3. Tutti aprono l'indirizzo nel browser, poi Gioca con amici.

Per giocare da reti diverse il server deve stare su un computer raggiungibile da Internet. La chat vocale richiede HTTPS (oppure `localhost`): senza, il browser blocca il microfono.

### Accesso con Google (facoltativo)

Crea un «ID client OAuth» di tipo applicazione web nella Google Cloud Console, aggiungi l'indirizzo del server tra le origini autorizzate e passalo al server nella variabile d'ambiente `GOOGLE_CLIENT_ID`. Non scriverlo nel codice. Senza, si entra come ospite.

## Prove

```
npm test
cd server
npm install
npm test
```

## Crediti

Modelli, texture e suoni di altri autori sono elencati in [CREDITI.md](CREDITI.md) con le loro licenze. Il codice è distribuito con la licenza in [LICENSE](LICENSE). I marchi citati appartengono ai rispettivi proprietari; questo progetto non è affiliato a loro.
