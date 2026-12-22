// Due giocatori collegati da una rete finta: traffico, passanti, polizia, colpi, chat e gara devono coincidere.
import {Drive} from '../src/free.js'
import {Share,COURSES} from '../src/share.js'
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
