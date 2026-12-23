// I ponti: impalcato, travi, piloni e ringhiere (forma di ChatGPT Astra, ponteforma.js) sui tratti sospesi delle strade di hills.js, più i lampioni.
import * as T from 'three'
import {roads,along,hill,sotto,EDGE} from './hills.js'
import {ponte} from './ponteforma.js'
import {std} from './landkit.js'
import {cityGlow} from './light.js'
/** aggiunge i ponti; restituisce l'aggiornamento delle luci */
export function ponti(group){
 const cemento=std({vertexColors:true,color:0xd6d5d0,roughness:.95,side:T.DoubleSide}),acciaio=std({vertexColors:true,color:0x9fb0ad,metalness:.45,roughness:.5,side:T.DoubleSide}),giunti=std({vertexColors:true,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),lumi=[]
 // fondo sotto i piloni: il terreno o il letto del mare
 const fondo=(x,z)=>{sotto.v=true;const y=x>EDGE?-7:hill(x,z)-.6;sotto.v=false;return y}
 for(const r of roads){if(!r.ponte)continue
  const [a,b]=r.ponte,n=Math.round((b-a)/4),camp=[];for(let i=0;i<=n;i++)camp.push(along(r,a+(b-a)*i/n))
  const g=ponte(camp,{fondo});for(const [k,m] of [[g.cemento,cemento],[g.acciaio,acciaio],[g.giunti,giunti]]){const q=new T.Mesh(k,m);q.receiveShadow=true;q.castShadow=m===cemento;group.add(q)}
  lumi.push(...g.luci)
 }
 const ferro=std({color:0x59625f,metalness:.6,roughness:.45}),bulbo=new T.MeshStandardMaterial({color:0xfff0d0,emissive:0xffcf8a,emissiveIntensity:1}),M=new T.Object3D()
 for(const [g,m] of [[new T.CylinderGeometry(.055,.1,7.2,8).translate(0,3.6,0),ferro],[new T.CylinderGeometry(.04,.05,1.9,6).rotateZ(Math.PI/2-.12).translate(-.9,7.25,0),ferro],[new T.BoxGeometry(.75,.1,.26).translate(-1.95,7.34,0),ferro],[new T.BoxGeometry(.6,.03,.2).translate(-1.95,7.28,0),bulbo]]){
  const i=new T.InstancedMesh(g,m,lumi.length);lumi.forEach((l,k)=>{M.position.set(l.x,l.y,l.z);M.rotation.set(0,-l.a+(l.lato>0?0:Math.PI),0);M.updateMatrix();i.setMatrixAt(k,M.matrix)});i.computeBoundingSphere();group.add(i)}
 return ()=>{bulbo.emissiveIntensity=.1+cityGlow.value*4}
}
