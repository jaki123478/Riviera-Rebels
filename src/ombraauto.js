// L'ombra di un'auto è una sagoma sola: tutti i pezzi del modello uniti e alleggeriti, invece di un disegno per ogni pezzo (erano quaranta o cinquanta).
import * as T from 'three'
import {semplifica} from './lontano.js'
/** scarto massimo della sagoma in metri e parte dei triangoli che resta almeno: nella mappa delle ombre un punto vale circa tre centimetri */
const SCARTO=.025,RESTA=.03
const vuoto=new T.MeshBasicMaterial({name:'sagoma',colorWrite:false,depthWrite:false,side:T.DoubleSide})
/** si disegna solo nell'ombra: nella vista normale ha zero triangoli. Classe, non proprietà: così sopravvive a clone() */
class Sagoma extends T.Mesh{
 onBeforeShadow(r,o,c,s,g){g.drawRange.count=Infinity}
 onAfterShadow(r,o,c,s,g){g.drawRange.count=0}
}
const V=new T.Vector3(),M=new T.Matrix4()
/** unisce le posizioni dei pezzi dati, viste da `radice`: {P,I} */
export function unisci(radice,pezzi){
 radice.updateMatrixWorld(true);const giu=radice.matrixWorld.clone().invert();let n=0,m=0
 for(const o of pezzi){n+=o.geometry.attributes.position.count;m+=o.geometry.index?.count??o.geometry.attributes.position.count}
 const P=new Float32Array(n*3),I=new Uint32Array(m);let v=0,i=0
 for(const o of pezzi){const p=o.geometry.attributes.position,x=o.geometry.index;M.multiplyMatrices(giu,o.matrixWorld)
  if(x)for(let k=0;k<x.count;k++)I[i++]=v+x.getX(k);else for(let k=0;k<p.count;k++)I[i++]=v+k
  for(let k=0;k<p.count;k++){V.fromBufferAttribute(p,k).applyMatrix4(M).toArray(P,v*3);v++}}
 return {P,I}
}
/** da chiamare una volta sul modello appena caricato, prima di farne copie: i pezzi smettono di fare ombra e la fa la sagoma */
export function ombraUnica(radice){
 const pezzi=[];radice.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&o.castShadow&&o.geometry.attributes.position)pezzi.push(o)})
 if(pezzi.length<4||radice.getObjectByName('sagoma'))return
 const {P,I}=unisci(radice,pezzi),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(new T.BufferAttribute(I,1));g.computeBoundingSphere();g.setDrawRange(0,0)
 const s=new Sagoma(g,vuoto);s.name='sagoma';s.castShadow=true;s.receiveShadow=false;s.userData={nodent:true,noAO:true,sagoma:1};radice.add(s)
 for(const o of pezzi)o.castShadow=false
 semplifica(P.slice(),I.slice(),[[SCARTO,RESTA]],([I2])=>{if(!I2?.length)return
  // restano solo i punti usati: la sagoma piena può pesare decine di megabyte
  const nuovo=new Map(),J=new Uint32Array(I2.length);for(let k=0;k<I2.length;k++){let q=nuovo.get(I2[k]);if(q===undefined)nuovo.set(I2[k],q=nuovo.size);J[k]=q}
  const Q=new Float32Array(nuovo.size*3);for(const [a,b] of nuovo){Q[b*3]=P[a*3];Q[b*3+1]=P[a*3+1];Q[b*3+2]=P[a*3+2]}
  g.dispose();g.setAttribute('position',new T.BufferAttribute(Q,3));g.setIndex(new T.BufferAttribute(Q.length/3>65535?J:new Uint16Array(J),1))})
}
