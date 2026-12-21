import {Drive,allowed} from '../src/free.js'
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
{const d=new Drive(()=>{});let r=1;const R=()=>(r=r*16807%2147483647)/2147483647;let st=0,crash=0;d.fx=n=>{if(n==='crash')crash++};for(let i=0;i<120*240;i++){if(i%60===0)st=R()*2-1;if(i===2000)d.escalate(4,'x',true);d.step(1/120,{gas:1,steer:st*.6});if(!isFinite(d.x+d.z+d.v+d.a)||!allowed(d.x,d.z)){ok('guida a caso',false,i);break}}ok('guida a caso 4 min',isFinite(d.x),'urti '+crash+' v '+d.v.toFixed(1)+' auto coinvolte '+d.traffic.filter(t=>t.free).length)}
// pedone
{const d=new Drive(()=>{});d.traffic=[];const p=d.peds[0];for(const q of d.peds)q.placed=true;p.x=3;p.z=0;d.x=3;d.z=12;d.v=15;let y=0,dn=0;for(let i=0;i<200;i++){d.step(1/120,{steer:0});y=Math.max(y,p.y||0);dn=Math.max(dn,p.down||0)}ok('pedone investito',dn>3&&y>.2&&d.stars>0,'alto '+y.toFixed(2)+' stelle '+d.stars)
 for(let i=0;i<120*9;i++)d.step(1/120,{steer:0,brake:1});ok('si rialza',!p.down&&!p.y)}
console.log(bad?'FALLITI '+bad:'TUTTO OK')
