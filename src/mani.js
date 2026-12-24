// Mani e avambracci di chi guida, visti da dentro l'auto. Le dita avvolgono davvero la corona del volante:
// ogni falange viene appoggiata sul tubo, partendo dalle nocche. Modello: WebXR generic hand (Amazon, licenza MIT).
import * as T from 'three'
import {glb} from './draco.js'
import leftUrl from './assets/mani/left.glb'
import rightUrl from './assets/mani/right.glb'
import {worn} from './orologi.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),FING=['index','middle','ring','pinky'],SEG=['phalanx-proximal','phalanx-intermediate','phalanx-distal','tip']
const smooth=T.MathUtils.smoothstep
let pores=null
/** grana della pelle: pieghe e pori leggeri */
function grain(){
 if(pores)return pores
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<d.data.length;i+=4){const v=118+r()*46;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
 x.putImageData(d,0,0);x.globalAlpha=.16;x.strokeStyle='#2a2a2a';for(let i=0;i<520;i++){const a=r()*256,b=r()*256,k=r()*6.28;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(k)*9,b+Math.sin(k)*9);x.stroke()}
 pores=new T.CanvasTexture(c);pores.wrapS=pores.wrapT=T.RepeatWrapping;pores.repeat.set(5,5);return pores
}
/** Tubo con sezioni ellittiche: rings = [[distanza lungo z, mezza larghezza x, mezzo spessore y]] */
function sleeve(rings,mat,seg=26){
 const P=[],U=[],I=[];rings.forEach(([z,a,b],i)=>{for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2;P.push(Math.cos(t)*a,Math.sin(t)*b,z);U.push(k/seg*3,z*9)}if(i)for(let k=0;k<seg;k++){const o=(i-1)*(seg+1)+k,p=o+seg+1;I.push(o,p,o+1,o+1,p,p+1)}})
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
 const m=new T.Mesh(g,mat);mat.side=T.DoubleSide;return m
}
/** orologio comprato in gioielleria: cinturino attorno al polso e cassa vera, con l'ora giusta */
export function bought(i){
 const g=new T.Group(),o=worn(i)
 const head=new T.Group();head.name='quadrante';head.position.y=.0245;o.root.rotation.set(-Math.PI/2,0,-Math.PI/2,'YXZ');o.root.rotation.order='YXZ';o.root.rotation.set(-Math.PI/2,Math.PI/2,0);o.root.position.y=.004;head.add(o.root);g.add(head)
 g.userData.face=f=>{head.position.set(-Math.sin(f)*.0245,Math.cos(f)*.0245,0);head.rotation.z=f};return g
}
function watch(){
 const g=new T.Group(),steel=new T.MeshStandardMaterial({color:0xc4c8cc,metalness:1,roughness:.22}),strap=new T.MeshStandardMaterial({color:0x17120f,roughness:.62})
 g.add(sleeve([[-.011,.0325,.0245],[-.009,.034,.026],[.009,.0345,.0265],[.011,.033,.025]],strap))
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#0d1220';x.arc(128,128,128,0,7);x.fill();x.strokeStyle='#e8ecf0';for(let i=0;i<60;i++){const a=i/60*6.2832,b=i%5?112:98;x.lineWidth=i%5?2:7;x.beginPath();x.moveTo(128+Math.cos(a)*b,128+Math.sin(a)*b);x.lineTo(128+Math.cos(a)*120,128+Math.sin(a)*120);x.stroke()}
 for(const [a,l,w] of [[-1,62,9],[.6,92,6]]){x.lineWidth=w;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.cos(a)*l,128+Math.sin(a)*l);x.stroke()}
 const face=new T.CanvasTexture(c);face.colorSpace=T.SRGBColorSpace
 const head=new T.Group();const cs=new T.Mesh(new T.CylinderGeometry(.0205,.0215,.0095,40),steel);cs.position.y=.029;const bz=new T.Mesh(new T.TorusGeometry(.0185,.0024,12,40).rotateX(Math.PI/2),steel);bz.position.y=.0342
 const dl=new T.Mesh(new T.CircleGeometry(.0172,36).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:face,roughness:.12,metalness:.1}));dl.position.y=.0343;const cr=new T.Mesh(new T.CylinderGeometry(.0028,.0028,.006,14).rotateZ(Math.PI/2),steel);cr.position.set(-.024,.029,0);for(const o of [cs,bz,dl,cr])o.position.y-=.0245;head.add(cs,bz,dl,cr);g.add(head);
 /** quadrante girato attorno al polso verso chi guida */
 g.userData.face=f=>{head.position.set(-Math.sin(f)*.0325,Math.cos(f)*.0245,0);head.rotation.z=f};g.userData.face(0);return g
}
/**
 * hub: gruppo fermo col centro sull'asse del volante (x destra, y in alto lungo il piano, z verso chi guida)
 * turn: gruppo dentro hub che gira col volante. O = {R raggio, rho spessore, w profondità del centro del tubo, phi altezza delle mani}
 */
