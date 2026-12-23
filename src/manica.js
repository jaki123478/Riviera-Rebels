// Polso e manica del protagonista quando porta un orologio: sotto la giacca c'è un polso vero e la manica scorre verso il gomito.
// Misure prese dal modello nella posa di riposo: s = metri lungo l'avambraccio, 0 = attacco della mano, negativo verso il gomito.
import {resta} from './sonno.js'
import * as T from 'three'
const V=()=>new T.Vector3(),SEG=26
/** dove sta il centro dell'orologio rispetto all'attacco della mano, e semiassi interni del cinturino */
export const POSTO=.031,ANELLO=[.0286,.024]
const cache={}
/** rgb medio 0..1 della texture nei punti uv dei vertici */
function reader(mat){
 const im=resta(mat.map)?.image;if(!im)return null
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,256,256);const d=x.getImageData(0,0,256,256).data,flip=mat.map.flipY
 return (u,v)=>{u=((u%1)+1)%1;v=((v%1)+1)%1;const j=(Math.floor((flip?1-v:v)*255)*256+Math.floor(u*255))*4;return [d[j]/255,d[j+1]/255,d[j+2]/255]}
}
/** prepara una volta sola il corpo di un personaggio. Restituisce {g,k,cx,cy,edge} o null se non trova la mano */
function tailor(mesh,mat){
 const bones=mesh.skeleton.bones.map(b=>b.name.replace(/^mixamorig:?/,'')),at=n=>bones.indexOf(n),hi=at('LeftHand'),fi=at('LeftForeArm'),ai=at('LeftArm');if(hi<0||fi<0)return null
 const old=mesh.geometry,A=old.attributes,n=A.position.count,joint=i=>V().setFromMatrixPosition(mesh.skeleton.boneInverses[i].clone().invert()),h=joint(hi),e=joint(fi),z=e.clone().sub(h).normalize(),y=V().set(0,1,0);y.addScaledVector(z,-y.dot(z)).normalize()
 const x=V().crossVectors(y,z),back=mesh.bindMatrix.clone().invert(),lin=new T.Matrix3().setFromMatrix4(back),read=reader(mat),p=V(),S=new Float32Array(n),X=new Float32Array(n),Y=new Float32Array(n),arm=new Uint8Array(n)
 for(let i=0;i<n;i++){p.fromBufferAttribute(A.position,i).applyMatrix4(mesh.bindMatrix).sub(h);S[i]=-p.dot(z);X[i]=p.dot(x);Y[i]=p.dot(y);let w=0;for(let q=0;q<4;q++){const b=A.skinIndex.getComponent(i,q);if(b===hi||b===fi||b===ai||/^LeftHand/.test(bones[b]))w+=A.skinWeight.getComponent(i,q)}arm[i]=w>.5?1:0}
 // isole di uv: la mano e la stoffa non hanno vertici in comune
 const par=new Int32Array(n).map((_,i)=>i),find=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a},I=old.index?Array.from(old.index.array):[...Array(n).keys()]
 for(let t=0;t<I.length;t+=3){par[find(I[t])]=find(I[t+1]);par[find(I[t+1])]=find(I[t+2])}
 const isle=new Map();for(let i=0;i<n;i++){if(!arm[i]||S[i]<-.14||S[i]>.22||Math.hypot(X[i],Y[i])>.13)continue;const r=find(i),q=isle.get(r)||{n:0,c:[0,0,0],max:-9};q.n++;q.max=Math.max(q.max,S[i]);const c=read?.(A.uv.getX(i),A.uv.getY(i))||[.7,.5,.4];for(let j=0;j<3;j++)q.c[j]+=c[j];isle.set(r,q)}
 const skin=new Set();for(const [r,q] of isle){const [a,b,c]=q.c.map(v=>v/q.n);if(a>b&&b>c&&(a-c)/a>.2&&a*.3+b*.59+c*.11>.3||q.max>.1)skin.add(r)}
 const flesh=[],cloth=[];for(let i=0;i<n;i++)if(arm[i]&&isle.has(find(i))&&S[i]>-.3)(skin.has(find(i))?flesh:cloth).push(i)
 if(!flesh.length)return null
 const low=flesh.reduce((m,i)=>Math.min(m,S[i]),9),bare=low<-.06,ring=flesh.filter(i=>bare?Math.abs(S[i]+POSTO)<.02:S[i]<low+.012)
 let x0=9,x1=-9,y0=9,y1=-9;for(const i of ring){x0=Math.min(x0,X[i]);x1=Math.max(x1,X[i]);y0=Math.min(y0,Y[i]);y1=Math.max(y1,Y[i])}
 const a=(x1-x0)/2||.031,b=(y1-y0)/2||.024,cx=(x0+x1)/2||0,cy=(y0+y1)/2||0
 if(bare)return {g:null,k:Math.min(1.35,Math.max(.85,Math.max(a/ANELLO[0],b/ANELLO[1])*1.01)),cx,cy,edge:-9}
 const k=Math.min(1.16,Math.max(.92,a*.88/ANELLO[0])),W=[ANELLO[0]*k,ANELLO[1]*k],edge=cloth.reduce((m,i)=>Math.max(m,S[i]),-9)
 // anelli del polso nuovo: dall'interno della mano fino a metà avambraccio
 const rows=[[low+.012,a*.95,b*.95,1,1],[low+.002,a*.985,b*.985,1,.9],[Math.min(low-.008,-.004),W[0]*.35+a*.65,W[1]*.4+b*.6,1,.6],[-.017,W[0]*1.0,W[1]*1.0,1,.2],[-POSTO,W[0],W[1],1,0],[-.055,W[0]*1.02,W[1]*1.02,.9,0],[-.09,W[0]*1.07,W[1]*1.08,.6,0],[-.13,W[0]*1.12,W[1]*1.16,.3,0],[-.19,W[0]*1.15,W[1]*1.2,0,0]]
 const m=rows.length*(SEG+1),g=new T.BufferGeometry();for(const [name,o] of Object.entries(A)){const s=o.itemSize,q=new o.array.constructor((n+m)*s);q.set(o.array.subarray(0,n*s));g.setAttribute(name,new T.BufferAttribute(q,s,o.normalized))}
 const slide=new Float32Array((n+m)*3),d=V()
 for(const i of cloth){const w=Math.min(1,Math.max(0,(S[i]+.28)/.2));if(!w)continue;const r=Math.hypot(X[i],Y[i])||1,o=.05*w*w;d.copy(z).multiplyScalar(w).addScaledVector(x,X[i]/r*o).addScaledVector(y,Y[i]/r*o).applyMatrix3(lin).toArray(slide,i*3)}
 g.setAttribute('aManica',new T.BufferAttribute(slide,3))
 // vicino all'orlo la texture della mano è scurita dall'ombra della manica: lì e sul polso nuovo il colore va verso quello del dorso
 const tint=new Float32Array(n+m).fill(1,n),mean=[0,0,0];let many=0
 for(const i of flesh){const t=1-Math.min(1,Math.max(0,(S[i]-low-.012)/.045));tint[i]=t*t*(3-2*t);if(S[i]>low+.05&&S[i]<low+.1){const c=read?.(A.uv.getX(i),A.uv.getY(i));if(c){many++;for(let j=0;j<3;j++)mean[j]+=c[j]}}}
 for(let i=0;i<n;i++)if(!skin.has(find(i)))tint[i]=0
 g.setAttribute('aPelle',new T.BufferAttribute(tint,1));const tone=many?new T.Color().setRGB(...mean.map(c=>c/many),T.SRGBColorSpace):null
 // ogni colonna prende il colore del punto della mano più vicino
 const col=[];for(let j=0;j<=SEG;j++){const t=j/SEG*Math.PI*2,q=[Math.cos(t),Math.sin(t)];let best=ring[0],bd=9;for(const i of ring){const u=(X[i]-cx)/a,v=(Y[i]-cy)/b,l=Math.hypot(u,v)||1,D=Math.hypot(u/l-q[0],v/l-q[1])+Math.max(0,.75-l);if(D<bd){bd=D;best=i}}col.push(best)}
 let v=n;for(const [s,ra,rb,off,hand] of rows)for(let j=0;j<=SEG;j++,v++){
  const t=j/SEG*Math.PI*2,c=Math.cos(t),q=Math.sin(t);p.copy(h).addScaledVector(z,-s).addScaledVector(x,cx*off+c*ra).addScaledVector(y,cy*off+q*rb).applyMatrix4(back);g.attributes.position.setXYZ(v,p.x,p.y,p.z)
  d.copy(x).multiplyScalar(c/ra).addScaledVector(y,q/rb).applyMatrix3(lin).normalize();g.attributes.normal.setXYZ(v,d.x,d.y,d.z);const i=col[j];for(const [name,o] of Object.entries(g.attributes))if(/^uv|^color/.test(name))for(let f=0;f<o.itemSize;f++)o.setComponent(v,f,o.getComponent(i,f))
  g.attributes.skinIndex.setXYZW(v,hi,fi,0,0);g.attributes.skinWeight.setXYZW(v,hand,1-hand,0,0)
 }
 for(let r=0;r+1<rows.length;r++)for(let j=0;j<SEG;j++){const o=n+r*(SEG+1)+j,q=o+SEG+1;I.push(o,o+1,q,o+1,q+1,q)}
 g.setIndex(I);g.boundingSphere=old.boundingSphere;g.boundingBox=old.boundingBox;return {g,k,cx,cy,edge,low,tone}
}
/** aggiunge un pezzo allo shader di un materiale senza perdere quelli che ha già */
export function hook(m,name,fn){const a=m.onBeforeCompile,b=m.customProgramCacheKey,key=b.call(m);m.onBeforeCompile=function(s,r){a.call(this,s,r);fn(s)};m.customProgramCacheKey=()=>key+'|'+name;return m}
/**
 * Mette al personaggio il polso e la manica mobile. source: modello originale del tipo kind, model: quello in scena.
 * Restituisce {k grandezza dell'orologio, cx, cy scarto dal centro, set(guarda 0..1)} oppure null
 */
