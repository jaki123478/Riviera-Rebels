import {STREET} from './people.js'
import {clamp,mix,mod,delta} from './race.js'
import {walking,insideShop} from './town.js'
import {near as solids,ray,felled} from './solid.js'
import {threat,heist} from './crime.js'
import {ARMS,freshArms} from './arms.js'
import {FLEET,PLAYER,COP,contact,collide,slide,pushOut,comeBack} from './crash.js'
import {roads,along,roadAt,open,shore,hill,inCountry,VILLAGE} from './hills.js'
import {route} from './gps.js'
import {startFleet,sail} from './rides.js'
import {tick as roadblock} from './blocks.js'
export const D=124,XL=-7*D,N=-6*D,S=5*D
export const stops=[[6,-D],[-D,-3*D],[-3*D,-3*D],[-4*D,-5*D],[-6*D,-5*D],[-6*D,-D],[-3*D,0],[-D,2*D],[-3*D,4*D],[-6*D,3*D],[-6*D,5*D],[3,4*D],[-1290,-20],[-1600,-260],[-1230,150],[-1560,82],[-1200,-610],[-1935,160]]
export function allowed(x,z){
 if(x<XL-11)return open(x,z,1)
 return x>=XL-11&&x<=11&&z>=N-11&&z<=S+11&&
  (Math.abs(x-Math.round(x/D)*D)<=11||Math.abs(z-Math.round(z/D)*D)<=11)
}
export function trafficPos(t){
 const {axis,lane,off,sign,s}=t
 if(t.path){const p=along(t.path,s),a=p.a+(sign>0?0:Math.PI);return {x:p.x+Math.cos(a)*off,z:p.z+Math.sin(a)*off,a}}
 return axis?{x:s,z:lane+sign*off,a:sign*Math.PI/2}:{x:lane+sign*off,z:s,a:sign>0?0:Math.PI}
}
/** posizione lungo la corsia di un'auto del traffico che si trova in (x,z) */
const where=(t,x=t.x,z=t.z)=>{if(!t.path)return t.axis?x:z;const r=roadAt(x,z);return r&&roads[r.road]===t.path?r.s:t.s}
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
    // ogni auto ha il suo modello, con misure e massa vere
    t.id=this.traffic.length;t.kind=(t.id*5+Math.floor(t.id/14))%FLEET.length
    const [,w,l,m]=FLEET[t.kind];t.hw=w/2;t.hl=l/2;t.m=m
    this.traffic.push(Object.assign(t,trafficPos(t)))
   }
  }
  // auto che girano sulla provinciale e sulla via del lago, fuori città
  for(let n=0;n<34;n++){
   const path=roads[0],sign=n%2?1:-1,t={path,sign,s:path.len*n/34,off:2.85,v:15+n*7%6,throttle:1,style:n%4,id:this.traffic.length}
   t.kind=(t.id*5+3)%FLEET.length;const [,w,l,m]=FLEET[t.kind];t.hw=w/2;t.hl=l/2;t.m=m;this.traffic.push(Object.assign(t,trafficPos(t)))
  }
  // 16 distinct civilian pedestrians patrolling nearby sidewalks & promenade
  this.peds=Array.from({length:16},(_,i)=>({
   id:i,look:(i*7)%STREET.length,x:5+(i%2?7.5:-17.5),z:48-70+i*11,a:i%2?0:Math.PI,dir:i%2?1:-1,axis:i%4===3?1:0,
   speed:1.35+(i%5)*.16,scared:0,wave:0,placed:false
  }))
  // Pool of up to 6 active 3D police units & 2 helicopters for 1..7 star pursuits
  this.roadblock=null
  this.cops=Array.from({length:8},(_,i)=>({
   id:i,active:false,fast:i>=2,x:0,z:0,a:0,v:0,turn:0,block:false
  }))
  this.helis=Array.from({length:2},(_,i)=>({
   id:i,active:false,x:5,y:16+i*3.5,z:48,a:0,tx:5,tz:48
  }))
  // Due agenti per pattuglia: scendono quando l'auto si ferma vicino a te, si coprono e sparano
  this.officers=Array.from({length:16},(_,i)=>({id:i,car:i>>1,active:false,down:0,hp:3,x:0,z:0,a:0,walk:0,reload:1+i*.13,fire:0}))
  this.hp=100;this.hurt=0;this.shots=[];this.gunCool=0
  // arma: armed = secondi prima di rimetterla via, recoil = rinculo, flash = vampa; report = telefonata di un testimone
  this.armed=0;this.recoil=0;this.flash=0;this.report=null;this.crime=''
  // armi possedute (condivise col salvataggio), salute dell'auto, incendio, esplosioni e personaggi della storia
  this.arms=freshArms();this.reloading=0;this.carHp=100;this.burn=0;this.booms=[];this.hotCar=null;this.actors=[];this.lines=[];this.task=''
  // moto parcheggiate e barche al pontile; tumble = secondi a terra dopo una caduta in moto
  this.fleet=startFleet();this.tumble=0
  // ammaccature da disegnare (render.js le consuma) e usura delle gomme: 0 = a terra
  this.dents=[];this.tyres=100
 }
 /** sigla dell'auto che stai usando: la polizia cerca quella */
 get plate(){return this.ride?'r'+this.ride.look:'mia'}
 /** misure e massa dell'auto che stai guidando (la tua o una rubata) */
 get body(){return this.ride?.size||this.spec?.size||PLAYER}
 /** che cosa guidi: 'car', 'moto' o 'boat' */
 get vtype(){return this.ride?this.ride.type||'car':this.spec?.type||'car'}
 /** misure del veicolo lasciato in giro */
 get spareBody(){return this.spare?.ride?.size||this.ownSpec?.size||PLAYER}
 /** caduta dalla moto: la moto resta coricata e tu rotoli in avanti */
 throwOff(hit,vx,vz){
  const k=Math.min(1,14/(Math.hypot(vx,vz)||1))
  this.parked={x:this.x,z:this.z,a:this.a,v:0,turn:0,vx:0,boost:false,drift:false,down:1}
  this.look=this.a;this.tilt=0;this.tumble=2.3;this.roll={x:vx*k,z:vz*k};this.v=this.vx=this.turn=0;this.jump=this.up=this.walk=0;this.doorAnim=null;this.boost=this.drift=false
  this.damage(Math.min(55,hit*1.7));this.tell('SEI CADUTO DALLA MOTO',1.8)
 }
 // Colpo sparato da (x,z) verso (tx,tz): registrato per i traccianti
 shot(x,z,tx,tz,y=1.35,cop=true){this.shots.push({x,z,tx,tz,y,cop,life:.09})}
 damage(n){
  if(this.hp<=0)return
  n*=this.tough||1;this.hp=Math.max(0,this.hp-n);this.hurt=.35;this.fx('crash')
 }
 updateOfficers(dt){
  for(const o of this.officers){
   const c=this.cops[o.car]
   if(o.down>0){o.down-=dt;if(o.down<=0)o.active=false;continue}
   if(!this.stars||!c.active){o.active=false;continue}
   const dc=Math.hypot(c.x-this.x,c.z-this.z)
   if(!o.active){
    // Scende solo con l'auto quasi ferma ed entro 30 m dal sospettato
    if(Math.abs(c.v)<3.5&&dc<(o.car>5?95:30)){
     const side=o.id%2?1:-1
     o.x=c.x+Math.cos(c.a)*side*1.6;o.z=c.z+Math.sin(c.a)*side*1.6
     if(o.car>5){const b=o.id%2?1:-1;o.x=c.x+Math.sin(c.a)*b*1.1+Math.sin(this.roadblock?.spikes.a||0)*1.7;o.z=c.z-Math.cos(c.a)*b*1.1-Math.cos(this.roadblock?.spikes.a||0)*1.7}
     o.active=true;o.hp=3;o.reload=.9+Math.random()*.8;o.fire=0
    }
    continue
   }
   if(dc>60&&Math.abs(c.v)>6){o.active=false;continue}
   const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1
   o.a=Math.atan2(dx,-dz)
   // Avanza fino a distanza di tiro, poi resta fermo dietro l'auto e spara
   const want=o.car>5&&!this.parked?0:d>14?2.9:0
   const nx=o.x+dx/d*want*dt,nz=o.z+dz/d*want*dt
   if(want){o.x=nx;o.z=nz}
   this.keepOut(o)
   o.walk=want
   o.fire=Math.max(0,o.fire-dt)
   o.reload-=dt
   if(o.reload<=0&&this.stars>1&&d<42&&this.hp>0&&ray(o.x,o.z,dx/d,dz/d,d,false)>d-.8){
    o.reload=.75+Math.random()*.9;o.fire=.07;this.fx('copshot')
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
 /** Estrae l'arma: i colpi partono solo quando è davvero in pugno */
 draw(){this.armed=8;this.gunCool=.55;this.reloading=0;this.fx('draw')}
 /** Cambia arma: k = nome, oppure +1/-1 per scorrere quelle che possiedi */
 swap(k){
  const a=this.arms;if(!this.parked||this.phone)return
  if(typeof k==='number')k=a.own[mod(a.own.indexOf(a.gun)+k,a.own.length)]
  if(!a.own.includes(k)||k===a.gun&&this.armed>0)return
  a.gun=k;this.draw();this.tell(ARMS[k].name.toUpperCase(),1.2)
 }
 reload(){
  const a=this.arms,w=ARMS[a.gun]
  if(!this.parked||this.reloading>0||a.mag[a.gun]>=w.mag)return
  if(!(a.ammo[a.gun]>0))return this.tell('MUNIZIONI FINITE · ARMERIA FARO',2)
  this.reloading=w.reload;this.armed=8;this.fx('draw')
 }
 /** Il giocatore spara dove mira: il primo clic impugna l'arma, i successivi fanno fuoco */
 fire(){
  if(!this.parked||this.gunCool>0||this.reloading>0||this.hp<=0||this.doorAnim?.lock||this.phone)return false
  const g=this.arms.gun,w=ARMS[g]
  if(this.armed<=0){this.draw();this.tell('ARMA IN PUGNO · SPARA DI NUOVO PER FARE FUOCO',1.6);return false}
  if(!(this.arms.mag[g]>0)){this.reload();return false}
  this.arms.mag[g]--;if(!this.arms.mag[g])this.reloadSoon=.35
  this.gunCool=w.cool;this.armed=8;this.recoil=w.kick;this.flash=.05;this.fx(w.fx)
  const base=this.aimA??this.look??this.a,hits=new Map()
  for(let n=0;n<w.pellets;n++){
   const a=base+(Math.random()+Math.random()-1)*w.spread,fx=Math.sin(a),fz=-Math.cos(a)
   let best=null,bd=ray(this.x,this.z,fx,fz,w.range,false)
   for(const list of [this.officers,this.peds,this.actors,...this.share?.targets||[]])for(const o of list){
    if(o.down>0||o.safe||list===this.officers&&!o.active)continue
    const dx=o.x-this.x,dz=o.z-this.z,along=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx)
    if(along>.4&&along<bd&&side<.42+along*.014){best=o;bd=along}
   }
   this.shot(this.x+fx*.7,this.z+fz*.7,this.x+fx*bd,this.z+fz*bd,1.45,false)
   if(best)hits.set(best,(hits.get(best)||0)+w.dmg)
  }
  const fight=this.actors.some(o=>o.foe&&!(o.down>0)),fx=Math.sin(base),fz=-Math.cos(base)
  for(const p of this.peds)if(!p.down&&Math.hypot(p.x-this.x,p.z-this.z)<32)p.scared=6
  let crime=null
  for(const [o,dmg] of hits){
   if(o.ghost){this.share.hit(o,dmg,fx,fz);crime??=o.ghost==='u'?[1,'SPARI IN CITTÀ']:[2,o.ghost==='o'?'SPARI ALLA POLIZIA':'PASSANTE COLPITO']}
   else if(this.peds.includes(o)){Object.assign(o,{down:14,kx:fx*1.6,kz:fz*1.6,up:.6,y:.02});crime=[2,'PASSANTE COLPITO']}
   else if((o.hp-=dmg)<=0){o.down=this.officers.includes(o)?6:25;if(this.officers.includes(o))this.escalate(1,'AGENTE A TERRA',true);else if(!o.foe)crime??=[2,'OMICIDIO']}
   else crime??=[1,'SPARI IN CITTÀ']
  }
  // difendersi da chi ti spara non è un reato
  if(crime&&!(fight&&crime[0]===1))this.accuse(...crime);else if(!fight)this.accuse(1,'SPARI IN CITTÀ')
  return true
 }
 /** Uomini della storia: chi è nemico avanza al riparo e spara, gli altri ti guardano */
 updateActors(dt){
  for(const o of this.actors){
   if(o.down>0){o.down-=dt;if(o.down<=0)o.gone=true;continue}
   const dx=this.x-o.x,dz=this.z-o.z,d=Math.hypot(dx,dz)||1
   o.walk=0;if(d<60&&!o.sit)o.a=Math.atan2(dx,-dz)
   // chi ha la borsa cammina, scappa se ti avvicini e si arrende se gli punti l'arma
   if(o.prey){
    if(d<24&&this.armed>0&&this.parked&&d<14)o.hands=true
    if(!o.hands){
     const run=d<20||o.seen;if(run)o.seen=true;o.tired=(o.tired||0)+(run?dt:0)
     const v=!run?1.1:o.tired>14?3:4.6;o.walk=v;const x=o.x,z=o.z
     o.dir??=dz>0?-1:1;if(run&&d<9&&!(o.turned>0)){o.dir=dz>0?-1:1;o.turned=1.5}o.turned=(o.turned||0)-dt
     o.z+=o.dir*v*dt;this.keepOut(o);if(Math.abs(o.z-z)<v*dt*.4){o.x+=(o.side??=1)*v*dt;this.keepOut(o);if(Math.abs(o.x-x)<v*dt*.3)o.side=-o.side}
     o.a=Math.atan2(o.x-x,-(o.z-z))
    }
    continue
   }
   if(!o.foe)continue
   if(!this.parked&&d<2.6&&Math.abs(this.v)>5){o.down=25;this.v*=.9;this.fx('crash');continue}
   if(d>60)continue
   const clear=ray(o.x,o.z,dx/d,dz/d,d,false)>d-.8
   if(d>16||!clear&&d>4){o.walk=2.9;const x=o.x,z=o.z;o.x+=dx/d*2.9*dt;o.z+=dz/d*2.9*dt;this.keepOut(o);if(Math.hypot(o.x-x,o.z-z)<1.2*dt)o.z+=(o.side??=o.hp%2?1:-1)*2.4*dt}
   o.fire=Math.max(0,o.fire-dt);o.reload-=dt
   if(o.reload<=0&&d<40&&clear&&this.hp>0){
    o.reload=1+Math.random()*1.1;o.fire=.07;this.fx('copshot')
    const speed=this.parked?this.walk||0:Math.abs(this.v),hit=Math.random()<clamp(.5-d*.01-speed*.012,.05,.5),miss=hit?0:1.5+Math.random()*2.5
    this.shot(o.x,o.z,this.x+(Math.random()-.5)*miss,this.z+(Math.random()-.5)*miss)
    if(hit)this.damage((this.parked?7:4)+Math.random()*4)
   }
  }
  if(this.actors.some(o=>o.gone))this.actors=this.actors.filter(o=>!o.gone)
 }
 /** Danni all'auto: un urto forte rovina il motore, sotto il 12% prende fuoco */
 wear(hit){if(hit>4&&this.carHp>0){this.carHp=Math.max(1,this.carHp-(hit-4)*1.15);if(this.carHp<12&&!this.burn){this.burn=7;this.tell('L\'AUTO BRUCIA · ESCI E ALLONTANATI!',3)}}}
 /** Esplosione: danni e spinta a tutto quello che sta vicino */
 boom(x,z){
  this.booms.push({x,z,t:0});this.fx('boom')
  const k=Math.hypot(this.x-x,this.z-z);if(k<9)this.damage(k<2?85:75*(1-k/9));this.shock=Math.max(this.shock,clamp(1-k/40,0,.6))
  for(const p of this.peds){const d=Math.hypot(p.x-x,p.z-z)||1;if(d<9&&!p.down)Object.assign(p,{down:9,kx:(p.x-x)/d*6,kz:(p.z-z)/d*6,up:4,y:.05});else if(d<45)p.scared=8}
  for(const o of [...this.officers.filter(o=>o.active),...this.actors])if(!o.safe&&!(o.down>0)&&Math.hypot(o.x-x,o.z-z)<8)o.down=o.foe?25:6
  for(const t of this.traffic){const d=Math.hypot(t.x-x,t.z-z)||1;if(d<8)t.free={vx:(t.x-x)/d*7,vz:(t.z-z)/d*7,w:1.5,rest:0}}
 }
 updateCar(dt){
  if(this.burn>0&&(this.burn-=dt)<=0){
   this.burn=0;this.carHp=0;const c=this.parked||this
   if(!this.parked){this.parked={x:this.x,z:this.z,a:this.a,v:0,turn:0,vx:0,boost:false,drift:false};this.look=this.a;this.tilt=0;this.v=this.vx=0;this.x+=Math.cos(this.a)*-2.3;this.z+=Math.sin(this.a)*-2.3;this.walk=0;this.jump=0;this.up=0;this.doorAnim=null}
   this.boom(c.x,c.z);this.tell('AUTO DISTRUTTA · MECCANICO DAL TELEFONO',3.5)
  }
  for(const b of this.booms)b.t+=dt
  if(this.booms[0]?.t>1.6)this.booms.shift()
 }
 /** Un passante riprende il reato col telefono e poi lo pubblica (this.viral lo legge il telefono) */
 witness(reason){
  if(this.time<(this.nextFilm||0))return
  let b=null,bd=26
  for(const p of this.peds){const d=Math.hypot(p.x-this.x,p.z-this.z);if(!p.down&&!(p.hands>0)&&p.id!==this.report?.by&&d>5&&d<bd){bd=d;b=p}}
  if(b){this.nextFilm=this.time+40;b.film=5;b.scared=0;b.shows=reason}
 }
 /** Un reato conta solo se qualcuno lo vede: un testimone impiega qualche secondo a chiamare la polizia */
 accuse(add,reason){
  if(add>1)this.witness(reason)
  if(this.stars){if(add>1)this.escalate(1,reason);else this.cool=14+this.stars*3.2;return}
  let by=-1,bd=45
  for(const p of this.peds){const d=Math.hypot(p.x-this.x,p.z-this.z);if(!p.down&&d<bd){bd=d;by=p.id}}
  if(by<0)return
  if(this.report)this.report.add=Math.max(this.report.add,add)
  else{this.report={t:4.5,add,reason,by};this.tell('UN TESTIMONE CHIAMA LA POLIZIA',2.4)}
 }
 /** segna un'ammaccatura: o = corpo urtato, c = contatto, s = verso della normale, k = violenza */
 bump(who,o,c,s,k){
  if(k<4.5||this.dents.length>12)return
  const sn=Math.sin(o.a),cs=Math.cos(o.a),dx=c.px-o.x,dz=c.pz-o.z
  this.dents.push({who,x:clamp(dx*cs+dz*sn,-o.hw,o.hw),z:clamp(-(dx*sn-dz*cs),-o.hl,o.hl),nx:s*(c.nx*cs+c.nz*sn),nz:-s*(c.nx*sn-c.nz*cs),k})
 }
 /** gomme: si consumano derapando, frenando forte e fuori strada; restituisce quanta tenuta manca (0..1) */
 wearTyres(dt,brake){
  const v=Math.abs(this.v),was=this.tyres;if(was>0){
   this.tyres=Math.max(0,was-(this.drift?1.5:brake&&v>14?.5:v>4?.012+(this.offroad&&this.x<XL-18?.07:0):0)*dt)
   if(was>30&&this.tyres<=30)this.tell('GOMME LISCE · CAMBIALE AL GARAGE O DAL BENZINAIO',3)
   if(!this.tyres)this.flat()
  }
  return this.tyres>40?0:this.tyres>0?(40-this.tyres)/40*.5:.75
 }
 /** gomma a terra: chiodi o battistrada finito */
 flat(){this.tyres=0;this.fx('crash');this.tell('GOMMA A TERRA · GARAGE O MECCANICO',3)}
 /** Tiene una persona fuori da muri, pali e vetrine */
 keepOut(p,rad=.3){for(const o of solids(p.x,p.z,rad,'foot'))pushOut(p,o,rad)}
 /** Urto di un'auto contro gli oggetti fissi: rimbalzo, attrito e rotazione. Restituisce la velocità d'impatto */
 ram(b){
  let hit=0
  for(let n=0;n<3;n++){
   let any=false
   const list=solids(b.x,b.z,Math.hypot(b.hl,b.hw),'car')
   if(this.spare)list.push({x:this.spare.x,z:this.spare.z,a:this.spare.a,...this.spareBody,m:1e9,vx:0,vz:0,w:0})
   for(const q of this.fleet)if(Math.abs(q.x-b.x)+Math.abs(q.z-b.z)<14)list.push({x:q.x,z:q.z,a:q.a,...q.ride.size,m:1e9,vx:0,vz:0,w:0})
   for(const o of list){
    const c=contact(b,o);if(!c)continue
    const push=b.vx*c.nx+b.vz*c.nz
    if(o.lamp&&b.m>700&&push>6.5){
     // il lampione cede alla base e cade nel verso dell'urto
     const l=Math.hypot(b.vx,b.vz)||1;felled.set(o.lamp,{x:o.x,z:o.z,dx:b.vx/l,dz:b.vz/l,t:0,k:push});b.vx*=.78;b.vz*=.78;b.w+=(Math.random()-.5)*.5;b.touched=true;hit=Math.max(hit,push*.5);if(b.you)this.bump('me',b,c,-1,push*.55);continue
    }
    any=true;const k=collide(b,o,c,.16,.24);if(b.you)this.bump('me',b,c,-1,k);hit=Math.max(hit,k);o.vx=o.vz=o.w=0
    b.x-=c.nx*(c.depth+.003);b.z-=c.nz*(c.depth+.003)
   }
   if(!any)break
   b.touched=true
  }
  return hit
 }
 tell(m,d=1.6){this.notice=m;this.ttl=d}
 escalate(add=1,reason='RICERCATO',force=false){
  if(!force&&this.crimeWait>0)return
  this.crimeWait=3.5
  const prev=this.stars
  this.stars=clamp(this.stars+add,0,7);this.crime=reason;this.report=null
  this.cool=14+this.stars*3.2
  this.spotted=true
  if(this.stars>prev)this.tell((this.stars===7?'ALLERTA MASSIMA':reason),2.3)
 }
 clearWanted(msg='SEMINATI!'){
  this.stars=0;this.roadblock=null;this.blockWait=6;this.hotCar=null;this.cool=0;this.spotted=false;this.arrest=0;this.report=null;this.crime='';this.armed=0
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
  // fuori città i passanti sono gli abitanti del borgo
  const rural=this.x<XL-70
  for(const p of this.peds){
   const i=p.id
   if(i>=(this.crowd??16)){if(p.placed){p.placed=false;p.x=p.z=9000}continue}
   if(!p.placed||rural!==!!p.rural||!rural&&Math.hypot(p.x-this.x,p.z-this.z)>108){
    p.rural=rural;p.lo=p.hi=p.goal=null
    if(rural){p.axis=1;p.lo=VILLAGE.x0+8;p.hi=VILLAGE.x1-8;p.x=p.lo+(i+.5)*(p.hi-p.lo)/16;p.z=VILLAGE.z+(i%2?1:-1)*(9.4+i%3)}
    else if(p.axis=i%4===3?1:0){
     p.z=nearZ+(i%2?12.8:-12.8)
     p.x=clamp(this.x+(i-8)*11,XL-8,8)
    }else{
     p.x=nearX+(nearX===0&&i%2?12.4:(i%2?12.8:-12.8))
     p.z=clamp(this.z+(i-8)*11,N-8,S+8)
    }
    // è un'altra persona: volto, nome e carattere nuovi, diverso da tutti gli altri in giro
    if(p.placed){do this.nextLook=((this.nextLook??3)+7)%STREET.length;while(this.peds.some(o=>o.look===this.nextLook));p.look=this.nextLook;p.name=p.mood=null}
    p.placed=true;p.scared=0;p.down=0;p.hands=0;p.fear=0;p.robbed=false;p.cash=null;p.y=0;p.base=p.axis?p.z:p.x
    // mai comparire dentro un negozio, un palo o un muro
    for(let k=0;k<12&&solids(p.x,p.z,.6,'car').length;k++)p[p.axis?'x':'z']+=p.id%2?2:-2
   }
   // investito: vola via, resta a terra e poi si rialza
   if(p.down>0){
    p.down-=dt;p.curSpeed=0;p.up-=dt*9.8;p.y=Math.max(0,p.y+p.up*dt);if(!p.y)p.up=0
    const nx=p.x+p.kx*dt,nz=p.z+p.kz*dt,from={x:nx,z:nz}
    p.x=nx;p.z=nz;this.keepOut(p);if(p.x!==from.x)p.kx*=-.2;if(p.z!==from.z)p.kz*=-.2
    const k=Math.exp(-dt*(p.y>0?.3:3.2));p.kx*=k;p.kz*=k
    if(p.down<=0){p.down=0;p.scared=4}
    continue
   }
   const dist=Math.hypot(p.x-this.x,p.z-this.z)
   if(!this.parked&&dist<4){
    const v=Math.abs(this.v),q={x:p.x,z:p.z}
    if(pushOut(q,{x:this.x,z:this.z,a:this.a,...this.body},.25)){
     if(v>3.5){
      const s=Math.sign(this.v),fx=Math.sin(this.a)*s,fz=-Math.cos(this.a)*s
      p.down=4.5+Math.min(3,v*.08);p.kx=fx*v*.75+(q.x-p.x)*2;p.kz=fz*v*.75+(q.z-p.z)*2;p.up=Math.min(6.5,1.2+v*.17);p.y=.02
      this.v*=.95;this.fx('crash');this.shock=Math.max(this.shock,clamp(v/70,.08,.32))
      if(v>9)this.accuse(1,'INVESTIMENTO PEDONE')
      continue
     }
     p.x=q.x;p.z=q.z
    }
   }
   if(threat(this,p,dt))continue
   if(p.film>0){p.film-=dt;p.curSpeed=0;p.a=Math.atan2(this.x-p.x,p.z-this.z);if(p.film<=0)this.viral=p.shows;continue}
   p.scared=Math.max(0,p.scared-dt)
   p.wave=Math.max(0,p.wave-dt)
   if(!this.parked&&dist<7.5&&(Math.abs(this.v)>12||horn)){
    p.scared=2.8
    const awayX=p.x-this.x,awayZ=p.z-this.z,len=Math.hypot(awayX,awayZ)||1
    const nx=p.x+(awayX/len)*dt*5.8,nz=p.z+(awayZ/len)*dt*5.8
    p.x=nx;p.z=nz;this.keepOut(p)
    p.a=Math.atan2(awayX,-awayZ)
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
   const lo=p.lo??(p.axis?XL-8:N-8),hi=p.hi??(p.axis?8:S+8),pos=p.axis?p.x:p.z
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
     this.dodge(p,pos+step,dt)
    }
   }
   p.curSpeed=mix(p.curSpeed||0,spd,1-Math.exp(-dt*6))
   // girata morbida verso la direzione di marcia
   const want=p.axis?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?Math.PI:0)
   p.a+=delta(want,p.a)*Math.min(1,dt*5)
  }
 }
 // Il passante gira attorno a pali, negozi sporgenti e auto parcheggiata, poi torna sul suo marciapiede
 dodge(p,pos,dt){
  const ax=p.axis,mid=Math.round((ax?p.z:p.x)/D)*D,side=Math.sign((p.base??0)-mid)||1
  let want=p.base??(ax?p.z:p.x)
  const list=solids(p.x,p.z,5,'car');if(this.spare)list.push({x:this.spare.x,z:this.spare.z,hw:2.3,hl:2.3});if(this.parked)list.push({x:this.parked.x,z:this.parked.z,hw:2.3,hl:2.3})
  for(const o of list){
   const c=ax?o.x:o.z,h=ax?o.hw:o.hl,l=ax?o.z:o.x,w=ax?o.hl:o.hw,ahead=(c-pos)*p.dir
   if(ahead<-h-.6||ahead>h+3.6||Math.abs(l-want)>w+.42)continue
   want=l-side*(w+.5)
  }
  const k=ax?'z':'x';p[k]+=clamp(want-p[k],-1.5*dt,1.5*dt);this.keepOut(p,.26)
 }
 updatePolice(dt){
  if(!this.stars){
   this.sirenDist=999;this.spotted=false;this.arrest=0;this.roadblock=null
   for(const c of this.cops)c.active=false
   for(const h of this.helis)h.active=false
   return
  }
  const wantedUnits=clamp(this.stars===1?1:this.stars===2?2:this.stars<=4?3:this.stars===5?4:this.stars===6?5:6,1,6)
  const wantedHelis=this.stars>=6?2:this.stars>=3?1:0
  const maxSpd=32+this.stars*5.2
  let minD=999,seen=false
  const sheltered=this.parked&&insideShop(this.x,this.z)>=0

  roadblock(this,dt)
  for(const i of [6,7])if(this.cops[i].active)minD=Math.min(minD,Math.hypot(this.cops[i].x-this.x,this.cops[i].z-this.z))
  if(minD<60)seen=true
  for(let i=0;i<6;i++){
   const c=this.cops[i]
   if(i>=wantedUnits){c.active=false;continue}
   const dist=Math.hypot(c.x-this.x,c.z-this.z)
   if(!c.active||dist>(inCountry(this.x)?340:230)){
    // Spawn on a nearby road corridor ahead or behind player out of immediate camera clip
    const nearX=clamp(Math.round(this.x/D)*D,XL,0),nearZ=clamp(Math.round(this.z/D)*D,N,S)
    const ahead=false
    const off=(ahead?-1:1)*(72+i*18)*(i%2?1:-1)
    if(i%2===0){
     c.x=nearX+(i%4===0?3.5:-3.5);c.z=clamp(this.z+off,N,S)
    }else{
     c.z=nearZ+(i%4===1?3.5:-3.5);c.x=clamp(this.x+off,XL,0)
    }
    // in campagna arrivano dalla strada più vicina
    if(inCountry(this.x)){const r=roadAt(this.x,this.z)||{road:0,s:0,...this.lastRoad},q=along(roads[r.road],r.s+off*1.3);c.x=q.x;c.z=q.z;if(Math.hypot(c.x-this.x,c.z-this.z)<45){const e=along(roads[0],roads[0].len*(i+.5)/6);c.x=e.x;c.z=e.z}}
    if(!allowed(c.x,c.z)){c.x=nearX;c.z=nearZ}
    c.a=Math.atan2(this.x-c.x,c.z-this.z)
    c.v=18;c.active=true;c.fast=i>=2||this.stars>=4
    c.block=ahead&&this.stars>=5
   }
   const d=Math.hypot(c.x-this.x,c.z-this.z)
   if(d<minD)minD=d
   const rural=inCountry(this.x)||inCountry(c.x)
   const sameCorridor=rural?d<72:Math.abs(c.x-this.x)<15||Math.abs(c.z-this.z)<15
   // se hai cambiato auto lontano dai loro occhi non ti riconoscono, a meno di passargli accanto
   const known=this.parked||!this.hotCar||this.hotCar===this.plate
   if(known?d<36||(sameCorridor&&d<76+this.stars*6):d<9)seen=true

   // Navigate city grid toward player (or hold roadblock angle until player is close)
   if(c.block&&d>32){
    c.v=mix(c.v,0,1-Math.exp(-dt*5));c.turn=0
   }else{
    c.block=false
    // Pick intermediate intersection waypoint if not in same street corridor
    let tx=this.x,tz=this.z
    if(rural){
     // fuori città segue la strada, come farebbe un navigatore
     if(d>26){
      if(!(c.routeT>this.time)){c.routeT=this.time+.35;c.route=route(c.x,c.z,this.x,this.z)}
      const q=c.route.find((p,k)=>k&&Math.hypot(p[0]-c.x,p[1]-c.z)>11&&Math.cos(Math.atan2(p[0]-c.x,c.z-p[1])-c.a)>-.6)||c.route.at(-1);tx=q[0];tz=q[1]
     }
    }else if(!sameCorridor){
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
    if(inCountry(c.x))shore(c,2.5)
   }
 // contro un palo o un muro sbatte davvero; se resta incastrata fa retromarcia
   if(c.back>0){c.back-=dt;c.v=mix(c.v,-6,1-Math.exp(-dt*5));c.x+=Math.sin(c.a)*c.v*dt;c.z-=Math.cos(c.a)*c.v*dt}
   {const s=Math.sin(c.a),k=Math.cos(c.a),b={x:c.x,z:c.z,a:c.a,...COP,vx:s*c.v,vz:-k*c.v,w:0}
    this.ram(b)
    if(b.touched){c.x=b.x;c.z=b.z;c.v=b.vx*s-b.vz*k;c.stuck=(c.stuck||0)+dt;if(c.stuck>.5&&!(c.back>0)){c.back=1.1;c.stuck=0}}
    else c.stuck=Math.max(0,(c.stuck||0)-dt*.3)}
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
   // contraccolpo di un urto: la volante sbanda e poi riprende
   if(c.kx||c.kz||c.kw){
    if(allowed(c.x+c.kx*dt,c.z+c.kz*dt)){c.x+=c.kx*dt;c.z+=c.kz*dt}
    c.a+=c.kw*dt;const k=Math.exp(-dt*3);c.kx*=k;c.kz*=k;c.kw*=k
    if(Math.abs(c.kx)+Math.abs(c.kz)+Math.abs(c.kw)<.05)c.kx=c.kz=c.kw=0
   }
  }

  for(let i=0;i<this.helis.length;i++){
   const h=this.helis[i]
   h.active=i<wantedHelis
   if(!h.active)continue
   // resta sopra la strada, dietro o davanti a te, senza entrare nei palazzi
   const orbit=this.time*(.3+i*.12)+i*Math.PI,road=Math.abs(this.x-Math.round(this.x/D)*D)<14||this.x>14,long=Math.sin(orbit)*24,wide=Math.cos(orbit*1.7)*3.5
   const tx=this.x+(road?wide:long),tz=this.z+(road?long:wide)
   h.x=mix(h.x,tx,1-Math.exp(-dt*2.4))
   h.z=mix(h.z,tz,1-Math.exp(-dt*2.4))
   h.y=22+i*9+Math.sin(this.time*1.8+i)*.4
   h.a=Math.atan2(this.x-h.x,h.z-this.z)
   h.tx=mix(h.tx,sheltered?h.x:this.x,1-Math.exp(-dt*6))
   h.tz=mix(h.tz,sheltered?h.z:this.z,1-Math.exp(-dt*6))
   if(!sheltered&&Math.hypot(h.x-this.x,h.z-this.z)<56){
    seen=true
    // con 5 stelle c'è un tiratore scelto a bordo
    h.reload=(h.reload??2)-dt;if(this.stars>=5&&h.reload<=0&&this.hp>0){h.reload=1.5+Math.random()*1.4;const v=this.parked?this.walk||0:Math.abs(this.v),hit=Math.random()<clamp(.5-v*.013,.08,.5),m=hit?0:2+Math.random()*3;this.fx('copshot');this.shot(h.x,h.z,this.x+(Math.random()-.5)*m,this.z+(Math.random()-.5)*m,h.y);if(hit)this.damage((this.parked?11:6)+Math.random()*5)}
   }
  }

  this.sirenDist=minD
  this.spotted=seen
  if(seen&&!this.parked)this.hotCar=this.plate
  if(seen){
   this.cool=Math.max(this.cool,10+this.stars*2.6)
  }else{
   this.cool-=dt*(sheltered?1.85:!this.parked&&this.hotCar&&this.hotCar!==this.plate?2.5:1)
   if(this.cool<=0){
    this.fx('lap');this.clearWanted('SEMINATI! · RICERCA CONCLUSA')
    return
   }
  }
  const trapped=minD<10.5&&(this.parked?this.walk<1.6:Math.abs(this.v)<2.8)
  this.arrest=trapped?this.arrest+dt:Math.max(0,this.arrest-dt*2)
 }
 // Urti veri tra te, il traffico e le volanti: impulso, rotazione e attrito secondo massa e punto di contatto
 crashes(near,cops){
  const P=this.parked?null:{x:this.x,z:this.z,a:this.a,...this.body,w:this.spin||0,
   vx:Math.sin(this.a)*this.v+Math.cos(this.a)*this.vx,vz:-Math.cos(this.a)*this.v+Math.sin(this.a)*this.vx,ref:this,you:true}
  const lane=t=>{const v=t.free||t.throttle===0?0:t.v*t.throttle;return [Math.sin(t.a)*v,-Math.cos(t.a)*v]}
  const wrap=t=>{const [vx,vz]=t.free?[t.free.vx,t.free.vz]:lane(t);return {x:t.x,z:t.z,a:t.a,hw:t.hw,hl:t.hl,m:t.m,vx,vz,w:t.free?t.free.w:0,ref:t}}
  const C=cops.map(c=>({x:c.x,z:c.z,a:c.a,...COP,vx:Math.sin(c.a)*c.v+(c.kx||0),vz:-Math.cos(c.a)*c.v+(c.kz||0),w:c.kw||0,ref:c,cop:true})).concat(this.share?.movers()||[])
  const movers=[...(P?[P]:[]),...C],T=near.filter(t=>t.free||movers.some(m=>Math.abs(m.x-t.x)+Math.abs(m.z-t.z)<9)).map(wrap)
  // un'auto che scivola può colpirne altre: tamponamenti a catena
  for(const t of near)if(!T.some(o=>o.ref===t)&&T.some(o=>o.ref.free&&Math.abs(o.x-t.x)+Math.abs(o.z-t.z)<9))T.push(wrap(t))
  const all=[...movers,...T];let fall=null
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   const A=all[i],B=all[j],c=contact(A,B)
   if(!c)continue
   const hit=collide(A,B,c)
   if(hit>4.5){const id=o=>o.peer?'':o.you?'me':o.cop?'c'+o.ref.id:o.ref.id;this.bump(id(A),A,c,-1,hit);this.bump(id(B),B,c,1,hit)}
   // separa i due corpi in proporzione alla massa, senza finire fuori strada
   const share=B.m/(A.m+B.m),d=c.depth+.01
   for(const [o,k] of [[A,-share*d],[B,(1-share)*d]]){
    const x=o.x+c.nx*k,z=o.z+c.nz*k
    o.x=x;o.z=z
   }
   for(const o of [A,B]){
    o.hit=true
    if(!o.you&&!o.cop&&!o.ref.free&&(hit>.8||o.ref.throttle===0))o.ref.free={vx:0,vz:0,w:0}
    if(!o.you&&!o.cop&&o.ref.free?.k!=null)o.ref.free={vx:0,vz:0,w:0}
   }
   if(A.you&&hit>1){
    if(hit>2.5&&this.shock<.12){this.fx('crash');this.shock=clamp(hit/34,.12,.62)}
    this.wear(hit);if(hit>9&&this.vtype==='moto')fall=[hit,A]
    if(B.cop&&!B.peer&&hit>7&&this.stars&&this.stars<7)this.escalate(1,'SPERONAMENTO POLIZIA')
   }
  }
  for(const o of all){
   if(!o.hit)continue
   const r=o.ref,s=Math.sin(o.a),k=Math.cos(o.a),lon=o.vx*s-o.vz*k,lat=o.vx*k+o.vz*s
   r.x=o.x;r.z=o.z
   if(o.you){this.v=lon;this.vx=clamp(lat,-14,14);this.spin=clamp(o.w,-3.2,3.2)}
   else if(o.cop){r.v=lon;r.kx=k*lat;r.kz=s*lat;r.kw=clamp(o.w,-3,3)}
   else if(r.free){r.free.vx=o.vx;r.free.vz=o.vz;r.free.w=o.w;r.free.rest=0}
   else{r.s=where(r,o.x,o.z);Object.assign(r,trafficPos(r))}
  }
  if(fall)this.throwOff(fall[0],fall[1].vx,fall[1].vz)
 }
 /** Pendenza e fondo in campagna: in salita si perde velocità, sull'erba si frena e si tiene meno */
 terrain(dt,gas){
  const s=Math.sin(this.a)*1.4,k=-Math.cos(this.a)*1.4,g=(hill(this.x+s,this.z+k)-hill(this.x-s,this.z-k))/2.8,r=roadAt(this.x,this.z)
  if(Math.abs(this.v)>.6||gas)this.v-=(clamp(g,-.5,.5)*7.4+Math.sign(g)*Math.max(0,Math.abs(g)-.42)*34)*dt
  this.offroad=!r||r.d>7.6
  if(r)this.lastRoad=r
  if(this.offroad)this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),(2.2+this.v**2*.011)*dt)
 }
 step(dt,input){
  this.time+=dt;this.ttl-=dt;this.lock=Math.max(0,this.lock-dt);this.shock=Math.max(0,this.shock-dt)
  this.crimeWait=Math.max(0,(this.crimeWait||0)-dt);this.punch=Math.max(0,(this.punch||0)-dt)
  if(this.tumble>0){
   // a terra dopo la caduta: scivoli e poi ti rialzi
   this.tumble-=dt;input={};const k=Math.exp(-dt*2.6);this.roll.x*=k;this.roll.z*=k;this.x+=this.roll.x*dt;this.z+=this.roll.z*dt;this.keepOut(this)
  }
  if(this.doorAnim?.lock||this.dead>0)input={}
  if(this.reloadSoon>0&&(this.reloadSoon-=dt)<=0)this.reload()
  if(this.reloading>0&&(this.reloading-=dt)<=0){const a=this.arms,g=a.gun,n=Math.min(ARMS[g].mag-(a.mag[g]||0),a.ammo[g]||0);a.mag[g]=(a.mag[g]||0)+n;a.ammo[g]-=n;this.reloading=0}
  this.recoil=Math.max(0,this.recoil-dt*6);this.flash=Math.max(0,this.flash-dt)
  // con la polizia addosso impugna l'arma da solo; passato il pericolo la rimette via
  if(!this.parked||this.phone)this.armed=0
  else{
   this.armed=Math.max(0,this.armed-dt)
   if(this.stars&&this.inside<0&&!this.doorAnim?.lock&&this.cops.some(c=>c.active&&Math.hypot(c.x-this.x,c.z-this.z)<45)){if(this.armed<=0)this.draw();this.armed=Math.max(this.armed,2)}
  }
  if(this.report&&(this.report.t-=dt)<=0){const r=this.report;this.report=null;this.escalate(r.add,r.reason,true)}
  const {gas:pedal=false,brake=false,steer=0}=this.parked?{gas:false,brake:false,steer:0}:input
  // benzina: a secco il motore tossisce e spinge pochissimo, quanto basta per arrivare al benzinaio
  if(this.fuel==null)this.fuel=100
  const gas=(this.fuel>0?pedal:pedal*.2)*(this.carHp<=0?0:this.carHp<35?.55:1)
  this.turn=mix(this.turn,steer,1-Math.exp(-dt*10))
  const afloat=!this.parked&&this.vtype==='boat'
  this.drift=!afloat&&input.drift&&Math.abs(this.turn)>.22&&this.v>9
  const boost=input.boost&&this.carHp>20&&this.nitro>0&&this.lock===0&&this.v>4&&!brake
  if(boost&&!this.boost)this.fx('boost')
  this.boost=boost
  this.nitro=clamp(this.nitro+dt*(boost?-.25:((this.v>7?.036:0)+(this.drift?.23:0))),0,1)
  if(this.nitro===0)this.lock=1.1
  if(afloat)sail(this,dt,{gas,brake:+brake||0,boost})
  else{
  // sul bagnato si frena e si sterza meno
  const wet=Math.min(1,(this.rain||0)+(this.parked?0:this.wearTyres(dt,brake)))
  // col cerchio a terra si va piano e l'auto tira da una parte
  if(!this.tyres&&!this.parked){if(Math.abs(this.v)>17)this.v*=Math.exp(-dt*1.4);this.a+=Math.sin(this.time*7)*.02*Math.min(1,Math.abs(this.v)/8)*dt*8+.05*Math.min(1,this.v/12)*dt}
  const drive=brake?brake*(this.v>0?-32+wet*11:-7):boost?24:gas?gas*(this.v<0?26:14):0
  const drag=drive?Math.abs(this.turn)*4.5+this.v**2*.0033:5
  this.v=clamp(this.v+drive*dt*(drive>0?this.spec?.accel||1:1),-10,boost?86:this.spec?.max||66)
  const was=this.fuel;this.fuel=Math.max(0,this.fuel-(pedal?Math.abs(this.v)*.0075*dt*(boost?2:1):0))
  if(was>15&&this.fuel<=15)this.tell('RISERVA · CERCA UN BENZINAIO',3)
  if(was>0&&this.fuel===0)this.tell('BENZINA FINITA · VAI PIANO FINO AL BENZINAIO',3.5)
  this.v-=Math.sign(this.v)*Math.min(Math.abs(this.v),(drag+(this.drift?7:0))*dt)
  if(!this.parked&&this.x<XL-18)this.terrain(dt,gas)
  this.a+=this.turn*clamp(this.v*.16,-1.2,Math.max(.79,2.1-Math.abs(this.v)*.027))*(this.drift?1.5:1)*dt*(this.spec?.turn||1)*(1-wet*.14)
  this.vx=mix(this.vx,this.drift?-this.turn*this.v*.39:-this.turn*this.v*.09*wet,1-Math.exp(-dt*5))
  this.a+=(this.spin||0)*dt;this.spin=(this.spin||0)*Math.exp(-dt*3.2)
  if(!this.parked){
   const sn=Math.sin(this.a),cs=Math.cos(this.a),b={you:true,x:this.x,z:this.z,a:this.a,...this.body,vx:sn*this.v+cs*this.vx,vz:-cs*this.v+sn*this.vx,w:this.spin}
   b.x+=b.vx*dt;b.z+=b.vz*dt
   const hit=this.ram(b)
   this.x=b.x;this.z=b.z
   if(inCountry(this.x)&&shore(this,2.4)){if(Math.abs(this.v)>6)this.fx('crash');this.v*=Math.exp(-dt*9)}
   if(b.touched){
    this.v=b.vx*sn-b.vz*cs;this.vx=clamp(b.vx*cs+b.vz*sn,-14,14);this.spin=clamp(b.w,-3.2,3.2)
    this.wear(hit)
    if(hit>2.5&&(!this.shock||hit>8)){this.shock=clamp(hit/36,.12,.62);this.crashCut=hit;this.fx('crash')}
    if(hit>8.5&&this.vtype==='moto')this.throwOff(hit,b.vx,b.vz)
   }
  }
  }
  this.meters+=Math.abs(this.v)*dt
  for(const [k,l] of felled){l.t+=dt;if(l.t>40&&Math.hypot(l.x-this.x,l.z-this.z)>180)felled.delete(k)}
  const cycle=Math.floor((this.time+(this.lag||0))/9)%2
  const near=this.traffic.filter(t=>Math.abs(t.x-this.x)<260&&Math.abs(t.z-this.z)<260),cops=this.cops.filter(c=>c.active)
  const car=this.parked||this
  // ostacoli che un automobilista vede davanti a sé: auto, volanti, la tua macchina, pedoni
  const seen=[...near,...cops.map(c=>({x:c.x,z:c.z,...COP})),{x:car.x,z:car.z,...this.body},...this.peds.map(p=>({x:p.x,z:p.z,hl:.4,hw:.4}))]
  if(this.parked)seen.push({x:this.x,z:this.z,hl:.5,hw:.5})
  if(this.spare)seen.push({x:this.spare.x,z:this.spare.z,...this.spareBody})
  if(this.share)for(const o of this.share.movers())seen.push(o)
  for(const q of this.fleet)if(q.ride.type==='moto')seen.push({x:q.x,z:q.z,...q.ride.size})
  for(const t of this.traffic){
   const dir=t.path||t.axis?t.sign:-t.sign,lo=t.path?0:t.axis?XL:N,hi=t.path?t.path.len:t.axis?0:S
   if(t.net&&this.share?.follow(t,dt))continue
   // auto rubata: torna nel traffico lontano, dopo un po'
   if(t.gone>0){t.gone-=dt;if(t.gone>0||Math.hypot(t.x-this.x,t.z-this.z)<150)t.gone=Math.max(t.gone,.5);t.x=t.z=5000;if(t.gone<=.5){const s0=t.s;t.s=dir>0?lo-9:hi+9;const q=trafficPos(t);if(Math.hypot(q.x-this.x,q.z-this.z)>150){t.gone=0;Object.assign(t,q)}else t.s=s0}continue}
   const active=near.includes(t)
   if(t.free){
    if(!active){t.free=null;t.throttle=1;Object.assign(t,trafficPos(t));continue}
    t.throttle=0
    if(t.free.k==null){
     // ferma dopo l'urto: aspetta qualche secondo, poi rientra in corsia se la strada è libera
     const still=slide(t,dt),b={x:t.x,z:t.z,a:t.a,hw:t.hw,hl:t.hl,m:t.m,vx:t.free.vx,vz:t.free.vz,w:t.free.w}
     this.ram(b);if(b.touched){t.x=b.x;t.z=b.z;t.free.vx=b.vx;t.free.vz=b.vz;t.free.w=b.w}
     t.free.rest=still?(t.free.rest||0)+dt:0
     if(t.free.rest>3.5){
      const s=where(t)+dir*7,lane=trafficPos({...t,s})
      if(!seen.some(o=>o!==t&&Math.hypot(o.x-lane.x,o.z-lane.z)<6)){t.s=s;t.free.from={x:t.x,z:t.z,a:t.a};t.free.k=0;t.free.vx=t.free.vz=t.free.w=0}
      else t.free.rest=1.5
     }
    }else{
     t.free.k+=dt/2.6
     if(t.free.k>=1){t.free=null;Object.assign(t,trafficPos(t))}else comeBack(t,t.free.k,trafficPos(t))
    }
    continue
   }
   const toStop=mod(-dir*t.s,D)
   const red=!t.path&&cycle!==t.axis&&toStop>=15&&toStop<32
   let next=red?clamp((toStop-15)/16,0,1):1
   if(active)for(const o of seen){
    if(o===t)continue
    const dx=o.x-t.x,dz=o.z-t.z,ahead=t.path?dx*Math.sin(t.a)-dz*Math.cos(t.a):(t.axis?dx:dz)*dir,lat=Math.abs(t.path?dx*Math.cos(t.a)+dz*Math.sin(t.a):t.axis?dz:dx)
    if(ahead<=0||ahead>26||lat>t.hw+o.hw+.35)continue
    next=Math.min(next,clamp((ahead-t.hl-Math.max(o.hl,o.hw)-1.8)/13,0,1))
   }
   t.throttle=mix(t.throttle,next,1-Math.exp(-dt*(next<t.throttle?9:2.2)))
   if(next===0&&t.throttle<.04)t.throttle=0
   t.s+=t.v*dir*dt*t.throttle
   if(t.path)t.s=mod(t.s,hi);else if(t.s>hi+9||t.s<lo-9)t.s=dir>0?lo-9:hi+9
   Object.assign(t,trafficPos(t))
  }
  this.crashes(near,cops)
  if(this.parked){
   walking(this,dt,input);this.keepOut(this);if(inCountry(this.x))shore(this,.6)
   // a piedi non si attraversano le auto; se una ti prende in corsa ti fa male
   this.bruise=Math.max(0,(this.bruise||0)-dt)
   if(this.jump<1.1){
    pushOut(this,{x:this.parked.x,z:this.parked.z,a:this.parked.a,...this.body})
    if(this.spare)pushOut(this,{x:this.spare.x,z:this.spare.z,a:this.spare.a,...this.spareBody})
    for(const q of this.fleet)if(Math.abs(q.x-this.x)+Math.abs(q.z-this.z)<14)pushOut(this,{x:q.x,z:q.z,a:q.a,...q.ride.size})
    for(const t of near)if(Math.abs(t.x-this.x)+Math.abs(t.z-this.z)<8&&pushOut(this,t)){const v=t.free?Math.hypot(t.free.vx,t.free.vz):t.v*t.throttle;if(v>4&&!this.bruise){this.bruise=1;this.damage(v*2.2)}}
    for(const c of cops)if(Math.abs(c.x-this.x)+Math.abs(c.z-this.z)<8)pushOut(this,{x:c.x,z:c.z,a:c.a,...COP})
   }
  }
  else this.inside=-1
  this.updatePeds(dt,input.horn)
  heist(this,dt)
  if(this.spare&&!this.ride&&Math.hypot(this.spare.x-this.x,this.spare.z-this.z)>260)this.spare=null
  this.updatePolice(dt)
  this.updateOfficers(dt);this.updateActors(dt);this.updateCar(dt)
  this.gunCool=Math.max(0,this.gunCool-dt);this.hurt=Math.max(0,this.hurt-dt)
  if(!this.stars&&this.hp<100&&this.hp>0&&!this.actors.some(o=>o.foe&&!(o.down>0)))this.hp=Math.min(Math.max(50,this.hp),this.hp+dt*4)
  stops.forEach(([x,z],i)=>{
   if(!this.collected.has(i)&&Math.hypot(x-this.x,z-this.z)<6){
    this.collected.add(i);this.nitro=1
    const all=this.collected.size===stops.length
    this.fx(all?'finish':'lap');this.tell(all?'CITTÀ COMPLETATA!':'GETTONE  '+this.collected.size+' / '+stops.length,all?5:1.55)
   }
  })
 }
}
