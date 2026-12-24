// Forme della funivia (modelli di Astra, adattati): due stazioni, piloni, funi e due cabine che si muovono con la funzione di Qwen. Porte e cancelletti scorrono, le pulegge girano, la sera si accende tutto.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {cabina as formaCabina,anta,pilone,stazioneFunivia} from './dola_funivia.js'
import {STAZIONI,PILONI,CORSA,LUNGA,TRATTA,funivia,muovi,cabina,fune,punto} from './funivia.js'
import {hill,roadAt} from './hills.js'
import {photo} from './landkit.js'
import {cityGlow} from './light.js'
import {giocata} from './casino.js'
const std=(color,roughness,metalness,extra)=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
const vetro=(color,opacity)=>std(color,.06,.1,{transparent:true,opacity,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.4})

/** insegna sopra l'ingresso, disegnata su tela */
function insegna(nome){
 const c=document.createElement('canvas');c.width=1024;c.height=176;const g=c.getContext('2d')
 g.fillStyle='#8f1a20';g.fillRect(0,0,1024,176);g.fillStyle='#fff';g.fillRect(0,164,1024,12)
 // cabina stilizzata appesa alla fune
 g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.moveTo(22,58);g.lineTo(176,26);g.stroke();g.beginPath();g.moveTo(100,42);g.lineTo(100,72);g.stroke();g.beginPath();g.roundRect(56,72,88,70,14);g.fill();g.fillStyle='#8f1a20';for(const x of [66,104])g.fillRect(x,84,30,28)
 g.fillStyle='#fff';g.textBaseline='middle';g.font='700 76px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.fillText('FUNIVIA DEL BELVEDERE',204,62,790);g.font='500 46px "Barlow Condensed","Arial Narrow",Arial,sans-serif';g.fillText('Stazione '+nome,206,126,780)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
/** tubo sottile lungo una serie di punti */
function tubo(P,r,chiuso){
 const n=6,p=[],q=[],ix=[],L=P.length,A=new T.Vector3(),B=new T.Vector3(),su=new T.Vector3(0,1,0),l=new T.Vector3(),k=new T.Vector3()
 P.forEach((v,i)=>{A.copy(P[chiuso?(i+1)%L:Math.min(L-1,i+1)]).sub(P[chiuso?(i-1+L)%L:Math.max(0,i-1)]).normalize();l.crossVectors(su,A).normalize();k.crossVectors(A,l)
  for(let j=0;j<n;j++){const f=j/n*Math.PI*2;B.copy(l).multiplyScalar(Math.cos(f)).addScaledVector(k,Math.sin(f));q.push(B.x,B.y,B.z);p.push(v.x+B.x*r,v.y+B.y*r,v.z+B.z*r)}})
 for(let i=0;i<(chiuso?L:L-1);i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)%L*n+j,d=(i+1)%L*n+(j+1)%n;ix.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setIndex(ix);return g
}
/** piazzale in pietra dalla strada alla scala, posato sul terreno */
function piazzale(){
 const p=[],u=[],ix=[],S=1.5;let n=0
 for(let a=10.4;a<23.8;a+=S)for(let b=-20.5;b<8;b+=S){
  const Q=[[a,b],[a+S,b],[a+S,b+S],[a,b+S]].map(([i,j])=>punto(i,j));if(Q.some(q=>(roadAt(q.x,q.z)?.d??99)<6.1))continue
  for(const q of Q){p.push(q.x,hill(q.x,q.z)+.05,q.z);u.push(q.x/1.5,q.z/1.5)}ix.push(n,n+1,n+2,n,n+2,n+3);n+=4}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 if(g.attributes.normal.getY(0)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals()}
 return new T.Mesh(g,std(0xa7a096,.88,0,{map:photo('pietra_d'),normalMap:photo('pietra_n',false)}))
}

/** monta la funivia nel gruppo; restituisce l'aggiornamento per fotogramma (telecamera, tempo, partita, secondi) */
export function salaFunivia(padre){
 const tutto=new T.Group();padre.add(tutto)
 const luci=std(0xfff3dc,.4,0,{emissive:0xffe2b0,emissiveIntensity:.05}),acciaio=std(0x9ba3a8,.38,.8),nero=std(0x1c1f22,.6,.2),cemento=std(0xa39d92,.92,0),bianco=std(0xe9e7e1,.5,.1)
 const chiuso=m=>{m.userData.asciutto=true;return m},dentroA=chiuso(acciaio.clone()),dentroN=chiuso(nero.clone())
 const posa=(g,m,dove,ombra=true)=>{const o=new T.Mesh(g,m);o.castShadow=ombra;o.receiveShadow=true;dove.add(o);return o}
 // ---- stazioni ----
 const F=stazioneFunivia(),pelle={bianco,vetro:chiuso(vetro(0x9fc4cc,.2)),acciaio:dentroA,cemento,pavimento:chiuso(std(0x8d9091,.72,.05)),legno:chiuso(std(0x8d6238,.6,0)),luci:chiuso(luci)},zoccolo=new T.BoxGeometry(11.9,2.2,19.7).translate(0,-1.1,-.85),pannello=new T.BoxGeometry(6.4,1.1,.12)
 const stanze=STAZIONI.map(q=>{
  const g=new T.Group();g.position.set(q.x,q.y,q.z);g.rotation.y=q.a;tutto.add(g)
  const vicino=new T.Group();g.add(vicino)
  for(const k in pelle){const m=posa(F[k],pelle[k],k==='bianco'||k==='cemento'?g:vicino,k==='bianco'||k==='cemento');if(k==='vetro')m.renderOrder=2}
  posa(zoccolo,cemento,g,false)
  const t=insegna(q.nome),faccia=std(0xffffff,.55,0,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.05}),s=posa(pannello,[nero,nero,nero,nero,faccia,nero],g);s.position.set(0,7.12,10.5)
  for(const x of [-2.4,2.4]){const p=posa(new T.CylinderGeometry(.045,.045,.9,8),acciaio,vicino,false);p.position.set(x,6.75,10.4)}
  const ruota=new T.Group();ruota.position.set(...F.asse);vicino.add(ruota);posa(F.puleggia.acciaio,dentroA,ruota,false);posa(F.puleggia.nero,dentroN,ruota,false)
  // cancelletti: due ante per lato, davanti alle porte della cabina
  const ferro=mergeGeometries([[0,.5,.04],[0,1.0,.05],[0,.12,.04]].map(([x,y,h])=>new T.BoxGeometry(.035,h,.8).translate(x,y,.41)).concat([.03,.22,.41,.6,.79].map(z=>new T.BoxGeometry(.03,.92,.03).translate(0,.56,z))))
  const cancelli=[-1,1].flatMap(e=>[-1,1].map(l=>{const m=posa(ferro,dentroA,vicino,false);m.position.set(e*1.68,CORSA.piano,CORSA.ferma);m.scale.z=l;m.userData={e,l};return m}))
  return {g,vicino,ruota,cancelli,faccia,q}
 })
 tutto.add(piazzale()).children.at(-1).receiveShadow=true
 // ---- piloni, uniti per materiale ----
 const forme={},serie={},M=new T.Matrix4(),R=new T.Matrix4().makeRotationY(STAZIONI[0].a)
 for(const p of PILONI){const f=forme[p.h]??=pilone(p.h);M.makeTranslation(p.x,p.y,p.z).multiply(R);for(const k in f)(serie[k]??=[]).push(f[k].clone().applyMatrix4(M))}
 const mp={acciaio,grigio:std(0x7f8a8c,.5,.45),cemento,rulli:nero},piloni={};for(const k in serie)piloni[k]=posa(mergeGeometries(serie[k]),mp[k],tutto,k==='grigio')
 // luci rosse in cima ai piloni
 const rosso=std(0xff3020,.4,0,{emissive:0xff2010,emissiveIntensity:.1}),fanali=new T.InstancedMesh(new T.SphereGeometry(.13,12,8),rosso,PILONI.length);PILONI.forEach((p,i)=>fanali.setMatrixAt(i,M.makeTranslation(p.x,p.y+p.h+.05,p.z)));fanali.computeBoundingSphere();tutto.add(fanali)
 // ---- fune: un anello solo che passa sulle due pulegge ----
 const P=[],r=CORSA.corsia,asse=F.asse[2],V=(u,v)=>{const p=punto(u,v);return new T.Vector3(p.x,fune(u),p.z)}
 for(let u=asse;u<LUNGA-asse;u+=u<12||u>LUNGA-14?1:3)P.push(V(u,r));for(let i=0;i<=12;i++){const f=i/12*Math.PI;P.push(V(LUNGA-asse+Math.sin(f)*r,Math.cos(f)*r))}
 for(let u=LUNGA-asse-1;u>asse;u-=u<12||u>LUNGA-14?1:3)P.push(V(u,-r));for(let i=0;i<=12;i++){const f=i/12*Math.PI;P.push(V(asse-Math.sin(f)*r,-Math.cos(f)*r))}
 const cavo=posa(tubo(P,.03,true),std(0x3a3f42,.45,.7),tutto,false),filo=new T.LineLoop(new T.BufferGeometry().setFromPoints(P),new T.LineBasicMaterial({color:0x2c3032,transparent:true,opacity:.75}));tutto.add(filo);cavo.frustumCulled=filo.frustumCulled=false
 // ---- cabine ----
 const C=formaCabina(),A=anta(),pc={scocca:std(0xa8161d,.32,.25,{envMapIntensity:1.2,side:T.DoubleSide}),vetro:chiuso(vetro(0x8fb4bd,.16)),nero:dentroN,acciaio:dentroA,sedili:chiuso(std(0x2b4a5e,.7,0)),luci:std(0xfff3dc,.4,0,{emissive:0xfff0d2,emissiveIntensity:.05})}
 // la sera la luce delle lampade scalda interni e scocca: tinta propria, senza lampade vere
 const caldi=[[bianco,.16],[pelle.pavimento,.2],[pelle.legno,.4],[pc.scocca,.13],[pc.sedili,.38]].map(([m,k])=>{m.emissive.copy(m.color).multiply(new T.Color(0xffd3a0));m.emissiveIntensity=0;return [m,k]})
 const cabine=[0,1].map(()=>{
  const g=new T.Group(),corpo=new T.Group(),dentro=new T.Group();g.add(corpo);corpo.position.y=0;tutto.add(g)
  const scafo=new T.Group();scafo.position.y=-CORSA.morsa;corpo.add(scafo);scafo.add(dentro)
  for(const k in pc){const m=posa(C[k],pc[k],k==='sedili'||k==='acciaio'?dentro:scafo,k==='scocca');if(k==='vetro')m.renderOrder=4}
  const ante=[1,-1].map(l=>{const a=new T.Group();a.scale.z=l;scafo.add(a);for(const k in A){const m=posa(A[k],pc[k],a,false);if(k==='vetro')m.renderOrder=5}return a})
  return {g,corpo,scafo,dentro,ante,molla:0,vm:0}
 })
 let era=0,mia=false
 return (cam,time,sim,dt=.016)=>{
  const chi=sim?.parked||funivia.k>=0?sim:null;funivia.condivisa=!!sim?.share;muovi(Math.min(.1,dt),chi,sim?.share?Date.now()/1000:null)
  const cx=cam.position.x,cz=cam.position.z,cy=cam.position.y,notte=Math.max(0,cityGlow.value-.4)
  tutto.visible=funivia.k>=0||cx<-560;if(!tutto.visible)return
  for(const [m,k] of caldi)m.emissiveIntensity=notte*k;luci.emissiveIntensity=.06+notte*2.2;pc.luci.emissiveIntensity=.05+notte*2;rosso.emissiveIntensity=.15+notte*(2+1.6*Math.sin(time*2.2))
  for(const q of stanze){const d=Math.hypot(cx-q.q.x,cz-q.q.z);q.vicino.visible=d<240;q.faccia.emissiveIntensity=.04+notte*.55
   if(d<240){q.ruota.rotation.y=funivia.s/3*(q.q===STAZIONI[0]?1:-1);const ferma=funivia.v===0?funivia.porte:0;for(const c of q.cancelli)c.position.z=CORSA.ferma+c.userData.l*ferma*.78,c.position.x=c.userData.e*(1.68-.045*ferma)}}
  let vp=1e9;for(const p of PILONI)vp=Math.min(vp,Math.hypot(cx-p.x,cz-p.z));piloni.acciaio.visible=piloni.rulli.visible=vp<300;cavo.visible=vp<200
  // dondolio leggero: segue partenze e frenate e quando si passa sui rulli
  const acc=dt>0?(funivia.v-era)*CORSA.passo*CORSA.passo/dt:0;era=funivia.v
  cabine.forEach((q,i)=>{
   const c=cabina(i),verso=(i?-1:1)*funivia.verso*(i?-1:1);let urto=0;for(const p of PILONI)if(Math.abs(c.u-p.u)<1.6)urto=.03
   q.vm+=((-Math.max(-2,Math.min(2,acc))*.012*verso-q.molla)*5.2-q.vm*.9)*Math.min(.05,dt)+urto*dt*verso*(funivia.v>1?1:0);q.molla+=q.vm*Math.min(.05,dt)
   q.g.position.set(c.x,c.y+CORSA.morsa,c.z);q.g.rotation.y=c.a;q.corpo.rotation.x=q.molla;q.corpo.rotation.z=Math.sin(time*.7+i*2)*.0035*Math.min(1,funivia.v/3)
   const d=Math.hypot(cx-c.x,cz-c.z,cy-c.y);q.dentro.visible=d<170
   const k=funivia.porte;for(const [j,a] of q.ante.entries()){a.position.z=(j?-1:1)*k*.545;a.position.x=-Math.min(1,k*7)*.03}
   // chi viaggia: occhi dentro la cabina, visuale libera; la telecamera si corregge qui, così non trema
   if(funivia.k===i){const o=new T.Vector3(0,1.8-CORSA.morsa,0).applyAxisAngle(X,q.molla),y=c.y+CORSA.morsa+o.y,s=Math.sin(c.a),e=Math.cos(c.a);giocata.occhio=[c.x+o.z*s,y,c.z+o.z*e];giocata.vista??={cam:giocata.occhio,aim:[0,0,0],io:0};giocata.vista.cam=giocata.occhio;if(mia){cam.position.set(...giocata.occhio);cam.updateMatrixWorld()}mia=true}
  })
  if(mia&&funivia.k<0){mia=false;giocata.occhio=giocata.vista=null}
 }
}
const X=new T.Vector3(1,0,0)
