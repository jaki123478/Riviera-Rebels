// Nuotare: piscine, mare e lago. Solo logica (posizione, spinta, stile, tuffo, uscita dal bordo); la posa sta in human.js, schizzi e acqua in bagno.js.
import {Z0,ZT,Z1,XT,riva,fondale} from './baia.js'
import {JETTY} from './rides.js'
import {TERRAZZA} from './lungomare.js'
import {MOLO} from './ottovolante.js'
import {PORTI,TESTA,LARGA} from './porti.js'
import {BANCHINE} from './porto.js'
import {RITMO} from './bracciate.js'
import {VESPER,VASCA,PONTE,BUCA,GRADINI,VPOOL,DK,AT} from './vesper.js'
import {PRINCIPE,PISCINAP,TETTO} from './grandihotel.js'
import {piede,trovaEdificio,superficie} from './livelli.js'
import {insideShop} from './town.js'
import {LAKE,hill} from './hills.js'
/** livello medio del mare; l'onda la fornisce chi disegna (render.js) */
export const MARE=-1.55
export const mareVivo={onda:()=>0}
/** velocità in m/s: rana con lo stick, stile libero tenendo il tasto corsa */
export const PASSO={rana:1.45,crawl:2.65}
/** altezza del bacino di una persona in piedi, e quanto sta sotto il pelo dell'acqua disteso e in verticale */
export const BACINO=.95,DISTESO=.11,RITTO=.5
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>{a=(a+Math.PI)%(2*Math.PI);return (a<0?a+2*Math.PI:a)-Math.PI},dolce=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
/** rettangolo del lotto [x0,x1,z0,z1] in metri di città */
const mondo=(p,[a,b,c,d])=>{const s=p.dir,X=[p.u-s*c,p.u-s*d].sort((m,n)=>m-n),Z=[p.z+s*a,p.z+s*b].sort((m,n)=>m-n);return [...X,...Z]}
const in4=(r,x,z,m=0)=>x>r[0]+m&&x<r[1]-m&&z>r[2]+m&&z<r[3]-m
/** una vasca: box, pelo dell'acqua, fondo e bordo in quote di città; `muri` = si urtano gli ostacoli del piano, altrimenti bastano le pareti; `scala` = gradini da cui si entra camminando */
const vasca=(nome,p,box,sup,fondo,bordo,extra={})=>{const r=mondo(p,box);return {nome,tipo:'piscina',r,sup:()=>sup+.28,fondo:()=>fondo+.28,bordo:bordo+.28,dentro:(x,z)=>in4(r,x,z)&&!(extra.fuori||[]).some(q=>in4(q,x,z)),...extra}}
let ACQUE=null
/** tutte le acque in cui si nuota (nascono alla prima richiesta: i lotti devono essere pronti) */
export const acque=()=>ACQUE??=[
 vasca('PISCINA VESPER',VESPER,[VASCA.x0,VASCA.x1,VASCA.z0,VASCA.z1],DK-.09,.03,DK,{muri:1,scala:mondo(VESPER,GRADINI),fuori:[mondo(VESPER,PONTE),mondo(VESPER,[BUCA[0]-2.7,BUCA[0]+2.7,BUCA[1]-2.4,BUCA[1]+2.7])],lati:mondo(VESPER,[VASCA.x0,VASCA.x1,VASCA.z0,VASCA.z1])}),
 vasca('PISCINA DELL’ATTICO',VESPER,[-9.8,5,-7.06,-3.82],AT+1.03,AT+.22,AT+1.1,{lv:3,terra:AT+.28,approdi:mondo(VESPER,[VPOOL[0],VPOOL[1],VPOOL[2],VPOOL[3]]),solo:1}),
 vasca('PISCINA PANORAMICA',PRINCIPE,PISCINAP.vasca,TETTO+PISCINAP.sup,TETTO+PISCINAP.fondo,TETTO+.02,{lv:2,scala:mondo(PRINCIPE,PISCINAP.scala)}),
 {nome:'MARE',tipo:'mare',sup:(x,z)=>MARE+mareVivo.onda(x,z)*clamp(prof(x,z)/2.5,.15,1),fondo:(x,z)=>baia(x,z)?fondale(x,z):-9,dentro:(x,z)=>x>(baia(x,z)?riva(z)-.4:z>=ZT&&z<Z1?XT+.25:18.3)&&z>-1100&&z<1100&&!terra(x,z)},
 {nome:'LAGO',tipo:'lago',sup:()=>LAKE.y,fondo:(x,z)=>hill(x,z),dentro:(x,z)=>x<-884&&Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+4&&hill(x,z)<LAKE.y-.02}
]
const baia=(x,z)=>z>Z0&&z<ZT
const prof=(x,z)=>baia(x,z)?Math.max(0,(x-riva(z))*.125):9
const MOLI=()=>[[JETTY.x0,JETTY.x1,JETTY.z-JETTY.hw,JETTY.z+JETTY.hw],[TERRAZZA.x0,TERRAZZA.x1,TERRAZZA.z0,TERRAZZA.z1],[MOLO.x0,MOLO.x1,MOLO.z0,MOLO.z1],...PORTI.flatMap(p=>[[15,TESTA.x0,p.asse-LARGA,p.asse+LARGA],[TESTA.x0,TESTA.x1,p.z0,p.z1]]),...BANCHINE.tratti.map(([a,b])=>[BANCHINE.x-BANCHINE.w,BANCHINE.x+BANCHINE.w,a,b])]
/** l'acqua in cui si trova un altro giocatore: non se ne conosce il piano */
export const acquaAltrui=(x,z)=>acque().find(w=>w.dentro(x,z))||null
const terra=(x,z)=>MOLI().some(r=>in4(r,x,z,-.05))
/** l'acqua sotto un punto per chi sta alla quota y, o null */
export function acquaIn(x,z,y){
 for(const w of acque())if((w.lv==null||w.lv===piede.lv)&&w.dentro(x,z)&&(y==null||y<w.sup(x,z)+3.4&&y>w.fondo(x,z)-1.2))return w
 return null
}
/** bordo raggiungibile da chi nuota: {p: punto sul bordo, q: dove si mettono i piedi, a: verso cui guardare, y: quota}, o null */
export function appiglio(s){
 const n=s.nuoto;if(!n||n.fase==='esce')return null
 const w=n.w,prova=(x,z,X,Z,y)=>{const d=Math.hypot(X-x,Z-z);if(d>1.05)return null;const l=d||1,fx=(X-x)/l,fz=(Z-z)/l;return {p:[X,y,Z],q:[X+fx*.55,Z+fz*.55],a:Math.atan2(fx,-fz),y,d}}
 let m=null;const meglio=k=>{if(k&&k.d>.02&&(!m||k.d<m.d))m=k}
 if(w.tipo==='piscina'){
  const r=w.r,x=clamp(s.x,r[0]+.4,r[1]-.4),z=clamp(s.z,r[2]+.4,r[3]-.4)
  for(const [X,Z] of [[r[0],z],[r[1],z],[x,r[2]],[x,r[3]]]){const k=prova(s.x,s.z,X,Z,w.bordo);if(!k)continue
   // si esce solo dove dall'altra parte c'è pavimento: mai nel vuoto
   const e=trovaEdificio(k.q[0],k.q[1]),y=w.terra??w.bordo;if(!e||Math.abs(superficie(e,k.q[0],k.q[1],y)-y)>.06)continue;meglio(k)}
 }else if(w.tipo==='mare')for(const r of MOLI()){const X=clamp(s.x,r[0]+.1,r[1]-.1),Z=clamp(s.z,r[2]+.1,r[3]-.1);if(in4(r,s.x,s.z))continue;meglio(prova(s.x,s.z,X,Z,.2))}
 return m
}
/** davanti a chi cammina c'è acqua fonda in cui tuffarsi: restituisce l'acqua, o null */
export function tuffabile(s){
 if(s.nuoto||!s.parked||s.act||s.jail||s.dead>0||s.guado)return null
 const y=piede.y??.2;for(const d of [.7,1.3,1.9]){const x=s.x+Math.sin(s.a)*d,z=s.z-Math.cos(s.a)*d,w=acquaIn(x,z,y);if(w&&w.tipo!=='lago'&&!(w.scala&&in4(w.scala,x,z,-.3))&&(w.tipo==='piscina'||w.sup(x,z)-w.fondo(x,z)>1.4))return w}
 return null
}
const inizia=(s,w,x={})=>{s.nuoto={w,y:0,vy:0,h:0,becco:0,stile:'galla',t:0,e:.4,v:0,fase:'nuota',aria:false,...x};s.guado=0;s.eraFuori=null;s.armed=0;s.aiming=0;s.raise=0;s.jump=0;s.up=0;s.polso=null;return s.nuoto}
/** si butta in avanti: di testa se l'acqua è alta, altrimenti di piedi */
export function tuffo(s,w=tuffabile(s)){
 if(!w)return false
 const x=s.x+Math.sin(s.a)*1.6,z=s.z-Math.cos(s.a)*1.6,alta=w.sup(x,z)-w.fondo(x,z)>1.2,su=(w.terra??piede.y??.2)
 inizia(s,w,{y:su+BACINO,vy:w.terra!=null?4.6:3.1,v:alta?3.1:2.3,aria:true,testa:alta,da:su});s.fx?.('focus');return true
}
/** chi è in barca al largo si butta in acqua accanto allo scafo */
export function dallaBarca(s,x,z){const w=acque().find(w=>w.tipo==='mare');if(!w.dentro(x,z))return false;s.x=x;s.z=z;inizia(s,w,{y:MARE+1.2,vy:1.6,v:1.2,aria:true,da:-.6});return true}
export const esciDallAcqua=s=>{const b=appiglio(s);if(!b)return false;Object.assign(s.nuoto,{fase:'esce',k:0,bordo:b,x0:s.x,z0:s.z,a0:s.a,y0:s.nuoto.y});return true}
const fine=(s,y)=>{const n=s.nuoto;s.nuoto=null;s.eraFuori=null;s.walk=0;s.mx=s.mz=0;s.jump=0;s.up=0;s.bagnato=1;if(y!=null){piede.y=y;piede.x=s.x;piede.z=s.z}return n}
/** chiamato a ogni passo per chi è a piedi. Vero se si sta nuotando (e allora non si cammina). `spingi` = urti con gli ostacoli, `sguardo` = visuale */
export function nuota(s,dt,i,{sguardo,urta}){
 let n=s.nuoto;const y0=piede.y??null
 if(n&&(s.jail||s.act||n.px!=null&&Math.hypot(s.x-n.px,s.z-n.pz)>3)){s.nuoto=null;n=null;s.eraFuori=null;if(s.act)return false}
 if(n&&s.dead>0){n.aria=false;n.fase='nuota';n.stile='fermo';n.t+=dt*RITMO.fermo;n.h=Math.min(1,n.h+dt);n.becco*=Math.exp(-dt*3);n.v=0;n.y+=(n.w.sup(s.x,s.z)-.14-n.y)*Math.min(1,dt*2.5);s.walk=0;return true}
 // chi è seduto su una giostra o un mezzo passa sopra l'acqua senza finirci dentro
 if(!n&&s.act)return false
 if(!n){
  const w=acquaIn(s.x,s.z,y0);s.guado=0;s.bagnato=Math.max(0,(s.bagnato||0)-dt/70)
  if(!w){s.acquaQui=null;s.eraFuori=y0;if(i.drift&&!s.heldJump&&!s.jump&&tuffabile(s)?.dentro){s.heldJump=true;tuffo(s);return nuota(s,dt,{...i,drift:true},{sguardo,urta})}return false}
  const sup=w.sup(s.x,s.z),f=w.fondo(s.x,s.z),scala=w.scala&&in4(w.scala,s.x,s.z,-.05),qui=scala?Math.max(f,y0??f):f,p=sup-qui
  // cammina nell'acqua bassa, più piano man mano che sale; quando arriva alla vita si nuota
  const caduto=w.tipo==='piscina'&&s.eraFuori!=null&&s.eraFuori>sup-.35&&!scala
  if(caduto){n=inizia(s,w,{y:s.eraFuori+BACINO+(s.jump||0),vy:Math.min(1,s.up||0),v:Math.min(3,s.walk||0),aria:true,da:s.eraFuori})}
  else{const da=w.tipo==='piscina'?.72:.98;if(scala)s.eraFuori=null;if(p<da||!(Math.hypot(i.side||0,i.forward||0)>.2||i.gas)&&p<1.3){s.guado=clamp(p/1.1,0,.8);s.acquaQui=w;return false}n=inizia(s,w,{y:qui+BACINO,v:s.walk||0})}
 }
 const w=n.w;n.t0=(n.t0||0)+dt
 if(n.fase==='esce'){
  // mani sul bordo, spinta, un piede e poi l'altro, in piedi
  n.k+=dt/1.55;const k=n.k,b=n.bordo,g=dolce(k/.22),su=dolce((k-.2)/.36),av=dolce((k-.42)/.5),l=[b.p[0]-Math.sin(b.a)*.34,b.p[2]+Math.cos(b.a)*.34];sguardo?.(s,dt,i)
  s.a=wrap(n.a0+wrap(b.a-n.a0)*g);const px=n.x0+(l[0]-n.x0)*g,pz=n.z0+(l[1]-n.z0)*g;s.x=px+(b.q[0]-px)*av;s.z=pz+(b.q[1]-pz)*av
  n.y=n.y0+(w.sup(s.x,s.z)-RITTO-n.y0)*g*(1-su)+(b.y+.3-n.y0)*su+(BACINO-.3+(w.terra!=null?w.terra-w.bordo:0))*dolce((k-.55)/.42);n.h=Math.max(0,n.h-dt*3);n.becco*=Math.exp(-dt*6);n.stile='galla';n.t+=dt*RITMO.galla;s.walk=0
  n.px=s.x;n.pz=s.z
  if(k>=1){s.x=b.q[0];s.z=b.q[1];fine(s,w.tipo==='piscina'?(w.terra??w.bordo):null);s.fx?.('sgocciola')}
  return true
 }
 sguardo?.(s,dt,i)
 const side=i.side||0,av=i.forward||((+i.gas||0)-(+i.brake||0)),L=Math.min(1,Math.hypot(side,av)),yaw=(s.look??s.a)+Math.atan2(side,av),sup=w.sup(s.x,s.z),f=w.fondo(s.x,s.z),scala=w.scala&&in4(w.scala,s.x,s.z,-.05),fondo=scala?Math.max(f,piede.y??f):f,p=sup-fondo
 const forte=i.boost&&L>.3,cima=L?(forte?PASSO.crawl*(.6+.4*(s.fit||1)):PASSO.rana)*L:0,sotto=n.y<sup-.55
 if(!n.aria){
  if(L){const d=wrap(yaw-s.a);s.a=wrap(s.a+clamp(d,-1,1)*Math.min(1,dt*(n.h>.5?2.6:4.5)));n.v+=(cima*Math.max(.15,Math.cos(d))-n.v)*Math.min(1,dt*1.7)}else n.v*=Math.exp(-dt*1.25)
 }
 // la spinta segue la bracciata: accelera quando le mani tirano e scivola tra una e l'altra
 const colpo=n.aria?1:n.stile==='rana'?.72+.56*Math.max(0,Math.sin((n.t%1)*6.283-1.3)):n.stile==='crawl'?.94+.12*Math.sin((n.t%.5)*12.566-1):1
 const ox=s.x,oz=s.z,vx=Math.sin(s.a)*n.v*colpo,vz=-Math.cos(s.a)*n.v*colpo;s.x+=vx*dt;s.z+=vz*dt
 // in volo si passa sopra il bordo
 const oltre=n.aria?2.3*clamp(1-n.t0/.5,0,1):0,m=.34-oltre;if((w.muri||w.tipo!=='piscina')&&oltre<.3)urta?.(s)
 if(w.tipo==='piscina'){s.x=clamp(s.x,w.r[0]+m,w.r[1]-m);s.z=clamp(s.z,w.r[2]+m,w.r[3]-m)}
 else if(!w.dentro(s.x,s.z)&&!(n.aria&&n.t0<.9)){
  // contro il molo o il muro si scivola di lato; sulla spiaggia e sulla riva del lago si torna a camminare
  if(baia(s.x,s.z)&&s.x<riva(s.z)+1&&w.tipo==='mare'||w.tipo==='lago'){fine(s);return true}
  if(w.dentro(ox,s.z))s.x=ox;else if(w.dentro(s.x,oz))s.z=oz;else if(w.dentro(ox,oz)){s.x=ox;s.z=oz}else{const r=MOLI().find(r=>in4(r,s.x,s.z,-.1));if(r){if(s.z>(r[2]+r[3])/2||r[1]-r[0]<3)s.x=r[1]+.3;else s.z=r[2]-.3}}n.v*=Math.exp(-dt*3)
 }
 if(w.tipo==='mare'){
  // la corrente riporta verso la costa chi si allontana troppo
  const lim=baia(s.x,s.z)?230:190,fuori=Math.max(0,s.x-lim),k=Math.max(0,Math.abs(s.z+20)-745);if(fuori||k){s.x-=Math.min(3.2,fuori*.12)*dt;s.z-=Math.sign(s.z+20)*Math.min(3.2,k*.12)*dt;if(s.ttl<=0)s.tell('CORRENTE FORTE · TORNA VERSO LA COSTA',2)}
 }
 s.walk=Math.hypot(s.x-ox,s.z-oz)/dt;s.jump=0;s.up=0;s.strafe=0;s.inside=insideShop(s.x,s.z)
 // quota: in aria si cade, in acqua si torna a galla
 const steso=n.aria?(n.testa?1:0):p<.62?0:L>.12||n.v>.7?1:0,meta=Math.max(fondo+(steso?.3:Math.min(BACINO,p>1.4?0:BACINO)),sup-(DISTESO+(RITTO-DISTESO)*(1-n.h)))
 if(n.aria){n.vy-=9.8*dt;n.y+=n.vy*dt;if(n.y<sup-.1){n.aria=false;n.tonfo=Math.min(1,Math.abs(n.vy)/6);n.vy*=n.testa?.62:.42;n.v*=.8;s.fx?.('tuffo')}}
 else{const giu=n.testa&&n.t0<2.4;n.vy+=(meta-n.y)*(giu?4.5:sotto?9:26)*dt;n.vy*=Math.exp(-dt*(giu?1.5:sotto?2.6:7));n.y+=n.vy*dt;const b=fondo+(n.h>.5?.26:.6);if(n.y<b&&p>.5){n.y=b;n.vy=Math.max(0,n.vy)}}
 n.h+=clamp(steso-n.h,-dt*1.7,dt*(n.aria?3.2:1.9))
 const vai=n.aria&&n.testa?Math.atan2(n.vy,Math.max(1.2,n.v)):sotto&&n.t0<4?Math.atan2(n.vy,Math.max(1,n.v))*.8:0;n.becco+=(vai-n.becco)*Math.min(1,dt*(n.aria?7:3.5))
 const stile=n.aria?(n.testa?'tuffo':'galla'):n.testa&&sotto?'tuffo':n.h<.45?(p<1.25&&!L?'fermo':'galla'):forte&&n.v>1.2?'crawl':'rana';if(stile!==n.stile){n.stile=stile;n.t=stile==='fermo'?0:stile==='rana'?.62:stile==='crawl'?.1:n.t%1}
 n.e+=((stile==='galla'?(L?.8:.35):clamp(n.v/(stile==='crawl'?PASSO.crawl:PASSO.rana),.3,1))-n.e)*Math.min(1,dt*3)
 if(stile!=='tuffo')n.t+=dt*RITMO[stile]*(stile==='galla'?1:.62+.45*n.e)
 if(n.stile!=='galla'&&n.stile!=='fermo'&&!n.aria&&n.v>.3){n.eco=(n.eco||0)+dt*RITMO[stile==='tuffo'?'rana':stile]*(stile==='crawl'?2:1);if(n.eco>1){n.eco-=1;n.colpi=(n.colpi||0)+1;s.fx?.(stile==='crawl'?'bracciata':'remata')}}
 if(!n.aria)n.testa=n.testa&&(sotto||n.t0<1.5)
 // dove si tocca e si è fermi si resta in piedi; in acqua bassa si riprende a camminare
 if(!w.solo&&!n.aria&&n.h<.06&&n.t0>.7&&p<(w.tipo==='piscina'?1.3:1.32)&&!L&&Math.abs(n.v)<.35){const x=s.x,z=s.z;fine(s,w.tipo==='piscina'?fondo:null);s.x=x;s.z=z;return true}
 if(!n.aria&&n.t0>.5&&p<(w.tipo==='piscina'?.5:.74)){fine(s,w.tipo==='piscina'?fondo:null);return true}
 n.px=s.x;n.pz=s.z
 // spazio vicino al bordo: ci si tira su
 if(i.drift&&!s.heldJump&&n.t0>.6)esciDallAcqua(s);s.heldJump=!!i.drift
 return true
}
