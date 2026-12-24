// Aquiloni a delta sulla spiaggia, tenuti da due persone: il vento va dal mare verso la passeggiata come per i windsurf. Il volo è di GLM (movimenti/aquilone.js), forme e montaggio di Claude.
import * as T from 'three'
import {AQUILONI,volo} from './moti.js'
import {resident} from './human.js'
import {weather} from './meteo.js'
import {cityGlow} from './light.js'
const {sin,cos,abs,hypot,max,min,PI}=Math
/** metri di visibilità: aquilone e persona */
export const VISTA={telo:460,gente:95}
/** telo a delta con chiglia e stecche; naso verso +y, faccia al vento verso −z, attacco del filo nell'origine */
export function formaDelta(tinte){
 const p=[],c=[],C=new T.Color(),tri=(a,b,d,t)=>{p.push(...a,...b,...d);C.set(t);for(let i=0;i<3;i++)c.push(C.r,C.g,C.b)},N=8,Q=.34
 const su=u=>.86-1.12*u,giu=u=>-.3-.07*u+.05*abs(sin(u*PI*3)),punto=(s,u,v)=>{const y=su(u)+(giu(u)-su(u))*v;return [s*u*1.32,y,Q+.17*u+.05*sin(PI*v)*(1-u)]}
 for(const s of [-1,1])for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=punto(s,i/N,j/4),b=punto(s,(i+1)/N,j/4),d=punto(s,(i+1)/N,(j+1)/4),e=punto(s,i/N,(j+1)/4);tri(a,b,d,tinte[j]);tri(a,d,e,tinte[j])}
 // chiglia di stoffa sotto il telo
 tri([0,.5,Q],[0,-.24,Q],[0,.02,0],tinte[0])
 const asta=(a,b,r)=>{const g=new T.CylinderGeometry(r,r,1,6).toNonIndexed(),A=new T.Vector3(...a),B=new T.Vector3(...b),M=new T.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize()),new T.Vector3(1,A.distanceTo(B),1));g.applyMatrix4(M);p.push(...g.attributes.position.array);C.set(0x1a1d21);for(let i=0;i<g.attributes.position.count;i++)c.push(C.r,C.g,C.b)}
 for(const s of [-1,1])asta(punto(s,.02,0),punto(s,1,0),.011)
 asta([0,.86,Q-.012],[0,-.3,Q-.012],.011);asta([-.72,.06,Q+.07],[.72,.06,Q+.07],.009)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
/** monta gli aquiloni; restituisce l'aggiornamento (tempo, telecamera) */
export function aquiloni(group){
 const giorno={value:1}
 const stoffa=()=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide});m.userData.asciutto=true
  // il nylon lascia passare la luce del cielo: visto da sotto non è nero
  m.onBeforeCompile=q=>{q.uniforms.giorno=giorno;q.fragmentShader='uniform float giorno;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vColor.rgb*giorno*.42;')};return m}
 const telo=stoffa(),nastro=stoffa(),spago=new T.LineBasicMaterial({color:0xf2efe6,transparent:true,opacity:.6})
 const S=AQUILONI.map(A=>{
  const o=new T.Mesh(formaDelta(A.tinte),telo),gF=new T.BufferGeometry(),gC=new T.BufferGeometry();o.castShadow=true
  gF.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9*3),3).setUsage(T.DynamicDrawUsage))
  // coda: 15 sezioni, larghe ai fiocchi e strette in mezzo
  const n=15,c=[],i=[],C=new T.Color();for(let j=0;j<n;j++){C.set(A.tinte[(j>>1)%4]);for(let s=0;s<2;s++)c.push(C.r,C.g,C.b);if(j)i.push(j*2-2,j*2-1,j*2,j*2-1,j*2+1,j*2)}
  gC.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage));gC.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:n*2},()=>[0,1,0]).flat(),3));gC.setAttribute('color',new T.Float32BufferAttribute(c,3));gC.setIndex(i)
  const filo=new T.Line(gF,spago),coda=new T.Mesh(gC,nastro);filo.frustumCulled=coda.frustumCulled=false;filo.userData.noAO=coda.userData.noAO=true
  for(const u of [o,filo,coda]){u.visible=false;group.add(u)}
  return {A,o,filo,coda,h:null,vivo:true}})
 const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),M=new T.Matrix4(),guarda=new T.Vector3();let prima=null
 return (time,cam)=>{
  const dt=prima==null?0:min(.1,max(0,time-prima));prima=time
  const c=cam?.position,cx=c?.x??0,cz=c?.z??0,bello=cityGlow.value<.5&&weather.rain<.12;giorno.value=1-min(1,cityGlow.value);if(cam)cam.getWorldDirection(guarda)
  S.forEach((s,k)=>{
   const {A,o,filo,coda}=s,d=hypot(A.x-cx,A.z-cz)
   // di sera o con la pioggia si torna a casa, ma solo quando non li stai guardando
   if(s.vivo!==bello&&(d>VISTA.telo||(A.x-cx)*guarda.x+(A.z-cz)*guarda.z<-12||!dt))s.vivo=bello
   const vede=s.vivo&&d<VISTA.telo;o.visible=vede;coda.visible=vede&&d<260;filo.visible=vede&&d<170
   const gente=s.vivo&&d<VISTA.gente;if(gente&&!s.h){s.h=resident(A.chi);group.add(s.h.root)}if(s.h)s.h.root.visible=gente
   if(!vede)return
   const q=volo(k,time,weather.vento),b=q.beccheggio+.3
   // naso in su e verso il vento, poi piega di lato attorno al filo
   Y.set(sin(b),cos(b),0);X.set(0,0,1);const cr=cos(q.rollio),sr=sin(q.rollio),y=Y.clone();Y.multiplyScalar(cr).addScaledVector(X,-sr);X.multiplyScalar(cr).addScaledVector(y,sr);Z.crossVectors(X,Y)
   M.makeBasis(X,Y,Z);o.quaternion.setFromRotationMatrix(M);o.position.set(...q.p)
   if(filo.visible){const f=filo.geometry.attributes.position;q.filo.forEach((v,i)=>f.setXYZ(i,...v));f.needsUpdate=true}
   if(coda.visible){const f=coda.geometry.attributes.position,P=q.coda;for(let j=0;j<15;j++){const u=j/2,i=min(6,Math.floor(u)),w=u-i,v=[0,1,2].map(n=>P[i][n]+(P[i+1][n]-P[i][n])*w),l=j%2?.022:.1,g=j*.55+time*1.7;f.setXYZ(j*2,v[0],v[1]+l*sin(g),v[2]+l*cos(g));f.setXYZ(j*2+1,v[0],v[1]-l*sin(g),v[2]-l*cos(g))}f.needsUpdate=true}
   if(gente){const {f,r,gy}=q,qui=(a,l,h)=>[A.x+f[0]*a+r[0]*l,gy+h,A.z+f[1]*a+r[1]*l],tira=.03*sin(time*1.3+k)
    s.h.style.suolo=gy;s.h.style.auto={giu:0,seat:.93,f:-.1+tira,r:0,su:.55,km:[1,1],piano:[1,1],mani:[qui(.3,-.09,1.12),q.mano],piedi:[[A.x-.07,gy+.06,A.z+.14],[A.x+.12,gy+.06,A.z-.14]]};s.h.pose(A.x,A.z,q.a,0,0,dt)}
  })
 }
}
