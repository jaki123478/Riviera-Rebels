import {Drive} from '../src/free.js'
import {clerkAt,speak,stealable,steal,swapBack,choices,person} from '../src/crime.js'
import {route,length,turn} from '../src/gps.js'
import {STORY,contract,storyStep,failStory} from '../src/story.js'
import {ARMS,freshArms,giveArm,buyArm} from '../src/arms.js'
import {interact,places} from '../src/town.js'
import {near,ray} from '../src/solid.js'
import {contact,PLAYER} from '../src/crash.js'
import {spinSlot,spinRoulette,deal,playHand,handValue,at,spotNear} from '../src/rooms.js'
const into=(b,who='car')=>Math.max(0,...near(b.x,b.z,3,who).map(o=>contact(b,o)?.depth||0))
let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok ':'NO ',n,x);if(!c)bad++}
{let q=20261222;Math.random=()=>(q=q*48271%2147483647)/2147483647}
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
{const d=new Drive(()=>{});let r=1;const R=()=>(r=r*16807%2147483647)/2147483647;let st=0,crash=0;d.fx=n=>{if(n==='crash')crash++};for(let i=0;i<120*240;i++){if(i%60===0)st=R()*2-1;if(i===2000)d.escalate(4,'x',true);d.carHp=1e9;d.step(1/120,{gas:1,steer:st*.6});if(!isFinite(d.x+d.z+d.v+d.a)||into({x:d.x,z:d.z,a:d.a,...PLAYER})>.12){ok('guida a caso',false,i);break}}ok('guida a caso 4 min',isFinite(d.x),'urti '+crash+' v '+d.v.toFixed(1)+' auto coinvolte '+d.traffic.filter(t=>t.free).length)}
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
  for(let i=0;i<120*40;i++){d.carHp=1e9;if(i%50===0){st=R()*2-1;go=R()>.25}d.step(1/120,go?{gas:1,steer:st,boost:R()>.5}:{brake:1,steer:st});const q=into({x:d.x,z:d.z,a:d.a,...PLAYER});deep=Math.max(deep,q);if(q>.15)bads++;if(!isFinite(d.x)||d.x>15||d.x<-890||d.z>640||d.z<-770)far++}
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
// armi: automatico, pallini, caricatore e acquisto
{const d=mk();d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=48;d.look=0;giveArm(d.arms,'mp5');d.swap('mp5');for(let i=0;i<80;i++)d.step(1/120,{})
 let n=0;for(let i=0;i<120*2;i++){if(d.fire())n++;d.step(1/120,{})}ok('raffica mp5',n>18&&n<=30,n);for(let i=0;i<120*6;i++){d.fire();d.step(1/120,{})}ok('ricarica da sola',d.arms.ammo.mp5<90&&d.arms.ammo.mp5>=0,JSON.stringify(d.arms))
 const t={credits:3000,arms:freshArms()};ok('armeria',buyArm(t,'mp5')&&t.credits===600&&!buyArm(t,'ak'))}
// navigatore: sempre su strada e mai più lungo del doppio della distanza a griglia
{let w=0,r=5;const R=()=>(r=r*16807%2147483647)/2147483647;for(let k=0;k<3000;k++){const p=(v)=>v?[-124*Math.floor(R()*8)+3,-744+R()*1364]:[-868*R(),124*Math.floor(R()*12)-744+3],a=p(R()>.5),b=p(R()>.5),q=route(...a,...b);
  for(let i=1;i<q.length;i++)if(Math.abs(q[i][0]-q[i-1][0])>4&&Math.abs(q[i][1]-q[i-1][1])>4)w++;if(length(q)>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+260)w++}ok('percorsi gps',!w,w)
 ok('svolta',turn(route(0,48,-124,-60))?.side==='sinistra'&&turn(route(-124,48,0,-60))?.side==='destra')}
