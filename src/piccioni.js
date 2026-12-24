// Piccioni grigio chiaro e grigio scuro nelle piazze: beccano, camminano a scatti, scappano da chi corre e volano in stormo. I movimenti sono in stormopiazza.js, la forma in formapiccione.js.
import * as T from 'three'
import {formaPiccione,GLSL} from './formapiccione.js'
import {COLOMBI,PIAZZE,stormo,avanti} from './stormopiazza.js'
import {ground,near} from './solid.js'
import {weather} from './meteo.js'
import {cityGlow} from './light.js'
/** agganci che mette main.js: chi si muove intorno e i suoni */
export const colombi={mondo:null,frullo:null,tuba:null,stormi:[]}
/** monta i piccioni; restituisce l'aggiornamento (tempo, telecamera) */
export function piccioni(group){
 const n=PIAZZE.reduce((a,q)=>a+q.n,0),geo=formaPiccione(),A=['A','B','C'].map(k=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);geo.setAttribute('mossa'+k,a);return a})
 const muovi=(m,luce)=>{m.onBeforeCompile=q=>{q.vertexShader=GLSL+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=piega(transformed,1.);');if(luce)q.vertexShader=q.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=piega(objectNormal,0.);').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb=mix(color.rgb,scura,mossaB.y)*mossaC.z;')};return m}
 const mat=muovi(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,side:T.DoubleSide}),true);mat.userData.asciutto=true
 const mesh=new T.InstancedMesh(geo,mat,n);mesh.customDepthMaterial=muovi(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.noAO=true;mesh.name='piccioni';mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(mesh)
 // macchia d'ombra sotto chi sta a terra: li appoggia al suolo anche dove l'ombra del sole non arriva
 const gO=new T.CircleGeometry(1,16).rotateX(-Math.PI/2),nO=gO.attributes.position.count,vO=new Float32Array(nO*4);for(let i=0;i<nO;i++)vO[i*4+3]=i?0:1;gO.setAttribute('color',new T.BufferAttribute(vO,4))
 const ombra=new T.InstancedMesh(gO,new T.MeshBasicMaterial({color:0x000000,vertexColors:true,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),n);ombra.frustumCulled=false;ombra.userData.noAO=true;ombra.count=0;ombra.renderOrder=1;ombra.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(ombra)
 const e={suolo:(x,z)=>ground(x,z)??0,libero:(x,z)=>!near(x,z,.22,'foot').length,pericoli:[],botto:null,buio:0,pioggia:0,lontano:true},O=new T.Object3D(),D=new T.Vector3();O.rotation.order='YXZ';let prima=null,tuba=4
 return (time,cam)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const c=cam?.position;if(!c)return
  let k=0,j=0,mondo=null
  PIAZZE.forEach((q,s)=>{
   const d=Math.hypot(c.x-q.x,c.z-q.z);if(d>COLOMBI.vista){if(colombi.stormi[s]&&d>COLOMBI.vista+40)colombi.stormi[s]=null;return}
   mondo??=colombi.mondo?.()||{pericoli:[],botti:[]}
   e.buio=cityGlow.value;e.pioggia=weather.rain||0;e.pericoli=mondo.pericoli.filter(p=>Math.abs(p.x-q.x)<48&&Math.abs(p.z-q.z)<48);e.botto=mondo.botti.find(p=>Math.hypot(p.x-q.x,p.z-q.z)<95)||null
   // nessuno guarda: lontani, o tutta la piazza alle spalle
   cam.getWorldDirection(D);e.lontano=d>170||d>45&&(q.x-c.x)*D.x+(q.z-c.z)*D.z<0
   const S=colombi.stormi[s]??=stormo(q,e);for(let r=dt;r>1e-6;r-=.034)avanti(S,Math.min(.034,r),e)
   if(S.partiti||S.uccelli.some(b=>b.stato==='volo'&&b.tv<.05&&b.tv>0))colombi.frullo?.(d,S.umore==='volo')
   if(S.umore==='assente')return
   if(S.umore==='terra'&&(tuba-=dt)<0){tuba=2.5+Math.random()*6;const b=S.uccelli[Math.floor(Math.random()*q.n)];colombi.tuba?.(Math.hypot(b.x-c.x,b.z-c.z))}
   for(const b of S.uccelli){
    const l=Math.hypot(b.x-q.x,b.z-q.z),g=Math.max(0,Math.min(1,(COLOMBI.lontano+14-l)/18));if(!g)continue
    O.position.set(b.x,b.y,b.z);O.rotation.set(b.beccheggio,-b.a,-b.rollio);O.scale.setScalar(g);O.updateMatrix();mesh.setMatrixAt(k,O.matrix)
    A[0].setXYZW(k,b.apri,b.ala,b.corpo,b.collo);if(b.stato==='terra'){O.position.y=b.y+.012;O.rotation.set(0,-b.a,0);O.scale.set(.085,1,.15);O.updateMatrix();ombra.setMatrixAt(j++,O.matrix)}
    A[1].setXYZW(k,b.gambaS||0,b.scuro,b.coda,b.capo);A[2].setXYZW(k,b.avanti,b.yaw,b.tono,b.gambe);k++
   }
  })
  mesh.count=k;mesh.visible=k>0;ombra.count=j;ombra.visible=j>0;if(j)ombra.instanceMatrix.needsUpdate=true;if(k){mesh.instanceMatrix.needsUpdate=true;for(const a of A)a.needsUpdate=true}
 }
}
