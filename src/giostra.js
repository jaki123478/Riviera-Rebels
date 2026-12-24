// Giostra dei cavalli e fontana monumentale nei giardini: dove stanno, ingombri e regole del giro. Le forme stanno in lunapark.js, i movimenti in movimenti/.
import {statoGiostra} from './movimenti/giostra.js'
import {giocata} from './casino.js'
const PI2=Math.PI*2
/** centro dei due pezzi: il prato libero sta a (15, 9) dal centro del parco */
export const PRATO=[15,9]
export const GIOSTRA={parco:[-682,310],x:-667,z:319,raggio:5.5,costo:3,ciclo:80,sosta:16}
export const FONTANA={parco:[-434,434],x:-419,z:443,raggio:6.6}
/** parchi col prato occupato: qui niente tavoli da picnic in mezzo */
export const occupato=(u,v)=>[GIOSTRA,FONTANA].some(p=>p.parco[0]===u&&p.parco[1]===v)
/** come sopra, contando anche il parco giochi dei bambini: niente campo da bocce sotto */
export const pratoPieno=(u,v)=>occupato(u,v)||u===-310&&v===-682
/** un cerchio fatto di tre scatole, nelle misure che vuole solid.js (rispetto al prato) */
const cerchio=r=>[.35,.785,1.22].map(a=>({x:0,z:0,w:2*r*Math.cos(a),d:2*r*Math.sin(a)}))
export const ingombri=(u,v)=>GIOSTRA.parco[0]===u&&GIOSTRA.parco[1]===v?cerchio(GIOSTRA.raggio):FONTANA.parco[0]===u&&FONTANA.parco[1]===v?cerchio(FONTANA.raggio):[]

/** stato comune con la grafica: orologio, angolo, velocità, cavallo del giocatore (-1 nessuno) */
export const pista={t:0,giro:0,v:0,ferma:true,k:-1}
/** avanza la giostra */
export function gira(dt){pista.t+=dt;const s=statoGiostra(pista.t);pista.giro=s.giro;pista.v=s.v;pista.ferma=s.ferma}
/** secondi che mancano alla prossima fermata */
export const attesa=()=>Math.ceil(GIOSTRA.ciclo-pista.t%GIOSTRA.ciclo)
/** altezza del cavallo: su e giù tre volte a giro, dolce alla partenza e all'arrivo */
export const salto=q=>.24*Math.sin(pista.giro*3+q.fase)*Math.min(1,pista.v/.3)
/** cavallo q in metri di città: posto e direzione del muso */
export function dove(q){const A=q.a+pista.giro;return {x:GIOSTRA.x+q.r*Math.sin(A),z:GIOSTRA.z+q.r*Math.cos(A),a:Math.PI/2-A}}
/** punto d'azione attorno alla pedana, o null */
export const postoGiostra=s=>{const d=Math.hypot(s.x-GIOSTRA.x,s.z-GIOSTRA.z);if(d>GIOSTRA.raggio+2.2)return null;return pista.ferma?{act:'giostra',costo:GIOSTRA.costo,label:'Sali sulla giostra · '+GIOSTRA.costo+' CR',x:s.x,z:s.z}:{act:'giostra',aspetta:1,label:'La giostra si ferma tra '+attesa()+' s',x:s.x,z:s.z}}
/** si monta sul cavallo libero più vicino; si scende con E o quando la giostra si ferma */
export function monta(s,posti,{nap=()=>{},dopo=()=>{},liberi=()=>true}={}){
 const da={x:s.x,z:s.z,a:s.a};let k=0,m=1e9,fine=false,partita=false
 posti.forEach((q,i)=>{if(q.r<3||!liberi(i))return;const p=dove(q),d=Math.hypot(p.x-s.x,p.z-s.z);if(d<m){m=d;k=i}})
 const q=posti[k];pista.k=k;giocata.chi=s;s.armed=0;nap()
 pista.t=Math.floor(pista.t/GIOSTRA.ciclo)*GIOSTRA.ciclo+GIOSTRA.sosta-1.5;const via=pista.t
 const giu=()=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;pista.k=-1;s.x=da.x;s.z=da.z;s.a=s.look=da.a;s.tilt=0;dopo(pista.t-via>GIOSTRA.ciclo-GIOSTRA.sosta-2)}
 const act=s.act={kind:'relax',giostra:1,x:s.x,z:s.z,a:s.a,alto:1.8,siede:1,t:0,v:0,gesto:null,libero:true,ferma:giu,passo(dt){act.t+=dt;const p=dove(q);act.x=s.x=p.x;act.z=s.z=p.z;act.a=s.a=p.a;if(!pista.ferma)partita=true;if(partita&&pista.ferma||s.stars>1&&act.t>1)giu()}}
 {const p=dove(q);act.x=s.x=p.x;act.z=s.z=p.z;act.a=s.a=p.a;s.look=p.a-1.1;s.tilt=.12}
 return act
}
