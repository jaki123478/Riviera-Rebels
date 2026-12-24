import {Drive} from '../src/free.js'
import {clerkAt,speak,stealable,steal,swapBack,choices,person} from '../src/crime.js'
import {route,length,turn} from '../src/gps.js'
import {start,beat,zone,trainStep,effects,REPS} from '../src/train.js'
import {GIVERS,welcome,job,known,meet,giverCall} from '../src/givers.js'
import {FLEET} from '../src/crash.js'
import {STORY,contract,storyStep,failStory} from '../src/story.js'
import {ARMS,freshArms,giveArm,buyArm} from '../src/arms.js'
import {footAllowed,interact,places,stands,spotHere} from '../src/town.js'
import {MENU,buyFood,eatFood,BAG} from '../src/rooms.js'
import {STREET,HEROES,SQUAD} from '../src/people.js'
import {nextCall,canRing,takeErrand,errandStep,move,RIDES,contact as friend} from '../src/callers.js'
import {near,ray} from '../src/solid.js'
import {contact,PLAYER} from '../src/crash.js'
import {spinti} from '../src/urti.js'
import {street} from '../src/street.js'
import {spinSlot,spinRoulette,deal,playHand,handValue,at,spotNear} from '../src/rooms.js'
import {posizioneCasello,roads,along,roadAt,rails,confine,ROTATORIE,LAKE,VILLAGE,WEST,TOP,BOTTOM} from '../src/hills.js'
import {piede,segui,superficie,trovaEdificio} from '../src/livelli.js'
const rampaSopra=(x,z)=>{const e=trovaEdificio(x,z);return !!e&&superficie(e,x,z,9)>.32}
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
{const d=new Drive(()=>{});d.traffic=[];const p=d.peds[0];for(const q of d.peds)q.placed=true;p.x=3;p.z=0;p.grave=false;d.x=3;d.z=12;d.v=15;let y=0,dn=0;for(let i=0;i<200;i++){d.step(1/120,{steer:0});y=Math.max(y,p.y||0);dn=Math.max(dn,p.down||0)}const una=!d.report;d.insiste(2,45,'INVESTIMENTO PEDONI');ok('un incidente non è un reato, due sì',una&&!!d.report);ok('pedone investito',dn>3&&y>.2,'alto '+y.toFixed(2)+' stelle '+d.stars)
 for(let i=0;i<120*9;i++)d.step(1/120,{steer:0,brake:1});ok('si rialza',!p.down&&!p.y)}
// chi è ferito gravemente invece resta a terra ad aspettare l'ambulanza
{const d=new Drive(()=>{});d.traffic=[];const p=d.peds[0];for(const q of d.peds)q.placed=true;p.x=3;p.z=0;p.grave=true;d.x=3;d.z=12;d.v=15;for(let i=0;i<120*11;i++)d.step(1/120,{steer:0,brake:i>200?1:0});ok('il ferito grave aspetta i soccorsi',p.down>0)}
// contro gli oggetti fissi: palma, lampione, semaforo, negozio, palazzo, pompa, ringhiera, a 140 km/h
for(const [n,x,z,a,goal] of [['palma',13.8,60,Math.PI,74],['lampione',12.6,20,Math.PI,42],['semaforo',-12.42,34,0,13],['negozio',-12.5,40,0,20.2],['pompa',-43.4,-272,0,-291.6],['ringhiera',3,30,Math.PI/2,14.74]]){
 const d=mk();d.traffic=[];d.x=x;d.z=z;d.a=a;d.v=39;let deep=0
 for(let i=0;i<240;i++){d.step(1/120,{gas:1,steer:0});deep=Math.max(deep,into({x:d.x,z:d.z,a:d.a,...PLAYER}))}
 ok('fermata da '+n,deep<.1&&Math.abs(d.v)<(n==='lampione'?36:30),'dentro '+deep.toFixed(3)+' m, x '+d.x.toFixed(1)+' z '+d.z.toFixed(1)+' v '+d.v.toFixed(1))}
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
 const p=d.peds[0];p.x=8;p.z=60;d.raise=1;ok('sparo visto',d.fire()&&!!d.report&&!d.stars);w(5);ok('polizia dopo la chiamata',d.stars===1,d.crime)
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
  for(let i=1;i<q.length;i++)if(!q[i].isola&&!q[i-1].isola&&Math.abs(q[i][0]-q[i-1][0])>4&&Math.abs(q[i][1]-q[i-1][1])>4)w++;if(length(q)>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+260)w++}ok('percorsi gps',!w,w)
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
    if(st.own)data.shops=places.map((p,i)=>i)
    if(st.ride){d.parked=null;d.ride={kind:st.ride==='boat'?'acqua':'vespa',type:st.ride,size:{hw:.5,hl:1,m:200}}}
    if(st.any)d.parked=null
    if(st.lose){d.stars=0;d.report=null}
    if(st.fate&&d.story.made){d.x=st.fate[0]-4;d.z=st.fate[1];if(T%40===0)d.story.nico.down=25}
   }
   d.stars=0;storyStep(d,data,1/120)
  }
  if(data.story===from+1)done++;else console.log('bloccata',M.title,d.story?.i,d.task)
 }
 ok('storia e contratti completabili',done===STORY.length+6,done);ok('armi in premio',data.arms.own.length===4&&!!data.ending&&!!data.finale,data.ending+' '+data.finale)}
