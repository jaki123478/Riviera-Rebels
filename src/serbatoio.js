// Dove sta il bocchettone della benzina su ogni veicolo: si cerca sulla carrozzeria vera, una volta sola per modello e per lato.
// Le auto lo hanno sul parafango dietro, le moto sopra il serbatoio. Il disegno (sportellino, buco, tappo) è in bocchettone.js.
import * as T from 'three'
import {sportello,tappoMoto} from './bocchettone.js'
const visto=(o,root)=>{for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.persona)return false;return true}
/** misure della ricerca: passo della griglia e larghezza del pezzo piano che serve */
export const CERCA={passo:.015,auto:.19,moto:.12}
/**
 * altezze della carrozzeria viste lungo un asse: lato = -1/1 di fianco (piano z,y), 0 dall'alto (piano x,z).
 * box = [min1,max1,min2,max2,min3,max3]; torna {n,m,H,M} con H = sporgenza e M = materiale di ogni casella.
 */
export function rilievo(root,lato,[a0,a1,b0,b1,c0,c1],passo=CERCA.passo){
 const n=Math.ceil((a1-a0)/passo),m=Math.ceil((b1-b0)/passo),H=new Float32Array(n*m).fill(-1e9),M=new Array(n*m).fill(null),inv=new T.Matrix4(),W=new T.Matrix4(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
 root.traverse(o=>{
  const P=o.isMesh&&o.geometry?.attributes?.position;if(!P||o.isSkinnedMesh||o.isInstancedMesh||o.userData.bocchettone||o.material?.blending===T.AdditiveBlending||!visto(o,root))return
  W.multiplyMatrices(inv,o.matrixWorld);const I=o.geometry.index,N=(I?I.count:P.count),grp=Array.isArray(o.material)?o.geometry.groups:null
  for(let t=0;t<N;t+=3){
   for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,I?I.getX(t+j):t+j).applyMatrix4(W)
   const A=v.map(q=>lato?q.z:q.x),B=v.map(q=>lato?q.y:q.z),C=v.map(q=>lato?q.x*lato:q.y)
   const mc=Math.max(C[0],C[1],C[2]);if(mc<c0||Math.min(C[0],C[1],C[2])>c1)continue
   const i0=Math.max(0,Math.ceil((Math.min(...A)-a0)/passo-.5)),i1=Math.min(n-1,Math.floor((Math.max(...A)-a0)/passo-.5)),k0=Math.max(0,Math.ceil((Math.min(...B)-b0)/passo-.5)),k1=Math.min(m-1,Math.floor((Math.max(...B)-b0)/passo-.5))
   if(i0>i1||k0>k1)continue
   const d=(B[1]-B[2])*(A[0]-A[2])+(A[2]-A[1])*(B[0]-B[2]);if(Math.abs(d)<1e-10)continue
   const mat=grp?.length?o.material[(grp.find(g=>t>=g.start&&t<g.start+g.count)||grp[0]).materialIndex]:o.material
   for(let i=i0;i<=i1;i++)for(let k=k0;k<=k1;k++){const x=a0+(i+.5)*passo,y=b0+(k+.5)*passo,w0=((B[1]-B[2])*(x-A[2])+(A[2]-A[1])*(y-B[2]))/d,w1=((B[2]-B[0])*(x-A[2])+(A[0]-A[2])*(y-B[2]))/d,w2=1-w0-w1
    if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;const h=w0*C[0]+w1*C[1]+w2*C[2],q=i*m+k;if(h>H[q]&&h<=c1){H[q]=h;M[q]=mat}}
  }
 })
 return {n,m,H,M,a0,b0,passo}
}
/** il pezzo più piatto vicino al punto voluto: {a,b,h,da,db,mat} o null. largo = lato del pezzo, voluto = [a,b], pesi = quanto conta stare vicini */
export function spianata(R,largo,voluto,pesi,pende=.5){
 const {n,m,H,M,a0,b0,passo}=R,w=Math.max(2,Math.round(largo/2/passo)),aree=new Map();for(const q of M)if(q&&!q.transparent)aree.set(q,(aree.get(q)||0)+1)
 const tot=[...aree.values()].reduce((x,y)=>x+y,0);let best=null
 for(let i=w;i<n-w;i++)for(let k=w;k<m-w;k++){
  const mat=M[i*m+k];if(!mat||mat.transparent||(aree.get(mat)||0)<tot*.12)continue
  let s=0,sa=0,sb=0,c=0,altri=0;for(let p=-w;p<=w;p++)for(let q=-w;q<=w;q++){const j=(i+p)*m+k+q,h=H[j];if(h<-1e8){altri=1e3;break}if(M[j]!==mat)altri++;s+=h;sa+=h*p;sb+=h*q;c++}
  if(altri>c*.06)continue
  const S2=(2*w+1)*w*(w+1)*(2*w+1)/3,h=s/c,da=sa/S2,db=sb/S2;let r=0;for(let p=-w;p<=w;p++)for(let q=-w;q<=w;q++)r=Math.max(r,Math.abs(H[(i+p)*m+k+q]-h-da*p-db*q))
  const ga=da/passo,gb=db/passo;if(Math.hypot(ga,gb)>pende*1.6)continue
  const a=a0+(i+.5)*passo,b=b0+(k+.5)*passo,voto=r*90+Math.max(0,Math.hypot(ga,gb)-pende*.6)*1.4+Math.abs(a-voluto[0])*pesi[0]+Math.abs(b-voluto[1])*pesi[1]+(1-aree.get(mat)/tot)*.35
  if(!best||voto<best.voto)best={a,b,h,ga,gb,mat,r,voto}
 }
 return best
}
/** asse delle ruote dietro (z del modello) */
function dietro(root,hl){for(const n of ['wheel_rr','wheel_lr','wheel_rl','asse_r']){const o=root.getObjectByName(n);if(o){const v=o.getWorldPosition(new T.Vector3());return root.worldToLocal(v).z}}return hl*.58}
/** punto e verso del bocchettone nelle coordinate del veicolo: {p,n,su,mat} */
export function cercaBocchettone(root,{hw=.95,hl=2.2,moto=false,lato=1}={}){
 if(moto){
  const R=rilievo(root,0,[-.13,.13,-.75,.45,.55,1.16]),q=spianata(R,CERCA.moto,[0,-.16],[6,1.1],.55)
  if(!q)return {p:new T.Vector3(0,.98,-.15),n:new T.Vector3(0,1,0),su:new T.Vector3(0,0,1),mat:null}
  return {p:new T.Vector3(q.a,q.h,q.b),n:new T.Vector3(-q.ga,1,-q.gb).normalize(),su:new T.Vector3(0,0,1),mat:q.mat,q}
 }
 const zr=dietro(root,hl),R=rilievo(root,lato,[zr-.35,Math.min(hl-.05,zr+.75),.55,1.25,.42,hw+.12]);let q=spianata(R,CERCA.auto,[zr+.18,.88],[.9,1.1],.42)||spianata(R,.15,[zr+.12,.86],[.6,.8],.8)
 if(!q)return {p:new T.Vector3(lato*(hw-.03),.85,zr+.1),n:new T.Vector3(lato,0,0),su:new T.Vector3(0,1,0),mat:null}
 return {p:new T.Vector3(lato*q.h,q.b,q.a),n:new T.Vector3(lato,-q.gb,-q.ga).normalize(),su:new T.Vector3(0,1,0),mat:q.mat,q}
}
const quale=new WeakMap()
/** monta (una volta sola) lo sportellino sul modello e lo restituisce: {gruppo,p,n,apri(k,t)} */
export function bocchettone(root,o={}){
 let per=quale.get(root);if(!per)quale.set(root,per={});const k=o.moto?'moto':o.lato<0?'sx':'dx';if(per[k])return per[k]
 const c=cercaBocchettone(root,o),g=o.moto?tappoMoto():sportello(vernice(c.mat,o.tinta),{lato:o.lato<0?-1:1,tondo:!!o.tondo}),Z=o.moto?c.su.clone():c.n,Y=o.moto?c.n:c.su.clone();
 if(o.moto)Z.addScaledVector(Y,-Z.dot(Y)).normalize();else Y.addScaledVector(Z,-Y.dot(Z)).normalize()
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(Y,Z),Y,Z));g.position.copy(c.p);g.traverse(q=>{q.userData.bocchettone=1});g.visible=false;root.add(g)
 return per[k]={gruppo:g,p:c.p,n:c.n,mat:c.mat,q:c.q,apri:g.userData.apri}
}
/** la vernice dell'auto senza le sue immagini (le coordinate non sarebbero giuste) */
function vernice(m,tinta){
 const v=new T.MeshPhysicalMaterial({color:0x888888,roughness:.3,metalness:.3,clearcoat:.8,clearcoatRoughness:.08});if(!m)return v.color.set(tinta??0x888888),v
 for(const k of ['roughness','metalness','clearcoat','clearcoatRoughness','envMapIntensity'])if(m[k]!=null)v[k]=m[k]
 v.color.copy(m.color||v.color);if(m.map&&tinta!=null&&m.color?.getHex()===0xffffff)v.color.set(tinta);if(m.roughnessMap)v.roughness=Math.min(v.roughness,.35);if(m.metalnessMap)v.metalness=Math.min(v.metalness,.4);return v
}
