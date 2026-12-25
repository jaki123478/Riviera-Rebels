// Marciapiedi e veicoli: chi è alto da terra ci sale, le auto normali salgono con un colpo, le sportive basse sbattono e si rovinano.
// Solo logica e misure: l'urto vero lo calcola free.js (ram), il disegno segue l'altezza del suolo.
import {contact} from './crash.js'
import {ground} from './solid.js'
import {gateway} from './distributori.js'
import {ANGOLO,SPIGOLI,SPIGOLO,quarto,suMarciapiede} from './incroci.js'
const D=124,XL=-7*D,N=-6*D,S=5*D,MEZZO=50,FASCIA=3
/** luce da terra in metri, dalle schede dei veicoli veri. Chi manca: sportiva se bassa di carrozzeria, vedi luce() */
export const LUCE={
 riviera:.12,rs07:.12,aventador:.12,agera:.1,miata:.135,p930:.12,m3gtr:.09,sc300:.14,delta:.14,r34:.14,rx7:.135,nsx:.135,testarossa:.13,s14:.135,xj220:.12,gallardo:.12,gtr:.11,sian:.11,
 gt3rs:.11,gt500:.13,laferrari:.11,huayra:.1,jesko:.1,f812:.125,pista:.115,chiron:.12,p1:.11,c8:.13,supra:.12,m4cs:.12,granturismo:.13,sl300:.135,lp400:.125,countach:.11,enzo:.1,stratos:.13,porsche:.12,audir8:.115,
 punto:.15,mercedes_e:.15,cinquecento:.16,m3e30:.145,logan:.165,mustang:.15,fastback:.15,e36:.145,dodge:.15,giulietta:.145,giulia:.145,golf:.15,nuova500:.145,scuola500:.145,rs6:.15,rs5:.145,model3:.145,challenger:.15,beetle:.16,ghost:.155,
 audiq7:.21,sprinter:.2,evoque:.21,classeg:.24,ducato:.19,trackhawk:.21,defender:.29,urus:.21,scaniar:.28,volvofh:.28,sway:.28
}
/** soglie: fino a BASSA il muso sbatte sul cordolo, da ALTA in su si sale senza danni; in mezzo si sale con un colpo */
export const SOGLIE={BASSA:.14,ALTA:.18}
/** luce da terra di quello che si guida: moto alte, auto senza scheda come le due di partenza (sportive) */
export const luce=(kind,tipo)=>tipo==='moto'?.19:LUCE[kind]??.12
export const classe=(kind,tipo)=>{const h=luce(kind,tipo);return h<=SOGLIE.BASSA?'bassa':h<SOGLIE.ALTA?'media':'alta'}
const lastra=(x,z,hw,hl,a=0)=>({x,z,hw,hl,a,m:1e9,vx:0,vz:0,w:0,mat:'cordolo'})
/** gli angoli tondi: spicchi di scatole tangenti al cordolo */
const curva=(L,...q)=>{for(const p of quarto(...q))L.push(lastra(p.x,p.z,p.hw,p.hl,p.a))}
/** i marciapiedi che il veicolo b può toccare: gli isolati e la fascia che gira attorno alla città */
function vicini(b){
 const r=Math.hypot(b.hl,b.hw),L=[]
 for(const u of new Set([-r,r].map(q=>Math.floor((b.x+q)/D)*D+D/2)))for(const v of new Set([-r,r].map(q=>Math.floor((b.z+q)/D)*D+D/2)))if(u>XL&&u<0&&v>N&&v<S){
  const k=MEZZO-ANGOLO,sx=b.x>u?1:-1,sz=b.z>v?1:-1;L.push(lastra(u,v,MEZZO,k),lastra(u,v,k,MEZZO))
  if(Math.abs(b.x-u)>k-r&&Math.abs(b.z-v)>k-r)curva(L,u+sx*k,v+sz*k,sx>0?sz>0?0:-Math.PI/2:sz>0?Math.PI/2:Math.PI,ANGOLO,2.5,-1)
 }
 const X=XL/2,Z=(N+S)/2,A=-XL/2-SPIGOLO.dentro,B=(S-N)/2-SPIGOLO.dentro
 for(const [x,z,a0] of SPIGOLI)if(Math.hypot(b.x-x,b.z-z)<40&&(b.x-x)*(x<XL/2?-1:1)>-r&&(b.z-z)*(z<Z?-1:1)>-r)curva(L,x,z,a0,SPIGOLO.cordolo,FASCIA,1,6)
 if(b.x>12-r&&b.x<18+r)L.push(lastra(12+FASCIA,Z,FASCIA,B));if(b.x<XL-12+r&&b.x>XL-18-r)L.push(lastra(XL-12-FASCIA,Z,FASCIA,B))
 if(b.z>S+12-r&&b.z<S+18+r)L.push(lastra(X,S+12+FASCIA,A,FASCIA));if(b.z<N-12+r&&b.z>N-18-r)L.push(lastra(X,N-12-FASCIA,A,FASCIA))
 return L
}
/** contatto col cordolo più profondo, o null. libero=true: qui non c'è gradino (passo carrabile, uscita, strada in piano) */
export function tocca(b){
 let t=null;for(const o of vicini(b)){const c=contact(b,o);if(c&&(!t||c.depth>t.c.depth))t={o,c}}
 if(!t)return null
 const {c}=t,p=(q)=>[c.px+c.nx*q,c.pz+c.nz*q]
 t.libero=gateway(...p(1))||ground(...p(.6))-ground(...p(-c.depth-.7))<.12
 return t
}
/**
 * Un passo di guida. s = simulazione, b = veicolo già spostato {x,z,a,hw,hl,vx,vz}, kind e tipo = cosa si guida.
 * Restituisce l'ostacolo da dare a ram() se il muso sbatte, altrimenti null; salendo e scendendo dà i colpi a s.
 */
