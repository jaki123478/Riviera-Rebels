// Barche a vela all'ancora: scafo a sezioni curve, tuga con oblò, albero, sartie e vele gonfie. Galleggiano sulle onde.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {SEA} from './water.js'
import {moor} from './solid.js'
import {yachtporto} from './yachtporto.js'

const WHITE=new T.Color(0xf1efe8),NAVY=new T.Color(0x14263d),RED=new T.Color(0x6e2320),TEAK=new T.Color(0x9a6a3f),GLASS=new T.Color(0x10161c),STEEL=new T.Color(0xb9bec2),CLOTH=new T.Color(0xf4eee0),HEM=new T.Color(0xd9cfb9)
/** superficie da una funzione (u,v)→[x,y,z]; color(x,y,z,u,v) dà la tinta di ogni vertice */
function sheet(nu,nv,at,color){
 const p=[],c=[],ix=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=at(i/nu,j/nv),k=color(...q,i/nu,j/nv);p.push(...q);c.push(k.r,k.g,k.b)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i;ix.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals()
 // un vertice senza superficie avrebbe normale nulla e macchierebbe di nero l'immagine
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(!(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.5))n.setXYZ(i,0,1,0)
 return g
}
function rod(a,b,r,color){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),g=new T.CylinderGeometry(r,r,A.distanceTo(B),8,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize())).translate(...A.add(B).multiplyScalar(.5))
 g.deleteAttribute('uv');g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:g.attributes.position.count},()=>[color.r,color.g,color.b]).flat(),3));return g
}
// prua verso −z; t=0 poppa, 1 prua
const L=11.5,beam=t=>1.75*(1-t**2.7)*(.8+.2*Math.min(1,t*3.5)),rail=t=>.98+.42*t*t,zed=t=>L*(.5-t)
function build(){
 const hull=sheet(24,30,(u,t)=>{const s=u*2-1,k=Math.abs(s),keel=-.55*(1-t**3);return [Math.sign(s)*beam(t)*k**.55,keel+(rail(t)-keel)*k**2.3,zed(t)-(t>.8?(t-.8)*k**2*3:0)]},(x,y)=>y<.02?RED:y<.17?NAVY:y>.86&&y<.93?NAVY:WHITE)
 const stern=sheet(24,1,(u,v)=>{const s=u*2-1,k=Math.abs(s),y=-.55+(rail(0)+.55)*k**2.3;return [Math.sign(s)*beam(0)*k**.55,v?y:rail(0),zed(0)]},(x,y)=>y<.02?RED:WHITE)
 const bowZ=(t,k)=>zed(t)-(t>.8?(t-.8)*k*3:0)
 const deck=sheet(8,30,(u,t)=>{const s=u*2-1;return [s*beam(t)*.985,rail(t)-.06+.05*(1-s*s),bowZ(t,s*s)]},(x,y,z)=>Math.abs((x*9)%1)<.09?HEM:TEAK)
 const cab=(w,h,z0,z1,y,col)=>sheet(16,12,(u,t)=>{const a=Math.PI*u,e=Math.min(1,Math.sin(Math.PI*(.06+t*.88))*2.6)**.5,c=Math.cos(a);return [Math.sign(c)*Math.abs(c)**.45*w*(1-.35*t)*(.5+.5*e),y+Math.sin(a)**.5*h*e,z0+(z1-z0)*t]},col)
 const cabin=cab(1.15,.62,1.5,-2.6,1,(x,y,z)=>y>1.2&&y<1.42&&z<1&&z>-2&&Math.abs((z*1.1)%1)>.2?GLASS:WHITE)
 const mz=-1.1,top=14.2,sail=(A,B,C,belly)=>sheet(14,18,(u,v)=>{const w=u*(1-v),b=Math.sin(Math.PI*Math.min(1,u))*(1-v)**.8*belly;return [A[0]+(B[0]-A[0])*w+(C[0]-A[0])*v+b,A[1]+(B[1]-A[1])*w+(C[1]-A[1])*v,A[2]+(B[2]-A[2])*w+(C[2]-A[2])*v]},(x,y,z,u,v)=>(v*6)%1<.05||u>.95?HEM:CLOTH)
 const parts=[hull,stern,deck,cabin,
  sail([.04,2.35,mz+.15],[.55,2.25,mz+4.9],[0,top-.4,mz+.12],.62),sail([0,1.6,-6.3],[.75,1.9,mz-.5],[0,11.6,mz-.1],.7),
  rod([0,.9,mz],[0,top,mz],.085,STEEL),rod([0,2.2,mz],[.55,2.12,mz+5],.065,STEEL),rod([0,1.35,-6.35],[0,11.8,mz],.018,STEEL),rod([0,1.05,5.6],[0,top,mz],.016,STEEL)]
 for(const s of [-1,1]){
  parts.push(rod([s*1.5,1.02,mz+.3],[0,10.5,mz],.014,STEEL),rod([s*.75,7.2,mz],[0,7.2,mz],.03,STEEL))
  // draglie: paletti e cavo lungo i bordi
  const post=t=>[s*beam(t)*.95,rail(t),bowZ(t,1)];for(let i=0;i<7;i++){const a=post(i*.145),b=post((i+1)*.145);parts.push(rod(a,[a[0],a[1]+.58,a[2]],.016,STEEL),rod([a[0],a[1]+.56,a[2]],[b[0],b[1]+.56,b[2]],.008,STEEL))}
 }
 return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g))
}
let shape
/** una barca a vela sola, per chi naviga */
export const vela=()=>{const m=new T.Mesh(shape??=build(),new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;return m}
/** spots: [x,z,grandezza]; restituisce la mesh con userData.float(tempo) */
export function fleet(spots,solid=false){
 if(solid)moor(spots)
 shape??=build()
 const m=new T.InstancedMesh(shape,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide}),spots.length),d=new T.Object3D()
 m.castShadow=m.receiveShadow=true;m.frustumCulled=false
 m.userData.float=t=>{spots.forEach(([x,z,k],i)=>{const p=t*.8+i*2.3;d.position.set(x,SEA+.02+Math.sin(p)*.13,z);d.rotation.set(Math.sin(p*.9+1)*.022,i*2.4+Math.sin(t*.05+i)*.08,.05+Math.sin(p*1.1)*.035,'YXZ');d.scale.setScalar(k);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true}
 if(solid)yachtporto(m)
 m.userData.float(0);return m
}
