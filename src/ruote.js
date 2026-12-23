// Ruote: trova dove appoggiano le gomme, stacca le ruote dalle auto che le hanno saldate alla carrozzeria
// e chiude il fondo dei cerchi, così tra le razze non si vede più dall'altra parte.
import * as T from 'three'
const v=new T.Vector3(),M=new T.Matrix4(),I=new T.Matrix4()
const deep=new T.MeshStandardMaterial({color:0x0a0a0b,roughness:.96,side:T.DoubleSide}),plate=new T.CircleGeometry(1,28)
const back=()=>{const m=new T.Mesh(plate,deep);m.name='rim_fondo';m.rotation.y=Math.PI/2;m.userData.nodent=true;return m}
/** Assi dell'auto ferma col muso verso −z: centro, raggio e larghezza delle gomme, misurati dove toccano terra */
export function axles(root){
 root.updateMatrixWorld(true);I.copy(root.matrixWorld).invert();const P=[]
 root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;M.multiplyMatrices(I,o.matrixWorld);const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);if(v.y<.2&&Math.abs(v.x)>.3)P.push([Math.abs(v.x),v.y,v.z])}})
 const out=[]
 for(const s of [-1,1]){
  const A=P.filter(p=>p[2]*s>.5);if(A.length<20)return null
  const y0=Math.min(...A.map(p=>p[1])),foot=A.filter(p=>p[1]<y0+.01);let z=foot.reduce((a,p)=>a+p[2],0)/foot.length,r=.33
  const xs=A.filter(p=>p[1]<y0+.05&&Math.abs(p[2]-z)<.12).map(p=>p[0]).sort((a,b)=>a-b),xi=xs[xs.length*.02|0],xo=xs[xs.length*.98|0]
  // raggio dalla curva del battistrada, a sinistra e a destra del punto d'appoggio
  const B=A.filter(p=>p[0]>xi-.01&&p[0]<xo+.01&&p[1]>y0+.03&&p[1]<y0+.15&&Math.abs(p[2]-z)<.34)
  for(let n=0;n<5&&B.length>6;n++){
   const side=k=>{const R=B.filter(p=>(p[2]-z)*k>0).map(p=>{const y=p[1]-y0;return ((p[2]-z)**2+y*y)/(2*y)}).sort((a,b)=>b-a);return R[R.length*.03|0]||r}
   const a=side(-1),b=side(1),half=q=>Math.sqrt(Math.max(0,2*q*.09-.0081));r=(a+b)/2;z+=(half(b)-half(a))/2
  }
  out.push({z,y:y0,r:T.MathUtils.clamp(r,.24,.46),xi,xo})
 }
 return out
}
/** Sposta i triangoli delle ruote in due gruppi, uno per asse, che possono girare. Va fatto dopo la finitura dei materiali */
export function splitAxles(root,note){
 // note: [z, raggio, interno, esterno] dei due assi, quando sono già misurati
 const A=note?.map(([z,r,xi,xo])=>({z,y:0,r,xi,xo}))||axles(root);if(!A)return
 root.updateMatrixWorld(true)
 for(const [n,a] of A.entries()){
  const g=new T.Group(),cy=a.y+a.r;g.name=n?'asse_r':'asse_f';g.position.set(0,cy,a.z);g.userData.r=a.r;g.userData.nodent=true;g.userData.x=(a.xi+a.xo)/2
  // i pezzi già finiti nell'altro asse non si toccano più
  const list=[];root.traverse(o=>{if(o.isMesh&&!/^asse_/.test(o.parent.name))list.push(o)})
  for(const o of list){
   const p=o.geometry.attributes.position,ix=o.geometry.index;if(!ix)continue
   M.multiplyMatrices(I.copy(root.matrixWorld).invert(),o.matrixWorld);const yes=new Uint8Array(p.count)
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);const x=Math.abs(v.x);yes[i]=x>a.xi-.05&&x<a.xo+.035&&Math.hypot(v.y-cy,v.z-a.z)<a.r*1.014?1:0}
   const on=[],off=[];for(let i=0;i<ix.count;i+=3){const q=ix.getX(i),w=ix.getX(i+1),e=ix.getX(i+2);(yes[q]&&yes[w]&&yes[e]?on:off).push(q,w,e)}
   if(on.length<30)continue
   const part=(idx,mine)=>{const G=new T.BufferGeometry();for(const k in o.geometry.attributes)G.setAttribute(k,o.geometry.attributes[k]);G.setIndex(idx);G.computeBoundingSphere();if(mine){G.boundingSphere.center.set(0,cy,a.z).applyMatrix4(M.clone().invert());G.boundingSphere.radius=1.25/M.getMaxScaleOnAxis()}return G}
   const m=new T.Mesh(part(on,1),o.material);m.name='rim_'+o.name;m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.applyMatrix4(new T.Matrix4().makeTranslation(0,-cy,-a.z).multiply(M));g.add(m)
   if(off.length)o.geometry=part(off);else o.removeFromParent()
  }
  if(!g.children.length)continue
  for(const s of [-1,1]){const b=back();b.position.x=s*(a.xi+.02);b.scale.setScalar(a.r*.8);g.add(b)}
  root.add(g)
 }
}
const halves=new WeakMap()
/** Per l'auto che guidi: i due assi diventano quattro ruote che sterzano. Restituisce [ant. sx, ant. dx, post. sx, post. dx] */
export function fourWheels(m){
 const out=[]
 for(const n of ['asse_f','asse_r']){
  const g=m.getObjectByName(n);if(!g)return []
  for(const s of [-1,1]){
   const w=new T.Group();w.name='wheel_'+n+s;w.rotation.order='YXZ';w.position.set(s*g.userData.x,g.position.y,g.position.z)
   for(const o of g.children){
    if(o.name==='rim_fondo'){if(o.position.x*s>0){const b=o.clone();b.position.x-=s*g.userData.x;w.add(b)}continue}
    let H=halves.get(o.geometry);if(!H)halves.set(o.geometry,H={})
    H[s]??=(()=>{const p=o.geometry.attributes.position,ix=o.geometry.index,a=[];for(let i=0;i<ix.count;i+=3){v.fromBufferAttribute(p,ix.getX(i)).applyMatrix4(o.matrix);if(v.x*s>0)a.push(ix.getX(i),ix.getX(i+1),ix.getX(i+2))}const G=new T.BufferGeometry();for(const k in o.geometry.attributes)G.setAttribute(k,o.geometry.attributes[k]);G.setIndex(a);G.boundingSphere=o.geometry.boundingSphere.clone();return G})()
    const q=new T.Mesh(H[s],o.material);q.name=o.name;q.castShadow=o.castShadow;q.receiveShadow=o.receiveShadow;q.applyMatrix4(new T.Matrix4().makeTranslation(-s*g.userData.x,0,0).multiply(o.matrix));w.add(q)
   }
   g.parent.add(w);out.push(w)
  }
  g.removeFromParent()
 }
 return out
}
/** Chiude il fondo dei cerchi nelle auto che hanno già le ruote separate */
export function rimBacks(root){
 root.updateMatrixWorld(true);I.copy(root.matrixWorld).invert();const B=new T.Box3(),q=new T.Vector3()
 for(const n of ['lf','rf','lr','rr','fl','fr','rl']){
  const w=root.getObjectByName('wheel_'+n);if(!w)continue;B.makeEmpty()
  w.traverse(o=>{if(!o.isMesh)return;M.multiplyMatrices(I,o.matrixWorld);const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=2)B.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(M))})
  if(B.isEmpty())continue;B.getCenter(v);B.getSize(q);const s=Math.sign(v.x)||1,b=back(),R=Math.min(q.y,q.z)/2
  b.position.set(s>0?B.min.x+.03:B.max.x-.03,v.y,v.z);b.scale.setScalar(R*.8);root.add(b);b.updateMatrixWorld(true);w.attach(b)
 }
}
