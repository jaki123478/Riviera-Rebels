// Davanti alla spiaggia: windsurf che vanno e tornano al largo delle boe, e le boe che galleggiano con la loro luce. I movimenti sono di GLM (movimenti/), forme e montaggio di Claude.
import * as T from 'three'
import {boa} from './movimenti/boa.js'
import {SURF,surfista} from './vita.js'
import {BOE} from './altrove.js'
import {SEA,swellAt} from './water.js'
import {skyUniforms} from './light.js'
import {wake} from './rideshop.js'
import {fondi} from './pezzi/kit.js'
import {boa as disegnoBoa} from './pezzi/boa.js'
const {sin,cos,PI,abs,hypot,max,min}=Math
/** colori delle quattro tavole: pannelli della vela, giubbotto e bordo della tavola */
const TINTE=['#e2571f','#1379b8','#d9b21c','#c42a55']
const vuoto=()=>({p:[],c:[],w:[],i:[]}),C=new T.Color()
/** tubo morbido lungo i punti [x,y,z,raggio]; veste 1 = prende il colore della persona. `piatto` schiaccia in profondità */
function tubo(o,punti,lati,tinta,veste=0,piatto=1){
 const b=o.p.length/3,n=punti.length,t=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),q=k=>new T.Vector3(...punti[max(0,min(n-1,k))])
 punti.forEach(([x,y,z,r],k)=>{t.subVectors(q(k+1),q(k-1)).normalize();u.set(1,0,0).addScaledVector(t,-t.x).normalize();v.crossVectors(t,u)
  for(let j=0;j<lati;j++){const g=j/lati*PI*2,a=r*cos(g),d=r*sin(g)*piatto;o.p.push(x+u.x*a+v.x*d,y+u.y*a+v.y*d,z+u.z*a+v.z*d);C.set(typeof tinta==='function'?tinta(k,g):tinta);o.c.push(C.r,C.g,C.b);o.w.push(typeof veste==='function'?veste(k,g):veste)}})
 for(let k=0;k<n-1;k++)for(let j=0;j<lati;j++){const a=b+k*lati+j,d=b+k*lati+(j+1)%lati;o.i.push(a,d,a+lati,d,d+lati,a+lati)}
}
const forma=o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setAttribute('veste',new T.Float32BufferAttribute(o.w,1));g.setIndex(o.i);g.computeVertexNormals();return g}
/** tavola di 2,5 m con la prua in su, tappetini antiscivolo e pinna */
export function formaTavola(){
 const o=vuoto(),S=[[-1.27,.02,.005,.15],[-1.24,.09,.018,.143],[-1.1,.2,.035,.108],[-.8,.278,.05,.058],[-.35,.315,.058,.025],[.2,.31,.06,.015],[.7,.285,.056,.015],[1.05,.225,.046,.02],[1.2,.15,.034,.026],[1.23,.02,.008,.03]],L=20,b=0
 S.forEach(([z,w,h,y],k)=>{for(let j=0;j<L;j++){const g=j/L*PI*2,s=sin(g),c=cos(g),x=w*Math.sign(s)*abs(s)**.72;o.p.push(x,y+h*Math.sign(c)*abs(c)**.72,z);const sopra=c>.3,bordo=abs(c)<=.45,tappeto=sopra&&k>4&&k<8;C.set(tappeto?0x2b3036:0xf1efe8);o.c.push(C.r,C.g,C.b);o.w.push(bordo||(sopra&&k<4)?1:0)}})
 for(let k=0;k<S.length-1;k++)for(let j=0;j<L;j++){const a=b+k*L+j,d=b+k*L+(j+1)%L;o.i.push(a,d,a+L,d,d+L,a+L)}
 for(const s of [-1,1]){const e=o.p.length/3;for(const [y,z] of [[-.03,.9],[-.03,1.08],[-.36,1.2],[-.36,1.14]]){o.p.push(s*.006,y,z);C.set(0x16191d);o.c.push(C.r,C.g,C.b);o.w.push(0)}o.i.push(e,e+1,e+2,e,e+2,e+3)}
 return forma(o)
}
// la vela: altezza, quanto è lunga la corda, quanto l'albero piega indietro
const VELA=[[.28,1.42,0],[.75,1.78,.004],[1.35,1.98,.012],[1.95,1.84,.035],[2.55,1.56,.075],[3.15,1.2,.135],[3.7,.82,.21],[4.15,.46,.29],[4.42,.16,.345]]
const albero=y=>{let k=0;while(k<VELA.length-2&&VELA[k+1][0]<y)k++;const A=VELA[k],B=VELA[k+1],u=(y-A[0])/(B[0]-A[0]);return y<.28?0:A[2]+(B[2]-A[2])*u}
/** telo della vela: la pancia si gonfia nella scheda video, dal lato giusto */
export function formaVela(){
 const N=12,p=[],n=[],u=[],f=[],i=[]
 VELA.forEach(([y,c,s],k)=>{for(let j=0;j<=N;j++){const q=j/N;p.push(0,y+(k<8?.05*q*(1-k/9):0),s+.02+c*q);n.push(1,0,0);u.push(q,y/4.45);f.push(sin(PI*q**.75)*c*.115,.115*PI*.75*(q||.02)**-.25*cos(PI*q**.75))}})
 for(let k=0;k<VELA.length-1;k++)for(let j=0;j<N;j++){const a=k*(N+1)+j;i.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('pancia',new T.Float32BufferAttribute(f,2));g.setIndex(i);return g
}
/** albero e boma a forcella */
export function formaAlbero(){
 const o=vuoto();tubo(o,[-.02,.28,.9,1.6,2.3,3,3.6,4.1,4.44].map(y=>[0,y,albero(y),.026-.0035*y]),10,k=>k<1?0x7d8388:0x15181b)
 for(const s of [-1,1])tubo(o,[0,.08,.2,.4,.6,.8,.93,1].map(q=>[s*.235*sin(PI*q**.7),1.37,-.045+2.1*q,.015]),8,0x23272b)
 tubo(o,[[-.05,1.37,-.04,.03],[0,1.37,-.055,.034],[.05,1.37,-.04,.03]],10,0x3a3f45);return forma(o)
}
/** chi porta la tavola: piedi nell'origine, guarda verso -z, mani in avanti sul boma */
export const MANI=[.25,1.13,-.52]
export function formaVelista(){
 const o=vuoto(),N=0x15191e,P=0xb98563
 for(const s of [-1,1]){
  tubo(o,[[s*.21,.02,-.17,.02],[s*.21,.035,-.13,.042],[s*.205,.05,-.04,.046],[s*.2,.07,.04,.045],[s*.2,.055,.075,.02]],10,0x23282d,0,.8)
  tubo(o,[[s*.2,.05,.03,.04],[s*.198,.16,.02,.045],[s*.185,.32,.01,.062],[s*.175,.48,-.02,.062],[s*.15,.62,.02,.078],[s*.12,.8,.1,.092],[s*.09,.93,.14,.098]],12,N)
  tubo(o,[[s*.13,1.43,.11,.055],[s*.195,1.42,.09,.062],[s*.24,1.34,.01,.052],[s*.27,1.23,-.1,.044],[s*.268,1.17,-.25,.039],[s*.254,1.135,-.42,.031]],10,k=>k>4?P:N)
  tubo(o,[[s*.254,1.137,-.41,.03],[s*.25,1.14,-.47,.04],[s*.248,1.155,-.525,.038],[s*.246,1.135,-.56,.026],[s*.246,1.11,-.555,.01]],8,P)
 }
 // busto con il giubbotto salvagente, collo e testa
 tubo(o,[[0,.86,.14,.1],[0,.93,.15,.15],[0,1.02,.145,.148],[0,1.08,.14,.158],[0,1.22,.125,.178],[0,1.36,.11,.182],[0,1.44,.1,.15],[0,1.48,.09,.085]],16,k=>k>2&&k<6?0xf4f2ec:N,k=>k>2&&k<6?1:0,.68)
 tubo(o,[[0,1.45,.085,.062],[0,1.54,.065,.054]],10,P)
 tubo(o,[[0,1.5,.05,.03],[0,1.525,.045,.062],[0,1.57,.042,.082],[0,1.63,.045,.093],[0,1.69,.055,.092],[0,1.74,.065,.074],[0,1.768,.07,.03]],14,(k,g)=>k>3||(k>1&&sin(g)*1<-.15)?0x2a1b12:P,0,1.16)
 return forma(o)
}
function teloVela(){
 const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d')
 TINTE.forEach((t,k)=>{const x=k*256,Y=h=>1024*(1-h/4.45)
  g.save();g.beginPath();g.rect(x,0,256,1024);g.clip();g.fillStyle='#f3f3ee';g.fillRect(x,0,256,1024)
  g.fillStyle=t;g.beginPath();g.moveTo(x,Y(4.45));g.lineTo(x+256,Y(4.45));g.lineTo(x+256,Y(2.75));g.lineTo(x,Y(2.15));g.fill();g.beginPath();g.moveTo(x,Y(.95));g.lineTo(x+256,Y(.55));g.lineTo(x+256,Y(.2));g.lineTo(x,Y(.2));g.fill()
  g.fillStyle='#b9cdd4';g.beginPath();g.moveTo(x+22,Y(2.02));g.lineTo(x+246,Y(2.1));g.lineTo(x+246,Y(.75));g.lineTo(x+22,Y(1.08));g.fill()
  g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.5;for(let j=-20;j<40;j++){g.beginPath();g.moveTo(x+j*18,Y(2.1));g.lineTo(x+j*18+130,Y(.75));g.moveTo(x+j*18+130,Y(2.1));g.lineTo(x+j*18,Y(.75));g.stroke()}
  g.fillStyle='#f3f3ee';g.fillRect(x+10,Y(2.16),240,16)
  g.strokeStyle='#22272c';g.lineWidth=5;for(const h of [.62,1.15,1.8,2.45,3.1,3.7]){g.beginPath();g.moveTo(x,Y(h));g.lineTo(x+256,Y(h)+(h<2?18:6));g.stroke()}
  g.fillStyle='#1b1f24';g.fillRect(x,0,20,1024);g.fillStyle='#fff';g.font='900 54px Arial';g.textAlign='center';g.fillText('ITA',x+140,Y(2.82));g.fillText(String([24,71,108,9][k]),x+140,Y(2.55));g.restore()})
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
/** monta windsurf e boe; restituisce l'aggiornamento (tempo, passo, telecamera, notte, luci) dove luci.metti disegna un punto luminoso */
export function spiaggiamare(group){
 const n=SURF.quanti,pelle=r=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:r,metalness:0,side:T.DoubleSide});m.userData.asciutto=true;m.onBeforeCompile=q=>{q.vertexShader='attribute float veste;attribute vec3 abito;\n'+q.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.xyz=mix(vColor.xyz,abito,veste);')};return m}
 const abiti=()=>{const a=new Float32Array(n*3);TINTE.forEach((t,k)=>C.set(t).toArray(a,k*3));return new T.InstancedBufferAttribute(a,3)}
 const fila=(g,m)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.visible=false;group.add(o);return o}
 const lucida=pelle(.35),stoffa=pelle(.75),gT=formaTavola(),gA=formaAlbero(),gP=formaVelista(),gV=formaVela();for(const g of [gT,gA,gP])g.setAttribute('abito',abiti())
 const vento=new T.InstancedBufferAttribute(new Float32Array(n*2),2).setUsage(T.DynamicDrawUsage);for(let k=0;k<n;k++)vento.setXY(k,1,k);gV.setAttribute('vento',vento)
 const mV=new T.MeshStandardMaterial({map:teloVela(),roughness:.55,side:T.DoubleSide});mV.userData.asciutto=true
 mV.onBeforeCompile=q=>{q.vertexShader='attribute vec2 pancia;attribute vec2 vento;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.x=(vMapUv.x*.98+.01+vento.y)*.25;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=normalize(vec3(1.,0.,-pancia.y*vento.x));').replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=pancia.x*vento.x;')}
 const tavole=fila(gT,lucida),alberi=fila(gA,lucida),gente=fila(gP,stoffa),vele=fila(gV,mV),TUTTI=[tavole,alberi,gente,vele]
 const scie=[wake(group),wake(group)],c1=Array.from({length:n},()=>({vivo:true}))
 // boe: gli stessi disegni di prima, adesso seguono l'onda
 const pezzi=fondi(disegnoBoa).map(([g,m])=>{const o=new T.InstancedMesh(g,m,BOE.length);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.visible=false;group.add(o);return o})
 const B=new T.Matrix4(),R=new T.Matrix4(),M=new T.Matrix4(),E=new T.Euler(),Q=new T.Quaternion(),P=new T.Vector3(),V=new T.Vector3(),UNO=new T.Vector3(1,1,1),ZERO=new T.Matrix4().makeScale(0,0,0),avanti=new T.Vector3(),giro=(x,y,z,o='YXZ')=>Q.setFromEuler(E.set(x,y,z,o))
 const barra=new T.Vector3(0,1.37,.62)
 return (time,dt,cam,notte,luci)=>{
  const c=cam?.position,cx=c?.x??0,cz=c?.z??0,t=skyUniforms.time.value
  if(cam)cam.getWorldDirection(avanti)
  const vicino=hypot(SURF.x-cx,max(0,abs(SURF.z-cz)-87))<SURF.vista;let visti=0;const ordine=[]
  if(vicino){
   for(let k=0;k<n;k++){
    const q=surfista(k,time),x=SURF.x+q.x,z=SURF.z+q.z,d=hypot(x-cx,z-cz),s=c1[k]
    // al tramonto rientrano, ma solo quando non li stai guardando
    if(s.vivo!==notte<.5&&(d>300||(x-cx)*avanti.x+(z-cz)*avanti.z<-4||!dt))s.vivo=notte<.5
    if(!s.vivo){for(const o of TUTTI)o.setMatrixAt(k,ZERO);continue}
    visti++;ordine.push([d,k,x,z,q])
    const sa=sin(q.a),ca=cos(q.a),h=(f,r)=>swellAt(x+sa*f+ca*r,z-ca*f+sa*r,t),prua=h(1,0),poppa=h(-1,0),y=SEA+(prua+poppa)/2+q.y*.5+.06
    // lato del vento: 1 e -1 sui due bordi, passa per 0 nella virata mentre la vela gira davanti alla prua
    const l=max(-1,min(1,q.vela/.5)),forza=abs(l)
    B.compose(P.set(x,y,z),giro(Math.atan2(prua-poppa,2)+.05*forza,-q.a,q.piega-.12+.1*l),UNO);tavole.setMatrixAt(k,B)
    R.compose(P.set(0,.07,-.28),giro(0,0,.16*l),UNO);M.makeRotationFromQuaternion(giro(q.albero*.6*forza,0,0));R.multiply(M);M.makeRotationY(PI-(PI-.5)*l);R.multiply(M)
    V.copy(barra).applyMatrix4(R)
    M.multiplyMatrices(B,R);alberi.setMatrixAt(k,M);vele.setMatrixAt(k,M);vento.setX(k,l)
    // il velista si sporge dalla parte del vento e tiene il boma; nella virata passa dietro l'albero
    const g=l*(PI/2-.5),su=.06+.24*forza;Q.setFromEuler(E.set(su,-g,0,'YXZ'));P.set(0,MANI[1],MANI[2]).applyQuaternion(Q)
    const dietro=.25+.75*forza,fx=(V.x-P.x)*dietro,fz=V.z*forza+(.05)*(1-forza)-P.z;P.set(max(-.2,min(.2,fx)),.075,max(.3,min(1,fz)))
    R.compose(P,Q,UNO);M.multiplyMatrices(B,R);gente.setMatrixAt(k,M)
   }
   for(const o of TUTTI)o.instanceMatrix.needsUpdate=true;vento.needsUpdate=true
  }
  for(const o of TUTTI)o.visible=vicino&&visti>0
  ordine.sort((a,b)=>a[0]-b[0]);scie.forEach((w,j)=>{const o=ordine[j],id=o&&o[0]<230?o[1]:null;if(w.di!==id){w.di=id;w(false,0,0,0,0,1,1,t,99)}if(id==null)w(false,0,0,0,0,1,1,t,dt);else w(true,o[2],o[3],o[4].a,6.5*o[4].schiuma+2,.24,1.1,t,dt)})
  const boe=BOE.some(q=>hypot(q.x-cx,q.z-cz)<240);for(const o of pezzi)o.visible=boe
  if(boe||BOE.some(q=>hypot(q.x-cx,q.z-cz)<700))BOE.forEach((q,i)=>{const m=boa(t,i),y=SEA+swellAt(q.x,q.z,t)-.02+m.su*.35
   M.compose(P.set(q.x,y,q.z),giro(m.beccheggio,q.z,m.rollio),UNO);if(boe)for(const o of pezzi)o.setMatrixAt(i,M)
   if(m.luce)V.set(0,1.18,0).applyMatrix4(M),luci.metti(V.x,V.y,V.z,2.6,.35+.2*notte,.22,1,.45+.9*notte)})
  if(boe)for(const o of pezzi)o.instanceMatrix.needsUpdate=true
 }
}
