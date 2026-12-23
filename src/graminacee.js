// Graminacee ornamentali: ciuffi di fili ricurvi con le spighe chiare, un solo disegno per tutta l'aiuola.
import * as T from 'three'
import {clock} from './landkit.js'

const dado=n=>{let s=n*7919+13;return ()=>{s=(s*16807)%2147483647;return s/2147483647}}
/** un ciuffo alto circa un metro: fili che si aprono a fontana e, in mezzo, steli con la spiga */
function ciuffo(fili,spighe,seme){
 const r=dado(seme),P=[],C=[],N=[],I=[],base=new T.Color(0x3f5a22),cima=new T.Color(0x9bab54),secco=new T.Color(0xc9b483),c=new T.Color()
 const nastro=(a,fuori,alto,largo,passi,A,B)=>{const x=Math.sin(a),z=Math.cos(a),n0=P.length/3;for(let i=0;i<=passi;i++){const k=i/passi,o=fuori*k*k*(1.15-.15*k)+.05*k,y=alto*(1.35*k-.35*k*k*k*(1+fuori*.9)),w=largo*(1-k*k*.94)/2;c.copy(A).lerp(B,k);for(const s of [-1,1]){P.push(x*(.045+o)+z*w*s,y,z*(.045+o)-x*w*s);N.push(x*.35,.93,z*.35);C.push(c.r,c.g,c.b)}if(i<passi){const q=n0+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}return [x*(.045+fuori),alto*(1-.35*fuori*.9),z*(.045+fuori)]}
 for(let i=0;i<fili;i++){const b=.75+r()*.5;nastro(r()*6.283,.18+r()*.42,.42+r()*.4,.011+r()*.007,4,c.clone().copy(base).multiplyScalar(b),cima.clone().multiplyScalar(b))}
 for(let i=0;i<spighe;i++){const a=r()*6.283,f=.1+r()*.3,h=.78+r()*.28,[x,y,z]=nastro(a,f,h,.006,4,base.clone().lerp(secco,.4),secco);
  // la spiga: tre lame incrociate, larghe in mezzo
  for(let j=0;j<3;j++){const g=a+j*1.047,sx=Math.sin(g),sz=Math.cos(g),n0=P.length/3;for(let i2=0;i2<=3;i2++){const k=i2/3,w=.021*Math.sin(.35+k*2.6),px=x+Math.sin(a)*k*.07,py=y-.02+k*.17,pz=z+Math.cos(a)*k*.07;c.copy(secco).multiplyScalar(.85+.3*k);for(const s of [-1,1]){P.push(px+sx*w*s,py,pz+sz*w*s);N.push(Math.sin(a)*.4,.9,Math.cos(a)*.4);C.push(c.r,c.g,c.b)}if(i2<3){const q=n0+i2*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g
}
/** aiuole = [centro x, centro z, larghezza, profondità, quanti ciuffi] in metri del lotto; y = quota della terra. Restituisce una InstancedMesh che si muove col vento */
export function graminacee(aiuole,y=.15,seme=3){
 const r=dado(seme),punti=[];for(const [x,z,w,d,n] of aiuole)for(let i=0;i<n;i++){const lungo=w>=d,k=(i+.5)/n-.5;punti.push(lungo?[x+k*w+(r()-.5)*w/n*.6,z+(r()-.5)*d]:[x+(r()-.5)*w,z+k*d+(r()-.5)*d/n*.6])}
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide});mat.onBeforeCompile=q=>{q.uniforms.wind=clock;q.vertexShader='uniform float wind;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);float f=position.y*position.y*.075;transformed.x+=sin(wind*1.7+o.x*.6+o.z*.4)*f;transformed.z+=cos(wind*1.3+o.x*.3+o.z*.7)*f*.7;}')}
 const m=new T.InstancedMesh(ciuffo(74,11,seme),mat,punti.length),M=new T.Matrix4(),Q=new T.Quaternion(),S=new T.Vector3(),V=new T.Vector3(),U=new T.Vector3(0,1,0),c=new T.Color()
 punti.forEach(([x,z],i)=>{const s=.78+r()*.5;m.setMatrixAt(i,M.compose(V.set(x,y,z),Q.setFromAxisAngle(U,r()*6.283),S.set(s*1.08,s,s*1.08)));m.setColorAt(i,c.setHSL(.2+r()*.05,.12,.86+r()*.14))})
 m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();return m
}
