// Quante immagini al secondo disegnare. Su un monitor a 100, 144 o 240 Hz il gioco proverebbe a star dietro allo schermo e terrebbe la scheda video sempre al massimo:
// si disegna un giro ogni due o tre, sempre allo stesso intervallo, così il movimento resta regolare e il computer respira.
/** ms: intervallo voluto tra due immagini (flusso.js lo usa per giudicare se il computer fatica) */
export const ritmo={ms:16.7,hz:60}
export const RITMI={auto:'Equilibrata',max:'Massima, consuma di più',poco:'Risparmio'}
/** ogni quanti giri dello schermo disegnare, dato il ritmo del monitor */
export const divisore=(hz,modo)=>Math.max(1,modo==='max'?1:Math.round(hz/(modo==='poco'?30:60)))
const D=new Float32Array(64).fill(16.7);let giri=0,prima=0,ultimo=-1e9
/** t: istante dato dal browser; torna vero se questa volta si disegna. `sfondo`: la finestra non è quella in uso, basta metà */
export function tocca(t,modo,sfondo){
 const d=t-prima;prima=t;if(d>2&&d<60)D[giri++%64]=d
 // il ritmo del monitor è l'intervallo più corto che si ripete, non la media: i giri lenti sono colpa del gioco
 if(giri%16===0){const p=Float32Array.from(D).sort()[6];ritmo.hz=1000/p}
 const p=1000/ritmo.hz,n=divisore(ritmo.hz,modo)*(sfondo?2:1);ritmo.ms=p*n
 if(t-ultimo<p*(n-.5))return false
 ultimo=t;return true
}
