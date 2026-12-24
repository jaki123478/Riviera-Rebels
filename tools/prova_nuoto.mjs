// Prova del nuoto senza grafica: gradini, tuffi, rana, stile libero, uscita dal bordo, mare, pontile, barca e lago. node tools/prova_nuoto.mjs
import {Drive as Sim} from '../src/free.js'
import {segui,piede} from '../src/livelli.js'
import {ground} from '../src/solid.js'
import {acque,esciDallAcqua,appiglio,tuffabile,tuffo} from '../src/nuoto.js'
import {interact} from '../src/town.js'
import {rideFor,board} from '../src/rides.js'
let male=0;const ok=(n,v,t='')=>{console.log((v?'ok   ':'MALE ')+n+(t!==''?' · '+t:''));if(!v)male++}
const dt=1/60,s=new Sim(()=>{});interact(s);s.step(dt,{});s.parked??={x:s.x,z:s.z,a:s.a,v:0,turn:0,vx:0};s.vtype??='car';s.fleet=s.fleet||[]
const metti=(x,z,a,y=null)=>{s.nuoto=null;s.act=null;s.x=x;s.z=z;s.a=s.look=a;s.mx=s.mz=0;s.jump=s.up=0;s.hp=100;piede.y=y;piede.x=x;piede.z=z;segui(x,z);s.eraFuori=null}
const vai=(sec,i={},f)=>{let salto=0,px=s.x,pz=s.z,py=s.nuoto?.y??null;for(let k=0;k<sec*60;k++){s.step(dt,i);segui(s.x,s.z);const d=Math.hypot(s.x-px,s.z-pz);if(d>salto)salto=d;const y=s.nuoto?.y??null;if(y!=null&&py!=null&&Math.abs(y-py)>.16)vai.scatto=Math.max(vai.scatto||0,Math.abs(y-py));px=s.x;pz=s.z;py=y;if(f?.())break}return salto}
const [terrazza,attico,principe,mare,lago]=acque(),centro=r=>[(r[0]+r[1])/2,(r[2]+r[3])/2],verso=(x,z)=>Math.atan2(x-s.x,-(z-s.z))
const avanti={gas:1},corri={gas:1,boost:true}
// 1. gradini della piscina del Vesper
{const q=terrazza.scala,[cx,cz]=centro(q);metti(cx,cz,0,1.28);const [mx,mz]=centro(terrazza.r);
 // dai gradini verso il centro della vasca
 s.a=s.look=verso(mx,mz);let g=0;vai(6,avanti,()=>{g=Math.max(g,s.guado||0);return !!s.nuoto});ok('Vesper: dai gradini si passa dal guado al nuoto',!!s.nuoto&&g>.1,'guado '+g.toFixed(2)+' y '+(s.nuoto?.y??0).toFixed(2))
 vai(1.5,avanti);ok('Vesper: nuota a rana disteso',s.nuoto?.stile==='rana'&&s.nuoto.h>.9,s.nuoto?.stile+' '+(s.walk||0).toFixed(2)+' m/s');const v=s.walk;vai(1.2,corri);ok('Vesper: stile libero più veloce',s.nuoto?.stile==='crawl'&&s.nuoto.v>1.8,(s.nuoto?.v||0).toFixed(2)+' m/s')
 vai(4,{});ok('Vesper: fermo si resta in piedi nell’acqua',!s.nuoto,'y '+piede.y)}
// 2. bordo: ci si tira su
{const r=terrazza.r;metti((r[0]+r[1])/2+3,r[3]-3,Math.PI,.31);vai(8,avanti,()=>!!appiglio(s));const b=appiglio(s);ok('Vesper: bordo a portata di mano',!!b);if(b){esciDallAcqua(s);const salto=vai(2);ok('Vesper: fuori in piedi sul bordo',!s.nuoto&&Math.abs((piede.y??0)-1.28)<.02,'y '+piede.y+' passo max '+salto.toFixed(3))}
 vai(.5);s.a=s.look=s.a+Math.PI;ok('Vesper: davanti all’acqua compare il tuffo',!!tuffabile(s));tuffo(s);let giu=9;vai(3,{},()=>{giu=Math.min(giu,s.nuoto?.y??9);return !s.nuoto});ok('Vesper: tuffo e ritorno a galla',giu<1.3,'punto più basso '+giu.toFixed(2))}
