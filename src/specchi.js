// Specchietti veri: il vetro mostra quello che c'è dietro. Si ridisegna uno specchio per fotogramma, così il gioco resta fluido.
import * as T from 'three'
const V=(x,y,z)=>new T.Vector3(x,y,z)
/** Ritaglia dal modello i triangoli del vetro: box = [min,max] in coordinate dell'auto, n = verso di chi guarda */
function pane(body,mesh,box,n,push){
 body.updateWorldMatrix(true,true);const M=body.matrixWorld.clone().invert().multiply(mesh.matrixWorld),P=mesh.geometry.attributes.position,I=mesh.geometry.index,b=new T.Box3(V(...box[0]),V(...box[1])).expandByScalar(.003),v=[V(),V(),V()],q=V(),e=V(),out=[]
 const right=V(0,1,0).cross(n).normalize(),up=n.clone().cross(right)
 for(let i=0;i<I.count;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I.getX(i+k)).applyMatrix4(M);if(!v.every(p=>b.containsPoint(p)))continue;q.copy(v[1]).sub(v[0]).cross(e.copy(v[2]).sub(v[0])).normalize();if(Math.abs(q.dot(n))<.86)continue;if(q.dot(n)<0)out.push(v[0].clone(),v[2].clone(),v[1].clone());else out.push(v[0].clone(),v[1].clone(),v[2].clone())}
 if(!out.length)return null
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of out){const x=p.dot(right),y=p.dot(up);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const uv=[],pos=[],c=V();for(const p of out){uv.push(1-(p.dot(right)-x0)/(x1-x0),(p.dot(up)-y0)/(y1-y0));p.addScaledVector(n,push);pos.push(p.x,p.y,p.z);c.addScaledVector(p,1/out.length)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 return {g,c,aspect:(x1-x0)/(y1-y0)}
}
/** vetro costruito, per i modelli che non ne hanno uno separato: ovale largo w e alto h, girato verso n */
function oval({c,w,h,tilt=0,e=2},n){
 const g=new T.CircleGeometry(.5,48);if(e!==2){const P=g.attributes.position;for(let i=1;i<P.count;i++){const x=P.getX(i)*2,y=P.getY(i)*2;P.setXY(i,Math.sign(x)*Math.abs(x)**(2/e)*.5,Math.sign(y)*Math.abs(y)**(2/e)*.5)}}g.scale(w,h,1);g.rotateZ(tilt);const P=g.attributes.position,uv=[];for(let i=0;i<P.count;i++)uv.push(.5-P.getX(i)/w,.5+P.getY(i)/h);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),n));g.translate(...c);return {g,aspect:w/h}
}
/** cornice lungo il bordo del vetro: senza, su un fondo chiaro lo specchio sembra tagliato */
function frame(g,r){
 const P=g.attributes.position,I=g.index,N=I?I.count:P.count,key=i=>P.getX(i).toFixed(4)+P.getY(i).toFixed(4)+P.getZ(i).toFixed(4),E=new Map(),at={};for(let t=0;t<N;t+=3)for(let k=0;k<3;k++){const i=I?I.getX(t+k):t+k,j=I?I.getX(t+(k+1)%3):t+(k+1)%3,a=key(i),b=key(j);if(a===b)continue;at[a]=i;at[b]=j;if(E.has(b+'|'+a))E.delete(b+'|'+a);else E.set(a+'|'+b,[a,b])}
 const next={};for(const [a,b] of E.values())next[a]=b;const L=[];let a=Object.keys(next)[0];const from=a;while(a&&L.length<400){L.push(V().fromBufferAttribute(P,at[a]));const b=next[a];delete next[a];a=b;if(a===from)break}
 if(L.length<5)return null;const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(L,true,'centripetal'),Math.max(48,L.length*3),r,8,true),new T.MeshStandardMaterial({color:0x101012,roughness:.4,metalness:.3}));m.castShadow=true;return m
}
/** list = [{mesh,box,n,from,dir,fov,w,h,hide}] in coordinate dell'auto */
export function mirrors(body,list,car={}){
 const all=[],inView=new T.Frustum(),pv=new T.Matrix4(),ball=new T.Sphere();let tick=0,side=0
 for(const s of list){
  const n=V(...s.n).normalize(),k=s.pane?oval(s.pane,n):s.mesh&&pane(body,s.mesh,s.box,n,.0016);if(!k)continue
  const rt=new T.WebGLRenderTarget(s.w,s.h,{type:T.HalfFloatType}),m=new T.Mesh(k.g,new T.MeshBasicMaterial({map:rt.texture,color:new T.Color(.86,.9,.93),side:T.DoubleSide}));m.userData.noAO=m.userData.sempre=true;m.visible=false
  if(s.rim){const q=frame(k.g,s.rim);if(q){if(s.steel){q.material.color.setHex(0xd2d6da);q.material.metalness=1;q.material.roughness=.12}body.add(q)}}
  const p=s.mesh?.parent;body.add(m);p?.name==='door_l'&&p.attach(m)
  const cam=new T.PerspectiveCamera(s.fov,k.aspect,.12,2300);all.push({m,rt,cam,s,ready:false})
 }
 const a=V(),b=V()
 return {all,
  show(on){for(const q of all)q.m.visible=on&&q.ready},
  /** Disegna lo specchio di turno, un fotogramma sì e uno no. Al centro si guarda di più: ha metà dei turni, i laterali si dividono il resto.
   * eye = camera di chi guida; hide = cose da non mostrare. Mai nascondere tutta l'auto: spegnerebbe i fari e farebbe ricompilare i materiali. */
  draw(renderer,scene,eye,hide){
   if(!all.length||++tick%2)return
   inView.setFromProjectionMatrix(pv.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse))
   const seen=all.filter(q=>{if(!q.m.visible)q.m.updateWorldMatrix(true,false);q.m.geometry.boundingSphere||q.m.geometry.computeBoundingSphere();return inView.intersectsSphere(ball.copy(q.m.geometry.boundingSphere).applyMatrix4(q.m.matrixWorld))});if(!seen.length)return
   const rest=seen.filter(q=>!q.s.hide),mid=seen.find(q=>q.s.hide),q=mid&&(tick%4===0||!rest.length)?mid:rest[side++%rest.length],M=body.matrixWorld,was=hide.map(o=>o.visible),r=body.children.map(o=>o.visible),auto=renderer.shadowMap.autoUpdate
   q.cam.position.copy(a.set(...q.s.from).applyMatrix4(M));q.cam.up.set(0,1,0);q.cam.lookAt(b.set(...q.s.dir).multiplyScalar(20).add(V(...q.s.from)).applyMatrix4(M));q.cam.updateMatrixWorld(true)
   hide.forEach(o=>o.visible=false);for(const o of all)o.m.visible=false;car.before?.(!!q.s.hide);if(q.s.hide)for(const o of body.children)if(!o.isLight)o.visible=false
   ;(body.parent||body).updateMatrixWorld();renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(q.rt);renderer.clear();renderer.render(scene,q.cam);renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=auto
   body.children.forEach((o,i)=>o.visible=r[i]);car.after?.();hide.forEach((o,i)=>o.visible=was[i]);q.ready=true;for(const o of all)o.m.visible=o.ready
  }}
}