// i personaggi della mappa: ogni missione si può finire, compresi furti d'auto, casse e borse
{let done=0,bad=[];const data={story:0,credits:0,arms:freshArms(),met:GIVERS.map(g=>g.id)},tot=GIVERS.reduce((n,g)=>n+g.jobs.length,0)
 for(const g of GIVERS)for(let k=0;k<=g.jobs.length;k++){
  const d=mk();d.arms=data.arms;d.parked={x:5,z:48,a:0};d.x=g.at[0];d.z=g.at[1]+1;let T=0,was=-1;const paid=data.credits,title=job(g,data).title
  for(;T<120*120&&(data.work?.[g.id]||0)===k;T++){
   d.hp=100;d.stars=0;d.report=null;const st=d.story?.m.steps[d.story.i],q=d.story
   if(st){
    if(st.go||st.bring){const p=st.go||st.bring;d.x=p[0];d.z=p[1];if(st.bring){d.parked=null;d.v=0}}
    if(st.race){const p=st.race[q.n||0];d.x=p[0];d.z=p[1]}
    if(st.back){d.parked??={x:5,z:48,a:0};d.x=g.at[0];d.z=g.at[1]}
    if(st.do){d.parked??={x:5,z:48,a:0};d.inside=places.findIndex(p=>p.name===st.room);d.did={act:st.do,kind:st.move,reps:10}}else d.inside=-1
    if(st.auto&&q.made){const f=d.fleet.find(o=>o.ride.look===q.look);if(f){d.ride=f.ride;d.parked=null;d.x=f.x;d.z=f.z}}
    if(st.segui&&q.car){d.x=q.car.x+30;d.z=q.car.z;d.parked=null}
    if(st.fuga&&q.car){d.parked=null;d.x=q.car.x+20;d.z=q.car.z;if(q.eta){q.colpi=3;if(q.car.fermo)d.ride={look:3,preda:true,kind:'dodge',size:{hw:.87,hl:2.1,m:1050}}}}
    if(st.want&&q.car){d.ride={look:3,kind:FLEET[q.car.kind][0],size:{hw:.87,hl:2.1,m:1050}};d.parked=null}
    if(st.take&&q.items?.[0]){d.parked??={x:5,z:48,a:0};d.x=q.items[0].x;d.z=q.items[0].z}
    if(st.snatch&&q.mark){d.parked??={x:5,z:48,a:0};d.armed=6;d.x=q.mark.x+1;d.z=q.mark.z;d.updateActors(1/120)}
    if(st.ride){d.parked=null;d.ride={kind:st.ride==='boat'?'acqua':'vespa',type:st.ride,size:{hw:.5,hl:1,m:200}}}
    if(st.foes&&q.made){d.parked??={x:5,z:48,a:0};const f=d.actors.find(a=>a.foe&&!a.down);if(f){f.hp=0;f.down=25}}
    if(st.rob!=null&&q.made)d.lastHeist={shop:st.rob,full:true}
   }
   storyStep(d,data,1/120)
  }
  if((data.work?.[g.id]||0)===k+1&&data.credits>paid)done++;else bad.push(title+' '+d.story?.i+' '+d.task)
 }
 ok('missioni dei personaggi',done===tot+GIVERS.length&&data.story===0,done+' '+bad)}
