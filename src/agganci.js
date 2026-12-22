// Aiuto alla mira: con lo stick la visuale si aggancia ai nemici e rallenta sopra i bersagli; il mirino dice su che cosa sei.
import {ray,ground} from './solid.js'
import {clamp,delta} from './race.js'
import {lineUp,trace} from './ferite.js'
import {ARMS} from './arms.js'
export const HELP={
 snap:.3,         // ampiezza in cui, appena miri, la visuale va sul nemico più vicino al centro (radianti)
 snapTime:.28,    // durata dell'aggancio
 stick:.075,      // vicino al bersaglio la visuale gira più piano
 slow:.42,        // di quanto
 follow:1.6,      // segue chi si muove, molto piano
 range:46
}
const at=(g,x,y,z)=>{const dx=x-g.x,dz=z-g.z,l=Math.hypot(dx,dz)||1;return {l,yaw:Math.atan2(dx,-dz),slope:(y-g.y)/l}}
export function assist(s,dt,i){
 s.grip=1;const g=s.gaze
 if(!s.aiming||!g){s.snapT=0;s.wasAim=false;s.over='';return}
 const flat=Math.hypot(g.dx,g.dz)||1e-3,yaw=Math.atan2(g.dx,-g.dz),slope=g.dy/flat,foe=[...s.stars?s.officers.filter(o=>o.active):[],...s.actors.filter(o=>o.foe&&!o.safe)],pad=!!i.stick
 // che cosa c'è nel mirino, dieci volte al secondo
 if((s.overT=(s.overT||0)-dt)<=0){s.overT=.1;const l=lineUp(s),q=trace(s,l.x,l.z,l.y0,l.a,l.sl,ARMS[s.arms.gun].range,.4);s.over=q.what==='corpo'?(foe.includes(q.who)?'nemico':'persona'):q.what==='auto'?'auto':''}
 if(!pad){s.wasAim=true;return}
 let best=null,score=1e9
 for(const o of [...foe,...s.peds]){
  if(o.down>0||!(o.x<9000))continue
  const d=Math.hypot(o.x-s.x,o.z-s.z);if(d>HELP.range||d<1)continue
  const t=at(g,o.x,ground(o.x,o.z)+1.28,o.z),e=delta(t.yaw,yaw),bad=foe.includes(o),q=Math.abs(e)+d*.002-(bad?.08:0)
  if(Math.abs(e)<HELP.snap&&q<score&&ray(s.x,s.z,(o.x-s.x)/d,(o.z-s.z)/d,d,false)>d-.8){score=q;best={o,e,bad,d,rise:t.slope-slope}}
 }
 if(!s.wasAim&&best?.bad){s.snapT=HELP.snapTime;s.snapOn=best.o}
 s.wasAim=true
 if(!best)return
 const near=Math.abs(best.e)<HELP.stick+.35/best.d;if(near)s.grip=HELP.slow
 const lock=s.snapT>0&&best.o===s.snapOn,k=lock?1-Math.exp(-dt*16):near&&best.bad?1-Math.exp(-dt*HELP.follow):0
 s.snapT=Math.max(0,(s.snapT||0)-dt)
 // la visuale sale e scende di circa un terzo di radiante per ogni unità di inclinazione
 if(k){s.look+=best.e*k;s.tilt=clamp((s.tilt||0)-best.rise/.325*k,-.61,1.3)}
}
