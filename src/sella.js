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
 xdiavel:{eye:[0,1.44,.34],down:1.7,grip:[.41,1.062,-.19,.0165],su:1,tft:[0,1,-.302,.108,.058,.86],glass:{c:[.447,1.232,-.193],w:.165,h:.085},gloves:true},
 roadking:{eye:[0,1.46,.3],down:1.62,grip:[.375,1.075,-.29,.0185],dials:[[0,1.012,-.312,.056,'v',1.0]],face:'nero',glass:{c:[.355,1.292,-.332],w:.15,h:.1},gloves:true},
 hdfxt:{eye:[0,1.47,.34],down:1.7,grip:[.345,1.18,-.14,.0175],dials:[[-.013,1.043,-.2,.056,'v',1.05]],face:'classico',glass:{c:[.36,1.306,-.222],w:.12,h:.07},gloves:true},
 fatboy:{eye:[0,1.45,.32],down:1.7,grip:[.42,1.04,-.19,.0175],dials:[[0,.985,-.255,.055,'v',.98]],face:'nero',glass:{c:[.48,1.165,-.2],w:.11,h:.085},gloves:true},
 cb750:{eye:[0,1.6,.24],down:1.75,grip:[.33,1.085,-.32,.0155],su:1,dials:[[-.108,1.158,-.503,.053,'v',.86],[.072,1.158,-.503,.053,'g',.86]],glass:{c:[.416,1.3,-.288],w:.115,h:.115},gloves:false},
 supersport:{eye:[0,1.43,.2],down:1.6,grip:[.325,.94,-.385,.0165],tft:[0,.99,-.628,.122,.062,.42],glass:{c:[.35,1.066,-.592],w:.135,h:.07},gloves:true},
 gsxr:{eye:[0,1.38,.22],down:1.62,grip:[.31,.845,-.355,.0165],dials:[[-.013,.93,-.603,.047,'g',.42]],tft:[.07,.93,-.6,.062,.038,.42],glass:{c:[.325,1.052,-.565],w:.12,h:.072},gloves:true},
 panigale:{eye:[0,1.37,.2],down:1.6,grip:[.31,.845,-.435,.0165],tft:[0,.945,-.655,.128,.072,.4],glass:{c:[.305,1.08,-.612],w:.098,h:.06},gloves:true},
 r3:{eye:[0,1.4,.2],down:1.62,grip:[.31,.955,-.335,.0165],dials:[[-.057,.968,-.603,.043,'g',.45]],tft:[.045,.968,-.603,.108,.06,.45],glass:{c:[.305,1.08,-.572],w:.1,h:.06},gloves:true},
 desmo:{eye:[0,1.27,.06],down:1.6,grip:[.3,.765,-.555,.0165],tft:[0,.885,-.715,.14,.078,.5],gloves:true},
 monster:{eye:[0,1.49,.24],down:1.72,grip:[.34,.985,-.36,.0165],su:1,tft:[0,1.022,-.505,.112,.064,.7],gloves:true},
 africa:{eye:[0,1.62,.22],down:1.65,grip:[.35,1.19,-.24,.0175],tft:[0,1.215,-.445,.155,.088,.62],gloves:true},
 h2r:{eye:[0,1.37,.16],down:1.6,grip:[.32,.815,-.475,.0165],dials:[[-.01,.95,-.63,.044,'g',.45]],tft:[.062,.95,-.627,.06,.036,.45],gloves:true},
 m1000:{eye:[0,1.33,.24],down:1.55,grip:[.295,.868,-.345,.02],tft:[0,1.022,-.47,.152,.09,.3],glass:{mesh:'specchio',box:[[.2,1.05,-.53],[.44,1.16,-.48]]},gloves:true}
}
// direzione vera di ogni manopola, misurata sul modello: quanto torna indietro e quanto scende verso l'esterno (radianti), e correzione del centro
const ASSE={vespa:[.43,-.11],classica:[.5,0],nc:[.354,.091,.0047,-.0097],mt09:[.267,0,0,-.0054],xdiavel:[.387,0,.0053,-.001],roadking:[.578,-.207,.0045,.001],hdfxt:[.5,-.08],fatboy:[.6,-.15],cb750:[.468,.008,0,.012],supersport:[.462,-.152,.0047,.0154],gsxr:[.525,-.329,-.0015,.006],panigale:[.448,-.251,.0105,-.004],r3:[.4,-.25],desmo:[.438,-.369,-.005,-.0056],monster:[.25,0],africa:[.3,0],h2r:[.429,-.34],m1000:[.488,-.266,.006,-.0124]}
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
/** strumenti della moto: schermo o quadranti con le lancette, che si accendono con la spazzata d'avviamento */
export function quadro(car){
 const S=SADDLE[car.kind],body=car.bank,root=new T.Group();if(!S)return null;(S.su&&car.bars||body).add(root)
 const classe=S.face||(car.kind==='vespa'?'bianco':'classico'),fondo=/roadking|hdfxt|fatboy/.test(car.kind)?200:car.kind==='vespa'?120:car.kind==='cb750'?220:180
 const lit=[],flat=(map,k=1)=>{const m=new T.MeshBasicMaterial({map,color:new T.Color(k,k,k)});m.userData.k=k;lit.push(m);return m},f=FACES[classe],chrome=new T.MeshStandardMaterial({color:0xd2d6da,metalness:1,roughness:.12}),black=new T.MeshStandardMaterial({color:0x111114,roughness:.45,metalness:.3})
 let scr=null,pic=null,sat=null;const needles=[]
 const mount=(o,[x,y,z,,,tilt])=>{o.position.set(x,y,z);o.rotation.x=-tilt;root.add(o)}
 if(S.tft){scr=texture(1024,592,()=>{});scr.anisotropy=8;const t=tablet(S.tft[3],S.tft[4],scr);pic=t.userData.pic;pic.material=flat(scr,1.05);mount(t,S.tft)}
 if(S.sat){sat=texture(640,388,()=>{});sat.anisotropy=8;const t=tablet(S.sat[3],S.sat[4],sat);t.userData.pic.material=flat(sat,1.05);const leg=new T.Mesh(new T.CylinderGeometry(.009,.012,.06,18),black);leg.position.set(0,-S.sat[4]*.35,-.03);leg.rotation.x=S.sat[5];t.add(leg);mount(t,S.sat)}
 for(const [x,y,z,r,type,tilt] of S.dials||[]){const map=texture(512,512,c=>type==='v'?round(c,512,f,fondo===200?10:fondo===220?11:fondo/20,['km/h'],{step:20}):round(c,512,f,/gsxr|h2r|r3/.test(car.kind)?14:car.kind==='cb750'?11:8,['GIRI/MIN','x 1000'],{red:.84}));map.anisotropy=8;const g=new T.Group(),can=new T.Mesh(new T.CylinderGeometry(r*1.07,r*.92,.045,40).rotateX(Math.PI/2),chrome);can.position.z=-.024;const face=new T.Mesh(new T.CircleGeometry(r,48),flat(map,.95)),rim=new T.Mesh(new T.TorusGeometry(r*1.02,r*.07,12,48),chrome),h=hand(r,f.hand);h.position.z=.003;const nut=new T.Mesh(new T.CylinderGeometry(r*.1,r*.11,.004,24).rotateX(Math.PI/2),black);nut.position.z=.0034;g.add(can,face,rim,h,nut);mount(g,[x,y,z,0,0,tilt]);needles.push([h,type])}
 const rpm=engine(),nav=navigator();let next=0,km=0,rev=.1
 return {tick({dt,sim,info,on}){
  const own=car.rev!=null&&car.ign>0;rev=own?car.rev:rpm(sim,dt,info.gas);const w=own?car.sweep||0:0;km+=Math.abs(sim.v)*dt;for(const [h,t] of needles)h.rotation.z=swing(Math.max(w,t==='v'?clamp(Math.abs(sim.v)*3.6/fondo,0,1):rev))
  const vivo=!own||car.ign>.12;for(const m of lit)m.color.setScalar(m.userData.k*mix(.85,1.1,info.night||0)*(vivo?1:.12))
  if((on||info.near)&&(next-=dt)<=0){next=on?.034:.12;const fuel=(sim.fuel??100)/100;if(scr){panel(scr.image.getContext('2d'),1024,592,sim,info,Math.max(rev,w),nav,fuel,km);scr.needsUpdate=true}else if(sat){nav(sat.image.getContext('2d'),640,388,sim,info);sat.needsUpdate=true}}
 },dark(){for(const m of lit)m.color.setScalar(m.userData.k*.1);for(const [h] of needles)h.rotation.z=swing(0)}}
}
/** car = moto di rideMesh già caricata; ritorna un oggetto come quello dell'abitacolo */
export function saddle(car){
 const S=SADDLE[car.kind];if(!S)return null
 const body=car.bank,root=new T.Group();body.add(root);car.eye=S.eye;car.down=S.down
 const chrome=new T.MeshStandardMaterial({color:0xd2d6da,metalness:1,roughness:.12}),dash=quadro(car),posto=car.bars&&!car.fissa?car.bars:body
 const [gx,gy,gz,gr]=S.grip,grips=[-1,1].map(o=>{const hub=new T.Group(),turn=new T.Group();const [yw=0,pt=0,dy=0,dz=0]=ASSE[car.kind]||[],V3=(x,y,z)=>new T.Vector3(x,y,z),Q=new T.Quaternion().setFromUnitVectors(V3(o,0,0),V3(o*Math.cos(pt)*Math.cos(yw),Math.sin(pt),Math.cos(pt)*Math.sin(yw))).multiply(new T.Quaternion().setFromAxisAngle(V3(0,0,1),o*Math.PI/2)),el=V3(o*.13,.03,.33).applyQuaternion(Q.clone().invert());hub.position.set(o*gx,gy+dy,gz+dz);hub.quaternion.copy(Q);hub.add(turn);(car.bars||root).add(hub);return {o,hub,turn,arm:hands(hub,turn,{R:0,rho:gr,w:0,phi:0,elbow:[o*el.x,el.y,el.z],glove:!!S.gloves,wrap:true,spalla:V3(o*(.19-gx),S.eye[1]-.27-gy-dy,S.eye[2]+.07-gz-dz).applyQuaternion(Q.clone().invert()).toArray(),eye:[S.eye[1]-gy,o*gx,S.eye[2]-gz],lay:[-.93,.2,-.22],thumb:[[.42,-.62,-.66],[.72,-.42,-.55],[.9,.05,-.42]],side:o})}})
 // specchi
 const G=S.glass||{},src=G.mesh&&(()=>{let m=null;body.traverse(o=>{if(o.isMesh&&o.material.name===G.mesh)m=o});return m})(),flip=([a,b])=>[[-b[0],a[1],a[2]],[-a[0],b[1],b[2]]]
 if(G.made)for(const o of [-1,1]){const stem=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[o*.2,.965,-.3],[o*.215,1.03,-.325],[o*.27,1.12,-.345],[o*G.c[0],1.165,G.c[2]-.012]].map(p=>new T.Vector3(...p))),24,.0048,10),chrome),bowl=new T.Mesh(new T.SphereGeometry(G.w/2+.004,32,16,0,Math.PI*2,0,Math.PI/2).rotateX(-Math.PI/2),chrome);bowl.scale.z=.42;bowl.position.set(o*G.c[0],G.c[1],G.c[2]-.001);for(const m of [stem,bowl]){m.castShadow=true;body.add(m)}}
 const list=!S.glass?[]:[-1,1].map(o=>{const c=G.c||[(G.box[0][0]+G.box[1][0])/2,(G.box[0][1]+G.box[1][1])/2,G.box[0][2]];return {mesh:src,box:G.mesh&&(o>0?G.box:flip(G.box)),pane:G.c&&{c:[o*G.c[0],G.c[1],G.c[2]],w:G.w,h:G.h,tilt:(G.tilt||0)*o},n:[-o*.05,.03,1],from:[o*(c[0]+.06),c[1],c[2]+.1],dir:[o*.1,-.05,1],fov:19,w:320,h:256,rim:.0034,steel:!S.gloves}})
 const glass=mirrors(posto,list);let twist=0
 return {hub:root,dash:{root},body,glass,cut:true,arms:{set look(k){for(const g of grips)g.arm.look=k},dress(tone,sleeve,woman){for(const g of grips){g.arm.dress(S.gloves?0x1b1b1e:tone,S.gloves?0x121215:sleeve,woman);if(S.gloves){g.arm.skin.roughness=.6;g.arm.skin.sheen=0}}}},
  tick({on,dt,sim,info}){
   twist+=((info.gas?1:0)-twist)*(1-Math.exp(-dt*9));grips[1].turn.rotation.y=-.42*twist
   for(const g of grips)for(const s of g.arm.sides)s.group.visible=s.arm.visible=on
   if(on)for(const g of grips)g.arm.tick();else glass.show(false)
   dash.tick({on,dt,sim,info})
  }}
}
