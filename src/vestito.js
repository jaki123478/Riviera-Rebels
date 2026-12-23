// Aspetto dell'auto elaborata: vernice, finitura, cerchi, vetri scuri e neon sotto la scocca. Le scelte stanno in elabora.js.
import * as T from 'three'
import {painted,isPaint} from './brandcar.js'
import {vehiclePaint} from './pbr.js'
import {cityGlow} from './light.js'
import {TINTE,FINITURE,CERCHI,VETRI,NEON} from './elabora.js'
import {grezzi} from './grezzi.js'
const vernice=(k,n)=>n==='Body_Color'||n==='body_paint_primary'||isPaint(k,n)
/** copia di un materiale con un pezzo di shader in più, senza perdere quelli che ha già */
function innesta(base,chiave,fa){
 const m=base.clone(),hook=base.onBeforeCompile,key=base.customProgramCacheKey();m.name=base.name
 m.customProgramCacheKey=()=>key+chiave;m.onBeforeCompile=(s,r)=>{hook.call(base,s,r);fa?.(s)};return m
}
function finitura(m,[,metal,rough,coat,blur,iride]){
 const o=innesta(m,':fin'+(iride?1:0));Object.assign(o,{metalness:metal,roughness:rough,metalnessMap:null,roughnessMap:null})
 if(o.isMeshPhysicalMaterial){o.clearcoat=coat;o.clearcoatRoughness=blur;if(iride){o.iridescence=iride;o.iridescenceIOR=1.9;o.iridescenceThicknessRange=[260,620]}}
 return o
}
function cerchio(base,frame,R,hex){
 return innesta(base,':cerchi',s=>{s.uniforms.ceFrame={value:frame};s.uniforms.ceR={value:R};s.uniforms.ceTinta={value:new T.Color(hex)}
  s.vertexShader='uniform mat4 ceFrame;varying vec3 vCe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCe=(ceFrame*vec4(position,1.)).xyz;')
  s.fragmentShader='uniform float ceR;uniform vec3 ceTinta;varying vec3 vCe;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat ceK=1.-smoothstep(.655,.685,length(vCe.yz)/ceR);{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,ceTinta*(.34+.9*sqrt(clamp(l,0.,1.))),ceK);}')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.55,ceK);roughnessFactor=mix(roughnessFactor,.3,ceK);')})
}
// da dentro l'abitacolo (vetro a meno di un metro e mezzo dall'occhio) si continua a vedere fuori
const vetro=(base,k)=>{const o=innesta(base,':fume',s=>{s.uniforms.fuK={value:k};s.fragmentShader='uniform float fuK;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float fu=fuK*smoothstep(1.4,2.3,length(vViewPosition));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004),fu);diffuseColor.a=max(diffuseColor.a,fu);}')});o.transparent=true;return o}
let alone
function neon(hex){
 alone??=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),d=g.createImageData(128,256);for(let y=0;y<256;y++)for(let x=0;x<128;x++){const u=Math.max(0,Math.abs(x-63.5)/64*1.7-.95),v=Math.max(0,Math.abs(y-127.5)/128*3.1-2.28),r=Math.hypot(u,v),k=Math.max(0,1-r/.75)**2*255,o=(y*128+x)*4;d.data[o]=d.data[o+1]=d.data[o+2]=k;d.data[o+3]=255}g.putImageData(d,0,0);return new T.CanvasTexture(c)})()
 const m=new T.MeshBasicMaterial({map:alone,color:hex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}),o=new T.Mesh(new T.PlaneGeometry(3.4,6.2).rotateX(-Math.PI/2),m)
 o.name='neon';o.position.y=.045;o.renderOrder=3;o.userData.noAO=true;o.onBeforeRender=()=>{m.opacity=.3+.7*Math.min(1,cityGlow.value/1.2)};return o
}
/** Mette addosso all'auto quello che monta. car = {root}; kind = modello; el = scelte. Si può chiamare a ogni immagine: lavora solo se è cambiato qualcosa */
export function vesti(car,kind,el){
 const sig=[el.v|0,el.f|0,el.r|0,el.vt|0,el.ne|0].join()
 if(car.vestito===sig)return;const ruote=[],pezzi=[]
 car.root.traverse(o=>{if(/^wheel_(lf|rf|lr|rr|fl|fr|rl|rr)$/.test(o.name))ruote.push(o)});if(ruote.length<4){if(sig!=='0,0,0,0,0')return;car.vestito=sig;return}
 car.vestito=sig;car.root.updateMatrixWorld(true)
 car.originali??=new Map();const giro=(o,w)=>{if(ruote.includes(o))w=o;if(o.isMesh&&o.name!=='neon'&&o.name!=='contatto'&&!Array.isArray(o.material)){if(!car.originali.has(o))car.originali.set(o,o.material);pezzi.push([o,w])}for(const c of o.children)giro(c,w)};giro(car.root,null)
 const inv=car.root.matrixWorld.clone().invert(),fatti=new Map(),una=(k,f)=>{if(!fatti.has(k))fatti.set(k,f());return fatti.get(k)},bb=new T.Box3(),M=new T.Matrix4()
 const raggi=new Map();for(const w of ruote){const iw=w.matrixWorld.clone().invert();let R=0;for(const [o,v] of pezzi)if(v===w){o.geometry.boundingBox||o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(iw,o.matrixWorld));R=Math.max(R,bb.max.y,-bb.min.y)}raggi.set(w,[iw,R])}
 for(const [o,w] of pezzi){
  const base=car.originali.get(o);let m=base
  if(vernice(kind,base.name)){
   const g=grezzi.get(o)||base;if(el.v)m=una(g.uuid+'v',()=>g===base&&!grezzi.has(o)?base:/^(Body_Color|body_paint_primary)$/.test(g.name)?vehiclePaint(g,TINTE[el.v-1][1]):painted(kind,g,TINTE[el.v-1][1]))
   if(el.f){const b=m;m=una(b.uuid+'f',()=>finitura(b,FINITURE[el.f]))}
  }else if(!w&&el.vt&&base.transparent){
   o.geometry.boundingBox||o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld));const X=bb.max.x-bb.min.x,Y=bb.max.y-bb.min.y
   if(bb.max.y>.95&&Y>.16&&(X>.75||bb.min.y>.6)&&!/light|lens|lamp|red|orange|yellow|grid/i.test(base.name))m=una(base.uuid+'g',()=>vetro(base,VETRI[el.vt][1]))
  }
  if(w&&el.r){const [iw,R]=raggi.get(w),f=new T.Matrix4().multiplyMatrices(iw,o.matrixWorld),b=m;m=una(b.uuid+'r'+f.elements.map(v=>v.toFixed(3)).join(),()=>cerchio(b,f,R,CERCHI[el.r][1]))}
  o.material=m
 }
 const vecchio=car.root.getObjectByName('neon');if(vecchio){car.root.remove(vecchio);vecchio.material.dispose();vecchio.geometry.dispose()}
 if(el.ne)car.root.add(neon(NEON[el.ne][1]))
}
