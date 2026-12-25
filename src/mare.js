// Traffico nel golfo: barche in navigazione con la loro rotta e motovedetta che ti insegue se sei ricercato in mare. Solo logica, niente grafica (vedi flotta.js).
import {scafoNave} from './traghetto.js'
import {clamp,mix} from './race.js'
import {RIDES,GULF} from './rides.js'
import {pescaggio,NORD} from './spiaggia.js'
const giro=a=>Math.atan2(Math.sin(a),Math.cos(a))
/** barche che si vedono in giro ma non si guidano */
export const NAVI={vela:{size:{hw:1.75,hl:5.75,m:7000},sink:-.02,vira:.22},motovedetta:{size:{hw:1.68,hl:6,m:9000},sink:.62,vira:.85}}
export const nave=k=>NAVI[k]||RIDES[k]
// tipo, velocità di crociera (m/s) e boe della rotta, percorse in cerchio; più a riva ci sono le barche all'ancora
const ROTTE=[
 ['classico',8,[[127,40],[132,-70],[190,-130],[235,-40],[190,70]]],
 ['gommone',11,[[126,190],[150,300],[230,330],[240,220],[170,150]]],
 ['motoscafo',14,[[290,-320],[330,40],[310,420],[230,610],[190,430],[265,120],[230,-220]]],
 ['vela',3.4,[[150,10],[260,-60],[300,60],[210,110]]],
 ['vela',2.9,[[130,-210],[220,-330],[330,-250],[230,-160]]],
 ['vela',3.7,[[160,420],[300,380],[340,520],[200,560]]],
 ['motovedetta',7,[[180,230],[370,300],[390,-60],[250,-180],[150,60]]]
]
const muso=q=>[Math.sin(q.a),-Math.cos(q.a)]
/** le barche al via, ognuna in un punto diverso della sua rotta */
export const varo=()=>ROTTE.map(([kind,v,p],i)=>{const n=(i*2+1)%p.length,[x,z]=p[(n+p.length-1)%p.length],[X,Z]=p[n];return {id:i,kind,passo:v,v,p,n,x,z,a:Math.atan2(X-x,z-Z),turn:0,sx:0,w:0,...nave(kind).size}})
/** Un passo di navigazione. s = simulazione: usa la tua posizione, le stelle e gli urti */
export function naviga(s,dt){
 if(!s.golfo||s.x<-420)return
 const io=!s.parked&&s.vtype==='boat',[mx,mz]=io?muso(s):[0,0]
 for(const q of s.golfo){
  // un urto la sposta e la gira: poi si raddrizza
  if(q.free){const [fx,fz]=muso(q),f=q.free;q.v=f.vx*fx+f.vz*fz;q.sx=f.vx*-fz+f.vz*fx;q.w=f.w;q.free=null}
  let [X,Z]=q.p[q.n],want=q.passo,vira=nave(q.kind).vira??.6;q.presa=q.vede=false
  if(Math.hypot(X-q.x,Z-q.z)<22){q.n=(q.n+1)%q.p.length;[X,Z]=q.p[q.n]}
  if(q.kind==='motovedetta'){
   const caccia=io&&s.stars>0,d=Math.hypot(s.x-q.x,s.z-q.z);q.caccia=caccia
   if(caccia){
    // arriva dal largo se è troppo lontana per essere vista
    if(d>380){const k=s.x+230<GULF.x1?1:-1;q.x=clamp(s.x+230*k,120,GULF.x1);q.z=clamp(s.z+(s.z>150?-140:140),GULF.z0,GULF.z1);q.a=Math.atan2(s.x-q.x,q.z-s.z);q.v=18}
    q.vede=d<190
    // mira dove sarai, poi ti si affianca dal lato dove si trova già
    const lead=clamp(d/26,0,2.2),lato=(q.x-s.x)*-mz+(q.z-s.z)*mx>0?1:-1,off=d<34?s.body.hw+q.hw+1.3:0
    X=s.x+mx*s.v*lead-mz*lato*off+mx*(d<34?5:0);Z=s.z+mz*s.v*lead+mx*lato*off+mz*(d<34?5:0)
    want=d<34?clamp(Math.abs(s.v)+(d-9)*.55,0,29):Math.min(30,24+s.stars*1.4);vira=1.15
    q.presa=d<16.5
    // da quattro stelle in su dalla prua sparano
    q.reload=(q.reload??2)-dt
    if(s.stars>=4&&d<60&&q.reload<=0&&s.hp>0){q.reload=1.1+Math.random()*1.2;const hit=Math.random()<clamp(.42-Math.abs(s.v)*.012,.08,.42),m=hit?0:2+Math.random()*3;s.fx('copshot');s.shot(q.x,q.z,s.x+(Math.random()-.5)*m,s.z+(Math.random()-.5)*m,2.2);if(hit)s.damage(5+Math.random()*4)}
   }
  }
  // chi trova un'altra barca davanti accosta e rallenta
  let h=giro(Math.atan2(X-q.x,q.z-Z)-q.a);const [fx,fz]=muso(q)
  for(const o of [...(io&&!q.caccia?[{x:s.x,z:s.z,hl:s.body.hl}]:[]),...s.golfo])if(o!==q){
   const dx=o.x-q.x,dz=o.z-q.z,f=dx*fx+dz*fz,r=-dx*fz+dz*fx,far=12+q.v*2.4
   if(f>0&&f<far&&Math.abs(r)<q.hl+(o.hl||4)){const k=1-f/far;h+=(r>0?-1:1)*k*1.5;if(!q.caccia)want*=1-.6*k}
  }
  q.turn=mix(q.turn,clamp(h*1.6,-1,1),1-Math.exp(-dt*2.2))
  q.v+=clamp(want-q.v,-4*dt,(q.caccia?7:2)*dt);q.a+=(q.turn*vira*clamp(Math.abs(q.v)/7,.18,1)+q.w)*dt
  q.sx=mix(q.sx,-q.turn*q.v*.2,1-Math.exp(-dt*1.8));q.w*=Math.exp(-dt*1.6)
  const [gx,gz]=muso(q),vx=gx*q.v-gz*q.sx,vz=gz*q.v+gx*q.sx
  if(q.caccia){const b={x:q.x+vx*dt,z:q.z+vz*dt,a:q.a,hw:q.hw,hl:q.hl,m:q.m,vx,vz,w:q.w,nave:q};s.ram(b);q.x=b.x;q.z=b.z;if(b.touched){q.v=b.vx*gx+b.vz*gz;q.sx=0;q.w=clamp(b.w,-1,1)}}
  else{q.x+=vx*dt;q.z+=vz*dt}
  q.z=clamp(q.z,q.caccia?NORD:GULF.z0-20,GULF.z1+20);q.x=clamp(q.x,Math.max(GULF.x0,q.caccia?pescaggio(q.z):0),GULF.x1+30)
 }
}
/** barche vicine come ostacoli mobili per gli urti */
export const scafi=(s,b)=>[...scafoNave(b),...(s.golfo||[]).filter(q=>q!==b.nave&&Math.abs(q.x-b.x)+Math.abs(q.z-b.z)<26).map(q=>{const [fx,fz]=muso(q);return {x:q.x,z:q.z,a:q.a,hw:q.hw,hl:q.hl,m:q.m,vx:fx*q.v-fz*q.sx,vz:fz*q.v+fx*q.sx,w:q.w,mat:'veicolo',own:q}})]
