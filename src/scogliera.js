// Scogliera naturale attorno alla città: massi a mucchi irregolari ai piedi dei muri, così il bordo verso il mare non è una riga dritta.
// Una sola forma per tratto e pochi triangoli a masso; i tratti lontani non si disegnano.
import * as T from 'three'
import {masso} from './fiori.js'
import {photo,std} from './landkit.js'
import {seeded} from './rnd.js'
import {SPIGOLI,SPIGOLO} from './incroci.js'
import {PORTA} from './hills.js'
import {JETTY} from './rides.js'
import {TERRAZZA} from './lungomare.js'
import {MOLO} from './ottovolante.js'
import {PORTI} from './porti.js'
import {BANCHINE} from './porto.js'
const D=124,XL=-7*D,N=-6*D,S=5*D,PASSO=2.3,VISTA=430
/** punti del piede del muro [x,z,nx,nz] (n = verso il mare), a passo regolare */
export function piede(){
 const o=[],m=SPIGOLO.muro,retta=(x0,z0,x1,z1,nx,nz)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.floor(l/PASSO);for(let i=0;i<=n;i++)o.push([x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,nx,nz])}
 const libero=(x,z)=>!(z<N&&Math.abs(x-PORTA.x)<PORTA.w+4)&&!(x>0&&Math.abs(z-JETTY.z)<12)&&!(x>0&&z>TERRAZZA.z0-3&&z<TERRAZZA.z1+3)&&!(x>0&&z>MOLO.z0-3&&z<MOLO.z1+3)&&!(x>0&&PORTI.some(p=>Math.abs(z-p.asse)<6.5))&&!(x>0&&z>BANCHINE.tratti[0][0]-6&&z<BANCHINE.tratti.at(-1)[1]+6)
 retta(XL+8,N-18,-8,N-18,0,-1)
 SPIGOLI.forEach(([x,z,a0],k)=>{const n=Math.round(m*Math.PI/2/PASSO);for(let i=0;i<=n;i++){const t=a0+Math.PI/2*i/n;if(k===0&&i>n-4||k===3&&i<1)continue;o.push([x+Math.cos(t)*m,z+Math.sin(t)*m,Math.cos(t),Math.sin(t)])}})
 retta(18,-388,18,S-8,1,0)
 return o.filter(([x,z])=>libero(x,z))
}
/** aggiunge i massi al gruppo; restituisce quanti sono */
export function scogliera(group){
 const r=seeded(4127),tratti=new Map(),M=new T.Object3D()
 piede().forEach(([x,z,nx,nz],i)=>{
  // la larghezza del mucchio cambia piano piano: punte e insenature
  const w=2.4+2.3*Math.sin(i*.071)+1.7*Math.sin(i*.19+2)+1.1*Math.sin(i*.43+1),k=Math.floor(x/125)+','+Math.floor(z/125),L=tratti.get(k)||tratti.set(k,[]).get(k)
  for(let d=.5;d<Math.max(1.2,w);d+=1.7){const s=.75+r()*.95,q=d+(r()-.5)*.8,t=(r()-.5)*1.6;L.push([x+nx*q-nz*t,-2.35-q*.16+r()*.45,z+nz*q+nx*t,s,r()*6.3,(r()-.5)*.6])}
 })
 const forme=[0,1,2].map(n=>masso(1,n+3,5)),pelle=std({map:photo('roccia_d'),normalMap:photo('roccia_n',false),color:0x8d9ba8,roughness:.96});let tot=0,j=0
 for(const L of tratti.values()){
  const cx=L.reduce((a,p)=>a+p[0],0)/L.length,cz=L.reduce((a,p)=>a+p[2],0)/L.length,m=new T.InstancedMesh(forme[j++%3],pelle,L.length),lod=new T.LOD()
  L.forEach(([x,y,z,s,a,b],i)=>{M.position.set(x-cx,y,z-cz);M.rotation.set(b,a,b*.6);M.scale.set(s*1.15,s*1.25,s);M.updateMatrix();m.setMatrixAt(i,M.matrix)});m.computeBoundingSphere();m.receiveShadow=true
  lod.position.set(cx,0,cz);lod.addLevel(m,0);lod.addLevel(new T.Object3D(),VISTA);group.add(lod);tot+=L.length
 }
 return tot
}
