// Rotatorie: anello con cordolo, prato e aiuola di pietre e agavi, righe a terra. In campagna mette anche il disco d'asfalto.
// Dove stanno: hills.js (campagna) e incroci.js (città). L'aiuola è di ChatGPT Astra (portali.js).
import * as T from 'three'
import {Batch} from './geo.js'
import {roadMaterial} from './light.js'
import {photo,std} from './landkit.js'
import {aiuola} from './portali.js'
const TAU=Math.PI*2
/** lista di {x,z,y,r isola,R asfalto}; asfalto=true disegna anche il disco di strada; bracci = angoli (direzione dal centro) delle strade che entrano */
export function rotonde(group,list,asfalto,bracci=()=>[]){
 const b=new Batch(),righe=new Batch(),M=new T.Object3D(),n=40
 const posa=(g,m,y,ombra=false)=>{const i=new T.InstancedMesh(g,m,list.length);list.forEach((o,k)=>{M.position.set(o.x,o.y+y,o.z);M.rotation.set(0,k*1.7,0);M.updateMatrix();i.setMatrixAt(k,M.matrix)});i.receiveShadow=true;i.castShadow=ombra;i.computeBoundingSphere();group.add(i);return i}
 for(const o of list){
  const P=(a,r,y)=>[o.x+Math.sin(a)*r,o.y+y,o.z-Math.cos(a)*r],giro=(B,r0,r1,y,c,a0=0,a1=TAU,k=n)=>{for(let i=0;i<k;i++){const a=a0+(a1-a0)*i/k,e=a0+(a1-a0)*(i+1)/k;B.quad(P(a,r0,y),P(e,r0,y),P(e,r1,y),P(a,r1,y),c)}}
  // cordolo bianco e grigio, sormontabile
  for(let i=0;i<n;i++){const a=TAU*i/n,e=TAU*(i+1)/n,c=i%4<2?0xd8d3c8:0x8d8a84;b.quad(P(a,o.r,-.02),P(e,o.r,-.02),P(e,o.r-.12,.13),P(a,o.r-.12,.13),c,.8);b.quad(P(a,o.r-.12,.13),P(e,o.r-.12,.13),P(e,o.r-.55,.145),P(a,o.r-.55,.145),c)}
  const y=asfalto?.058:.018
  giro(righe,o.r+.45,o.r+.6,y,0xe4e0d4)
  // righe sull'orlo tra un braccio e l'altro, tratteggio del dare precedenza davanti a ogni braccio
  const B=bracci(o).map(a=>(a%TAU+TAU)%TAU).sort((p,q)=>p-q),w=Math.asin(Math.min(.95,(asfalto?6.4:12)/o.R))
  B.forEach((a,i)=>{let e=B[(i+1)%B.length];if(e<=a)e+=TAU;if(e-a>2*w+.05)giro(righe,o.R-.62,o.R-.48,y,0xe4e0d4,a+w,e-w,Math.max(4,Math.round((e-a-2*w)*8)))
   for(let k=0;k<6;k++){const m=(k+.5)/6*w*.92;giro(righe,o.R+.3,o.R+.75,y,0xe4e0d4,a+m-.028,a+m+.028,1)}})
 }
 const r=list[0].r
 if(asfalto){const g=new T.CircleGeometry(list[0].R,48).rotateX(-Math.PI/2),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/5,p.getZ(i)/5);posa(g,roadMaterial(),.046)}
 const prato=new T.CircleGeometry(r-.5,36).rotateX(-Math.PI/2),u=prato.attributes.uv,p=prato.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.3,p.getZ(i)*.3)
 posa(prato,std({map:photo('erba_d'),color:0xa9bf74,roughness:.95}),.15)
 posa(aiuola(r),std({vertexColors:true,roughness:.9,side:T.DoubleSide}),.14,true)
 const c=b.make(std({vertexColors:true,side:T.DoubleSide,roughness:.9})),s=righe.make(std({vertexColors:true,side:T.DoubleSide,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));c.receiveShadow=s.receiveShadow=true;group.add(c,s)
}
