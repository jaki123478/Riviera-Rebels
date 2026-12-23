// Tanti materiali lisci (vernici, metalli, plastiche senza disegno) in un disegno solo: colore, ruvidità e metallo stanno nei vertici.
import * as T from 'three'
import {compatta} from './compatta.js'
const niente=T.Material.prototype.onBeforeCompile
/** un materiale si può unire se è opaco, senza immagini, senza luce propria e senza regole sue */
export const liscio=m=>m.type==='MeshStandardMaterial'&&!m.transparent&&!m.alphaTest&&!m.map&&!m.normalMap&&!m.bumpMap&&!m.roughnessMap&&!m.metalnessMap&&!m.alphaMap&&!m.emissiveMap&&!m.aoMap&&!m.envMap&&!m.flatShading&&!m.vertexColors&&!m.polygonOffset&&!m.wireframe&&m.side!==T.BackSide&&m.depthWrite&&m.depthTest&&m.envMapIntensity===1&&(m.emissive.getHex()===0||!m.emissiveIntensity)&&m.onBeforeCompile===niente&&!Object.keys(m.userData).some(k=>k!=='fine')
function vernice(side){
 const m=new T.MeshStandardMaterial({color:0xffffff,side});m.customProgramCacheKey=()=>'tinte'
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 tinta;varying vec3 vTinta;varying vec2 vRm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTinta=tinta.rgb;float rmq=floor(tinta.w*65535.+.5);vRm=vec2(floor(rmq/256.),mod(rmq,256.))/255.;')
  s.fragmentShader='varying vec3 vTinta;varying vec2 vRm;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vTinta;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRm.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vRm.y;')
 }
 return m
}
/** list = [[materiale, forma]…]; torna [materiale unico, forma unica] */
export function unisci(list){
 const pezzi=list.map(([m,g])=>{g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return [m,compatta(g)]})
 let n=0,k=0;for(const [,g] of pezzi){n+=g.attributes.position.count;k+=g.index?g.index.count:g.attributes.position.count}
 const P=new Float32Array(n*3),N=new Int16Array(n*4),C=new Uint16Array(n*4),I=n<65536?new Uint16Array(k):new Uint32Array(k);let v=0,i=0
 for(const [m,g] of pezzi){
  const p=g.attributes.position,q=g.attributes.normal,c=p.count,x=g.index?.array,r=[m.color.r,m.color.g,m.color.b].map(t=>Math.round(Math.min(1,Math.max(0,t))*65535)),w=Math.round(Math.min(1,m.roughness)*255)*256+Math.round(Math.min(1,m.metalness)*255)
  P.set(p.array,v*3);if(q.array instanceof Int16Array)N.set(q.array,v*4);else for(let j=0;j<c;j++)for(let a=0;a<3;a++)N[(v+j)*4+a]=Math.round(q.array[j*3+a]*32767)
  for(let j=v;j<v+c;j++){C[j*4]=r[0];C[j*4+1]=r[1];C[j*4+2]=r[2];C[j*4+3]=w}
  if(x)for(let j=0;j<x.length;j++)I[i++]=x[j]+v;else for(let j=0;j<c;j++)I[i++]=v+j
  v+=c
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('tinta',new T.BufferAttribute(C,4,true));g.setIndex(new T.BufferAttribute(I,1));return [vernice(list[0][0].side),g]
}
/** divide un elenco di [materiale, …] in gruppi che si possono unire (almeno due, stesso lato) e tutto il resto */
export function gruppi(list,ok=()=>true){const G=new Map(),resto=[];for(const q of list){if(!liscio(q[0])||!ok(q[0])){resto.push(q);continue}const s=q[0].side;G.has(s)?G.get(s).push(q):G.set(s,[q])}const uniti=[];for(const l of G.values())l.length>1?uniti.push(l):resto.push(...l);return {uniti,resto}}
