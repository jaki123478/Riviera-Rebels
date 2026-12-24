// Palme: tronco ricurvo ad anelli e fronde pennate con foglioline vere (texture disegnata, ritagliata dall'alfa)
import * as T from 'three'
import {dissolve} from './dissolve.js'
import {seeded,texture} from './geo.js'
import {alVento} from './meteo.js'
import {palma} from './dola_palma.js'
// il tronco si flette con le raffiche, le fronde sventolano una per una e si piegano sottovento
const PIEGA='vec2 vp=instanceMatrix[3].xz;float vg=raffica(vp);vec2 vw=(vD*vg*1.05+vec2(sin(vT*1.3+vp.x),cos(vT*1.1+vp.y))*(.02+.07*vF))*',TRONCO=PIEGA+'position.y*position.y/121.;transformed+=inLocale(vec3(vw.x,0.,vw.y),instanceMatrix);'
const FRONDE=PIEGA+'1.;vec2 vc=position.xz-vec2(1.15,0.);float vr=length(vc),va=atan(vc.y,vc.x);vec2 vs=(instanceMatrix*vec4(vc.x,0.,vc.y,0.)).xz/max(.01,vr);float vl=sin(vT*2.7+va*7.+vp.x*.7)*.6+sin(vT*4.9+va*13.+vr*1.7+vp.y)*.4;vw+=vD*vg*vr*vr*.05+vec2(-vs.y,vs.x)*vl*vr*vr*(.004+.02*vF);transformed+=inLocale(vec3(vw.x,vl*vr*vr*(.006+.03*vF)+vg*vr*(.16*dot(vs,vD)-.05*vr),vw.y),instanceMatrix);'
let parts=null
function build(){
 const r=seeded(623),leaf=texture(512,128,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.lineCap='round'
  // foglioline inclinate verso la punta, più corte alle due estremità
  for(let i=0;i<150;i++){const t=i/150,x=8+t*(w-30),l=(h*.5-3)*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.86)),.55),g=70+r()*55;
   for(const s of [-1,1]){c.strokeStyle='rgb('+Math.round(g*.62+r()*18)+','+Math.round(g+10)+','+Math.round(g*.34)+')';c.lineWidth=2.1+r();c.beginPath();c.moveTo(x,h/2);c.quadraticCurveTo(x+l*.35,h/2+s*l*.55,x+l*.62+r()*5,h/2+s*l*(.86+r()*.14));c.stroke()}}
  c.strokeStyle='#8d8a4c';c.lineWidth=4;c.beginPath();c.moveTo(0,h/2);c.lineTo(w-14,h/2);c.stroke()
 }),bark=texture(256,256,(c,w,h)=>{
  c.fillStyle='#6f6252';c.fillRect(0,0,w,h)
  for(let y=0;y<8;y++)for(let x=-1;x<9;x++){const X=(x+(y%2)/2)*32,Y=y*32,k=88+r()*46;c.fillStyle='rgb('+k+','+Math.round(k*.86)+','+Math.round(k*.7)+')';c.beginPath();c.moveTo(X,Y+30);c.quadraticCurveTo(X+16,Y-6,X+32,Y+30);c.lineTo(X+16,Y+34);c.fill();c.strokeStyle='#3a3026';c.lineWidth=2.5;c.stroke()}
  for(let i=0;i<900;i++){c.fillStyle=r()<.5?'#0002':'#fff1';c.fillRect(r()*w,r()*h,1+r()*2,3+r()*9)}
 })
 bark.wrapS=bark.wrapT=T.RepeatWrapping;leaf.anisotropy=4
 const P=[],U=[],I=[],N=[],H=11,bend=t=>t*t*1.15
 for(let i=0;i<=11;i++)for(let j=0;j<=10;j++){const t=i/11,a=j/10*Math.PI*2,R=.3*Math.exp(-t*9)+.19-.045*t+(t>.93?.1*(t-.93)/.07:0);P.push(bend(t)+Math.cos(a)*R,t*H,Math.sin(a)*R);N.push(Math.cos(a),0,Math.sin(a));U.push(j/10*2,t*9)}
 for(let i=0;i<11;i++)for(let j=0;j<10;j++){const k=i*11+j;I.push(k,k+11,k+1,k+1,k+11,k+12)}
 const trunk=new T.BufferGeometry();trunk.setAttribute('position',new T.Float32BufferAttribute(P,3));trunk.setAttribute('normal',new T.Float32BufferAttribute(N,3));trunk.setAttribute('uv',new T.Float32BufferAttribute(U,2));trunk.setIndex(I)
 const p=[],u=[],n=[],q=[],col=[]
 // corona: fronde giovani dritte, adulte ad arco, qualcuna secca che pende
 for(let f=0;f<30;f++){
  const a=f*2.39996,age=f/29,dead=f>26,el=1.25-age*1.55-(dead?.55:0),L=3.7+r()*.9-(age<.2?.8:0),W=.62,ca=Math.cos(a),sa=Math.sin(a)
  let x=.08,y=H-.05,e=el;const S=7,base=p.length/3
  for(let i=0;i<=S;i++){const t=i/S,w=W*(1-.25*t);const nx=-Math.sin(e),ny=Math.cos(e)
   for(const s of [-1,0,1]){const fold=s?-.26*w*(1+age):0;p.push(bend(1)+ca*(x+nx*fold)-sa*s*w,y+ny*fold,sa*(x+nx*fold)+ca*s*w);n.push(ca*nx*.4-sa*s*.35,.9,sa*nx*.4+ca*s*.35);u.push(t,.5+s*.5);const k=dead?1:.82+.35*(1-age);col.push(dead?1.5:k,dead?.95:k,dead?.8:k)}
   x+=Math.cos(e)*L/S;y+=Math.sin(e)*L/S;e-=(dead?.1:.17+.12*age)+t*.06}
  for(let i=0;i<S;i++)for(let s=0;s<2;s++){const k=base+i*3+s;q.push(k,k+3,k+1,k+1,k+3,k+4)}
 }
 const crown=new T.BufferGeometry();crown.setAttribute('position',new T.Float32BufferAttribute(p,3));crown.setAttribute('normal',new T.Float32BufferAttribute(n,3));crown.setAttribute('uv',new T.Float32BufferAttribute(u,2));crown.setAttribute('color',new T.Float32BufferAttribute(col,3));crown.setIndex(q)
 const m=new T.MeshStandardMaterial({map:leaf,vertexColors:true,alphaTest:.42,side:T.DoubleSide,roughness:.72})
 const {tronco,fronde}=palma(0,2)
 const uv=fronde.getAttribute('uv')
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i))
 trunk.dispose()
 crown.dispose()
 return parts=[tronco,new T.MeshStandardMaterial({map:bark,roughness:.95}),fronde,m]
}
/** Palme istanziate: trees = [x,y,z,scala,angolo]. Restituisce la funzione che tiene solo quelle in vista */
export function palms(group,trees){
 const [tg,tm,cg,cm]=parts||build(),make=(g,m)=>{const o=new T.InstancedMesh(g.clone(),m,Math.max(1,trees.length));o.frustumCulled=false;o.castShadow=o.receiveShadow=true;group.add(o);return o}
 const A=make(tg,dissolve(alVento(tm.clone(),TRONCO),318,42)),B=make(cg,dissolve(alVento(cm.clone(),FRONDE),318,42));A.castShadow=false;B.userData.noAO=true
 // anche l'ombra si muove
 A.customDepthMaterial=alVento(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),TRONCO);B.customDepthMaterial=alVento(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:cm.map,alphaTest:.42,side:T.DoubleSide}),FRONDE)
 const o=new T.Object3D(),M=trees.map(([x,y,z,s,a])=>{o.position.set(x,y,z);o.rotation.y=a;o.scale.setScalar(s);o.updateMatrix();return o.matrix.clone()}),d=new T.Vector3()
 return (cam,all)=>{let n=0;cam.getWorldDirection(d);if(all)d.set(0,0,0)
  for(let i=0;i<trees.length;i++){const x=trees[i][0]-cam.position.x,z=trees[i][2]-cam.position.z;if(x*x+z*z>101000||x*d.x+z*d.z<-12)continue;A.setMatrixAt(n,M[i]);B.setMatrixAt(n++,M[i])}
  for(const m of [A,B]){m.count=n;m.instanceMatrix.needsUpdate=true}}
}
/** oggetti ripetuti lungo le strade: si disegnano solo entro `far` metri. list = [x,y,z,angolo,scalaX] */
export function strewn(group,geo,mat,list,far,shadow=true){
 const m=new T.InstancedMesh(geo,dissolve(mat.clone(),far,far*.2),Math.min(1600,Math.max(1,list.length)));m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=true;group.add(m)
 const o=new T.Object3D(),d=new T.Vector3(),M=list.map(([x,y,z,a,k])=>{o.position.set(x,y,z);o.rotation.y=a||0;o.scale.set(k||1,1,1);o.updateMatrix();return o.matrix.clone()});let px=1e9,pz=0,pa=0,pb=0
 const tick=(cam,all)=>{cam.getWorldDirection(d);if(all)d.set(0,0,0);if(Math.abs(cam.position.x-px)+Math.abs(cam.position.z-pz)<4&&(d.x*pa+d.z*pb>.985||all&&!pa&&!pb))return
  px=cam.position.x;pz=cam.position.z;const l=Math.hypot(d.x,d.z)||1;pa=d.x/l;pb=d.z/l;let n=0
  for(let i=0;i<list.length&&n<m.instanceMatrix.count;i++){const x=list[i][0]-px,z=list[i][2]-pz;if(x*x+z*z>far*far||x*pa+z*pb<-14)continue;m.setMatrixAt(n++,M[i])}
  m.count=n;m.instanceMatrix.needsUpdate=true}
 const home=M.map(q=>q.clone()),at=list.map(q=>[q[0],q[2]])
 /** sposta l'elemento i (matrice nuova) oppure lo rimette al suo posto (senza matrice) */
 tick.move=(i,q)=>{if(!M[i])return;M[i].copy(q||home[i]);list[i]=[...list[i]];list[i][0]=q?q.elements[12]:at[i][0];list[i][2]=q?q.elements[14]:at[i][1];px=1e9}
 return tick
}
