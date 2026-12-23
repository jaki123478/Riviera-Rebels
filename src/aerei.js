// Gli aerei: modelli veri (CC-BY, autori in CREDITI.md), luci di navigazione, ombra e ingombro; quelli di linea seguono gli orari di orari.js.
import * as T from 'three'
import {glb} from './draco.js'
import {still} from './cantiere.js'
import {glowMap} from './geo.js'
import {cityGlow} from './light.js'
import {mobili} from './solid.js'
import {QUOTA,SCALO,PISTA} from './aeroporto.js'
import {AEREI,volo,orologio} from './orari.js'
import {MEZZI,TIPI,volo as pilotaggio,suolo} from './vola.js'
import {cabina,occhi,plancia,PIANALE} from './bordo.js'
import {giocata} from './casino.js'
import b733 from './assets/aerei/b733.glb'
import b738 from './assets/aerei/b738.glb'
import a330 from './assets/aerei/a330.glb'
import b787 from './assets/aerei/b787.glb'
import piper from './assets/aerei/piper.glb'
import learjet from './assets/aerei/learjet.glb'
import eli from './assets/aerei/eli.glb'
const URL={b733,b738,a330,b787,piper,learjet,eli},PEZZI=['carrello','elica','rotor','coda']
/** distanza dei motori dalla mezzeria, per l'ingombro a terra */
const MOTORI={b733:4.8,b738:4.9,a330:9.4,b787:9.8}
/** carica un modello: root con dentro corpo, carrello e parti che girano; ognuno è già unito per materiale */
export function aereo(k){
 const root=new T.Group(),o={k,root,pronto:false,luci:[]}
 o.ready=glb.loadAsync(URL[k]).then(g=>{
  const parti={};g.scene.updateMatrixWorld(true);for(const n of PEZZI){const p=g.scene.getObjectByName(n);if(p){parti[n]=p;p.removeFromParent()}}
  const corpo={root:g.scene};still(corpo,true);root.add(corpo.root);o.corpo=corpo.root
  for(const [n,p] of Object.entries(parti)){const G=new T.Group(),q=p.position.clone();if(n!=='carrello'){p.position.set(0,0,0);G.position.copy(q)}const h=new T.Group();h.add(p);still({root:h},true);G.add(h);root.add(G);o[n]=G}
  root.traverse(m=>{if(!m.isMesh)return;const t=m.material;t.envMapIntensity=.9;if(k==='learjet'&&!t.userData.tinta){t.userData.tinta=1;t.color?.multiplyScalar(.66);t.roughness=Math.max(.3,t.roughness??.3)}if(/vetr|glass|oblo/i.test(t.name)){t.roughness=.12;t.metalness=.2}if(t.map)t.map.anisotropy=8})
  // punte delle ali e coda dal modello stesso
  const A=[1e9,0,0],B=[-1e9,0,0],C=[0,0,-1e9],D=[0,-1e9,0];o.corpo.traverse(m=>{if(!m.isMesh)return;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(x<A[0]){A[0]=x;A[1]=y;A[2]=z}if(x>B[0]){B[0]=x;B[1]=y;B[2]=z}if(z>C[2]&&Math.abs(x)<1.5){C[0]=x;C[1]=y;C[2]=z}if(y>D[1]&&Math.abs(x)<.6&&z<2){D[0]=x;D[1]=y;D[2]=z}}})
  const s=(p,col,r,tipo)=>{const q=new T.Sprite(new T.SpriteMaterial({map:glowMap(),color:col,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));q.position.set(...p);q.userData={r,tipo};q.userData.noAO=true;root.add(q);o.luci.push(q)},G=k==='piper'||k==='learjet'||k==='eli'?.45:1
  s(A,0xff2a22,1.5*G,'fissa');s(B,0x2aff62,1.5*G,'fissa');s(C,0xffffff,1.3*G,'fissa');s([A[0],A[1]+.1,A[2]+.2],0xffffff,4.6*G,'strobo');s([B[0],B[1]+.1,B[2]+.2],0xffffff,4.6*G,'strobo');s([D[0],D[1]+.2,D[2]],0xff2418,3.2*G,'faro')
  o.muso=new T.Vector3(0,o.corpo?D[1]*.35:1,-1);for(const v of [-1,1])s([v*B[0]*.13,B[1]*.72,A[2]-(C[2]*.32)],0xfff6e2,7*G,'atterra');o.pronto=true
 }).catch(e=>console.warn('aereo',k,e));return o
}
const vista=new T.Vector3(),avanti=new T.Vector3()
/** luci di bordo: fisse, lampi alle ali, faro rosso; fari = accesi in atterraggio e decollo */
export function luci(o,time,fari,cam,sfasa=0){
 const n=Math.min(1,cityGlow.value/1.2),t=time+sfasa,lampo=(t%1.3)<.055||((t+1.14)%1.3)<.055,giro=((t%1)<.12);
 avanti.set(0,0,-1).applyQuaternion(o.root.quaternion)
 for(const q of o.luci){const {r,tipo}=q.userData;let k=tipo==='fissa'?.35+.65*n:tipo==='strobo'?(lampo?1:0):tipo==='faro'?(giro?1:0):fari?1:0;if(tipo==='atterra'&&k&&cam){vista.copy(cam.position).sub(o.root.position).normalize();k*=Math.max(0,vista.dot(avanti)-.55)/.45*(.5+.5*n)}q.visible=k>.02;if(!q.visible)continue;const d=cam?q.getWorldPosition(vista).distanceTo(cam.position):50;q.scale.setScalar((.35+.65*n)*r*(tipo==='atterra'?.5+k:1)*(.55+Math.min(3.5,d/260)));q.material.opacity=k}
}
/** se sulla pista c'è un velivolo pilotato, l'aereo in arrivo rinuncia, risale e sparisce lontano: ricompare fermo alla sua piazzola quando nessuno guarda da vicino */
function riattacca(o,p,time,cx,cz){
 const m=pilotaggio.m;if(!o.via&&p.f==='arrivo'&&p.y<75&&p.y>9&&m?.terra&&Math.abs(m.z-p.z)<34&&m.x>-900&&m.x<370)o.via={t:time,x:p.x,y:p.y,n:p.n}
 if(!o.via)return p
 const v=o.via,t=time-v.t;if(t<48){p.x=v.x+64*t+.35*t*t;p.z=PISTA.z;p.y=v.y-2+2*Math.exp(-t)+Math.min(t,3)**2*.6+Math.max(0,t-3)*7;p.a=Math.PI/2;p.b=Math.min(.2,.03+t*.06);p.f='sale'}
 else if((p.f==='sosta'||p.f==='spinta')&&Math.hypot(p.x-cx,p.z-cz)>140)o.via=null
 else{p.y=900;p.x=4000}
 return p
}
/** ingombro a terra: fusoliera e motori come scatole girate */
const scatola=(hw,hl)=>({x:0,z:0,hw,hl,a:0,ex:0,ez:0,mat:'muro',aereo:1})
export const posa=(b,x,z,a)=>{const s=Math.abs(Math.sin(a)),c=Math.abs(Math.cos(a));b.x=x;b.z=z;b.a=a;b.ex=b.hw*c+b.hl*s;b.ez=b.hw*s+b.hl*c}
/** mette in scena gli aerei di linea; restituisce il passo da fare a ogni immagine */
export function aereiIn(gruppo,renderer){
 const L=AEREI.map((A,i)=>({A,i,m:{},p:{},box:[scatola(1.7,A.l*.42),scatola(1.15,2.4),scatola(1.15,2.4)],dentro:false}))
 const M=MEZZI.map(m=>({m,o:null,box:Object.assign(scatola(m.k==='learjet'?1.05:m.k==='eli'?1.1:.75,TIPI[m.k].coda*.5+TIPI[m.k].muso*.5),{di:m}),ali:m.k==='eli'?null:Object.assign(scatola(TIPI[m.k].ap*.94,m.k==='learjet'?1.05:.72),{di:m,only:'foot'}),in:false}));let cab=null,plan=null,dentro=null
 const V3=new T.Vector3(),A3=new T.Vector3(),E3=new T.Euler(0,0,0,'YXZ'),da=(o,x,y,z,v)=>v.set(x,y,z).applyMatrix4(o.matrixWorld)
 /** telecamera di chi vola: da fuori segue l'aereo, dentro guarda dal finestrino o dal posto di guida; levetta destra e mouse girano la testa */
 function inquadra(sim,dt,cam){
  const P=pilotaggio,m=P.m,V=P.viaggio;if(!m&&!V){if(giocata.volo){giocata.volo=0;giocata.vista=null}P.cam=null;return}
  const ox=Math.atan2(Math.sin((sim.look??sim.a)-sim.a),Math.cos((sim.look??sim.a)-sim.a))+(giocata.giro||0),oy=(sim.tilt||0)+(giocata.su||0)*.3;giocata.volo=1
  const r=V?L[V.i].m[L[V.i].p.k]?.root:M.find(q=>q.m===m)?.o?.root;if(!r)return;r.updateMatrixWorld(true)
  if(V){const [x,y,z]=occhi(V.cls),q=PIANALE[L[V.i].p.k]||PIANALE.b738;if(P.vista){const a=-.98+ox,b=-.08-oy*.7;da(r,x,q.y+y,q.z+z,V3);da(r,x+Math.sin(a)*4*Math.cos(b),q.y+y+Math.sin(b)*4,q.z+z-Math.cos(a)*4*Math.cos(b),A3)}
   else{const a=-2.2+ox;V3.set(r.position.x+Math.sin(L[V.i].p.a+a)*52,r.position.y+13+oy*22,r.position.z-Math.cos(L[V.i].p.a+a)*52);V3.y=Math.max(V3.y,suolo(V3.x,V3.z)+1.6);A3.copy(r.position);A3.y+=4}}
  else{const T0=TIPI[m.k];if(P.vista){const [x,y,z]=T0.occhi;da(r,x,y,z,V3);const b=-.06-oy*.8;da(r,x+Math.sin(ox)*5*Math.cos(b),y+Math.sin(b)*5,z-Math.cos(ox)*5*Math.cos(b),A3)}
   else{const [d,h]=T0.cam,v=Math.min(1,Math.abs(m.v)/T0.vmax);P.ca=P.ca==null?m.a:P.ca+Math.atan2(Math.sin(m.a-P.ca),Math.cos(m.a-P.ca))*(1-Math.exp(-dt*3.2));P.cb=P.cb==null?0:P.cb+((m.terra?0:m.gamma||0)-P.cb)*(1-Math.exp(-dt*2.4));const a=P.ca+ox,D=d*(1+.22*v),e=Math.max(-.5,Math.min(1.35,h/d-P.cb*.7+oy));V3.set(m.x-Math.sin(a)*D*Math.cos(e),m.y+T0.alt+D*Math.sin(e),m.z+Math.cos(a)*D*Math.cos(e));V3.y=Math.max(V3.y,suolo(V3.x,V3.z)+.7);A3.set(m.x+Math.sin(m.a)*3,m.y+T0.alt*1.15,m.z-Math.cos(m.a)*3)}}
  giocata.vista={cam:[V3.x,V3.y,V3.z],aim:[A3.x,A3.y,A3.z],io:0,su:P.vista?r:null};P.cam={x:V3.x,y:V3.y,z:V3.z}
 }
 /** altezze di città e colline viste da sopra, una volta sola: servono per non attraversare i palazzi volando */
 function rileva(){
  let scena=gruppo;while(scena.parent)scena=scena.parent;const x0=-2250,z0=-950,w=1350,h=1025,p=2,c=new T.OrthographicCamera(-w*p/2,w*p/2,h*p/2,-h*p/2,1,302);c.position.set(x0+w*p/2,300,z0+h*p/2);c.up.set(0,0,-1);c.lookAt(c.position.x,0,c.position.z);c.updateMatrixWorld()
  const t=new T.WebGLRenderTarget(w,h),via=[],m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide}),sfondo=scena.background,neb=scena.fog,om=scena.overrideMaterial,sh=renderer.shadowMap.enabled,rt=renderer.getRenderTarget(),nascondi=o=>{if(o.visible){via.push(o);o.visible=false}}
  scena.traverse(o=>{if(o.isSprite||o.isPoints||o.isLine||o.isMesh&&(o.material?.side===T.BackSide||o.userData.cielo||!o.frustumCulled&&!o.isInstancedMesh))nascondi(o)});for(const q of [...L.flatMap(q=>Object.values(q.m).map(k=>k.root)),...M.map(q=>q.o?.root)])if(q)nascondi(q)
  scena.background=null;scena.fog=null;scena.overrideMaterial=m;renderer.shadowMap.enabled=false;renderer.setRenderTarget(t);const cc=renderer.getClearColor(new T.Color()),ca=renderer.getClearAlpha();renderer.setClearColor(0xffffff,1);renderer.clear();renderer.render(scena,c);const b=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(t,0,0,w,h,b)
  renderer.setClearColor(cc,ca);renderer.setRenderTarget(rt);renderer.shadowMap.enabled=sh;scena.background=sfondo;scena.fog=neb;scena.overrideMaterial=om;for(const o of via)o.visible=true;t.dispose();m.dispose()
  const k=1.2,H8=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const q=(j*w+i)*4,d=(b[q]/255)+(b[q+1]/255)/256+(b[q+2]/255)/65536,y=300-(1+d*301);H8[(h-1-j)*w+i]=Math.max(0,Math.min(255,Math.round((y+2)/k)))}
  return {x0,z0,w,h,p,k,h8:H8}
 }
 /** Piper, jet ed elicottero: fermi sul piazzale o in volo */
 function mezzi(time,dt,cam,sim){
  const P=pilotaggio;if(P.serve==='mappa'){P.serve=null;try{P.mappa=rileva()}catch(e){console.warn('mappa altezze',e)}}
  for(const q of M){const {m}=q,d=cam?Math.hypot(m.x-cam.position.x,m.z-cam.position.z,m.y-cam.position.y):1e5,mio=P.m===m,vede=mio||d<900&&!(m.rotto>(sim?.time??0));if(vede&&!q.o){q.o=aereo(m.k);gruppo.add(q.o.root)}
   const terra=!mio&&!(m.rotto>(sim?.time??0));if(terra!==q.in){q.in=terra;for(const b of [q.box,q.ali])if(b)terra?mobili.push(b):mobili.splice(mobili.indexOf(b),1)}if(terra&&q.ali&&q.o?.pronto){const z=q.o.luci[0].position.z-(m.k==='learjet'?1.2:.1);posa(q.ali,m.x-Math.sin(m.a)*z,m.z+Math.cos(m.a)*z,m.a)}if(terra)posa(q.box,m.x+Math.sin(m.a)*(TIPI[m.k].muso-TIPI[m.k].coda)*.5,m.z-Math.cos(m.a)*(TIPI[m.k].muso-TIPI[m.k].coda)*.5,m.a)
   if(!q.o)continue;const r=q.o.root;r.visible=vede&&q.o.pronto;if(!r.visible)continue;if(!mio){m.giri=Math.max(0,m.giri-dt*.35)}
   r.position.set(m.x,m.y,m.z);r.rotation.set(m.b,-m.a,-m.r,'YXZ');const g=time*(m.k==='eli'?26:38);if(q.o.elica&&m.giri>.01)q.o.elica.rotation.z-=dt*46*m.giri;if(q.o.rotor&&m.giri>.01)q.o.rotor.rotation.y+=dt*34*m.giri;if(q.o.coda&&m.giri>.01)q.o.coda.rotation.x+=dt*47*m.giri;if(q.o.carrello&&m.k==='learjet')q.o.carrello.visible=m.terra||m.y-suolo(m.x,m.z)<22
   luci(q.o,time,mio,cam,m.x);if(!mio&&m.giri<.02)for(const l of q.o.luci)if(l.userData.tipo!=='fissa')l.visible=false
   r.traverse(o=>{if(o.isMesh)o.castShadow=d<260&&!o.material.transparent})}
  // plancia davanti al pilota
  const q=P.m&&P.vista?M.find(q=>q.m===P.m):null;if(q?.o?.pronto){plan??=plancia();if(plan.parent!==q.o.root)q.o.root.add(plan);const [x,y,z]=TIPI[P.m.k].occhi,sp=TIPI[P.m.k].quadro||[.27,-1.13,-.78];plan.position.set(x+sp[0],y+sp[1],z+sp[2]);plan.visible=!TIPI[P.m.k].nudo;plan.telaio.visible=P.m.k==='learjet';plan.cloche.rotation.z=-(P.cmd.rollio||0)*.6;plan.cloche.position.z=.277+(P.cmd.becco||0)*.05;plan.manetta.rotation.x=.5-P.m.thr*1.1}else if(plan)plan.visible=false
 }
 return (time,dt,cam,sim)=>{
  orologio.t=time;const cx=cam?.position.x??1e5,cz=cam?.position.z??0
  for(const o of L){
   const p=riattacca(o,volo(o.i,time,o.p),time,cx,cz),d=Math.hypot(p.x-cx,p.z-cz,p.y),vicino=d<2200&&(p.y>0||Math.hypot(SCALO.u+120-cx,SCALO.z+100-cz)<1700)
   let m=o.m[p.k];if(vicino&&!m){m=o.m[p.k]=aereo(p.k);gruppo.add(m.root)}
   for(const k in o.m)o.m[k].root.visible=k===p.k&&vicino&&o.m[k].pronto
   if(m?.root.visible){const r=m.root;r.position.set(p.x,QUOTA+p.y,p.z);r.rotation.set(p.b,-p.a,0,'YXZ');if(m.carrello)m.carrello.visible=p.y<45;const s=p.f;luci(m,time,s==='arrivo'||s==='atterra'||s==='decolla'||s==='sale'||s==='attesa',cam,o.i*.4);r.traverse(q=>{if(q.isMesh)q.castShadow=d<420&&p.y<60&&!q.material.transparent})}
   // ingombro: solo quando è a terra
   const terra=p.y<2.5;if(terra!==o.dentro){o.dentro=terra;for(const b of o.box)terra?mobili.push(b):mobili.splice(mobili.indexOf(b),1)}
   if(terra){const s=Math.sin(p.a),c=Math.cos(p.a),e=MOTORI[p.k],av=p.k==='b733'?3:p.k==='b738'?3.6:6;posa(o.box[0],p.x,p.z,p.a);for(const [j,v] of [[1,-1],[2,1]])posa(o.box[j],p.x+c*e*v+s*av,p.z+s*e*v-c*av,p.a)}
  }
  // cabina passeggeri montata dentro l'aereo del viaggio
  const V=pilotaggio.viaggio,c=V&&L[V.i],o=c?.m[c.p.k];if(V&&o?.pronto&&pilotaggio.vista){cab??=cabina(renderer);const q=PIANALE[c.p.k]||PIANALE.b738;if(cab.parent!==o.root)o.root.add(cab);cab.position.set(0,q.y,q.z);cab.visible=true}else if(cab){cab.visible=false;if(!V)cab.removeFromParent()}
  // dalla cabina la fusoliera si guarda da dentro: si tolgono le facce interne, così dai finestrini si vedono ala e panorama
  {const g=cab?.visible?o.root:null;if(g!==dentro){const lati=(r,s)=>r?.traverse(q=>{if(!q.isMesh||q.parent&&cab===q.parent)return;for(const m of [q.material].flat()){m.userData.lato??=m.side;m.side=s??m.userData.lato;m.needsUpdate=true}});lati(dentro);lati(g,T.FrontSide);dentro=g}}
  mezzi(time,dt,cam,sim);if(sim)inquadra(sim,dt||.016,cam)
 }
}