// chi non conosci ti telefona, poi compare sulla mappa; ogni luogo è raggiungibile a piedi
{const data={},ids=[];for(let i=0;i<5;i++){const c=giverCall(data);ids.push(c.id);meet(data,c.id)}ok('telefonate dei personaggi',new Set(ids).size===5&&GIVERS.every(g=>known(data,g.id))&&giverCall(data).lines[0].length>10,ids)
 const pts=GIVERS.flatMap(g=>[g.at,...g.jobs.flatMap(j=>j.steps.flatMap(s=>[...(s.take||[]),...(s.snatch?[s.snatch]:[])]))]),stuck=pts.filter(p=>near(p[0],p[1],.45,'foot').length>0);ok('posti liberi da muri',!stuck.length,JSON.stringify(stuck))
 const dup=GIVERS.map(g=>g.skin).filter(k=>STREET.includes(k)||Object.values(HEROES).flat().some(h=>h[1]===k));ok('volti unici dei personaggi',!dup.length,dup)}
// allenamento: serie perfetta, serie sbagliata, stanchezza e crescita sempre più lenta
{const data={},s={hp:100,stars:0},set=good=>{const no=start(s,data,'bench',{x:0,z:0,a:0});if(no)return no;for(let i=0;s.act&&i<120*90;i++){trainStep(s,data,1/120);if(!s.act)break;const [l,h]=zone(s.act),mid=s.act.cur>l+.02&&s.act.cur<h-.02;if(good?mid:s.act.cur<l-.1)beat(s,data)}return s.did}
 const a=set(true),p1=data.body.petto,n=set(false);const p2=data.body.petto;let sets=1;while(typeof set(true)!=='string'&&sets<40)sets++
 const tired=sets,first=p1;for(let i=0;i<60;i++){data.body.energia=100;set(true)}const last=data.body.petto
 ok('palestra: serie, errori e stanchezza',a.reps===REPS&&n.reps===0&&p1>8&&p2===p1&&tired>4&&tired<12&&last>85&&last<=100,[p1.toFixed(1),tired,last.toFixed(0)]);const e=effects(data);ok('fisico: effetti',e.tough<.75&&e.fit===1&&e.power>.2&&effects({fit:5}).fit>1.1,JSON.stringify(e))}
// attici ospiti: si raggiungono a piedi letto, divano, bancone e attrezzi
{const bad=[];for(const name of ['Attico Vela','Attico Miramonti','Palestra Ferro','Attico Belvedere']){const p=places.find(p=>p.name===name),seen=new Set(),q=[at(p,-.6,0)],key=(x,z)=>Math.round(x*4)+','+Math.round(z*4);seen.add(key(...q[0]));while(q.length){const [x,z]=q.pop();for(const [a,b] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const X=x+a,Z=z+b,k=key(X,Z);if(seen.has(k)||X<p.x0-1||X>p.x1+1||Z<p.z0-1||Z>p.z1+1||near(X,Z,.3,'foot').length)continue;seen.add(k);q.push([X,Z])}}
 for(const s of p.room.spots){if(s.cella)continue;const [x,z]=at(p,s.d,s.w);let okk=false;for(let a=-1.25;a<=1.25;a+=.25)for(let b=-1.25;b<=1.25;b+=.25)if(Math.hypot(a,b)<1.3&&seen.has(key(x+a,z+b)))okk=true;if(!okk)bad.push(name+': '+s.label)}const g=GIVERS.find(g=>g.room===name);if(g&&![...Array(121)].some((_,i)=>seen.has(key(g.at[0]+(i%11-5)*.25,g.at[1]+(Math.floor(i/11)-5)*.25))))bad.push(name+' padrone')}ok('interni raggiungibili',!bad.length,bad)
 const V=places.find(p=>p.name==='Attico Vela');ok('attico chiuso agli estranei',!welcome({},{},V.name)&&welcome({work:{elena:1}},{},V.name)&&welcome({},{},'Casa tua'))}