// auto: danni, incendio, esplosione
{const d=mk();d.traffic=[];d.carHp=13;d.wear(10);ok('auto in fiamme',d.burn>0);for(let i=0;i<120*8;i++)d.step(1/120,{});ok('esplode e ti butta fuori',!!d.parked&&d.carHp===0&&d.hp<100);interact(d);ok('non riparte',!!d.parked)}
// cambio auto: la polizia non ti riconosce
{const run=change=>{const d=new Drive(()=>{});d.traffic=[];d.escalate(2,'x',true);d.hotCar='mia';if(change)d.ride={look:9,kind:'logan',size:{hw:.87,hl:2.1,m:1050}};d.cool=10;d.cops.forEach(c=>c.active=false);let t=0;d.updateOfficers=()=>{};const up=d.updatePolice;for(;t<120*40&&d.stars;t++){for(const c of d.cops){c.x=-800;c.z=-700}d.updatePolice(1/120)}return t/120};const a=run(false),b=run(true);ok('cambio auto semina prima',b<a,a.toFixed(1)+' s contro '+b.toFixed(1)+' s')}
// un passante riprende il reato
{const d=mk();d.traffic=[];d.parked={x:5,z:48,a:0};d.x=8;d.z=40;d.time=100;for(const p of d.peds){p.x=-600;p.z=0;p.placed=true}Object.assign(d.peds[2],{x:12.8,z:52,base:12.8,axis:0});d.accuse(2,'OMICIDIO');d.updatePeds=Drive.prototype.updatePeds;let v=0;for(let i=0;i<120*7;i++){d.step(1/120,{});if(d.viral){v=1;break}}ok('video virale',v||d.peds[2].id===d.report?.by||d.peds.some(p=>p.shows),v)}
// tutta la storia dall'inizio alla fine, più i contratti, con un giocatore automatico
{const data={story:0,credits:0,arms:freshArms()};let done=0
 for(let m=0;m<STORY.length+6;m++){
  const d=mk();d.traffic=[];d.arms=data.arms;d.parked={x:5,z:48,a:0};const M=STORY[m]||contract(m-STORY.length);d.x=M.at[0];d.z=M.at[1]+1;let T=0
  const from=data.story
  for(;T<120*200&&data.story===from;T++){
   d.hp=100;d.arrest=0;const st=d.story?.m.steps[d.story.i]
   if(st){
    if(st.go||st.bring){const g=st.go||st.bring;d.x=g[0];d.z=g[1];if(st.bring){d.parked=null;d.v=0}}
    if(st.race){const g=st.race[d.story.n||0];d.x=g[0];d.z=g[1]}
    if(st.steal){d.ride={look:3,kind:'logan',size:{hw:.87,hl:2.1,m:1050}};d.parked=null}
    if(st.foes&&d.story.made){d.parked??={x:5,z:48,a:0};const f=d.actors.find(a=>a.foe&&!a.down);if(f){f.hp=0;f.down=25}}
    if(st.rob!=null&&d.story.made)d.lastHeist={shop:st.rob,full:true}
    if(st.lose){d.stars=0;d.report=null}
    if(st.fate&&d.story.made){d.x=st.fate[0]-4;d.z=st.fate[1];if(T%40===0)d.story.nico.down=25}
   }
   d.stars=0;storyStep(d,data,1/120)
  }
  if(data.story===from+1)done++;else console.log('bloccata',M.title,d.story?.i,d.task)
 }
 ok('storia e contratti completabili',done===STORY.length+6,done);ok('armi in premio',data.arms.own.length===4&&!!data.ending,data.ending)}
