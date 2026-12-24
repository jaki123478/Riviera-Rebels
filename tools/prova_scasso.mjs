// Le supercar ferme davanti ai locali: libere da ostacoli, scassinabili, e dal posto si arriva davvero in strada: node tools/prova_scasso.mjs
import {Drive} from '../src/free.js'
import {near as solids} from '../src/solid.js'
import {interact as toggle} from '../src/town.js'
import {boardable} from '../src/rides.js'
import {existsSync} from 'node:fs'
let male=0;const no=t=>{male++;console.log('NO',t)},s=new Drive(()=>{});s.fx=()=>{};const L=s.fleet.filter(q=>q.posa),dt=1/60
console.log('auto ferme davanti ai locali:',L.length)
// ogni auto ferma ha davvero il suo modello, altrimenti nel gioco il posto resta vuoto
for(const q of s.fleet){const k=q.ride.kind;if(q.ride.famosa&&!['shop','strada','city'].some(d=>existsSync(new URL('../src/assets/cars/'+d+'/'+k+'.glb',import.meta.url))))no((q.posa||'strada')+' '+k+' senza modello')}
const urta=(x,z,r)=>solids(x,z,r,'car').some(o=>{const c=Math.cos(o.a||0),n=Math.sin(o.a||0),X=x-o.x,Z=z-o.z,u=Math.abs(X*c+Z*n)-o.hw,v=Math.abs(-X*n+Z*c)-o.hl;return Math.hypot(Math.max(0,u),Math.max(0,v))<r})
for(const q of L){
 const w=q.ride.size;let tocca=0;for(const f of [-1,-.5,0,.5,1])if(urta(q.x+Math.sin(q.a)*f*(w.hl-w.hw),q.z-Math.cos(q.a)*f*(w.hl-w.hw),w.hw*.9))tocca++;if(tocca)no(q.posa+' '+q.ride.name+' sta dentro un ostacolo')
 // strada libera fino alla via, largo quanto l'auto
 const P=.8,K=(i,j)=>i+','+j,visti=new Set([K(0,0)]),coda=[[0,0]];let fuori=false;while(coda.length&&!fuori){const [i,j]=coda.shift();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b,x=q.x+I*P,z=q.z+J*P;if(visti.has(K(I,J))||Math.hypot(I,J)*P>95||urta(x,z,1.12)||L.some(o=>o!==q&&Math.hypot(o.x-x,o.z-z)<1.9))continue;visti.add(K(I,J));const rx=Math.abs(x-Math.round(x/124)*124),rz=Math.abs(z-Math.round(z/124)*124);if(rx<8||rz<8&&x<13){fuori=true;break}coda.push([I,J])}}if(!fuori)no(q.posa+' '+q.ride.name+' non può uscire in strada')
}
for(const k of [0,5,9,14,20,L.length-1]){const q=L[k];if(!q)continue
 s.fleet=[...L];s.spare=null;s.ride=null;s.parked={x:q.x+60,z:q.z,a:0,v:0,turn:0,vx:0,boost:false,drift:false};s.act=null;s.doorAnim=null;s.antifurto=0;s.heat=0;q.ride.preso=false
 for(const l of [-1,1]){s.x=q.x+l*Math.cos(q.a)*(q.ride.size.hw+1);s.z=q.z+l*Math.sin(q.a)*(q.ride.size.hw+1);if(!urta(s.x,s.z,.35))break}s.v=0;s.inside=-1;if(boardable(s)!==q){no(q.posa+' non si raggiunge');continue}
 toggle(s);if(!s.act?.scasso){no(q.posa+' niente scasso');continue}let t=0,all=0,salto=0,px=s.x,pz=s.z;for(;t<900&&s.act;t++){s.act.passo(dt);if(!s.act)break;salto=Math.max(salto,Math.hypot(s.x-px,s.z-pz));px=s.x;pz=s.z;if(s.antifurto>0&&!all)all=t}
 console.log(q.posa,q.ride.name,'· aperta in',(t/60).toFixed(1)+' s · allarme a',(all/60).toFixed(1)+' s · passo più lungo',salto.toFixed(3),'· al volante',!s.parked&&s.ride===q.ride,'· polizia',s.wanted??s.stars??s.heat)
 if(s.parked||s.ride!==q.ride||salto>.06||!all)no(q.posa+' furto non riuscito')
}
console.log(male?'NON PASSATA':'TUTTO OK');process.exit(male?1:0)
