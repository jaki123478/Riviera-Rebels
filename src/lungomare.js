// Lungomare: la terrazza sul mare con la ruota panoramica e i lampioni in ghisa sui pilastrini della balaustra. Solo misure, ingombri e regole; le forme stanno in salalungomare.js.
import {SPIGOLO} from './incroci.js'
import {VARCHI} from './baia.js'
import {JETTY} from './rides.js'
import {giocata} from './casino.js'
const N=-744,S=620,PI2=Math.PI*2
/** terrazza sul mare: x0..x1, z0..z1; `varco` = tratto di balaustra aperto per entrarci */
export const TERRAZZA={x0:18,x1:39,z0:-197,z1:-171,varco:[-187,-181]}
/** ruota: centro alla base, prezzo del giro, dove si sale; guarda la strada (fronte verso ovest) */
export const RUOTA={x:32,z:-184,costo:10,giro:240,salita:{x:24.6,z:-183},piedi:[31.05,-184,5.55,8.1]}
/** punto d'azione davanti ai gradini della ruota, o null */
export const postoRuota=s=>Math.hypot(s.x-RUOTA.salita.x,s.z-RUOTA.salita.z)<2.4?POSTO:null
const POSTO={act:'ruota',costo:RUOTA.costo,label:'Sali sulla ruota · '+RUOTA.costo+' CR',x:RUOTA.salita.x,z:RUOTA.salita.z}
/** qui si cammina: varco, bordo del molo e terrazza */
export const suTerrazza=(x,z)=>x>14&&x<TERRAZZA.x1-.35&&z>TERRAZZA.z0+.35&&z<TERRAZZA.z1-.35
/** davanti all'ingresso il marciapiede resta libero */
export const ingresso=(x,z)=>x>11&&x<16&&z>TERRAZZA.varco[0]-.6&&z<TERRAZZA.varco[1]+.6
/** ingombri: `m(x,z,semix,semiz,chi)`; le auto e le barche non entrano, a piedi si passa dal varco */
export function terrazzaSolids(m){
 const {x0,x1,z0,z1,varco:[a,b]}=TERRAZZA,cx=(x0+x1)/2,cz=(z0+z1)/2,hx=(x1-x0)/2,hz=(z1-z0)/2
 m(17.74,cz,3,hz,'car');m(cx,cz,hx,hz,'car')
 m(15,(z0+a)/2,.28,(a-z0)/2,'foot');m(15,(b+z1)/2,.28,(z1-b)/2,'foot');for(const z of [a,b])m(15,z,.32,.32,'foot')
 m(x1,cz,.28,hz,'foot');for(const z of [z0,z1])m((x0+x1)/2-1.5,z,hx+1.5,.28,'foot')
 m(...RUOTA.piedi)
}
/** lampioni: uno ogni quattro pilastrini (24 m), mai nei varchi né sul pontile */
let fila=null
export function lampioni(){
 if(!fila){fila=[];for(let z=N-13+12;z<S;z+=24)if(z>N+SPIGOLO.dentro+1&&z<S-SPIGOLO.dentro-1&&!VARCHI.some(([p,q])=>z>p+1&&z<q-1)&&Math.abs(z-JETTY.z)>1)fila.push(z)}
 return fila
}

// ---- il giro ----
/** stato comune con la grafica: angolo della ruota, velocità (1 = lenta), cabina del giocatore (-1 nessuna), da dove è partito */
export const corsa={phi:0,vel:1,k:-1,da:0}
const NC=24,delta=a=>Math.atan2(Math.sin(a),Math.cos(a))
/** la cabina più vicina al punto più basso */
export function inBasso(phi){let k=0,m=9;for(let i=0;i<NC;i++){const d=Math.abs(delta(i*PI2/NC+phi));if(d<m){m=d;k=i}}return k}
/** la ruota gira sempre; con il giocatore a bordo va tre volte più svelta */
export function gira(dt){corsa.vel+=((corsa.k<0?1:3)-corsa.vel)*(1-Math.exp(-dt*.8));corsa.phi+=dt*corsa.vel*PI2/RUOTA.giro}
/** si sale: la visuale resta libera dentro la cabina; si scende con E, a giro finito o se arriva la polizia */
export function sali(s,{nap=()=>{},dopo=()=>{}}={}){
 const {x,z}=RUOTA.salita,a=-Math.PI/2;let fine=false
 corsa.k=inBasso(corsa.phi);corsa.da=corsa.phi;s.armed=0;nap()
 const giu=()=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;corsa.k=-1;giocata.occhio=giocata.vista=null;s.x=x-3;s.z=z;s.a=s.look=a;s.tilt=0;dopo(corsa.phi-corsa.da>5.9)}
 const act=s.act={kind:'relax',ruota:1,x,z,a,alto:.47,siede:1,t:0,v:0,gesto:null,libero:true,ferma:giu,passo(dt){act.t+=dt;s.x=x;s.z=z;s.a=a;if(corsa.phi-corsa.da>=PI2||s.stars>1&&act.t>1)giu()}}
 s.x=x;s.z=z;s.a=s.look=a;s.tilt=0;return act
}
