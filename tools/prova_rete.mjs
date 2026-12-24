// Due giocatori collegati da una rete finta: traffico, passanti, polizia, colpi, chat e gara devono coincidere.
import {Drive} from '../src/free.js'
import {Share,COURSES} from '../src/share.js'
import {UNITA,PALETTA,COPERTURA,piano,apri} from '../src/carabinieri.js'
import {valid} from '../server/src/row.js'
import {veicolo,comune} from '../src/bottino.js'
import {FLEET} from '../src/crash.js'
let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log(v?'ok ':'NO ',n,x)}
const sims=[0,1].map(()=>{const d=new Drive(()=>{});d.people=new Map();d.updateOfficers??=()=>{};return d}),wire=[]
const env={get:()=>[.5,0,0,99,3],set(e){env.got=e}}
const shares=sims.map((s,i)=>new Share(s,{send:m=>wire.push([i,JSON.parse(JSON.stringify(m))]),me:()=>i,nick:()=>'P'+i,env,clock:()=>s.time*1000}))
const [A,B]=sims,[a,b]=shares
Object.assign(A,{x:5,z:48});Object.assign(B,{x:5,z:20})
const see=(to,s,n)=>{const c=s.parked||s;to.people.set('sessione'+n,{n,x:c.x,z:c.z,X:c.x,Z:c.z,A:c.a,a:c.a,v:c.v||0,foot:+!!s.parked,px:s.x,pz:s.z,pa:s.a,walk:s.walk||0})}
const run=(sec,each)=>{for(let i=0;i<sec*120;i++){each?.(i);see(A,B,1);see(B,A,0);for(let k=0;k<2;k++){shares[k].step(1/120);sims[k].step(1/120,{})}while(wire.length){const [f,m]=wire.shift();shares[1-f].receive(m)}}}
B.time=7
run(8)
{const near=A.traffic.filter(t=>Math.hypot(t.x-5,t.z-34)<150),off=near.map(t=>Math.hypot(t.x-B.traffic[t.id].x,t.z-B.traffic[t.id].z)).filter(d=>d<400);ok('stesso traffico',near.length>3&&Math.max(...off)<3,near.length+' auto, scarto '+Math.max(...off).toFixed(2))}
{const g=b.guests.get(0),p=A.peds.filter(p=>p.placed&&Math.abs(p.x)<4000);ok('stessi passanti',g.peds.length===p.length&&p.every(q=>{const o=g.peds.find(o=>o.id===q.id);return o&&o.look===q.look&&Math.hypot(o.x-q.x,o.z-q.z)<1.2}),p.length)}
ok('nome sopra la testa',b.guests.get(0).nick==='P0'&&a.guests.get(1).nick==='P1');ok('ora e meteo dal primo',env.got?.[0]===.5);ok('semafori uguali',Math.abs(((A.time-(B.time+B.lag))%18+27)%18-9)<.3)
// un urto spinge la stessa auto per entrambi
{const t=A.traffic.filter(t=>Math.hypot(t.x-A.x,t.z-A.z)<200).sort((p,q)=>Math.hypot(p.x-A.x,p.z-A.z)-Math.hypot(q.x-A.x,q.z-A.z))[0];t.free={vx:6,vz:0,w:1};run(2);const q=B.traffic[t.id];ok('urto condiviso',Math.hypot(t.x-q.x,t.z-q.z)<1.5&&!!q.free,Math.hypot(t.x-q.x,t.z-q.z).toFixed(2))}
// B abbatte un passante di A
{const p=A.peds.find(p=>p.placed&&!p.down),o=b.guests.get(0).peds.find(o=>o.id===p.id);b.hit(o,3,1,0);run(.3);ok('colpo al passante di un altro',p.down>0)}
{const c=A.cops[0];A.stars=2;Object.assign(c,{active:true,x:12,z:40});run(.5);ok('stesse volanti',b.guests.get(0).cops.length>0&&b.guests.get(0).stars===2);A.stars=0;A.cops.forEach(c=>c.active=false)}
// posto di controllo di A visto da B: Giulia, paletta, militari disarmati; se B investe il militare la colpa è di B
{Object.assign(A,{x:-120.9,z:10,a:0,v:18,stars:0});const p=piano(A,()=>[]);apri(A,p);A.v=0;run(.6);const g=b.guests.get(0),o=g.officers.find(o=>o.id===PALETTA),u=g.officers.find(o=>o.id===COPERTURA),c=g.cops.find(c=>c.id===UNITA)
 ok('posto di controllo visto dagli altri',!!c&&Math.hypot(c.x-p.auto.x,c.z-p.auto.z)<.3&&o?.segno===1&&u?.segno===4,[c?.id,o?.segno,u?.segno])
 B.x=o.x;B.z=o.z;b.hit(o,9,1,0);run(.4);ok('militare investito da un altro: niente stelle a chi non c\'entra',A.stars===0&&!A.controllo,A.stars+' stelle')
 A.officers.forEach(o=>{o.active=false;o.down=0});A.cops.forEach(c=>c.active=false);Object.assign(A,{x:5,z:48,a:0,v:0});Object.assign(B,{x:5,z:20,a:0,v:0,stars:0});run(.5)}
{A.ride={kind:'giulia',look:'giulia@0#21',famosa:true,fleet:true};A.sirena=true;run(.4);const g=b.guests.get(0);ok('sirena della Giulia presa da un amico',g.ride?.kind==='giulia'&&g.sirena===true,g.ride?.kind);A.sirena=false;run(.4);ok('sirena spenta',!g.sirena);A.ride=null;run(.3)}
ok('chi nuota passa il controllo del server',[-1,-2,-3,-4,0,1.2].every(j=>valid([5,40,1,0,0,0,0,0,1,0,1,-800,100,1,.5,j]))&&!valid([5,40,1,0,0,0,0,0,1,0,1,-800,100,1,.5,-9]))
{const m=A.fleet.filter(q=>{const p=veicolo(q.ride.kind,q.ride.look),g=veicolo(q.ride.kind,q.ride.kind+'/'+q.ride.look);return !p||!g||p.kind!==q.ride.kind||p.look!==q.ride.look||p.size.hl!==q.ride.size.hl||p.colore!==q.ride.colore||g.colore!==q.ride.colore});ok('ogni mezzo parcheggiato rinasce uguale',!m.length,m.map(q=>q.ride.kind+' '+q.ride.look).join(', '))}
{const prima=A.fleet.length;B.fleet=[];b.receive(JSON.parse(JSON.stringify({t:'fleet',n:0,to:1,l:A.fleet.map(q=>[q.ride.kind,q.ride.look,q.x,q.z,q.a])})));ok('chi entra trova tutti i mezzi parcheggiati',prima>80&&B.fleet.length===prima,B.fleet.length+' su '+prima)}
{const t=A.traffic.find(t=>!t.autobus&&!t.tram&&!t.bilico),r=comune(FLEET[t.kind][0],t.id);A.ride=r;run(.4);const g=b.guests.get(0);ok('auto rubata dal traffico vista dagli altri',g.ride?.kind===r.kind&&g.ride.look===t.id&&!g.ride.type,r.kind);A.ride=null;A.fleet.push({ride:r,x:40,z:60,a:0,hp:100});run(1);ok('e resta dove la lascia',B.fleet.some(q=>q.ride.kind===r.kind&&q.ride.look===t.id));A.fleet=A.fleet.filter(q=>q.ride!==r);run(1)}
{const k=A.fleet[0].ride.look;A.fleet=A.fleet.slice(1);run(1);ok('moto presa sparisce per tutti',!B.fleet.some(q=>q.ride.look===k))}
b.say('ciao <b>');run(1.2);ok('chat senza doppioni',a.chat.filter(c=>c.who==='P1'&&c.text==='ciao b').length===1)
// gara intera
{A.stars=B.stars=0;a.challenge();run(1);ok('invito ricevuto',b.invite?.nick==='P0');b.join();run(16);ok('griglia',a.race?.list.length===2&&b.race?.list.length===2&&Math.hypot(A.x-B.x,A.z-B.z)>2.5)
 const go=(s,q)=>{const r=q.race;if(!r||r.count>0||r.done[q.me()]!=null)return;const p=COURSES[r.c].path[r.i];s.x=p[0];s.z=p[1]}
 let rank=null;for(let i=0;i<COURSES[0].path.length;i++){go(A,a);run(.3);if(i===2)rank=b.rank()}
 ok('classifica dal vivo',rank?.[0]===0,rank);run(.5);for(let i=0;i<COURSES[0].path.length;i++){go(B,b);run(.3)}run(1);ok('premi',a.prize===2500&&b.prize===1200,a.prize+' '+b.prize)}
B.x=-600;B.z=-300;A.people.clear();B.people.clear()
a.guests.clear();for(const m of [null,5,{t:'w'},{t:'w',n:1,p:'x',T:[[1],[9999,1,1,1],['a',{},[],1,2]],c:[[NaN,'x',null,1,2]],l:['zzz',1,1],b:[1],q:[['a',1,2,3,4]]},{t:'fleet',n:1,to:0,l:[['nulla','k',1,1,1]]},{t:'race',n:1,c:77}])try{a.receive(m)}catch(e){ok('messaggi rotti',false,e.message)}
for(let i=0;i<60;i++)A.step(1/120,{});ok('posizioni sempre valide',Number.isFinite(A.x)&&A.traffic.every(t=>Number.isFinite(t.x)))
console.log(bad?'FALLITI '+bad:'RETE OK')
