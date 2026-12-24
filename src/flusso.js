// Flusso della città: si disegna solo quello che si vede e si carica un pezzetto alla volta.
// 1) spezza: i pezzi unici grandi come la città diventano riquadri, così quelli fuori vista o fuori dall'ombra non costano nulla
// 2) giro: ogni oggetto compare quando è abbastanza grande sullo schermo; immagini e materiali si preparano pochi per volta, dal più vicino
// 3) pulizia: quello che non si vede da un po' libera la memoria della scheda video (si ricarica da solo quando serve)
import * as T from 'three'
import {ritmo} from './ritmo.js'
import {tessere,USI} from './tessere.js'
import {addormenta,sveglia,richiudi,resta,libero} from './sonno.js'
import {alleggerisci} from './lontano.js'
import {officina,registro} from './gemelli.js'
const VIA=0,vuota=new T.BufferGeometry();vuota.setAttribute('position',new T.BufferAttribute(new Float32Array(0),3));vuota.boundingSphere=new T.Sphere(new T.Vector3(),0)
/** divide in riquadri di `lato` metri le geometrie fisse più grandi di `raggio`; i vertici restano condivisi */
export function spezza(root,{lato=124,raggio=90,minimo=3000}={}){
 const list=[];root.updateWorldMatrix(true,true)
 root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.userData.intero&&!o.material.userData?.mirror&&!o.material.isShaderMaterial&&!o.morphTargetInfluences&&o.geometry.attributes.position&&!o.geometry.groups.length)list.push(o)})
 let fatti=0
 for(const o of list){
  const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count;if(n/3<minimo||g.drawRange.count!==Infinity)continue
  g.boundingSphere||g.computeBoundingSphere();if(g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()<raggio)continue
  const cells=new Map(),A=P.array,st=P.isInterleavedBufferAttribute?P.data.stride:P.itemSize,of=P.isInterleavedBufferAttribute?P.offset:0,big=P.count>65535
  for(let i=0;i<n;i+=3){
   const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2,x=(A[a*st+of]+A[b*st+of]+A[c*st+of])/3,z=(A[a*st+of+2]+A[b*st+of+2]+A[c*st+of+2])/3,k=Math.floor(x/lato)*4096+Math.floor(z/lato);let q=cells.get(k);if(!q)cells.set(k,q=[]);q.push(a,b,c)
  }
  if(cells.size<2)continue
  for(const q of cells.values()){
   const s=new T.BufferGeometry();for(const k in g.attributes)s.setAttribute(k,g.attributes[k]);s.setIndex(new T.BufferAttribute(big?new Uint32Array(q):new Uint16Array(q),1))
   let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;for(const i of q){const x=A[i*st+of],y=A[i*st+of+1],z=A[i*st+of+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
   s.boundingBox=new T.Box3(new T.Vector3(x0,y0,z0),new T.Vector3(x1,y1,z1));s.boundingSphere=s.boundingBox.getBoundingSphere(new T.Sphere())
   const m=new T.Mesh(s,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.name=o.name;Object.assign(m.userData,o.userData);if(Object.hasOwn(o,'onBeforeRender'))m.onBeforeRender=o.onBeforeRender;if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial
   m.matrixAutoUpdate=false;o.add(m);m.updateMatrixWorld(true)
  }
  // l'originale resta come contenitore: chi lo accende o lo spegne continua a funzionare
  o.geometry=vuota;o.layers.mask=VIA;o.userData.contenitore=1;fatti++
 }
 return fatti
}
/** copie ripetute (lampioni, alberi, ringhiere): nell'ombra entrano solo le prime `vicine`, che devono stare in testa */
export function ombraVicina(m,quante){let n=0;m.onBeforeShadow=()=>{n=m.count;m.count=Math.min(n,quante())};m.onAfterShadow=()=>{m.count=n};return m}

export function flusso(renderer,scene,camera,bersaglio){
 const cfg={dettaglio:1,ombra:62},props=renderer.properties,visto=new WeakMap(),fermi=new WeakMap(),stato=new WeakMap(),liste=new Map(),c=new T.Vector3(),pv=new T.Matrix4(),vista=new T.Frustum(),palla=new T.Sphere()
 const attesa=new Map();let turno=0,radici=[],ora=0,compila=0,pronti=0,pulito=0
 const strette=renderer.strette=tessere(renderer)
 // i gruppi di copie rimasti vuoti (nessun albero, arredo o attrezzo qui vicino) costano come se fossero pieni: dopo il primo giro di riscaldamento si saltano
 const disegna=renderer.renderBufferDirect,caldi=new WeakMap();cfg.vuoti=false
 renderer.renderBufferDirect=(cam,sc,g,m,o,gr)=>{
  if(o.isInstancedMesh&&!o.count&&!cfg.vuoti){let l=caldi.get(o);if(!l)caldi.set(o,l=new WeakMap());if(l.get(m)===m.version)return;l.set(m,m.version)}
  disegna.call(renderer,cam,sc,g,m,o,gr)
 }
 // prima tutti gli oggetti con lo stesso programma, poi con lo stesso materiale: cambiare programma è la cosa che costa di più al processore. m.turno lo scrive guarda()
 renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||(a.material.turno|0)-(b.material.turno|0)||a.material.id-b.material.id||a.z-b.z||a.id-b.id)
 const TEX=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','clearcoatMap','clearcoatNormalMap','clearcoatRoughnessMap','transmissionMap','lightMap','specularIntensityMap','specularColorMap','sheenColorMap','sheenRoughnessMap']
 const conta=()=>{const c={};scene.traverseVisible(o=>{const k=o.isBone?'ossa':o.isSkinnedMesh?'pelle':o.isMesh?(o.layers.mask?'mesh':'mesh spente'):o.type;c[k]=(c[k]||0)+1});return c}
 const caricata=t=>{const q=props.get(t);const s=t.source;return q.__webglTexture&&q.__version===t.version||!s.data&&!s.nanna||t.isRenderTargetTexture||!t.version}
 /** i vetri veri obbligano a ridisegnare tutta la scena una seconda volta: diventano vetri sottili trasparenti, con lo stesso colore e gli stessi riflessi */
 const vetro=m=>{const k=m.transmission;m.transmission=0;m.transmissionMap=null;m.thickness=0;m.transparent=true;m.depthWrite=false;m.opacity=Math.min(m.opacity,Math.max(.16,1-k*.8+(1-Math.max(m.color.r,m.color.g,m.color.b))*.35));m.needsUpdate=true}
 const immagini=m=>{if(m.transmission>0)vetro(m);if(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass)m.forceSinglePass=true;let l=stato.get(m);if(l&&l.v===m.version)return l.t;l={v:m.version,t:[]};for(const k of TEX)if(m[k]?.isTexture)l.t.push(m[k]);stato.set(m,l);return l.t}
 /** programma già chiesto per questa versione del materiale? e pronto? (un materiale modificato ne vuole uno nuovo) */
 const fatti=new WeakMap(),firme=new WeakMap(),firma=o=>{let f=firme.get(o.geometry);if(f==null){const a=o.geometry.attributes;firme.set(o.geometry,f=(a.color?a.color.itemSize:0)+(a.tangent?8:0)+(a.uv1?16:0)+(a.uv2?32:0)+(o.geometry.morphAttributes.position?64:0)+(a.normal?0:128)+(a.uv?0:256))}return f+(o.isSkinnedMesh?512:0)+(o.isInstancedMesh?1024+(o.instanceColor?2048:0):0)}
 const chiesto=(m,o)=>fatti.get(m)?.get(firma(o))===m.version,pronto=(m,o)=>{if(!chiesto(m,o))return false;const P=props.get(m).programs;if(!P)return false;let ok=true;for(const pr of P.values()){if(!parallelo){if(!scaldati.has(pr)){daScaldare.add(pr);ok=false}}else if(pr.isReady&&!pr.isReady())ok=false}return ok}
 // Firefox non prepara i programmi in parallelo: il primo uso di ognuno blocca tutto. Si scaldano uno alla volta, tanti dietro il caricamento e pochi giocando
 const parallelo=!!renderer.getContext().getExtension('KHR_parallel_shader_compile'),scaldati=new WeakSet(),daScaldare=new Set();let calma=0
 const scalda=ms=>{const t0=performance.now();if(t0<calma)return;for(const pr of daScaldare){daScaldare.delete(pr);try{pr.getUniforms()}catch{}scaldati.add(pr);const t=performance.now();if(t-t0>=ms){if(ms<50)calma=t+Math.min(600,(t-t0)*1.5);break}}}
 // materiali già in uso che cambiano: il programma nuovo si prepara su un gemello, poi si scambia (gemelli.js)
 const gemelli=registro({firma,usato:m=>props.has(m)&&!!props.get(m).currentProgram,
  chiedi(l){const rt=renderer.getRenderTarget();renderer.setRenderTarget(bersaglio());renderer.compile({traverse:f=>l.forEach(f),traverseVisible(){}},camera,scene);renderer.setRenderTarget(rt)},
  pronto(g){let ok=true;for(const pr of props.get(g).programs?.values()||[])if(!parallelo){if(!scaldati.has(pr)){daScaldare.add(pr);ok=false}}else if(pr.isReady&&!pr.isReady())ok=false;return ok},
  fatto(m,firme){let f=fatti.get(m);if(!f)fatti.set(m,f=new Map());for(const k of firme)f.set(k,m.version)}})
 officina.prendi=gemelli.prendi
 /** mancano immagini o programma? */
 const manca=o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||!m.visible)continue;if(!pronto(m,o))return 2;for(const t of immagini(m))if(!caricata(t)){if(!t.source.data)sveglia(t);return 1}}return 0}
 const l0=o=>o.children.length>0||o.isSkinnedMesh,quieto=o=>{const p=o.position,q=o.quaternion,k=o.scale,f=fermi.get(o);if(!f){if(o.matrixAutoUpdate)fermi.set(o,[p.x,p.y,p.z,q.x,q.y,q.z,q.w,k.x,k.y,k.z,ora]);return}
  if(f[0]!==p.x||f[1]!==p.y||f[2]!==p.z||f[3]!==q.x||f[4]!==q.y||f[5]!==q.z||f[6]!==q.w||f[7]!==k.x||f[8]!==k.y||f[9]!==k.z){f[0]=p.x;f[1]=p.y;f[2]=p.z;f[3]=q.x;f[4]=q.y;f[5]=q.z;f[6]=q.w;f[7]=k.x;f[8]=k.y;f[9]=k.z;f[10]=ora;o.matrixAutoUpdate=true}else if(o.matrixAutoUpdate&&ora-f[10]>6)o.matrixAutoUpdate=false}
 const mette=(o,on)=>{const m=on?1:VIA;if(o.layers.mask!==m)o.layers.mask=m}
 /** ciò che è spento non deve accendersi tutto in un colpo: quello che non è ancora sulla scheda video aspetta il suo turno, e se è vicino si prepara in anticipo */
 function nascosti(o){
  if(!o.isObject3D)return;const v=stato.get(o)||0;if(ora-v<8&&v)return;stato.set(o,ora||.001)
  o.traverse(q=>{if(!(q.isMesh||q.isPoints||q.isLine)||q.userData.contenitore||!q.material||q.userData.sempre)return;const e=q.matrixWorld.elements,d=Math.hypot(e[12]-camera.position.x,e[14]-camera.position.z);if(!manca(q)){if(d<56)for(const m of [].concat(q.material))if(m)for(const t of immagini(m))visto.set(t,ora);return}if(!visto.has(q.geometry))mette(q,false);if(d<48&&q.layers.mask===VIA&&attesa.size<300)attesa.set(q,1000+d)})
 }
 function guarda(o,vis,K){
  if(!vis){nascosti(o);return}
  if((o.isMesh||o.isPoints||o.isLine)&&!o.userData.contenitore&&o.material){
   const g=o.geometry;let s=o.isInstancedMesh?null:g.boundingSphere;if(!s&&!o.isInstancedMesh&&g.attributes.position){g.computeBoundingSphere();s=g.boundingSphere}
   let grande=1e9,d=0
   if(s&&o.frustumCulled&&!o.isSkinnedMesh){
    const e=o.matrixWorld.elements,k=Math.max(Math.hypot(e[0],e[1],e[2]),Math.hypot(e[8],e[9],e[10]),Math.hypot(e[4],e[5],e[6])),r=s.radius*k
    c.copy(s.center).applyMatrix4(o.matrixWorld);d=Math.max(0,c.distanceTo(camera.position)-r);grande=r/Math.max(.05,d)
    if(o.castShadow||o.userData.faOmbra){o.userData.faOmbra=1;o.castShadow=d<8||r>d*.012&&r>.09}
   }
   // chi sta fermo da un po' non ricalcola la sua posizione; appena si muove riparte
   if(!l0(o))quieto(o)
   const via=o.layers.mask===VIA,soglia=K*(via&&!attesa.has(o)?1.15:1)
   if(grande<soglia){if(!o.userData.sempre){mette(o,false);attesa.delete(o)}return}
   if(s&&!o.isInstancedMesh)alleggerisci(o,g,d*K/.0028)
   const q=manca(o)
   if(!q||o.userData.sempre){mette(o,true);attesa.delete(o);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){const pr=props.get(m).currentProgram;if(pr)m.turno=pr.id;for(const t of immagini(m))visto.set(t,ora)}visto.set(g,ora)}
   else if(via||!visto.has(g)){mette(o,false);attesa.set(o,q===2?d:d+.01)}
  }
  const l=o.children;for(let i=0;i<l.length;i++)guarda(l[i],vis&&l[i].visible,K)
 }
 /** prepara ciò che aspetta: poche immagini per fotogramma, materiali in parallelo */
 function prepara(ms){
  if(!attesa.size)return
  const t0=performance.now(),fila=[...attesa].sort((a,b)=>a[1]-b[1]);const nuovi=[]
  for(const [o,dist] of fila){
   let p=o,vis=true;while(p&&dist<1000){if(!p.visible){vis=false;break}p=p.parent}if(!vis||!o.parent){attesa.delete(o);continue}
   const M=Array.isArray(o.material)?o.material:[o.material];let ok=true
   for(const m of M){if(!m)continue;for(const t of immagini(m))if(!caricata(t)){if(!t.source.data){sveglia(t);ok=false}else if(performance.now()-t0<ms){try{renderer.initTexture(t);if(!visto.has(t))visto.set(t,ora)}catch{}}else ok=false}if(!chiesto(m,o)){ok=false;if(nuovi.length<24)nuovi.push(o)}else if(!pronto(m,o))ok=false}
   if(ok){mette(o,true);attesa.delete(o)}
   if(performance.now()-t0>=ms&&(compila||nuovi.length>=24))break
  }
  if(nuovi.length&&!compila){compila=1;for(const o of nuovi)for(const m of [].concat(o.material))if(m){let f=fatti.get(m);if(!f)fatti.set(m,f=new Map());f.set(firma(o),m.version)}const rt=renderer.getRenderTarget();renderer.setRenderTarget(bersaglio());renderer.compileAsync({traverse:f=>nuovi.forEach(f),traverseVisible(){}},camera,scene).catch(()=>{}).then(()=>{compila=0});renderer.setRenderTarget(rt);setTimeout(()=>{compila=0},4000)}
 }
 function pulisci(){
  // una passata ogni tanto: via dalla scheda video le immagini e le forme non viste da oltre 40 secondi
  if(ora-pulito<3)return;pulito=ora;let n=0;const vive=new Set()
  scene.traverse(o=>{if(!o.isMesh||!o.material||n>40)return;const g=o.geometry;for(const m of [].concat(o.material))for(const t of immagini(m)){if(vive.has(t))continue;vive.add(t);const v=visto.get(t);if(v!=null&&ora-v>40&&!t.isRenderTargetTexture&&!t.userData.fissa&&!strette.stretta(t)&&caricata(t)&&(t.source.nanna||t.source.data&&t.source.data.width!==0)){t.dispose();visto.delete(t);visto.delete(g);if(!o.userData.sempre)mette(o,false);n++}}})
 }
 /** le immagini ferme già copiate, o lontane, tornano compresse: poche alla volta. `lontano`: al caricamento si lasciano aperte quelle vicine, che stanno per servire */
 let nanna=0,stretto=0,coda=[]
 function riposa(lontano=0){
  strette.giro()
  if(ora-stretto>1.5){stretto=ora;const fatte=new Set();scene.traverse(o=>{if(!o.material||o.userData.sempre)return;for(const m of [].concat(o.material))if(m&&!fatte.has(m)){fatte.add(m);for(const k of USI)if(m[k]?.isTexture&&caricata(m[k]))strette.chiedi(m[k],k)}})}
  richiudi(caricata)
  // quelle già scelte si comprimono di continuo, appena si libera un posto; ogni tanto si rifà l'elenco
  while(coda.length&&libero()){const q=coda.pop();addormenta(q[0],q[1],q[2],ora)}
  if(coda.length||ora-nanna<(lontano?.8:2.5))return;nanna=ora;const viste=new Set()
  scene.traverse(o=>{if(!(o.isMesh||o.isPoints)||!o.material)return;const sempre=o.userData.sempre
   for(const m of [].concat(o.material))if(m&&!viste.has(m)){viste.add(m);immagini(m);for(const k of TEX){const t=m[k];if(!t?.isTexture)continue;if(sempre){resta(t);continue}if(t.source.nanna&&!t.source.data||t.source.mai)continue
    if(!caricata(t)&&lontano){const e=o.matrixWorld.elements;if(Math.hypot(e[12]-camera.position.x,e[14]-camera.position.z)<lontano)continue}
    if(!addormenta(t,k,o.isSkinnedMesh,ora)&&!t.source.mai&&!libero())coda.push([t,k,o.isSkinnedMesh])}}})
 }
 return {cfg,attesa,conta,parallelo,gemelli,riposa(time){ora=time;riposa(80)},
  /** prima passata intera, dietro la schermata di caricamento: torna vero quando ciò che si vede è pronto */
  primo(time){ora=time;const K=.0028*Math.tan(camera.fov*Math.PI/360)/.51;for(const a of scene.children)guarda(a,a.visible,K);for(const [o,d] of attesa)if(d>=1000)attesa.delete(o);prepara(14);riposa(80);if(!parallelo)scalda(220);return !attesa.size},
  /** quanto si può aspettare al massimo dietro il caricamento */
  get pazienza(){return parallelo?14000:45000},
  /** per le prove: perché un oggetto è già in vista */
  perche(o){return [].concat(o.material).map(m=>({chiesto:chiesto(m,o),firma:firma(o),fatti:[...(fatti.get(m)||[])].join('/'),v:m.version,visto:visto.has(o.geometry),attesa:attesa.has(o),sempre:!!o.userData.sempre}))},
  /** tutto subito, senza aspettare: al primo caricamento e nei cambi di luogo */
  tutto(){scene.traverse(o=>{if(o.layers.mask===VIA&&!o.userData.contenitore)o.layers.mask=1})},
  giro(time,ms=2.5){
   ora=time;
   // chi è appena arrivato in scena (auto del traffico, passanti, oggetti) aspetta di essere pronto prima di mostrarsi
   if(arrivi.length){for(const a of arrivi){let p=a;while(p.parent)p=p.parent;if(p===scene)cfg.arrivo?.(a);if(p===scene)a.traverse(o=>{if((o.isMesh||o.isPoints)&&o.material&&!o.userData.sempre&&!o.userData.contenitore&&o.layers.mask!==VIA&&manca(o)){mette(o,false);if(attesa.size<600)attesa.set(o,5)}})}arrivi.length=0}
const K=.0028*cfg.dettaglio*Math.tan(camera.fov*Math.PI/360)/.51
   if(turno===0){radici=[];for(const a of scene.children){if(!a.visible)continue;if(a.children.length>12&&!a.isMesh)for(const b of a.children)radici.push(b);else radici.push(a)}}
   const passo=Math.ceil(radici.length/5);for(let i=turno*passo;i<Math.min(radici.length,(turno+1)*passo);i++){const o=radici[i];guarda(o,o.visible&&o.parent?.visible!==false,K)}
   turno=(turno+1)%5;gemelli.giro(time);prepara(ms);if(!parallelo)scalda(cfg.forte?220:1);pulisci();riposa()
  }}
}
const arrivi=[]
/** tiene nota di ogni oggetto aggiunto mentre si gioca */
export function sorveglia(){const f=T.Object3D.prototype.add;if(f.sorveglia)return;T.Object3D.prototype.add=function(...a){if(arrivi.length<4000)for(const o of a)if(o)arrivi.push(o);return f.apply(this,a)};T.Object3D.prototype.add.sorveglia=1}
/**
 * Posizioni a costo minimo: un oggetto ricalcola la sua matrice solo se si è mosso lui o chi lo porta.
 * Di ciò che è nascosto si aggiorna un sessantaquattresimo alla volta: torna esatto appena si rivede.
 */
