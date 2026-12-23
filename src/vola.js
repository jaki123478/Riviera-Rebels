// Volare: Piper, jet privato ed elicottero da pilotare davvero, e il viaggio da passeggero sugli aerei di linea. Solo conti e stato: la grafica è in aerei.js e bordo.js, il suono in rombo.js.
import {AG,PISTA,QUOTA,VOLI,SCALO,FR,imbarco,suScalo} from './aeroporto.js'
import {AEREI,TRACCE,CICLO,orologio,manca,volo as dove} from './orari.js'
import {ground,near} from './solid.js'
import {inCountry,sulPonte} from './hills.js'
import {piede} from './livelli.js'
import {place} from './distributori.js'
const PI=Math.PI,G=9.81,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),verso=(v,t,k,dt)=>v+(t-v)*(1-Math.exp(-k*dt)),giro=a=>Math.atan2(Math.sin(a),Math.cos(a))
/** caratteristiche: vs stallo, vmax, acc spinta, cabra/rolla rad al secondo, tiene = quanto è stabile, sterza a terra, regge = m/s in discesa sopportati, cam distanza e altezza, occhi del pilota, scende di lato */
export const TIPI={
 piper:{nome:'Piper Cadet',costo:120,vs:25,vmax:66,acc:3.4,cabra:.62,rolla:1.5,tiene:.9,sterza:1.1,regge:4.6,ap:5.3,muso:3.6,coda:3.6,alt:1.2,cam:[13.5,3.6],occhi:[-.27,1.62,-.12],lato:2.4,rampa:1.5,prezzo:'aereo da turismo'},
 learjet:{nome:'Learjet 55',costo:900,vs:47,vmax:165,acc:5.6,cabra:.5,rolla:1.35,tiene:.8,sterza:.8,regge:5.2,ap:6.6,muso:8,coda:8,alt:1.6,cam:[24,6],occhi:[-.4,1.95,-5.35],lato:2.6,rampa:2,prezzo:'jet privato',carrello:1},
 eli:{nome:'Elicottero',costo:400,eli:1,vmax:58,regge:5,ap:2,muso:5.2,coda:5.4,alt:1.5,cam:[17,5],occhi:[-.4,1.85,-4.15],lato:2.7,rampa:0,prezzo:'elicottero'}}
