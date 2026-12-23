// Giardini pensili sopra le file di botteghe: il disegno sta in pensile.js, qui si costruisce una volta sola e si ripete su ogni isolato.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pensile} from './pensile.js'
import {gruppi,unisci} from './tinte.js'
import {compatta} from './compatta.js'
import {dissolve} from './dissolve.js'
/** posti delle palme nel giardino, rispetto al centro dell'isolato: [x, z, scala] */
export const PALME=[...[-1,1].flatMap(s=>[-1,1].flatMap(q=>[[s*6,q*26,.6],[s*26,q*6,.6],[s*36,q*36,.68]]))]
const R=64
/** list = [[u,v]…] centri degli isolati, y = quota del tetto; torna la funzione che accende solo i tetti vicini e davanti */
export function tetti(group,list,y=5,disegno=pensile){
 const raccogli=()=>{const L=[],M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),U=new T.Vector3(1,1,1);return [L,(m,g,x=0,yy=0,z=0,ry=0,rx=0,rz=0)=>{g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!/^(position|normal|uv)$/.test(k))g.deleteAttribute(k);g.applyMatrix4(M.compose(new T.Vector3(x,yy,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),U));L.push([m,g])}]}
 const [LP,P]=raccogli(),[LD,D]=raccogli();disegno(P,D);const file=[]
 for(const [L,far] of [[LP,330],[LD,125]]){const {uniti,resto}=gruppi(L),per=new Map(),fatti=uniti.map(unisci);for(const [m,g] of resto)per.has(m)?per.get(m).push(g):per.set(m,[g])
  for(const [m,l] of per)fatti.push([m,compatta(mergeGeometries(l))])
  for(const [m,g] of fatti){const o=new T.InstancedMesh(g,dissolve(m,far+40,30),list.length);o.frustumCulled=false;o.receiveShadow=true;o.castShadow=!m.transparent&&far>200;o.count=0;group.add(o);file.push([o,far])}}
 const M=list.map(([u,v])=>new T.Matrix4().makeTranslation(u,y,v)),d=new T.Vector3();let px=1e9,pz=0,pa=0,pb=0
 return (cam,tutto)=>{cam.getWorldDirection(d);const l=Math.hypot(d.x,d.z)||1,a=tutto?0:d.x/l,b=tutto?0:d.z/l;if(Math.abs(cam.position.x-px)+Math.abs(cam.position.z-pz)<5&&a*pa+b*pb>.98)return
  px=cam.position.x;pz=cam.position.z;pa=a;pb=b
  for(const [o,far] of file){let n=0;list.forEach(([u,v],i)=>{const x=u-px,z=v-pz;if(x*x+z*z<(far+R)**2&&(!(a||b)||x*a+z*b>-R))o.setMatrixAt(n++,M[i])});o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true}}
}
