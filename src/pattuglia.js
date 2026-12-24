// Come guida e si comporta una volante: strada, ruoli nell'inseguimento, agenti che scendono e risalgono. Solo logica.
import {clamp,mix,delta} from './race.js'
import {near as solids,ray} from './solid.js'
import {route} from './gps.js'
import {roads,along,roadAt,inCountry,shore} from './hills.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
const dist=(a,x,z)=>Math.hypot(a.x-x,a.z-z)
/** Chi è a bordo: con gli agenti fuori l'auto resta ferma dov'è */
export const crewOut=(s,i)=>s.officers.some(o=>o.car===i&&o.active)
/** Fa arrivare la volante i da una strada che non vedi. Restituisce false se per ora non c'è un punto buono */
export function arrive(s,c,i,allowed){
 const gx=clamp(Math.round(s.x/D),-7,0)*D,gz=clamp(Math.round(s.z/D),-6,5)*D
 for(let n=0;n<12;n++){
  let p
  if(inCountry(s.x)){
   const r=roadAt(s.x,s.z)||{road:0,s:0,...s.lastRoad},q=along(roads[r.road],r.s+(n%2?1:-1)*(120+n*14+i*12));p={x:q.x,z:q.z,a:Math.atan2(s.x-q.x,q.z-s.z)}
  }else{
   // un incrocio o un isolato più in là, nella corsia di destra e col muso verso di te
   const k=[[-1,0],[0,1],[1,0],[0,-1],[-1,1],[1,-1],[-1,-1],[1,1]][(n+i*3)%8],x=clamp(gx+k[0]*D,XL,0),z=clamp(gz+k[1]*D,N,S),half=(n>7?62:34+n%3*9)
   const t=route(x,z,s.x,s.z)[1]||[s.x,s.z],a=Math.round(Math.atan2(t[0]-x,z-t[1])/(Math.PI/2))*Math.PI/2
   p={x:x-Math.sin(a)*half+Math.cos(a)*3.4,z:z+Math.cos(a)*half+Math.sin(a)*3.4,a}
  }
  const d=dist(s,p.x,p.z)
  if(d<62||d>300||!allowed(p.x,p.z)||s.sees(p.x,p.z)||solids(p.x,p.z,2.6,'car').length)continue
  if([...s.cops,...s.traffic].some(o=>o!==c&&o.active!==false&&dist(o,p.x,p.z)<11))continue
  Object.assign(c,p,{v:13,yaw:0,turn:0,active:true,leave:false,hp:null,broken:false,burnt:false,spento:false,burn:0,flat:false,ko:false,kx:0,kz:0,kw:0,stuck:0,back:0,routeT:0,eyeT:0,eye:false});return true
 }
 return false
}
/** L'agente al volante ti vede? Conta la distanza, da che parte guarda e i palazzi in mezzo */
export function spots(s,c){
 if(!(c.eyeT>s.time)){
  c.eyeT=s.time+.18+c.id*.01
  const dx=s.x-c.x,dz=s.z-c.z,d=Math.hypot(dx,dz)||1,front=Math.abs(delta(Math.atan2(dx,-dz),c.a))<1.9
  c.eye=d<13||d<80+s.stars*8&&(front||d<34)&&ray(c.x,c.z,dx/d,dz/d,d,false)>d-1.2
 }
 return c.eye
}
/** Dove vuole andare questa volante: chi insegue, chi taglia la strada, chi ti chiude quando rallenti */
function plan(s,c,i,to){
 const you=s.parked?0:s.v,v=Math.abs(you),d=dist(c,to.x,to.z),sn=Math.sin(s.a)*Math.sign(you||1),cs=-Math.cos(s.a)*Math.sign(you||1),lat=[0,1,-1,.6,-.6,0][i]
 if(!to.sure)return {x:to.x,z:to.z,gap:3,v:0,direct:d<24}
 if(v<5)return {x:s.x,z:s.z,gap:9.5+[0,2.5,1.2,5,4,7][i],v:0,direct:d<46}
 // la seconda e la quarta provano a precederti all'incrocio più avanti, passando da una parallela
 if(i%2===1&&d>42&&s.stars>1&&!inCountry(s.x)){
  const t=clamp(v*3.4,55,190),ax=Math.abs(sn)>Math.abs(cs),px=clamp(Math.round((s.x+(ax?Math.sign(sn)*t:0))/D)*D,XL,0),pz=clamp(Math.round((s.z+(ax?0:Math.sign(cs)*t))/D)*D,N,S)
  if(dist(c,px,pz)>16)return {x:px,z:pz,gap:0,v:14,direct:false}
 }
 // dietro: fino a due stelle tengono la distanza, da tre in poi si affiancano e spingono sul posteriore
 const push=s.stars>=3&&d<30&&i<2&&!(c.ram>s.time),back=push?2.4:7+v*.38+i*2.2
 return {x:s.x-sn*(push?1.2:0)+(-cs)*lat*(push?1.7:2.4),z:s.z-cs*(push?1.2:0)+sn*lat*(push?1.7:2.4),gap:back,v,direct:d<60}
}
/** Sterza evitando auto, passanti e marciapiedi: prova cinque direzioni e prende la più libera */
function clear(s,c,want,others,allowed){
 const base=delta(want,c.a),v=Math.max(6,c.v);let best=0,cost=1e9
 for(const k of [0,.22,-.22,.48,-.48]){
  let q=Math.abs(k)*1.6;const a=c.a+clamp(base,-.9,.9)+k,sx=Math.sin(a),sz=-Math.cos(a)
  for(const l of [5.5,10,16]){
   if(l>v*1.5+4)break
   const x=c.x+sx*l,z=c.z+sz*l;if(!allowed(x,z))q+=5/(l*.2)
   for(const o of others)if(Math.hypot(o.x-x,o.z-z)<(o.hl>1?2.9:1.6))q+=9/(l*.2)
  }
  if(q<cost){cost=q;best=k}
 }
 return {turn:base+best,tight:cost>4}
}
/** Un passo di guida della volante c. to = dove crede che tu sia: {x,z,sure} */
export function drive(s,c,i,dt,to,others,allowed){
 // con la gente fuori, o senza nessuno, il motore non la muove
 if(crewOut(s,i)||c.empty||c.broken){c.v*=Math.exp(-dt*5);if(Math.abs(c.v)<.15)c.v=0;c.turn=mix(c.turn,0,1-Math.exp(-dt*4));c.yaw=0;c.x+=Math.sin(c.a)*c.v*dt;c.z-=Math.cos(c.a)*c.v*dt;return}
 const p=c.leave?{x:c.lx,z:c.lz,gap:0,v:12,direct:false}:plan(s,c,i,to),d=dist(c,p.x,p.z)
 let tx=p.x,tz=p.z,bend=1e9,ang=0
 if(!p.direct){
  if(!(c.routeT>s.time)){c.routeT=s.time+.4+i*.03;c.route=route(c.x,c.z,p.x,p.z)}
  // primo punto della strada davanti al muso, tenendo la destra
  const r=c.route,look=8+c.v*.35;let k=1;while(k<r.length-1&&dist(c,...r[k])<look)k++
  const q=r[k]||[p.x,p.z],o=r[k-1]||[c.x,c.z],a=Math.atan2(q[0]-o[0],o[1]-q[1]),n=r[k+1]
  const len=Math.hypot(q[0]-o[0],q[1]-o[1]),u=clamp(((c.x-o[0])*(q[0]-o[0])+(c.z-o[1])*(q[1]-o[1]))/(len*len||1)+look/(len||1),0,1),keep=inCountry(c.x)?1.6:3.2
  tx=o[0]+(q[0]-o[0])*u+Math.cos(a)*keep;tz=o[1]+(q[1]-o[1])*u+Math.sin(a)*keep
  if(n){ang=Math.abs(delta(Math.atan2(n[0]-q[0],q[1]-n[1]),a));bend=Math.max(0,dist(c,...q)-9)}
 }
 const {turn,tight}=clear(s,c,Math.atan2(tx-c.x,c.z-tz),others,allowed)
 // sterzo e tenuta: più va forte e più largo deve girare
 const grip=(c.fast?11.5:10)*(1-(s.rain||0)*.25),max=Math.min(2.1,Math.abs(c.v)*.34+.12,grip/Math.max(3,Math.abs(c.v)))
 const yaw=clamp(turn*3.1,-max,max)*(c.back>0?-1:1)
 c.yaw=mix(c.yaw||0,yaw,1-Math.exp(-dt*7));c.turn=clamp(c.yaw/(max||1),-1,1);c.a+=c.yaw*dt
 // velocità: chi hai davanti, la curva in arrivo, gli ostacoli
 const top=c.leave?13:to.sure?(c.fast?1.1:1)*(30+s.stars*4.6):19,gap=d-p.gap
 let want=p.gap||p.v===0?gap<=0?Math.max(0,p.v+gap*1.8):Math.min(top,Math.sqrt(p.v*p.v+2*6.5*gap)):top
 if(ang>.5)want=Math.min(want,Math.sqrt(64+2*7.5*bend))
 want*=1-clamp(Math.abs(turn)-.35,0,1)*.55;if(tight)want=Math.min(want,7)
 if(c.back>0){c.back-=dt;want=-5.5}
 if(c.flat)want=Math.min(want,15);const acc=c.v<want?(c.fast?8.2:6.8)*(1-clamp(c.v/85,0,.7)):-12.5
 c.v=Math.abs(want-c.v)<Math.abs(acc)*dt?want:c.v+acc*dt*(want<0&&c.v<=0?.6:1)
 if(want<0)c.v=Math.max(-5.5,c.v>0?c.v-12*dt:c.v-5*dt)
 // il corpo scivola un po' verso l'esterno: le gomme non sono binari
 c.slip=mix(c.slip||0,-c.yaw*c.v*.035,1-Math.exp(-dt*5))
 const nx=c.x+(Math.sin(c.a)*c.v+Math.cos(c.a)*c.slip)*dt,nz=c.z+(-Math.cos(c.a)*c.v+Math.sin(c.a)*c.slip)*dt
 if(allowed(nx,c.z))c.x=nx;else c.v*=Math.exp(-dt*3)
 if(allowed(c.x,nz))c.z=nz;else c.v*=Math.exp(-dt*3)
 if(inCountry(c.x))shore(c,2.5)
 // ferma contro qualcosa mentre vorrebbe andare: fa retromarcia e riparte
 c.stuck=want>3&&Math.abs(c.v)<1?(c.stuck||0)+dt:Math.max(0,(c.stuck||0)-dt*2);if(c.stuck>1.1){c.stuck=0;c.back=1.3}
}
/** Agenti a piedi: scendono quando ti fermi, restano vicino allo sportello, corrono a bordo se scappi */
export function crew(s,o,dt){
 const c=s.cops[o.car],you=s.parked?s.walk||0:Math.abs(s.v),dc=dist(c,s.x,s.z),block=o.car>5,side=o.id%2?1:-1
 const door=()=>({x:c.x+Math.cos(c.a)*side*1.55+Math.sin(c.a)*.2,z:c.z+Math.sin(c.a)*side*1.55-Math.cos(c.a)*.2})
 if(o.down>0){
  o.down-=dt;o.walk=0
  // chi cade resta a terra finché non ti allontani: nessuno svanisce davanti a te
  if(o.down<=0){if(s.sees(o.x,o.z)&&dist(s,o.x,o.z)<120)o.down=1;else{o.active=false;o.lost=true;if(s.officers.every(q=>q.car!==o.car||q.lost))c.empty=true}}
  return false
 }
 if(!c.active&&!(s.presa?.o===o)){o.active=false;o.lost=false;return false}
 // ti hanno preso: uno ti tiene da dietro, gli altri aspettano
 if(s.presa){if(s.presa.o===o){const b=s.act?.a??s.a;o.x=s.x-Math.sin(b)*.58;o.z=s.z+Math.cos(b)*.58;o.a=b;o.active=true}o.walk=0;o.fire=0;return false}
 if(!o.active){
  if(o.lost||c.leave||c.empty||!s.stars)return false
  if(Math.abs(c.v)<.8&&(c.broken?dc<70:dc<(block?95:27)&&(block||you<4.5)&&(block||spots(s,c)))){
   const q=door();o.x=q.x;o.z=q.z
   if(block){const b=side,a=s.roadblock?.spikes.a||0;o.x=c.x+Math.sin(c.a)*b*1.1+Math.sin(a)*1.7;o.z=c.z-Math.cos(c.a)*b*1.1-Math.cos(a)*1.7}
   o.active=true;o.hp=3;o.lame=o.bleed=o.hitT=0;o.wound=null;o.reload=1.1+Math.random()*.8;o.fire=0;o.home=false;o.walk=0;o.a=Math.atan2(s.x-o.x,o.z-s.z)
  }
  return false
 }
 const dx=s.x-o.x,dz=s.z-o.z,d=Math.hypot(dx,dz)||1,turn=a=>{o.a+=delta(a,o.a)*(1-Math.exp(-dt*9))}
 // scappi o ti hanno perso: si risale in macchina
 if(!block)o.home=!s.stars||c.leave||!s.parked&&you>7&&d>14||d>48||!s.spotted&&d>20||o.home&&you>3&&!s.parked
 if(o.home){
  const q=door(),x=q.x-o.x,z=q.z-o.z,l=Math.hypot(x,z)
  o.walk=mix(o.walk,l>.35?4.7*(1-.6*(o.lame||0)):0,1-Math.exp(-dt*6));if(l<.4){o.active=false;return false}
  turn(Math.atan2(x,-z));o.x+=x/l*Math.min(l,o.walk*dt);o.z+=z/l*Math.min(l,o.walk*dt);s.keepOut(o);o.fire=Math.max(0,o.fire-dt)
  return false
 }
 turn(Math.atan2(dx,-dz))
 // avanza al coperto fino a distanza di tiro; con una stella ti raggiunge per arrestarti
 const presa=!(s.armed>0)&&s.stars<5&&(s.parked?true:you<3),near=presa?s.parked?.15:1.1:13+o.id%4*1.6,want=block&&!s.parked&&!presa?0:d>near+1?(presa?d>5?5.7:4.4:d>24?4.4:2.6)*(1-.6*(o.lame||0))*(o.hitT>.3?.15:1):0
 // gli scappi davanti: prova a placcarti
 if(presa&&s.parked&&!s.jail){o.placca=Math.min(.6,(o.placca??0)+(d<1.7&&s.walk>2.2?dt:-dt*.2));if(o.placca>.5&&!(s.tumble>0)&&s.inside<0){o.placca=-3.5;if(Math.random()<.55){s.tumble=1.5;s.roll={x:dx/d*2.6,z:dz/d*2.6};s.arrest+=1.4;s.fx('crash');s.tell('PLACCATO! RIALZATI E SCAPPA',1.6)}}}
 o.walk=mix(o.walk,want,1-Math.exp(-dt*5));if(o.walk<.08)o.walk=0
 o.x+=dx/d*o.walk*dt;o.z+=dz/d*o.walk*dt
 // ti afferra a un braccio di distanza, senza entrarti addosso
 if(s.parked&&!s.presa){const q=Math.hypot(s.x-o.x,s.z-o.z)||.01,m=.62;if(q<m){const k=(m-q)/q;o.x-=(s.x-o.x)*k;o.z-=(s.z-o.z)*k;o.walk=Math.min(o.walk,s.walk||0)}for(const b of s.officers)if(b!==o&&b.active&&!(b.down>0)){const u=o.x-b.x,v=o.z-b.z,l=Math.hypot(u,v)||.01;if(l<.7){o.x+=u/l*(.7-l)*.5;o.z+=v/l*(.7-l)*.5}}}
 s.keepOut(o)
 return true
}
/** Finita la caccia le volanti si allontanano nel traffico invece di sparire */
export function dismiss(s,c,i,dt,others,allowed){
 if(!c.leave){c.leave=true;const k=(i%4)*Math.PI/2;c.lx=clamp(Math.round((c.x+Math.sin(k)*420)/D)*D,XL,0);c.lz=clamp(Math.round((c.z-Math.cos(k)*420)/D)*D,N,S);if(dist(c,c.lx,c.lz)<200){c.lx=c.x<XL/2?0:XL;c.lz=clamp(Math.round(c.z/D)*D,N,S)}if(inCountry(c.x)){c.lx=XL;c.lz=0}c.routeT=0}
 if(!crewOut(s,i)&&!c.empty)drive(s,c,i,dt,{x:c.lx,z:c.lz,sure:false},others,allowed);else drive(s,c,i,dt,{x:c.x,z:c.z,sure:false},others,allowed)
 const d=dist(s,c.x,c.z);if(d>200||d>60&&!s.sees(c.x,c.z)||dist(c,c.lx,c.lz)<20&&d>40&&!s.sees(c.x,c.z)){c.active=c.leave=c.empty=false;for(const o of s.officers)if(o.car===i){o.active=o.lost=false}}
}
