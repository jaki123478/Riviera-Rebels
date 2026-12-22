// Posti di blocco: due volanti di traverso, transenne che volano via e strisce chiodate. Solo logica.
import {contact} from './crash.js'
import {clamp} from './race.js'
import {ray} from './solid.js'
const D=124,XL=-7*D,N=-6*D,S=5*D
/** prova a mettere un posto di blocco davanti a chi scappa in auto */
export function plan(s){
 if(s.parked||s.vtype==='boat'||s.x<XL-4||Math.abs(s.v)<9)return null
 const gx=Math.round(s.x/D)*D,gz=Math.round(s.z/D)*D,sn=Math.sin(s.a)*Math.sign(s.v),cs=-Math.cos(s.a)*Math.sign(s.v)
 const axis=Math.abs(sn)>Math.abs(cs)?1:0
 if(axis?Math.abs(s.z-gz)>12||Math.abs(sn)<.85:Math.abs(s.x-gx)>12||Math.abs(cs)<.85)return null
 // a metà isolato, almeno 95 m più avanti
 const dir=Math.sign(axis?sn:cs),p=axis?s.x:s.z,at=dir>0?Math.ceil((p+95-D/2)/D)*D+D/2:Math.floor((p-95-D/2)/D)*D+D/2
 if(at<(axis?XL:N)+20||at>(axis?0:S)-20)return null
 const a=axis?(dir>0?Math.PI/2:-Math.PI/2):dir>0?Math.PI:0,c=axis?gz:gx
 // u = lungo la strada (positivo verso chi arriva), w = di traverso
 const place=(u,w,da=0)=>axis?{x:at-dir*u,z:c+w,a:a+da}:{x:c+w,z:at-dir*u,a:a+da},side=(Math.round(at/D)%2?1:-1)
 return {t:0,at,axis,c,
  cars:[place(0,-6.4*side,Math.PI/2-.22),place(-.6,-.9*side,Math.PI/2+.2)],
  props:[['muro',7,-9.2],['muro',7,-7.1],['muro',7,-3.2],['muro',7,-1.1],['cavalletto',5.5,3.1],['cavalletto',-3,9.8]].map(([kind,u,w],i)=>({kind,...place(u,w*side,i%2?.12:-.09),y:0,vx:0,vz:0,vy:0,w:0,tip:0})),
  spikes:place(15,6.9*side)}
}
/** muove le transenne e controlla chiodi e urti con l'auto di chi gioca */
export function tick(s,dt){
 let b=s.roadblock
 s.blockWait=Math.max(0,(s.blockWait??6)-dt)
 if(!b){if(s.stars>=3&&!s.blockWait&&(b=plan(s))){s.roadblock=b;b.cars.forEach((q,i)=>Object.assign(s.cops[6+i],q,{active:true,v:0,turn:0,kx:0,kz:0,kw:0,still:true}));s.blockWait=26}else return}
 b.t+=dt
 if(!s.stars||b.t>55||Math.hypot(b.cars[0].x-s.x,b.cars[0].z-s.z)>240){s.roadblock=null;for(const i of [6,7])s.cops[i].active=false;return}
 const you=s.parked?null:{x:s.x,z:s.z,a:s.a,...s.body}
 for(const p of b.props){
  if(you&&Math.abs(p.x-s.x)+Math.abs(p.z-s.z)<9){
   const c=contact(you,{x:p.x,z:p.z,a:p.a,hw:.92,hl:.35,m:30})
   if(c&&Math.abs(s.v)>1.5){
    const v=s.v*1.12;p.vx=Math.sin(s.a)*v+c.nx*2;p.vz=-Math.cos(s.a)*v+c.nz*2;p.w=(Math.random()-.5)*9;p.x+=c.nx*(c.depth+.05);p.z+=c.nz*(c.depth+.05)
    if(!p.down){p.vy=1.5+Math.abs(v)*.13;p.down=true;s.v*=.95;s.fx('crash');s.shock=Math.max(s.shock,.14);s.wear(5);if(s.vtype==='moto'&&v>9)s.throwOff(12,p.vx*.7,p.vz*.7)}
   }
  }
  if(p.down){
   p.vy-=9.8*dt;p.y+=p.vy*dt;if(p.y<0){p.y=0;p.vy=p.vy<-2?-p.vy*.25:0}
   const k=Math.exp(-dt*(p.y>.02?.2:2.6));p.vx*=k;p.vz*=k;p.w*=k;p.a+=p.w*dt;p.tip=Math.min(Math.PI/2,p.tip+dt*4)
   const l=Math.hypot(p.vx,p.vz)*dt;if(l>1e-4&&ray(p.x,p.z,p.vx*dt/l,p.vz*dt/l,l+.5,false)>l+.4){p.x+=p.vx*dt;p.z+=p.vz*dt}else{p.vx*=-.2;p.vz*=-.2}
  }
 }
 if(you&&s.tyres>0){const q=b.spikes,sn=Math.sin(q.a),cs=Math.cos(q.a),dx=s.x-q.x,dz=s.z-q.z;if(Math.abs(dx*sn-dz*cs)<you.hl&&Math.abs(dx*cs+dz*sn)<4.6+you.hw*.6)s.flat()}
 // le volanti ferme si spostano solo se le urti
 for(const i of [6,7]){const c=s.cops[i],k=Math.exp(-dt*3);c.v*=Math.exp(-dt*4);c.x+=(c.kx||0)*dt+Math.sin(c.a)*c.v*dt;c.z+=(c.kz||0)*dt-Math.cos(c.a)*c.v*dt;c.a+=(c.kw||0)*dt;c.kx=(c.kx||0)*k;c.kz=(c.kz||0)*k;c.kw=clamp((c.kw||0)*k,-3,3)}
}
