// Arena: skatepark e teatro si raggiungono a piedi, la fisica dello skate regge, lo spettacolo gira.
import {Drive} from '../src/free.js'
import {near,ground} from '../src/solid.js'
import {footAllowed} from '../src/town.js'
import * as A from '../src/arena.js'
let rotti=0,n=0;const ok=(cosa,v,x='')=>{n++;if(!v){rotti++;console.log('NO ',cosa,x)}}
// a piedi: dal marciapiede fino alla rastrelliera, alla guida, alle gradinate, al palco
const visti=new Set(),q=[[...A.dalLotto(10,47.5),0]],tocca=new Map();while(q.length){const [x,z]=q.pop(),k=Math.round(x*2)+','+Math.round(z*2);if(visti.has(k)||Math.abs(x-A.ARENA.u)>48||Math.abs(z-A.ARENA.z)>48||near(x,z,.34,'foot').length||!footAllowed(x,z))continue;visti.add(k);const p=A.postoArena({x,z,parked:{}});if(p)tocca.set(p.act,(tocca.get(p.act)||0)+1);const h=ground(x,z);for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]])if(Math.abs(ground(x+a,z+b)-h)<.75)q.push([x+a,z+b])}
for(const k of ['skate','teatro','guidaarena'])ok('si arriva: '+k,tocca.get(k)>3,tocca.get(k));ok('si gira nell’isolato',visti.size>4000,visti.size)
const lato=(X,Z)=>{const [x,z]=A.dalLotto(X,Z);return visti.has(Math.round(x*2)+','+Math.round(z*2))};ok('orchestra',lato(0,-11));ok('ultima fila',[-2,-1.5,2,6,-6].some(X=>lato(X,-31)||lato(X,-30.5)))
{const [x,z]=A.dalLotto(A.SK[0]-10,A.SK[1]+2);ok('piano dello skatepark',Math.abs(ground(x,z)-A.PIANO)<.05,ground(x,z))}
// skate: mille secondi di guida a caso senza uscire, incastrarsi o rompersi
{let g=77;const r=()=>(g=g*16807%2147483647)/2147483647,[x,z]=A.dalLotto(A.SK[0]+1,A.SK[1]+4),p=A.nuovoSkate(x,z,0);let max=0,fuori=0,nan=0,sotto=0,w=0,conta={},salto=0,ex=p.x,ez=p.z,ey=p.y;for(let i=0;i<60*400;i++){if(i%70===0)w=r()*6.28;if(r()<.012)A.salta(p);if(p.aria&&r()<.03&&!p.flip)p.flip=.001;for(let k=0;k<3;k++)A.rotola(p,1/180,w,1);const [X,Z]=A.nelLotto(p.x,p.z);if(Math.abs(X-A.SK[0])>14.9||Math.abs(Z-A.SK[1])>9.9)fuori++;if(!isFinite(p.x+p.y+p.z+p.v+p.a))nan++;if(p.y<A.PIANO-1.4)sotto++;max=Math.max(max,p.y);salto=Math.max(salto,Math.hypot(p.x-ex,p.y-ey,p.z-ez));ex=p.x;ey=p.y;ez=p.z;for(const [k] of p.eventi)conta[k]=(conta[k]||0)+1;p.eventi.length=0}
 ok('resta nel parco',!fuori&&!nan&&!sotto,[fuori,nan,sotto]);ok('altezze credibili',max<A.PIANO+4.2&&max>A.PIANO+1.5,max);ok('niente scatti',salto<.75,salto);ok('succede di tutto',conta.atterra>50&&conta.salto>50&&conta.decollo>3&&conta.aggancio>0,JSON.stringify(conta))}
// il giro a punti del giocatore
{const s=new Drive();s.fx=()=>{};[s.x,s.z]=A.dalLotto(A.SK[0]+1.7,A.SK[1]+8);s.parked={x:-744,z:-100,a:0,v:0,turn:0,vx:0,boost:false,drift:false};const p=A.postoArena(s);ok('rastrelliera',p?.act==='skate',p?.act);let r=null;const dati={record:0},a=A.saliSkate(s,{dati,dopo:q=>r=q});let t=0;for(;t<130&&!r;t+=1/60){a.cmd={forward:1,side:Math.sin(t*.9)*.4};s.look+=.01;if(Math.floor(t*60)%95===0)a.salta();if(Math.floor(t*60)%190===12)a.flip();s.step(1/60,{});s.act?.passo(1/60)}
 ok('il giro finisce',r&&t>118&&t<122,t);ok('punti',r?.punti>300&&dati.record===r.punti,r?.punti);ok('si torna a piedi',!s.act&&!near(s.x,s.z,.3,'foot').length)}
// teatro
{const s=new Drive();s.fx=()=>{};[s.x,s.z]=A.dalLotto(1,-22);s.parked={x:-744,z:-100,a:0,v:0,turn:0,vx:0,boost:false,drift:false};const p=A.postoArena(s);ok('gradinata',p?.act==='teatro',p?.act);const frasi=[];let v=null;const a=A.guarda(s,{dillo:t=>frasi.push(t),dopo:q=>v=q});ok('seduto',s.act===a&&Math.abs(a.quota+.44-ground(s.x,s.z))<.05,a.quota+' '+ground(s.x,s.z));for(let t=0;t<130;t+=.1){A.teatro.t+=.1;s.act?.passo(.1)}ok('copione intero',frasi.length===A.COPIONE.length,frasi.length);a.ferma();ok('visto tutto',v===true&&!s.act)}
console.log(rotti?'FALLITI '+rotti:'arena ok '+n);process.exit(rotti?1:0)
