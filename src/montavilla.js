import * as T from 'three'
import {villaModerna} from './dola_villa_moderna.js'

const X=-1050,Z=-37,Y=6.96
let modello,materiali
function dati(){
 return modello||(modello=villaModerna())
}

export function montaVillaModerna(group){
 const v=dati(),g=new T.Group()
 g.name='Villa moderna'
 g.position.set(X,Y,Z)
 if(!materiali){
  const opaco=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  materiali={
   intonaco:opaco(0xf1eee4),
   pietra:opaco(0x9e9587),
   legno:opaco(0x97613b),
   vetro:new T.MeshStandardMaterial({color:0x81b5be,roughness:.13,metalness:.18,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide}),
   alluminio:opaco(0x394147,.32,.72),
   pavimento:opaco(0xd0c7b4),
   acqua:new T.MeshStandardMaterial({color:0x36b6c8,roughness:.16,transparent:true,opacity:.8,depthWrite:false}),
   verde:opaco(0x547b40),
   tessuto:opaco(0xe4d6bb),
   luci:new T.MeshStandardMaterial({color:0xffe6b5,emissive:0xffc477,emissiveIntensity:1.2})
  }
 }
 function aggiungi(parent,geometry,k){
  const mesh=new T.Mesh(geometry,materiali[k])
  mesh.castShadow=k==='intonaco'
  mesh.receiveShadow=k!=='vetro'&&k!=='acqua'
  parent.add(mesh)
 }
 for(const k of Object.keys(materiali))aggiungi(g,v[k],k)
 const porta=new T.Group()
 porta.position.set(...v.posPorta)
 porta.rotation.y=Math.PI/2
 for(const k of ['legno','alluminio'])aggiungi(porta,v.porta[k],k)
 g.add(porta)
 group.add(g)
}

export function villaModernaSolids(add){
 const v=dati()
 for(const {x,z,w,d} of v.solidi)add(X+x,Z+z,w/2,d/2)
 add(X+v.posPorta[0],Z+v.posPorta[2]-.8125,.055,.8125)
}
