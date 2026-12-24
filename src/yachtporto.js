import * as T from 'three'
import {yacht} from './yacht.js'
import {SEA,swellAt} from './water.js'
import {PANFILO} from './baia.js'
import {cityGlow} from './light.js'

export function yachtporto(flotta){
 const {x,z}=PANFILO,g=new T.Group(),forme=yacht()
 const materiale=(color,roughness,metalness=0,emissive=0)=>new T.MeshStandardMaterial({color,roughness,metalness,emissive,emissiveIntensity:0,side:T.DoubleSide})
 const vetro=materiale(0x193747,.16,.38,0xffcb83)
 const luci=materiale(0xffefd2,.26,0,0xffda98)
 const materiali={
  scafo:materiale(0x25394a,.28,.26),
  bianco:materiale(0xf4f3ec,.31,.08),
  vetro,
  teak:materiale(0xb98758,.68),
  acciaio:materiale(0xbfcbd0,.22,.85),
  cuscini:materiale(0xe8dfce,.86),
  grigio:materiale(0x626e76,.46,.24),
  antivegetativa:materiale(0x202c33,.65),
  acqua:materiale(0x49b8c5,.14,.12),
  luci
 }
 for(const [nome,geo] of Object.entries(forme)){
  if(!geo)continue
  const mesh=new T.Mesh(geo,materiali[nome])
  mesh.castShadow=nome==='bianco'
  mesh.receiveShadow=true
  g.add(mesh)
 }
 g.name='Yacht alla fonda'
 flotta.add(g)
 const galleggia=flotta.userData.float
 flotta.userData.float=t=>{
  galleggia(t)
  const prua=swellAt(x,z+15,t),poppa=swellAt(x,z-15,t)
  const sx=swellAt(x-4,z,t),dx=swellAt(x+4,z,t)
  g.position.set(x,SEA+(prua+poppa+sx+dx)*.095,z)
  g.rotation.set((poppa-prua)*.012,Math.sin(t*.073)*.003,(dx-sx)*.021,'YXZ')
  const notte=cityGlow.value
  vetro.emissiveIntensity=.76*notte
  luci.emissiveIntensity=.08+2.4*notte
 }
}
