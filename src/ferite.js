// Danno fisico dei colpi: dove arriva la pallottola (corpo, auto, muro, terra) e che cosa fa. Solo logica.
import {ray,ground} from './solid.js'
import {clamp,delta} from './race.js'
export const HARM={
 zone:{testa:3.4,busto:1,braccia:.5,gambe:.6},   // moltiplicatore per punto colpito
 vest:.7,                                          // giubbotto degli agenti: solo sul busto
 fade:.5,                                          // quanto danno si perde alla gittata massima
 civil:2.2,                                        // quanti punti vita ha un passante (un agente ne ha 3)
 metal:7,tyre:.42,car:100,patrol:150,              // danno alla lamiera per punto d'arma, altezza delle gomme, resistenza
 height:1.45                                       // altezza della canna quando miri
}
/** Parte del corpo a questa altezza e distanza laterale dal centro, o null se la pallottola passa accanto */
export function zone(h,side,slack=0){
 if(h<0||h>1.84)return null
 if(h>1.52)return side<.15+slack?'testa':null
 if(h>.9)return side<.19+slack?'busto':side<.31+slack?'braccia':null
 return side<.22+slack?'gambe':null
}
/** Dove una retta entra nella carrozzeria: distanza, altezza e punto in coordinate dell'auto */
function body(o,x,z,fx,fz,y0,sl,max){
 const s=Math.sin(o.a),c=Math.cos(o.a),dx=x-o.x,dz=z-o.z,pf=dx*s-dz*c,pr=dx*c+dz*s,vf=fx*s-fz*c,vr=fx*c+fz*s,g=ground(o.x,o.z)
 let best=null
 // cofano e fiancate, poi l'abitacolo più alto e più corto
 for(const [hl,hw,lo,hi,glass] of [[o.hl,o.hw,.18,.98,0],[o.hl*.56,o.hw*.86,.98,1.42,1]]){
  let a=0,b=max;for(const [p,v,h] of [[pf,vf,hl],[pr,vr,hw]]){if(Math.abs(v)<1e-6){if(Math.abs(p)>h){b=-1;break}continue}const t=(-h-p)/v,u=(h-p)/v;a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u))}
  if(b<=a)continue
  // se passa sopra e poi scende (o viceversa) conta il punto in cui entra davvero
  let t=a,y=y0+sl*t-g;if(y>hi&&sl<0){t=(hi+g-y0)/sl;y=hi}else if(y<lo)continue
  if(y>hi||t>b||best&&t>=best.d)continue
  best={d:t,y,f:pf+vf*t,r:pr+vr*t,glass,o}
 }
 return best
}
/** Segue una pallottola da (x,z) alta y0 con pendenza sl e dice che cosa colpisce per primo */
export function trace(s,x,z,y0,a,sl,range,slack=1){
 const fx=Math.sin(a),fz=-Math.cos(a);let d=ray(x,z,fx,fz,range,false),what=d<range-.01?'muro':'',who=null,part=null,box=null
 const floor=ground(x+fx*Math.min(d,12),z+fz*Math.min(d,12));if(sl<0){const t=(floor-y0)/sl;if(t<d){d=t;what='terra'}}
 for(const [list,cop] of [[s.traffic],[s.cops,1],[s.parked?[{...s.parked,...s.body,own:1}]:[]],[s.fleet.filter(q=>q.ride.type!=='moto').map(q=>({x:q.x,z:q.z,a:q.a,...q.ride.size}))]])for(const o of list){
  if(cop&&!o.active||Math.abs(o.x-x)+Math.abs(o.z-z)>range*1.45+4)continue
  const h=body(cop?{x:o.x,z:o.z,a:o.a,hw:.93,hl:2.13}:o,x,z,fx,fz,y0,sl,d);if(h&&h.d<d&&h.d>.3){d=h.d;what='auto';who=o;box={...h,cop:!!cop}}
 }
 for(const list of [s.officers,s.peds,s.actors,...s.share?.targets||[]])for(const o of list){
  if(o.down>0||o.safe||list===s.officers&&!o.active)continue
  const dx=o.x-x,dz=o.z-z,along=dx*fx+dz*fz;if(along<.3||along>d)continue
  const h=y0+sl*along-ground(o.x,o.z),p=zone(o.sit?h+.45:h,Math.abs(dx*fz-dz*fx),slack*(.04+along*.005));if(p){d=along;what='corpo';who=o;part=p}
 }
 return {d,what,who,part,box,x:x+fx*d,z:z+fz*d,y:y0+sl*d,fx,fz}
}
/** Linea di tiro: con l'arma alzata è quella del mirino al centro dello schermo, altrimenti dritto davanti */
export function lineUp(s){
 const g=s.gaze;if(!g||!((s.raise||0)>.5))return {x:s.x,z:s.z,a:s.aimA??s.look??s.a,sl:0,y0:ground(s.x,s.z)+HARM.height}
 const l=Math.hypot(g.dx,g.dz)||1e-3,skip=Math.max(0,((s.x-g.x)*g.dx+(s.z-g.z)*g.dz)/l),sl=g.dy/l
 return {x:g.x+g.dx/l*skip,z:g.z+g.dz/l*skip,a:Math.atan2(g.dx,-g.dz),sl,y0:g.y+sl*skip}
}
/** La canna sta di fianco alla visuale: se tra te e il bersaglio c'è un muro, il colpo si ferma lì */
export function blocked(s,q){
 const dx=q.x-s.x,dz=q.z-s.z,d=Math.hypot(dx,dz)||1,w=ray(s.x,s.z,dx/d,dz/d,d,false)
 return w<d-.6?{...q,d:w,what:'muro',who:null,part:null,box:null,x:s.x+dx/d*w,z:s.z+dz/d*w,y:ground(s.x,s.z)+HARM.height+(q.y-ground(s.x,s.z)-HARM.height)*w/d,fx:dx/d,fz:dz/d}:q
}
/** Centro del corpo di chi è caduto: la macchia si allarga da lì, non dai piedi */
export const chestOf=o=>{const k=(o.fallDir||1)*1.05;return {x:o.x-Math.sin(o.a)*k,z:o.z+Math.cos(o.a)*k}}
/** Quanto fa male questo colpo */
export const power=(w,part,d,vest)=>w.dmg*(HARM.zone[part]||1)*(1-HARM.fade*clamp(d/w.range,0,1))*(vest&&part==='busto'?HARM.vest:1)
/** Una persona colpita: sussulta, zoppica, sanguina o cade. Restituisce true se è a terra per sempre */
export function wound(s,o,part,n,fx,fz,max=3){
 o.hp??=max;o.hp-=n;o.hitT=1;o.hitZ=part;o.hitA=delta(Math.atan2(-fx,fz),o.a);o.wound=part
 // cade dalla parte in cui lo spinge il colpo
 o.fallDir=Math.cos(o.hitA)>=0?1:-1
 if(part==='gambe')o.lame=Math.min(1,(o.lame||0)+.55)
 if(part==='busto'&&o.hp<max*.6)o.bleed=Math.max(o.bleed||0,.05)
 if(o.reload!=null)o.reload=Math.max(o.reload,.45+(part==='braccia'?.7:.2))
 return o.hp<=0
}
/** Un passo per chi è ferito */
export function heal(s,o,dt){
 if(o.hitT>0)o.hitT=Math.max(0,o.hitT-dt*3.2)
 if(o.bleed>0&&!(o.down>0)){o.hp-=o.bleed*dt;if((o.drip=(o.drip||0)-dt)<=0){o.drip=.5+Math.random()*.6;s.marks.push({t:'goccia',x:o.x,z:o.z})}}
}
/** Lamiera, vetri, gomme, motore e chi guida */
export function pierce(s,t,w,hit){
 const b=hit.box,o=t.who??hit.who,front=b.f/(b.cop?2.13:o.hl)
 if(o.own){s.wear(4+w.dmg*2.4);return}
 if(!b.cop&&o.kind==null)return
 o.hp??=b.cop?HARM.patrol:HARM.car
 o.hp-=w.dmg*HARM.metal*(front>.3&&!b.glass?1.7:.8)
 if(b.y<HARM.tyre&&Math.abs(Math.abs(front)-.62)<.17)o.flat=true
 if(b.glass){s.marks.push({t:'vetro',x:hit.x,y:hit.y,z:hit.z});if(!b.cop&&!o.ko&&b.r<.15&&Math.random()<.4*w.dmg)o.ko=true}
 if(o.hp<=0&&!(o.burn>0)&&!o.burnt){if(b.cop)o.broken=true;else o.ko=true;if(o.hp<-(b.cop?90:75))o.burn=4.5}
 return o
}