export function cordolo(s,b,kind,tipo){
 const q=s.gradino??={su:null},t=tocca(b),c=classe(kind,tipo),fu=q.su
 // auto appena presa o spostata di colpo: se è già sul marciapiede ci resta finché scende
 if(fu==null||q.kind!==kind||Math.hypot(b.x-q.x,b.z-q.z)>3)q.su=!!t
 Object.assign(q,{kind,x:b.x,z:b.z})
 if(!t){q.su=q.dentro=false;return null}
 const dentro=suMarciapiede(b.x,b.z)
 if(q.su){
  // scende: la pancia delle basse gratta sullo spigolo
  if(q.dentro&&!dentro&&!t.libero){const v=Math.hypot(b.vx,b.vz);if(v>2){s.fx?.('cordolo');s.shock=Math.max(s.shock||0,Math.min(.16,.03+v*.006));if(c==='bassa'){s.fx?.('sfrega');s.wear?.(3+Math.min(9,v*.45))}}}
  q.dentro=dentro;return null
 }
 if(t.libero||t.c.depth>1.7){q.su=true;q.dentro=dentro;return null}
 if(c==='bassa'){if(!q.detto){q.detto=1;s.tell?.('AUTO BASSA · SUL MARCIAPIEDE SI SALE SOLO DAI PASSI CARRABILI',3)}return t.o}
 const v=Math.max(0,b.vx*t.c.nx+b.vz*t.c.nz),k=c==='alta'?.05:.2,f=1-k*Math.min(1,v/7)
 b.vx*=f;b.vz*=f;b.salito=true;q.su=true;q.dentro=dentro
 if(v>1){s.fx?.('cordolo');s.shock=Math.max(s.shock||0,c==='alta'?Math.min(.12,v*.009):Math.min(.3,.03+v*.02))}
 if(c==='media'&&v>8){s.wear?.(3+(v-8)*.7);if(s.tyres!=null)s.tyres=Math.max(1,s.tyres-(v-8)*.35)}
 return null
}
