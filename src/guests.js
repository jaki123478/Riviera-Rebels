// Disegna quello che arriva dagli altri giocatori: passanti, agenti, volanti, elicotteri, posti di blocco e i nomi sopra la testa.
import * as T from 'three'
import {human} from './human.js'
import {STREET,SQUAD} from './people.js'
import {texture} from './geo.js'
import {patrol} from './shopcar.js'
import {CC} from './carabinieri.js'
import {lamps} from './fari.js'
import {policeHeli,barriers} from './rideshop.js'
/** ground(x,z) = altezza del terreno, seat(root,x,z,a) = appoggia un'auto */
export function guestWorld(scene,ground,seat){
 const pools={ped:{},cop:[],cc:[],off:{},heli:[]},blocks=new Map(),tags=new Map()
 const take=(list,make)=>{let m=list.find(m=>!m.used);if(!m){m=make();scene.add(m.root);list.push(m)}m.used=true;m.root.visible=true;return m}
 const all=()=>[...Object.values(pools.ped).flat(),...pools.cop,...pools.cc,...Object.values(pools.off).flat(),...pools.heli]
 function tag(n,text,x,y,z,cam){
  let s=tags.get(n);if(s?.text!==text){
   if(s){scene.remove(s);s.material.map.dispose();s.material.dispose()}
   const map=texture(512,96,c=>{c.font='800 54px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=10;c.strokeStyle='#000c';c.strokeText(text,256,50,490);c.fillStyle='#fff';c.fillText(text,256,50,490)})
   s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false,sizeAttenuation:true,toneMapped:false}));s.text=text;s.userData.noAO=true;s.renderOrder=20;scene.add(s);tags.set(n,s)
  }
  const d=Math.hypot(x-cam.x,z-cam.z),k=Math.max(1.3,d*.27);s.visible=d<130;s.material.opacity=Math.min(1,(130-d)/40);s.scale.set(k,k*96/512,1);s.position.set(x,y+.1*k,z);s.used=true
 }
 return (sim,time,dt,cam,glow)=>{
  for(const m of all()){m.used=false;m.root.visible=false}
  for(const s of tags.values())s.used=false
  const seen=new Set()
  for(const g of sim?.share?.guests.values()||[]){
   const close=o=>Math.hypot(o.x-cam.x,o.z-cam.z)<150
   for(const o of g.peds)if(close(o)){const k=o.look%STREET.length,m=take(pools.ped[k]??=[],()=>human(null,.97+(k*7%5)*.015,STREET[k]));m.style.fall=o.down?1:0;m.style.hands=o.hands&&!o.down?1:0;m.pose(o.x,o.z,o.a,o.down?0:o.walk,o.down?Math.max(.001,o.y):0,dt,0)}
   for(const o of g.officers)if(close(o)){const i=o.id%SQUAD.length,m=take(pools.off[i]??=[],()=>{const [k,c=null,q=1]=SQUAD[i];return human(c,1,k,q)});Object.assign(m.style,{gun:'nove',armed:o.segno?0:1,paletta:o.segno<4?o.segno|0:0,fall:o.down?1:0,aim:o.down||o.walk||o.segno?0:1,recoil:Math.max(0,(o.fire||0)/.07)});m.pose(o.x,o.z,o.a,o.down?0:o.walk,0,dt,0)}
   for(const c of g.cops)if(Math.hypot(c.x-cam.x,c.z-cam.z)<240){const cc=CC.has(c.id),m=take(cc?pools.cc:pools.cop,()=>patrol(cc));seat(m.root,c.x,c.z,c.a,c.v);m.flash(time+c.id*.3,c.v,0,dt,false)
    const buio=glow>.35;(m.glow??=lamps(m.root,m.kind)).set({head:buio?.9:.35,tail:buio?1:0,brake:c.v<(m.prima??0)-.03||Math.abs(c.v)<.3});m.prima=(m.prima??c.v)+(c.v-(m.prima??c.v))*Math.min(1,dt*8)}
   for(const h of g.helis)take(pools.heli,policeHeli).update(time+h.id,h.x,h.y+ground(h.hx,h.hz),h.z,-h.a,h.hx,ground(h.hx,h.hz),h.hz,glow)
   if(g.block||blocks.has(g.n)){if(!blocks.has(g.n))blocks.set(g.n,barriers(scene));blocks.get(g.n)(g.block,ground);seen.add(g.n)}
  }
  for(const [n,b] of blocks)if(!seen.has(n))b(null,ground)
  if(sim?.share)for(const p of sim.share.players){const g=sim.share.guests.get(p.n);if(!g)continue;const x=p.foot?p.sx??p.px:p.X,z=p.foot?p.sz??p.pz:p.Z;tag(p.n,(p.mic===2?'))) ':'')+(p.nick||g.nick)+(g.stars?' '+'★'.repeat(Math.min(7,g.stars)):''),x,ground(x,z)+(p.foot?2.05:2),z,cam)}
  for(const s of tags.values())if(!s.used)s.visible=false
 }
}
