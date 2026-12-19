import * as T from 'three'
import {texture,seeded} from './geo.js'

export const skinUrl='PILOT_SKIN_URL'
const skin=new T.TextureLoader().load(skinUrl)
skin.colorSpace=T.SRGBColorSpace
skin.anisotropy=4
const cloth=new T.MeshStandardMaterial({map:skin,roughness:.78,side:T.DoubleSide})
const hard=new T.MeshStandardMaterial({map:skin,roughness:.22,metalness:.24,side:T.DoubleSide})
const shadow=new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false,map:texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,3,64,64,62)
 g.addColorStop(0,'#000');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})})

// High-resolution procedural facial portrait texture for Pilot 07 (warm Mediterranean skin, dark eyes, smile, subtle moustache & cheek mole)
const heroFaceTex=texture(512,512,c=>{
 const base=c.createLinearGradient(0,0,0,512)
 base.addColorStop(0,'#dba380');base.addColorStop(.55,'#d59974');base.addColorStop(1,'#c38461')
 c.fillStyle=base;c.fillRect(0,0,512,512)
 // Warm cheek & forehead shading
 for(const [x,y,r,col] of [[186,268,62,'rgba(214,115,92,.22)'],[326,268,62,'rgba(214,115,92,.22)'],[256,145,120,'rgba(255,222,196,.18)'],[256,390,115,'rgba(82,58,48,.18)']]){
  const g=c.createRadialGradient(x,y,4,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)')
  c.fillStyle=g;c.fillRect(0,0,512,512)
 }
 // Subtle Mediterranean beard stubble & moustache shadow
 const stub=c.createRadialGradient(256,356,12,256,366,92)
 stub.addColorStop(0,'rgba(48,34,29,.22)');stub.addColorStop(.7,'rgba(48,34,29,.13)');stub.addColorStop(1,'rgba(48,34,29,0)')
 c.fillStyle=stub;c.fillRect(150,275,212,175)
 // Moustache
 c.fillStyle='rgba(44,29,24,.46)'
 c.beginPath();c.moveTo(256,315);c.quadraticCurveTo(222,308,198,327);c.quadraticCurveTo(226,323,256,324)
 c.quadraticCurveTo(286,323,314,327);c.quadraticCurveTo(290,308,256,315);c.fill()
 // Expressive dark eyebrows
 c.fillStyle='#1f1614'
 for(const s of [-1,1]){
  c.save();c.translate(256+s*54,187);c.scale(s,1)
  c.beginPath();c.moveTo(-31,5);c.quadraticCurveTo(-6,-9,27,1);c.quadraticCurveTo(30,8,24,10);c.quadraticCurveTo(-5,1,-29,11);c.closePath();c.fill()
  c.restore()
 }
 // Eyes: sclera, warm dark-brown iris, pupil, eyelids & catchlight
 for(const s of [-1,1]){
  const ex=256+s*52,ey=215
  c.fillStyle='#f7f2ec'
  c.beginPath();c.ellipse(ex,ey,22,12.5,0,0,Math.PI*2);c.fill()
  c.fillStyle='#3c2218';c.beginPath();c.arc(ex-s*1.5,ey,10.5,0,Math.PI*2);c.fill()
  c.fillStyle='#140c0a';c.beginPath();c.arc(ex-s*1.5,ey,5.2,0,Math.PI*2);c.fill()
  c.fillStyle='#ffffff';c.beginPath();c.arc(ex-s*4.5,ey-3.5,2.6,0,Math.PI*2);c.fill()
  c.strokeStyle='#241714';c.lineWidth=3.6
  c.beginPath();c.moveTo(ex-23,ey+1);c.quadraticCurveTo(ex,ey-15,ex+23,ey+2);c.stroke()
  c.strokeStyle='rgba(95,58,45,.45)';c.lineWidth=1.8
  c.beginPath();c.moveTo(ex-19,ey+6);c.quadraticCurveTo(ex,ey+14,ex+19,ey+5);c.stroke()
 }
 // Nose shadow cues
 c.fillStyle='rgba(115,68,48,.28)'
 c.beginPath();c.ellipse(246,294,5.5,3.5,.2,0,Math.PI*2);c.ellipse(266,294,5.5,3.5,-.2,0,Math.PI*2);c.fill()
 // Friendly smile with natural teeth & lips
 c.fillStyle='#8d493d'
 c.beginPath();c.moveTo(207,336);c.quadraticCurveTo(256,374,305,336);c.quadraticCurveTo(256,346,207,336);c.fill()
 c.fillStyle='#f8f3eb'
 c.beginPath();c.moveTo(216,339);c.quadraticCurveTo(256,361,296,339);c.quadraticCurveTo(256,347,216,339);c.fill()
 c.strokeStyle='#9e5648';c.lineWidth=3.2
 c.beginPath();c.moveTo(205,336);c.quadraticCurveTo(256,350,307,336);c.stroke()
 c.strokeStyle='#b46858';c.lineWidth=4
 c.beginPath();c.moveTo(210,339);c.quadraticCurveTo(256,375,302,339);c.stroke()
 // Characteristic small mole on left cheek near smile (viewer's right, x ~ 314)
 c.fillStyle='#462c22';c.beginPath();c.arc(315,326,2.7,0,Math.PI*2);c.fill()
})

