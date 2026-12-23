// Misura l'altezza vera di un cancello o di un muretto sul modello che si vede: taglia i triangoli che cadono nel rettangolo e segue la parte continua che parte da terra.
import * as T from 'three'
const M=new T.Matrix4(),R=new T.Matrix4(),I=new T.Matrix4(),S=new T.Sphere()
/** restituisce fn(x,z,nx,nz,mezzaLarghezza,mezzoSpessore,quota) → {h, sopra} rispetto alla quota */
export function misuratore(scene){
 return (x,z,nx,nz,l,p,y)=>{
  const tratti=[],E=M.elements
  // dal mondo al rettangolo: a = lungo il passaggio, b = di lato, y resta in alto
  R.set(nx,0,nz,-(nx*x+nz*z),0,1,0,-y,-nz,0,nx,nz*x-nx*z,0,0,0,1)
  const taglia=(P,k,v,segno)=>{const o=[];for(let i=0;i<P.length;i++){const A=P[i],B=P[(i+1)%P.length],a=segno*A[k]-v,b=segno*B[k]-v;if(a<=0)o.push(A);if(a*b<0){const t=a/(a-b);o.push([A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t])}}return o}
  const pezzo=(g,mondo)=>{
   if(!g.attributes.position)return;if(!g.boundingSphere)g.computeBoundingSphere()
   S.copy(g.boundingSphere).applyMatrix4(mondo);if(Math.hypot(S.center.x-x,S.center.z-z)>S.radius+.8)return
   M.multiplyMatrices(R,mondo)
   const q=g.attributes.position,i=g.index,n=i?i.count:q.count,V=[0,0,0]
   for(let k=0;k+2<n;k+=3){
    let a0=1e9,a1=-1e9;const A=[0,0,0]
    for(let j=0;j<3;j++){const w=V[j]=i?i.getX(k+j):k+j,a=A[j]=E[0]*q.getX(w)+E[4]*q.getY(w)+E[8]*q.getZ(w)+E[12];if(a<a0)a0=a;if(a>a1)a1=a}
    if(a0>p||a1<-p)continue
    let P=V.map((w,j)=>[A[j],E[1]*q.getX(w)+E[5]*q.getY(w)+E[9]*q.getZ(w)+E[13],E[2]*q.getX(w)+E[6]*q.getY(w)+E[10]*q.getZ(w)+E[14]])
    if(Math.min(P[0][2],P[1][2],P[2][2])>l||Math.max(P[0][2],P[1][2],P[2][2])<-l||Math.max(P[0][1],P[1][1],P[2][1])<-.4)continue
    P=taglia(taglia(taglia(taglia(P,0,p,1),0,p,-1),2,l,1),2,l,-1);if(!P.length)continue
    let b=1e9,t=-1e9;for(const v of P){if(v[1]<b)b=v[1];if(v[1]>t)t=v[1]}
    tratti.push([b,t])
   }
  }
  scene.traverseVisible(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isBatchedMesh||o.userData.noAO)return
   if(o.isInstancedMesh)for(let k=0;k<o.count;k++){o.getMatrixAt(k,I);I.premultiply(o.matrixWorld);pezzo(o.geometry,I)}
   else pezzo(o.geometry,o.matrixWorld)
  })
  tratti.sort((a,b)=>a[0]-b[0]);let h=.06,sopra=99
  for(const [b,t] of tratti){if(b<=h+.42)h=Math.max(h,t);else{sopra=b;break}}
  return {h,sopra}
 }
}
