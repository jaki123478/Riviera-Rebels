// Barche in navigazione nel golfo: scafi disegnati in natanti.js, chi le guida, scia e lampeggianti della motovedetta.
import * as T from 'three'
import {yard} from './cantiere.js'
import {materiali,motoscafo,gommone,motovedetta} from './natanti.js'
import {vela} from './boats.js'
import {nave} from './mare.js'
import {marinaio} from './guidatori.js'
import {rideMesh,float,wake} from './rideshop.js'
import {glowMap} from './geo.js'
import {RIDES} from './rides.js'
let M=null;const fatti={},SCAFI={classico:motoscafo,gommone,motovedetta}
/** scafo montato una volta sola per tipo; le parti mobili (timone, radar) sono gruppi con il loro perno */
export function scafo(kind){
 const base=fatti[kind]??=(()=>{
  M??=materiali();const B=yard(),g=new T.Group(),mobili=SCAFI[kind]((m,o,...q)=>B.put('scafo',m,o,...q),M)||{}
  for(const [n,{pieces}] of Object.entries(mobili))for(const [m,o,...q] of pieces)B.put(n,m,o,...q)
  const zone={scafo:g};for(const [n,{pivot}] of Object.entries(mobili)){zone[n]=new T.Group();zone[n].name=n;zone[n].position.set(...pivot);g.add(zone[n])}
  for(const [z,m] of B.close(1))zone[z].add(m);return g
 })()
 return base.clone(true)
}
const GENTE={classico:['male_adult_02','female_adult_01'],gommone:['male_adult_01'],motoscafo:['male_adult_03','female_adult_02'],vela:['male_adult_02']}
/** crea la flotta: aggiorna(sim, dt, tempo, telecamera) a ogni fotogramma */
export function flotta(scene,look){
 const B=[],scie=[0,1,2].map(()=>wake(scene))
 const nuova=q=>{
  let c
  if(q.kind==='vela'){const root=new T.Group();root.add(vela());c={root,kind:'vela'}}
  else if(q.kind==='motovedetta'){const root=new T.Group();root.add(scafo('motovedetta'));c={root,kind:'motovedetta',radar:root.getObjectByName('radar')};c.luci=[-1,1].map(s=>{const l=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0x2f6bff,blending:T.AdditiveBlending,depthWrite:false}));l.position.set(s*.75,3.72,-.7);l.visible=false;root.add(l);return l})}
  else c=rideMesh(q.kind)
  const posti=q.kind==='vela'?[[.8,1.12,3.9]]:RIDES[q.kind]?[RIDES[q.kind].rider,...(RIDES[q.kind].amico?[RIDES[q.kind].amico]:[])]:[]
  c.gente=posti.map(([x,y,z],i)=>{const m=marinaio(look(q.id*3+i),q.kind!=='vela'&&!i);m.position.set(x,y-.4,z);(c.bank||c.root).add(m);return m})
  scene.add(c.root);return c
 }
 return (s,dt,t,cam)=>{
  let n=0;const vicine=[]
  for(const q of s?.golfo||[]){
   const d=Math.hypot(q.x-cam.x,q.z-cam.z);let c=B[q.id]
   if(d>620){if(c)c.root.visible=false;continue}
   c??=B[q.id]=nuova(q);c.root.visible=true
   c.sink=nave(q.kind).sink??c.sink;float(c,q.x,q.z,q.a,t);c.drive?.(q.v,q.turn,false,false,false,dt)
   if(q.kind==='vela'){c.lean=(c.lean||.1)+((.13+q.turn*.1)-(c.lean||.1))*Math.min(1,dt*.7);c.root.rotation.z+=c.lean}
   if(q.kind==='motovedetta'){c.root.rotation.z-=q.turn*Math.min(1,q.v/14)*.11;c.root.rotation.x+=Math.min(1,q.v/20)*.045;if(c.radar)c.radar.rotation.y=t*2.2
    c.luci.forEach((l,i)=>{const k=Math.sin(t*15+i*3.1);l.visible=!!q.caccia&&k>0;l.scale.setScalar(1.2+k*1.6)})}
   for(const m of c.gente){m.visible=d<170;if(m.visible)m.userData.fill()}
   if(d<330&&q.v>1.5)vicine.push([d,q])
  }
  vicine.sort((a,b)=>a[0]-b[0])
  for(const w of scie){const q=vicine[n++]?.[1];if(w.di!==q?.id){w.di=q?.id;w(false,0,0,0,0,1,1,t,99)}if(q)w(true,q.x,q.z,q.a,q.v,q.hw,q.hl,t,dt);else w(false,0,0,0,0,1,1,t,dt)}
 }
}
