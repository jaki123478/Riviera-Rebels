// Attrezzi comuni di country.js e woods.js: texture, modelli e materiale di base
import * as T from 'three'
export const file=n=>{const m=require('./assets/land/'+n+'.jpg');return m.default||m}
export const leafFile=n=>{const m=require('./assets/land/'+n+'.png');return m.default||m}
export const model=n=>{const m=require('./assets/land/'+n+'.glb');return m.default||m}
const maps={}
export function photo(n,color=true){
 if(maps[n])return maps[n]
 const t=new T.TextureLoader().load(file(n));t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(color)t.colorSpace=T.SRGBColorSpace
 return maps[n]=t
}
export const std=o=>new T.MeshStandardMaterial({roughness:.85,...o})
/** tempo per vento e onde */
export const clock={value:0}
