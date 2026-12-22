// Vista dalla sella: mani sulle manopole (la destra gira il gas), strumenti accesi, navigatore e specchietti veri.
import * as T from 'three'
import {texture} from './geo.js'
import {hands} from './mani.js'
import {mirrors} from './specchi.js'
import {navigator} from './navi.js'
import {FACES,round,hand,swing,engine,gearName} from './strumenti.js'
import {clamp,mix} from './race.js'
import {dayClock} from './light.js'
const F='"Barlow Condensed",Cond,Arial'
// grip = asse della manopola destra [x,y,z] e raggio; tft = schermo [x,y,z,largo,alto,inclinazione]; dials = strumenti tondi [x,y,z,raggio,tipo]; sat = navigatore sul manubrio;
// glass = specchi: del modello (box) o tondi/ovali costruiti (c,w,h); eye = occhi, down = quanto si guarda in basso
const SADDLE={
 vespa:{eye:[0,1.47,.42],down:1.75,grip:[.315,.94,-.26,.0175],dials:[[0,1.012,-.352,.046,'v',1.08]],sat:[0,1.085,-.44,.112,.068,.55],glass:{c:[.315,1.2,-.35],w:.098,h:.098,made:true},gloves:false},
 classica:{eye:[0,1.5,.3],down:1.7,grip:[.275,1.095,-.235,.0135],dials:[[-.056,1.1,-.475,.044,'v',.85],[.056,1.1,-.475,.044,'g',.85]],sat:[0,1.115,-.365,.112,.068,.8],glass:{c:[.3,1.222,-.259],w:.086,h:.088},gloves:false},
 nc:{eye:[0,1.53,.26],down:1.6,grip:[.245,1.125,-.262,.0155],tft:[0,1.215,-.455,.15,.086,.6],glass:{c:[.21,1.315,-.27],w:.082,h:.062,tilt:-.28},gloves:true},
 mt09:{eye:[0,1.51,.24],down:1.75,grip:[.292,1.073,-.285,.0165],tft:[0,1.098,-.462,.142,.084,.72],glass:{mesh:'specchio',box:[[.2,1.18,-.31],[.43,1.28,-.25]]},gloves:true},
 m1000:{eye:[0,1.33,.24],down:1.55,grip:[.295,.868,-.345,.02],tft:[0,1.022,-.47,.152,.09,.3],glass:{mesh:'specchio',box:[[.2,1.05,-.53],[.44,1.16,-.48]]},gloves:true}
}
/** scocca nera con bordo smussato e schermo acceso */
function tablet(w,h,map){
 const r=.009,W=w/2+.0075,H=h/2+.0075,s=new T.Shape(),q=new T.Group();s.moveTo(-W+r,-H);s.lineTo(W-r,-H);s.quadraticCurveTo(W,-H,W,-H+r);s.lineTo(W,H-r);s.quadraticCurveTo(W,H,W-r,H);s.lineTo(-W+r,H);s.quadraticCurveTo(-W,H,-W,H-r);s.lineTo(-W,-H+r);s.quadraticCurveTo(-W,-H,-W+r,-H)
 const shell=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:3}).translate(0,0,-.0167),new T.MeshStandardMaterial({color:0x0b0b0d,roughness:.32,metalness:.3}))
 const pic=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));pic.position.z=.0009;q.add(shell,pic);q.userData.pic=pic;return q
}
/** schermo della moto: giri in alto, marcia e velocità a sinistra, mappa a destra */
function panel(c,W,H,sim,o,rev,nav,fuel,km){
 const L=Math.round(W*.47),v=Math.round(Math.abs(sim.v)*3.6),two=n=>String(n).padStart(2,'0'),m=Math.floor(dayClock.t*1440);c.fillStyle='#04070d';c.fillRect(0,0,W,H)
 // barra dei giri con zona rossa
 const X=18,Y=16,B=W-36,N=48;for(let i=0;i<N;i++){const k=i/N,on=k<rev;c.fillStyle=on?k>.84?'#ff2a1c':k>.7?'#ffb020':'#e9f3ff':k>.84?'#4a1512':'#18202e';c.fillRect(X+B*k,Y,B/N-3,34+k*10)}
 c.fillStyle='#8ea3bf';c.font='600 22px '+F;c.textAlign='center';c.textBaseline='middle';for(let i=0;i<=14;i+=2)c.fillText(i,X+B*i/14*.985+6,76)
 c.fillStyle=rev>.86?'#ff3a24':'#ffffff';c.font='800 190px '+F;c.fillText(gearName(sim,o.gas),L*.2,H*.5);c.fillStyle='#fff';c.font='800 170px '+F;c.textAlign='right';c.fillText(v,L-14,H*.46);c.font='600 30px '+F;c.fillStyle='#8ea3bf';c.fillText('km/h',L-16,H*.67)
 c.fillStyle='#18202e';c.fillRect(18,H-92,L-36,14);c.fillStyle=fuel<.15?'#ff3b20':'#38d47a';c.fillRect(18,H-92,(L-36)*fuel,14);c.textAlign='left';c.font='600 28px '+F;c.fillStyle='#c9d6e6';c.fillText(two(Math.floor(m/60))+':'+two(m%60),18,H-44);c.fillStyle=o.crash||o.bad?'#ffb020':'#5fd0ff';c.fillText(o.crash||o.bad?'AVARIA':sim.boost?'RACE':'ROAD',L*.36,H-44);c.fillStyle='#c9d6e6';c.textAlign='right';c.fillText((o.odo+km/1000).toFixed(1)+' km',L-16,H-44)
 c.save();c.translate(L+6,96);nav(c,W-L-20,H-112,sim,{...o,speed:false});c.restore()
}
/** car = moto di rideMesh già caricata; ritorna un oggetto come quello dell'abitacolo */
export function saddle(car){
 const S=SADDLE[car.kind];if(!S)return null
 const body=car.bank,root=new T.Group();body.add(root);car.eye=S.eye;car.down=S.down
 const [gx,gy,gz,gr]=S.grip,grips=[-1,1].map(o=>{const hub=new T.Group(),turn=new T.Group();hub.position.set(o*gx,gy,gz);hub.rotation.z=o*Math.PI/2;hub.add(turn);root.add(hub);return {o,hub,turn,arm:hands(hub,turn,{R:0,rho:gr,w:0,phi:0,elbow:[.05,-.1,.34],eye:[S.eye[1]-gy,o*gx,S.eye[2]-gz],lay:[-.93,.2,-.22],thumb:[[.42,-.62,-.66],[.72,-.42,-.55],[.9,.05,-.42]],side:o})}})
 const lit=[],flat=(map,k=1)=>{const m=new T.MeshBasicMaterial({map,color:new T.Color(k,k,k)});m.userData.k=k;lit.push(m);return m},f=FACES[car.kind==='vespa'?'bianco':'classico'],chrome=new T.MeshStandardMaterial({color:0xd2d6da,metalness:1,roughness:.12}),black=new T.MeshStandardMaterial({color:0x111114,roughness:.45,metalness:.3})
 let scr=null,pic=null,sat=null;const needles=[]
 const mount=(o,[x,y,z,,,tilt])=>{o.position.set(x,y,z);o.rotation.x=-tilt;root.add(o)}
 if(S.tft){scr=texture(1024,592,()=>{});scr.anisotropy=8;const t=tablet(S.tft[3],S.tft[4],scr);pic=t.userData.pic;pic.material=flat(scr,1.05);mount(t,S.tft)}
 if(S.sat){sat=texture(640,388,()=>{});sat.anisotropy=8;const t=tablet(S.sat[3],S.sat[4],sat);t.userData.pic.material=flat(sat,1.05);const leg=new T.Mesh(new T.CylinderGeometry(.009,.012,.06,18),black);leg.position.set(0,-S.sat[4]*.35,-.03);leg.rotation.x=S.sat[5];t.add(leg);mount(t,S.sat)}
 for(const [x,y,z,r,type,tilt] of S.dials||[]){const map=texture(512,512,c=>type==='v'?round(c,512,f,car.kind==='vespa'?6:9,['km/h'],{step:20}):round(c,512,f,8,['GIRI/MIN','x 1000'],{red:.82}));map.anisotropy=8;const g=new T.Group(),can=new T.Mesh(new T.CylinderGeometry(r*1.07,r*.92,.045,40).rotateX(Math.PI/2),chrome);can.position.z=-.024;const face=new T.Mesh(new T.CircleGeometry(r,48),flat(map,.95)),rim=new T.Mesh(new T.TorusGeometry(r*1.02,r*.07,12,48),chrome),h=hand(r,f.hand);h.position.z=.003;const nut=new T.Mesh(new T.CylinderGeometry(r*.1,r*.11,.004,24).rotateX(Math.PI/2),black);nut.position.z=.0034;g.add(can,face,rim,h,nut);mount(g,[x,y,z,0,0,tilt]);needles.push([h,type])}
 // specchi
 const G=S.glass,src=G.mesh&&(()=>{let m=null;body.traverse(o=>{if(o.isMesh&&o.material.name===G.mesh)m=o});return m})(),flip=([a,b])=>[[-b[0],a[1],a[2]],[-a[0],b[1],b[2]]]
 if(G.made)for(const o of [-1,1]){const stem=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[o*.2,.965,-.3],[o*.215,1.03,-.325],[o*.27,1.12,-.345],[o*G.c[0],1.165,G.c[2]-.012]].map(p=>new T.Vector3(...p))),24,.0048,10),chrome),bowl=new T.Mesh(new T.SphereGeometry(G.w/2+.004,32,16,0,Math.PI*2,0,Math.PI/2).rotateX(-Math.PI/2),chrome);bowl.scale.z=.42;bowl.position.set(o*G.c[0],G.c[1],G.c[2]-.001);for(const m of [stem,bowl]){m.castShadow=true;body.add(m)}}
 const list=[-1,1].map(o=>{const c=G.c||[(G.box[0][0]+G.box[1][0])/2,(G.box[0][1]+G.box[1][1])/2,G.box[0][2]];return {mesh:src,box:G.mesh&&(o>0?G.box:flip(G.box)),pane:G.c&&{c:[o*G.c[0],G.c[1],G.c[2]],w:G.w,h:G.h,tilt:(G.tilt||0)*o},n:[-o*.05,.03,1],from:[o*(c[0]+.06),c[1],c[2]+.1],dir:[o*.1,-.05,1],fov:19,w:320,h:256,rim:.0034,steel:!S.gloves}})
 const glass=mirrors(body,list),rpm=engine(),nav=navigator();let rev=.1,next=0,step=0,km=0,twist=0
 return {hub:root,dash:{root},body,glass,cut:true,arms:{set look(k){for(const g of grips)g.arm.look=k},dress(tone,sleeve,woman){for(const g of grips){g.arm.dress(S.gloves?0x1b1b1e:tone,S.gloves?0x121215:sleeve,woman);if(S.gloves){g.arm.skin.roughness=.6;g.arm.skin.sheen=0}}}},
  tick({on,dt,sim,info}){
   twist+=((info.gas?1:0)-twist)*(1-Math.exp(-dt*9));grips[1].turn.rotation.y=-.42*twist
   for(const g of grips)for(const s of g.arm.sides)s.group.visible=s.arm.visible=on
   if(on)for(const g of grips)g.arm.tick();else glass.show(false)
   rev=rpm(sim,dt,info.gas);km+=Math.abs(sim.v)*dt;for(const [h,t] of needles)h.rotation.z=swing(t==='v'?clamp(Math.abs(sim.v)*3.6/(car.kind==='vespa'?120:180),0,1):rev)
   for(const m of lit)m.color.setScalar(m.userData.k*mix(.85,1.1,info.night||0))
   if((on||info.near)&&(next-=dt)<=0){next=on?.034:.25;const fuel=(sim.fuel??100)/100;if(scr){panel(scr.image.getContext('2d'),1024,592,sim,info,rev,nav,fuel,km);scr.needsUpdate=true}else if(sat){nav(sat.image.getContext('2d'),640,388,sim,info);sat.needsUpdate=true}}
  }}
}
