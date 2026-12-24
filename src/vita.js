// Vita sul mare: dove stanno stormi, delfini e fuochi, e a che ora. Solo numeri: le forme stanno in marevivo.js, i movimenti di Qwen in movimenti/.
import {windsurf} from './movimenti/windsurf.js'
/** centro degli stormi, quanti animali, dove scoppiano i fuochi, orario dello spettacolo (ore), secondi di un giorno di gioco, un razzo ogni tot secondi, distanze oltre cui non si disegna */
export const VITA={stormi:[[60,-338],[74,70]],uccelli:14,delfini:4,fuochi:[215,-40],largo:2.1,basso:.8,schiva:15,ore:[22,24],giorno:480,razzo:1.7,vista:{uccelli:420,delfini:330}}
/** windsurf davanti alla spiaggia: angolo del percorso, quanti, secondi di un giro intero, distanza oltre cui non si disegnano */
export const SURF={x:111,z:-590,quanti:4,giro:(320+14*Math.PI)/6.5,vista:420}
/** posizione del windsurf k: tutti alla stessa velocità e ben distanziati, così non si toccano mai */
export const surfista=(k,t)=>windsurf(0,t+k*SURF.giro/SURF.quanti)
/** quanti razzi partono in tutto */
export const RAZZI=Math.floor((VITA.ore[1]-VITA.ore[0])/24*VITA.giorno/VITA.razzo)
/** secondi dall'inizio dello spettacolo (t = giorno di gioco, 0..1); dopo mezzanotte finiscono le ultime scintille. Fuori orario è negativo o oltre la fine */
export const spettacolo=t=>{const h=t%1*24;return ((h<1?h+24:h)-VITA.ore[0])/24*VITA.giorno}
/** legami con il gioco: botto(metri) quando scoppia un fuoco, natanti() = barche e nuotatori da cui i delfini si tengono sotto */
export const feste={botto:null,natanti:null}
/** un passo dell'immersione di un delfino (0 = nuota e salta, 1 = giù): va sotto se c'è una barca entro `VITA.schiva` metri */
export const immergi=(era,x,z,natanti,dt)=>{const giu=natanti.some(q=>Math.hypot(q.x-x,q.z-z)<VITA.schiva+(q.hl||0)+Math.abs(q.v||0));return Math.max(0,Math.min(1,era+(giu?dt*1.1:-dt*.5)))}
/** quota del delfino sul pelo dell'acqua: niente salti mentre è giù */
export const quotaDelfino=(y,giu)=>{const k=giu*giu*(3-2*giu);return y+(Math.min(y,-.6)-y)*k-2.6*k}
