// Pedalò con lo scivolo, che si muove davvero: pedali, ruota a pale e leva del timone sono staccati dal corpo. Forma di ChatGPT Astra (dola_spiaggia.js), divisione e movimento di Claude.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pedalo} from './dola_spiaggia.js'
const C={bianco:0xf4f3ee,blu:0x1c66b0,nero:0x1c2024,acciaio:0xb9c1c6}
/** pedaliera: altezza dell'asse, distanza dai sedili, lunghezza della pedivella (il modello guarda verso +z) */
const ASSE=.6,ZP=.03,LEVA=.115,SEDILE=.348
let pezzi=null
const colora=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));for(const q of Object.keys(g.attributes))if(!['position','normal','color'].includes(q))g.deleteAttribute(q);return g}
/** triangoli che stanno tutti dentro la prova da una parte, gli altri dall'altra */
function dividi(g,prova){
 const s=g.index?g.toNonIndexed():g,P=s.attributes.position,N=s.attributes.normal,o=[[[],[]],[[],[]]]
 for(let i=0;i<P.count;i+=3){let d=1;for(let j=0;j<3;j++)if(!prova(P.getX(i+j),P.getY(i+j),P.getZ(i+j)))d=0;const [p,n]=o[d];for(let j=0;j<3;j++){p.push(P.getX(i+j),P.getY(i+j),P.getZ(i+j));n.push(N.getX(i+j),N.getY(i+j),N.getZ(i+j))}}
 return o.map(([p,n])=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));return q})
}
function prepara(){
 const P=pedalo(),corpo=[],ruota=[],leva=[],asta=(r,l,x,y,z,ax)=>{const g=new T.CylinderGeometry(r,r,l,12).toNonIndexed();if(ax==='x')g.rotateZ(Math.PI/2);return g.translate(x,y,z)}
 for(const k of ['bianco','blu','nero','acciaio']){
  let g=P[k],q
  if(k!=='bianco'){[g,q]=dividi(g,(x,y,z)=>Math.abs(x)<.362&&Math.hypot(y-.281,z-1.062)<.31);ruota.push(colora(q.translate(0,-.281,-1.062),C[k]))}
  if(k==='nero'||k==='acciaio'){
   // i pedali fissi del modello lasciano il posto a quelli che girano
   [g]=dividi(g,(x,y,z)=>Math.abs(z-.163)<.1&&y>.42&&y<.72&&Math.abs(x)<.57&&Math.abs(x)>.1)
   ;[g,q]=dividi(g,(x,y,z)=>Math.abs(x)<.21&&y>.44&&z>-.14&&z<.06);leva.push(colora(q.translate(0,-.458,.101),C[k]))
  }else g=g.index?g.toNonIndexed():g.clone()
  corpo.push(colora(g,C[k]))
 }
 for(const s of [-1,1]){corpo.push(colora(asta(.013,.44,s*SEDILE,ASSE,ZP,'x'),C.acciaio));for(const x of [-.03,.03])corpo.push(colora(asta(.017,.17,s*SEDILE+x,.52,ZP),C.nero))}
 const unisci=l=>mergeGeometries(l.filter(g=>g.attributes.position.count),false)
 // una pedivella col suo pedale: braccio, perno e pedana zigrinata
 const braccio=[colora(new T.BoxGeometry(.022,LEVA+.03,.028).toNonIndexed().translate(0,LEVA/2,0),C.acciaio),colora(asta(.009,.13,.055,LEVA,0,'x'),C.acciaio)]
 const pedana=[colora(new T.BoxGeometry(.112,.026,.1).toNonIndexed(),C.nero)];for(let i=-2;i<=2;i++)pedana.push(colora(new T.BoxGeometry(.106,.008,.007).toNonIndexed().translate(0,.016,i*.02),0x3a4046))
 return {corpo:unisci(corpo),ruota:unisci(ruota),leva:unisci(leva),braccio:unisci(braccio),pedana:unisci(pedana)}
}
/** gruppo del pedalò già girato con la prua a −z; `muovi(fase,ruota,timone)` lo anima, `piedi(lato,fase)` dà i due appoggi per chi pedala (lato 1 = posto a destra) */
export function pedalo3d(){
 pezzi??=prepara();const g=new T.Group(),d=new T.Group(),m=pedalo3d.pelle??=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05,side:T.DoubleSide}),M=(geo,p=d)=>{const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o}
 d.rotation.y=Math.PI;g.add(d);M(pezzi.corpo);const ruota=M(pezzi.ruota),leva=M(pezzi.leva),bracci=[];ruota.position.set(0,.281,1.062);leva.position.set(0,.458,-.101)
 for(const s of [-1,1])for(const k of [-1,1]){const b=M(pezzi.braccio),e=M(pezzi.pedana);b.position.set(s*SEDILE+k*.09,ASSE,ZP);if(k<0)b.scale.x=-1;bracci.push({b,e,k,x:s*SEDILE+k*.15})}
 return {g,
  muovi(fase,giri,timone){ruota.rotation.x=giri;leva.rotation.y=timone*.5;for(const {b,e,k,x} of bracci){const f=fase+(k>0?Math.PI:0);b.rotation.x=f;e.position.set(x,ASSE+LEVA*Math.cos(f),ZP+LEVA*Math.sin(f));e.rotation.x=.18*Math.sin(f)}},
  // caviglia: sopra la pedana e un po' più indietro; nel gioco x e z sono girati di mezzo giro rispetto al modello
  piedi:(lato,fase)=>[-1,1].map(o=>{const f=fase+(o<0?Math.PI:0);return [lato*SEDILE+o*.15,ASSE+LEVA*Math.cos(f)+.085,-ZP-LEVA*Math.sin(f)+.075]})}
}