// chi ha la borsa scappa davvero, e si arrende se punti l'arma
{const d=mk();d.traffic=[];d.parked={x:5,z:48,a:0};d.x=12.8;d.z=-60;const o={x:12.8,z:-70,a:0,walk:0,down:0,hp:2,fire:0,reload:1,prey:true};d.actors=[o];for(let i=0;i<120*4;i++)d.updateActors(1/120);const far=Math.hypot(o.x-d.x,o.z-d.z);d.x=o.x;d.z=o.z+8;d.armed=3;d.updateActors(1/120);ok('scippo: scappa e si arrende',far>18&&o.hands,far.toFixed(1))}
// sparatoria vera: tre nemici avanzano, sparano e si possono abbattere
{const d=mk();d.traffic=[];d.parked={x:-124,z:-300,a:0};d.x=-124;d.z=-290;const data={story:2,credits:0,arms:d.arms};d.story={m:STORY[2],i:1};for(let i=0;i<10;i++)storyStep(d,data,1/120);let hurt=0,T=0
 // prima 10 s senza rispondere al fuoco: devono avvicinarsi e colpire; poi si risponde
 for(let i=0;i<1200;i++){const h=d.hp;d.step(1/120,{});hurt+=Math.max(0,h-d.hp);d.hp=100}
 for(;T<120*60&&d.actors.some(a=>a.foe&&!a.down);T++){const f=d.actors.filter(a=>a.foe&&!a.down).sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z))[0];d.look=Math.atan2(f.x-d.x,d.z-f.z);d.arms.ammo.beretta=99;if(Math.hypot(f.x-d.x,f.z-d.z)<30)d.fire();d.step(1/120,{});d.hp=100}
 ok('sparatoria con la banda',T<120*60&&hurt>0,(T/120).toFixed(1)+' s, danni in 10 s '+hurt.toFixed(1))}
// edifici: dal marciapiede si raggiunge a piedi ogni punto d'azione, e nessun commesso sta dentro un mobile
{const walk=mk();walk.traffic=[];let miss=[],stuck=[],n=0;const free=(x,z)=>!near(x,z,.36,'foot').length,livelloVicino=(x,z)=>!rampaSopra(x,z)
 for(const p of places.filter(p=>p.room)){
  const I=p.room.ingresso,R=p.room.vasto?92:p.room.hall?56:11,q=[[...p.room.vasto?[8,p.z]:I?at(p,I[0],I[1]):at(p,-2,0),p.room.suolo?p.room.suolo+.28:null]],seen=new Set(),K=(x,z)=>Math.round(x*4)+','+Math.round(z*4)+'^'.repeat(piede.lv),hit=new Set();while(q.length){const [x,z,y=null]=q.pop();Object.assign(piede,{x,z,y});segui(x,z);const h=piede.y,k=K(x,z);if(seen.has(k)||Math.abs(z-p.z)>R||Math.abs(x-(p.x0+p.x1)/2)>R||!free(x,z)||!footAllowed(x,z))continue;seen.add(k);if(p.room.aperto){const s=spotNear({...p,room:{...p.room,spots:p.room.aperto}},{x,z});if(s)hit.add(s)}if(x>p.x0&&x<p.x1){const s=spotNear(p,{x,z});if(s&&!hit.has(s)){hit.add(s);/* l'ascensore porta all'altro piano */if(s.act==='ascensore'&&s.quota!=null)q.push([...at(p,...(s.arrivo||[s.d,s.w])),s.quota+.28])}}q.push([x+.25,z,h],[x-.25,z,h],[x,z+.25,h],[x,z-.25,h])}
  Object.assign(piede,{y:null,lv:0});
  for(const s of [...p.room.spots,...p.room.aperto||[]]){if(s.cella)continue;n++;if(!hit.has(s))miss.push(p.name+' '+s.label)}
  // si entra camminando davvero dalla porta e si resta dentro
  walk.x=at(p,-2,0)[0];walk.z=p.z+(p.room.porta||0);walk.parked={x:walk.x-p.dir*8,z:p.z,a:0};walk.look=walk.a=p.dir*Math.PI/2;if(I){[walk.x,walk.z]=at(p,I[0],I[1]);walk.look=walk.a=I[2]==='+'?Math.PI:0}walk.jump=0;walk.up=0;walk.hp=100;Object.assign(piede,{y:null,lv:0})
  // sale rialzate: si parte dai piedi della scalinata
  if(p.room.suolo)for(let d=-2;d>-40;d-=.5){const [x,z]=at(p,d,p.room.porta||0);Object.assign(piede,{y:null,lv:0});segui(x,z);if(free(x,z)&&livelloVicino(x,z)){walk.x=x-p.dir*.6;walk.z=z;walk.parked={x:walk.x,z:z+60,a:0};break}}
  for(let i=0;i<(p.room.suolo?2400:320)&&places[walk.inside]!==p;i++){walk.step(1/120,{forward:1});segui(walk.x,walk.z)}
  Object.assign(piede,{y:null,lv:0})
  if(places[walk.inside]!==p&&!p.room.vasto)stuck.push(p.name)
  if(p.room.counter){const c=clerkAt(places.indexOf(p));if(near(c.x,c.z,.15,'foot').length)stuck.push('commesso '+p.name)}
 }
 ok('ogni punto si raggiunge a piedi',!miss.length,miss.join('; ')||n+' punti');ok('si entra dalla porta',!stuck.length,stuck.join('; '))
 const i=places.findIndex(p=>p.type==='casino'),c=clerkAt(i),d=mk();d.traffic=[];d.x=c.x-places[i].dir*4;d.z=c.z;d.parked={x:0,z:0,a:0};d.look=Math.atan2(c.x-d.x,d.z-c.z);d.jump=d.up=0;for(let k=0;k<120*26;k++){d.armed=5;d.aimA=d.look;d.hp=100;d.step(1/120,{})}
 ok('rapina al casinò',d.dirty===5200&&d.stars>=3,d.dirty+' CR '+d.stars+' stelle')
 const h=mk();h.hp=20;h.traffic=[];for(let k=0;k<120*30;k++)h.step(1/120,{});ok('la salute da sola risale solo a metà',h.hp===50,h.hp)
 let a=0,b=0,e=0;for(let k=0;k<60000;k++){a+=spinSlot(100).win;b+=spinRoulette(100,'rosso').win;const g=deal(100);while(!g.over)playHand(g,handValue(g.me)<17);e+=g.win}
 ok('il banco vince di poco',[a,b,e].every(v=>v/60000>80&&v/60000<100),[a,b,e].map(v=>(v/60000).toFixed(1)).join(' '))}
