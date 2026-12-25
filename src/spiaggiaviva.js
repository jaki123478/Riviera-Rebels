// Spiaggia attrezzata, parte viva: ombrelloni a spicchi che la sera, con la pioggia e d'inverno si chiudono a uno a uno, torretta di salvataggio con la bandiera. Forme di ChatGPT Astra (dola_spiaggia.js), onda della bandiera di Qwen, montaggio di Claude.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ombrellone,torretta} from './dola_spiaggia.js'
import {FILE,COLONNE} from './baiafuori.js'
import {BAIA,quotaBaia} from './baia.js'
import {TORRE,cielo,chiudi} from './spiaggia.js'
import {piega} from './movimenti/bandiera.js'
import {weather,forza as ventoOra} from './meteo.js'
import {cityGlow} from './light.js'
import {season} from './season.js'
/** metri di visibilità degli ombrelloni e della bandiera */
export const VISTA={file:420,bandiera:150}
/** un colore per ciascuno stabilimento: nord blu, sud corallo */
const TELI=[[0x1d5c9e,0xf6f2e6],[0xd9583c,0xf8efdc]]
const LEGNO=0xa9774a,ACCIAIO=0xb9c1c6
/** geometria unica con i colori nei vertici; tinta(x,y,z) riceve il centro del triangolo */
function dipingi(g,tinta){
 g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
 const P=g.attributes.position,c=new Float32Array(P.count*3),C=new T.Color();for(let i=0;i<P.count;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=P.getX(i+j)/3;y+=P.getY(i+j)/3;z+=P.getZ(i+j)/3}C.set(tinta(x,y,z));for(let j=0;j<3;j++)C.toArray(c,(i+j)*3)}
 g.setAttribute('color',new T.BufferAttribute(c,3));return g
}
/** spicchi alterni come la tela cucita: mezzo spicchio per colore, da aperto e da chiuso */
const spicchi=([a,b])=>(x,y,z)=>Math.floor((Math.atan2(z,x)+Math.PI*2)/(Math.PI/4)+.0001)%2?a:b
const forma=(aperto,tele)=>{const P=ombrellone(aperto);return mergeGeometries([dipingi(P.telo,spicchi(tele)),dipingi(P.legno,()=>LEGNO),dipingi(P.acciaio,()=>ACCIAIO)],false)}
export function spiaggiaviva(group){
 const giorno={value:1},stoffa=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide})
 // la tela lascia passare un po' di sole: vista da sotto non è nera
 stoffa.onBeforeCompile=q=>{q.uniforms.giorno=giorno;q.fragmentShader='uniform float giorno;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*giorno*.16;')}
 // ---- ombrelloni ----
 const posti=FILE.flatMap((z,j)=>COLONNE.map((x,i)=>({x,z:BAIA.z+z,lido:z<-9?0:1,quando:(j*4+(j%2?3-i:i))/(FILE.length*4)}))),serie=[0,1].map(l=>{
  const P=posti.filter(p=>p.lido===l),[su,giu]=[true,false].map(a=>{const m=new T.InstancedMesh(forma(a,TELI[l]),stoffa,P.length);m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(m);return m});return {P,su,giu}})
 const O=new T.Object3D();let fatto=-1
 function disponi(k){
  for(const {P,su,giu} of serie){let a=0,b=0;for(const p of P){O.position.set(p.x,quotaBaia(p.x,p.z)-.03,p.z);O.rotation.set(0,p.x*3.1+p.z*1.7,0);O.updateMatrix();if(k>p.quando)giu.setMatrixAt(b++,O.matrix);else su.setMatrixAt(a++,O.matrix)}
   su.count=a;giu.count=b;for(const m of [su,giu]){m.instanceMatrix.needsUpdate=true;if(m.count)m.computeBoundingSphere()}}
 }
 // ---- torretta ----
 const g=new T.Group(),Q=torretta(),pelle=new T.MeshStandardMaterial({vertexColors:true,roughness:.62}),ferro=new T.MeshStandardMaterial({color:ACCIAIO,roughness:.34,metalness:.75}),y0=quotaBaia(TORRE.x,TORRE.z)
 for(const o of [new T.Mesh(mergeGeometries([['legno',LEGNO],['rosso',0xc52f2a],['bianco',0xf3f1ea]].map(([k,c])=>dipingi(Q[k],()=>c)),false),pelle),new T.Mesh(Q.acciaio,ferro)]){o.castShadow=o.receiveShadow=true;g.add(o)}
 g.position.set(TORRE.x,y0-.04,TORRE.z);g.rotation.y=Math.PI/2
 // bandiera: rossa e gialla quando il bagnino è in servizio, tutta rossa col brutto tempo o col vento forte
 const asta=new T.Mesh(new T.CylinderGeometry(.018,.022,1.9,10),ferro),NU=14,NV=5,panno=new T.PlaneGeometry(1,1,NU,NV),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}),telo=new T.Mesh(panno,mat);asta.position.set(-.75,4.75,-.7);telo.position.set(-.75,4.95,-.7);telo.castShadow=true;telo.frustumCulled=false;telo.rotation.y=Math.PI*.75;telo.scale.setScalar(.5);g.add(asta,telo);group.add(g)
 let t0=0,tinta=-1
 const tingi=k=>{if(k===tinta)return;tinta=k;const c=new Float32Array((NU+1)*(NV+1)*3),R=new T.Color(0xc8261f),Y=new T.Color(0xf0c22e);for(let j=0,n=0;j<=NV;j++)for(let i=0;i<=NU;i++,n+=3)(k||j<=NV/2?R:Y).toArray(c,n);panno.setAttribute('color',new T.BufferAttribute(c,3))}
 return (t,camera)=>{
  const dt=Math.min(.1,Math.max(0,t-t0));t0=t;cielo.sera=cityGlow.value;cielo.brutto=weather.rain||0;cielo.inverno=season.now===3?1:0
  giorno.value=Math.max(0,1-cityGlow.value*1.4)
  const c=camera.position,dx=c.x-48,dz=Math.max(0,Math.abs(c.z-BAIA.z)-76),d=Math.hypot(dx,dz)
  for(const {su,giu} of serie){su.visible=d<VISTA.file&&su.count>0;giu.visible=d<VISTA.file&&giu.count>0}
  // il bagnino li chiude fila per fila in una quarantina di secondi; da lontano si trovano già a posto
  const meta=chiudi();let k=fatto<0||d>260?meta:fatto+Math.sign(meta-fatto)*Math.min(Math.abs(meta-fatto),dt/40)
  if(k!==fatto){const passo=Math.round(k*56),prima=Math.round(fatto*56);fatto=k;if(passo!==prima||prima<0)disponi(k)}
  const w=Math.hypot(c.x-TORRE.x,c.z-TORRE.z);telo.visible=w<VISTA.bandiera
  if(telo.visible){const v=Math.min(1,.3+(ventoOra.value||0)*.7),P=panno.attributes.position;for(let j=0,n=0;j<=NV;j++)for(let i=0;i<=NU;i++,n++)P.setXYZ(n,...piega(i/NU,1-j/NV,t,v));P.needsUpdate=true;if((n0=(n0+1)%3)===0)panno.computeVertexNormals();tingi(cielo.brutto>.3||ventoOra.value>.85?1:0)}
 }
}
let n0=0
