// Marciapiedi: le basse sbattono e si rovinano, le normali salgono con un colpo, SUV e furgoni passano; passi carrabili liberi per tutti. node tools/prova_cordoli.mjs
import {Drive} from '../src/free.js'
import {LUCE,classe} from '../src/cordoli.js'
import {LOTS,GATES,place,local} from '../src/distributori.js'
import {models} from '../src/town.js'
import {STRADA} from '../src/strada.js'
import {FLEET} from '../src/crash.js'
let male=0;const ok=(n,c,t='')=>{if(!c)male++;console.log(c?'ok ':'NO ',n,t)},dt=1/60
const nuovo=(kind,type='car',size={hw:.96,hl:2.27,m:type==='moto'?250:1450})=>{const s=new Drive(()=>{});s.fx=n=>s.suoni.push(n);s.suoni=[];s.peds=[];s.fleet=[];s.traffic&&(s.traffic.length=0);s.stars=0;s.ride={kind,type,look:'prova',size,spec:{accel:1.1,max:66,turn:1}};s.carHp=100;return s}
/** in mezzo a un isolato di negozi, dalla strada verso il marciapiede: a = direzione, v = velocità */
const bordo=-248+12
const lancia=(kind,type,v,a=Math.PI/2,n=70)=>{const s=nuovo(kind,type);Object.assign(s,{x:bordo-6,z:-180.5,a,v,vx:0,turn:0,yaw:0,spin:0});s.step(dt,{});for(let i=0;i<n&&s.x<bordo+.4;i++)s.step(dt,{gas:.3});return s}
for(const [k,t] of [['aventador','car'],['golf','car'],['urus','car'],['ducato','car'],['mt09','moto']]){
 const c=classe(k,t);for(const v of [4,12]){const s=lancia(k,t,v,Math.PI/2,v<5?130:44),su=s.x>bordo-.9;const atteso=c!=='bassa'
  ok(k+' ('+c+') a '+Math.round(v*3.6)+' km/h '+(atteso?'sale':'sbatte'),atteso===su,'x dal cordolo '+(s.x-bordo).toFixed(2)+' m · auto '+s.carHp.toFixed(0)+'% · '+[...new Set(s.suoni)].join(','))
  if(c==='bassa'&&v>5)ok('  la bassa si rovina',s.carHp<98,s.carHp.toFixed(1)+'%');if(c==='alta'&&v>5)ok('  chi è alto non si rovina',s.carHp>99.5,s.carHp.toFixed(1)+'%')}}
// di striscio la bassa resta in strada e non trema
{const s=nuovo('aventador');Object.assign(s,{x:bordo-1.4,z:-160,a:.12,v:22,vx:0});let mx=-1e9,rov=0,p=0;for(let i=0;i<80;i++){s.step(dt,{gas:.4});mx=Math.max(mx,s.x);const g=Math.sign(s.vx);if(g&&g!==p)rov++;p=g}ok('di striscio resta in strada',mx<bordo-.5&&Math.abs(s.v)>12,'velocità '+s.v.toFixed(1)+' m/s · auto '+s.carHp.toFixed(0)+'% · inversioni '+rov)}
// una bassa che è già sul marciapiede scende sempre
{const s=nuovo('aventador');Object.assign(s,{x:bordo+2.4,z:-180.5,a:-Math.PI/2,v:5,vx:0});for(let i=0;i<70;i++)s.step(dt,{gas:.4});ok('chi è sopra scende',s.x<bordo-2.5,(s.x-bordo).toFixed(1)+' m')}
// passi carrabili: la più bassa entra in ogni cortile
{const chiusi=[],senza=[];let n=0;for(const p of LOTS){const G=p.gates||GATES;if(!G.length){senza.push(p.kind);continue}for(const [a,b] of G){n++;const [x,z]=place(p,(a+b)/2,56),[x1,z1]=place(p,(a+b)/2,40),s=nuovo('agera');Object.assign(s,{x,z,a:Math.atan2(x1-x,z-z1),v:6,vx:0});let Z=99;for(let i=0;i<170&&Z>45;i++){s.step(dt,{gas:.5});Z=local(p,s.x,s.z)[1]}if(Z>47)chiusi.push(p.kind+' '+a+'..'+b+' fermo a '+Z.toFixed(1))}}
 ok('passi carrabili liberi',!chiusi.length,n+' passi'+(chiusi.length?': '+chiusi.join('; '):'')+(senza.length?' · senza passo: '+[...new Set(senza)].join(' '):''))}
// uscite verso la campagna e strada dell'aeroporto
for(const [n,q,f] of [['uscita per la campagna',{x:-862,z:3,a:-Math.PI/2},s=>s.x<-890],['strada dell’aeroporto',null,null]]){if(!q)continue;const s=nuovo('agera');Object.assign(s,{...q,v:12,vx:0});for(let i=0;i<240;i++)s.step(dt,{gas:.5});ok(n,f(s),s.x.toFixed(0)+','+s.z.toFixed(0)+' auto '+s.carHp.toFixed(0)+'%')}
// ogni veicolo ha la sua misura
{const m=[...new Set([...models.filter(m=>!m.type&&m.kind).map(m=>m.kind),...Object.keys(STRADA),...FLEET.map(f=>f[0])])].filter(k=>LUCE[k]==null);ok('ogni auto ha la sua altezza da terra',!m.length,m.join(' ')||Object.keys(LUCE).length+' schede')}
console.log(male?'FALLITI '+male:'TUTTO OK');process.exit(male?1:0)
