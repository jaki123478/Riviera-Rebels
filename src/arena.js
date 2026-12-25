// Arena della Riviera: un isolato con lo skatepark (si noleggia lo skate, si fanno i salti) e il teatro romano (si guarda lo spettacolo). Modelli di Astra, movimenti di Qwen e R1; grafica in salaarena.js.
import {lotto} from './stanze.js'
import {skatepark} from './dola_skatepark.js'
import {teatroRomano} from './dola_anfiteatro.js'
import {giocata} from './casino.js'
const PI=Math.PI,abs=Math.abs,lim=(v,a,b)=>v<a?a:v>b?b:v,soft=(t,a,b)=>{const k=lim((t-a)/(b-a),0,1);return k*k*(3-2*k)}
/** suolo del lotto, piano dello skatepark (rialzato: la vasca sta tutta sopra il marciapiede), quanto si schiaccia la vasca */
export const TERRA=.265,PIANO=1.6,VASCA=.72,SCARPATA=3
/** centri nel lotto: X di lato, Z verso la strada */
export const SK=[-21,27],TEA=[0,-10]
export const PIANTE=[[30,38,7,.6],[38.5,30,7,.7],[29,24,8,.8],[39.5,18,7,.62],[14,15.5,8,.75],[-41.8,31,8,.7],[-41.8,18,7,.55],[37,42,8,.7],[-41.5,42,8,.7],[41,-38,7,.62],[-41,-38,7,.62]]
export const ARENA=lotto('arena',-6,1,-186,{gates:[],plants:PIANTE.map(([X,Z,k,s])=>[X,Z,k,s,.28]),lamps:[[-42,43],[-1.5,43],[20,43],[42,43],[42,10],[1.5,12],[-42,10]]})
export const SCALA={x0:.3,x1:3.1,z0:10,n:8,passo:.32}
let F=null;const forme=()=>F??={s:skatepark(),t:teatroRomano()}
export const formeArena=()=>forme()
/** dal mondo al lotto e ritorno */
export const nelLotto=(x,z)=>[ARENA.dir*(z-ARENA.z),ARENA.dir*(ARENA.u-x)]
export const dalLotto=(X,Z)=>[ARENA.u-ARENA.dir*Z,ARENA.z+ARENA.dir*X]
/** altezza dello skatepark in coordinate del modello */
export const quotaSkate=(x,z)=>{const q=forme().s.quota(x,z);return PIANO+(q<0?q*VASCA:q)}
/** altezza del suolo nell'isolato, null dove vale il marciapiede normale */
export function quotaArena(x,z){
 if(abs(x-ARENA.u)>46||abs(z-ARENA.z)>46)return null
 const [X,Z]=nelLotto(x,z),a=X-SK[0],b=Z-SK[1],ox=Math.max(0,abs(a)-15),oz=Math.max(0,abs(b)-10)
 if(!ox&&!oz)return quotaSkate(a,b)
 if(b>0&&a>SCALA.x0&&a<SCALA.x1&&oz<SCALA.n*SCALA.passo)return PIANO-(PIANO-TERRA)*Math.ceil(oz/SCALA.passo)/SCALA.n
 const d=Math.hypot(ox,oz);if(d<SCARPATA)return TERRA+(PIANO-TERRA)*(1-soft(d,0,SCARPATA))
 const h=forme().t.quota(X-TEA[0],Z-TEA[1]);return h==null?null:TERRA+h
}
/** dove le gradinate finiscono a strapiombo si mette un muretto invisibile, preso dalle altezze */
let salti=null
function strapiombi(){
 if(salti)return salti;salti=[];const q=forme().t.quota,k=.5,H=(i,j)=>q(-35+i*k,-35+j*k)??0
 for(const asse of [0,1])for(let a=0;a<142;a++){let da=null;for(let b=0;b<=142;b++){const s=b<142&&abs(asse?H(b,a)-H(b,a+1):H(a,b)-H(a+1,b))>.78;if(s&&da==null)da=b;if(!s&&da!=null){const m=-35+((da+b-1)/2)*k,h=(b-da)*k/2,c=-35+(a+.5)*k;salti.push(asse?[m,c,h,.12]:[c,m,.12,h]);da=null}}}
 return salti
}
export const CHIOSCO=[25,32],PANCHE=[[12,36,0],[12,28,PI],[20,22,PI/2],[33,34.5,PI]]
export const VARCHI=[[-22.5,-15.5],[3,17]]
export function arenaSolids(add){
 for(const s of forme().s.solidi)add(SK[0]+s.x,SK[1]+s.z,s.w/2,s.d/2,'foot')
 for(const s of forme().t.solidi){const r=s.r||0;add(TEA[0]+s.x,TEA[1]+s.z,s.w?s.w/2:r*.86,s.d?s.d/2:r*.86,'foot')}
 for(const [x,z,a,b] of strapiombi())add(TEA[0]+x,TEA[1]+z,a,b,'foot')
 add(0,0,44.9,44.9,'car')
 // muretto con siepe tutto attorno, aperto davanti
 for(const s of [-1,1])add(s*44.7,0,.3,44.9,'foot');add(0,-44.7,44.9,.3,'foot');let x=-44.9;for(const [a,b] of [...VARCHI,[44.9,44.9]]){if(a>x)add((x+a)/2,44.7,(a-x)/2,.3,'foot');x=b}
 for(const s of [SCALA.x0,SCALA.x1])add(SK[0]+s,SK[1]+SCALA.z0+1.3,.08,1.3,'foot')
 add(CHIOSCO[0],CHIOSCO[1],2.1,1.5,'foot');for(const [X,Z] of PIANTE)add(X,Z,.35,.35,'foot');for(const [X,Z,g] of PANCHE)add(X,Z,abs(Math.cos(g))>.5?.95:.3,abs(Math.cos(g))>.5?.3:.95,'foot');for(const [X,Z] of ARENA.lamps)add(X,Z,.17,.17)
}
// ------------------------------------------------ skate
export const SKATE={costo:5,tempo:120,premi:[[1500,60],[4000,150],[9000,300]]}
/** tubi e spigoli su cui si scivola, nel modello: [x0,z0,h0,x1,z1,h1] rispetto al piano */
export const BINARI=[[1.35,.83,.93,2.55,.83,1.32],[2.55,.83,1.32,6.25,.83,1.32],[6.25,.83,1.32,7.45,.83,.93],[12.41,-1.2,.72,12.41,-3.65,1.52],[2.62,-.74,1.12,6.18,-.74,1.12],[2.62,-.22,1.12,6.18,-.22,1.12],[1.75,5.1,.26,7.05,5.1,.26],[1.75,7,.26,7.05,7,.26],[-14.2,3.24,.49,-11.7,3.24,.49]]
const dentroSk=(x,z)=>{const [X,Z]=nelLotto(x,z);return [X-SK[0],Z-SK[1]]},fuoriSk=(a,b)=>dalLotto(a+SK[0],b+SK[1]),H=(x,z)=>quotaSkate(...dentroSk(x,z))
export const nuovoSkate=(x,z,a)=>({x,z,y:H(x,z),a,v:0,vx:0,vy:0,vz:0,aria:false,binario:null,flip:0,presa:0,gira:0,spinta:0,giu:0,hs:0,hl:0,alto:0,sbanda:0,volo:0,quota0:0,eventi:[]})
/** un passo della tavola. w = verso voluto (rad) o null, forza 0…1, frena */
export function rotola(p,dt,w=null,forza=0){
 const G=9.8,ev=(k,n=0)=>p.eventi.push([k,n])
 if(p.giu>0){p.giu=Math.max(0,p.giu-dt);p.v*=Math.exp(-dt*5);p.y=H(p.x,p.z);p.aria=false;p.binario=null;return p}
 const giro=w==null?0:Math.atan2(Math.sin(w-p.a),Math.cos(w-p.a))
 if(p.binario){
  const q=p.binario,[ax,az,ah,bx,bz,bh]=BINARI[q.i],L=Math.hypot(bx-ax,bz-az);q.s+=q.d*q.v*dt;q.v=Math.max(.8,q.v-dt*.5);const k=q.s/L,[X,Z]=fuoriSk(ax+(bx-ax)*lim(k,0,1),az+(bz-az)*lim(k,0,1));p.x=X;p.z=Z;p.y=PIANO+ah+(bh-ah)*lim(k,0,1)+.02;ev('grind',dt)
  if(k<0||k>1){const altro=BINARI.findIndex((b,i)=>i!==q.i&&(Math.hypot(b[0]-(k>1?bx:ax),b[1]-(k>1?bz:az))<.05||Math.hypot(b[3]-(k>1?bx:ax),b[4]-(k>1?bz:az))<.05));if(altro>=0){const b=BINARI[altro],inizio=Math.hypot(b[0]-(k>1?bx:ax),b[1]-(k>1?bz:az))<.05;q.i=altro;q.d=inizio?1:-1;q.s=inizio?.01:Math.hypot(b[3]-b[0],b[4]-b[1])-.01}
   else{p.binario=null;p.aria=true;p.volo=0;p.quota0=p.y;p.vx=Math.sin(p.a)*q.v;p.vz=-Math.cos(p.a)*q.v;p.vy=.6}}
  return p
 }
 const s=Math.sin(p.a),c=-Math.cos(p.a),e=.1
 if(!p.aria){
  const h=H(p.x,p.z);let hs=(H(p.x+s*e,p.z+c*e)-H(p.x-s*e,p.z-c*e))/(2*e);const hl=(H(p.x-c*e,p.z+s*e)-H(p.x+c*e,p.z-s*e))/(2*e);hs=lim(hs,-3.4,3.4);p.hs+=(hs-p.hs)*Math.min(1,dt*22);p.hl+=(lim(hl,-2,2)-p.hl)*Math.min(1,dt*14)
  const n=Math.sqrt(1+hs*hs);p.v-=G*hs/n*dt;p.v-=Math.sign(p.v)*Math.min(abs(p.v),(.22+abs(p.v)*.035)*dt)
  // lo sterzo: si piega verso dove si guarda; all'indietro basta spingere e la tavola si rigira
  if(w!=null){if(p.v<-.6&&abs(giro)<1.9){p.a+=PI;p.v=-p.v;p.gira=PI}else p.a+=lim(giro*3.4,-2.9,2.9)*dt;const f=Math.cos(giro);if(f<-.45)p.v-=Math.sign(p.v)*Math.min(abs(p.v),5*dt);else if(abs(hs)<.45&&p.v<6.4)p.v+=forza*(p.v<2?4.4:2.6)*dt;p.spinta=f>-.45&&abs(hs)<.3&&p.v<6.2?p.spinta+dt:0}else p.spinta=0
  p.a+=lim(p.hl*p.v*.11,-.9,.9)*dt;p.sbanda+=((w==null?0:lim(giro,-1,1))*Math.min(1,abs(p.v)/3)-p.sbanda)*Math.min(1,dt*7)
  const o=p.v/n*dt,X=p.x+s*o,Z=p.z+c*o,d=Math.sign(p.v)||1,avanti=H(p.x+s*d*.16,p.z+c*d*.16)-h
  if(avanti>.15+Math.max(0,hs*d)*.3){if(abs(p.v)>4.2){p.giu=1.5;ev('caduta')}else if(abs(p.v)>.8)ev('urto');p.v*=-.22;return p}
  const [a,b]=dentroSk(X,Z);if(abs(a)>14.4||abs(b)>9.35){p.v*=-.25;if(abs(p.v)>.4)ev('urto');p.x+=(ARENA.u-ARENA.dir*SK[1]-p.x)*dt*.1;p.z+=(ARENA.z+ARENA.dir*SK[0]-p.z)*dt*.1;return p}
  const vy=p.v*hs/n,y=h+vy*dt-G*dt*dt/2,k=H(X,Z);p.x=X;p.z=Z
  if(y-k>.012&&(y-k>.05||vy>.8)){p.aria=true;p.volo=0;p.quota0=h;p.y=y;p.vy=vy;const m=p.v/n,su=hs*d>1.15;p.vx=s*m*(su?-.22:1);p.vz=c*m*(su?-.22:1);if(su){p.torna=1;ev('decollo',abs(p.v))}else p.torna=0}else p.y=k
  return p
 }
 // in aria
 p.volo+=dt;p.vy-=G*dt;if(p.flip>0)p.flip=Math.min(1,p.flip+dt/.5);if(p.torna){const g=Math.min(PI-(p.fatto||0),dt*PI/.55);p.fatto=(p.fatto||0)+g;p.a+=g}else if(w!=null){const g=lim(giro*4,-4.2,4.2)*dt;p.a+=g;p.girato=(p.girato||0)+g}
 p.sbanda*=Math.exp(-dt*4);p.hs+=(0-p.hs)*Math.min(1,dt*(p.torna?1.5:5));p.hl*=Math.exp(-dt*5)
 let X=p.x+p.vx*dt,Z=p.z+p.vz*dt;const [a,b]=dentroSk(X,Z);if(abs(a)>14.4){p.vx*=0;p.vz*=-.2;X=p.x;Z=p.z}if(abs(b)>9.35){p.vx*=-.2;p.vz*=0;X=p.x;Z=p.z}
 const y=p.y+p.vy*dt,k=H(X,Z);if(k-y>.2&&k-H(p.x,p.z)>.12){p.vx*=-.2;p.vz*=-.2;p.y=y;return p}
 // si aggancia a un tubo se ci passa sopra scendendo
 if(p.vy<.4)for(const [i,[ax,az,ah,bx,bz,bh]] of BINARI.entries()){const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,t=(a-ax)*ux+(b-az)*uz,l=(a-ax)*uz-(b-az)*ux,hh=PIANO+ah+(bh-ah)*lim(t/L,0,1);if(t>-.05&&t<L+.05&&abs(l)<.3&&y>hh-.12&&y<hh+.24){const [W0,W1]=dalLotto(ux,uz),[O0,O1]=dalLotto(0,0),wx=W0-O0,wz=W1-O1,vv=p.vx*wx+p.vz*wz;if(abs(vv)<1.1)continue;if(p.flip&&p.flip<.85)break;p.binario={i,s:lim(t,0,L),d:Math.sign(vv),v:abs(vv)+.3};p.aria=false;p.flip=0;p.a=Math.atan2(wx*Math.sign(vv),-wz*Math.sign(vv));ev('aggancio');return p}}
 p.x=X;p.z=Z;if(y>k){p.y=y;return p}
 // atterraggio
 p.y=k;p.aria=false;const alto=p.quota0,S=Math.sin(p.a),C=-Math.cos(p.a),q=lim((H(X+S*e,Z+C*e)-H(X-S*e,Z-C*e))/(2*e),-3.4,3.4),m=Math.sqrt(1+q*q),va=p.vx*S+p.vz*C,storta=abs(p.vx*C-p.vz*S);p.v=va/m+p.vy*q/m*(p.torna?1:.75);p.hs=q
 const male=p.flip>0&&p.flip<.86||storta>2.6&&storta>abs(va)*1.6;p.flip=0;p.torna=0;p.fatto=0;const g=p.girato||0;p.girato=0
 if(male){p.giu=1.5;ev('caduta')}else ev('atterra',[p.volo,g]);p.alto=alto;return p
}
export function salta(p,forza=1){if(p.giu>0)return false;if(p.binario){const q=p.binario;p.binario=null;p.aria=true;p.volo=0;p.quota0=p.y;p.vx=Math.sin(p.a)*q.v;p.vz=-Math.cos(p.a)*q.v;p.vy=2.7*forza;p.eventi.push(['salto',0]);return true}if(p.aria)return false;const n=Math.sqrt(1+p.hs*p.hs);p.aria=true;p.torna=0;p.volo=0;p.quota0=p.y;p.vx=Math.sin(p.a)*p.v/n;p.vz=-Math.cos(p.a)*p.v/n;p.vy=3.35*forza+p.v*p.hs/n*.8;p.y+=.02;p.eventi.push(['salto',0]);return true}
/** punto d'azione: la rastrelliera degli skate in cima alla scala, le gradinate */
export function postoArena(s){
 if(abs(s.x-ARENA.u)>46||abs(s.z-ARENA.z)>46||!s.parked)return null;const [X,Z]=nelLotto(s.x,s.z)
 {const a=X-SK[0],b=Z-SK[1];if(a>-.9&&a<4.3&&b>6.2&&b<12.8)return {act:'skate',label:'Prendi lo skate · '+SKATE.costo+' CR',costo:SKATE.costo,x:s.x,z:s.z}}
 if(Math.hypot(X-CHIOSCO[0],Z-CHIOSCO[1])<4)return {act:'guidaarena',label:'Chiedi alla guida del teatro',x:s.x,z:s.z}
 const a=X-TEA[0],b=Z-TEA[1],h=forme().t.quota(a,b);if(h>.3&&h<4.6&&b<.2&&Math.hypot(a,b)<22.5)return {act:'teatro',label:'Siediti e guarda lo spettacolo · '+SPETTACOLO.costo+' CR',costo:SPETTACOLO.costo,x:s.x,z:s.z}
 return null
}
/** il giro in skate: noleggio di due minuti a punti */
export function saliSkate(s,{nap=()=>{},dopo=()=>{},dillo=()=>{},suona=()=>{},dati={}}={}){
 let fine=false;const [x,z]=fuoriSk(-.7,6.9);giocata.chi=s;s.armed=0;nap();const p=nuovoSkate(x,z,ARENA.dir>0?PI/2:-PI/2),vista={cam:[0,0,0],aim:[0,0,0],io:1,mira:1}
 const chiudi=()=>{const g=act.combo;if(g.n){const n=Math.round(g.somma*g.n);act.punti+=n;if(n>=150)dillo('+'+n+' PUNTI · '+g.nomi.slice(-3).join(' + '),1.8)}act.combo={n:0,somma:0,nomi:[],t:0}},trick=(nome,n)=>{const g=act.combo;g.n++;g.somma+=n;g.nomi.push(nome);g.t=1.1}
 const giu=()=>{if(fine)return;fine=true;chiudi();nap();if(s.act===act)s.act=null;if(giocata.vista===vista)giocata.vista=giocata.occhio=null;const [a,b]=fuoriSk(1.7,8.3);s.x=a;s.z=b;s.a=s.look=ARENA.dir>0?PI/2:-PI/2;s.tilt=0;s.walk=0
  const era=dati.record||0;let premio=0;for(const [k,v] of SKATE.premi)if(act.punti>=k&&!(dati.presi||0)>0&&k>era)premio+=v;dati.record=Math.max(era,act.punti);dopo({punti:act.punti,record:act.punti>era&&act.punti>0,premio})}
 const act=s.act={kind:'gesto',skate:1,p,x,z,a:p.a,y:0,siede:0,t:0,v:0,gesto:null,quota:p.y,cmd:{},punti:0,resta:SKATE.tempo,combo:{n:0,somma:0,nomi:[],t:0},r:3.3,ferma(){if(act.t>.6)giu()},
  salta(){salta(p)},flip(){if(p.giu>0)return;if(!p.aria)salta(p);if(p.aria&&!p.flip){p.flip=.001;p.nome='KICKFLIP'}},presa(){if(p.aria)p.presa=1},
  passo(dt){act.t+=dt;act.resta-=dt;const q=act.cmd,f=q.forward||0,l=q.side||0,n=Math.min(1,Math.hypot(f,l)),w=n>.15?s.look+Math.atan2(l,f):null,k=Math.max(1,Math.ceil(dt*180));for(let i=0;i<k;i++)rotola(p,dt/k,w,n)
   let gr=0;for(const [e,v] of p.eventi){if(e==='grind'){gr+=v;continue}suona(e,p);if(e==='atterra'){const [volo,g]=v,su=volo>.2;if(p.nome&&su){trick(p.nome,220);p.nome=null}else if(su&&act.salto)trick('OLLIE',50);if(p.presa){trick('GRAB',140);p.presa=0}if(abs(g)>2.6)trick(abs(g)>5.6?'360':'180',abs(g)>5.6?320:130);if(act.rampa){trick('AIR',Math.round(60+volo*190));act.rampa=0}act.salto=0}
     else if(e==='salto')act.salto=1;else if(e==='decollo')act.rampa=1;else if(e==='aggancio'){if(p.nome){trick(p.nome,220);p.nome=null}trick('GRIND',60)}else if(e==='caduta'){act.combo={n:0,somma:0,nomi:[],t:0};p.nome=null;p.presa=0;act.salto=act.rampa=0;dillo('CADUTA!',1.2)}}p.eventi.length=0;if(gr)act.combo.somma+=gr*130
   if(!p.aria&&!p.binario&&act.combo.n&&(act.combo.t-=dt)<0)chiudi();if(act.resta<=0||s.stars>1)return giu()
   if(p.gira)p.gira=Math.max(0,p.gira-dt*9)
   s.x=act.x=p.x;s.z=act.z=p.z;s.a=act.a=p.a;act.quota=p.y
   const L=s.look,sx=Math.sin(L),sz=-Math.cos(L);let r=3.3;const y=p.y+Math.min(3.6,Math.max(.45,1.5+(s.tilt||0)));for(let d=.6;d<3.3;d+=.3)if((quotaArena(p.x-sx*d,p.z-sz*d)??TERRA)>y-.35){r=Math.max(.8,d-.3);break}act.r+=(r-act.r)*Math.min(1,dt*6);act.cy=(act.cy??p.y)+(p.y-(act.cy??p.y))*Math.min(1,dt*7);vista.cam=[p.x-sx*act.r,Math.max((quotaArena(p.x-sx*act.r,p.z-sz*act.r)??TERRA)+.3,act.cy+Math.min(3.6,Math.max(.45,1.5+(s.tilt||0)))),p.z-sz*act.r];vista.aim=[p.x,act.cy+.95,p.z];giocata.vista=vista;giocata.occhio=vista.cam}}
 s.look=p.a;s.tilt=.1;act.passo(.001);return act
}
const smor=k=>k*k*(3-2*k)
/** chi sta sullo skate: centro della tavola, corpo di traverso, gambe che ammortizzano */
export function posaSkate(p,t=0,rit=0){
 const a=p.a+(p.gira||0),s=Math.sin(a),c=-Math.cos(a),n=Math.sqrt(1+p.hs*p.hs),k=1/n,q=p.hs/n,rx=-c,rz=s
 // versori: avanti lungo la tavola, su (tra verticale e perpendicolare alla rampa), lato
 const l=p.sbanda*.34+lim(p.hl,-1.2,1.2)*-.12,ux=-s*q*.62+rx*l,uy=1-(1-k)*.62,uz=-c*q*.62+rz*l,A=(f,u,d)=>[p.x+s*k*f+ux*u+rx*d,p.y+q*f+uy*u,p.z+c*k*f+uz*u+rz*d]
 const aria=p.aria?Math.min(1,p.volo*6):0,pie=p.spinta>.25&&!p.aria&&!p.binario?((t*1.15)%1):-1,sp=pie>=0?Math.sin(PI*Math.min(1,pie/.55))*(pie<.55?1:0):0
 if(p.giu>0){const g=smor(Math.min(1,(1.5-p.giu)/.3))*smor(Math.min(1,p.giu/.45));return {x:p.x,z:p.z,a:a+PI/2,A:{giu:1,seat:.93-.66*g,f:.55*g,r:0,su:0,km:[.2,.2],piano:[1,1],mani:[A(.34,.95-.78*g,.42),A(-.34,.95-.78*g,.42)],piedi:[A(.2+.2*g,.1,-.1+.3*g),A(-.24-.12*g,.1,.12*g)]}}}
 const giu=.09+.1*Math.min(1,abs(p.hs))+(p.binario?.12:0)+aria*(.12+(p.flip?.12:0)+(p.presa?.2:0))+(p.atterra||0)*.2+sp*.05,b=p.binario?1:Math.max(aria,Math.min(1,abs(p.sbanda))*.5),su=p.flip?.16*Math.sin(PI*p.flip):0
 const S=.19+su,ma=p.presa&&p.aria?A(.05,.2,.24):A(.5+.12*b,1.02+.34*b-giu,.12)
 return {x:p.x+ux*.55-rx*.02,z:p.z+uz*.55-rz*.02,a:a+PI/2,A:{giu:1,seat:uy*(1.03-giu)+su*.5,f:.12+giu*.9+(p.presa&&p.aria?.35:0),r:l*.7-q*.12,su:0,testa:-1.05,km:[.15,.15],piano:[1,1],polo:[[.75,.35,-.65],[.75,.35,-.65]],
  mani:[ma,A(-.52-.1*b,.98+.3*b-giu+Math.sin(t*2.1)*.02,.08)],piedi:[A(.24,S,0),pie>=0?A(.1-.62*Math.min(1,pie/.55)+(pie>.55?.36*smor((pie-.55)/.45):0)+(pie>.55?.0:0),pie<.55?.1:.1+.14*Math.sin(PI*(pie-.55)/.45),.2*(pie<.55?1:1-smor((pie-.55)/.45))):A(-.28,S,0)]}}
}
// ------------------------------------------------ teatro
export const SPETTACOLO={costo:10,dura:138,fine:120}
export const teatro={t:60,chi:null}
/** battute dell'attore [da, a, testo] */
export const COPIONE=[[3,10,'Cittadini della Riviera, benvenuti! Le pietre su cui sedete hanno duemila anni.'],[11,18,'Qui il mare ascoltava i poeti, e il vento portava le parole fino alle navi.'],[19,27,'Vi canto di Livia, che attese al molo mille notti il suo marinaio.'],[28,36,'«Se torni con la luna, lascerò accesa la lampada. Se non torni, sarò io la lampada.»'],[37,44,'E ora largo: Drusus e Kallias si contendono la corona d’alloro!'],[108,116,'Onore al vincitore, onore al vinto. Grazie, amici: tornate a trovarci!']]
export const GUIDA=['Teatro del primo secolo: le gradinate si chiamano cavea, il semicerchio in basso orchestra.','La scena alta otto metri rimandava la voce fino all’ultima fila, senza microfoni.','I primi posti erano dei magistrati, in alto stavano le donne e i forestieri.','Le otto colonne davanti alla scena sono corinzie: guardate le foglie d’acanto.','Lo spettacolo dura due minuti e ricomincia da capo quando vi sedete.']
let file=null
/** raggi delle file dove ci si siede, dal basso: [raggio, altezza] */
export function filari(){if(file)return file;file=[];const q=forme().t.quota,a=-PI/2+.32;let h=0;for(let r=5.5;r<23;r+=.04){const k=q(Math.cos(a)*r,Math.sin(a)*r);if(k==null){if(r>9)break;continue}if(k-h>.3&&k-h<.6){file.push([r,k]);h=k}else if(abs(k-h)>.05)h=k}return file}
/** posto a sedere nel mondo: angolo (rad, −π/2 = in mezzo) e fila */
export function sedile(a,i){const [r,h]=filari()[i],R=r+.2,[x,z]=dalLotto(TEA[0]+Math.cos(a)*R,TEA[1]+Math.sin(a)*R),[ox,oz]=dalLotto(TEA[0],TEA[1]);return {x,z,y:TERRA+h-.44,a:Math.atan2(ox-x,-(oz-z))}}
export function guarda(s,{nap=()=>{},dopo=()=>{},dillo=()=>{},rete=false}={}){
 const [X,Z]=nelLotto(s.x,s.z),r=Math.hypot(X-TEA[0],Z-TEA[1]),da={x:s.x,z:s.z,a:s.a};let ang=Math.atan2(Z-TEA[1],X-TEA[0]);ang=lim(ang>0?ang-2*PI:ang,-PI+.12,-.12);let i=0;for(const [k,[R]] of filari().entries())if(abs(R-r)<abs(filari()[i][0]-r))i=k
 const q=sedile(ang,i);let fine=false,detta=-1,visto=false;giocata.chi=s;s.armed=0;nap();if(!rete)teatro.t=0
 const alza=()=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;teatro.chi=null;s.x=da.x;s.z=da.z;s.a=s.look=q.a;s.tilt=0;dopo(visto)}
 const act=s.act=teatro.chi={kind:'relax',siede:1,alto:.46,quota:q.y,x:q.x,z:q.z,a:q.a,t:0,v:0,gesto:null,libero:true,ferma:alza,passo(dt){act.t+=dt;s.x=q.x;s.z=q.z;s.a=q.a;const u=teatro.t%SPETTACOLO.dura,k=COPIONE.findIndex(([a,b])=>u>=a&&u<b);if(k>=0&&k!==detta){detta=k;dillo('«'+COPIONE[k][2].replace(/[«»]/g,'')+'»',COPIONE[k][1]-COPIONE[k][0]-.4)}if(u>SPETTACOLO.fine&&act.t>60&&!visto){visto=true;dopo.premio?.()}}}
 s.x=q.x;s.z=q.z;s.look=q.a;s.tilt=-.06;return act
}
