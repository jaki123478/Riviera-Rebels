// Alfa Romeo Giulietta Polizia di Stato (dal modello procedurale fornito dall'utente), con sportello che si apre
import * as T from 'three'

const tex=(text,{bg='#f8fafc',fg='#0f172a',w=512,h=160,font='900 92px Arial',border=null}={})=>{
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')
 g.fillStyle=bg;g.fillRect(0,0,w,h);if(border){g.strokeStyle=border;g.lineWidth=10;g.strokeRect(5,5,w-10,h-10)}
 g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+4)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const tri=()=>{const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#16a34a';g.fillRect(0,0,256,21);g.fillStyle='#f8fafc';g.fillRect(0,21,256,22);g.fillStyle='#dc2626';g.fillRect(0,43,256,21);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}

// materiali condivisi tra tutte le volanti
const blue=new T.MeshPhysicalMaterial({color:0x3b8ed6,roughness:.24,metalness:.36,clearcoat:.9,clearcoatRoughness:.12})
const white=new T.MeshPhysicalMaterial({color:0xf1f5f9,roughness:.28,metalness:.15,clearcoat:.7})
const dark=new T.MeshStandardMaterial({color:0x111827,roughness:.65})
const chrome=new T.MeshStandardMaterial({color:0xe2e8f0,metalness:.9,roughness:.18})
const glass=new T.MeshPhysicalMaterial({color:0x0f172a,roughness:.08,metalness:.1,transparent:true,opacity:.78})
let triMat,polMat,roofMat,plateMat
const hl=new T.MeshStandardMaterial({color:0xffffff,emissive:0xe0f2fe,emissiveIntensity:1.5})
const tl=new T.MeshStandardMaterial({color:0xdc2626,emissive:0xef4444,emissiveIntensity:1.2})
const tire=new T.MeshStandardMaterial({color:0x111827,roughness:.88})

export function giulietta(){
 triMat??=new T.MeshStandardMaterial({map:tri()})
 polMat??=new T.MeshStandardMaterial({map:tex('POLIZIA',{bg:'#3b8ed6',fg:'#f8fafc',w:512,h:128,font:'900 96px Arial'}),roughness:.3})
 roofMat??=new T.MeshStandardMaterial({map:tex('113',{bg:'#f1f5f9',fg:'#1e3a8a',w:512,h:512,font:'900 180px Arial'}),roughness:.35})
 plateMat??=new T.MeshStandardMaterial({map:tex('POLIZIA',{w:256,h:80,font:'900 46px Arial',border:'#1d4ed8'})})
 const root=new T.Group(),car=new T.Group(),body=new T.Group()
 car.rotation.y=Math.PI // il modello guarda +z, nel gioco l'avanti è -z
 root.add(car);car.add(body)
 const box=(w,h,d,m,x,y,z,parent=body)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
 const plane=(w,h,m,x,y,z,ry=0,rx=0,parent=body)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);parent.add(o);return o}
 box(1.86,.56,4.26,blue,0,.62,0).receiveShadow=true
 box(.55,.52,.55,dark,-.42,.85,.12)
 box(1.76,.16,1.25,blue,0,.92,1.45).rotation.x=.11
 box(.03,.24,3.65,white,.935,.77,-.05)
 plane(3.65,.065,triMat,.952,.9,-.05,Math.PI/2)
 box(.03,.24,1.9,white,-.935,.77,-.92)
 plane(1.9,.065,triMat,-.952,.9,-.92,-Math.PI/2)
 box(1.56,.54,2.25,blue,0,1.16,-.28)
 plane(1.36,1.72,roofMat,0,1.438,-.35,0,-Math.PI/2)
 box(1.48,.5,.06,glass,0,1.13,.9).rotation.x=-.52
 box(1.42,.48,.06,glass,0,1.13,-1.46).rotation.x=.45
 plane(1.92,.36,glass,.79,1.18,-.26,Math.PI/2)
 plane(1.65,.34,polMat,.945,.56,-.05,Math.PI/2)
 // sportello anteriore sinistro con cerniera
 const door=new T.Group();door.position.set(-.93,.72,.72);body.add(door)
 box(.08,.56,1.16,blue,0,-.08,-.58,door)
 box(.09,.24,1.16,white,-.005,.05,-.58,door)
 plane(1.16,.065,triMat,-.052,.18,-.58,-Math.PI/2,0,door)
 plane(1.05,.22,polMat,-.052,-.14,-.58,-Math.PI/2,0,door)
 box(.04,.36,1.02,glass,.07,.42,-.58,door)
 box(.22,.11,.16,white,-.09,.26,-.1,door)
 box(.22,.11,.16,white,.98,.98,.68)
 const sh=new T.Mesh(new T.ConeGeometry(.28,.44,3),chrome);sh.rotation.set(Math.PI/2,0,Math.PI);sh.position.set(0,.62,2.135);body.add(sh)
 const si=new T.Mesh(new T.ConeGeometry(.22,.36,3),dark);si.rotation.set(Math.PI/2,0,Math.PI);si.position.set(0,.63,2.148);body.add(si)
 for(const s of [-1,1]){box(.36,.14,.08,hl,s*.62,.78,2.12);box(.42,.13,.08,tl,s*.58,.8,-2.12)}
 plane(.52,.15,plateMat,.36,.45,2.14);plane(.52,.15,plateMat,0,.56,-2.14,Math.PI)
 const ex=new T.CylinderGeometry(.055,.055,.18,16).rotateX(Math.PI/2)
 for(const s of [-1,1]){const e=new T.Mesh(ex,chrome);e.position.set(s*.48,.34,-2.13);body.add(e)}
 box(1.18,.06,.32,dark,0,1.46,.05)
 const bL=new T.MeshStandardMaterial({color:0x0284c7,emissive:0x0088ff,emissiveIntensity:.2}),bR=bL.clone()
 box(.46,.11,.26,bL,-.34,1.54,.05);box(.46,.11,.26,bR,.34,1.54,.05)
 // ruote
 const tg=new T.CylinderGeometry(.36,.36,.24,24).rotateZ(Math.PI/2),rg=new T.CylinderGeometry(.24,.24,.25,16).rotateZ(Math.PI/2)
 const wheels=[],front=[]
 for(const [x,z,f] of [[-.92,1.32,1],[.92,1.32,1],[-.92,-1.32,0],[.92,-1.32,0]]){
  const p=new T.Group();p.position.set(x,.36,z);const w=new T.Group()
  const t=new T.Mesh(tg,tire);t.castShadow=true;w.add(t,new T.Mesh(rg,chrome));p.add(w);car.add(p)
  wheels.push(w);if(f)front.push(p)
 }
 let doorA=0,spin=0
 // v: velocità, turn: sterzo, open: sportello aperto (agente sceso)
 function drive(t,v,turn,dt,open){
  spin+=v*dt/.36;wheels.forEach(w=>w.rotation.x=spin)
  front.forEach(p=>p.rotation.y=-turn*.45)
  doorA+=((open?1.08:0)-doorA)*(1-Math.exp(-7*dt));door.rotation.y=-doorA
  body.rotation.z+=(turn*Math.min(Math.abs(v)/30,1)*.03-body.rotation.z)*Math.min(1,dt*6)
  const on=Math.sin(t*18)>.2
  bL.emissiveIntensity=on?5:.2;bR.emissiveIntensity=on?.2:5
 }
 return {root,drive}
}