// sparatoria vera: tre nemici avanzano, sparano e si possono abbattere
{const d=mk();d.traffic=[];d.parked={x:-124,z:-300,a:0};d.x=-124;d.z=-290;const data={story:2,credits:0,arms:d.arms};d.story={m:STORY[2],i:1};for(let i=0;i<10;i++)storyStep(d,data,1/120);let hurt=0,T=0
 // prima 10 s senza rispondere al fuoco: devono avvicinarsi e colpire; poi si risponde
 for(let i=0;i<1200;i++){const h=d.hp;d.step(1/120,{});hurt+=Math.max(0,h-d.hp);d.hp=100}
 for(;T<120*60&&d.actors.some(a=>a.foe&&!a.down);T++){const f=d.actors.filter(a=>a.foe&&!a.down).sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z))[0];d.look=Math.atan2(f.x-d.x,d.z-f.z);d.arms.ammo.beretta=99;if(Math.hypot(f.x-d.x,f.z-d.z)<30)d.fire();d.step(1/120,{});d.hp=100}
 ok('sparatoria con la banda',T<120*60&&hurt>0,(T/120).toFixed(1)+' s, danni in 10 s '+hurt.toFixed(1))}
// edifici: dal marciapiede si raggiunge a piedi ogni punto d'azione, e nessun commesso sta dentro un mobile
{const walk=mk();walk.traffic=[];let miss=[],stuck=[],n=0;const free=(x,z)=>!near(x,z,.36,'foot').length
 for(const p of places.filter(p=>p.room)){
  const q=[at(p,-2,0)],seen=new Set(),K=(x,z)=>Math.round(x*4)+','+Math.round(z*4),hit=new Set();while(q.length){const [x,z]=q.pop(),k=K(x,z);if(seen.has(k)||Math.abs(z-p.z)>11||Math.abs(x-(p.x0+p.x1)/2)>11||!free(x,z))continue;seen.add(k);if(x>p.x0&&x<p.x1){const s=spotNear(p,{x,z});if(s)hit.add(s)}q.push([x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25])}
  for(const s of p.room.spots){n++;if(!hit.has(s))miss.push(p.name+' '+s.label)}
  // si entra camminando davvero dalla porta e si resta dentro
  walk.x=at(p,-2,0)[0];walk.z=p.z;walk.parked={x:walk.x-p.dir*8,z:p.z,a:0};walk.look=walk.a=p.dir*Math.PI/2;walk.jump=0;walk.up=0;walk.hp=100;for(let i=0;i<240;i++)walk.step(1/120,{forward:1})
  if(places[walk.inside]!==p)stuck.push(p.name)
  if(p.room.counter){const c=clerkAt(places.indexOf(p));if(near(c.x,c.z,.15,'foot').length)stuck.push('commesso '+p.name)}
 }
 ok('ogni punto si raggiunge a piedi',!miss.length,miss.join('; ')||n+' punti');ok('si entra dalla porta',!stuck.length,stuck.join('; '))
 const i=places.findIndex(p=>p.type==='casino'),c=clerkAt(i),d=mk();d.traffic=[];d.x=c.x-places[i].dir*4;d.z=c.z;d.parked={x:0,z:0,a:0};d.look=Math.atan2(c.x-d.x,d.z-c.z);d.jump=d.up=0;for(let k=0;k<120*26;k++){d.armed=5;d.aimA=d.look;d.hp=100;d.step(1/120,{})}
 ok('rapina al casinò',d.dirty===5200&&d.stars>=3,d.dirty+' CR '+d.stars+' stelle')
 const h=mk();h.hp=20;h.traffic=[];for(let k=0;k<120*30;k++)h.step(1/120,{});ok('la salute da sola risale solo a metà',h.hp===50,h.hp)
 let a=0,b=0,e=0;for(let k=0;k<60000;k++){a+=spinSlot(100).win;b+=spinRoulette(100,'rosso').win;const g=deal(100);while(!g.over)playHand(g,handValue(g.me)<17);e+=g.win}
 ok('il banco vince di poco',[a,b,e].every(v=>v/60000>80&&v/60000<100),[a,b,e].map(v=>(v/60000).toFixed(1)).join(' '))}
console.log(bad?'FALLITI '+bad:'TUTTO OK')
