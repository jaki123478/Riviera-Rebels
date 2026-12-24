// Piccioni senza finestra: il becco tocca terra, i passi stanno a terra, lo stormo parte, gira compatto sopra la piazza senza toccarsi e torna a posarsi.
import '../src/free.js' // ordine dei moduli come nel gioco
import {near,ground} from '../src/solid.js'
import {COLOMBI,PIAZZE,stormo,avanti,paura} from '../src/stormopiazza.js'
import {andatura,beccata} from '../src/movimenti/piccione.js'
import {formaPiccione,piega,BECCO} from '../src/formapiccione.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
let seme=7;const caso=()=>(seme=(seme*16807)%2147483647)/2147483647
const fermo={yaw:0,capo:0,collo:0,avanti:0,corpo:0,apri:0,ala:0,coda:0,gambaS:0,gambe:0}
// 1. forma: misure vere, facce dritte, due livree diverse
{const g=formaPiccione(),p=g.attributes.position,s=g.attributes.snodo,B={};for(let i=0;i<p.count;i++){const k=s.getX(i),P=piega([p.getX(i),p.getY(i),p.getZ(i)],k,s.getY(i),{...fermo,apri:1});for(let j=0;j<3;j++){const b=(B[j]??=[9,-9]);b[0]=Math.min(b[0],P[j]);b[1]=Math.max(b[1],P[j])}vero(P.every(Number.isFinite),'punto rotto')}
 vero(B[0][1]-B[0][0]>.6&&B[0][1]-B[0][0]<.72,'apertura '+(B[0][1]-B[0][0]));vero(B[2][1]-B[2][0]>.3&&B[2][1]-B[2][0]<.4,'lungo '+(B[2][1]-B[2][0]));vero(B[1][0]>-.002&&B[1][1]<.29,'alto '+B[1]);vero(g.index.count/3<1900,'triangoli '+g.index.count/3)
 const m=k=>{const a=g.attributes[k].array;let t=0;for(const x of a)t+=x;return t/a.length};vero(m('color')>m('scura')*2.4,'livree troppo simili '+m('color')+' '+m('scura'));console.log('triangoli',g.index.count/3)}