// persone: nessuno uguale a un altro, nemmeno dopo aver attraversato la città
{const d=new Drive(()=>{});d.traffic=[];let twins=0;const seen=new Set();for(let k=0;k<60;k++){d.parked={x:5,z:48,a:0};d.x=-124*(k%7)+13;d.z=(k*97)%900-400;for(let i=0;i<3;i++)d.step(1/120,{});const l=d.peds.map(p=>p.look);if(new Set(l).size<l.length)twins++;l.forEach(v=>seen.add(v))}
 const all=[...STREET,...HEROES.m.map(h=>h[1]),...HEROES.f.map(h=>h[1])],q=SQUAD.map(s=>s.join());ok('nessun passante doppio',!twins&&new Set(all).size===all.length,seen.size+' volti visti su '+STREET.length);ok('agenti tutti diversi',new Set(q).size===SQUAD.length&&!SQUAD.some(s=>all.includes(s[0])))}
// cibo, zaino, chioschi
{const a={credits:1000,food:[]},r=buyFood(a,MENU.burger[0],40),n=buyFood(a,MENU.burger[0],100);ok('si mangia e si guarisce',r.eat&&r.hp===85&&n.ok&&!n.eat&&a.food.length===1,JSON.stringify(n));const e=eatFood(a,0,50);ok('dallo zaino',e.ok&&e.hp===95&&!a.food.length)
 a.food=Array(BAG).fill(['x',1]);const c=a.credits;ok('zaino pieno non fa pagare',!buyFood(a,MENU.burger[0],100).ok&&a.credits===c)
 const d=mk(),bad=stands.filter(s=>{d.parked={x:0,z:0,a:0};d.inside=-1;d.x=s.x+Math.sin(s.a)*1.5;d.z=s.z-Math.cos(s.a)*1.5;d.draw?.();return near(d.x,d.z,.3,'foot').length||!spotHere(d)});ok('chioschi e distributori raggiungibili',!bad.length,bad.map(s=>s.name+' '+s.z).join())}