const nuovo=(k,[x,z])=>({k,x,z,a:PI,casa:[x,z],y:QUOTA,b:0,r:0,v:0,vx:0,vz:0,vy:0,gamma:0,thr:0,giri:0,terra:true,rotto:0})
/** velivoli da pilotare, parcheggiati sul piazzale dell'aviazione generale */
export const MEZZI=[nuovo('piper',AG.piper),nuovo('learjet',AG.jet),nuovo('piper',AG.secondo),nuovo('eli',AG.eli)]
/** stato condiviso con la grafica: m = mezzo pilotato, vista 0 da fuori 1 dalla cabina, mappa delle altezze, cmd = comandi, viaggio = volo di linea in corso */
export const volo={m:null,vista:0,mappa:null,cmd:{},viaggio:null,stallo:0,serve:null}
/** superficie sotto (x,z): terra, strada o mare (−1,55) */
export function suolo(x,z){
 if(suScalo(x,z)||x>-890&&x<14.6&&z>-764&&z<640)return ground(x,z)
 if(inCountry(x)&&x>-2262&&z>-880&&z<760||sulPonte(x,z))return Math.max(-1.55,ground(x,z))
 return -1.55
}
/** cima di quello che c'è in (x,z): palazzi, alberi, gru (dalla mappa delle altezze disegnata alla prima salita) */
export function cima(x,z){const m=volo.mappa;if(!m)return -2;const i=Math.floor((x-m.x0)/m.p),j=Math.floor((z-m.z0)/m.p);return i<0||j<0||i>=m.w||j>=m.h?-2:m.h8[j*m.w+i]*m.k-2}
/** il velivolo vicino a chi è a piedi */
export function accanto(s){if(!s.parked||s.inside>=0||s.act||s.jail)return null;let b=null,bd=1e9;for(const m of MEZZI){if(m.rotto>s.time)continue;const T=TIPI[m.k],sn=Math.sin(m.a),c=Math.cos(m.a),dx=s.x-m.x,dz=s.z-m.z,l=Math.abs(dx*c+dz*sn),f=dx*sn-dz*c;if(l<T.lato+1.3&&f>-T.coda*.6&&f<T.muso+1&&l<bd){bd=l;b=m}}return b}
const alSicuro=(s,o)=>{s.inside=-1;s.tumble=0;s.arrest=0;s.armed=0;if(o.alto){s.hp=Math.max(s.hp,o.hp)}else o.hp=s.hp}
/** sale al posto di guida: da qui i comandi vanno all'aereo */
export function pilota(s,m){
 const T=TIPI[m.k],act={kind:'volo',vola:'pilota',x:m.x,z:m.z,a:m.a,t:0,hp:s.hp};volo.m=m;volo.vista=0;volo.serve=volo.mappa?null:'mappa';m.thr=0;s.look=m.a;s.tilt=0;m.rotto=0
 act.passo=dt=>{act.t+=dt;const a0=m.a;(T.eli?rotore:ala)(s,m,T,volo.cmd,dt);if(volo.m!==m)return
  s.look=(s.look??m.a)+giro(m.a-a0)+(volo.cmd.pan||0)*dt*2.4;s.tilt=clamp((s.tilt||0)+(volo.cmd.occhio||0)*dt*1.3,-.9,1.1);s.x=act.x=m.x;s.z=act.z=m.z;s.a=act.a=m.a;s.quota=m.y;act.alto=m.y-suolo(m.x,m.z)>6;alSicuro(s,act);confine(s,m,dt);torre(s,m)}
 act.ferma=()=>{if(!m.terra||Math.hypot(m.v,m.vx,m.vz)>2.5){s.tell('ATTERRA E FERMATI PRIMA DI SCENDERE',1.8);return}scendi(s,m)}
 s.act=act;s.armed=0;return act
}
/** la torre avvisa se un aereo di linea sta usando la pista dove ti trovi */
let avviso=0
function torre(s,m){if(s.time<avviso||m.y>60||Math.abs(m.z-PISTA.z)>(m.terra?120:60))return;for(let i=0;i<3;i++){const p=dove(i,orologio.t,{});if(!/arrivo|atterra|attesa|decolla/.test(p.f))continue;const d=p.x-m.x;if(Math.abs(d)<1300&&(p.f!=='decolla'||Math.abs(d)<400)){avviso=s.time+14;s.lines.push({who:'Torre Riva Nova',text:p.f==='arrivo'||p.f==='atterra'?'Traffico in atterraggio sulla pista zero nove: tenete libera la pista!':'Un aereo di linea sta decollando dalla zero nove: attendete.',t:4.5});return}}}
function scendi(s,m){const T=TIPI[m.k],c=Math.cos(m.a),n=Math.sin(m.a);volo.m=null;m.thr=0;m.v=m.vx=m.vz=0;m.r=0;s.act=null;s.quota=0;for(const l of [-1,1]){const x=m.x+c*l*(T.lato+.3)+n*T.muso*.72,z=m.z+n*l*(T.lato+.3)-c*T.muso*.72;s.x=x;s.z=z;if(!near(x,z,.4,'foot').some(o=>!(o.aereo&&!o.only)))break}s.a=s.look=m.a;s.tilt=0;s.tell('A PIEDI',1.2)}
function schianto(s,m,dove){volo.m=null;s.act=null;s.quota=0;m.thr=0;m.v=m.vx=m.vz=0;s.x=m.x;s.z=m.z;s.boom?.(m.x,m.z);s.hp=0;s.tell(dove==='mare'?'SEI PRECIPITATO IN MARE':'TI SEI SCHIANTATO',2.6);Object.assign(m,{x:m.casa[0],z:m.casa[1],a:PI,y:QUOTA,b:0,r:0,gamma:0,vy:0,terra:true,rotto:s.time+40})}
/** oltre il bordo della mappa l'aereo vira da solo verso casa */
function confine(s,m,dt){const dx=-850-m.x,dz=150-m.z,d=Math.hypot(dx/1.45,dz);if(d>1900){m.a+=giro(Math.atan2(dx,-dz)-m.a)*Math.min(1,dt*1.1);if(!(s.ttl>0))s.tell('SPAZIO AEREO CHIUSO · SI TORNA VERSO RIVA NOVA',1.6)}if(m.y>620){m.y=620;m.vy=Math.min(0,m.vy);m.gamma=Math.min(0,m.gamma)}}
/** urti con palazzi, alberi e tralicci: punte delle ali, muso, coda, pancia */
function urta(m,T,v){const s=Math.sin(m.a),c=Math.cos(m.a),cb=Math.sin(m.b),sr=Math.sin(m.r);for(const [f,l] of [[T.muso,0],[-T.coda,0],[0,-T.ap],[0,T.ap],[0,0]]){const x=m.x+s*f+c*l,z=m.z-c*f+s*l,y=m.y+T.alt*.7+cb*f-sr*l,h=cima(x,z);if(h>y+.4&&h>suolo(x,z)+1.1)return true}return false}
/** a terra ci si ferma contro muri, pali e recinzioni */
function tocca(m,T){const s=Math.sin(m.a),c=Math.cos(m.a);for(const [f,l] of [[T.muso,0],[-T.coda*.9,0],[0,-T.ap*.92],[0,T.ap*.92]]){const x=m.x+s*f+c*l,z=m.z-c*f+s*l;for(const o of near(x,z,.3,'car'))if(!(o.aereo&&o.di===m)){if(o.a){const S=Math.sin(o.a),C=Math.cos(o.a),dx=x-o.x,dz=z-o.z;if(Math.abs(dx*C+dz*S)>o.hw+.3||Math.abs(dx*S-dz*C)>o.hl+.3)continue}return true}}return false}
function posa(s,m,T,g,sink){
 if(g<-1){schianto(s,m,'mare');return false}
 const dx=suolo(m.x+4,m.z)-suolo(m.x-4,m.z),dz=suolo(m.x,m.z+4)-suolo(m.x,m.z-4),ripido=Math.hypot(dx,dz)/8
 if(sink>T.regge||Math.abs(m.r)>.5||m.b<-.16||ripido>.3){schianto(s,m);return false}
 m.y=g;m.terra=true;m.vy=0;m.gamma=0;if(sink>.6){s.fx?.(sink>2.6?'crash':'step');s.shock=Math.max(s.shock||0,Math.min(.35,sink*.05))}if(sink>.25&&s.act?.t>8&&m.volato){s.tell(sink<1.2?'ATTERRAGGIO PERFETTO':sink<2.6?'BUON ATTERRAGGIO':'ATTERRAGGIO PESANTE',2.2);m.volato=0}return true
}
/** aereo ad ala fissa: spinta, resistenza, portanza, stallo, virata, corsa a terra */
export function ala(s,m,T,c,dt){
 const g=suolo(m.x,m.z),gas=c.gas||0,freno=c.freno||0,rol=m.rl=verso(m.rl||0,clamp(c.rollio||0,-1,1),7,dt),bec=m.bc=verso(m.bc||0,clamp(c.becco||0,-1,1),5,dt),mano=Math.abs(c.becco||0)>.05,ali=Math.abs(c.rollio||0)>.05;m.thr=clamp(m.thr+(gas-freno)*dt*.55,0,1);m.giri=verso(m.giri,.25+.75*m.thr,1.4,dt)
 const k=m.v/T.vmax,aut=clamp((m.v-T.vs*.35)/(T.vs*.5),0,1),spinta=T.acc*m.giri*(m.thr>.02||m.v<1?m.thr:0)*(1-.35*k),resist=T.acc*.65*k*k+(T.carrello&&m.y-g<20?.12*k*T.acc:0)
 m.v+=(spinta-resist-G*Math.sin(m.gamma))*dt
 if(m.terra){
  m.v-=Math.min(Math.max(0,m.v),((m.v>.05?.12:0)+freno*4.6)*dt);m.v=Math.max(0,m.v);m.a+=rol*clamp(m.v/3,0,1)*T.sterza/(1+m.v*.075)*dt;m.r=verso(m.r,0,6,dt)
  m.b=verso(m.b,m.v>T.vs*.86&&freno<.3?clamp(bec,0,1)*.2:0,m.v>T.vs*.86?1.6:3,dt);const x=m.x,z=m.z;m.x+=Math.sin(m.a)*m.v*dt;m.z-=Math.cos(m.a)*m.v*dt
  if(m.v>.4&&tocca(m,T)){if(m.v>13){schianto(s,m);return}m.x=x;m.z=z;m.v=0;s.fx?.('crash')}
  const g2=suolo(m.x,m.z);if(g2<-1){schianto(s,m,'mare');return}m.y=g2
  if(m.b>.045&&m.v>T.vs*1.06&&freno<.3){m.terra=false;m.gamma=.02;m.volato=1}
 }else{
  const inc=.14*(T.vs/Math.max(m.v,T.vs*.75))**2-.018,su=clamp((m.v-T.vs*1.04)/(T.vs*.3),0,1);m.b+=bec*T.cabra*aut*dt*(bec<0?.8:su);m.r+=rol*T.rolla*aut*dt;if(!ali)m.r-=m.r*(Math.abs(m.r)<.7?T.tiene*.8:.25)*dt;if(!mano){/* lasciata la leva l'aereo si rimette da solo in volo livellato; se è lento abbassa il muso per riprendere velocità */m.b+=((inc-(1-su)*.13)/Math.max(.5,Math.cos(m.r))-m.b)*(m.b<0?1.1:.6)*dt}m.r=clamp(m.r,-1.25,1.25);m.b=clamp(m.b,-1,.95)
  const st=clamp((T.vs*1.02-m.v)/T.vs,0,1);volo.stallo=st>0?1:0;if(st>0){if(m.b>-.2)m.b-=(.35+st*1.6)*dt;m.r+=Math.sin(s.time*2.3)*st*.6*dt}
  const gt=m.b*Math.cos(m.r)-inc/Math.max(.35,Math.cos(m.r))-st*1.1-(1-Math.cos(m.r))*.1;m.gamma=verso(m.gamma,clamp(gt,-1.2,.8),2.3,dt)
  // effetto suolo: gli ultimi metri la discesa si ammorbidisce da sola
  {const h=m.y-g;if(h<9&&m.vy<0&&m.vy>-8&&Math.abs(m.r)<.35&&m.b>-.14&&m.thr<.5)m.gamma=verso(m.gamma,-1/Math.max(m.v,12),1.5*(1-h/9),dt)}
  m.a+=G*Math.tan(clamp(m.r,-1.15,1.15))/Math.max(m.v,T.vs*.8)*.95*dt
  const h=Math.cos(m.gamma)*m.v;m.vy=Math.sin(m.gamma)*m.v;m.x+=Math.sin(m.a)*h*dt;m.z-=Math.cos(m.a)*h*dt;m.y+=m.vy*dt
  if((act12(s,dt))&&urta(m,T,m.v)){schianto(s,m);return}
  const g2=suolo(m.x,m.z);if(m.y<=g2)posa(s,m,T,g2,-m.vy)
 }
 if(m.terra)volo.stallo=0
}
let conta=0;const act12=(s,dt)=>(conta+=dt)>.05?(conta=0,true):false
/** elicottero: collettivo su e giù, si inclina per andare avanti, da fermo gira sul posto */
export function rotore(s,m,T,c,dt){
 const gas=c.gas||0,freno=c.freno||0,rol=clamp(c.rollio||0,-1,1),av=-clamp(c.becco||0,-1,1);m.giri=clamp(m.giri+dt/3.2,0,1);m.thr=.35+.65*gas
 const sn=Math.sin(m.a),cs=Math.cos(m.a);let f=m.vx*sn-m.vz*cs,l=m.vx*cs+m.vz*sn;const pronto=m.giri>.95
 if(m.terra){m.r=verso(m.r,0,5,dt);m.b=verso(m.b,0,5,dt);m.vx=m.vz=m.v=0;if(pronto&&gas>.15){m.terra=false;m.volato=1;m.vy=.4}else{m.y=suolo(m.x,m.z);return}}
 {const h=m.y-Math.max(suolo(m.x,m.z),cima(m.x,m.z));m.vy=verso(m.vy,Math.max(gas*8.5-freno*6.5,-1.1-Math.max(0,h)*.42),h<9?4:1.5,dt)}const vf=av>0?av*T.vmax:av*14;f=verso(f,vf,.42+(av?0:.25),dt);l=verso(l,0,.9,dt);const svolta=rol*(1.35-.6*clamp(Math.abs(f)/40,0,1));m.giraz=verso(m.giraz||0,svolta,3.2,dt);m.a+=m.giraz*dt
 m.b=verso(m.b,clamp((vf-f)*-.012-f*.0032,-.42,.35),2.4,dt);m.r=verso(m.r,clamp(m.giraz*clamp(f/22,-.4,1.2)*.62,-.7,.7),2.6,dt);const S=Math.sin(m.a),C=Math.cos(m.a);m.vx=S*f+C*l;m.vz=-C*f+S*l;m.v=f
 m.x+=m.vx*dt;m.z+=m.vz*dt;m.y+=m.vy*dt;if(act12(s,dt)&&urta(m,T,Math.hypot(f,m.vy))){if(Math.abs(f)>7||Math.abs(m.vy)>5){schianto(s,m);return}m.x-=m.vx*dt*6;m.z-=m.vz*dt*6;m.vx*=-.4;m.vz*=-.4;s.fx?.('crash')}
 // si può posare anche sui tetti: la cima sotto la pancia fa da terra
 const t=cima(m.x,m.z),g=suolo(m.x,m.z),base=t>g+1.5&&m.y>t-2.5?t:g;if(m.y<=base){const sink=-m.vy;if(Math.abs(f)>9){schianto(s,m,base<-1?'mare':'');return}if(base>g+1){m.y=base;m.vy=Math.max(0,m.vy);if(sink>T.regge)schianto(s,m)}else posa(s,m,T,g,sink)}
}
// ---- viaggio da passeggero ----
const FASI=['bordo','decollo','meta','ritorno']
/** porta l'orologio degli aerei dove serve: u = secondo del ciclo per l'aereo i */
export function porta(i,u){const T=orologio.t+orologio.salto+AEREI[i].da,ora=((T%CICLO)+CICLO)%CICLO;orologio.salto+=((u-ora)%CICLO+CICLO)%CICLO}
/**
 * Volo di linea: si sale, si vede il decollo dal finestrino, si sta via, si torna e si scende agli arrivi.
 * fuori = {nap(), detta(chi,testo,sec), ore(h), fine(biglietto)} — quello che riguarda il resto del gioco
 */
