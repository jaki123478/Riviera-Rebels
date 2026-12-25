// Soccorsi: l'ambulanza del 118 raccoglie i feriti, l'autopompa dei Vigili del Fuoco spegne le auto in fiamme. Solo logica.
import {clamp,delta} from './race.js'
import {near as solids} from './solid.js'
import {drive,arrive,dismiss} from './pattuglia.js'
import {roads,along,roadAt,inCountry} from './hills.js'
import {soccorso} from './movimenti/soccorso.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
const dist=(a,x,z)=>Math.hypot(a.x-x,a.z-z),dolce=(t,a,b)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)},gira=(a,b,k)=>a+delta(b,a)*k
/** valori di gioco: distanze in metri, tempi in secondi, costo della visita in crediti */
export const SOCCORSI={vede:115,strada:24,attesa:3.2,pausa:[22,40],rinuncia:70,visita:60,cura:60,bagna:6.2,feriti:.4,stelle:3}
/** i due mezzi, con misure e massa vere */
export const varo=()=>[
 {id:50,tipo:'ambulanza',corpo:{hw:1.02,hl:3,m:3600},stacco:9.5},
 {id:51,tipo:'pompieri',corpo:{hw:1.28,hl:4.2,m:13500},stacco:13.5},
 {id:52,tipo:'carro',corpo:{hw:1.24,hl:4.1,m:9500},stacco:11.5}
].map(u=>({...u,active:false,fase:'libera',x:0,z:0,a:0,v:0,turn:0,t:0,prossima:12,gente:[],bersaglio:null,sirena:false,rampa:0,carica:0,caricato:false}))
/** punto della carreggiata davanti a (x,z) e il verso della strada; null se la strada è troppo lontana */
export function strada(x,z){
 if(inCountry(x)){const r=roadAt(x,z);if(!r||r.d>SOCCORSI.strada)return null;const q=along(roads[r.road],r.s);return {x:q.x,z:q.z,a:q.a,corsia:1.6}}
 const gx=clamp(Math.round(x/D),-7,0)*D,gz=clamp(Math.round(z/D),-6,5)*D,q=Math.abs(x-gx)<=Math.abs(z-gz)?{x:gx,z:clamp(z,N,S),a:0,corsia:3.2}:{x:clamp(x,XL,0),z:gz,a:Math.PI/2,corsia:3.2}
 return Math.hypot(q.x-x,q.z-z)>SOCCORSI.strada?null:q
}
/** dove si ferma il mezzo: nella sua corsia, qualche metro prima di chi ha bisogno */
export function sosta(u,o,libero=()=>true){
 const q=strada(o.x,o.z);if(!q)return null
 const f=[Math.sin(q.a),-Math.cos(q.a)],lato=(u.x-q.x)*f[0]+(u.z-q.z)*f[1]<0?-1:1,h=lato>0?q.a+Math.PI:q.a
 let p=null;for(const d of [0,4,8,12]){const k=lato*(u.stacco+d);p={x:q.x+f[0]*k+Math.cos(h)*q.corsia,z:q.z+f[1]*k+Math.sin(h)*q.corsia,a:h};if(libero(p.x,p.z))break}
 return p
}
const vivo=(u,o,s)=>o&&(u.tipo==='ambulanza'?o===u.tu||o.down>0&&o.placed!==false:u.tipo==='carro'?(o===u.tua?s&&(s.carHp??100)<=0&&!!s.parked&&!s.parked.nascosta:(o.ko||o.burnt)&&!o.rimosso&&!o.gone):o===u.tua||o.burn>0||o.burnt)
const passo=u=>{if(u.tipo==='carro')return 1;const t=u.t,L=u.via.tutto*1.5;return u.tipo==='ambulanza'?t>5&&t<11?Math.min(1,2.3*6/L):t>22&&t<29?Math.min(1,2.1*7/L):1:t>3.2&&t<8?Math.min(1,2.7*4.8/L):t>19&&t<24.5?Math.min(1,2.4*5.5/L):1}
/** cerca chi ha bisogno: un ferito a terra da qualche secondo, un'auto che brucia o già bruciata, un relitto da rimuovere */
function cerca(s,u){
 let b=null,bd=SOCCORSI.vede
 if(u.tipo==='ambulanza'){
  for(const p of s.peds){if(!(p.down>0)||!p.placed||!(p.dead||p.grave)||p.preso||p.aTerra<SOCCORSI.attesa)continue;const d=dist(s,p.x,p.z);if(d<bd&&strada(p.x,p.z)){bd=d;b=p}}
 }else if(u.tipo==='carro'){
  if((s.carHp??100)<=0&&s.parked&&!s.parked.nascosta&&s.time-(s.guastoT||0)>=2.2&&strada(s.parked.x,s.parked.z))return s.parked
  for(const t of [...s.traffic,...s.cops]){if(!(t.ko||t.burnt)||t.burn>0||(t.burnt&&!t.spento)||t.rimosso||t.gone||t.active===false)continue;const d=dist(s,t.x,t.z);if(d<bd&&strada(t.x,t.z)){bd=d;b=t}}
 }else for(const t of [...s.traffic,...s.cops]){if(!(t.burnt||t.burn>0)||t.spento||t.active===false)continue;const d=dist(s,t.x,t.z);if(d<bd&&strada(t.x,t.z)){bd=d;b=t}}
 return b
}
/** strada a piedi dal retro del mezzo fino a (x,z), girando attorno alla carrozzeria */
export function giro(u,x,z,r0=u.corpo.hl+1.4){
 const s=Math.sin(u.a),c=Math.cos(u.a),pf=(x-u.x)*s-(z-u.z)*c,pr=(x-u.x)*c+(z-u.z)*s,W=u.corpo.hw+1.05,L=u.corpo.hl+1,P=(f,r)=>[u.x+s*f+c*r,u.z-c*f+s*r]
 const pieno=l=>[-L,0,L].reduce((n,f)=>n+solids(...P(f,l*W),.5,'car').length,0);let l=pr<0?-1:1;if(pieno(l)>pieno(-l)&&Math.abs(pr)<W)l=-l
 const via=[P(-r0,0)];if(pf>-L+.4)via.push(P(-L,l*W));if(pf>L)via.push(P(L,l*W));via.push([x,z])
 const lung=[0];for(let i=1;i<via.length;i++)lung.push(lung[i-1]+Math.hypot(via[i][0]-via[i-1][0],via[i][1]-via[i-1][1]))
 return {via,lung,tutto:lung.at(-1),lato:l}
}
/** posizione a metà strada k (0..1) */
export function lungo(g,k){const q=clamp(k,0,1)*g.tutto;let i=1;while(i<g.lung.length-1&&g.lung[i]<q)i++;const l=g.lung[i]-g.lung[i-1]||1,m=(q-g.lung[i-1])/l,a=g.via[i-1],b=g.via[i];return [a[0]+(b[0]-a[0])*m,a[1]+(b[1]-a[1])*m]}
const verso=(g,k)=>{const h=Math.min(.12,1/g.tutto),a=lungo(g,k-h),b=lungo(g,k+h);return Math.atan2(b[0]-a[0],a[1]-b[1])}
/** prepara la scena quando il mezzo è fermo */
function prepara(s,u){
 const o=u.bersaglio;u.t=0;u.fatto=false
 if(u.tipo==='ambulanza'){
  if(o===s){const d=dist(u,s.x,s.z)||1;u.via=giro(u,s.x+(u.x-s.x)/d*.95,s.z+(u.z-s.z)/d*.95);u.corpoA=0;return}
  // la barella si affianca al corpo dal lato del mezzo
  const k=(o.fallDir||1)*.85,cx=o.x-Math.sin(o.a)*k,cz=o.z+Math.cos(o.a)*k,ax=Math.atan2(cx-o.x,o.z-cz),px=Math.cos(ax),pz=Math.sin(ax),l=(u.x-cx)*px+(u.z-cz)*pz<0?-1:1
  u.steso={x:o.x,z:o.z,cx,cz,a:ax,l,px,pz};u.via=giro(u,cx+px*l*1.08,cz+pz*l*1.08)
 }else if(u.tipo==='carro'){
  u.rampa=0;u.carica=0;u.caricato=false
  const d=dist(u,o.x,o.z)||1,k=Math.min(d-1,2.6);u.via=giro(u,o.x+(u.x-o.x)/d*k,o.z+(u.z-o.z)/d*k,u.corpo.hl+1.2)
 }else{
  const d=dist(u,o.x,o.z)||1,k=Math.min(d-1,SOCCORSI.bagna);u.via=giro(u,o.x+(u.x-o.x)/d*k,o.z+(u.z-o.z)/d*k,-1.2)
  const s1=Math.sin(u.a),c1=Math.cos(u.a);u.pannello=[u.x-s1*2.2+c1*u.via.lato*(u.corpo.hw+.55),u.z+c1*2.2+s1*u.via.lato*(u.corpo.hw+.55)]
  // la manichetta parte dal pannello laterale
  u.via.via[0]=u.pannello.slice();u.via.lung=[0];for(let i=1;i<u.via.via.length;i++)u.via.lung.push(u.via.lung[i-1]+Math.hypot(u.via.via[i][0]-u.via.via[i-1][0],u.via.via[i][1]-u.via.via[i-1][1]));u.via.tutto=u.via.lung.at(-1)
 }
}
/** tempi dei Vigili del Fuoco: scendono, vanno verso il fuoco, aprono l'acqua, rientrano */
export const spegne=t=>({giu:dolce(t,.3,3.2)-dolce(t,24.5,27.4),va:dolce(t,3.2,8)-dolce(t,19,24.5),acqua:t>8.3&&t<18?Math.min(1,(t-8.3)*1.6,(18-t)*1.6):0,fine:t>=28?1:0})
const metti=(g,x,z,a,dt,posa)=>{const d=g.x==null?0:Math.hypot(x-g.x,z-g.z);g.v=dt>0?g.v*.6+Math.min(4,d/dt)*.4:0;if(g.v<.06)g.v=0;g.x=x;g.z=z;g.a=a;g.posa=posa}
/** un passo della scena dell'ambulanza: barella, soccorritori e ferito */
function ambulanza(s,u,dt){
 const m=soccorso(u.t),g=u.via,sn=Math.sin(u.a),cs=Math.cos(u.a),o=u.bersaglio,W=u.corpo.hw,gente=u.gente,visita=o===s
 u.porte=m.porte
 const k=m.cammina,torna=u.t>18,[bx,bz]=lungo(g,k);let ba=k<.02?u.a:gira(u.a,verso(g,k),dolce(k,.02,.14));if(u.steso){const e=Math.cos(delta(u.steso.a,ba))<0?u.steso.a+Math.PI:u.steso.a;ba=gira(ba,e,dolce(k,.86,1))}
 u.barella=visita?null:{x:bx,z:bz,a:ba,fuori:m.fuori,gambe:m.gambe}
 const f=[Math.sin(ba),-Math.cos(ba)],fronte=torna?ba+Math.PI:ba
 for(let i=0;i<2;i++){
  const p=gente[i]??={v:0},l=i?1:-1,porta=[u.x+sn*1.75+cs*l*(W+.55),u.z-cs*1.75+sn*l*(W+.55)],dietro=[u.x-sn*(3.25)+cs*l*(W+.35),u.z+cs*3.25+sn*l*(W+.35)]
  // attorno alla barella: uno davanti e uno dietro; in una visita cammina soltanto il medico
  let x,z,a=fronte,posa=''
  if(visita){if(i){x=dietro[0];z=dietro[1];a=u.a+Math.PI}else{x=bx;z=bz;a=k>.97?Math.atan2(s.x-x,z-s.z):torna?verso(g,k)+Math.PI:verso(g,k);if(m.cura>.3)posa='cura'}}
  else{
   const q=i?1.42:-1.42;x=bx+f[0]*q;z=bz+f[1]*q;if(m.fuori>.6&&(torna?i:!i))posa='spinge'
   if(m.giu>0&&u.steso){const e=u.steso,h=i?-.5:.62,w=-e.l*.64,X=e.cx+Math.sin(e.a)*h*.7+e.px*w,Z=e.cz-Math.cos(e.a)*h*.7+e.pz*w,z0=dolce(m.giu,0,1);x+=(X-x)*z0;z+=(Z-z)*z0;if(z0>.5){a=Math.atan2(e.cx-x,z-e.cz);posa=m.cura>.2||m.paziente<1&&m.giu>.9?'cura':''}}
  }
  // dalla cabina al retro all'inizio, e ritorno alla fine
  const in1=dolce(u.t,3.3,4.8),in2=dolce(u.t,32.4,33.6),k1=dolce(u.t,.4,3.4),k2=dolce(u.t,33.6,35.4);
  if(u.t<4.8){const X=porta[0]+(dietro[0]-porta[0])*k1,Z=porta[1]+(dietro[1]-porta[1])*k1;x=X+(x-X)*in1;z=Z+(z-Z)*in1;if(in1<.9){a=k1<1?u.a+Math.PI:Math.atan2(x-X||cs*-l,-(z-Z)||-sn*-l);posa=''}}
  else if(u.t>32.4){x+=(dietro[0]-x)*in2;z+=(dietro[1]-z)*in2;x+=(porta[0]-x)*k2;z+=(porta[1]-z)*k2;a=u.a;posa=''}
  metti(p,x,z,a,dt,posa);p.fuori=u.t>.4&&u.t<35.4
 }
 if(visita){if(!u.fatto&&u.t>14.4){u.fatto=true;if(dist(s,...lungo(g,1))<4){s.hp=Math.min(100,s.hp+SOCCORSI.cura);s.tell('118 · MEDICATO, ORA STAI MEGLIO',2.6);s.fx('lap')}else s.tell('118 · NON ERI PIÙ LÌ',2)}}
 else if(vivo(u,o,s)){
  // il ferito passa da terra alla barella e poi sale a bordo con lei
  const e=u.steso,q=m.paziente;o.kx=o.kz=o.up=0;o.a+=0
  if(q>0){
   const ca=Math.cos(delta(e.a,ba))<0?ba+Math.PI:ba,X=bx-Math.sin(ca)*.85,Z=bz+Math.cos(ca)*.85,su=(o.fallDir||1)>0?Math.PI:0;o.x=e.x+(X-e.x)*q;o.z=e.z+(Z-e.z)*q;o.a=ca+su;o.y=.8*q;o.composto=q
   if(u.t>18.5){const d=m.fuori<1?1-m.fuori:0;o.x+=sn*2.9*d;o.z-=cs*2.9*d;o.y+=.12*d}
   if(u.t>=33.4&&!u.fatto){u.fatto=true;Object.assign(o,{down:0,dead:false,grave:false,preso:null,placed:false,composto:0,y:0,x:9000,z:9000});if(dist(s,u.x,u.z)<70)s.tell('118 · FERITO A BORDO, SI CORRE IN OSPEDALE',2.4)}
  }
 }
 return m.fine
}
/** un passo della scena dei pompieri: manichetta, getto e fuoco che si spegne */
function pompieri(s,u,dt){
 const m=spegne(u.t),g=u.via,o=u.bersaglio,[x,z]=lungo(g,m.va),sn=Math.sin(u.a),cs=Math.cos(u.a),l=g.lato,porta=[u.x+sn*2.6+cs*l*(u.corpo.hw+.6),u.z-cs*2.6+sn*l*(u.corpo.hw+.6)]
 const [A,B]=[u.gente[0]??={v:0},u.gente[1]??={v:0}],p=u.pannello,torna=u.t>18
 metti(A,porta[0]+(x-porta[0])*m.giu,porta[1]+(z-porta[1])*m.giu,m.va>.97?Math.atan2(o.x-x,z-o.z):m.va>.02?verso(g,m.va)+(torna?Math.PI:0):torna?u.a:u.a+Math.PI,dt,m.va>.9?'getto':'')
 const q=[p[0]-sn*1.1,p[1]+cs*1.1];metti(B,porta[0]+(q[0]-porta[0])*m.giu,porta[1]+(q[1]-porta[1])*m.giu,m.giu<.98?u.a+(torna?0:Math.PI):u.a-l*Math.PI/2,dt,m.giu>.98?'leva':'')
 A.fuori=B.fuori=u.t>.3&&u.t<27.4;u.acqua=m.acqua;u.tubo=m.va
 if(u.t>12&&!u.fatto){u.fatto=true;if(o===u.tua){s.burn=0;s.spenta=true}else Object.assign(o,{burn:0,spento:true});if(dist(s,u.x,u.z)<80)s.tell('VIGILI DEL FUOCO · INCENDIO SPENTO',2.4)}
 return m.fine
}
/** un passo della scena del carro attrezzi: abbassa la rampa, aggancia il relitto, lo carica e libera la strada */
function carro(s,u,dt){
 const o=u.bersaglio,g=u.via,sn=Math.sin(u.a),cs=Math.cos(u.a),l=g.lato,porta=[u.x+sn*2.4+cs*l*(u.corpo.hw+.55),u.z-cs*2.4+sn*l*(u.corpo.hw+.55)]
 const A=u.gente[0]??={v:0},t=u.t
 const va=t<3.5?dolce(t,.4,3.5):t<12.2?1:1-dolce(t,12.2,13.9)
 const [bx,bz]=lungo(g,va),ang=t<3.5?verso(g,va):t>12.2?verso(g,va)+Math.PI:Math.atan2(o.x-bx,bz-o.z)
 const x=t<.4?porta[0]:t>13.8?porta[0]:bx,z=t<.4?porta[1]:t>13.8?porta[1]:bz
 metti(A,x,z,ang,dt,t>3.5&&t<6?'leva':t>=6&&t<10.2?'cura':'');A.fuori=t>.4&&t<13.8
 u.rampa=t<10.5?dolce(t,2,4.5):1-dolce(t,10.5,12.2)
 u.carica=dolce(t,6,10.2)
 if(t>=10.2&&!u.fatto){
  u.fatto=true;u.caricato=true
  if(o===u.tua){
   const propria=!s.ride,valore=propria?180:s.ride.famosa?950:450
   s.recupero={propria,nome:s.ride?.name||'',valore}
   if(s.parked)s.parked.nascosta=true
  }else{
   o.rimosso=true;o.ko=false;o.burnt=false;o.burn=0;o.hp=null
   if(o.kind!=null)o.gone=25;else o.active=false
   if(dist(s,u.x,u.z)<85)s.tell('CARRO ATTREZZI · RELITTO RIMOSSO DALLA STRADA',2.4)
  }
 }
 return t>=14.2?1:0
}
/** chiama un mezzo per te dal telefono: 'ambulanza', 'pompieri' o 'carro'. Restituisce il motivo se non può venire */
export function chiama(s,tipo){
 const u=s.soccorsi.find(q=>q.tipo===tipo);if(!u||u.fase!=='libera')return 'occupati'
 const o=tipo==='ambulanza'?s:tipo==='carro'?(s.parked||s):s.burn>0||!(s.carHp>0)?s.parked||s:cerca(s,u);if(!o)return 'niente';if(!strada(o.x,o.z))return 'lontano'
 u.tu=u.tua=null;if(o===s||o===s.parked)u[tipo==='ambulanza'?'tu':'tua']=o;Object.assign(u,{fase:'parte',bersaglio:o,t:0,caricato:false,rampa:0,carica:0});return ''
}
/** libera chi stava aspettando se il mezzo non può arrivare */
function lascia(s,u,perche=''){const o=u.bersaglio;if(o&&o!==s){o.preso=null;if(o.grave)o.grave=false;o.composto=0}if(perche)s.tell(perche,2.4);u.bersaglio=u.tu=u.tua=null;u.gente=[];u.acqua=u.porte=0;u.barella=null;u.sirena=false;u.rampa=0}
/** un passo di gioco dei tre mezzi */
export function soccorri(s,dt,altri,allowed){
 // chi viene travolto a volte resta a terra finché non arriva il 118
 for(const p of s.peds)if(p.down>0&&p.placed){const prima=p.aTerra||0;p.aTerra=prima+dt;if(!prima&&!p.dead&&p.grave==null)p.grave=((p.id*7+p.look*3)%10)/10<SOCCORSI.feriti;if((p.grave&&p.aTerra<SOCCORSI.rinuncia||p.preso)&&p.down<2.5&&!p.dead)p.down=2.5}else if(p.aTerra){p.aTerra=0;p.grave=null}
 for(const u of s.soccorsi){
  const o=u.bersaglio
  if(u.fase==='libera'){
   if(u.active)continue;if(s.time<u.prossima&&!(u.tipo==='carro'&&(s.carHp??100)<=0&&s.parked&&!s.parked.nascosta)||s.stars>SOCCORSI.stelle||s.jail)continue;u.prossima=s.time+1
   const b=cerca(s,u);if(b)Object.assign(u,{fase:'parte',bersaglio:b,t:0,tu:null,tua:u.tipo==='carro'&&b===s.parked?b:null,caricato:false,rampa:0,carica:0});continue
  }
  // chi cammina tiene il passo di una persona: se la strada è lunga la scena dura di più
  u.t+=dt*(u.fase==='opera'&&u.via?passo(u):1)
  if(u.fase==='parte'){
   if(!vivo(u,o,s)||u.t>14){lascia(s,u,u.tu||u.tua?'112 · STRADA BLOCCATA, NON RIESCONO AD ARRIVARE':'');u.caricato=false;u.fase='libera';u.prossima=s.time+8;continue}
   if(u.tipo==='ambulanza'&&o!==s)o.preso=u
   if(u.t>1&&!(u.prova>s.time)){u.prova=s.time+.4;if(arrive(s,u,u.id-50,allowed)){u.fase='arriva';u.t=0;u.meta=null;u.sirena=u.tipo!=='carro';u.route=null;u.routeT=0}}
   continue
  }
  if(!u.active){lascia(s,u);u.caricato=false;u.carica=0;u.fase='libera';u.prossima=s.time+SOCCORSI.pausa[0]+Math.random()*(SOCCORSI.pausa[1]-SOCCORSI.pausa[0]);continue}
  const gli=altri(u)
  if(u.fase==='arriva'){
   if(!vivo(u,o,s)||u.broken||u.t>SOCCORSI.rinuncia){lascia(s,u);u.caricato=false;u.fase='via';continue}
   const d=dist(u,o.x,o.z);if(!u.meta||d>45&&!(u.metaT>s.time)){u.metaT=s.time+1;u.meta=sosta(u,o,(x,z)=>!solids(x,z,2,'car').length&&!s.traffic.some(t=>dist(t,x,z)<5&&(t.throttle<.1||t.free)))||u.meta}
   if(!u.meta){lascia(s,u);u.caricato=false;u.fase='via';continue}
   drive(s,u,u.id,dt,{...u.meta,sure:false},gli,allowed)
   const m=dist(u,u.meta.x,u.meta.z);if(Math.abs(u.v)<.7&&(m<7||d<u.stacco+4)){u.fermo=(u.fermo||0)+dt;if(u.fermo>.5){u.fermo=0;u.v=0;u.fase='opera';u.sirena=false;prepara(s,u)}}else u.fermo=0
  }else if(u.fase==='opera'){
   u.v*=Math.exp(-dt*8);u.yaw=0;if((u.tipo==='ambulanza'?ambulanza:u.tipo==='carro'?carro:pompieri)(s,u,dt)||u.t<30&&!u.fatto&&!vivo(u,o,s)){const pieno=u.tipo==='ambulanza'&&o!==s&&u.fatto;lascia(s,u);u.sirena=pieno;u.fase='via';u.t=0}
  }else dismiss(s,u,u.id,dt,gli,allowed)
 }
}
/** quello che si tocca: i mezzi, la barella e chi lavora attorno (rettangoli) */
export function ingombri(s){
 const o=[];for(const u of s.soccorsi)if(u.active){o.push({x:u.x,z:u.z,a:u.a,...u.corpo});if(u.barella?.fuori>.5)o.push({x:u.barella.x,z:u.barella.z,a:u.barella.a,hw:.36,hl:1});for(const g of u.gente)if(g.fuori)o.push({x:g.x,z:g.z,a:g.a,hw:.24,hl:.2})}
 return o
}