/** protezioni rigide dei guanti da moto: nocche e falangi, dal lato opposto alla manopola */
function armor(group,C,r,n,t,pos,o){
 const hard=new T.MeshPhysicalMaterial({color:0x0b0b0d,roughness:.34,metalness:.1,clearcoat:.7,clearcoatRoughness:.25}),red=new T.MeshStandardMaterial({color:0x8f1512,roughness:.5}),ball=new T.SphereGeometry(1,20,14)
 const plate=(p,d,w,l,h,m)=>{const up=p.clone().sub(C);up.addScaledVector(t,-up.dot(t)).addScaledVector(d,-up.dot(d)).normalize();const q=new T.Mesh(ball,m),x=d.clone().cross(up).normalize();q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,d));q.position.copy(p).addScaledVector(up,.0088);q.scale.set(w,h,l);group.add(q)}
 for(const f of FING){const a=pos[f+'-finger-phalanx-proximal'],b=pos[f+'-finger-phalanx-intermediate'],c=pos[f+'-finger-phalanx-distal'];if(!a||!b||!c)continue;const k=f==='pinky'?.82:1,d=b.clone().sub(a).normalize(),e=c.clone().sub(b).normalize()
  plate(a.clone().addScaledVector(d,.001),d,.0098*k,.0125*k,.0052,hard);plate(a.clone().lerp(b,.6),d,.0068*k,.0105*k,.0036,hard);plate(b.clone().lerp(c,.5),e,.006*k,.0075*k,.003,red)}
}
export function hands(hub,turn,O){
 const skin=new T.MeshPhysicalMaterial({color:0xc58a66,roughness:.52,vertexColors:true,bumpMap:grain(),bumpScale:.35,sheen:.35,sheenRoughness:.5,sheenColor:new T.Color(0x7a2f1c)}),bare=skin.clone(),cloth=new T.MeshStandardMaterial({color:0x15161a,roughness:.72,bumpMap:grain(),bumpScale:.8})
 bare.vertexColors=false;if(O.glove){skin.vertexColors=false;skin.bumpScale=bare.bumpScale=1.1}
 const sides=[]
 for(const [url,o] of [[leftUrl,-1],[rightUrl,1]])if(!O.side||O.side===o)glb.loadAsync(url).then(g=>{
  const mesh=g.scene.getObjectByProperty('isSkinnedMesh',true),bones=Object.fromEntries(mesh.skeleton.bones.map(b=>[b.name,b])),inv=mesh.skeleton.boneInverses,bind={},rot={}
  mesh.skeleton.bones.forEach((b,i)=>{const m=inv[i].clone().invert();bind[b.name]=V().setFromMatrixPosition(m);rot[b.name]=new T.Quaternion().setFromRotationMatrix(m)})
  // colore: nocche e punte più rosate, unghie chiare
  const mid=bind['middle-finger-phalanx-proximal'],h0=mid.clone().sub(bind.wrist).normalize(),a0=bind['index-finger-phalanx-proximal'].clone().sub(bind['pinky-finger-phalanx-proximal']);a0.addScaledVector(h0,-a0.dot(h0)).normalize()
  const back0=h0.clone().cross(a0).multiplyScalar(o>0?1:-1) // lato del dorso
  {const P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal,C=new Float32Array(P.count*3),p=V(),n=V(),q=V()
   if(new T.Vector3(0,0,0).add(bind['thumb-tip']).sub(mid).dot(back0)>0)back0.negate()
   for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i).applyMatrix4(mesh.bindMatrix);n.fromBufferAttribute(N,i);let r=0,nail=0
    for(const f of [...FING.map(f=>f+'-finger-'),'thumb-']){for(const s of f==='thumb-'?['phalanx-distal']:['phalanx-proximal','phalanx-intermediate','phalanx-distal']){q.copy(bind[f+s]);r=Math.max(r,(1-smooth(p.distanceTo(q),.006,.02))*Math.max(0,n.dot(back0)*.6+.4))}
     const t=bind[f+'tip'],d=t.clone().sub(bind[f+'phalanx-distal']).normalize(),u=q.copy(p).sub(t).dot(d);const side=q.addScaledVector(d,-u).length();if(f!=='thumb-'&&n.dot(back0)>.62&&u>-.0125&&u<.0035&&side<.0095)nail=1}
    const c=nail?[1.24,1.16,1.12]:[1+r*.07,1-r*.13,1-r*.15];C.set(c,i*3)}
   mesh.geometry.setAttribute('color',new T.BufferAttribute(C,3))}
  // guanto: la pelle conciata è più spessa della mano
  if(O.glove){const P=mesh.geometry.attributes.position,N=mesh.geometry.attributes.normal;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)*.0013,P.getY(i)+N.getY(i)*.0013,P.getZ(i)+N.getZ(i)*.0013)}
  mesh.material=skin;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true
  const group=new T.Group();group.add(g.scene);g.scene.traverse(q=>{if(q!==mesh&&!q.isBone&&q!==g.scene){q.position.set(0,0,0);q.quaternion.identity();q.scale.setScalar(1)}});turn.add(group)
  // assi sul volante: r verso l'esterno, t lungo la corona verso l'alto, z verso chi guida
  const al=o>0?O.phi:Math.PI-O.phi,r=V(Math.cos(al),Math.sin(al),0),t=V(-Math.sin(al)*o,Math.cos(al)*o,0),n=V(0,0,1),C=V(r.x*O.R,r.y*O.R,O.w)
  const L=(a,b)=>bind[a].distanceTo(bind[b])
  // il palmo appoggia davanti e fuori, il polso resta più basso e più vicino a chi guida
  const lay=O.lay||[-.8,.5,-.12],h=V().addScaledVector(n,lay[0]).addScaledVector(t,lay[1]).addScaledVector(r,lay[2]).normalize(),a=t.clone().addScaledVector(h,-t.dot(h)).normalize(),R=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(h,a,h.clone().cross(a)).multiply(new T.Matrix4().makeBasis(h0,a0,h0.clone().cross(a0)).transpose()))
  const root=C.clone().addScaledVector(r,O.rho+.0165).addScaledVector(n,.006).sub(mid.clone().sub(bind.wrist).applyQuaternion(R))
  const pos={},put=(name,p,q)=>{pos[name]=p;const b=bones[name],par=b.parent;b.position.copy(p);b.quaternion.copy(q);if(par?.isBone){b.position.sub(par.position).applyQuaternion(par.quaternion.clone().invert());b.quaternion.premultiply(par.quaternion.clone().invert())}}
  const world=name=>bind[name].clone().sub(bind.wrist).applyQuaternion(R).add(root),turnTo=(from,to,name)=>new T.Quaternion().setFromUnitVectors(from.clone().applyQuaternion(R).normalize(),to.clone().normalize()).multiply(R).multiply(rot[name])
  for(const k in bind)put(k,world(k),R.clone().multiply(rot[k]))
  for(const f of FING){
   const N=SEG.map(s=>f+'-finger-'+s),p0=world(N[0]),D=p0.clone().sub(C),s=D.dot(t);let be=Math.atan2(-D.dot(n),D.dot(r)),rad=Math.hypot(D.dot(n),D.dot(r)),p=p0
   for(let i=0;i<3;i++){
    const len=L(N[i],N[i+1]),want=O.rho+[.0115,.0095,.008][i],cos=(rad*rad+want*want-len*len)/(2*rad*want);be+=cos>=1?0:Math.acos(Math.max(-1,cos));rad=want
    const e=C.clone().addScaledVector(r,Math.cos(be)*rad).addScaledVector(n,-Math.sin(be)*rad).addScaledVector(t,s*.94),d=e.sub(p).normalize(),q=turnTo(bind[N[i+1]].clone().sub(bind[N[i]]),d,N[i])
    put(N[i],p,q);p=p.clone().addScaledVector(d,len);if(i===2)put(N[3],p,turnTo(bind[N[3]].clone().sub(bind[N[2]]),d,N[3]))
   }
  }
  if(O.glove)armor(group,C,r,n,t,pos,o)
  // in moto il pollice passa sotto la manopola e la chiude; in auto è disteso sulla faccia davanti della corona
  if(O.wrap){const N=['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip'],slide=[.62,.3,-.05];let p=world(N[0])
   for(let i=0;i<3;i++){const D=p.clone().sub(C),s=D.dot(t),len=L(N[i],N[i+1]),ds=len*slide[i],flat=Math.sqrt(len*len-ds*ds),want=O.rho+[.0145,.0125,.0105][i],rad=Math.hypot(D.dot(n),D.dot(r)),cos=(rad*rad+want*want-flat*flat)/(2*rad*want),be=Math.atan2(D.dot(n),D.dot(r))+(cos>=1?0:Math.acos(Math.max(-1,cos)))
    const d=C.clone().addScaledVector(r,Math.cos(be)*want).addScaledVector(n,Math.sin(be)*want).addScaledVector(t,s+ds).sub(p).normalize();put(N[i],p,turnTo(bind[N[i+1]].clone().sub(bind[N[i]]),d,N[i]));p=p.clone().addScaledVector(d,len);if(i===2)put(N[3],p,turnTo(bind[N[3]].clone().sub(bind[N[2]]),d,N[3]))}}
  else{const N=['thumb-metacarpal','thumb-phalanx-proximal','thumb-phalanx-distal','thumb-tip'],dirs=O.thumb||[[.55,-.62,-.3],[.86,-.5,-.12],[.95,-.2,-.24]];let p=world(N[0])
   dirs.forEach(([u,v,w],i)=>{const d=V().addScaledVector(t,u).addScaledVector(r,v).addScaledVector(n,w).normalize();put(N[i],p,turnTo(bind[N[i+1]].clone().sub(bind[N[i]]),d,N[i]));p=p.clone().addScaledVector(d,L(N[i],N[i+1]));if(i===2)put(N[3],p,turnTo(bind[N[3]].clone().sub(bind[N[2]]),d,N[3]))})}
  // avambraccio con manica, orologio al polso sinistro
  const arm=new T.Group();hub.add(arm);const fore=sleeve([[-.014,.0225,.0165],[.0,.0268,.0205],[.012,.0276,.0232],[.05,.0278,.0236],[.08,.0345,.0265],[.15,.0415,.034],[.3,.046,.041]],bare),cuff=sleeve([[.062,.034,.0265],[.057,.0385,.0305],[.061,.0412,.0335],[.078,.0425,.0348],[.086,.0412,.0338],[.093,.0425,.0352],[.16,.05,.0445],[.34,.064,.058]],cloth);arm.add(fore,cuff)
  // dal gomito alla spalla: chiude la manica, che altrimenti da vicino si vede vuota
  const alto=sleeve([[-.066,.002,.002],[-.061,.03,.029],[-.044,.052,.05],[-.018,.0655,.0625],[.012,.0675,.0645],[.1,.068,.066],[.2,.073,.072],[.27,.074,.073],[.315,.052,.052],[.335,.002,.002]],cloth);alto.position.z=.33;alto.receiveShadow=true;arm.add(alto)
  if(O.glove){const strap=sleeve([[.028,.03,.0255],[.029,.0315,.027],[.047,.0322,.0277],[.048,.0305,.026]],new T.MeshStandardMaterial({color:0x26262b,roughness:.85})),tab=new T.Mesh(new T.BoxGeometry(.017,.0035,.0175),new T.MeshStandardMaterial({color:0x8f1512,roughness:.6}));tab.position.set(.008,.0272,.038);tab.rotation.z=-.22;arm.add(strap,tab)}
  if(o<0&&!O.glove){const w=watch();w.position.z=.031;arm.add(w)}
  for(const m of [fore,cuff])m.receiveShadow=true
  sides.push({o,arm,cuff,alto,wrist:root.clone().addScaledVector(h,-.004),back:back0.clone().applyQuaternion(R),group,watch:O.glove?null:arm.children[3]})
 }).catch(e=>console.warn('mani',e))
 const FRONTE=V(0,0,1),Y4=new T.Quaternion(),X=V(),Y=V(),Z=V(),M=new T.Matrix4(),w=V(),e=V()
 return {skin,bare,cloth,sides,
  /** gira gli avambracci: dal polso, che segue il volante, al gomito che accompagna */
  look:0,tick(){
   for(const s of sides){
    // la manica sinistra sale quando si guarda l'ora
    if(s.o<0&&s.cuff){const k=this.look*this.look*(3-2*this.look);s.cuff.position.z=.045*k;s.cuff.scale.set(1+.06*k,1+.06*k,1)}
    w.copy(s.wrist).applyQuaternion(turn.quaternion)
    // il gomito accompagna la mano ma resta basso: a volante girato non copre la strada
    X.copy(w).sub(s.wrist).multiplyScalar(.42);if(X.y>0){X.x*=.75;X.z-=X.y*.12;X.y*=-.18}e.set(s.o*O.elbow[0],O.elbow[1],O.elbow[2]).add(X)
    Z.copy(e).sub(w).normalize();Y.copy(s.back).applyQuaternion(turn.quaternion);Y.addScaledVector(Z,-Y.dot(Z)).normalize();X.copy(Y).cross(Z);M.makeBasis(X,Y,Z);s.arm.quaternion.setFromRotationMatrix(M);s.arm.position.copy(w)
    {if(O.spalla)e.set(...O.spalla);else e.set(O.eye[0]+s.o*.185,O.eye[1]-.25,O.eye[2]);e.sub(w).addScaledVector(Z,-.33);const l=e.length();s.alto.quaternion.setFromUnitVectors(FRONTE,X.copy(e).divideScalar(l).applyQuaternion(Y4.copy(s.arm.quaternion).invert()));s.alto.scale.z=T.MathUtils.clamp(l/.27,.7,1.5)}
    if(s.watch){e.set(...O.eye).sub(w);s.watch.userData.face(Math.atan2(-e.dot(X),e.dot(Y))*.72)}
   }
  },
  /** cambia l'orologio: indice del catalogo o null, e l'ora del gioco */
  wear(i){for(const s of sides)if(s.watch){if(s.own!==i){s.own=i;const k=s.watch.scale.x,w=i==null?watch():bought(i);w.position.z=.031;w.scale.setScalar(k);s.watch.removeFromParent();s.arm.add(w);s.watch=w}}},
  dress(tone,sleeve,woman){skin.color.setHex(tone);bare.color.setHex(tone);cloth.color.setHex(sleeve);for(const s of sides)if(s.watch)s.watch.scale.setScalar(woman?.86:1)}}
}