export function risparmia(){
 const P=T.Object3D.prototype;if(P.updateMatrixWorld.risparmia)return
 let giro=0;const aggiungi=P.add
 // chi cambia genitore va ricalcolato anche se da parte sua è fermo
 P.add=function(...a){for(const o of a)if(o)o.matrixWorldNeedsUpdate=true;return aggiungi.apply(this,a)}
 const segna=(n,p,q,k)=>{n[0]=p.x;n[1]=p.y;n[2]=p.z;n[3]=q._x;n[4]=q._y;n[5]=q._z;n[6]=q._w;n[7]=k.x;n[8]=k.y;n[9]=k.z}
 // chi chiede la matrice a metà fotogramma (pose, mani, sportelli) lascia detto per quale posizione vale
 P.updateMatrix=function(){this.matrix.compose(this.position,this.quaternion,this.scale);if(this._fermo!==undefined)segna(this._fermo,this.position,this.quaternion,this.scale);this.matrixWorldNeedsUpdate=true}
 P.updateMatrixWorld=function(force){
  // «true» arriva solo da chi vuole tutto esatto subito, nascosti compresi; tra di noi si passa 1
  const su=this.parent;if(force===true)force=2
  if(su===null)giro++
  else if(!this.visible&&force!==2){
   if(this._visto===true&&(giro+this.id&63)!==0){if(force)this.matrixWorldNeedsUpdate=true;return}
   this._visto=true;force=2
  }
  if(this.matrixAutoUpdate||this._fermo!==undefined){
   if(this.isBone){this.matrix.compose(this.position,this.quaternion,this.scale);this.matrixWorldNeedsUpdate=true}
   else{
    const p=this.position,q=this.quaternion,k=this.scale,f=this._fermo
    if(f===undefined||f[0]!==p.x||f[1]!==p.y||f[2]!==p.z||f[3]!==q._x||f[4]!==q._y||f[5]!==q._z||f[6]!==q._w||f[7]!==k.x||f[8]!==k.y||f[9]!==k.z){
     segna(f===undefined?this._fermo=new Array(10):f,p,q,k)
     this.matrix.compose(p,q,k);this.matrixWorldNeedsUpdate=true
    }
   }
  }
  if(this.matrixWorldNeedsUpdate||force){
   if(this.matrixWorldAutoUpdate===true){if(su===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(su.matrixWorld,this.matrix)}
   this.matrixWorldNeedsUpdate=false;if(!force)force=1
  }
  const c=this.children;for(let i=0,l=c.length;i<l;i++)c[i].updateMatrixWorld(force)
 }
 P.updateMatrixWorld.risparmia=1
}
/** qualità che si adatta da sola: misura i fotogrammi e regola nitidezza della scena e dettagli lontani */
export function regola(cfg,applica,dettagli){
 let mezza=0,ultimo=0,media=16.7,t=0,buono=0,scala=1,det=1,tetto=1,prima=0,fermo=0,giri=0;const F=new Float32Array(48).fill(16.7)
 return {/** vero se il computer fatica: le ombre si ridisegnano un fotogramma sì e uno no */get fatica(){return performance.now()<mezza},
 /** ogni quanti fotogrammi rifare specchi e pavimento lucido: 1 se va tutto liscio, 2 se fatica, 4 se arranca (Firefox nelle sale grandi) */
 get peso(){return performance.now()>=mezza?1:media>27?4:2},
 get stato(){return {fps:Math.round(1000/media),scala:+scala.toFixed(2),det:+det.toFixed(2)}},
  passo(cpu,attivo){
   const n=performance.now(),k=16.7/Math.max(16.7,ritmo.ms),d=(n-ultimo)*k;ultimo=n;cpu*=k;if(d>220||!attivo){t=n+900;return}
   // conta il ritmo normale (6 fotogrammi su 10), non il singolo scatto di un caricamento
   F[giri++%48]=d;if(giri%8===0)media=Float32Array.from(F).sort()[29];if(media>20.5)mezza=n+20000;if(n<t)return
   if(media>18.6){buono=0;t=n+900
    const lento=cpu>media*.72
    if(!lento&&scala>.6){scala=Math.max(.6,scala-(media>30?.16:.08));tetto=Math.min(tetto,scala+.08);applica(scala)}
    else if(det<2.6){det=Math.min(2.6,det*1.22);dettagli(det)}
    else if(scala>.6){scala=Math.max(.6,scala-.1);applica(scala)}
   }else if(media<17.2){if(++buono>(media<14?90:240)){buono=0;t=n+700;if(scala<1&&scala<tetto-.001&&(scala<.85||det<1.3)){scala=Math.min(1,tetto,scala+.08);applica(scala)}else if(det>1){det=Math.max(1,det/1.2);dettagli(det)}else if(scala<1&&scala<tetto-.001){scala=Math.min(1,tetto,scala+.06);applica(scala)}else if(++fermo>4){fermo=0;tetto=1}}}else buono=0
  }}
}
