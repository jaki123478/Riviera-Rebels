import {Drive} from '../src/free.js'
import {clerkAt,speak,stealable,steal,swapBack,choices,person} from '../src/crime.js'
import {interact,places} from '../src/town.js'
import {near,ray} from '../src/solid.js'
import {contact,PLAYER} from '../src/crash.js'
const into=(b,who='car')=>Math.max(0,...near(b.x,b.z,3,who).map(o=>contact(b,o)?.depth||0))
let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok ':'NO ',n,x);if(!c)bad++}
const mk=()=>{const d=new Drive(()=>{});for(const p of d.peds){p.placed=true;p.x=-800;p.z=-700}d.updatePeds=()=>{};return d}
const E=(d,t)=>.5*1450*(d.v**2+d.vx**2)+.5*t.m*((t.free?.vx||0)**2+(t.free?.vz||0)**2)
// tamponamento di un'auto ferma
{const d=mk(),t=d.traffic[0];d.traffic=[t];t.free={vx:0,vz:0,w:0};t.x=3;t.z=0;t.a=0;d.x=3;d.z=6;d.a=0;d.v=20
 const e=.5*1450*400;let moved=0,mn=20;for(let i=0;i<240;i++){d.step(1/120,{gas:false,steer:0});mn=Math.min(mn,d.v);moved=Math.max(moved,Math.hypot(t.x-3,t.z))}
 ok('tamponamento: io rallento',mn<14&&mn>0,mn.toFixed(1));ok('l altra parte in avanti',t.z<-3,t.z.toFixed(1));ok('energia',E(d,t)<e)}
// urto laterale sul retro: deve ruotare
{const d=mk(),t=d.traffic[0];d.traffic=[t];t.free={vx:0,vz:0,w:0};t.x=0;t.z=0;t.a=Math.PI/2;d.x=-1.7;d.z=5;d.a=0;d.v=18
 for(let i=0;i<120;i++)d.step(1/120,{steer:0});ok('colpita di lato gira',Math.abs(t.a-Math.PI/2)>.3,(t.a-Math.PI/2).toFixed(2))}
// rientro in corsia
{const d=mk(),t=d.traffic[0];d.traffic=[t];t.free={vx:3,vz:2,w:1};t.x=d.x=0;t.z=d.z=20;d.x=-60;d.z=0;let n=0;while(t.free&&n<120*30){d.step(1/120,{steer:0});n++}ok('rientra in corsia',!t.free,(n/120).toFixed(1)+'s')}
// traffico da solo per 3 minuti: niente sovrapposizioni crescenti né NaN
{const d=mk();d.x=5;d.z=48;let t0=performance.now();for(let i=0;i<120*180;i++)d.step(1/120,{steer:0});const ms=(performance.now()-t0)/21600
 const nan=d.traffic.some(t=>!isFinite(t.x+t.z+t.a)),still=d.traffic.filter(t=>t.throttle<.02).length;ok('traffico sano',!nan&&!d.traffic.some(t=>t.free),'fermi '+still+'/'+d.traffic.length+' '+ms.toFixed(3)+'ms/passo')}
// guida a caso con polizia
{const d=new Drive(()=>{});let r=1;const R=()=>(r=r*16807%2147483647)/2147483647;let st=0,crash=0;d.fx=n=>{if(n==='crash')crash++};for(let i=0;i<120*240;i++){if(i%60===0)st=R()*2-1;if(i===2000)d.escalate(4,'x',true);d.step(1/120,{gas:1,steer:st*.6});if(!isFinite(d.x+d.z+d.v+d.a)||into({x:d.x,z:d.z,a:d.a,...PLAYER})>.12){ok('guida a caso',false,i);break}}ok('guida a caso 4 min',isFinite(d.x),'urti '+crash+' v '+d.v.toFixed(1)+' auto coinvolte '+d.traffic.filter(t=>t.free).length)}
// pedone
{const d=new Drive(()=>{});d.traffic=[];const p=d.peds[0];for(const q of d.peds)q.placed=true;p.x=3;p.z=0;d.x=3;d.z=12;d.v=15;let y=0,dn=0;for(let i=0;i<200;i++){d.step(1/120,{steer:0});y=Math.max(y,p.y||0);dn=Math.max(dn,p.down||0)}ok('pedone investito',dn>3&&y>.2&&!!d.report,'alto '+y.toFixed(2)+' stelle '+d.stars)
 for(let i=0;i<120*9;i++)d.step(1/120,{steer:0,brake:1});ok('si rialza',!p.down&&!p.y)}
// contro gli oggetti fissi: palma, lampione, semaforo, negozio, palazzo, pompa, ringhiera, a 140 km/h
for(const [n,x,z,a,goal] of [['palma',13.8,60,Math.PI,74],['lampione',12.6,20,Math.PI,42],['semaforo',-12.42,34,0,13],['negozio',-12.5,40,0,20.2],['pompa',-9.8,-20,0,-37.1],['ringhiera',3,30,Math.PI/2,14.74]]){
 const d=mk();d.traffic=[];d.x=x;d.z=z;d.a=a;d.v=39;let deep=0
 for(let i=0;i<240;i++){d.step(1/120,{gas:1,steer:0});deep=Math.max(deep,into({x:d.x,z:d.z,a:d.a,...PLAYER}))}
 ok('fermata da '+n,deep<.1&&Math.abs(d.v)<30,'dentro '+deep.toFixed(3)+' m, x '+d.x.toFixed(1)+' z '+d.z.toFixed(1)+' v '+d.v.toFixed(1))}
