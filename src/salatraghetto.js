// Forme del traghetto: i due moli (piazzale, biglietteria, pensilina, sbarre, cime) e la nave di Astra con rampa, passeggeri, gabbiani e scia. Orario e viaggio in traghetto.js, misure in porti.js.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {traghetto as formaNave} from './dola_traghetto.js'
import {PORTI,TESTA,LARGA,ROTTA,NAVE,BANCO,LUMI,LUNGO} from './porti.js'
import {nave,muovi,arrivo,GARAGE,PONTE,mondo} from './traghetto.js'
import {ormeggio} from './movimenti/ormeggio.js'
import {passeggeroponte} from './movimenti/passeggeroponte.js'
import {gabbianoferry} from './movimenti/gabbianoferry.js'
import {mozzo} from './movimenti/mozzo.js'
import {formaGabbiano} from './marevivo.js'
import {seduto} from './guidatori.js'
import {shopCar} from './shopcar.js'
import {human} from './human.js'
import {giocata} from './casino.js'
import {cityGlow} from './light.js'
const PI=Math.PI,MARE=-1.55,Q=.24
const S=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
export const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.g=c.getContext('2d');return t}
/** raccoglie pezzi colorati in un solo oggetto per materiale */
export function pezzi(){
 const L={},c=new T.Color(),m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),su=new T.Vector3(0,1,0),V=(...a)=>new T.Vector3(...a)
 const o={
  geo(g,colore,k='op'){g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,C=new Float32Array(n*3);c.set(colore);for(let i=0;i<n;i++)c.toArray(C,i*3);const h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);h.setAttribute('color',new T.BufferAttribute(C,3));(L[k]??=[]).push(h);return o},
  box(x,y,z,w,h,l,colore,k,rx=0,ry=0,rz=0){return o.geo(new T.BoxGeometry(w,h,l).applyMatrix4(m.compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V(1,1,1))),colore,k)},
  asta(a,b,r,colore,k,n=8,r2=r){const A=V(...a),B=V(...b),d=B.clone().sub(A);return o.geo(new T.CylinderGeometry(r2,r,d.length(),n).applyMatrix4(m.compose(A.clone().add(B).multiplyScalar(.5),q.setFromUnitVectors(su,d.normalize()),V(1,1,1))),colore,k)},
  forma(g,x,y,z,colore,k,rx=0,ry=0,rz=0){return o.geo(g.applyMatrix4(m.compose(V(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),V(1,1,1))),colore,k)},
  chiudi(M,g){for(const k in L){const u=new T.Mesh(mergeGeometries(L[k]),M[k]);u.receiveShadow=true;u.castShadow=k==='op';if(k==='ve')u.renderOrder=3;g.add(u)}return g}}
 return o
}
export function traghettoVivo(gruppo){
 const luce=S(0xffffff,.5,0,{vertexColors:true,emissive:0xffe2ad,emissiveIntensity:.1}),M={op:S(0xffffff,.72,.04,{vertexColors:true}),lu:luce,ve:S(0xbfe0ea,.06,.1,{vertexColors:true,transparent:true,opacity:.28,depthWrite:false})}
 const moli=PORTI.map((p,n)=>{
  const g=new T.Group(),b=pezzi(),z=d=>p.bordo-p.v*d,cx=(TESTA.x0+TESTA.x1)/2,cz=(p.z0+p.z1)/2,w=TESTA.x1-TESTA.x0,l=p.z1-p.z0,CEM=0xb9b4a9,GIALLO=0xf0b81e,BLU=0x1f4e86
  // soletta della passerella e del piazzale, bordo chiaro, travi e pali fin sotto l'acqua
  b.box((15.3+TESTA.x0)/2,Q-.17,p.asse,TESTA.x0-15.3,.34,LARGA*2,0x6b6a67).box(cx,Q-.2,cz,w,.4,l,0x72706c)
  for(let x=18;x<TESTA.x0;x+=4.3)b.box(x,Q+.002,p.asse,.05,.008,LARGA*2-.6,0x4c4b49);for(let x=TESTA.x0+4.3;x<TESTA.x1;x+=4.3)b.box(x,Q+.002,cz,.05,.008,l-.4,0x4c4b49);for(let d=4;d<l;d+=4)b.box(cx,Q+.002,z(d),w-.4,.008,.05,0x4c4b49)
  for(const s of [-1,1])b.box((15.3+TESTA.x0)/2,Q+.06,p.asse+s*(LARGA-.14),TESTA.x0-15.3,.16,.28,CEM)
  b.box(cx,Q-.62,cz,w-1.4,.5,l-1.4,0x7c7871);for(let x=20;x<TESTA.x0;x+=8)for(const s of [-1,1])b.asta([x,-6,p.asse+s*3.4],[x,Q-.3,p.asse+s*3.4],.42,0x7f7b73,'op',12);for(let x=TESTA.x0+2.4;x<TESTA.x1;x+=7)for(const d of [2.2,11.5,l-2.2])b.asta([x,-7,z(d)],[x,Q-.4,z(d)],.5,0x7f7b73,'op',12)
  b.box(cx,Q+.005,z(.45),w,.03,.9,0xe9e6dc);for(let x=TESTA.x0+.5;x<TESTA.x1;x+=1.2)b.box(x,Q+.022,z(.45),.6,.012,.9,0x1c1d20,'op',0,.0)
  // parabordi di gomma dove accosta la nave
  for(const x of [63.4,66.6,81.4,84.6]){b.forma(new T.TorusGeometry(.62,.22,8,16),x,-.42,z(-.16),0x17181a);b.asta([x-.3,.2,z(-.02)],[x-.3,-.2,z(-.1)],.03,0x6c7278)}b.box(cx,-.35,z(-.02),w,.7,.12,0x4d4a45)
  // corsie: frecce, linee e zona d'attesa
  for(const x of [69.6,74,78.4])for(let d=2.4;d<13;d+=2.1)b.box(x-(x===74?0:0),Q+.004,z(d),.13,.012,1.1,0xf4f3ec);b.box(74,Q+.004,z(1.35),10.6,.012,.34,0xf4f3ec);for(let x=20;x<60;x+=4.4)b.box(x,Q+.004,p.asse,2,.012,.13,0xf4f3ec);for(const s of [-1,1])b.box(38,Q+.004,p.asse+s*3.9,45,.012,.12,GIALLO)
  // parapetti
  const bordo=(A,B)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.4)return;const k=Math.max(1,Math.round(L/2)),at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];for(let i=0;i<=k;i++){const [x,q]=at(i/k);b.asta([x,Q,q],[x,Q+1.1,q],.045,0xf2f3f0,'op',8)}for(const y of [.42,.76,1.1])b.asta([A[0],Q+y,A[1]],[B[0],Q+y,B[1]],y>1?.042:.026,y>1?BLU:0xf2f3f0,'op',7)}
  for(const s of [-1,1])bordo([15.6,p.asse+s*LARGA],[TESTA.x0,p.asse+s*LARGA]);bordo([TESTA.x0,p.z0],[TESTA.x0,p.asse-LARGA]);bordo([TESTA.x0,p.asse+LARGA],[TESTA.x0,p.z1]);bordo([TESTA.x1,p.z0],[TESTA.x1,p.z1]);bordo([TESTA.x0,z(l)],[TESTA.x1,z(l)]);bordo([TESTA.x0,z(0)],[68.4,z(0)]);bordo([79.6,z(0)],[TESTA.x1,z(0)])
  // bitte
  const bitte=[65.2,82.8];for(const x of bitte){b.asta([x,Q,z(.9)],[x,Q+.42,z(.9)],.19,0x202225,'op',14);b.asta([x,Q+.42,z(.9)],[x,Q+.54,z(.9)],.29,0x202225,'op',14)}
  // biglietteria: zoccolo blu, vetri, tetto piano con fascia
  {const x=BANCO.x,q=z(BANCO.d),W=5,D=3;b.box(x,Q+.52,q,W,1.04,D,0xeef0ee).box(x,Q+.12,q,W+.12,.24,D+.12,BLU).box(x,Q+1.08,q,W+.16,.08,D+.16,0xd5d8d8);for(const i of [-1,0,1])for(const j of [-1,1])b.box(x+i*(W/2-.06),Q+1.8,q+j*(D/2-.06),.12,1.4,.12,0xeef0ee);b.box(x,Q+1.8,q,W-.16,1.4,D-.16,0xffffff,'ve');b.box(x,Q+2.72,q,W+1.3,.34,D+1.5,BLU).box(x,Q+2.92,q,W+1.1,.08,D+1.3,0x59636b).box(x,Q+2.5,q,W-.3,.05,D-.3,0xfff4dc,'lu');b.box(x-1,Q+1.2,q+p.v*.5,1.7,.09,.6,0x9b6b3f).box(x-1,Q+1.5,q+p.v*.55,.5,.34,.05,0x191b1e).box(x+1.3,Q+1.42,q,.9,.6,.4,0xc33a2c)}
  // pensilina con panchine e salvagente
  {const x=84.9,q=z(8.6);for(const s of [-1,1])b.asta([x+.8,Q,q+s*2.6],[x+.8,Q+2.7,q+s*2.6],.07,BLU,'op',10);b.box(x-.1,Q+2.78,q,2.5,.1,6.2,0xeef0ee,'op',0,0,.06).box(x+.86,Q+1.35,q,.05,1.9,5,0xffffff,'ve');for(const s of [-1,1]){for(const k of [0,.15,.3])b.box(x+.2+k,Q+.47,q+s*1.2,.12,.05,1.9,0x9b6b3f);for(const k of [0,.17])b.box(x+.62,Q+.66+k,q+s*1.2,.05,.13,1.9,0x9b6b3f);for(const e of [-.8,.8])b.box(x+.38,Q+.23,q+s*1.2+e,.5,.46,.07,0x3a4046)}b.forma(new T.TorusGeometry(.33,.075,10,24),86.86,Q+.8,z(14),0xe0521c,'op',0,PI/2);b.box(x-.1,Q+2.7,q,.16,.05,4.4,0xfff4dc,'lu')}
  // lampioni del piazzale e della passerella
  for(const [x,q] of [...LUMI.map(([x,d])=>[x,z(d)]),...LUNGO.map(x=>[x,p.asse-LARGA+.35])]){b.asta([x,Q,q],[x,Q+4.6,q],.085,0x2b3238,'op',10,.055);b.asta([x,Q+4.55,q],[x+(x>74?-.9:.9),Q+4.75,q],.04,0x2b3238);b.box(x+(x>74?-1.1:1.1),Q+4.72,q,.6,.09,.24,0x2b3238).box(x+(x>74?-1.1:1.1),Q+4.665,q,.5,.03,.18,0xfff1cf,'lu')}
  b.chiudi(M,g)
  // insegna sul varco e tabellone con i minuti
  const ins=new T.Mesh(new T.PlaneGeometry(7.4,1.15),new T.MeshStandardMaterial({map:tela(1024,160,(c,W,H)=>{c.fillStyle='#1f4e86';c.fillRect(0,0,W,H);c.fillStyle='#fff';c.font='800 84px Barlow,Arial';c.textBaseline='middle';c.fillText('TRAGHETTO',34,H/2);c.font='600 60px Barlow,Arial';c.textAlign='right';c.fillStyle='#ffd24a';c.fillText(p.nome,W-34,H/2+2)}),roughness:.6,emissive:0xffffff,emissiveIntensity:0}));ins.material.emissiveMap=ins.material.map
  ins.position.set(16.2,Q+4.5,p.asse);ins.rotation.y=-PI/2;g.add(ins);const r=pezzi();for(const s of [-1,1])r.asta([16.3,Q,p.asse+s*4.4],[16.3,Q+5.2,p.asse+s*4.4],.11,BLU,'op',12);r.box(16.34,Q+4.5,p.asse,.16,1.35,8.9,0xeef0ee);r.asta([79.9,Q,z(1.6)],[79.9,Q+2.1,z(1.6)],.07,0x2b3238).box(79.9,Q+2.5,z(1.6),2.3,.95,.16,0x15181b);r.chiudi(M,g)
  const led=tela(512,200,()=>{}),sch=new T.Mesh(new T.PlaneGeometry(2.14,.82),new T.MeshBasicMaterial({map:led,toneMapped:false}));sch.position.set(79.9,Q+2.5,z(1.69));sch.rotation.y=p.v>0?PI:0;g.add(sch)
  // sbarre bianche e rosse davanti alla nave
  const sbarre=[-1,1].map(s=>{const q=pezzi();for(let i=0;i<6;i++)q.box(-s*(.45+i*.88),0,0,.88,.13,.05,i%2?0xf2f3f0:0xc62f28);q.box(0,-.45,0,.34,1.1,.34,GIALLO);const u=q.chiudi(M,new T.Group());u.position.set(ROTTA.x+s*5.45,Q+1,z(1));g.add(u);return [u,s]})
  // passerella mobile a terra: solo dove la nave attracca di poppa (a sud c'è la sua rampa)
  let ponte=null;if(!n){const q=pezzi();q.box(0,.05,1.5,8.1,.12,3,0x7d848a);for(let i=-3;i<=3;i++)q.box(i*1.1,.118,1.5,.07,.02,2.9,0xd9b03a);for(const s of [-1,1])q.box(s*4,.2,1.5,.14,.32,3,0xf0b81e);ponte=q.chiudi(M,new T.Group());ponte.position.set(ROTTA.x,Q-.02,z(.05));g.add(ponte)}
  // cime d'ormeggio, un marinaio al molo
  const cime=bitte.map(x=>{const a=new Float32Array(11*3),q=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xe6dcc0}));q.geometry.setAttribute('position',new T.BufferAttribute(a,3));q.frustumCulled=false;g.add(q);return {q,a,x}})
  g.userData.noAO=false;gruppo.add(g);return {p,n,g,z,ins,led,era:'',sbarre,ponte,cime,k:0,mar:null}
 })
 // ------------------------------------------------ nave
 const F=formaNave(),N=new T.Group(),ma={scafo:S(0x17315c,.36,.15),bianco:S(0xf1f2ef,.42,.05),vetro:S(0x1d2f3b,.12,.4,{emissive:0xffd79a,emissiveIntensity:0}),ponte:S(0x4b6b57,.85),grigio:S(0x99a1a7,.6,.3),acciaio:S(0x6d757c,.4,.6),arancio:S(0xe0641c,.5),nero:S(0x17191c,.7),rosso:S(0x8e2325,.7),luci:S(0xfff0c8,.4,0,{emissive:0xffe2ad,emissiveIntensity:.2})}
 for(const k in ma){const u=new T.Mesh(F[k],ma[k]);u.castShadow=k==='scafo'||k==='bianco'||k==='nero';u.receiveShadow=true;N.add(u)}
 const rampa=new T.Group();for(const k of ['bianco','grigio']){const u=new T.Mesh(F.portello[k],ma[k]);u.castShadow=u.receiveShadow=true;rampa.add(u)}rampa.position.set(0,F.perno.y,F.perno.z);N.add(rampa)
 {const f=(x,z,g)=>{const t=tela(512,96,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f4f5f2';c.font='800 74px Barlow,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('RIVIERA STAR',W/2,H/2)}),u=new T.Mesh(new T.PlaneGeometry(6.4,1.2),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));u.position.set(x,1.02,z);u.rotation.y=g;N.add(u)};f(7.03,2,PI/2);f(-7.03,2,-PI/2)}
 gruppo.add(N);const G=['female_adult_09','male_adult_05','female_adult_13','business_male_04','male_adult_15','female_adult_06','male_adult_11','female_adult_02']
 const seduti=[[4.1,.95],[4.9,2.99],[-4.2,5.03],[4.3,7.07],[-4.85,2.99],[-4.1,9.1]].map(([x,z],i)=>{const q=seduto(G[i]);q.position.set(x,PONTE+.02,z+.04);q.rotation.y=PI;N.add(q);return q})
 // auto degli altri nel garage: si caricano solo quando ci si avvicina
 let autoGiù=false;const garage=()=>{autoGiù=true;for(const [k,c,x,z,g] of [['punto',0xb8322b,-2.9,-15,0],['cinquecento',0x2f5f93,2.9,-9,0],['audiq7',0xd9d9d4,-2.9,13,0]]){const c0=shopCar(k,c);c0.ready?.then(()=>{c0.root.position.set(x,GARAGE,z);c0.root.rotation.y=g;c0.root.traverse(o=>{if(o.isMesh)o.castShadow=false});N.add(c0.root)}).catch(()=>{})}}
 // chi guarda il mare dalla balaustra e i marinai: persone vere, solo da vicino
 const fermi=[[5.6,-9.4,PI/2,'female_adult_11'],[5.55,-7.9,PI/2,'male_adult_18'],[-5.6,-8.6,-PI/2,'male_adult_03'],[-5.55,11.6,-PI/2,'female_adult_14'],[5.55,12.4,PI/2,'business_female_01']].map(([x,z,g,look],i)=>({x,z,g,look,i,h:null}))
 // gabbiani che seguono la nave
 const nu=5,ala=new T.InstancedBufferAttribute(new Float32Array(nu),1).setUsage(T.DynamicDrawUsage),gG=formaGabbiano();gG.setAttribute('ala',ala);const mG=S(0xffffff,.75,0,{vertexColors:true,side:T.DoubleSide});mG.onBeforeCompile=q=>{q.vertexShader='attribute float ala;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float d=abs(position.x)-.04;if(d>.01){float o=max(d-.27,0.);transformed.y+=sin(ala)*d+sin(ala*.8)*o;transformed.x=sign(position.x)*(.04+d*cos(ala)-o*.35*ala*ala);}}')}
 const stormo=new T.InstancedMesh(gG,mG,nu);stormo.frustumCulled=false;stormo.userData.noAO=true;gruppo.add(stormo);const O=new T.Object3D()
 // scia: schiuma che si allarga dietro e baffo a prua
 const schiuma=tela(256,512,(c,W,H)=>{const im=c.createImageData(W,H);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647,g=Array.from({length:33*65},r),v=(x,y)=>{const X=x*32,Y=y*64,i=X|0,j=Y|0,a=X-i,b=Y-j,q=(i,j)=>g[(j%65)*33+i%33];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};for(let y=0;y<H;y++)for(let x=0;x<W;x++){const t=y/H,u=Math.abs(x/W-.5)*2,a=.3+.68*t,bordo=Math.exp(-(((u-a)/.1)**2))*.9,centro=Math.max(0,1-u/(.26+.25*t))*(1-t*.7),n=v(x/W,t)*.6+v(x/W*.5+.3,t*.5+.2)*.4,k=(bordo+centro*.95)*(1-t)**1.1*Math.max(0,n*2.1-.45)*Math.min(1,t*14);im.data.set([242,248,250,Math.min(255,k*300)],(y*W+x)*4)}c.putImageData(im,0,0)})
 const mS=new T.MeshBasicMaterial({map:schiuma,transparent:true,depthWrite:false,opacity:0,fog:true}),scia=[[30,64],[17,16]].map(([w,l])=>{const g=new T.PlaneGeometry(w,l,1,1);g.rotateX(-PI/2);g.translate(0,0,l/2);const u=new T.Mesh(g,mS.clone());u.renderOrder=2;u.userData.noAO=true;gruppo.add(u);return u})
 let prima=null;const V=new T.Vector3()
 return (time,camera)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const s=giocata.chi,cam=camera.position
  if(!nave.chi)muovi(dt,s,s?.share?Date.now()/1000:null)
  const dn=Math.hypot(cam.x-nave.x,cam.z-nave.z),notte=Math.max(0,cityGlow.value-.35);N.visible=dn<880
  luce.emissiveIntensity=.06+notte*3.4;ma.luci.emissiveIntensity=.15+notte*3.4;ma.vetro.emissiveIntensity=notte*.85
  if(N.visible){N.position.set(nave.x,NAVE.sotto+nave.su,nave.z);N.rotation.set(nave.chi?nave.becco*.35:nave.becco,nave.giro,nave.chi?nave.rollio*.35:nave.rollio,'YXZ');rampa.rotation.x=nave.ferma===1?nave.rampa*1.475:0}
  const vicino=dn<90;for(const q of seduti){q.visible=vicino;if(vicino)q.userData.fill?.()}if(dn<260&&!autoGiù)garage()
  for(const f of fermi){if(!vicino){if(f.h)f.h.root.visible=false;continue}f.h??=(()=>{const h=human(null,1,f.look);gruppo.add(h.root);h.root.userData.persona=1;return h})();const q=passeggeroponte(time+f.i*2.1),[x,z]=mondo(f.x,f.z);f.h.root.visible=true;f.h.style.suolo=NAVE.sotto+PONTE+nave.su;f.h.style.testa=q.testa*.6;f.h.pose(x,z,PI-nave.giro-f.g+q.testa*.12,0,0,dt)}
  // gabbiani: volano dietro e di fianco al fumaiolo quando la nave va
  stormo.visible=dn<240&&nave.onda>.15;if(stormo.visible){for(let i=0;i<nu;i++){const q=gabbianoferry(time*(.9+i*.05)+i*2.3),v=nave.v<0?-1:1,[x,z]=mondo(q.x*1.6+(i-2)*2.6,v*(-9-i*3.4)+q.x);O.position.set(x,NAVE.sotto+13.4+q.y*.55+i%2*1.2,z);O.rotation.set(0,nave.giro+(v>0?PI:0)+q.rollio*.3,-q.rollio);O.scale.setScalar(1.1);O.updateMatrix();stormo.setMatrixAt(i,O.matrix);ala.setX(i,q.ali)}stormo.instanceMatrix.needsUpdate=ala.needsUpdate=true}
  {const v=nave.v<0?-1:1,ok=dn<700&&nave.onda>.02;for(const [i,u] of scia.entries()){u.visible=ok;if(!ok)continue;const [x,z]=mondo(0,i?v*28.4:-v*26);u.position.set(x,MARE+.13+i*.02,z);u.rotation.y=nave.giro+(v>0?PI:0);u.material.opacity=Math.min(1,nave.onda*1.25)*(1-notte*.62);u.scale.set(1,1,.35+nave.onda*.65)}}
  for(const m of moli){
   const d=Math.hypot(cam.x-60,cam.z-m.p.asse);m.g.visible=d<520;m.ins.material.emissiveIntensity=notte*.9;if(!m.g.visible)continue
   const qui=nave.ferma===m.n,su=qui&&nave.manca>5?Math.min(1,nave.rampa):0;m.k+=(su-m.k)*Math.min(1,dt*2.2)
   for(const [u,s] of m.sbarre)u.rotation.z=-s*m.k*1.35;if(m.ponte)m.ponte.rotation.x=-(1-(qui?nave.rampa:0))*1.05
   const v=NAVE.sotto+3.3+nave.su;for(const c of m.cime){c.q.visible=qui&&d<200;if(!c.q.visible)continue;const k=Math.min(1,Math.min(nave.dentro,nave.manca)/3),A=[c.x,Q+.36,m.z(.9)],B=[c.x<74?74-5.2:74+5.2,v,m.z(-3.2)];for(let i=0;i<=10;i++){const u=i/10*k,o=ormeggio(1,i),y=A[1]+(B[1]-A[1])*u-Math.sin(u*PI)*.45;c.a.set([A[0]+(B[0]-A[0])*u,y,A[2]+(B[2]-A[2])*u],i*3)}c.q.geometry.attributes.position.needsUpdate=true}
   if(d<120){const a=Math.ceil(arrivo(m.n)),t=qui?(nave.manca>7?'IMBARCO · '+Math.ceil(nave.manca)+' S':'IN PARTENZA'):a>59?Math.floor(a/60)+' MIN '+String(a%60-a%60%5).padStart(2,'0'):a+' S';if(t!==m.era){m.era=t;const g=m.led.g;g.fillStyle='#0a0c0d';g.fillRect(0,0,512,200);g.textBaseline='middle';g.fillStyle='#ffb52e';g.font='700 46px Consolas,monospace';g.fillText('PER '+PORTI[1-m.n].nome.toUpperCase(),22,58);g.font='700 58px Consolas,monospace';g.fillText(t,22,138);m.led.needsUpdate=true}}
   // marinaio che lancia e ritira la cima
   if(d<85){m.mar??=(()=>{const h=human(0xe8751a,1,'construction_male_03');gruppo.add(h.root);h.root.userData.persona=1;return h})();const q=mozzo(time),x=66.4,z=m.z(1.9);m.mar.root.visible=true;m.mar.style.suolo=Q;m.mar.style.talk=qui&&q.braccio>.4?1:0;m.mar.pose(x,z,m.p.v>0?PI:0,0,0,dt)}else if(m.mar)m.mar.root.visible=false
  }
 }
}
