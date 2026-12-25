// Prova senza grafica delle missioni degli edifici: ogni persona e ogni oggetto sta in un punto libero che si raggiunge a piedi dalla porta,
// ogni missione si può finire dal primo all'ultimo passo, e quando qualcosa va storto fallisce come deve.
import {Drive} from '../src/free.js'
import {places,insideShop,spotHere} from '../src/town.js'
import {near,ground} from '../src/solid.js'
import {EDIFICI,aiutati,finale} from '../src/incarichi.js'
import {storyStep,failStory} from '../src/story.js'
import {job} from '../src/givers.js'
import {partnerStep} from '../src/partner.js'
import {at as inRoom} from '../src/rooms.js'
import {freshArms} from '../src/arms.js'
import {piede} from '../src/livelli.js'
let errori=0;const no=t=>{errori++;console.log('NO',t)},ok=(c,t)=>{if(!c)no(t)},dt=1/30
const pi=n=>places.findIndex(p=>p.name===n),libero=(x,z,r=.3)=>{piede.lv=places[insideShop(x,z)]?.room?.suolo?1:0;const l=near(x,z,r,'foot').length;piede.lv=0;return !l}
const mondo=new Drive();mondo.fx=()=>{};mondo.step(dt,{})
/** macchia d'olio dal marciapiede davanti alla porta: tutti i punti dell'edificio dove si arriva camminando */
const macchie=new Map(),P=.45
function macchia(i){
 if(macchie.has(i))return macchie.get(i)
 const p=places[i],[px,pz]=p.room?.suolo?inRoom(p,.8,0):[p.x,p.z],visti=new Set(),k=(x,z)=>Math.round(x/P)+','+Math.round(z/P),coda=[]
 for(let dx=-2;dx<=2;dx+=.45)for(let dz=-2;dz<=2;dz+=.45)if(libero(px+dx,pz+dz)){const a=Math.round((px+dx)/P)*P,b=Math.round((pz+dz)/P)*P;coda.push([a,b]);visti.add(k(a,b))}
 while(coda.length){const [x,z]=coda.pop();for(const [a,b] of [[P,0],[-P,0],[0,P],[0,-P]]){const nx=x+a,nz=z+b;if(visti.has(k(nx,nz))||nx<Math.min(p.x0,p.x)-5||nx>Math.max(p.x1,p.x)+5||nz<p.z0-12||nz>p.z1+12||!libero(nx,nz)||!p.room?.suolo&&Math.abs(ground(nx,nz)-ground(x,z))>.55)continue;visti.add(k(nx,nz));coda.push([nx,nz])}}
 macchie.set(i,visti);return visti
}
const raggiungo=(x,z,r)=>{const i=insideShop(x,z),v=macchia(i),R=Math.ceil(r/P);for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if(Math.hypot(a,b)*P<=r&&v.has((Math.round(x/P)+a)+','+(Math.round(z/P)+b)))return true;return false}
const punto=(t,x,z,r=1.6,dentro)=>{
 if(!libero(x,z,.34))no(t+': punto occupato '+x.toFixed(1)+','+z.toFixed(1)+' da '+(near(x,z,.34,'foot')[0]?.mat||''))
 const i=insideShop(x,z);if(dentro!=null&&i!==dentro)no(t+': fuori dall’edificio');if(i>=0&&!raggiungo(x,z,r))no(t+': dalla porta non ci si arriva '+x.toFixed(1)+','+z.toFixed(1))
}
const ids=new Set();let passi=0,missioni=0
for(const g of EDIFICI){
 ok(!ids.has(g.id),g.id+' doppio');ids.add(g.id)
 const casa=g.luogo&&g.id!=='e_lido'?pi(g.luogo):-1;if(g.luogo)ok(pi(g.luogo)>=0,g.luogo+' non esiste')
 punto(g.name,...g.at,2,casa>=0?casa:null)
 for(const m of [...g.jobs,...(g.finale?[g.finale]:[])]){
  missioni++;const nome=g.name+' «'+m.title+'»'
  for(const [,t] of [...m.intro,...m.end,...m.steps.flatMap(s=>[...(s.say||[]),...(s.incontra?.dice||[])])])ok(t.length>8&&t.length<150,nome+': frase lunga '+t.length+' '+t.slice(0,40))
  m.steps.forEach((s,i)=>{
   passi++;const t=nome+' passo '+(i+1);ok(s.text?.length>5&&s.text.length<64,t+': testo '+s.text)
   for(const n of [s.entra,s.porta,s.room,typeof s.foto==='string'?s.foto:null])if(n)ok(pi(n)>=0,t+': edificio '+n+' non esiste')
   if(s.take)for(const q of s.take)punto(t+' oggetto',...q,1.3)
   if(s.incontra){punto(t+' '+s.incontra.who,...s.incontra.at,2.2)}
   if(s.snatch)punto(t+' chi scappa',...s.snatch);if(s.foes)punto(t+' nemici',...s.at,2)
   if(s.usa&&s.room)ok(places[pi(s.room)].room.spots.some(o=>o.act===s.usa),t+': in '+s.room+' non c’è '+s.usa)
   if(s.do)ok(places[pi(s.room)].room.spots.some(o=>o.act===s.do&&(!s.move||o.move===s.move)),t+': in '+s.room+' non c’è '+s.move)
   if(s.porta){ok(m.steps.slice(0,i).some(q=>q.vip&&q.incontra),t+': nessuno da accompagnare')}
   for(const q of [s.go,...(s.race||[]),s.bring])if(q&&s.r!==26&&q[0]<20&&q[0]>-880&&q[1]>-740&&q[1]<620)ok(!near(q[0],q[1],.8,'car').length||s.r>=20,t+': tappa dentro un ostacolo '+q)
   if(s.auto)ok(!near(s.auto[1],s.auto[2],.9,'car').length,t+': il veicolo sta dentro un ostacolo')
  })
 }
}
/** gioca una missione intera spostando il protagonista dove serve, come farebbe chi gioca */
function gioca(g,n,guasto){
 const s=new Drive(),data={story:0,credits:0,work:{[g.id]:n==='f'?g.jobs.length:n},arms:freshArms(),shops:[],met:[]};if(n==='f')for(const q of EDIFICI)data.work[q.id]=q.jobs.length
 const detti=[];let finita=false;s.fx=k=>{if(k==='finish')finita=true};s.tell=t=>detti.push(t);s.parked={x:g.at[0]+60,z:g.at[1],a:0,v:0,turn:0,vx:0,boost:false,drift:false};s.traffic=[];s.actors=[];s.lines=[]
 const dai=(x,z)=>{s.x=x;s.z=z;s.inside=insideShop(x,z)},fai=(k=1)=>{for(let i=0;i<k;i++){storyStep(s,data,dt,()=>{});partnerStep(s,dt)}}
 dai(...g.at);fai(2);if(s.story)return g.name+': parte da sola senza che tu lo chieda'
 if(!s.offerta)return g.name+': non offre il lavoro';if(spotHere(s)?.act!=='incarico')return g.name+': il tasto azione non parla con lui, ma '+spotHere(s)?.act
 s.accetta=true;fai();if(!s.story)return g.name+': il lavoro non parte'
 const m=s.story.m;let giri=0
 while(s.story&&giri++<60){
  const q=s.story,i=q.i,st=m.steps[i],t=m.title+' passo '+(i+1)+' ('+st.text+')'
  if(guasto?.(s,st,fai)){fai(3);return s.story?t+': non fallisce':null}
  s.stars=0;s.report=null;fai();if(!s.story||s.story.i!==i)continue
  if(st.entra||st.porta){const p=places[pi(st.entra||st.porta)],l=[...macchia(pi(p.name))].map(k=>k.split(',').map(v=>v*P)).filter(([x,z])=>insideShop(x,z)===pi(p.name)).sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.z)-Math.hypot(b[0]-p.x,b[1]-p.z))[0]
   if(st.porta){if(!s.mate?.ospite)return t+': il passeggero non c’è';s.parked=null;s.v=0;s.mate.x=s.x;s.mate.z=s.z;fai(2);if(!s.mate?.riding)return t+': il passeggero non sale in auto';s.parked={x:p.x,z:p.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false};dai(p.x,p.z);fai(3)}
   if(!l)return t+': dalla porta non si entra';dai(...l);fai(260);if(process.env.VEDI&&s.story===q&&q.i===i)console.log('  ospite',s.mate&&[s.mate.x,s.mate.z,s.mate.mode,s.mate.riding,s.mate.stuck]+'','io',[s.x,s.z,s.inside,!!s.parked]+'',p.name,insideShop(s.mate?.x,s.mate?.z))}
  else if(st.incontra){dai(st.incontra.at[0]+.9,st.incontra.at[1]);fai(2)}
  else if(st.back){dai(...m.at);fai(2)}
  else if(st.take){while(s.story?.i===i&&s.items?.length){const o=s.items[0];dai(o.x+.4,o.z);fai(50)}fai()}
  else if(st.usa){if(st.room){const p=places[pi(st.room)],k=pi(st.room);s.inside=k;if(!s.goal)return t+': niente meta'}else dai(...st.dove);s.usato={act:'altro',inside:s.inside};fai();if(s.story.i!==i)return t+': vale anche un’altra azione';s.usato={act:st.usa,inside:s.inside};fai(2)}
  else if(st.do){s.inside=pi(st.room);s.did={act:st.do,kind:st.move,reps:(st.reps||0)+1};fai(2)}
  else if(st.resta){if(st.resta!=='qui')dai(...st.resta);fai(Math.ceil(st.sec/dt)+4)}
  else if(st.foto){const p=typeof st.foto==='string'?places[pi(st.foto)]:null,[x,z]=p?[p.x,p.z]:st.foto,[cx,cz]=p?[(p.x0+p.x1)/2,(p.z0+p.z1)/2]:st.foto;dai(p?x:x-14,z);s.look=Math.atan2(cx-s.x,s.z-cz)+Math.PI;s.scattata=true;fai();if(s.story.i!==i)return t+': vale anche di spalle';s.look-=Math.PI;s.scattata=true;fai(2)}
  else if(st.go){dai(...st.go);s.inside=-1;s.lines=[];fai(2)}
  else if(st.foes){dai(st.at[0]+20,st.at[1]);fai();for(const a of s.actors)if(a.foe)a.down=5;fai(2)}
  else if(st.snatch){fai();const o=s.story.mark;dai(o.x+.6,o.z);fai(2)}
  else if(st.race){for(const [x,z] of st.race){s.x=x;s.z=z;fai(2)}}
  else if(st.ride){s.parked=null;s.ride={kind:st.tipo||'motoscafo',type:st.ride};fai(2);if(st.ride==='boat'&&s.story?.i===i)return t+': non riconosce la barca'}
  else if(st.auto){fai();const f=s.fleet.find(o=>o.ride.look===s.story.look);s.parked=null;s.ride=f.ride;s.carHp=100;fai(2)}
  else if(st.bring){s.x=st.bring[0];s.z=st.bring[1];s.v=0;fai(2);s.parked??={x:s.x,z:s.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false}}
  else if(st.segui||st.fuga){s.story.i++;s.story.made=false;s.parked=null;s.ride={kind:'mercedes_e',type:'car'};s.carHp=100;fai()}
  else if(st.lose)fai(2)
  else return t+': passo sconosciuto '+JSON.stringify(st).slice(0,60)
  if(st.race||st.ride)s.parked??=null
  if(s.story?.i===i&&s.story===q)return t+': non si completa · '+detti.slice(-2)
  if(!s.parked&&s.story&&!['bring','race','lose','go','fuga'].some(k=>m.steps[s.story.i]?.[k]))s.parked={x:s.x+3,z:s.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false}
 }
 if(guasto)return null
 if(s.story)return m.title+': non finisce mai';if(!finita)return m.title+': fallita · '+detti.slice(-2)
 if(data.credits<m.reward)return m.title+': paga '+data.credits;if(s.mate?.ospite)return m.title+': il passeggero ti resta attaccato'
 if(n==='f'&&!data.chiave)return 'la chiave della città non arriva'
 return null
}
for(const g of EDIFICI){g.jobs.forEach((_,n)=>{const e=gioca(g,n);if(e)no(e)});if(g.finale){const e=gioca(g,'f');if(e)no(e)}}
// quando va storto: tempo scaduto, carico rovinato, passeggero lasciato indietro
const con=f=>EDIFICI.flatMap(g=>g.jobs.map((m,n)=>[g,n,m])).filter(([,,m])=>m.steps.some(f))
for(const [g,n] of con(s=>s.entro)){const e=gioca(g,n,(s,st,fai)=>{if(!st.entro)return false;s.x=500;s.z=500;s.inside=-1;fai(Math.ceil(st.entro/dt)+6);return true});if(e)no('tempo: '+e)}
for(const [g,n] of con(s=>s.intatto)){const e=gioca(g,n,(s,st,fai)=>{if(!st.intatto)return false;if(!st.porta){s.parked=null;s.ride=null}else s.parked=null;s.carHp=90;s.x=-400;s.z=-260;fai(2);s.carHp=90-st.intatto-1;return true});if(e)no('carico: '+e)}
for(const [g,n] of con(s=>s.porta)){const e=gioca(g,n,(s,st)=>{if(!st.porta)return false;s.parked=null;s.v=20;s.x+=200;return true});if(e)no('passeggero: '+e)}
// la cerimonia si apre solo quando hai aiutato tutti
{const c=EDIFICI.find(g=>g.finale),d={work:Object.fromEntries(EDIFICI.slice(1).map(g=>[g.id,1]))};ok(!finale(c,d),'la cerimonia arriva troppo presto');d.work[c.id]=1;ok(aiutati(d)===EDIFICI.length&&job(c,d).title===c.finale.title,'la cerimonia non si apre');d.chiave=1;ok(job(c,d).title!==c.finale.title,'la cerimonia si ripete')}
// il partner aspetta mentre accompagni qualcuno, e poi torna
{const s=new Drive(),g=EDIFICI.find(g=>g.id==='e_vesper'),data={story:0,credits:0,work:{},arms:freshArms(),shops:[]};s.fx=()=>{};s.tell=()=>{};s.actors=[];s.lines=[];s.traffic=[];s.parked={x:0,z:0,a:0};const G=s.mate={name:'Giulia',skin:'female_adult_04',x:g.at[0],z:g.at[1],a:0,mode:'follow'};s.x=g.at[0];s.z=g.at[1];s.inside=insideShop(s.x,s.z);storyStep(s,data,dt);s.accetta=true;storyStep(s,data,dt);const c=s.story.m.steps[0].incontra;s.x=c.at[0];s.z=c.at[1];s.inside=insideShop(s.x,s.z);storyStep(s,data,dt);ok(s.mate?.ospite,'l’ospite viene con te');failStory(s);ok(s.mate===G,'il partner torna')}
console.log(errori?errori+' problemi':'Missioni degli edifici: tutto a posto · '+EDIFICI.length+' persone, '+missioni+' missioni, '+passi+' passi')
process.exit(errori?1:0)
