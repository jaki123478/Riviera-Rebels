// Ammaccature vere: nel punto dell'urto la lamiera rientra e si spiega. Ogni auto colpita riceve una sua copia della carrozzeria.
import * as T from 'three'
const M=new T.Matrix4(),I=new T.Matrix4(),N3=new T.Matrix3(),P=new T.Vector3(),Q=new T.Vector3()
// pieghe larghe e poche increspature: la lamiera si affossa, non diventa uno specchio rotto
const crease=(x,y,z)=>.86+.15*Math.sin(x*9+z*5)*Math.sin(y*11+x*3)+.045*Math.sin(x*22+y*17+z*15)
/** root: veicolo; d={x,z,nx,nz,k}: punto e verso dell'urto nelle coordinate del veicolo, k = violenza (m/s) */
export function dent(root,d,top=1.5){
 const depth=Math.min(.46,.03+d.k*.0155),R=.55+Math.min(.85,d.k*.036),list=[]
 root.updateMatrixWorld(true);I.copy(root.matrixWorld).invert()
 const walk=o=>{if(o.isSprite||o.userData.nodent||/^wheel|^rim|^asse/.test(o.name)||o.name==='cassone'&&!o.visible||o.type==='Bone'||o.isSkinnedMesh)return;if(o.isMesh)list.push(o);o.children.forEach(walk)};walk(root)
 const f=(x,y,z)=>{const q=Math.sqrt((x-d.x)**2+((y-.62)*.75)**2+(z-d.z)**2)/R;return q>=1?0:depth*(1-q)*(1-q)*(1+q)*crease(x,y,z)}
 for(const o of list){
  M.multiplyMatrices(I,o.matrixWorld);const g0=o.geometry;g0.boundingSphere||g0.computeBoundingSphere()
  P.copy(g0.boundingSphere.center).applyMatrix4(M);if(Math.hypot(P.x-d.x,P.z-d.z)>R+g0.boundingSphere.radius*M.getMaxScaleOnAxis())continue
  let g=g0;if(!o.userData.whole){g=g0.clone();o.userData.whole=g0;o.geometry=g;o.userData.start=g0.attributes.position}
  const p=g.attributes.position,n=g.attributes.normal,s=o.userData.start,back=M.clone().invert();N3.getNormalMatrix(M);const nb=new T.Matrix3().getNormalMatrix(back);let any=false
  for(let i=0;i<p.count;i++){
   P.fromBufferAttribute(p,i).applyMatrix4(M);const a=f(P.x,P.y,P.z);if(a<.002||P.y>top)continue
   // mai oltre mezzo metro dalla forma originale
   Q.fromBufferAttribute(s,i).applyMatrix4(M);if(Math.hypot(P.x-Q.x,P.z-Q.z)>.5)continue
   any=true
   if(n){const e=.02,gx=(f(P.x+e,P.y,P.z)-a)/e,gy=(f(P.x,P.y+e,P.z)-a)/e,gz=(f(P.x,P.y,P.z+e)-a)/e;Q.fromBufferAttribute(n,i).applyMatrix3(N3).normalize();const w=(Q.x*d.nx+Q.z*d.nz)*Math.min(1,.75/(Math.hypot(gx,gy,gz)||1));Q.x-=gx*w;Q.y-=gy*w;Q.z-=gz*w;Q.applyMatrix3(nb).normalize();n.setXYZ(i,Q.x,Q.y,Q.z)}
   P.x+=d.nx*a;P.z+=d.nz*a;P.y-=a*.12;P.applyMatrix4(back);p.setXYZ(i,P.x,P.y,P.z)
  }
  if(any){p.needsUpdate=true;if(n)n.needsUpdate=true}
 }
 root.userData.dented=true
}
/** carrozzeria come nuova */
export function mend(root){
 if(!root?.userData.dented)return
 root.traverse(o=>{if(o.userData.whole){o.geometry.dispose();o.geometry=o.userData.whole;delete o.userData.whole;delete o.userData.start}});root.userData.dented=false
}
