// Lo sterzo lasciato torna a zero e l'auto resta dritta: node tools/prova_sterzo.mjs
import {Drive} from '../src/free.js'
const s=new Drive(()=>{});s.fx=()=>{};Object.assign(s,{x:-62,z:300,a:0});s.peds=[];s.traffic&&(s.traffic.length=0);const dt=1/60
for(const [n,g] of [['destra',.6],['sinistra',-.6]]){Object.assign(s,{x:-124,z:500,a:0,v:20,vx:0,turn:0,yaw:0,spin:0,carHp:60,bent:.07});for(let i=0;i<18;i++)s.step(dt,{gas:.5,steer:g});const a0=s.a;for(let i=0;i<30;i++)s.step(dt,{gas:.5,steer:-g*.85});let t=0;for(;t<240&&Math.abs(s.turn)>0;t++)s.step(dt,{gas:.5,steer:0});const a1=s.a,x1=s.x;for(let i=0;i<120;i++)s.step(dt,{gas:.5,steer:0});console.log(n,'sterzo a zero dopo',(t/60).toFixed(2)+' s','angolo',a1.toFixed(3),'→',s.a.toFixed(3),'imbardata',s.yaw.toFixed(4),'turn',s.turn)}
const vivo=Math.abs(s.turn)<.001&&Math.abs(s.yaw)<.001;console.log(vivo?'TUTTO OK':'NON PASSATA');process.exit(vivo?0:1)
