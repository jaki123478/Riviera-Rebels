// Forme leggere da lontano: un palazzo a 300 metri non ha bisogno delle sue modanature. Le forme pesanti ricevono due versioni con meno triangoli,
// calcolate in secondo piano; i vertici restano gli stessi, cambia solo l'elenco dei triangoli. Lo scarto resta sotto un puntino dello schermo.
import * as T from 'three'
import LAVORO from './lontano_lavoro.js'
/** da che distanza (metri dalla superficie), con quanto scarto (metri) e quanta parte dei triangoli resta almeno: sotto, sparirebbero anche tetti e torri */
export const LIVELLI=[[95,.06,.15],[300,.2,.05]]
const MINIMO=1200,INSIEME=4
/** quale versione usare alla distanza d, sapendo quella di adesso: si torna alla piena un po' prima, così sul confine non cambia di continuo. 0 = piena */
export function livello(d,adesso=0){let v=0;LIVELLI.forEach(([m],i)=>{if(d>(adesso>i?m*.85:m))v=i+1});return v}
/** raccoglie solo i vertici usati: {P,I,torna} con torna[nuovo]=vecchio */
export function compatta(P,indice,k=1){
 const n=indice?indice.length:P.count,nuovo=new Int32Array(P.count).fill(-1),torna=[],I=new Uint32Array(n);let u=0
 for(let i=0;i<n;i++){const v=indice?indice[i]:i;let q=nuovo[v];if(q<0){q=nuovo[v]=u++;torna.push(v)}I[i]=q}
 const A=new Float32Array(u*3);for(let i=0;i<u;i++){const v=torna[i];A[i*3]=P.getX(v)*k;A[i*3+1]=P.getY(v)*k;A[i*3+2]=P.getZ(v)*k}
 return {P:A,I,torna}
}
let aiuto=null,rotto=false,numero=0;const corso=new Map(),stato=new WeakMap()
function avvia(){try{const u=URL.createObjectURL(new Blob([LAVORO],{type:'text/javascript'}));aiuto=new Worker(u);aiuto.onerror=()=>{rotto=true;corso.clear()};aiuto.onmessage=e=>{const s=corso.get(e.data.n);corso.delete(e.data.n);if(s?.fatto)s.fatto(e.data.r);else if(s)consegna(s,e.data.r)}}catch{rotto=true}}
function consegna(s,r){
 const g=s.g,pieni=(s.pieno?s.pieno.count:g.attributes.position.count),torna=s.torna;s.torna=null;let prima=s.pieno,n0=pieni
 // una versione che risparmia poco non vale la memoria: si tiene quella di prima
 s.liv=LIVELLI.map((_,i)=>{const q=r[i];if(!q||q.length>n0*.8)return prima;for(let j=0;j<q.length;j++)q[j]=torna[q[j]];n0=q.length;return prima=new T.BufferAttribute(g.attributes.position.count>65535?q:new Uint16Array(q),1)})
}
/** alleggerisce una forma qualsiasi in secondo piano: errori=[[scarto in metri, parte che resta],…], fatto(elenchi). Se l'aiutante non c'è, non succede niente e resta la forma piena */
export function semplifica(P,I,errori,fatto){if(typeof Worker==='undefined')return;if(!aiuto)avvia();if(rotto)return;corso.set(++numero,{fatto});aiuto.postMessage({n:numero,P,I,errori},[P.buffer,I.buffer])}
/** da chiamare di tanto in tanto per ogni oggetto visibile: o = oggetto, g = la sua forma, d = metri dalla superficie (già corretti per lo zoom) */
export function alleggerisci(o,g,d){
 let s=stato.get(g)
 if(s===undefined){
  const P=g.attributes.position,n=(g.index?g.index.count:P?.count||0)/3
  s=n<MINIMO||rotto||g.groups.length||g.drawRange.count!==Infinity||g.morphAttributes.position||o.isSkinnedMesh||o.isInstancedMesh||!o.isMesh||Array.isArray(o.material)||o.userData.intero?null:{o,g,pieno:g.index,adesso:g.index,v:0,liv:null,torna:null,chiesto:false};stato.set(g,s)
 }
 if(!s)return
 // forma condivisa da più oggetti, o cambiata da altri: resta com'è
 if(s.o!==o||g.index!==s.adesso){if(g.index===s.adesso)g.index=s.pieno;stato.set(g,null);return}
 const v=livello(d,s.v)
 if(v&&!s.liv){
  if(s.chiesto||rotto||[...corso.values()].filter(q=>!q.fatto).length>=INSIEME)return
  if(!aiuto)avvia();if(rotto)return
  const e=o.matrixWorld.elements,k=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[4],e[5],e[6]),Math.hypot(e[8],e[9],e[10])),q=compatta(g.attributes.position,s.pieno?.array,k)
  s.chiesto=true;s.torna=q.torna;corso.set(++numero,s);aiuto.postMessage({n:numero,P:q.P,I:q.I,errori:LIVELLI.map(l=>[l[1],l[2]])},[q.P.buffer,q.I.buffer]);return
 }
 if(v!==s.v){s.v=v;g.index=s.adesso=v?s.liv[v-1]:s.pieno}
}