export function manica(kind,source,model){
 let src=null,own=null;const body=o=>o.isSkinnedMesh&&/body/.test(o.material.name);source.traverse(o=>{if(!src&&body(o))src=o});model.traverse(o=>{if(!own&&body(o))own=o});if(!src||!own)return null
 const q=cache[kind]===undefined?cache[kind]=tailor(src,src.material):cache[kind];if(!q)return null
 const u={value:0}
 if(q.g){own.geometry=q.g;let last=null
  const dress=()=>{if(own.material===last)return;const m=own.material.userData.manica===u?own.material:own.material.clone();if(m!==own.material){m.onBeforeCompile=own.material.onBeforeCompile;m.customProgramCacheKey=own.material.customProgramCacheKey;hook(m,'manica',s=>{s.uniforms.uManica=u;s.uniforms.uPelle={value:q.tone||new T.Color(1,1,1)};s.vertexShader='attribute vec3 aManica;attribute float aPelle;varying float vPelle;uniform float uManica;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=aManica*uManica;vPelle=aPelle;')
   if(q.tone)s.fragmentShader='varying float vPelle;uniform vec3 uPelle;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,uPelle,vPelle*.88);')})}own.material=last=m}
  // da ferma la manica si appoggia dietro la cassa, quando guardi l'ora sale verso il gomito
  const rest=q.edge+POSTO+.0235*q.k,up=Math.min(.135,rest+.05)
  return {...q,set(k){dress();u.value=rest+(up-rest)*k}}
 }
 return {...q,set(){}}
}
