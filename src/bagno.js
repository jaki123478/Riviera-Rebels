// Quello che si vede attorno a chi nuota: cerchi sull'acqua, spruzzi, schiuma dei piedi e gocce che cadono a chi è appena uscito. La logica è in nuoto.js.
import * as T from 'three'
import {glowMap} from './geo.js'
const anello=()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(const [r,l,a] of [[56,5,.5],[46,3,.24],[34,2,.12]]){g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=l;g.filter='blur(1.6px)';g.beginPath();g.arc(64,64,r,0,7);g.stroke()}return new T.CanvasTexture(c)}
/** crea gli effetti nella scena; il ritorno va chiamato a ogni fotogramma con chi gioca */
export function bagno(scene){
 const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);let tex=null
 const cerchi=Array.from({length:22},()=>({m:null,t:9,d:1,r:1,w:null,f:0}))
 const gocce=Array.from({length:70},()=>({s:null,t:0,d:1,v:new T.Vector3(),y:0,k:.1,peso:9}))
 const cerchio=(x,z,w,r=1.1,d=1.5,f=.6)=>{const c=cerchi.find(c=>c.t>=c.d);if(!c)return;if(!c.m){c.m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex??=anello(),transparent:true,depthWrite:false,color:0xeaf6f8}));c.m.renderOrder=4;c.m.userData.noAO=true;scene.add(c.m)}Object.assign(c,{t:0,d,r,w,f});c.m.position.set(x,w.sup(x,z)+.02,z);c.m.rotation.y=Math.random()*6}
 const goccia=(x,y,z,vx,vy,vz,k=.1,d=.7,fino=-99,f=.55)=>{const g=gocce.find(g=>g.t<=0);if(!g)return;if(!g.s){g.s=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:0xe6f3f7,transparent:true,depthWrite:false}));g.s.userData.noAO=true;g.s.renderOrder=5;scene.add(g.s)}g.s.position.set(x,y,z);g.v.set(vx,vy,vz);Object.assign(g,{t:d,d,k,y:fino,f})}
 const R=()=>Math.random()-.5,colore=new T.Color();let passi=0,bolle=0,scia=0,sgoccia=0,colpi=0
 return function(sim,dt,notte=0){
  colore.setHex(0xe6f3f7).multiplyScalar(1-.72*notte)
  for(const c of cerchi)if(c.m){c.t+=dt;const k=c.t/c.d;c.m.visible=k<1;if(k<1){const s=c.r*(.25+1.75*Math.sqrt(k));c.m.scale.set(s,1,s);c.m.position.y=c.w.sup(c.m.position.x,c.m.position.z)+.02;c.m.material.opacity=c.f*(1-k)**1.4;c.m.material.color.copy(colore)}}
  for(const g of gocce)if(g.s){if(g.t<=0){g.s.visible=false;continue}g.t-=dt;g.v.y-=9*dt;g.s.position.addScaledVector(g.v,dt);const k=g.t/g.d;g.s.visible=true;g.s.scale.setScalar(g.k*(1.5-.5*k));g.s.material.opacity=g.f*k;g.s.material.color.copy(colore);if(g.s.position.y<g.y)g.t=0}
  if(!sim||dt<=0)return
  const n=sim.nuoto,fx=Math.sin(sim.a),fz=-Math.cos(sim.a)
  if(n){
   const w=n.w,sup=w.sup(sim.x,sim.z)
   if(n.tonfo){const k=n.tonfo;n.tonfo=0;for(let i=0;i<14+26*k;i++){const a=Math.random()*6.28,v=.5+Math.random()*1.7*k;goccia(sim.x+Math.cos(a)*.25,sup+.05,sim.z+Math.sin(a)*.25,Math.cos(a)*v+fx*.5,1.6+Math.random()*3.6*k,Math.sin(a)*v+fz*.5,.12+Math.random()*.24,.55+Math.random()*.5,sup-.05,.7)}for(let i=0;i<3;i++)cerchio(sim.x+R()*.3,sim.z+R()*.3,w,1.6+i*.8,1.5+i*.5,.8);bolle=.9}
   if(n.fase==='esce'){if(Math.random()<dt*40)goccia(sim.x+R()*.4,n.y+R()*.5,sim.z+R()*.4,0,-.4,0,.06,.6,sup,.6);return}
   if(n.aria)return
   if(bolle>0){bolle-=dt;if(Math.random()<dt*26)cerchio(sim.x+R(),sim.z+R(),w,.7,.9,.5)}
   const in_=n.y>sup-.5
   if(in_&&(scia-=dt)<0){scia=n.v>.4?.3:.75;cerchio(sim.x+fx*(n.h>.5?.55:0),sim.z+fz*(n.h>.5?.55:0),w,n.v>.4?1.1:.95,n.v>.4?1.5:1.9,n.v>.4?.42:.3)}
   // piedi che battono e mani che entrano
   if(in_&&n.stile==='crawl'&&Math.random()<dt*34)goccia(sim.x-fx*.95+R()*.35,sup+.03,sim.z-fz*.95+R()*.35,-fx*.4+R()*.6,.8+Math.random()*1.3,-fz*.4+R()*.6,.1+Math.random()*.16,.45,sup-.05,.6)
   if(in_&&(n.colpi||0)!==colpi){colpi=n.colpi||0;const s=n.stile==='crawl'?(colpi%2?1:-1)*.22:0,x=sim.x+fx*.85-fz*s,z=sim.z+fz*.85+fx*s;cerchio(x,z,w,.9,1.1,.55);for(let i=0;i<(n.stile==='crawl'?6:4);i++)goccia(x+R()*.25,sup+.04,z+R()*.25,fx*.7+R()*.8,.6+Math.random()*1.1,fz*.7+R()*.8,.08+Math.random()*.1,.4,sup-.05,.6)}
   return
  }
  // cammina nell'acqua bassa: un cerchio e due schizzi a ogni passo
  if(sim.guado>.02&&sim.acquaQui){passi+=(sim.walk||0)*dt;if(passi>.62){passi=0;const w=sim.acquaQui,sup=w.sup(sim.x,sim.z);cerchio(sim.x,sim.z,w,.8,1.2,.5);if(sim.walk>1)for(let i=0;i<(sim.walk>3?9:3);i++)goccia(sim.x+R()*.3,sup+.03,sim.z+R()*.3,fx*sim.walk*.35+R(),.7+Math.random()*sim.walk*.32,fz*sim.walk*.35+R(),.08+Math.random()*.12,.45,sup-.05,.6)}}
  // appena fuori dall'acqua i vestiti gocciolano
  else if(sim.bagnato>.82&&sim.parked&&(sgoccia-=dt)<0){sgoccia=.05+(1-sim.bagnato)*.9;const y=sim.quotaPiedi??0;goccia(sim.x+R()*.45,y+.35+Math.random()*.9,sim.z+R()*.35,0,-.3,0,.045,.5,y,.6)}
 }
}
