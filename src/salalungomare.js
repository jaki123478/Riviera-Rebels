// Forme del lungomare: terrazza con la ruota panoramica (cabine sempre dritte) e lampioni in ghisa con i fili di luci. Vicino il modello intero, lontano una versione di poche forme.
import * as T from 'three'
import {ruota} from './ruotapanoramica.js'
import {lampione,filo} from './lampionemare.js'
import {TERRAZZA,RUOTA,lampioni,corsa,gira} from './lungomare.js'
import {cityGlow} from './light.js'
import {giocata} from './casino.js'
const NC=24,M=new T.Matrix4(),O=new T.Object3D(),V=new T.Vector3()
/** pavimento, muri, piloni e balaustra della terrazza (o di un altro molo `Q`; `aperta` = niente balaustra verso il mare), dentro le stesse forme unite del lungomare */
export function terrazza(b,pave,wall,turned,{stone,iron},Q=TERRAZZA,aperta=false){
 const {x0,x1,z0,z1}=Q,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0
 pave.box(cx+.1,.225,cz,w+.5,.03,d+.5,0xc2b8a6);wall.box(cx,-.34,cz,w+.2,1.1,d+.2,0xb5ab9b)
 for(let x=x0+2.5;x<x1;x+=5.4)for(let z=z0+2;z<z1;z+=5.5)wall.box(x,-3.2,z,1.1,4.8,1.1,0x9c9384)
 const fila=(ax,az,bx,bz)=>{
  const l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/5)),ux=(bx-ax)/l,uz=(bz-az)/l,lungo=(y,h,s)=>b.box((ax+bx)/2,y,(az+bz)/2,ux?l:s,h,uz?l:s,stone)
  lungo(.33,.2,.42);lungo(1.16,.12,.44);lungo(1.07,.07,.32)
  for(let i=0;i<=n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;b.box(x,.72,z,.56,1.02,.56,stone);b.box(x,1.27,z,.68,.1,.68,stone);b.box(x,1.36,z,.5,.1,.5,stone);if(i<n){const k=Math.round(l/n/.43);for(let j=1;j<k;j++)turned.push([x+(bx-ax)/n*j/k,.43,z+(bz-az)/n*j/k,0,1])}}
 }
 fila(15.6,z0,x1,z0);if(!aperta)fila(x1,z0,x1,z1);fila(15.6,z1,x1,z1)
 // due pali per l'insegna all'ingresso
 for(const z of Q.varco){b.box(15,2.6,z,.13,2.4,.13,iron);b.box(15,3.84,z,.24,.08,.24,iron)}
}
function insegna(){
 const c=document.createElement('canvas');c.width=1024;c.height=128;const g=c.getContext('2d')
 g.fillStyle='#17324d';g.fillRect(0,0,1024,128);g.strokeStyle='#e9d9b0';g.lineWidth=5;g.strokeRect(9,9,1006,110)
 g.fillStyle='#fff3d6';g.textAlign='center';g.textBaseline='middle';g.font='700 66px Georgia,serif';g.fillText('RUOTA PANORAMICA',512,68,940)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const std=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
/** lampione di poche forme, stessa sagoma: fusto, bracci, campane, basamento e globi */
function leggero(){
 const u=(list)=>{const P=[],Q=[];for(const g of list){const h=g.index?g.toNonIndexed():g;P.push(...h.attributes.position.array);Q.push(...h.attributes.normal.array)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Q,3));return g}
 const cil=(r1,r0,h,y,x=0,n=6)=>new T.CylinderGeometry(r1,r0,h,n,1,true).translate(x,y,0)
 const F=[cil(.045,.1,3.4,2.1),cil(.03,.06,.8,4.2)],G=[]
 for(const s of [-1,1]){let p=[s*.03,3.9];for(const q of [[s*.2,4.33],[s*.42,4.5],[s*.62,4.3]]){const l=Math.hypot(q[0]-p[0],q[1]-p[1]);F.push(new T.CylinderGeometry(.024,.024,l,4,1,true).rotateZ(-Math.atan2(q[0]-p[0],q[1]-p[1])).translate((p[0]+q[0])/2,(p[1]+q[1])/2,0));p=q}F.push(cil(.03,.18,.11,4.225,s*.62,8));G.push(new T.IcosahedronGeometry(.115,1).translate(s*.62,4.1,0))}
 return {ferro:u(F),pietra:u([cil(.15,.2,.42,.21,0,8)]),globi:u(G)}
}
/** lucine colorate con un'onda che corre: P = posizioni in fila, F = fase di ognuna. userData.passo(tempo, notte) le aggiorna */
export function lucciole(P,F){
 const q=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(P,3)).setAttribute('fase',new T.Float32BufferAttribute(F,1)),new T.ShaderMaterial({uniforms:{t:{value:0},notte:{value:0},alto:{value:1080}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'attribute float fase;uniform float t,alto;varying vec3 vC;varying float vD;void main(){float w=.5+.5*sin(6.2832*(fase*3.-t*.12));vC=mix(vec3(1.,.72,.38),vec3(1.,.36,.24),w)*(.7+.5*w);vec4 p=modelViewMatrix*vec4(position,1.);vD=smoothstep(12.,70.,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=clamp(alto*.62/-p.z,alto*.0036,alto*.02);}',
  fragmentShader:'uniform float notte;varying vec3 vC;varying float vD;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.5)*(1.-smoothstep(.8,1.,d));gl_FragColor=vec4(vC*a*notte*(.35+.9*vD),1.);}'}))
 q.userData.noAO=true;q.frustumCulled=false;q.visible=false;q.userData.passo=(time,notte)=>{const u=q.material.uniforms;u.t.value=time;u.notte.value=notte*2.6;u.alto.value=innerHeight*Math.min(2,devicePixelRatio)};return q
}
/** monta tutto nel gruppo; `alone` = materiale del chiarore a terra. Restituisce l'aggiornamento per fotogramma (time) */
export function lungomare(group,alone){
 const R=ruota(),bianco=std(0xf2f1ec,.38,.25),acciaio=std(0x9aa3a8,.36,.75),scuro=std(0x2b3136,.55,.5),luci=std(0xfff0d0,.4,0,{emissive:0xffdf9c,emissiveIntensity:.05})
 const vetro=std(0xb9d6e2,.08,.1,{transparent:true,opacity:.28,depthWrite:false}),sedile=std(0x8a5a34,.6,0),pelle={bianco,acciaio,scuro,vetro,luci,sedile}
 const base=new T.Group();base.position.set(RUOTA.x,.24,RUOTA.z);base.rotation.y=-Math.PI/2;group.add(base)
 const mesh=(g,k,ombra=true)=>{const m=new T.Mesh(g,pelle[k]);m.castShadow=ombra&&k!=='vetro'&&k!=='luci';m.receiveShadow=k!=='vetro'&&k!=='luci';return m}
 for(const k in R.fissa)base.add(mesh(R.fissa[k],k))
 const giostra=new T.Group();giostra.position.y=R.asse;base.add(giostra);for(const k in R.gira)giostra.add(mesh(R.gira[k],k))
 // lucine sul cerchio e sui raggi: di notte la ruota si vede da tutta la baia, con un'onda di colore che gira
 const P=[],F=[];for(let i=0;i<72;i++)for(const z of [-1.25,1.25]){const a=i/72*Math.PI*2;P.push(Math.sin(a)*R.R,Math.cos(a)*R.R,z);F.push(i/72)}
 for(let i=0;i<24;i++)for(let k=1;k<8;k++){const a=i/24*Math.PI*2,r=R.R*(.12+k*.11);P.push(Math.sin(a)*r,Math.cos(a)*r,k%2?.6:-.6);F.push(i/24+k*.05)}
 const lucine=lucciole(P,F);giostra.add(lucine)
 // cabine: una matrice sola per tutti i materiali
 let comune=null;const cabine=Object.entries(R.cabina).map(([k,g])=>{const m=new T.InstancedMesh(g,pelle[k],NC);if(comune)m.instanceMatrix=comune;else{comune=m.instanceMatrix;comune.setUsage(T.DynamicDrawUsage)}m.castShadow=k==='bianco';m.receiveShadow=k!=='vetro';m.boundingSphere=new T.Sphere(V.set(0,R.asse,0).clone(),R.R+4);base.add(m);return m})
 const tav=new T.Mesh(new T.BoxGeometry(.09,.72,6.2),std(0xffffff,.6,0));{const f=insegna(),m=std(0xffffff,.6,0,{map:f,emissiveMap:f,emissive:0xffffff,emissiveIntensity:.1}),l=std(0x17324d,.6,.1);tav.material=[m,m,l,l,l,l]}tav.position.set(15,3.5,(TERRAZZA.varco[0]+TERRAZZA.varco[1])/2);tav.castShadow=true;group.add(tav)
 // ---- lampioni ----
 const ghisa=std(0x26352f,.48,.6),pietra=std(0xcfc4b0,.85,0),globo=std(0xfff6e4,.35,0,{emissive:0xffdca6,emissiveIntensity:0}),filoM=std(0x1d1f20,.8,.2),lampada=std(0xfff0d0,.4,0,{emissive:0xffcf86,emissiveIntensity:0})
 const LAMPIONI=lampioni(),L=lampione(),l=leggero(),n=LAMPIONI.length,zm=(LAMPIONI[0]+LAMPIONI[n-1])/2,sfera=new T.Sphere(new T.Vector3(15,3,zm),(LAMPIONI[n-1]-LAMPIONI[0])/2+14)
 const serie=(g,m,max,ombra)=>{const q=new T.InstancedMesh(g,m,max);q.count=0;q.castShadow=!!ombra;q.receiveShadow=true;q.boundingSphere=sfera;group.add(q);return q}
 const interi=[serie(L.ferro,ghisa,6,1),serie(L.pietra,pietra,6),serie(L.globi,globo,6)],leggeri=[serie(l.ferro,ghisa,n,1),serie(l.pietra,pietra,n),serie(l.globi,globo,n)]
 const tratti=LAMPIONI.slice(1).map((z,i)=>[LAMPIONI[i],z]).filter(([a,z])=>z-a<25),fg=filo(0,0,0,0,0,24,11),fili=[serie(fg.cavo,filoM,tratti.length),serie(fg.lampadine,lampada,tratti.length)]
 // chiarore sul marciapiede sotto ogni lampione
 const g=new T.PlaneGeometry(5.6,13).rotateX(-Math.PI/2).translate(.05,.262,0),uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)uv.setXY(i,p.getX(i)/13+.5,p.getZ(i)/13+.5)
 const chiaro=serie(g,alone,n);chiaro.receiveShadow=false;chiaro.renderOrder=2;LAMPIONI.forEach((z,i)=>chiaro.setMatrixAt(i,M.makeTranslation(15,0,z)));chiaro.count=n
 let era=1e9
 const scegli=z0=>{
  if(Math.abs(z0-era)<4)return;era=z0;let a=0,c=0,f=0
  for(const z of LAMPIONI){const d=Math.abs(z-z0);M.makeTranslation(15,1.41,z);if(d<46&&a<6){for(const q of interi)q.setMatrixAt(a,M);a++}else if(d<520){for(const q of leggeri)q.setMatrixAt(c,M);c++}}
  for(const [z] of tratti)if(Math.abs(z+12-z0)<190){M.makeTranslation(15,5.75,z);for(const q of fili)q.setMatrixAt(f,M);f++}
  for(const [s,k] of [[interi,a],[leggeri,c],[fili,f]])for(const q of s){q.count=k;q.visible=k>0;q.instanceMatrix.needsUpdate=true}
 }
 scegli(-300);let prima=null
 return (time,camera)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;gira(dt)
  const notte=Math.max(0,cityGlow.value-.4);lucine.visible=notte>.02;if(lucine.visible)lucine.userData.passo(time,notte);luci.emissiveIntensity=.05+notte*2.4;globo.emissiveIntensity=notte*2.6;lampada.emissiveIntensity=.1+notte*3;tav.material[0].emissiveIntensity=.08+notte*.8
  const cx=camera?.position.x??0,cz=camera?.position.z??0;scegli(cz)
  if(corsa.k<0&&Math.hypot(cx-RUOTA.x,cz-RUOTA.z)>900)return
  giostra.rotation.z=corsa.phi
  for(let i=0;i<NC;i++){const a=R.perni[i]+corsa.phi,o=Math.sin(time*.9+i*1.7)*.018;O.position.set(Math.cos(a)*R.R,R.asse+Math.sin(a)*R.R,0);O.rotation.set(0,0,o);O.updateMatrix();comune.array.set(O.matrix.elements,i*16)}
  comune.needsUpdate=true
  // dentro la cabina: l'occhio di chi è seduto; x del modello = z del mondo
  if(corsa.k>=0){const a=R.perni[corsa.k]+corsa.phi;giocata.occhio=[RUOTA.x,.24+R.asse+Math.sin(a)*R.R-.98,RUOTA.z+Math.cos(a)*R.R];giocata.vista??={cam:giocata.occhio,aim:[0,0,0],io:0};giocata.vista.cam=giocata.occhio}
 }
}
