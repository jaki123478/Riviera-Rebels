// Passanti che si incrociano sul marciapiede, senza finestra: si scansano a destra, non si attraversano e non scendono in strada.
import {Drive} from '../src/free.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;Math.random=R
const D=124,dt=1/30
/** strada di prova: due persone (o più) sullo stesso marciapiede verticale x=-12.8, lontano dagli incroci */
const mondo=list=>{const s=new Drive(()=>{});s.traffic=[];s.parked={x:-60,z:400,a:0};s.x=-60;s.z=8;s.crowd=16;for(const p of s.peds){p.placed=true;p.x=9000;p.z=9000;p.down=0}
 list.forEach((q,i)=>Object.assign(s.peds[i],{axis:0,base:-D-12.8,x:-D-12.8+(q.x||0),z:q.z,dir:q.dir,a:q.dir>0?Math.PI:0,goal:q.fermo?q.z:q.z+q.dir*60,pause:q.fermo?99:0,pace:q.passo||1.3,speed:q.passo||1.3,curSpeed:q.fermo?0:q.passo||1.3,rural:false,lo:null,hi:null,shy:1e9}))
 return s}
const gira=(list,sec)=>{const s=mondo(list),P=s.peds.slice(0,list.length);let m=9,largo=0;for(let t=0;t<sec;t+=dt){s.time+=dt;s.updatePeds(dt,false);for(let i=0;i<P.length;i++){largo=Math.max(largo,Math.abs(P[i].x+D+12.8));for(let k=0;k<i;k++)m=Math.min(m,Math.hypot(P[i].x-P[k].x,P[i].z-P[k].z))}}return {m,largo,P}}
if(process.env.VEDI)for(const z of [20,30,40,50,60,70])console.log(z,JSON.stringify(gira([{z,dir:1},{z:z+14,dir:-1}],14),(k,v)=>k==='P'?v.map(p=>[p.x.toFixed(2),p.z.toFixed(1)]):v))
// 1. di fronte, stessa linea o quasi: si passano accanto e poi tornano sulla loro linea
for(const off of [0,.15,-.2]){const {m,largo}=gira([{z:36,dir:1},{z:50,dir:-1,x:off}],14);vero(m>.5,`si toccano: ${m.toFixed(2)} m (scarto ${off})`);vero(largo<1.5,'troppo largo '+largo.toFixed(2))}
// 2. chi va più piano davanti: lo supera senza attraversarlo
{const {m,P}=gira([{z:30,dir:1,passo:1.7},{z:34,dir:1,passo:.9}],16);vero(m>.42,'attraversa chi va piano: '+m.toFixed(2));vero(P[0].z>P[1].z,'non supera')}
// 3. fermo davanti alla vetrina: gli gira attorno
{const {m}=gira([{z:36,dir:1},{z:44,dir:-1,fermo:true}],12);vero(m>.42,'attraversa chi è fermo: '+m.toFixed(2))}
// 4. città intera per tre minuti: quante volte due persone si compenetrano
{const s=new Drive(()=>{});s.traffic=[];s.parked={x:-D-30,z:30,a:0};s.x=-D-12.8;s.z=20;let tocchi=0,n=0,blocco=0;const fermi=new Map;for(let t=0;t<180;t+=dt){s.time+=dt;s.updatePeds(dt,false);const P=s.peds.filter(p=>p.placed&&!p.down);for(const p of P){const q=p.freno>.4&&p.curSpeed<.15&&!(p.pause>0)?(fermi.get(p.id)||0)+dt:0;fermi.set(p.id,q);blocco=Math.max(blocco,q)};for(let i=0;i<P.length;i++)for(let k=0;k<i;k++){n++;if(Math.hypot(P[i].x-P[k].x,P[i].z-P[k].z)<.38)tocchi++}}
 if(process.env.VEDI)console.log('città: contatti',tocchi,'su',n,'attesa più lunga',blocco.toFixed(1),'s');vero(blocco<4,'uno resta bloccato '+blocco.toFixed(1)+' s');vero(tocchi<=(+process.env.TOLLERA||45),'troppi contatti in città '+tocchi)}
console.log('ok passanti:',bene)