const skinMat=new T.MeshStandardMaterial({color:0xd59974,roughness:.62,metalness:.02})
const faceMat=new T.MeshStandardMaterial({map:heroFaceTex,roughness:.58,metalness:.02,side:T.DoubleSide})
const hairMat=new T.MeshStandardMaterial({color:0x1b1412,roughness:.76,metalness:.04})
const frameMat=new T.MeshStandardMaterial({color:0x17161d,roughness:.28,metalness:.18})
const lensMat=new T.MeshStandardMaterial({color:0x88b6d8,roughness:.06,metalness:.25,transparent:true,opacity:.21})
const helmBlue=new T.MeshStandardMaterial({color:0x103892,roughness:.18,metalness:.48})
const helmOrange=new T.MeshStandardMaterial({color:0xff6214,roughness:.24,metalness:.22})
const visorMat=new T.MeshStandardMaterial({color:0x0d1020,roughness:.07,metalness:.86})

const cache=new Map()
function surface(name,rows,origin,side=1,material=cloth){
 if(!cache.has(name)){
  const n=32,ring=n*2
  const verts=[],uv=[],indices=[]
  rows.forEach(([y,x,rx,rz,z=0,u=rx],j)=>{
   for(let i=0;i<=ring;i++){
    const ang=(i/ring)*Math.PI*2
    const f=Math.cos(ang),cz=Math.sin(ang)
    const front=cz<=0
    const a=x*side+f*rx
    verts.push(a-origin[0],origin[1]-y,z+cz*rz-origin[2])
    const boot=name.startsWith('boot'),limb=/^(shin|pants|forearm|sleeve)/.test(name)
    const shift=boot?(front?86+Math.max(0,(y-934)*.22)-x:85-x):name.startsWith('shin')?-Math.max(0,(y-705)*.04):0
    const mapped=(x+shift)*side+f*u*(boot?.58:limb?.68:.84)
    const uf=(421-mapped)/1536,ub=(1117+mapped)/1536
    uv.push(front?uf:ub,1-y/1024)
    if(i&&j){
     const k=j*(ring+1)+i,l=k-ring-1
     indices.push(l-1,k,l,l-1,k-1,k)
    }
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const norm=g.attributes.normal
  for(let j=0;j<rows.length;j++){
   const a=j*(ring+1),b=a+ring
   const nx=(norm.getX(a)+norm.getX(b))*.5,ny=(norm.getY(a)+norm.getY(b))*.5,nz=(norm.getZ(a)+norm.getZ(b))*.5
   const len=Math.hypot(nx,ny,nz)||1
   norm.setXYZ(a,nx/len,ny/len,nz/len);norm.setXYZ(b,nx/len,ny/len,nz/len)
  }
  cache.set(name,g)
 }
 const m=new T.Mesh(cache.get(name),material)
 m.castShadow=true
 return m
}

function craniumGeo(){
 if(cache.has('cranium'))return cache.get('cranium')
 const profile=[[8,18,20,-4],[18,32,37,-10],[32,41,46,-11],[48,45,51,-10],[66,46,53,-8],[84,45,53,-6],[102,42,50,-4],[116,33,40,-2],[126,18,22,-1],[130,1,1,0]]
 const verts=[],uv=[],idx=[],seg=28
 profile.forEach(([y,rx,rz,zOff],j)=>{
  for(let i=0;i<=seg;i++){
   const a=(i/seg)*Math.PI*2 // a=0 -> -Z (front face center), a=PI/2 -> +X (right ear), a=3PI/2 -> -X (left ear)
   const sx=Math.sin(a),cz=-Math.cos(a)
   const jaw=cz<0&&y<52?1+.08*cz:1
   verts.push(sx*rx*jaw,y,zOff+cz*rz)
   // Map front hemisphere smoothly onto portrait canvas, back/sides onto clean skin margin
   const u=cz<0?.5-sx*.37:(sx>0?.06:.94)
   const v=1-Math.min(.96,Math.max(.04,(124-y)/118))
   uv.push(u,v)
   if(i&&j){
    const k=j*(seg+1)+i,l=k-seg-1
    idx.push(l-1,l,k,l-1,k,k-1)
   }
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 cache.set('cranium',g)
 return g
}

const sphereGeo=new T.SphereGeometry(1,26,18)
const cylGeo=new T.CylinderGeometry(1,1,1,20)
const boxGeo=new T.SphereGeometry(1,18,14)

function part(parent,geo,mat,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
 const m=new T.Mesh(geo,mat)
 m.position.set(x,y,z);m.scale.set(sx,sy,sz)
 if(rx||ry||rz)m.rotation.set(rx,ry,rz)
 m.castShadow=true;parent.add(m);return m
}

function joint(parent,x,y,z=0){
 const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o
}

// Sculpted articulated 3D hand with palm, opposable thumb, and 4 individual multi-segment fingers
function buildHand(wrist,k,skinMaterial=skinMat){
 const hand=joint(wrist,0,-6,0)
 // Palm & metacarpal pad
 part(hand,sphereGeo,skinMaterial,0,-15,-1,15,20,8.5)
 part(hand,sphereGeo,skinMaterial,k*4,-10,-1.5,11,14,7.5)
 // Opposable thumb (2 segments angled naturally forward -Z and inward)
 const thumbBase=joint(hand,-k*11,-8,-4)
 thumbBase.rotation.set(.28,0,k*.42)
 part(thumbBase,cylGeo,skinMaterial,0,-8,0,5.2,16,4.8)
 part(thumbBase,sphereGeo,skinMaterial,0,-16,0,4.9,4.9,4.7)
 const thumbTip=joint(thumbBase,0,-16,0)
 thumbTip.rotation.set(.22,0,-k*.18)
 part(thumbTip,cylGeo,skinMaterial,0,-6.5,0,4.5,13,4.3)
 part(thumbTip,sphereGeo,skinMaterial,0,-13,0,4.3,4.5,4.1)
 // 4 individual fingers (index, middle, ring, little)
 const fingers=[]
 const xs=[-9.5,-3.2,3.2,9.2],lens=[15,17,15.8,12.8],rads=[4.3,4.6,4.3,3.8]
 for(let i=0;i<4;i++){
  const fx=k*xs[i]
  const f1=joint(hand,fx,-31,-1)
  part(f1,sphereGeo,skinMaterial,0,0,0,rads[i]*1.04,rads[i],rads[i])
  part(f1,cylGeo,skinMaterial,0,-lens[i]*.5,0,rads[i],lens[i],rads[i]*.94)
  const f2=joint(f1,0,-lens[i],0)
  part(f2,sphereGeo,skinMaterial,0,0,0,rads[i]*.92,rads[i]*.92,rads[i]*.9)
  part(f2,cylGeo,skinMaterial,0,-lens[i]*.44,0,rads[i]*.85,lens[i]*.88,rads[i]*.84)
  part(f2,sphereGeo,skinMaterial,0,-lens[i]*.88,0,rads[i]*.8,rads[i]*.84,rads[i]*.78)
  fingers.push({f1,f2,i})
 }
 return {hand,thumbBase,thumbTip,fingers}
}

// Build Pilot 07's recognizable 3D head: face, sculpted nose & ears, rectangular dark glasses, dark swept-up hair + optional 07 blue/orange helmet
function buildHeroHead(head){
 const faceGroup=new T.Group(),helmetGroup=new T.Group()
 head.add(faceGroup,helmetGroup)
 // Neck & sculpted cranium
 part(faceGroup,cylGeo,skinMat,0,8,-3,21,28,22)
 const skull=new T.Mesh(craniumGeo(),faceMat);skull.castShadow=true;faceGroup.add(skull)
 // 3D sculpted nose, eyes, eyebrows, smile & ears so face is crisp at all distances
 part(faceGroup,cylGeo,skinMat,0,63,-56,4.5,18,6,-.22,0,0)
 part(faceGroup,sphereGeo,skinMat,0,54,-59.5,5.8,5,6)
 const scleraM=new T.MeshBasicMaterial({color:0xf8f4ee}),irisM=new T.MeshBasicMaterial({color:0x24140e}),smileM=new T.MeshBasicMaterial({color:0xfaf6f0}),lipM=new T.MeshStandardMaterial({color:0x8e4a3f,roughness:.5})
 for(const s of [-1,1]){
  part(faceGroup,sphereGeo,skinMat,s*46.5,66,-5,5.2,13.5,8.5,0,s*-.18,s*-.08)
  part(faceGroup,sphereGeo,scleraM,s*19.5,73,-53.5,6.4,4.2,2.5)
  part(faceGroup,sphereGeo,irisM,s*19,73,-55.4,3.3,3.5,1.6)
  part(faceGroup,cylGeo,hairMat,s*19.5,82.5,-54.2,1.6,14,2,0,s*-.12,Math.PI/2+s*-.08)
 }
 part(faceGroup,cylGeo,hairMat,0,46.5,-55.2,1.4,19,2,0,0,Math.PI/2) // subtle moustache
 part(faceGroup,sphereGeo,lipM,0,40.5,-54.2,10.5,4.2,3)
 part(faceGroup,sphereGeo,smileM,0,41.2,-55.4,8.2,2.4,2)
 part(faceGroup,sphereGeo,hairMat,-17,44,-53.2,1.1,1.1,1.1) // cheek mole
 // 3D Dark rounded-rectangular eyeglasses (smooth frames, bridge, transparent lenses, side temples)
 const glasses=new T.Group();faceGroup.add(glasses)
 part(glasses,cylGeo,frameMat,0,75,-60.5,1.4,12,1.4,0,0,Math.PI/2)
 for(const s of [-1,1]){
  const gx=s*20.5,gy=73,gz=-59.5
  part(glasses,cylGeo,frameMat,gx,gy+10.5,gz,1.4,24,1.6,0,s*-.09,Math.PI/2)
  part(glasses,cylGeo,frameMat,gx,gy-10.5,gz+.8,1.2,22,1.5,0,s*-.09,Math.PI/2)
  part(glasses,cylGeo,frameMat,gx-s*11.5,gy,gz,1.3,21,1.5,0,s*-.09,0)
  part(glasses,cylGeo,frameMat,gx+s*11.8,gy,gz+.6,1.4,21,1.6,0,s*-.09,0)
  part(glasses,sphereGeo,lensMat,gx,gy,gz+.4,11.2,9.8,.8,0,s*-.09,0)
  part(glasses,cylGeo,frameMat,s*40.5,75,-31,1.3,55,1.4,Math.PI/2+.04,0,s*.17)
 }
 // 3D Dark espresso-brown hair: tapered sides/back + textured upward-swept quiff locks matching art/07.png
 const hair=new T.Group();faceGroup.add(hair)
 part(hair,sphereGeo,hairMat,0,86,5,47.5,45,51) // back/crown volume
 part(hair,sphereGeo,hairMat,0,66,18,44,34,37) // nape taper
 for(const s of [-1,1]){
  part(hair,sphereGeo,hairMat,s*44,82,-8,7.5,26,28,0,0,s*-.12) // clean temple fade
  part(hair,sphereGeo,hairMat,s*41,70,-22,4.5,16,9,0.15,0,0) // sideburns
 }
 // Upward-swept tousled front & top locks
 const locks=[
  [0,127,-36,12,22,15,-.48,0,.04],[-13,126,-34,11,23,14,-.44,.15,.18],[14,125,-34,11,21,14,-.45,-.14,-.16],
  [-25,120,-27,10,20,14,-.35,.25,.32],[25,119,-27,10,19,14,-.35,-.25,-.3],[0,132,-20,15,21,18,-.22,0,0],
  [-16,130,-16,13,20,17,-.18,.1,.22],[16,129,-16,13,19,17,-.18,-.1,-.2],[0,131,-2,18,18,22,.05,0,0],
  [-20,125,-2,14,17,19,.04,0,.28],[20,125,-2,14,17,19,.04,0,-.28],[-7,124,-43,8,16,10,-.62,.08,.12],
  [8,123,-42,8,15,10,-.58,-.1,-.14]
 ]
 for(const [x,y,z,sx,sy,sz,rx,ry,rz] of locks)part(hair,sphereGeo,hairMat,x,y,z,sx,sy,sz,rx,ry,rz)

 // Optional 3D Blue & Orange 07 Racing Helmet (matches the helmet held in art/07.png)
 part(helmetGroup,sphereGeo,helmBlue,0,74,-8,59,64,68)
 part(helmetGroup,cylGeo,helmBlue,0,36,-16,52,44,58,.12,0,0)
 // Vibrant orange racing stripes over crown & chin jaws
 part(helmetGroup,sphereGeo,helmOrange,0,81,-9,22,63,69)
 for(const s of [-1,1]){
  part(helmetGroup,boxGeo,helmOrange,s*48,52,-18,13,18,56,.18,s*-.12,0)
  part(helmetGroup,boxGeo,frameMat,s*36,24,-34,18,14,38,.12,s*-.2,0)
 }
 // Glossy dark aerodynamic visor
 part(helmetGroup,sphereGeo,visorMat,0,72,-22,55,27,56,.08,0,0)
 part(helmetGroup,boxGeo,frameMat,0,22,-54,40,16,22,.15,0,0)
 helmetGroup.visible=false
 return {faceGroup,helmetGroup}
}

export function pilot(hero=true){
 const root=new T.Group(),skeleton=joint(root,0,0),hips=joint(skeleton,0,535),spine=joint(hips,0,0)
 skeleton.scale.setScalar(.0019)
 const blob=new T.Mesh(new T.PlaneGeometry(1.13,.77),shadow)
 blob.rotation.x=-Math.PI/2;blob.position.y=.044;root.add(blob)
 spine.add(surface('coat',[[122,0,29,31],[139,0,38,44],[156,0,50,48],[173,0,92,58],[192,0,108,66],[218,0,96,71],[260,0,87,72],[312,0,83,66],[371,0,84,64],[399,0,86,66],[419,0,82,61],[446,0,83,59],[452,0,64,41]],[0,455,0]))
 hips.add(surface('hips',[[432,0,68,54],[454,0,81,58],[488,0,85,63],[510,0,82,56],[532,0,26,34],[537,0,0,0]],[0,455,0]))
 const head=joint(spine,0,315)
 const headParts=buildHeroHead(head)
 const limbs=[]
 for(const k of [-1,1]){
  const leg=joint(hips,k*48,-32),knee=joint(leg,k*28,-195),ankle=joint(knee,k*14,-204)
  leg.add(surface('pants'+k,[[451,45,36,42],[478,48,44,53],[516,52,47,58],[562,56,46,55],[611,64,44,48],[642,70,41,44],[672,76,38,42],[697,78,34,38],[718,78,0,0]],[k*48,487,0],k))
  knee.add(surface('shin'+k,[[651,77,0,0],[669,78,35,40],[694,80,38,42],[737,81,37,46,6],[786,84,33,41,8],[822,87,30,35,8],[850,89,28,33,3],[869,90,26,31],[892,90,23,28]],[78*k,682,0],k))
  ankle.add(surface('boot'+k,[[870,90,24,27],[892,90,28,38],[914,91,28,47,-5],[939,93,31,61,-17],[963,95,36,77,-33,27],[979,95,37,79,-33,27],[986,95,34,74,-33,23],[988,95,1,1,-34]],[90*k,886,0],k,hard))
  const arm=joint(spine,k*105,246),elbow=joint(arm,k*28,-131),wrist=joint(elbow,k*4,-104)
  arm.add(surface('sleeve'+k,[[176,96,0,0],[186,102,14,25],[207,108,24,38],[240,116,26,39],[278,124,26,35],[305,129,27,32],[335,134,28,33],[355,135,24,26],[364,135,0,0]],[105*k,209,0],k))
  elbow.add(surface('forearm'+k,[[316,134,0,0],[332,135,26,29],[365,138,28,33],[398,139,25,29],[430,139,22,25],[445,139,19,21],[450,139,0,0]],[134*k,340,0],k))
  const hand=buildHand(wrist,k,skinMat)
  limbs.push({k,leg,knee,ankle,arm,elbow,wrist,hand})
 }
 let phase=0,t=0,pace=0,helmetOn=!hero
 headParts.faceGroup.visible=!helmetOn
 headParts.helmetGroup.visible=helmetOn
 function setHelmet(on){
  helmetOn=!!on
  headParts.faceGroup.visible=!helmetOn
  headParts.helmetGroup.visible=helmetOn
 }
 function pose(x,z,a,walk,jump,dt,helmet=helmetOn,wave=0){
  if(helmet!==helmetOn)setHelmet(helmet)
  root.position.set(x,.012,z);root.rotation.y=-a;t+=dt
  pace+=((walk||0)-pace)*(1-Math.exp(-dt*17))
  const moving=Math.min(1,pace/1.9),run=Math.max(0,Math.min(1,(pace-2.6)/4))
  const contact=.49-.2*run,reach=165+36*run
  if(!jump)phase=(phase+dt*pace*contact/(.0038*reach))%1
  const bob=Math.cos(4*Math.PI*(phase-contact*.5))
  const lift=(run?-run*19:8)*bob
  const breath=Math.sin(t*2.4)*(1-moving*.6)
  hips.position.y=548+jump/.0019+(-50+lift)*moving+breath*2.2
  spine.rotation.x=-.024-run*.23+breath*.014
  spine.rotation.y=Math.cos(phase*Math.PI*2)*moving*.13
  spine.rotation.z=Math.sin(phase*Math.PI*2)*moving*.035
  head.rotation.x=-spine.rotation.x*.76+breath*.012
  head.rotation.y=-spine.rotation.y*.84+Math.sin(t*1.45)*.065*(1-run*.5)
  head.rotation.z=Math.sin(t*1.1)*.022*(1-moving)
  for(const {k,leg,knee,ankle,arm,elbow,wrist,hand} of limbs){
   const u=(phase+(k===1?0:.5))%1,v=Math.max(0,(u-contact)/(1-contact))
   const stride=u<=contact?1-2*u/contact:-Math.cos(v*Math.PI)
   const swing=Math.sin(v*Math.PI)
   const dz=reach*stride*moving
   const dy=396+(-50+lift-swing*(65+run*108)*(1.36-.9*v))*moving
   const bend=Math.acos(Math.min(1,(dy*dy+dz*dz-195*195-204*204)/(2*195*204)))
   leg.rotation.z=-k*.115*moving
   leg.rotation.x=jump?.47*k+.34:Math.atan2(dz,dy)+Math.atan2(204*Math.sin(bend),195+204*Math.cos(bend))
   knee.rotation.x=jump?-.88:-bend
   ankle.rotation.x=-knee.rotation.x-leg.rotation.x-(jump?.46:swing*.6*moving)
   ankle.rotation.z=-leg.rotation.z
   if(wave===2&&k===1){
    arm.rotation.x=1.55;arm.rotation.z=-.12;elbow.rotation.x=.22;wrist.rotation.x=0
   }else if(wave>0&&k===1&&!moving){
    arm.rotation.x=2.35;arm.rotation.z=.55+Math.sin(t*9)*.28
    elbow.rotation.x=.55;wrist.rotation.z=Math.sin(t*9)*.32
   }else{
    arm.rotation.x=-stride*moving*(.46+run*.34)-run*.3+.02+breath*.015
    arm.rotation.z=k*(jump?.62:.05+run*.09)
    elbow.rotation.x=.15+run*.84+moving*.32+Math.max(0,-stride*moving*.18)
    wrist.rotation.x=-.06+stride*moving*.12
    wrist.rotation.z=k*.04
   }
   const curl=jump?.14:.26+run*.62+moving*.12+Math.sin(t*2+k)*.03
   for(const f of hand.fingers){
    const c=curl*(.88+f.i*.07)
    f.f1.rotation.x=c
    f.f2.rotation.x=c*1.12
   }
   hand.thumbTip.rotation.x=.18+curl*.45
  }
 }
 return {root,pose,setHelmet}
}

// Distinct procedural civilian pedestrians for Riva Nova (varied outfits, skin tones, hair styles, heights, articulated hands & reactions)
const civMats=new Map()
function cMat(hex,r=.74){
 if(!civMats.has(hex))civMats.set(hex,new T.MeshStandardMaterial({color:hex,roughness:r}))
 return civMats.get(hex)
}
export function pedestrian(index=0){
 const r=seeded(901+index*73)
 const tops=[0xe85d44,0x2788a8,0xf3d7a8,0x495f8c,0xd68936,0x7d4c73,0x357a64,0xc94a58]
 const bottoms=[0x1f2538,0x3b3544,0xcfc2ab,0x28364d,0x2a2933,0x4a3e38]
 const skins=[0xdca583,0xc98c68,0xe6b696,0xb57856]
 const hairs=[0x1a1311,0x3c2519,0x6e4726,0x261d1c,0x9c6e3b]
 const shoes=[0xf0eae1,0x1d1e29,0x8a4834,0x243b66]
 const topM=cMat(tops[index%tops.length]),botM=cMat(bottoms[(index*3)%bottoms.length])
 const skM=cMat(skins[index%skins.length],.6),hrM=cMat(hairs[(index*2)%hairs.length],.78),shM=cMat(shoes[index%shoes.length],.5)
 const root=new T.Group(),skeleton=joint(root,0,0),hips=joint(skeleton,0,535),spine=joint(hips,0,0)
 const tall=.93+(index%5)*.028
 skeleton.scale.set(.0019*(index%2?.95:1.02)*tall,.0019*tall,.0019*tall)
 const blob=new T.Mesh(new T.PlaneGeometry(1.05,.72),shadow)
 blob.rotation.x=-Math.PI/2;blob.position.y=.044;root.add(blob)
 // Torso & jacket/shirt
 part(spine,cylGeo,topM,0,155,-2,82,250,58)
 part(spine,sphereGeo,topM,0,268,-2,94,46,60)
 part(spine,cylGeo,cMat(0xf5efe6),0,286,-5,31,34,31)
 part(hips,sphereGeo,botM,0,-15,0,82,62,56)
 // Head, eyes, hair & optional sunglasses
 const head=joint(spine,0,308)
 part(head,cylGeo,skM,0,10,-2,20,30,21)
 part(head,sphereGeo,skM,0,66,-8,43,54,48)
 part(head,cylGeo,skM,0,62,-55,4.2,16,5.5,-.2,0,0)
 for(const s of [-1,1]){
  part(head,sphereGeo,cMat(0x1b1310),s*17,71,-52,4.2,4.5,3)
  if(index%3===0)part(head,boxGeo,frameMat,s*18,72,-54.5,20,13,3)
 }
 if(index%3===0)part(head,boxGeo,frameMat,0,74,-55,12,2.5,2.5)
 part(head,sphereGeo,hrM,0,85,3,45.5,43,49)
 if(index%2===1)part(head,sphereGeo,hrM,0,76,48,18,20,18) // bun / long back hair
 else part(head,sphereGeo,hrM,0,118,-22,26,16,28,-.25,0,0)
 const limbs=[]
 const shortSleeve=index%3===1
 for(const k of [-1,1]){
  const leg=joint(hips,k*45,-32),knee=joint(leg,k*18,-195),ankle=joint(knee,k*8,-204)
  part(leg,cylGeo,botM,k*9,-98,0,41,202,44)
  part(knee,sphereGeo,botM,0,0,2,37,37,39)
  part(knee,cylGeo,botM,k*4,-102,2,32,204,35)
  part(ankle,boxGeo,shM,0,-26,-16,25,18,52)
  const arm=joint(spine,k*98,244),elbow=joint(arm,k*18,-128),wrist=joint(elbow,k*4,-104)
  part(arm,cylGeo,topM,k*8,-64,0,26,132,28)
  part(elbow,sphereGeo,shortSleeve?skM:topM,0,0,0,23,23,24)
  part(elbow,cylGeo,shortSleeve?skM:topM,k*2,-52,0,21,106,22)
  const hand=buildHand(wrist,k,skM)
  limbs.push({k,leg,knee,ankle,arm,elbow,wrist,hand})
 }
 let phase=r(),t=r()*10,pace=0
 function pose(x,z,a,walk,jump,dt,wave=0){
  root.position.set(x,.012,z);root.rotation.y=-a;t+=dt
  pace+=((walk||0)-pace)*(1-Math.exp(-dt*14))
  const moving=Math.min(1,pace/1.8),run=Math.max(0,Math.min(1,(pace-2.5)/3.8))
  const contact=.5-.18*run,reach=155+34*run
  if(!jump)phase=(phase+dt*pace*contact/(.0038*reach))%1
  const bob=Math.cos(4*Math.PI*(phase-contact*.5))
  hips.position.y=544+jump/.0019+(-42+(run?-run*16:7)*bob)*moving
  spine.rotation.x=-.02-run*.2
  spine.rotation.y=Math.cos(phase*Math.PI*2)*moving*.11
  head.rotation.y=-spine.rotation.y*.8+Math.sin(t*1.3)*.08
  for(const {k,leg,knee,ankle,arm,elbow,wrist,hand} of limbs){
   const u=(phase+(k===1?0:.5))%1,v=Math.max(0,(u-contact)/(1-contact))
   const stride=u<=contact?1-2*u/contact:-Math.cos(v*Math.PI)
   const swing=Math.sin(v*Math.PI)
   const dz=reach*stride*moving
   const dy=396+(-42-swing*(58+run*95)*(1.3-.85*v))*moving
   const bend=Math.acos(Math.min(1,(dy*dy+dz*dz-195*195-204*204)/(2*195*204)))
   leg.rotation.x=Math.atan2(dz,dy)+Math.atan2(204*Math.sin(bend),195+204*Math.cos(bend))
   knee.rotation.x=-bend
   ankle.rotation.x=-knee.rotation.x-leg.rotation.x-swing*.52*moving
   if(wave>0&&k===1){
    arm.rotation.x=2.4;arm.rotation.z=.5+Math.sin(t*10)*.3;elbow.rotation.x=.5
   }else{
    arm.rotation.x=-stride*moving*(.42+run*.3)-run*.26
    arm.rotation.z=k*(.05+run*.08)
    elbow.rotation.x=.14+run*.78+moving*.28
    wrist.rotation.x=-.04
   }
   const curl=.28+run*.5
   for(const f of hand.fingers){f.f1.rotation.x=curl;f.f2.rotation.x=curl}
  }
 }
 return {root,pose}
}