// telefono
{const d=mk(),a={credits:100,bank:0,log:[]};let bads=0;for(let n=0;n<20;n++){const c=nextCall(n);if(!friend(c.id)||!c.lines.length)bads++;if(c.errand&&near(...c.errand.to,.6,'car').length)bads++}ok('chiamate valide e mete libere',!bads,bads)
 const e=nextCall(0).errand;takeErrand(d,e);ok('incarico: niente altre chiamate',!canRing(d));d.x=e.to[0];d.z=e.to[1];ok('incarico pagato',errandStep(d,1/120,a)==='fatto'&&a.credits===100+e.pay&&!d.errand);takeErrand(d,{...e,left:0,sec:.001});d.x=900;ok('incarico scaduto',errandStep(d,1,a)==='perso')
 move(a,1e12);move(a,-50);ok('banca dal telefono',a.credits===50&&a.bank===50+e.pay);ok('mete del taxi',RIDES.every(n=>{const p=places.find(p=>p.name===n);return p&&!near(...at(p,-3.4,0),.36,'foot').length}))}
// ---- campagna fuori città ----
{const sampl=(r,g=9)=>Array.from({length:Math.floor(r.len/g)},(_,i)=>along(r,i*g)),ROADS=roads.map(r=>sampl(r))
 const cs=posizioneCasello(),isola=(x,z,m=0)=>ROTATORIE.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+m)||Math.hypot(x-cs.x,z-cs.z)<11,hit=ROADS.flat().filter(p=>!isola(p.x,p.z)&&near(p.x,p.z,3,'car').some(o=>contact({x:p.x,z:p.z,a:p.a,...{hw:PLAYER.hw,hl:PLAYER.hl}},o)));ok('strade di campagna libere',!hit.length,hit.length+' '+JSON.stringify(hit[0]||''))
 // al casello si passa nelle due corsie, non sull'isola di mezzo
 {const r=roads.find(q=>q.mare),s0=roadAt(cs.x,cs.z).s,b=[];for(let s=s0-22;s<=s0+22;s+=1)for(const k of [-2.05,2.05]){const p=along(r,s),x=p.x+Math.cos(p.a)*k,z=p.z+Math.sin(p.a)*k;if(near(x,z,3,'car').some(o=>contact({x,z,a:p.a,hw:PLAYER.hw,hl:PLAYER.hl},o)))b.push(s.toFixed()+' '+k)}ok('corsie del casello libere',!b.length,b.join())}
 // ogni luogo si raggiunge col navigatore da due punti della città, su strada
 let off=0,mx=0;for(const [x,z] of [[-1230,150],[-1600,-250],[-1560,82],[-1200,-610],[-1000,-60]])for(const [a,b] of [[5,48],[-372,-620],[-744,372]])for(const q of [route(a,b,x,z),route(x,z,a,b)]){mx=Math.max(mx,length(q));for(const p of q.slice(1,-1))if(p[0]<-890&&!(roadAt(p[0],p[1])?.d<6)&&!isola(p[0],p[1],6))off++}
 ok('navigatore fuori città',!off&&mx<5000&&mx>800,off+' punti fuori strada, max '+mx.toFixed(0)+' m')
 // pilota automatico: segue il navigatore dalla città al belvedere, al borgo e ritorno, senza uscire di strada
 const drive=(from,to,T=240)=>{const d=mk();d.traffic=[];Object.assign(d,from);d.v=0;d.hp=100;let t=0,crash=0;const fx=d.fx;d.fx=k=>{if(k==='crash')crash++}
  for(;t<T*120&&Math.hypot(d.x-to[0],d.z-to[1])>14;t++){if(t%24===0)d.rt=route(d.x,d.z,...to);const q=d.rt.find((p,k)=>k&&Math.hypot(p[0]-d.x,p[1]-d.z)>9&&Math.cos(Math.atan2(p[0]-d.x,d.z-p[1])-d.a)>-.3)||to,e=Math.atan2(q[0]-d.x,d.z-q[1])-d.a,w=Math.atan2(Math.sin(e),Math.cos(e));d.fuel=100;d.step(1/120,{gas:d.v<(Math.abs(w)>.25?9:19),brake:d.v>22,steer:Math.max(-1,Math.min(1,w*3))})}
  return {t:t/120,d,crash,done:t<T*120}}
 for(const [n,f,to] of [['belvedere',{x:-740,z:3,a:-Math.PI/2},[-1590,-252]],['borgo',(()=>{const p=roads[4],q=along(p,p.len/2),w=route(q.x,q.z,-1230,150),h=Math.atan2(w[2][0]-q.x,q.z-w[2][1]);return {x:q.x,z:q.z,a:h}})(),[-1230,150]],['ritorno in città',{x:-1230,z:150,a:1.5},[-740,3]]]){const r=drive(f,to);ok('in auto: '+n,r.done,r.t.toFixed(0)+' s, urti '+r.crash+' fine '+r.d.x.toFixed(0)+','+r.d.z.toFixed(0))}
 // limiti: lago, fine del mondo, guardrail, muretto tra i varchi
 const push=(x,z,a,v=35)=>{const d=mk();d.traffic=[];Object.assign(d,{x,z,a,v});d.fx=()=>{};for(let i=0;i<600;i++){d.hp=100;d.step(1/120,{gas:true})}return d}
 let bad=[];for(let a=0;a<6.28;a+=.4){const d=push(LAKE.x+Math.sin(a+Math.PI)*170,LAKE.z-Math.cos(a+Math.PI)*170,a);if(Math.hypot(d.x-LAKE.x,d.z-LAKE.z)<LAKE.r-8)bad.push('lago')}
 for(const [x,z,a] of [[WEST+60,0,-Math.PI/2],[-1300,TOP+60,0],[-1300,BOTTOM-60,Math.PI]]){const d=push(x,z,a);if(confine(d.x,d.z)<-6)bad.push('bordo '+d.x.toFixed()+','+d.z.toFixed())}
 {const d=push(-866,190,-Math.PI/2);if(d.x<-884)bad.push('muretto')}
 {let through=0;for(const [x,z,a] of rails.filter((_,i)=>i%13===0)){for(const s of [1,-1]){const c=Math.cos(a),n=Math.sin(a),d=mk();d.traffic=[];d.fx=()=>{};Object.assign(d,{x:x-c*s*3.2,z:z-n*s*3.2,a:Math.atan2(c*s,-n*s),v:24});if(near(d.x,d.z,2.5,'car').length)continue;for(let i=0;i<50;i++){d.hp=100;d.step(1/120,{gas:true})}const side=(d.x-x)*c*s+(d.z-z)*n*s,along=Math.abs(-(d.x-x)*n+(d.z-z)*c);if(side>.5&&along<2.6)through++}}if(through)bad.push('guardrail '+through)}
 ok('lago, bordi e guardrail fermano',!bad.length,bad.join('; '))
 // salita e discesa
 {const p=roads[4],q=along(p,p.len*.35),up=along(p,p.len*.35+20).y>q.y,run=a=>{const d=mk();d.traffic=[];d.fx=()=>{};Object.assign(d,{x:q.x,z:q.z,a,v:0});for(let i=0;i<150;i++)d.step(1/120,{gas:true});return d.v},A=run(q.a+(up?0:Math.PI)),B=run(q.a+(up?Math.PI:0));ok('in salita si va più piano',A<B-.5&&A>4,A.toFixed(1)+' '+B.toFixed(1))}
 // traffico di campagna: gira senza ammucchiarsi e senza lasciare la corsia
 {const d=mk();const c=d.traffic.filter(t=>t.path);d.x=-1300;d.z=150;d.parked={x:-1300,z:150,a:0};d.z=158;let lost=0,over=0;for(let i=0;i<120*90;i++){d.hp=100;d.step(1/120,{})}
  for(const t of c){const r=roadAt(t.x,t.z);if(!r||r.d>4.5)lost++;for(const o of c)if(o.id>t.id&&contact({x:t.x,z:t.z,a:t.a,hw:t.hw,hl:t.hl},{x:o.x,z:o.z,a:o.a,hw:o.hw,hl:o.hl}))over++}
  ok('traffico di campagna',c.length===34&&!lost&&!over,'fuori '+lost+' sovrapposte '+over)}
 // la polizia arriva anche in collina, solo se c'è un reato
 {const d=mk();d.traffic=[];const q=along(roads[4],600);Object.assign(d,{x:q.x,z:q.z,a:q.a,v:0});d.fx=()=>{};for(let i=0;i<120*20;i++)d.step(1/120,{});const calm=d.stars;let best=999;for(let i=0;i<120*40;i++){d.hp=100;d.arrest=0;d.stars=3;d.cool=20;d.step(1/120,{});for(const c of d.cops)if(c.active)best=Math.min(best,Math.hypot(c.x-d.x,c.z-d.z))}ok('polizia in collina',!calm&&best<18,'calma '+calm+', distanza minima '+best.toFixed(1))}
 // gli abitanti restano nel borgo
 {const d=new Drive(()=>{});d.traffic=[];d.fx=()=>{};d.x=-1230;d.z=157;d.parked={x:-1230,z:150,a:0};for(let i=0;i<120*30;i++){d.hp=100;d.step(1/120,{})}const out=d.peds.filter(p=>!(p.x>VILLAGE.x0-2&&p.x<VILLAGE.x1+2&&Math.abs(p.z-VILLAGE.z)<30)&&!p.down);ok('abitanti del borgo',!out.length,out.map(p=>p.x.toFixed()+','+p.z.toFixed()).join(' '))}
}
// ogni materiale risponde a modo suo: panchina che vola, tronco che ferma, guardrail che accompagna, pedoni feriti secondo la velocità
{const run=(x,z,a,v,n=60,set)=>{const d=mk();d.traffic=[];const s=[];d.fx=q=>s.push(q);Object.assign(d,{x,z,a,v,vx:0});set?.(d);const r={s,d,m:null,top:v};for(let i=0;i<n;i++){d.step(1/120,{steer:0});if(d.smash)r.m=d.smash.mat;d.smash=null}return r}
 const b=street().find(q=>/^(bench|panchina)$/.test(q.m)&&q.x>10&&[5,7,9].every(k=>!near(13,q.z+k,1.1,'car').length));spinti.clear()
 {const r=run(b.x-.75,b.z+7,0,16,36),s=spinti.get(b);ok('la panchina vola via',s&&Math.hypot(s.vx,s.vz)>8&&r.d.carHp>85&&r.s.includes('legno'),s&&Math.hypot(s.x-b.x,s.z-b.z).toFixed(1)+' m, auto '+r.d.carHp.toFixed(0))}
 spinti.clear()
 const T=run(13.8,60,Math.PI,22,90);ok('il tronco ferma e ammacca',Math.abs(T.d.v)<4&&T.d.carHp<80&&T.m==='albero'&&T.s.includes('legno'),T.m+' '+T.d.v.toFixed(1)+' m/s, auto '+T.d.carHp.toFixed(0))
 const g=rails.find(q=>{const c=Math.cos(q[2]),s=Math.sin(q[2]);return [1,-1].some(e=>!near(q[0]+c*e*3,q[1]+s*e*3,2.6,'car').length)}),c=Math.cos(g[2]),s=Math.sin(g[2]),e=[1,-1].find(e=>!near(g[0]+c*e*3,g[1]+s*e*3,2.6,'car').length)
 const G=run(g[0]+c*e*2.4-s*2,g[1]+s*e*2.4+c*2,g[2]-e*.3,24,60);ok('il guardrail accompagna',Math.abs(G.d.v)>14&&G.d.carHp>70&&G.s.some(q=>/lamiera|sfrega/.test(q)),Math.abs(G.d.v).toFixed(1)+' m/s su 24, auto '+G.d.carHp.toFixed(0))
 const P=v=>{const d=new Drive(()=>{});d.traffic=[];const p=d.peds[0];for(const q of d.peds){q.placed=true;q.x=-800;q.z=-700}p.x=3;p.z=0;d.x=3;d.z=6;d.v=v;d.a=0;for(let i=0;i<160&&!(p.down>0);i++)d.step(1/120,{steer:0});return [p.dead?'morto':p.down>0?'a terra':'in piedi',(p.hp??2.2).toFixed(1)]}
 const slow=P(2.6),mid=P(8),fast=P(22);ok('pedoni: danno secondo la velocità',slow[0]==='in piedi'&&mid[0]==='a terra'&&fast[0]==='morto',[slow,mid,fast].join(' | '))
 const own=mk();own.traffic=[];own.spare={x:3,z:0,a:0,model:0};Object.assign(own,{x:3,z:7,a:0,v:15});own.spare.ride={size:{hw:.9,hl:2.2,m:1300}};for(let i=0;i<600;i++)own.step(1/120,{steer:0});ok('l auto parcheggiata si sposta',own.spare&&own.spare.z<-1&&!own.spare.free,own.spare?.z.toFixed(1))}
console.log(bad?'FALLITI '+bad:'TUTTO OK')
