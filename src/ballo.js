// Chi balla, a tempo con la musica: gli ospiti del locale e chi gioca. I passi (solo numeri) sono in passidisco.js.
import {BALLI,miscela} from './passidisco.js'
export const BPM=124
/** battito della musica: lo aggiorna musicadisco.js quando suona, altrimenti va con il tempo del gioco */
export const battito={b:0,suona:false}
const FERMO={x:0,z:0,A:{seat:.93,f:0,r:0,mani:[[-.25,.84,-.06],[.25,.84,-.06]],piedi:[[-.1,.1,0],[.1,.1,0]],km:[0,0],piano:[1,1]}}
/** dalle misure del corpo (x destra, y su, −z avanti) alla città */
function mondo(p,x,z,a,y,e=1){
 const g=a-(p.a||0),c=Math.cos(g),s=Math.sin(g),f=v=>[x+v[0]*c-v[2]*s,y+v[1],z+v[0]*s+v[2]*c],[X,,Z]=f([p.x,0,p.z])
 return {x:X,z:Z,a:g,A:{...p.A,giu:e,mani:p.A.mani.map(f),piedi:p.A.piedi.map(f)}}
}
/** un ospite: q = {h,x,z,a,mac:{ballo,seme}} */
export function ballaOspite(q,dt){
 const {ballo,seme}=q.mac,s=q.h.style,G=mondo(BALLI[ballo].f(battito.b+Math.floor(seme*4)*4,seme),q.x,q.z,q.a,s.suolo||.28)
 s.talk=0;s.gesto=null;s.auto=G.A;q.h.pose(G.x,G.z,G.a,0,0,dt)
}
const SCELTA=['passo','dito','rullo','salto','spalle','onda','giro','twist','charleston']
/** chi gioca comincia a ballare; cambia() passa al passo dopo, muoversi smette */
export function balla(s,{x,z,a},{detto=()=>{},premio=()=>{}}={}){
 let n=Math.floor(Math.random()*SCELTA.length),conta=0
 const act=s.act={kind:'ballo',ballo:SCELTA[n],prima:null,mix:1,x,z,a,t:0,v:0,e:0,libero:true,gesto:null,
  ferma(){act.via=1},
  cambia(){if(act.mix<1)return;act.prima=act.ballo;n=(n+1)%SCELTA.length;act.ballo=SCELTA[n];act.mix=0;detto(BALLI[act.ballo].nome)},
  passo(dt){act.t+=dt;act.e=act.via?act.e-dt/.4:Math.min(1,act.e+dt/.6);if(act.mix<1)act.mix=Math.min(1,act.mix+dt/.8);s.x=x;s.z=z;s.a=a;if(s.stars>1)act.via=1
   if(act.t>10*(conta+1)){conta++;premio(conta);act.cambia()}
   if(act.via&&act.e<=0&&s.act===act)s.act=null}}
 detto(BALLI[act.ballo].nome)
}
/** posa di chi gioca, nello stesso formato della palestra */
export function posaBallo(act){
 const l=k=>k*k*(3-2*k);let p=BALLI[act.ballo].f(battito.b,.5);if(act.prima&&act.mix<1)p=miscela(BALLI[act.prima].f(battito.b,.5),p,l(act.mix))
 const e=l(Math.max(0,Math.min(1,act.e)));if(e<1)p=miscela(FERMO,p,e);return mondo(p,act.x,act.z,act.a,.28,e)
}
