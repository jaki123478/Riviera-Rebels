import {clamp,mix,mod,delta} from './race.js'
import {walking,insideShop} from './town.js'
export const D=124,XL=-7*D,N=-6*D,S=5*D
export const stops=[[6,-D],[-D,-3*D],[-3*D,-3*D],[-4*D,-5*D],[-6*D,-5*D],[-6*D,-D],[-3*D,0],[-D,2*D],[-3*D,4*D],[-6*D,3*D],[-6*D,5*D],[3,4*D]]
export function allowed(x,z){
 return x>=XL-11&&x<=11&&z>=N-11&&z<=S+11&&
  (Math.abs(x-Math.round(x/D)*D)<=11||Math.abs(z-Math.round(z/D)*D)<=11)
}
export function trafficPos(t){
 const {axis,lane,off,sign,s}=t
 return axis?{x:s,z:lane+sign*off,a:sign*Math.PI/2}:{x:lane+sign*off,z:s,a:sign>0?0:Math.PI}
}
export class Drive{
 constructor(sound){
  this.fx=sound;this.x=5;this.z=48;this.a=0;this.v=0;this.vx=0;this.turn=0
  this.nitro=1;this.boost=false;this.drift=false;this.shock=0;this.lock=0
  this.time=0;this.ttl=0;this.notice='';this.collected=new Set();this.meters=0
  this.stars=0;this.cool=0;this.spotted=false;this.arrest=0;this.inside=-1;this.sirenDist=999;this.crimeWait=0;this.punch=0
  this.traffic=[]
  for(let axis=0;axis<2;axis++)for(let i=axis?-6:-7;i<=(axis?5:0);i++){
   for(const sign of [-1,1])for(let n=0;n<3;n++){
    const lane=i*D,off=n%2?7.8:3.1,v=12+mod(i*13+n*7+sign,9)
    const s=!axis&&i===0?[-29,-168,-494][n]+(sign<0?14:0):(axis?XL:N)+mod((i*97+sign*193+n*(axis?278:413)),axis?-XL:S-N)
    const t={axis,lane,off,sign,s,v,throttle:1,style:(Math.abs(i)+n)%4}
    this.traffic.push(Object.assign(t,trafficPos(t)))
   }
  }
  // 16 distinct civilian pedestrians patrolling nearby sidewalks & promenade
  this.peds=Array.from({length:16},(_,i)=>({
   id:i,x:5+(i%2?7.5:-17.5),z:48-70+i*11,a:i%2?0:Math.PI,dir:i%2?1:-1,axis:i%4===3?1:0,
   speed:1.35+(i%5)*.16,scared:0,wave:0,placed:false
  }))
  // Pool of up to 6 active 3D police units & 2 helicopters for 1..7 star pursuits
  this.cops=Array.from({length:6},(_,i)=>({
   id:i,active:false,fast:i>=2,x:0,z:0,a:0,v:0,turn:0,block:false
  }))
  this.helis=Array.from({length:2},(_,i)=>({
   id:i,active:false,x:5,y:16+i*3.5,z:48,a:0,tx:5,tz:48
  }))
  // Due agenti per pattuglia: scendono quando l'auto si ferma vicino a te, si coprono e sparano
  this.officers=Array.from({length:12},(_,i)=>({id:i,car:i>>1,active:false,down:0,hp:3,x:0,z:0,a:0,walk:0,reload:1+i*.13,fire:0}))
  this.hp=100;this.hurt=0;this.shots=[];this.gunCool=0
 }
 // Colpo sparato da (x,z) verso (tx,tz): registrato per i traccianti
 shot(x,z,tx,tz,y=1.35,cop=true){this.shots.push({x,z,tx,tz,y,cop,life:.09})}
 damage(n){
  if(this.hp<=0)return
  this.hp=Math.max(0,this.hp-n);this.hurt=.35;this.fx('crash')
 }
 updateOfficers(dt){
  for(const o of this.officers){
   const c=this.cops[o.car]
   if(o.down>0){o.down-=dt;if(o.down<=0)o.active=false;continue}
   if(!this.stars||!c.active){o.active=false;continue}
   const dc=Math.hypot(c.x-this.x,c.z-this.z)
   if(!o.active){
    // Scende solo con l'auto quasi ferma ed entro 30 m dal sospettato
    if(Math.abs(c.v)<3.5&&dc<30){
     const side=o.id%2?1:-1
     o.x=c.x+Math.cos(c.a)*side*1.6;o.z=c.z+Math.sin(c.a)*side*1.6
     o.active=true;o.hp=3;o.reload=.9+Math.random()*.8;o.fire=0
    }
    continue
   }
   if(dc>60&&Math.abs(c.v)>6){o.active=false;continue}
   const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1
   o.a=Math.atan2(dx,-dz)
   // Avanza fino a distanza di tiro, poi resta fermo dietro l'auto e spara
   const want=d>14?2.9:0
   const nx=o.x+dx/d*want*dt,nz=o.z+dz/d*want*dt
   if(want&&(Math.abs(nx-Math.round(nx/D)*D)<=14.4||Math.abs(nz-Math.round(nz/D)*D)<=14.4)){o.x=nx;o.z=nz}
   o.walk=want
   o.fire=Math.max(0,o.fire-dt)
   o.reload-=dt
   if(o.reload<=0&&d<42&&this.hp>0){
    o.reload=.75+Math.random()*.9;o.fire=.07
    // Precisione realistica: cala con distanza e velocità del bersaglio
    const speed=this.parked?this.walk||0:Math.abs(this.v)
    const hit=Math.random()<clamp(.62-d*.011-speed*.012,.05,.6)
    const miss=hit?0:1.5+Math.random()*2.5
    this.shot(o.x,o.z,this.x+(Math.random()-.5)*miss,this.z+(Math.random()-.5)*miss)
    if(hit)this.damage((this.parked?9:5)+Math.random()*6)
   }
  }
  for(const s of this.shots)s.life-=dt
  this.shots=this.shots.filter(s=>s.life>0)
 }
 // Il giocatore spara nella direzione in cui guarda: colpisce il primo agente nel cono di mira
 fire(){
  if(!this.parked||this.gunCool>0||this.hp<=0)return false
  this.gunCool=.28
  const a=this.look??this.a,fx=Math.sin(a),fz=-Math.cos(a)
  let best=null,bd=48
  for(const o of this.officers){
   if(!o.active||o.down>0)continue
   const dx=o.x-this.x,dz=o.z-this.z,along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx)
   if(along>0&&along<bd&&side<1+along*.06){bd=along;best=o}
  }
  const tx=best?best.x:this.x+fx*45,tz=best?best.z:this.z+fz*45
  this.shot(this.x,this.z,tx,tz,1.45,false)
  for(const p of this.peds){
   const dx=p.x-this.x,dz=p.z-this.z,along=dx*fx+dz*fz
   if(along>0&&along<30&&Math.abs(dx*fz-dz*fx)<4)p.scared=5
  }
  if(best&&--best.hp<=0){best.down=6;this.escalate(1,'AGENTE A TERRA',true)}
  else this.escalate(this.stars?0:2,'SPARI IN CITTÀ',!this.stars)
  return true
 }
 tell(m,d=1.6){this.notice=m;this.ttl=d}
 escalate(add=1,reason='RICERCATO',force=false){
  if(!force&&this.crimeWait>0)return
  this.crimeWait=3.5
  const prev=this.stars
  this.stars=clamp(this.stars+add,0,7)
  this.cool=14+this.stars*3.2
  this.spotted=true
  if(this.stars>prev)this.tell((this.stars===7?'ALLERTA MASSIMA 7★ · ':reason+' · ')+'★'.repeat(this.stars),2.3)
 }
 clearWanted(msg='SEMINATI!'){
  this.stars=0;this.cool=0;this.spotted=false;this.arrest=0
  for(const c of this.cops)c.active=false
  for(const h of this.helis)h.active=false
  if(msg)this.tell(msg,2.4)
 }
 reset(){
  this.a=this.v=this.vx=0;this.x=5;this.z=48;this.shock=0;this.boost=false;this.drift=false
  this.tell('LUNGOMARE')
 }
 next(){
  let best=Infinity,dest
  stops.forEach(([x,z],i)=>{
   const dist=Math.hypot(this.x-x,this.z-z)
   if(!this.collected.has(i)&&dist<best){best=dist;dest={x,z,dist}}
  })
  return dest
 }
 updatePeds(dt,horn){
  const nearX=clamp(Math.round(this.x/D)*D,XL,0),nearZ=clamp(Math.round(this.z/D)*D,N,S)
  for(const p of this.peds){
   const i=p.id
   if(!p.placed||Math.hypot(p.x-this.x,p.z-this.z)>108){
    if(p.axis){
     p.z=nearZ+(i%2?12.8:-12.8)
     p.x=clamp(this.x+(i-8)*11,XL-8,8)
    }else{
     p.x=nearX+(nearX===0&&i%2?12.4:(i%2?12.8:-12.8))
     p.z=clamp(this.z+(i-8)*11,N-8,S+8)
    }
    p.placed=true;p.scared=0
   }
   const dist=Math.hypot(p.x-this.x,p.z-this.z)
   p.scared=Math.max(0,p.scared-dt)
   p.wave=Math.max(0,p.wave-dt)
   if(!this.parked&&dist<7.5&&(Math.abs(this.v)>12||horn)){
    p.scared=2.8
    const awayX=p.x-this.x,awayZ=p.z-this.z,len=Math.hypot(awayX,awayZ)||1
    const nx=p.x+(awayX/len)*dt*5.8,nz=p.z+(awayZ/len)*dt*5.8
    if(Math.abs(nx-Math.round(nx/D)*D)<=14.2||Math.abs(nz-Math.round(nz/D)*D)<=14.2){p.x=nx;p.z=nz}
    p.a=Math.atan2(awayX,-awayZ)
    // Only trigger police if player actually hits pedestrian directly at speed
    if(dist<1.85&&Math.abs(this.v)>11&&!this.hitPed){
     this.hitPed=2.5;this.fx('crash');this.escalate(1,'INVESTIMENTO PEDONE')
    }
    continue
   }
   if(this.parked&&dist<3.6){
    p.a=Math.atan2(this.x-p.x,p.z-this.z)
    if(horn)p.wave=2.2
    p.curSpeed=0
    continue
   }
   // Camminata con una logica: ogni passante ha una meta sul marciapiede (negozio, incrocio, fermata),
   // ci va con passo suo, si ferma un po' (vetrine, telefono, attesa alle strisce) e poi sceglie la meta successiva
   const lo=p.axis?XL-8:N-8,hi=p.axis?8:S+8,pos=p.axis?p.x:p.z
   if(p.goal==null){p.goal=clamp(pos+(Math.random()<.5?-1:1)*(20+Math.random()*60),lo,hi);p.pause=0;p.pace=p.speed*(.8+Math.random()*.4)}
   if(p.scared>0){p.goal=clamp(pos+p.dir*30,lo,hi);p.pause=0}
   let spd=0
   if(p.pause>0){p.pause-=dt}
   else{
    const left=p.goal-pos
    if(Math.abs(left)<.4){
     // arrivato: pausa naturale; agli incroci aspetta come al semaforo pedonale
     const atCross=Math.abs(pos-Math.round(pos/D)*D)<16
     p.pause=atCross?3+Math.random()*4:1.5+Math.random()*5
     p.goal=clamp(pos+(Math.random()<.7?Math.sign(left||p.dir):-Math.sign(left||p.dir))*(25+Math.random()*70),lo,hi)
    }else{
     p.dir=Math.sign(left)
     // accelera e rallenta dolcemente vicino alla meta
     spd=(p.scared>0?4.8:p.pace)*Math.min(1,Math.abs(left)/1.5+.35)
     const step=p.dir*Math.min(Math.abs(left),spd*dt)
     if(p.axis)p.x+=step;else p.z+=step
    }
   }
   p.curSpeed=mix(p.curSpeed||0,spd,1-Math.exp(-dt*6))
   // girata morbida verso la direzione di marcia
   const want=p.axis?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?Math.PI:0)
   p.a+=delta(want,p.a)*Math.min(1,dt*5)
  }  this.hitPed=Math.max(0,(this.hitPed||0)-dt)
 }
 updatePolice(dt){
  if(!this.stars){
   this.sirenDist=999;this.spotted=false;this.arrest=0
   for(const c of this.cops)c.active=false
   for(const h of this.helis)h.active=false
   return
  }
  const wantedUnits=clamp(this.stars===1?1:this.stars===2?2:this.stars<=4?3:this.stars===5?4:this.stars===6?5:6,1,6)
  const wantedHelis=this.stars>=6?2:this.stars>=4?1:0
  const maxSpd=32+this.stars*5.2
  let minD=999,seen=false
  const sheltered=this.parked&&insideShop(this.x,this.z)>=0

  for(let i=0;i<this.cops.length;i++){
   const c=this.cops[i]
   if(i>=wantedUnits){c.active=false;continue}
   const dist=Math.hypot(c.x-this.x,c.z-this.z)
   if(!c.active||dist>230){
    // Spawn on a nearby road corridor ahead or behind player out of immediate camera clip
    const nearX=clamp(Math.round(this.x/D)*D,XL,0),nearZ=clamp(Math.round(this.z/D)*D,N,S)
    const ahead=this.stars>=5&&i===wantedUnits-1
    const off=(ahead?-1:1)*(72+i*18)*(i%2?1:-1)
    if(i%2===0){
     c.x=nearX+(i%4===0?3.5:-3.5);c.z=clamp(this.z+off,N,S)
    }else{
     c.z=nearZ+(i%4===1?3.5:-3.5);c.x=clamp(this.x+off,XL,0)
    }
    if(!allowed(c.x,c.z)){c.x=nearX;c.z=nearZ}
    c.a=Math.atan2(this.x-c.x,c.z-this.z)
    c.v=18;c.active=true;c.fast=i>=2||this.stars>=4
    c.block=ahead&&this.stars>=5
   }
   const d=Math.hypot(c.x-this.x,c.z-this.z)
   if(d<minD)minD=d
   const sameCorridor=Math.abs(c.x-this.x)<15||Math.abs(c.z-this.z)<15
   if(d<36||(sameCorridor&&d<76+this.stars*6))seen=true

   // Navigate city grid toward player (or hold roadblock angle until player is close)
   if(c.block&&d>32){
    c.v=mix(c.v,0,1-Math.exp(-dt*5));c.turn=0
   }else{
    c.block=false
    // Pick intermediate intersection waypoint if not in same street corridor
    let tx=this.x,tz=this.z
    if(!sameCorridor){
     const gx=clamp(Math.round(c.x/D)*D,XL,0),gz=clamp(Math.round(c.z/D)*D,N,S)
     if(Math.abs(c.x-gx)>9){tx=gx;tz=c.z}
     else if(Math.abs(c.z-gz)>9){tx=c.x;tz=gz}
     else if(Math.abs(this.x-gx)>Math.abs(this.z-gz)){tx=clamp(gx+Math.sign(this.x-gx)*D,XL,0);tz=gz}
     else{tx=gx;tz=clamp(gz+Math.sign(this.z-gz)*D,N,S)}
    }else if(!this.parked&&d>30){
     // Lead target slightly for interception
     tx+=Math.sin(this.a)*Math.min(16,d*.35)
     tz-=Math.cos(this.a)*Math.min(16,d*.35)
    }
    const wantA=Math.atan2(tx-c.x,c.z-tz)
    const diff=delta(wantA,c.a)
    c.turn=clamp(diff*1.9,-1,1)
    c.a+=diff*Math.min(1,dt*(c.fast?5.4:4.4))
    const slowTarget=this.parked?true:Math.abs(this.v)<7
    // Guida da poliziotto vero: insegue, ma tiene la distanza e non sperona. Se sei fermo o lento si ferma a 12-20 m e gli agenti scendono
    const cruise=clamp((c.fast?maxSpd*1.12:maxSpd)*(1-Math.abs(diff)*.38),12,78)
    // distanza di sicurezza: 14 m se sei fermo, 12 m + 0.4 s di velocità se fuggi; mai sorpassare né tagliarti la strada
    const pv=this.parked?0:Math.abs(this.v),safe=slowTarget?14:12+pv*.4,gap=d-safe
    const targetV=gap<=0?Math.max(0,pv+gap*2.5):d<60?Math.min(cruise,pv+gap*.7):cruise
    c.v=mix(c.v,targetV,1-Math.exp(-dt*3.6))
    const nx=c.x+Math.sin(c.a)*c.v*dt,nz=c.z-Math.cos(c.a)*c.v*dt
    if(allowed(nx,c.z))c.x=nx;else c.a+=dt*4*(c.id%2?1:-1)
    if(allowed(c.x,nz))c.z=nz;else c.a-=dt*4*(c.id%2?1:-1)
   }
   // Separate patrol cars from each other
   for(let j=0;j<i;j++){
    const o=this.cops[j]
    if(!o.active)continue
    const ox=c.x-o.x,oz=c.z-o.z,od=Math.hypot(ox,oz)
    if(od>0&&od<4.4){
     const push=(4.4-od)*.5
     if(allowed(c.x+ox/od*push,c.z+oz/od*push)){c.x+=ox/od*push;c.z+=oz/od*push}
    }
   }
   // Patrol collision with player vehicle
   if(!this.parked&&d<4.3){
    const awayX=this.x-c.x,awayZ=this.z-c.z,len=Math.hypot(awayX,awayZ)||1
    // è la volante a spostarsi, non sei tu a essere spinto ogni fotogramma
    if(allowed(c.x-awayX/len*.5,c.z-awayZ/len*.5)){c.x-=awayX/len*.5;c.z-=awayZ/len*.5}
    c.v=Math.min(c.v,0)
    if(this.shock<.15&&Math.hypot(this.v-c.v,2)>5){
     this.fx('crash');this.shock=.3;this.v*=.85;c.v=0
     if(this.stars&&this.stars<7&&Math.abs(this.v)>14)this.escalate(1,'SPERONAMENTO POLIZIA')
    }
   }
  }

  for(let i=0;i<this.helis.length;i++){
   const h=this.helis[i]
   h.active=i<wantedHelis
   if(!h.active)continue
   const orbit=this.time*(.46+i*.18)+i*Math.PI
   const tx=this.x+Math.sin(orbit)*(11+i*5),tz=this.z+Math.cos(orbit)*(16+i*4)
   h.x=mix(h.x,tx,1-Math.exp(-dt*2.4))
   h.z=mix(h.z,tz,1-Math.exp(-dt*2.4))
   h.y=15.5+i*3.2+Math.sin(this.time*1.8+i)*.4
   h.a=Math.atan2(this.x-h.x,h.z-this.z)
   h.tx=mix(h.tx,sheltered?h.x:this.x,1-Math.exp(-dt*6))
   h.tz=mix(h.tz,sheltered?h.z:this.z,1-Math.exp(-dt*6))
   if(!sheltered&&Math.hypot(h.x-this.x,h.z-this.z)<56)seen=true
  }

  this.sirenDist=minD
  this.spotted=seen
  if(seen){
   this.cool=Math.max(this.cool,10+this.stars*2.6)
  }else{
   this.cool-=dt*(sheltered?1.85:1)
   if(this.cool<=0){
    this.fx('lap');this.clearWanted('SEMINATI! · RICERCA CONCLUSA')
    return
   }
  }
  const trapped=minD<10.5&&(this.parked?this.walk<1.6:Math.abs(this.v)<2.8)
  this.arrest=trapped?this.arrest+dt:Math.max(0,this.arrest-dt*2)
 }
 step(dt,input){
  this.time+=dt;this.ttl-=dt;this.lock=Math.max(0,this.lock-dt);this.shock=Math.max(0,this.shock-dt)
  this.crimeWait=Math.max(0,(this.crimeWait||0)-dt);this.punch=Math.max(0,(this.punch||0)-dt)
  const {gas:pedal,brake,steer}=this.parked?{gas:false,brake:false,steer:0}:input
  // benzina: a secco il motore tossisce e spinge pochissimo, quanto basta per arrivare al benzinaio
  if(this.fuel==null)this.fuel=100
  const gas=this.fuel>0?pedal:pedal*.2
  this.turn=mix(this.turn,steer,1-Math.exp(-dt*10))
  this.drift=input.drift&&Math.abs(this.turn)>.22&&this.v>9
  const boost=input.boost&&this.nitro>0&&this.lock===0&&this.v>4&&!brake
  if(boost&&!this.boost)this.fx('boost')
  this.boost=boost
  this.nitro=clamp(this.nitro+dt*(boost?-.25:((this.v>7?.036:0)+(this.drift?.23:0))),0,1)
  if(this.nitro===0)this.lock=1.1
  const drive=brake?brake*(this.v>0?-32:-7):boost?24:gas?gas*(this.v<0?26:14):0
  const drag=drive?Math.abs(this.turn)*4.5+this.v**2*.0033:5
  this.v=clamp(this.v+drive*dt*(drive>0?this.spec?.accel||1:1),-10,boost?86:this.spec?.max||66)
  const was=this.fuel;this.fuel=Math.max(0,this.fuel-(pedal?Math.abs(this.v)*.0075*dt*(boost?2:1):0))
  if(was>15&&this.fuel<=15)this.tell('RISERVA · CERCA UN BENZINAIO',3)
  if(was>0&&this.fuel===0)this.tell('BENZINA FINITA · VAI PIANO FINO AL BENZINAIO',3.5)
  this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),(drag+(this.drift?7:0))*dt)
  this.a+=this.turn*clamp(this.v*.16,-1.2,Math.max(.79,2.1-Math.abs(this.v)*.027))*(this.drift?1.5:1)*dt*(this.spec?.turn||1)
  this.vx=mix(this.vx,this.drift?-this.turn*this.v*.39:0,1-Math.exp(-dt*5))
  const dx=Math.sin(this.a)*this.v+Math.cos(this.a)*this.vx,dz=-Math.cos(this.a)*this.v+Math.sin(this.a)*this.vx
  // Urto realistico: conta solo la componente di velocità contro l'ostacolo.
  // Frontale = rimbalzo e quasi stop; di striscio = l'auto scivola lungo il muro e ruota.
  const impact=(normalSpeed,sideSign,front)=>{
   const hit=Math.abs(normalSpeed),sp=Math.hypot(dx,dz)||1,nf=hit/sp
   if(hit<1.2){this.v*=.97;return}
   if(nf>.72)this.v=-this.v*.18*(front?1:.5)
   else this.v*=1-nf*.85
   this.vx*=.3
   this.spin=(this.spin||0)+sideSign*nf*clamp(hit/9,0,3.2)
   if(!this.shock||hit>8){this.shock=clamp(hit/36,.12,.62);this.crashCut=hit;if(hit>3)this.fx('crash')}
  }
  const bump=(v)=>{if(!this.shock&&Math.abs(this.v)>4){this.fx('crash');this.shock=.46;this.v*=v;this.vx=0}}
  this.a+=(this.spin||0)*dt;this.spin=(this.spin||0)*Math.exp(-dt*3.2)
  if(allowed(this.x+dx*dt,this.z))this.x+=dx*dt
  else impact(dx,Math.sign(dx*dz||1)*(this.v>=0?1:-1),Math.abs(dx)>Math.abs(dz))
  if(allowed(this.x,this.z+dz*dt))this.z+=dz*dt
  else impact(dz,-Math.sign(dx*dz||1)*(this.v>=0?1:-1),Math.abs(dz)>Math.abs(dx))
  this.meters+=Math.abs(this.v)*dt
  const cycle=Math.floor(this.time/9)%2
  const carRef=this.parked||this
  for(const t of this.traffic){
   const dir=t.axis?t.sign:-t.sign,lo=t.axis?XL:N,hi=t.axis?0:S
   const toStop=mod(-dir*t.s,D)
   const red=cycle!==t.axis&&toStop>=15&&toStop<32
   // Smart traffic lookahead: stop smoothly behind player car or pedestrian on road so AI never blindly rams player!
   const ahead=(t.axis?(carRef.x-t.x):(carRef.z-t.z))*dir
   const lat=Math.abs(t.axis?(carRef.z-t.z):(carRef.x-t.x))
   const blockedByPlayer=lat<2.8&&ahead>0&&ahead<19
   const next=blockedByPlayer?clamp((ahead-6.5)/11,0,1):red?clamp((toStop-15)/16,0,1):1
   t.throttle=mix(t.throttle,next,1-Math.exp(-dt*(blockedByPlayer?11:5)))
   const prev=t.s
   if(t.stun>0){t.stun-=dt;t.throttle=0}
   if(t.knock){t.s+=t.knock*dt;t.knock*=Math.exp(-dt*2.5);if(Math.abs(t.knock)<.2)t.knock=0}
   t.s+=t.v*dir*dt*t.throttle
   if(t.s>hi+9||t.s<lo-9)t.s=dir>0?lo-9:hi+9
   Object.assign(t,trafficPos(t))
   if(t.yaw){t.a+=t.yaw;if(!t.stun)t.yaw*=Math.exp(-dt*.8)}
   const xx=this.x-t.x,zz=this.z-t.z
   if(!this.parked&&Math.abs(xx)+Math.abs(zz)<7&&Math.abs(xx*Math.cos(t.a)+zz*Math.sin(t.a))<2.05&&Math.abs(xx*Math.sin(t.a)-zz*Math.cos(t.a))<4.15){
    if(dir*(t.axis?xx:zz)>0&&Math.abs(this.v)<t.v+4){
     // AI car came from behind player: AI stops without blaming player!
     t.s=prev;t.throttle=0;Object.assign(t,trafficPos(t))
    }else{
     // Urto tra auto di massa simile: si scambiano quantità di moto, l'NPC viene spinto e gira
     const fwdX=Math.sin(this.a),fwdZ=-Math.cos(this.a)
     const laneX=t.axis?dir:0,laneZ=t.axis?0:dir
     const rel=Math.hypot(dx-laneX*t.v,dz-laneZ*t.v)
     const lateral=(xx*fwdZ-zz*fwdX)
     t.knock=(dx*laneX+dz*laneZ)*.55;t.throttle=0;t.stun=1.6+rel*.06
     t.yaw=(t.yaw||0)+clamp(-lateral*rel*.025,-1.4,1.4)
     this.v*=rel>18?.35:.6;this.vx=0
     this.spin=(this.spin||0)+clamp(lateral*rel*.02,-2.4,2.4)
     if(!this.shock){this.shock=clamp(rel/34,.15,.62);this.fx('crash')}
     if(allowed(this.x-dx*dt*1.5,this.z-dz*dt*1.5)){this.x-=dx*dt*1.5;this.z-=dz*dt*1.5}
    }
   }
  }
  if(this.parked)walking(this,dt,input)
  else this.inside=-1
  this.updatePeds(dt,input.horn)
  this.updatePolice(dt)
  this.updateOfficers(dt)
  this.gunCool=Math.max(0,this.gunCool-dt);this.hurt=Math.max(0,this.hurt-dt)
  if(!this.stars&&this.hp<100)this.hp=Math.min(100,this.hp+dt*4)
  stops.forEach(([x,z],i)=>{
   if(!this.collected.has(i)&&Math.hypot(x-this.x,z-this.z)<6){
    this.collected.add(i);this.nitro=1
    const all=this.collected.size===stops.length
    this.fx(all?'finish':'lap');this.tell(all?'CITTÀ COMPLETATA!':'GETTONE  '+this.collected.size+' / '+stops.length,all?5:1.55)
   }
  })
 }
}
