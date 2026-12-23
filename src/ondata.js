// Geometrie dell'aeroporto usate da piazzale, interni e aerei: tetto a onda, percorsi con le curve raccordate, strisce dipinte. Solo conti.
import * as T from 'three'
import {FR} from './aeroporto.js'
const PI=Math.PI
/** quota del tetto a onda in funzione della profondità locale Z */
export const onda=Z=>9.6+2.2*Math.cos((FR-Z)/48*1.5*PI)
/** una superficie ondulata larga da x0 a x1 fra due profondità; giu = quanto sta sotto il profilo; verso 1 guarda in alto, -1 in basso */
export function falda(x0,x1,z0,z1,giu,verso,per=[2,2],n=40){
 const p=[],u=[],k=[];for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,y=onda(z)-giu;for(const x of [x0,x1]){p.push(x,y,z);u.push(x/per[0],z/per[1])}}
 for(let i=0;i<n;i++){const a=i*2;verso>0?k.push(a,a+2,a+1,a+1,a+2,a+3):k.push(a,a+1,a+2,a+1,a+3,a+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(k);g.computeVertexNormals();return g
}
export {raggiata} from './orari.js'
/** striscia piatta larga w lungo i punti, spostata di lato di off, che guarda sempre in alto */
export function dipinta(P,w,off=0){
 const p=[],u=[],k=[],n=[];P.forEach((q,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;for(const s of [-1,1]){p.push(q[0]+nx*(off+s*w/2),0,q[1]+nz*(off+s*w/2));u.push(s,i);n.push(0,1,0)}})
 for(let i=0;i<P.length-1;i++){const a=i*2;k.push(a,a+2,a+1,a+1,a+2,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 const A=new T.Vector3().fromArray(p,0),B=new T.Vector3().fromArray(p,3),C=new T.Vector3().fromArray(p,6);if(C.sub(A).cross(B.sub(A)).y<0)for(let i=0;i<k.length;i+=3){const t=k[i];k[i]=k[i+1];k[i+1]=t}g.setIndex(k);return g
}