// 2. beccata: la punta del becco arriva a terra e non ci entra
{let giu=9,su=-9;for(let t=0;t<3;t+=.01){const q=beccata(t,3,.5),y=piega(BECCO,1,1,{...fermo,...q})[1];giu=Math.min(giu,y);su=Math.max(su,y)}vero(giu>-.004&&giu<.012,'becco a '+giu);vero(su>.2,'testa mai su '+su)}
// 3. passo: la testa resta ferma nell'aria mentre il corpo avanza, poi scatta
{let ferma=0,tot=0,pr=null;for(let a=0;a<.9;a+=.001){const h=a+andatura(a,.3).testa;if(pr!=null){tot++;if(Math.abs(h-pr)<.00045)ferma++}pr=h}vero(ferma/tot>.55,'testa ferma solo '+ferma/tot)}
// 4. stormi
for(const q of PIAZZE.slice(0,2)){
 const e={suolo:(x,z)=>ground(x,z)??0,libero:(x,z)=>!near(x,z,.22,'foot').length,pericoli:[],botto:null,buio:0,pioggia:0,lontano:false},S=stormo(q,e,caso),dt=1/30,via=(s,f)=>{for(let t=0;t<s;t+=dt){avanti(S,dt,e,caso);f?.(t)}}
 S.prossimo=1e9;vero(S.uccelli.every(b=>e.libero(b.x,b.z)),q.nome+' nasce dentro un ostacolo');vero(S.uccelli.filter(b=>b.scuro).length===q.n/2,'metà scuri')
 let becca=0,passo=0,tot=0,dentro=0,salto=0;const P=S.uccelli.map(b=>[b.x,b.z]);via(40,()=>{S.uccelli.forEach((b,i)=>{tot++;if(b.atto==='becca')becca++;if(b.atto==='passo')passo++;if(!e.libero(b.x,b.z))dentro++;salto=Math.max(salto,Math.hypot(b.x-P[i][0],b.z-P[i][1]));P[i]=[b.x,b.z]})})
 vero(becca/tot>.3&&passo/tot>.12,`${q.nome}: beccano ${(becca/tot).toFixed(2)} camminano ${(passo/tot).toFixed(2)}`);vero(!dentro,'dentro gli ostacoli '+dentro);vero(salto<.05,'scatti a terra '+salto)
 // uno che passeggia: qualcuno si sposta, lo stormo resta
 const b0=S.uccelli[0];e.pericoli=[{x:b0.x+2,z:b0.z,v:1.2}];via(1.2);vero(S.umore==='terra','un passante non fa partire tutti');e.pericoli=[]
 // uno che corre: partono tutti
 via(3);{const b=S.uccelli[1];e.pericoli=[{x:b.x+1,z:b.z,v:5}]}via(1.8);vero(S.umore==='volo'&&S.uccelli.every(b=>b.stato==='volo'),q.nome+' non partono tutti');e.pericoli=[]
 let basso=99,alto=0,largo=0,tocca=99,scatto=0,ox=S.uccelli.map(b=>[b.x,b.y,b.z]),raggio=0,n=0,acc=0,ov=S.uccelli.map(b=>[b.vx,b.vz])
 via(6);S.dura=1e9;ox=S.uccelli.map(b=>[b.x,b.y,b.z])
 via(30,()=>{const U=S.uccelli;let cx=0,cz=0;for(const b of U){cx+=b.x/q.n;cz+=b.z/q.n}let r=0;U.forEach((b,i)=>{basso=Math.min(basso,b.y);alto=Math.max(alto,b.y);largo=Math.max(largo,Math.hypot((b.x-q.x)/q.rx,(b.z-q.z)/q.rz));r+=Math.hypot(b.x-cx,b.z-cz)/q.n;scatto=Math.max(scatto,Math.hypot(b.x-ox[i][0],b.y-ox[i][1],b.z-ox[i][2]));ox[i]=[b.x,b.y,b.z];for(let j=0;j<i;j++)tocca=Math.min(tocca,Math.hypot(b.x-U[j].x,b.y-U[j].y,b.z-U[j].z))});raggio+=r;n++})
 console.log(q.nome,'quota',basso.toFixed(1),alto.toFixed(1),'raggio medio dello stormo',(raggio/n).toFixed(1),'largo',largo.toFixed(2),'più vicini',tocca.toFixed(2),'passo massimo',scatto.toFixed(2))
 vero(basso>7&&alto<27,'quota '+basso+' '+alto);vero(raggio/n<7,'stormo sparso '+raggio/n);vero(largo<1.7,'fuori dalla piazza '+largo);vero(tocca>.12,'si toccano '+tocca);vero(scatto<.5,'scatti in volo '+scatto)
 // atterrano tutti, dolcemente, in posti liberi
 S.dura=0;let urto=0;ox=S.uccelli.map(b=>b.y);via(16,()=>S.uccelli.forEach((b,i)=>{if(b.stato==='terra'&&S.terraPrima?.[i]!=='terra')urto=Math.max(urto,(ox[i]-b.y)/dt);(S.terraPrima??=[])[i]=b.stato;ox[i]=b.y}))
 vero(S.umore==='terra'&&S.uccelli.every(b=>b.stato==='terra'&&e.libero(b.x,b.z)),q.nome+' non si posano '+S.umore);vero(urto<2,'atterraggio duro '+urto)
 // sera: vanno via; mattina: tornano
 e.buio=1;via(60);vero(S.umore==='assente','di notte restano '+S.umore);e.buio=0;via(45);vero(S.umore==='terra','al mattino non tornano '+S.umore)
 e.botto={x:q.x,z:q.z};via(.1);e.botto=null;vero(S.umore==='volo','lo sparo non li fa partire')
}
vero(paura(1.4)[1]<paura(5)[1]&&paura(20)[1]>12,'paura');console.log('ok piccioni:',bene)
