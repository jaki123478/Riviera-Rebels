// Materiali di un arredo con le sue luci già collegate al giorno e alla notte, e arredi ripetuti disegnati in copia (una sola forma in memoria).
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {compatta,sciolta} from './compatta.js'
import {gruppi,unisci} from './tinte.js'
import {Y} from './luogo.js'
/** q = modulo di arredo con materiali() e LUCI; g, n = quanto splendono di giorno e di notte rispetto al disegno */
export function corredo(K,q,g=.6,n=1.2){const m=q.materiali();for(const k of q.LUCI)for(const u of [m[k]].flat())if(u){const v=u.emissiveIntensity||1.4;K.lit(u,v*g,v*n)}return m}
/** disegna un arredo una volta sola e ne unisce i pezzi per materiale: Map(materiale -> geometria) */
export function unito(f,A,...o){
 const L=new Map(),E=new T.Euler(),Q=new T.Quaternion(),uno=new T.Vector3(1,1,1)
 const P=(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{const q=g.index?g.toNonIndexed():g.clone();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);if(!q.attributes.uv)q.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));if(!q.attributes.normal)q.computeVertexNormals();q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),uno));L.has(m)?L.get(m).push(q):L.set(m,[q])}
 const r=f(P,A,...o);if(r&&typeof r==='object'&&!r.isObject3D)for(const q of Object.values(r))for(const v of Array.isArray(q)?q:[q])for(const k of v?.pieces||[])P(...k)
 return new Map([...L].map(([m,g])=>[m,compatta(mergeGeometries(g))]))
}
/** i materiali lisci di un arredo in un disegno solo */
const raccolto=L=>{const {uniti,resto}=gruppi([...L]);return uniti.length?new Map([...resto,...uniti.map(unisci)]):L}
/** oggetto da muovere, fatto con lo stesso arredo */
export function mobile(f,A,...o){const g=new T.Group();for(const [m,k] of raccolto(unito(f,A,...o))){const u=new T.Mesh(k,m);u.castShadow=!m.transparent;g.add(u)}return g}
/**
 * Un K che posa gli arredi in copia: arreda() segna solo dove vanno, chiudi() crea le copie.
 * zona(f) = in quale zona del luogo stanno; sezione(x,z) = gruppo che si può nascondere quando è fuori vista; cambia(f,o) = [f, argomenti, scala] per usare un altro disegno o una scala
 */
const POCHI=9000
export function stampi(K,{zona=()=>'mobili',sezione=()=>0,cambia=(f,o)=>[f,o,1]}={}){
 const S=new Map()
 return {...K,arreda(posa,f,A,x=0,y=0,z=0,a=0,...o){const [g,p,k]=cambia(f,o),per=S.get(g)||S.set(g,new Map()).get(g),n=JSON.stringify(p);if(!per.has(n))per.set(n,{z:zona(g),L:unito(g,A,...p),dove:[]});per.get(n).dove.push([x,y,z,a,k])},
  chiudi(){const M=new T.Matrix4(),q=new T.Quaternion(),su=new T.Vector3(0,1,0)
   for(const per of S.values())for(const {z,L:tutti,dove} of per.values()){
    // poche copie di pezzi piccoli costano meno unite a tutto il resto che come disegni a parte
    const L=new Map();for(const [m,g] of tutti){if((g.index?.count??g.attributes.position.count)*dove.length>POCHI||!K.B){L.set(m,g);continue}for(const [x,y,Z,a,k] of dove)K.B.put(z,m,sciolta(g,k),x,Y+y,Z,a)}
    const G={};for(const d of dove)(G[sezione(d[0],d[2])]??=[]).push(d)
    for(const D of Object.values(G))for(const [m,g] of raccolto(L)){const u=new T.InstancedMesh(g,m,D.length);D.forEach(([x,y,Z,a,k],i)=>u.setMatrixAt(i,M.compose(new T.Vector3(x,Y+y,Z),q.setFromAxisAngle(su,a),new T.Vector3(k,k,k))));u.castShadow=!m.transparent;u.receiveShadow=true;if(m.transparent)u.userData.noAO=true;K.vivo(u,z)}}
   S.clear()}}
}