// 20 partenze a caso, tutto gas tra marciapiedi e palazzi
{let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;let deep=0,bads=0,far=0
 for(let k=0;k<20;k++){const d=mk();d.x=-124*Math.floor(R()*7)+3;d.z=-124*Math.floor(R()*6)+60;d.a=R()*6;let st=0,go=1
  for(let i=0;i<120*40;i++){if(i%50===0){st=R()*2-1;go=R()>.25}d.step(1/120,go?{gas:1,steer:st,boost:R()>.5}:{brake:1,steer:st});const q=into({x:d.x,z:d.z,a:d.a,...PLAYER});deep=Math.max(deep,q);if(q>.15)bads++;if(!isFinite(d.x)||d.x>15||d.x<-890||d.z>640||d.z<-770)far++}
  }ok('800 s tra gli ostacoli',!far&&bads<20,'max '+deep.toFixed(2)+' m, passi oltre 15 cm '+bads)}
// a piedi e passanti: mai dentro muri, pali o vetrine
{const d=new Drive(()=>{});d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=48;let r=3;const R=()=>(r=r*16807%2147483647)/2147483647;let me=0,pd=0,blk=0,yaw=0
 const inside=p=>near(p.x,p.z,.01,'foot').length
 for(let i=0;i<120*400;i++){if(i%90===0)yaw=R()*2-1;d.step(1/120,{forward:1,side:yaw,boost:R()>.3,pan:yaw*.5});if(inside(d))me++;for(const p of d.peds)if(inside(p))pd++}
 ok('a piedi mai nei muri',!me,me);ok('passanti mai nei muri',!pd,pd)}
// guida pulita in corsia: niente polizia per 5 minuti
{const d=new Drive(()=>{});d.x=5;d.z=600;let st=0;for(let i=0;i<120*300;i++){if(d.z<-700){d.z=600}d.a=0;d.x=5;d.step(1/120,{gas:d.v<14?1:0,steer:0});st=Math.max(st,d.stars)}ok('guida pulita: nessuna stella',!st)}
// pistola: primo clic impugna, poi spara; senza testimoni niente polizia, con testimoni arriva dopo la telefonata
{const d=mk();d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=48;const f=[];d.fx=n=>f.push(n)
 const w=s=>{for(let i=0;i<120*s;i++)d.step(1/120,{})}
 ok('primo clic impugna',!d.fire()&&d.armed>0&&f[0]==='draw');w(.7);ok('secondo clic spara',d.fire()&&f.includes('shot'));w(6);ok('nessun testimone, nessuna polizia',!d.stars)
 const p=d.peds[0];p.x=8;p.z=60;ok('sparo visto',d.fire()&&!!d.report&&!d.stars);w(5);ok('polizia dopo la chiamata',d.stars===1,d.crime)
 let copsIn=0,t=0,sh=0;for(let i=0;i<120*60;i++){d.hp=100;d.step(1/120,{});for(const c of d.cops)if(c.active){t++;if(into({x:c.x,z:c.z,a:c.a,hw:.93,hl:2.13})>.15)copsIn++}}
 ok('volanti fuori dagli ostacoli',copsIn<t*.01,copsIn+'/'+t+' agenti scesi '+d.officers.filter(o=>o.active).length)}
// rapina alla banca: tieni sotto tiro, borsone pieno, allarme e stelle
{const d=mk();d.traffic=[];d.parked={x:-120,z:49,a:0};const c=clerkAt(5);d.x=c.x-3.4;d.z=c.z;d.look=Math.PI/2;d.draw();let st=0,heist=0
 for(let i=0;i<120*24;i++){d.hp=100;d.arrest=0;d.armed=5;d.step(1/120,{});if(d.heist)heist++;st=Math.max(st,d.stars)}
 ok('rapina in banca',d.dirty===4200&&st>=3&&heist>120*18,'refurtiva '+d.dirty+' stelle '+st);const m=d.dirty;for(let i=0;i<600;i++){d.armed=5;d.step(1/120,{})}ok('la cassa vuota non paga due volte',d.dirty===m)}
// passanti: dialoghi e minacce
{const d=mk();d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=40;let lines=0
 for(const p of d.peds)for(const [k] of choices(d)){d.stars=0;d.report=null;p.scared=0;d.armed=0;const r=speak(d,p,k,500);if(r.line)lines++}
 ok('tutti rispondono',lines===16*6,lines)}
{const d=new Drive(()=>{});d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=40;d.step(1/120,{});d.updatePeds=Drive.prototype.updatePeds
 for(const p of d.peds)p.x=-700,p.z=0;const p=d.peds[0];Object.assign(p,{x:12.8,z:36,base:12.8,axis:0,placed:true});d.look=Math.atan2(4.8,4);d.draw();let up=0;for(let i=0;i<120;i++){d.armed=5;d.step(1/120,{});if(p.hands>0)up++}
 ok('sotto tiro alza le mani',up>60,up);d.armed=0;for(let i=0;i<300;i++)d.step(1/120,{});ok('poi scappa',p.scared>0&&!!(d.report||d.stars))}
// furto d'auto e ritorno alla propria
{const d=mk(),t=d.traffic[0];d.traffic=[t];d.spec={max:66};d.parked={x:5,z:48,a:0};t.free={vx:0,vz:0,w:0};t.x=3;t.z=20;t.a=0;d.x=1;d.z=20;interact(d)
 ok('auto rubata',!!d.ride&&!d.parked&&!!d.spare&&Math.abs(d.z-20)<.1,d.ride?.kind);for(let i=0;i<120;i++)d.step(1/120,{gas:1});ok('si guida',d.v>4&&d.z<15&&t.x===5000,'z '+d.z.toFixed(1))
 d.parked={x:d.x,z:d.z,a:0};d.x=3;d.z=48;interact(d);ok('torno sulla mia',!d.ride&&d.spec.max===66&&Math.abs(d.x-5)<.1)}
console.log(bad?'FALLITI '+bad:'TUTTO OK')