export function parti(s,b,fuori){
 const i=b.varco,v=VOLI.find(q=>q.k===b.k),R=TRACCE[i],u=()=>dove(i,orologio.t,{}).u,act={kind:'volo',vola:'viaggio',x:s.x,z:s.z,a:s.a,t:0,hp:s.hp,alto:1},V=volo.viaggio={i,v,cls:b.cls,fase:0,t:0,buio:0,nuvole:0};volo.vista=1;s.look=s.a;s.tilt=0;let detto=0
 const dice=(n,chi,t,sec=5)=>{if(detto<n){detto=n;fuori.detta(chi,t,sec)}}
 const passa=n=>{V.fase=n;V.t=0;if(n===0)porta(i,R.parte-5);if(n===1)porta(i,R.stacca-33);if(n===2){fuori.ore(v.ore+(b.cls==='bus'?14:9));s.hp=100}if(n===3)porta(i,15);if(n<4)fuori.nap(n===2);else{volo.viaggio=null;volo.vista=0;s.act=null;const [x,z]=place(SCALO,-24.5,-3.6);Object.assign(s,{x,z,a:-PI/2,look:-PI/2,tilt:0,inside:-1});Object.assign(piede,{x,z,y:.28,lv:0});imbarco.passato=false;fuori.nap();fuori.fine(b,v)}}
 act.passo=dt=>{V.t+=dt;s.x=act.x;s.z=act.z;alSicuro(s,act);s.look+=(volo.cmd.pan||0)*dt*2.4;s.tilt=clamp((s.tilt||0)+(volo.cmd.occhio||0)*dt*1.3,-.9,1.1)
  if(V.fase===0){if(V.t>1.5)dice(1,'Assistente di volo','Benvenuti a bordo del volo '+v.v+' per '+v.n+'. Allacciate le cinture, stiamo per lasciare il parcheggio.',6);if(u()>R.parte+17||V.t>30)passa(1)}
  else if(V.fase===1){if(V.t>1)dice(2,'Comandante','Autorizzati al decollo, pista zero nove. Assistenti ai posti.',4);if(V.t>30)dice(3,'Comandante','A sinistra potete salutare Riva Nova. Ci vediamo tra '+v.ore+(v.ore>1?' ore.':' ora.'),5);V.nuvole=clamp((V.t-48)/9,0,1);if(V.t>58)passa(2)}
  else if(V.fase===2){V.nuvole=1;if(V.t>6.5)passa(3)}
  else if(V.fase===3){V.nuvole=clamp(1-V.t/3,0,1);if(V.t>4)dice(4,'Comandante','Tra poco atterriamo a Riva Nova. Temperatura mite, vento leggero dal mare.',5);if(V.t>45)passa(4)}}
 act.ferma=()=>{if(V.t>1.2)passa(V.fase+1)}
 act.salta=()=>passa(4);s.act=act;s.armed=0;passa(0);return act
}
