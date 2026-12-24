// Aquiloni e altalene: dove stanno e come si muovono, solo numeri. Curve di GLM (movimenti/), misure e corpo delle persone di Claude; la grafica è in aquiloni.js e altalene.js.
import {aquilone} from './movimenti/aquilone.js'
import {altalena} from './movimenti/altalena.js'
import {quotaBaia} from './baia.js'
const {sin,cos,max,min,atan2,PI}=Math
/** dove stanno le due persone, chi sono e i colori del telo dal muso alla coda */
export const AQUILONI=[
 {x:61,z:-495,chi:'male_adult_10',tinte:[0xe23a2e,0xf6a21c,0xf7e04a,0x2f9fd8]},
 {x:57.5,z:-670,chi:'female_adult_14',tinte:[0x7a3fc4,0xe0418f,0xf6f2ea,0x1fa79a]}]
/** mano destra rispetto ai piedi: avanti, a destra, altezza */
const MANO=[.4,.13,1.3],SFASA=61
/** punti dell'aquilone k in metri di città al secondo t: attacco p, filo dalla mano, coda, giro e inclinazione, verso di chi lo tiene */
export function volo(k,t,vento=.4){
 const A=AQUILONI[k],q=aquilone(t+k*SFASA,max(0,min(1,vento))),gy=quotaBaia(A.x,A.z),W=([x,y,z])=>[A.x-x,gy+y,A.z-z]
 // la persona guarda verso l'aquilone; i piedi restano fermi
 const a=-PI/2-.35*atan2(q.z,q.x),f=[sin(a),-cos(a)],r=[cos(a),sin(a)],mano=[A.x+f[0]*MANO[0]+r[0]*MANO[1],gy+MANO[2],A.z+f[1]*MANO[0]+r[1]*MANO[1]],d=[mano[0]-A.x,mano[2]-A.z]
 return {p:W([q.x,q.y,q.z]),filo:q.filo.map((v,i)=>{const w=W(v),s=1-i/8;return [w[0]+d[0]*s,w[1],w[2]+d[1]*s]}),coda:q.coda.map(W),rollio:q.rollio,beccheggio:q.beccheggio,a,f,r,mano,gy}
}
/** altalena di ferro dei giardini: posto rispetto al centro del parco, perno, lunghezza delle corde, mezza distanza fra le corde */
export const FERRO={x:24.6,z:-37,y:.34,perno:2.3,lunga:1.81,corde:.225,sedili:[-.725,.725]}
/** corpo di chi sta seduto: P perno [x,y,z], lunga e corde come sopra, suolo; guarda verso −z */
export function seduta(P,lunga,corde,suolo,t,i){
 const {angolo:o,gambe,busto}=altalena(t,i),s=sin(o),c=cos(o),W=(giu,av,l=0)=>[P[0]+l,P[1]-c*giu+s*av,P[2]-s*giu-c*av]
 const anca=W(lunga-.115,-.03),fi=o+gambe+.12,piede=l=>{const g=W(lunga-.1,.41,l);return [g[0],g[1]-.41*cos(fi),g[2]-.41*sin(fi)]}
 return {o,x:anca[0],z:anca[2],A:{giu:1,seat:anca[1]-suolo-.012,f:-.6*o+busto,r:0,km:[1,1],piano:[1,1],mani:[-1,1].map(l=>W(lunga-.68,.03,l*corde)),piedi:[-1,1].map(l=>piede(l*.1))}}
}