// 3. Principe
{const r=principe.r,[mx,mz]=centro(r),Y=21.58;metti(r[0]-1.2,mz,Math.PI/2,Y);ok('Principe: sul tetto',Math.abs(piede.y-Y)<.01,piede.y+' livello '+piede.lv);const w=tuffabile(s);ok('Principe: ci si può tuffare',w===principe);tuffo(s,w);let giu=99,aria=0;vai(3.5,{},()=>{giu=Math.min(giu,s.nuoto?.y??99);if(s.nuoto?.stile==='tuffo')aria++;return false});ok('Principe: tuffo di testa e risalita',!!s.nuoto&&aria>20&&s.nuoto.y>principe.sup()-.7,'minimo '+(giu-principe.sup()).toFixed(2)+' ora '+((s.nuoto?.y??0)-principe.sup()).toFixed(2));ok('Principe: fermo sta a galla',s.nuoto?.stile==='galla')
 vai(12,corri,()=>!!appiglio(s)&&s.nuoto.t0>5);ok('Principe: arriva al bordo',!!appiglio(s));esciDallAcqua(s);vai(2);ok('Principe: esce sul lastrico',!s.nuoto&&Math.abs(piede.y-Y)<.02,'y '+piede.y)
 const q=principe.scala,[gx,gz]=centro(q);metti(gx,q[3]-.1+(0),0,Y);s.x=mx>gx?q[0]+.5:q[1]-.5;metti(gx,gz,0,Y);}
{const q=principe.scala,p=principe.r;/* gradini: lato alto verso il bordo più vicino */const alto=[[q[0],p[0]],[q[1],p[1]]].map(([a,b])=>Math.abs(a-b)),lungoZ=(q[3]-q[2])>(q[1]-q[0]);const [cx,cz]=centro(q);const su=lungoZ?(Math.abs(q[2]-p[2])<Math.abs(q[3]-p[3])?[cx,q[2]-.6]:[cx,q[3]+.6]):(alto[0]<alto[1]?[q[0]-.6,cz]:[q[1]+.6,cz]);metti(su[0],su[1],0,21.58);s.a=s.look=verso(cx,cz);let min=99;vai(7,avanti,()=>{min=Math.min(min,piede.y);return !!s.nuoto});ok('Principe: scende dai gradini e nuota',!!s.nuoto,'gradino più basso '+(min-21.58).toFixed(2))}
// 4. attico
{const r=attico.approdi,[cx,cz]=centro(attico.r);const f=[r[0]-.55,r[1]+.55];let messo=false;for(const x of [r[0]-.5,r[1]+.5]){metti(x,r[2]+2.5,0,18.68);s.a=s.look=verso(cx,s.z);if(tuffabile(s)===attico){messo=true;break}}ok('Attico: dalla terrazza si scavalca in acqua',messo);if(messo){tuffo(s);vai(3.2);ok('Attico: in acqua',s.x>attico.r[0]&&s.x<attico.r[1]&&s.z>attico.r[2]&&s.z<attico.r[3],'y '+(s.nuoto?.y??-1).toFixed(2));s.a=s.look=s.a+Math.PI;vai(6,avanti,()=>!!appiglio(s));ok('Attico: bordo',!!appiglio(s));if(appiglio(s)){esciDallAcqua(s);vai(2);ok('Attico: torna sulla terrazza',!s.nuoto&&Math.abs(piede.y-18.68)<.02,'y '+piede.y)}}}
// 5. mare: dalla spiaggia al largo e ritorno
{metti(60,-590,Math.PI/2);let g=0,q=0;vai(20,corri,()=>{g=Math.max(g,s.guado||0);q=Math.min(q,ground(s.x,s.z));return !!s.nuoto});ok('Mare: dalla riva si entra camminando e poi si nuota',!!s.nuoto&&g>.3,'x '+s.x.toFixed(1)+' fondo '+q.toFixed(2)+' guado '+g.toFixed(2));vai(6,corri);ok('Mare: al largo a stile libero',s.nuoto?.stile==='crawl','x '+s.x.toFixed(1));vai(4,{});ok('Mare: fermo sta a galla',s.nuoto?.stile==='galla','y '+(s.nuoto?.y??0).toFixed(2));s.look=s.a=-Math.PI/2;vai(25,corri,()=>!s.nuoto&&!s.guado);ok('Mare: si torna a riva camminando',!s.nuoto,'x '+s.x.toFixed(1))}
// 6. pontile
{metti(48.9,122,Math.PI/2);ok('Pontile: tuffo in fondo',tuffabile(s)===mare);tuffo(s);vai(3);ok('Pontile: a galla in mare',!!s.nuoto&&s.x>50,'x '+s.x.toFixed(1)+' y '+(s.nuoto?.y??0).toFixed(2));s.a=s.look=-Math.PI/2;vai(10,avanti,()=>!!appiglio(s));ok('Pontile: si aggrappa',!!appiglio(s),'x '+s.x.toFixed(1));esciDallAcqua(s);vai(2);ok('Pontile: di nuovo sulle assi',!s.nuoto&&s.x<50,'x '+s.x.toFixed(1)+' suolo '+ground(s.x,s.z).toFixed(2))
 vai(.3,{drift:true});s.a=s.look=0}
