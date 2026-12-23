// Luce degli interni: riflessi e chiarore di una stanza vera (faretti, pareti, vetrina) al posto di quelli del cielo.
import * as T from 'three'
let env=null
/** mappa d'ambiente di una stanza, calcolata una volta sola */
export function indoorEnv(renderer){
 if(env)return env
 const s=new T.Scene(),B=(w,h,d,x,y,z,r,g,b,side=T.FrontSide)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(r,g,b),side}));m.position.set(x,y,z);s.add(m);return m}
 const shell=B(12,4,18,0,.6,0,.34,.3,.25,T.BackSide);shell.material=[0,1,2,3,4,5].map(i=>new T.MeshBasicMaterial({side:T.BackSide,color:i===2?new T.Color(.42,.37,.3):i===3?new T.Color(.13,.09,.065):new T.Color(.3,.255,.205)}))
 for(const x of [-3,3])for(let z=-7;z<=7;z+=2)B(.34,.05,.34,x,2.5,z,16,13.6,10.2)
 for(const x of [-1.9,1.9])B(.1,.05,12,x,2.5,0,5,4.1,2.9);for(let z=-6;z<=6;z+=4)for(const x of [-5.8,5.8])B(.1,1.5,2.4,x,.7,z,1.5,1.2,.8)
 B(7,2.8,.1,0,.6,8.9,1.5,1.7,2)
 const pm=new T.PMREMGenerator(renderer);env=pm.fromScene(s,.012,.1,60).texture;pm.dispose();return env
}
const done=new WeakSet()
/** dà a un materiale la luce della stanza: k = forza dei riflessi, sky = quanta luce del cielo resta */
export function indoorize(m,map,k=.85,sky=.34){
 if(!m?.isMeshStandardMaterial||done.has(m)||m.userData.sala)return
 done.add(m);m.envMap=map;m.envMapIntensity=k*(m.userData.lustro??1);const old=m.onBeforeCompile,key=m.customProgramCacheKey?.bind(m)
 m.onBeforeCompile=(s,r)=>{old?.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\nirradiance*='+sky.toFixed(2)+';').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.42;')}
 const q=key?.()??'';m.customProgramCacheKey=()=>q+'sala'+sky;m.needsUpdate=true
}
/** tutte le mesh di un gruppo, tranne le persone */
export const indoorAll=(root,map,k,sky)=>root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.material.userData?.role)return;for(const m of [].concat(o.material))indoorize(m,map,k,sky)})
