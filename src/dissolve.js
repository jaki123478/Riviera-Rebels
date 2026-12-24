// Comparsa graduale in lontananza: invece di spuntare di colpo, un oggetto si forma puntino per puntino negli ultimi metri.
import {cambia} from './gemelli.js'
/** far = distanza a cui sparisce del tutto, band = metri in cui si dissolve */
export function dissolve(m,far,band){
 if(!m||m.userData.dissolve||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return m
 m.userData.dissolve=true;const was=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m)
 m.onBeforeCompile=function(s,r){was?.call(this,s,r);s.uniforms.uGone={value:far};s.uniforms.uBand={value:band}
  s.fragmentShader='uniform float uGone;uniform float uBand;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n{float q=(length(vViewPosition)-uGone+uBand)/uBand;if(q>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<q)discard;}')}
 m.customProgramCacheKey=()=>'dissolve/'+(was?was.toString().length:0)+(key?key():'');m.needsUpdate=true;return m
}
const seen=new WeakMap()
/** La stessa cosa per un modello intero, una volta sola, quando i suoi pezzi sono arrivati */
export function dissolveAll(root,far,band){
 const n=root.children.length+(root.children[0]?.children.length||0);if(seen.get(root)===n)return
 seen.set(root,n);root.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)for(const m of [].concat(o.material))if(m&&!m.userData.dissolve&&m.isMeshStandardMaterial)cambia(m,o,'puntini',q=>{dissolve(q,far,band)})})
}
