import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {texture} from './geo.js'
import {gear} from './race.js'

export function interior(){
 const cab=new T.Scene(),lens=new T.PerspectiveCamera(60,1,.03,4),wheel=new T.Group()
 const mat=(color,r=.56,m=.1)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m})
 const black=mat(0x141622),rim=mat(0x090b12),alloy=mat(0x8e96a4,.23,.58),orange=mat(0xff6218,.42,.08),navy=mat(0x162b58,.72,.05),cuff=mat(0x0f182e,.86,0),cream=mat(0xffeed8)
 const skin=mat(0xd59b78,.62,.02),knuckle=mat(0xc38664,.66,.02),nail=mat(0xe7bca2,.38,.05)
 function part(parent,geo,material,x,y,z){
  const piece=new T.Mesh(geo,material)
  piece.position.set(x,y,z);parent.add(piece);return piece
 }
 const box=(o,x,y,z,w,h,d,m,r=.012)=>part(o,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 const light=new T.DirectionalLight(0xffbe7d,2.45)
 light.position.set(1,2,-1)
 cab.add(light,new T.HemisphereLight(0xffecdf,0x6e7396,1.68),wheel)
 box(cab,0,-.415,-.97,2.42,.37,.31,black,.046)
 box(cab,0,-.299,-1.23,2.27,.1,.79,cream,.027)
 box(cab,0,-.328,-.789,2.42,.012,.04,orange)
 box(cab,0,-.303,-.88,.54,.265,.245,rim,.052)
 for(const k of [-1,1]){
  box(cab,k*.49,-.289,-.781,.272,.096,.043,black)
  for(let j=0;j<5;j++)box(cab,k*.49,-.319+j*.014,-.754,.248,.007,.012,alloy,.002)
 }
 const pillars=[-1,1].map(k=>{
  const mesh=box(cab,k*.84,.092,-.948,.107,1.32,.081,black,.032)
  mesh.rotation.z=k*.34
  return mesh
 })
 const hud=texture(768,256,()=>{}),ctx=hud.image.getContext('2d')
 part(cab,new T.PlaneGeometry(.446,.15),new T.MeshBasicMaterial({map:hud}),0,-.266,-.744)
 wheel.position.set(0,-.266,-.591)
 part(wheel,new T.TorusGeometry(.164,.019,18,84),rim,0,0,0)
 part(wheel,new T.TorusGeometry(.145,.0018,8,82),orange,0,0,.005)
 for(let i=0;i<3;i++){
  const a=[0,Math.PI,Math.PI*1.5][i]
  box(wheel,.092*Math.cos(a),.092*Math.sin(a),0,.136,.035,.02,alloy).rotation.z=a
  box(wheel,.082*Math.cos(a),.082*Math.sin(a),.014,.102,.018,.009,black).rotation.z=a
 }
 box(wheel,0,0,.024,.126,.092,.047,black,.023)
 const badge=texture(128,96,c=>{
  c.fillStyle='#101322';c.fillRect(0,0,128,96)
  c.fillStyle='#ff6218';c.fillRect(14,76,100,7)
  c.fillStyle='#fff5da';c.font='italic 900 54px Cond,Arial';c.textAlign='center';c.fillText('07',64,62)
 })
 part(wheel,new T.PlaneGeometry(.082,.058),new T.MeshBasicMaterial({map:badge}),0,0,.049)
 box(wheel,0,.164,0,.012,.041,.04,orange)
 const fill=new T.DirectionalLight(0xffe1cc,1.35)
 fill.position.set(-2,3,3);cab.add(fill)
 const ball=new T.SphereGeometry(1,22,16)
 const hands=[]
 for(const k of [-1,1]){
  const h=new T.Group();wheel.add(h);h.position.set(k*.154,.054,0);h.rotation.z=k*.32
  h.scale.set(k*.001,.001,.001)
  function oval(x,y,z,a,b,c,m,r=0){
   const mesh=part(h,ball,m,x,y,z)
   mesh.scale.set(a,b,c);mesh.rotation.z=r;return mesh
  }
  function line(points,r,m){
   const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
   return part(h,new T.TubeGeometry(curve,22,r,10,false),m,0,0,0)
  }
  // Natural palm, metacarpals and wrist
  oval(7,-6,24,25,41,14,skin,.19)
  oval(2,-26,33,24,33,16,skin,.14)
  oval(12,-10,33,16,28,10,knuckle,.16)
  // Four individual sculpted fingers wrapping the rim with knuckles & fingernails
  for(let j=0;j<4;j++){
   const y=30-18.5*j,x=-y*y/340,r=[9.2,9.8,9.1,8.0][j]
   line([[x+6,y-5,28],[x+20,y,19],[x+25,y,1],[x+16,y,-18],[x-3,y,-24],[x-15,y,-14]],r,skin)
   oval(x+19,y,23,r*1.05,r*.96,r*.95,knuckle)
   oval(x+24,y,2,r*.96,r*.9,r*.9,knuckle)
   oval(x-14,y,-13,r*.82,r*.78,r*.82,skin)
   oval(x-15,y,-17,r*.55,r*.62,2.2,nail)
  }
  // Opposable thumb with joints and nail
  line([[-6,-29,29],[-16,-6,24],[-22,13,15],[-23,28,5],[-18,37,-4]],10.8,skin)
  oval(-16,-5,25,11,11,10,knuckle)
  oval(-18,37,-4,9.5,10.5,9.5,skin)
  oval(-21,38,-2,4.2,6.8,2.2,nail,.25)
  // Ribbed dark-navy racing cuff + royal-blue & orange 07 suit sleeve with white piping
  oval(2,-47,43,36,23,37,cuff).rotation.x=-.58
  line([[3,-42,40],[1,-62,53],[-2,-98,80],[-12,-165,132]],32,navy)
  line([[22,-48,46],[21,-70,60],[18,-106,87],[9,-168,136]],11.5,orange)
  line([[14,-47,54],[13,-69,68],[10,-105,94],[1,-167,142]],2.2,cream)
  hands.push(h)
 }
 function instrument(sim){
  const v=sim.v,boost=sim.boost
  const [g,rpm]=gear(Math.abs(v))
  ctx.fillStyle='#080a17';ctx.fillRect(0,0,768,256)
  ctx.textAlign='center'
  for(let i=0;i<43;i++){
   ctx.fillStyle=i/43<rpm?(i>33?'#ff5126':'#52f2e2'):'#1e2136'
   ctx.fillRect(20+i*17,28,13,28)
  }
  ctx.fillStyle='#fff1d6';ctx.font='italic 900 112px Cond'
  ctx.fillText(Math.round(Math.abs(v)*3.6),384,156)
  ctx.font='700 34px Cond';ctx.fillText('KM/H',384,198)
  ctx.fillStyle='#ff6839';ctx.font='italic 900 40px Cond';ctx.fillText(v<0?'R':'M '+g,108,118)
  ctx.fillStyle=boost?'#62fff4':sim.stars?'#ff4e3a':'#7ca6ff'
  ctx.font='700 32px Cond'
  ctx.fillText(boost?'NITRO 07':sim.stars?'★'.repeat(Math.min(7,sim.stars)):(sim.spec?.name||'RIVA 07').slice(0,10).toUpperCase(),640,118)
  ctx.fillStyle='#1b2238';ctx.fillRect(545,148,186,16)
  ctx.fillStyle='#ff7b29';ctx.fillRect(545,148,Math.round(186*(sim.nitro??1)),16)
  hud.needsUpdate=true
 }
 return function(renderer,sim){
  lens.aspect=renderer.domElement.width/renderer.domElement.height
  lens.fov=lens.aspect<1?75:60;lens.updateProjectionMatrix()
  pillars.forEach((m,i)=>m.position.x=(i?1:-1)*lens.aspect*.436)
  wheel.rotation.z=-sim.turn*.97
  wheel.position.y=-.259+.0012*Math.sin(sim.time*37)
  hands.forEach((h,i)=>{h.rotation.x=.04*Math.sin(sim.turn*(i?1:-1))})
  instrument(sim)
  renderer.autoClear=false;renderer.clearDepth();renderer.render(cab,lens);renderer.autoClear=true
 }
}
