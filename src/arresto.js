// Arresto: gli agenti ti corrono addosso, ti placcano, ti ammanettano e ti chiudono in cella al Commissariato.
// Si esce pagando la cauzione, consegnando la refurtiva, trattando con la guardia o scontando la pena. Solo logica.
import {places} from './town.js'
import {at} from './rooms.js'
import {goHome} from './crime.js'
import {esegui} from './gesti.js'
/** cella libera, in coordinate della stanza [profondità, lato] */
export const CELLA={d:[8.75,11.1],w:[-5.3,-2.45],letto:[10,-3.9],uscita:[2.6,.6]}
const BASE=[250,300,650,1300,2400,3900,6000,9000]
const tondo=n=>Math.max(0,Math.round(n/10)*10)
export const questura=()=>places.findIndex(p=>p.type==='police')
/** cauzione in crediti: cresce con le stelle e con quante volte ti hanno già preso */
export const cauzione=(stelle,volte=0)=>tondo(BASE[Math.max(0,Math.min(7,stelle))]*(1+Math.min(volte,6)*.12))
/** Ti hanno preso: mani dietro la schiena e manette. dopo() viene chiamata quando ti portano via. */
export function ammanetta(s,dopo){
 if(!s.parked&&s.vtype==='boat'){s.v=0;s.presa={o:null,stelle:Math.max(1,s.stars),refurtiva:Math.round(s.dirty||0)};s.armed=0;s.tell('FERMATO IN MARE DAI CARABINIERI',2.6);dopo();return}
 const vivi=s.officers.filter(o=>o.active&&!(o.down>0)).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))
 if(!s.parked){s.v=0;s.parked={x:s.x,z:s.z,a:s.a,v:0,turn:0,vx:0,boost:false,drift:false};s.look=s.a;s.x-=Math.cos(s.a)*2.1;s.z-=Math.sin(s.a)*2.1;s.doorAnim=null}
 s.presa={o:vivi[0]||null,stelle:Math.max(1,s.stars),refurtiva:Math.round(s.dirty||0)};s.armed=0;s.tumble=0;s.tell('SEI IN ARRESTO',2.6)
 esegui(s,[{dur:.2},{tipo:'manette',dur:2.7}],dopo)
}
/** Dalla strada alla cella: la refurtiva resta agli agenti, l'auto ti aspetta davanti al Commissariato */
export function incarcera(s,data){
 const c=s.presa,i=questura(),p=places[i],volte=data.arresti||0,[x,z]=at(p,...CELLA.letto)
 s.clearWanted('');goHome(s,true);s.dirty=0;s.presa=null;s.act=null
 s.parked={x:p.x,z:p.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false}
 s.x=x;s.z=z;s.a=s.look=p.dir>0?-Math.PI/2:Math.PI/2;s.v=s.walk=s.jump=0;s.inside=i;s.hp=Math.max(s.hp,60)
 data.arresti=volte+1
 return s.jail={stelle:c.stelle,intera:cauzione(c.stelle,volte),cauzione:cauzione(c.stelle,volte),refurtiva:c.refurtiva,pazienza:3,prima:volte<1,detto:c.refurtiva?'Bella serata, eh? La roba che avevi addosso ce l’abbiamo noi. Vediamo come ne esci.':'Mettiti comodo. Da qui si esce pagando, oppure aspettando.'}
}
/** resta dentro la cella, senza armi e senza guai */
export function custodia(s){
 const p=places[questura()],[ax,az]=at(p,CELLA.d[0],CELLA.w[0]),[bx,bz]=at(p,CELLA.d[1],CELLA.w[1]),c=(v,a,b)=>Math.min(Math.max(v,Math.min(a,b)),Math.max(a,b))
 s.x=c(s.x,ax,bx);s.z=c(s.z,az,bz);s.armed=s.stars=0;s.report=null
}
/** Consegna la refurtiva: vale più del suo prezzo, perché il caso si chiude. Restituisce vero se basta per uscire. */
export function consegna(J){
 const v=J.refurtiva;J.refurtiva=0;J.cauzione=tondo(J.cauzione-v*1.6);J.consegnata=v
 if(J.cauzione<=J.intera*.35){J.cauzione=0;J.detto='La merce torna al proprietario e il caso è chiuso. Puoi andare.';return true}
 J.detto='Apprezzo. Però non basta: la cauzione scende.';return false
}
/** Trattativa con la guardia: 0 offri metà, 1 dici chi compra la merce, 2 chiedi scusa. caso = numero 0..1 */
export function tratta(J,i,caso=Math.random()){
 if(J.pazienza<=0)return
 if(i===0){
  if(caso<.22+.2*(3-J.pazienza)+(J.stelle<3?.18:0)+(J.consegnata?.25:0)){J.cauzione=tondo(J.cauzione/2);J.pazienza=0;J.detto='Va bene, metà. Ma io non ti ho mai visto.'}
  else{J.pazienza--;J.detto=J.pazienza?'Metà? Mi prendi in giro? Riprova.':'Basta chiacchiere: paghi, oppure resti qui.'}
 }else if(i===1){
  if((J.refurtiva||J.consegnata)&&!J.soffiata){J.soffiata=true;J.cauzione=tondo(J.cauzione*.65);J.detto='Questo nome ci interessa. Ti tolgo qualcosa dalla cauzione.'}
  else{J.pazienza--;J.detto=J.soffiata?'Questa me l’hai già raccontata.':'Non hai niente che ci serva. Inventane un’altra.'}
 }else if(J.prima&&!J.scuse){J.scuse=true;J.cauzione=tondo(J.cauzione*.8);J.detto='È la prima volta… va bene, ti vengo incontro.'}
 else{J.pazienza--;J.detto=J.prima?'Le scuse le ho già sentite.':'Ti conosciamo bene, ormai. Le scuse non attaccano.'}
}
/** Fuori: sei nell'atrio del Commissariato, davanti alla porta */
export function libera(s){
 const p=places[questura()],[x,z]=at(p,...CELLA.uscita);s.jail=null;s.act=null;s.x=x;s.z=z;s.a=s.look=p.dir>0?-Math.PI/2:Math.PI/2;s.walk=0;s.armed=0
}
