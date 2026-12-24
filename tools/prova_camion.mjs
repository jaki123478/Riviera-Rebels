// Prova del trasporto pesante: aggancio in retromarcia, rimorchio che segue, piega massima, muro, carico da scaricare e paga, sgancio, rete.
import '../src/free.js'
import {Drive} from '../src/free.js'
import {RIMORCHI,MOTRICI,VIAGGI,STALLI_Z,attaccato,postoCamion,fai,ingombro,motrice,fatica,cassone} from '../src/camion.js'
import {veicolo} from '../src/bottino.js'
import {footAllowed,interact} from '../src/town.js'
import {near} from '../src/solid.js'
import {contact} from '../src/crash.js'
import {mondo} from '../src/furgone.js'
let male=0;const ok=(v,t)=>{console.log((v?'ok  ':'NO  ')+t);if(!v)male++}
const nuova=()=>{const s=new Drive();s.fx=()=>{};s.tell=t=>{s.detto=t};s.incasso=0;s.paga=n=>{s.incasso+=n};s.traffic.length=0;s.peds.length=0;return s}
const DT=1/60
// ogni motrice con ogni rimorchio
for(const [i,k] of Object.keys(MOTRICI).entries())for(const [j,tipo] of Object.keys(RIMORCHI).entries()){
 const s=nuova(),q=s.fleet.find(f=>f.ride.kind===k),r=s.rimorchi.find(r=>r.tipo===tipo)
 // si sale dalla parte della guida
 s.parked={x:s.x,z:s.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false};const [px,pz]=mondo(q,-1.9,-1.8);s.x=px;s.z=pz;interact(s);s.doorAnim=null
 if(!i&&!j)ok(!s.parked&&s.ride.kind===k,'si sale in cabina');if(s.ride?.kind!==k){ok(false,k+' non si sale');continue}
 // davanti al rimorchio, poi retromarcia dritta
 s.x=r.x+9;s.z=r.z;s.a=Math.PI/2;s.v=0;let t=0;for(;t<14&&!attaccato(s);t+=DT)s.step(DT,{brake:.35})
 if(!attaccato(s)){ok(false,k+' non aggancia '+tipo+' x '+(s.x-r.x).toFixed(1));continue}
 // fermo, fuori in avanti, curva stretta a destra: il perno resta nella ralla e la piega sta nei limiti
 let stacco=0,piega=0,dentro=0;s.x=-405;s.z=752;s.a=Math.PI/2;r.a=s.a;{const [gx,gz]=mondo(s,0,MOTRICI[k].ralla);r.x=gx;r.z=gz;r.asse=mondo(r,0,RIMORCHI[tipo].L)}s.v=0
 for(let u=0;u<9;u+=DT){s.step(DT,{gas:u<6?.8:0,brake:u<6?0:.6,steer:u>2&&u<5?1:0});const [gx,gz]=mondo(s,0,MOTRICI[k].ralla);stacco=Math.max(stacco,Math.hypot(gx-r.x,gz-r.z));piega=Math.max(piega,Math.abs(Math.atan2(Math.sin(r.a-s.a),Math.cos(r.a-s.a))));const b=ingombro(r);for(const e of near(b.x,b.z,b.hl,'car')){if(e.rimorchio===r||e.gradino)continue;const g=contact(b,e);if(g)dentro=Math.max(dentro,g.depth)}}
 ok(stacco<.35&&piega<=RIMORCHI[tipo].piega+.02&&dentro<.35,`${k} + ${tipo}: aggancio ${t.toFixed(1)} s, perno ${stacco.toFixed(2)} m, piega ${piega.toFixed(2)}, dentro i muri ${dentro.toFixed(2)} m`)
}
// consegna completa di ogni carico
for(const tipo of Object.keys(RIMORCHI)){
 const s=nuova(),q=s.fleet.find(f=>f.ride.kind==='volvofh'),r=s.rimorchi.find(r=>r.tipo===tipo),m=VIAGGI[tipo]
 s.parked={x:s.x,z:s.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false};const [px,pz]=mondo(q,-1.9,-1.8);s.x=px;s.z=pz;interact(s);s.doorAnim=null
 r.agg=s.ride.look;const a=Math.PI;s.a=a;s.x=m.x;s.z=m.z+4;s.v=0;r.a=a;[r.x,r.z]=mondo(s,0,MOTRICI.volvofh.ralla);r.asse=mondo(r,0,RIMORCHI[tipo].L)
 const lento=fatica(s);for(let u=0;u<1;u+=DT)s.step(DT,{});const meta=s.goal?.camion;interact(s);s.doorAnim=null
 const giu=!!s.parked,Q=RIMORCHI[tipo],[x,z]=mondo(r,-1.75,Q.dietro-1);s.x=x;s.z=z;const p=postoCamion(s);if(!p){ok(false,tipo+': nessun comando vicino al carico');continue}
 fai(s,p);for(let u=0;u<26&&r.pieno;u+=DT){s.x=x;s.z=z;s.step(DT,{});s.hp=100}
 ok(meta&&giu&&!r.pieno&&s.incasso===m.andata&&r.meta===1&&lento===.62,`${tipo}: "${p.label}" → ${s.incasso} CR`)
 if(tipo==='furgonato'){for(let u=0;u<2;u+=DT)s.step(DT,{});ok(r.lascio?.bancali&&r.anta===0,'bancali a terra e porte richiuse');[s.x,s.z]=mondo(r,0,Q.dietro+.6);const b=postoCamion(s);ok(b?.fai==='porte','da dietro si aprono le porte: '+b?.label);fai(s,b);for(let u=0;u<2;u+=DT)s.step(DT,{});ok(r.anta===1,'porte aperte')}
 const [x1,z1]=mondo(r,-1.7,Q.piedi-.5);s.x=x1;s.z=z1;const g=postoCamion(s);ok(g?.fai==='sgancia','si sgancia di fianco al perno');if(g)fai(s,g);for(let u=0;u<3;u+=DT)s.step(DT,{});ok(!r.agg&&r.piedini>.97,'piedini a terra')
}
{const L='volvofh@16305e#t1',v=veicolo('volvofh',L);ok(v?.camion&&v.look===L,'la sigla di un camion si ricostruisce per la rete')}
{const s=nuova();ok(STALLI_Z.length===4&&s.rimorchi.length===4,'quattro rimorchi in autoporto');s.step(DT,{});let c=0;for(const r of s.rimorchi){const b=ingombro(r);for(const e of near(b.x,b.z,b.hl,'car'))if(e.rimorchio!==r&&contact(b,e))c++}for(const q of s.fleet.filter(f=>f.ride.camion))for(const e of near(q.x,q.z,5,'car'))if(contact({x:q.x,z:q.z,a:q.a,...q.ride.size},e))c++;ok(!c,'in autoporto niente si tocca: '+c)}
console.log(male?male+' ERRORI':'Camion e rimorchi: tutto a posto');process.exit(male?1:0)