// 7. corrente al largo
{metti(80,300,Math.PI/2);s.step(dt,{});segui(s.x,s.z);s.x=230;s.z=300;vai(1,corri);const x=s.x;vai(60,corri);ok('Mare: la corrente ferma chi va troppo lontano',s.x<240,'x '+s.x.toFixed(0))}
// 8. barca al largo: si scende in acqua e si risale
{s.nuoto=null;board(s,{ride:rideFor('motoscafo'),x:120,z:300,a:0});interact(s);ok('Barca: si scende in acqua',!!s.nuoto&&!!s.parked,s.nuoto?.fase);vai(1.5);const d=Math.hypot(s.x-s.parked.x,s.z-s.parked.z);interact(s);ok('Barca: si risale dall’acqua',!s.nuoto&&!s.parked,'distanza '+d.toFixed(1))}
// 9. lago
{s.ride=null;s.parked={x:0,z:0,a:0,v:0,turn:0,vx:0};metti(lago.dentro?-1480+128:0,275,-Math.PI/2);vai(14,corri,()=>!!s.nuoto);ok('Lago: si entra e si nuota',!!s.nuoto,'x '+s.x.toFixed(1));vai(2,avanti);s.a=s.look=Math.PI/2;vai(20,corri,()=>!s.nuoto&&!s.guado);ok('Lago: si torna a riva',!s.nuoto&&!s.guado,'x '+s.x.toFixed(1))}
// 10. sotto l'impalcato del ponte sul lago si passa a nuoto
{const {roads,along}=await import('../src/hills.js'),r=roads.find(q=>q.ponte&&!q.mare),p=along(r,(r.ponte[0]+r.ponte[1])/2-10),c=Math.cos(p.a),n=Math.sin(p.a),oltre=()=>(s.x-p.x)*c+(s.z-p.z)*n
 s.parked={x:0,z:0,a:0,v:0,turn:0,vx:0};metti(p.x-c*15,p.z-n*15,Math.atan2(c,-n));vai(1.5);const su=!!s.nuoto;let alto=-9,fuori=0;vai(18,corri,()=>{if(s.nuoto)alto=Math.max(alto,s.nuoto.y);else fuori++;return oltre()>11})
 ok('Ponte sul lago: ci si passa sotto a nuoto',su&&oltre()>11&&!fuori&&alto<p.y-5,'oltre '+oltre().toFixed(1)+' acqua '+alto.toFixed(1)+' ponte '+p.y.toFixed(1)+' fuori '+fuori)}
ok('nessuno scatto in altezza',!(vai.scatto>.2),(vai.scatto||0).toFixed(2))
console.log(male?male+' PROVE NON PASSATE':'TUTTO OK');process.exit(male?1:0)
