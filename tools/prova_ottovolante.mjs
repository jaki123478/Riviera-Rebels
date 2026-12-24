// Montagne russe: forma del tracciato, tempi dei treni, sostegni, passaggio a piedi e un giro intero con il giocatore a bordo
import {Drive} from '../src/free.js'
import {near} from '../src/solid.js'
import {linea,pali,treno,vagone,GIRO,MOLO,muovi,treni,postoTreno,sali,occhio,passeggeroTreno,suMolo} from '../src/ottovolante.js'
let n=0,no=0;const ok=(t,v,i='')=>{n++;if(!v)no++;if(!v)console.log('NO ',t,i)}
const r=linea(),N=r.n,D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
ok('passo uguale',r.P.every((p,j)=>Math.abs(D(p,r.P[(j+1)%N])-r.ds)<.06));const vm=Math.max(...r.V);ok('velocità',vm>18&&vm<23,vm)
let gM=-9,gm=9,la=0;for(let j=0;j<N;j++){const a=r.T[(j-3+N)%N],b=r.T[(j+3)%N],k=[0,1,2].map(i=>(b[i]-a[i])/(6*r.ds)*r.V[j]**2/9.81+(i===1?1:0));gM=Math.max(gM,dot(k,r.U[j]));gm=Math.min(gm,dot(k,r.U[j]));la=Math.max(la,Math.abs(dot(k,r.S[j])))}
ok('forze sui passeggeri',gM<4&&gm>-.3&&la<.8,[gM,gm,la].map(v=>v.toFixed(2)));ok('riferimenti dritti',r.P.every((_,j)=>Math.abs(dot(r.S[j],r.U[j]))<1e-6&&Math.abs(dot(r.T[j],r.U[j]))<1e-6&&r.U[j][1]>.3))
let q=1e9;for(let i=0;i<N;i++)for(let j=i+25;j<N;j++)if(N-(j-i)>=25)q=Math.min(q,D(r.P[i],r.P[j]));ok('tratti lontani fra loro',q>4,q)
const P=pali();ok('sostegni',P.length>35&&P.every(p=>p.x>32.9),P.length);for(const p of P)ok('sostegno libero dal binario',r.P.every((c,i)=>{const d=Math.min(Math.abs(i-p.j),N-Math.abs(i-p.j));return d<6||c[1]>p.y+1||Math.hypot(c[0]-p.x,c[2]-p.z)>1.7}),p.j)
let salto=0,vicini=1e9,pr=null;for(let t=0;t<r.giro*2;t+=.05){const a=treno(0,t),b=treno(1,t);if(pr!=null){let d=a.s-pr;if(d<-10)d+=r.L;salto=Math.max(salto,Math.abs(d-a.v*.05))}pr=a.s;let d=Math.abs(a.s-b.s);vicini=Math.min(vicini,Math.min(d,r.L-d))}ok('i treni non saltano',salto<.05,salto);ok('i treni non si toccano',vicini>GIRO.vagoni*GIRO.passo+20,vicini)
ok('vagoni del treno in stazione davanti ai cancelletti',Array.from({length:GIRO.vagoni},(_,i)=>vagone(0,i,0)).every(w=>Math.abs(w.p[0]-34)<1.1&&w.p[2]>MOLO.z0),'')
// a piedi: dal marciapiede alla banchina
for(let x=11;x<32;x+=.25)ok('si entra dal varco',!near(x,-151,.35,'foot').length||x>24,x);ok('si cammina sul molo',suMolo(20,-140)&&suMolo(30,-160)&&!suMolo(34,-150))
// un giro intero
const s=new Drive();s.fx=()=>{};s.tell=()=>{};s.peds.length=0;s.parked={x:9000,z:9000,a:0,v:0,turn:0,vx:0,boost:false,drift:false};s.x=31;s.z=-151;s.a=s.look=Math.PI/2
let t=0;while(postoTreno(s)?.aspetta&&t<80){muovi(.1);t+=.1}ok('il treno arriva',t<r.giro/2+1,t);ok('davanti ai vagoni si sale',postoTreno(s)?.act==='montagne'&&postoTreno(s).costo===GIRO.costo)
let fine=null;const a=sali(s,{dopo:g=>fine=g});ok('a bordo',a&&s.act===a);let alto=0,nuota=false,giro=0,era=s.look,scatto=0,lontano=0;s.look+=.6;era=s.look
for(let i=0;i<60*110&&s.act;i++){muovi(1/60);s.step(1/60,{});a.passo(1/60);if(!s.act)break;const w=vagone(treni.k,0),o=occhio(treni.k,s.look,s.tilt,a.a);alto=Math.max(alto,o.E[1]);nuota||=!!s.nuoto;scatto=Math.max(scatto,Math.abs(Math.atan2(Math.sin(s.look-era),Math.cos(s.look-era))));era=s.look;giro=i/60;const d=[0,1,2].map(e=>o.A[e]-o.E[e]);ok('la vista è un numero',o.A.every(Number.isFinite)&&Math.abs(Math.hypot(...d)-1)<.05);lontano=Math.max(lontano,Math.hypot(s.x-w.p[0],s.z-w.p[2]));if(i===2400)ok('gli altri vedono chi è a bordo',!!passeggeroTreno(s.x,s.z,0))}
ok('giro completo',fine===true,fine);ok('si sale in alto',alto>23,alto);ok('niente nuoto sul treno',!nuota);ok('si scende sul molo',suMolo(s.x,s.z)&&!s.act,s.x+' '+s.z);ok('il giro dura il giusto',giro>50&&giro<85,giro);ok('la visuale gira col treno senza scatti',scatto<.12,scatto);ok('il corpo segue il vagone',lontano<1.2,lontano)
console.log(no?'FALLITI '+no:'ottovolante ok '+n)
process.exit(no?1:0)
