// Boschi, cespugli, massi ed erba della campagna. Alberi generati con ez-tree (MIT, Daniel Greenheck).
// Vicino si vede l'albero vero in 3D; lontano la sua sagoma, fotografata dal modello all'avvio.
import {PC} from './qualita.js'
import * as T from 'three'
import {seeded} from './geo.js'
import {glb} from './draco.js'
import {file,leafFile,model,std} from './landkit.js'
import {alVento,chioma} from './meteo.js'
import {Tree} from './vendor/eztree/tree.js'
import {quercia} from './movimenti/quercia.js'
import {pino} from './movimenti/pino.js'
import {ulivo} from './movimenti/ulivo.js'
import {cespuglio} from './dola_cespugli.js'
import TreeOptions from './vendor/eztree/options.js'
import {hill,roadAt,plants,fbm,LAKE,VILLAGE,FLATS,EDGE,alKart} from './hills.js'

const UP={direction:{x:0,y:1,z:0}}
const PINE={type:'evergreen',bark:{type:'pine'},branch:{levels:1,angle:{1:108},children:{0:64},force:{...UP,strength:-.003},gnarliness:{0:.05,1:.08},length:{0:50,1:21},radius:{0:1,1:.3},sections:{0:7,1:4},segments:{0:7,1:3},start:{1:.2},taper:{0:.7,1:.7},twist:{0:0,1:0}},leaves:{type:'pine',billboard:'double',angle:39,count:17,start:.06,size:2.5,sizeVariance:.25}}
export const OAK={type:'deciduous',bark:{type:'oak',textureScale:{x:1,y:6}},branch:{levels:3,angle:{1:54,2:58,3:32},children:{0:6,1:4,2:3},force:{...UP,strength:-.01},gnarliness:{0:.03,1:-.1,2:-.15,3:.09},length:{0:33,1:12,2:12.4,3:7.2},radius:{0:1.4,1:.9,2:.69,3:1.1},sections:{0:7,1:4,2:3,3:1},segments:{0:7,1:4,2:3,3:3},start:{1:.4,2:.06,3:.12},taper:{0:.73,1:.42,2:.69,3:.75},twist:{0:-.23,1:.42,2:0,3:0}},leaves:{type:'oak',billboard:'double',angle:42,count:13,start:.1,size:3.6,sizeVariance:.6}}
export const make=(o,x)=>{const j=structuredClone(o);for(const [k,v] of Object.entries(x)){let q=j;const p=k.split('.');for(const n of p.slice(0,-1))q=q[n];q[p.at(-1)]=v}return j}
// h = altezza in metri, color = tinta delle foglie; id = numero in plants.k quando non è la posizione in lista (5 e 6 sono i sassi); fatto = albero leggero disegnato da Qwen
const KINDS=[
 {o:make(PINE,{seed:13977}),h:15,bark:'pine',leaf:'pine',color:0xa9b98f},
 {o:OAK,fatto:quercia,h:10.5,bark:'oak',leaf:'oak',color:0xa8b878},
 {o:make(OAK,{seed:4411,'branch.length.0':40,'branch.angle.1':40,'branch.children.0':7,'leaves.size':3.2}),h:11.5,bark:'oak',leaf:'ash',color:0xb4c07c},
 {o:make(PINE,{seed:77,'branch.children.0':96,'branch.length.1':7.5,'branch.angle.1':48,'branch.start.1':.05,'leaves.size':2.6,'leaves.count':9}),h:11,bark:'pine',leaf:'pine',color:0x71875c},
 {o:make(OAK,{seed:812,'branch.levels':2,'branch.length.0':.6,'branch.length.1':9,'branch.length.2':7,'branch.children.0':7,'branch.children.1':5,'branch.start.1':.1,'branch.angle.1':42,'branch.radius.0':.6,'leaves.count':12,'leaves.size':2.6}),h:1.5,bark:'oak',leaf:'ash',color:0x98a868},
 {id:7,fatto:pino,h:12,bark:'pine',leaf:'pine',color:0x8fa66c},
 {id:8,fatto:ulivo,h:5.2,bark:'oak',leaf:'ash',color:0xa3ae92}
],COLONNA=Object.fromEntries(KINDS.map((K,c)=>[K.id??c,c]))
// quanto si piega la cima (m), quanto tremano le foglie (m), con che ritmo: il pino è rigido, il frassino leggero, il cipresso oscilla tutto
const ELASTICO=[[.5,.02,1.1],[.18,.045,1.7],[.38,.08,2.7],[.75,.016,.8],[.07,.045,3.2],[.3,.02,1.2],[.12,.05,2.3]]
// distanza a cui si passa al modello vero e numero massimo di modelli veri, per tipo (vedi hills.js: plants.k)
const NEAR=[70,70,70,85,55,170,170,95,60].map(v=>v*PC.verde),CAP=[150,110,110,40,90,90,90,90,90]
// le foglie hanno la stessa luce sui due lati
const twoSided=q=>{q.fragmentShader=q.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(!gl_FrontFacing)normal=-normal;')}

/** fotografa ogni albero di lato e restituisce una texture con le sagome affiancate */
function portraits(renderer,bake){
 const W=256,rt=new T.WebGLRenderTarget(W,W,{samples:4}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,0,-50,50),px=new Uint8Array(W*W*4),all=new Uint8Array(W*bake.length*W*4)
 const old=renderer.getRenderTarget(),color=new T.Color(),alpha=renderer.getClearAlpha();renderer.getClearColor(color)
 scene.add(new T.HemisphereLight(0xffffff,0x4a4a44,2.6))
 bake.forEach(({geo,mats},k)=>{
  const K=KINDS[k],g=geo.map((q,i)=>new T.Mesh(q,new T.MeshLambertMaterial({map:mats[i].map,color:mats[i].color,alphaTest:i?.35:0,side:T.DoubleSide})));scene.add(...g)
  Object.assign(cam,{left:-K.w,right:K.w,top:K.top,bottom:-.1});cam.position.set(0,0,20);cam.updateProjectionMatrix()
  renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,W,px);scene.remove(...g)
  // da lineare a sRGB, con il colore medio oltre il bordo così le foglie non hanno aloni scuri
  const sum=[0,0,0];let n=1;for(let i=0;i<px.length;i+=4)if(px[i+3]>200){for(let c=0;c<3;c++)sum[c]+=px[i+c];n++}
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,o=(y*W*bake.length+k*W+x)*4,a=px[i+3]/255;for(let c=0;c<3;c++)all[o+c]=Math.min(255,255*Math.pow((px[i+c]+sum[c]/n*(1-a))/255,1/2.2));all[o+3]=px[i+3]}
 })
 renderer.setRenderTarget(old);renderer.setClearColor(color,alpha);rt.dispose()
 const t=new T.DataTexture(all,W*bake.length,W);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true
 return t
}
/** alberi lontani: tre piani incrociati per albero, divisi in zone */
function silhouettes(group,tex){
 const n=KINDS.length,mat=std({map:tex,roughness:.9,alphaTest:.3,alphaToCoverage:true,side:T.DoubleSide,color:0xd8d8d8}),far=[]
 mat.onBeforeCompile=q=>{
  // la luce e la neve cadono su una chioma tonda, non su tre cartoni piatti: sopra bianca, sotto verde come da vicino
  q.vertexShader='attribute float kind,nearD;\nvarying vec4 vChioma;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x+kind)/'+n+'.,uv.y);').replace('#include <project_vertex>','#include <project_vertex>\nvChioma=vec4((modelViewMatrix*instanceMatrix*vec4(0.,.56,0.,1.)).xyz,length(instanceMatrix[1].xyz)*.46);\nif(distance((instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz)<nearD)gl_Position=vec4(0.,0.,2.,0.);')
  twoSided(q)
  q.fragmentShader='varying vec4 vChioma;\n'+q.fragmentShader.replace('#include <normal_fragment_maps>','{vec3 r=(-vViewPosition-vChioma.xyz)/vChioma.w;float l=dot(diffuseColor.rgb,vec3(.3,.6,.1));normal=normalize(vec3(r.x*.75,r.y*1.05+.34+(l-.1)*1.6,.5));}\n#include <normal_fragment_maps>')
 }
 const base=new T.BufferGeometry(),p=[],u=[],N=[],ix=[]
 for(let i=0;i<3;i++){
  const a=i*Math.PI/3,c=Math.cos(a),s=Math.sin(a),b=p.length/3
  for(const [x,y] of [[-1,0],[1,0],[1,1],[-1,1]]){p.push(x*c,y,x*s);u.push((x+1)/2*.99+.005,y*.995);const v=new T.Vector3(x*c*.7,.35+y*.5,x*s*.7).normalize();N.push(v.x,v.y,v.z)}
  ix.push(b,b+1,b+2,b,b+2,b+3)
 }
 base.setAttribute('position',new T.Float32BufferAttribute(p,3));base.setAttribute('uv',new T.Float32BufferAttribute(u,2));base.setAttribute('normal',new T.Float32BufferAttribute(N,3));base.setIndex(ix)
 const zones=new Map(),m4=new T.Matrix4(),col=new T.Color()
 for(const q of plants)if(q.k in COLONNA){const z=Math.floor(q.x/310)+','+Math.floor(q.z/310);(zones.get(z)||zones.set(z,[]).get(z)).push(q)}
 for(const list of zones.values()){
  const g=base.clone(),m=new T.InstancedMesh(g,mat,list.length)
  g.setAttribute('kind',new T.InstancedBufferAttribute(new Float32Array(list.map(q=>COLONNA[q.k])),1));g.setAttribute('nearD',new T.InstancedBufferAttribute(new Float32Array(list.map(q=>NEAR[q.k]-2)),1))
  list.forEach((q,i)=>{const K=KINDS[COLONNA[q.k]];m.setMatrixAt(i,m4.copy(q.m).multiply(new T.Matrix4().makeScale(K.w,K.top,K.w)));m.setColorAt(i,col.setScalar(.82+(q.a%1)*.3))})
  m.computeBoundingSphere();m.userData.noAO=true;group.add(m);far.push(m)
 }
 return far
}
export function woods(group,renderer){
 const loader=new T.TextureLoader(),wait=[],near=[],bake=[],d=new T.Object3D();let last=null,far=[]
 const pic=(u,m,rep)=>new Promise(ok=>loader.load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;m.map=t;m.needsUpdate=true;ok()},undefined,ok))
 KINDS.forEach((K,c)=>{
  const k=K.id??c;let geo,med=false;if(!K.fatto){const opt=new TreeOptions();opt.copy(K.o);const t=new Tree(opt);t.generate();geo=[t.branchesMesh.geometry,t.leavesMesh.geometry]}
  // gli alberi leggeri di Qwen: 1300-1600 triangoli invece di 10 mila, con la corteccia e le foglie fotografate
  if(K.fatto){const q=K.fatto(7);geo=[q.legno,q.foglie].map(o=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(o.u,2));g.setIndex(o.i);return g})}
  if(k===4){
   const {legno,foglie}=cespuglio(0,0),candidate=[legno,foglie]
   const peso=gs=>gs.reduce((n,g)=>n+(g.index?g.index.count:g.attributes.position.count),0)
   if(peso(candidate)<peso(geo)){geo.forEach(g=>g.dispose());geo=candidate;med=true}
   else candidate.forEach(g=>g.dispose())
  }
  geo[1].computeBoundingBox();const s=K.h/geo[1].boundingBox.max.y
  for(const g of geo)g.scale(s,s,s)
  // normali della chioma verso l'esterno: ombre morbide invece di tante foglie piatte
  const P=geo[1].attributes.position,N=geo[1].attributes.normal,cy=K.h*(k===0||k===3?.35:k===7?.72:.55),v=new T.Vector3()
  for(let i=0;i<P.count;i++){v.set(P.getX(i),(P.getY(i)-cy)*.6+K.h*.16,P.getZ(i)).normalize();N.setXYZ(i,v.x,v.y,v.z)}
  geo[1].computeBoundingBox();const {min,max}=geo[1].boundingBox;K.w=Math.max(-min.x,-min.z,max.x,max.z);K.top=max.y
  const bark=std({roughness:.95,color:0xb0a89c}),leaf=std({roughness:.8,color:K.color,side:T.DoubleSide,alphaTest:.35,alphaToCoverage:true}),mats=[bark,leaf]
  leaf.onBeforeCompile=twoSided;const elastica=[...ELASTICO[c],K.h];chioma(bark,elastica,false);chioma(leaf,elastica,true)
  if(med){
   // i vertici del cespuglio portano solo le ombre in grigio: il verde e le foglie vengono dal materiale, come per gli alberi
   bark.vertexColors=leaf.vertexColors=true;bark.color.setHex(0x9a7f66);leaf.color.setHex(0xdcecb4)
  }
  wait.push(pic(file('corteccia_'+K.bark),bark,true),pic(leafFile('foglie_'+K.leaf),leaf))
  near[k]=geo.map((g,i)=>{const m=new T.InstancedMesh(g,mats[i],CAP[k]);m.frustumCulled=false;m.castShadow=!med||i===1;m.receiveShadow=!i;m.count=0;m.visible=false;m.userData.noAO=!!i;group.add(m);return m})
  bake.push({geo,mats})
 })
 for(const [k,n] of [[5,'rock_07'],[6,'rock_09']])glb.load(model(n),s=>{s.scene.updateMatrixWorld(true);s.scene.traverse(o=>{if(!o.isMesh)return;const m=new T.InstancedMesh(o.geometry.clone().applyMatrix4(o.matrixWorld),o.material,CAP[k]);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;near[k]=[m]});if(near[k])group.add(near[k][0]);last=null})
 // piante a celle, per trovare subito quelle vicine
 const cells=new Map(),C=64
 for(const p of plants){d.position.set(p.x,p.y,p.z);d.rotation.set(0,p.a,0);d.scale.set(p.s,p.s,p.s);d.updateMatrix();p.m=d.matrix.clone();const q=Math.floor(p.x/C)+','+Math.floor(p.z/C);(cells.get(q)||cells.set(q,[]).get(q)).push(p)}
 Promise.all(wait).then(()=>{far=silhouettes(group,portraits(renderer,bake));last=null})
 return (cam,on)=>{
  const p=cam.position;for(const m of far)m.visible=on||m.boundingSphere.center.distanceTo(p)<900
  if(last&&Math.hypot(last[0]-p.x,last[1]-p.z)<2.5)return
  last=[p.x,p.z];const lists=NEAR.map(()=>[]),n=Math.floor(p.x/C),q=Math.floor(p.z/C)
  for(let i=-3;i<4;i++)for(let j=-3;j<4;j++)for(const t of cells.get((n+i)+','+(q+j))||[]){const e=Math.hypot(t.x-p.x,t.z-p.z);if(e<NEAR[t.k])lists[t.k].push([e,t])}
  lists.forEach((l,k)=>{
   if(!near[k])return
   l.sort((a,b)=>a[0]-b[0]);l.length=Math.min(l.length,CAP[k])
   for(const m of near[k]){l.forEach(([,t],i)=>m.setMatrixAt(i,t.m));m.count=l.length;m.visible=l.length>0;m.instanceMatrix.needsUpdate=true}
  })
 }
}

/** ciuffi d'erba entro 40 m dalla telecamera, a piastrelle di 8 m riusate */
export function grass(group){
 const r=seeded(31),p=[],c=[],N=[],TILE=8,PER=110,RANGE=5
 for(let i=0;i<9;i++){
  const a=r()*6.28,x=(r()-.5)*.5,z=(r()-.5)*.5,h=.16+r()*.2,w=.013+r()*.01,b=(r()-.5)*.16,cx=Math.cos(a)*w,cz=Math.sin(a)*w,dx=-Math.sin(a)*b,dz=Math.cos(a)*b
  const A=[x-cx,0,z-cz],B=[x+cx,0,z+cz],Q=[x+cx*.7+dx*.3,h*.55,z+cz*.7+dz*.3],R=[x-cx*.7+dx*.3,h*.55,z-cz*.7+dz*.3],E=[x+dx,h,z+dz]
  for(const q of [A,B,Q,A,Q,R,R,Q,E]){p.push(...q);const k=q[1]/h,t=.45+k*.75;c.push(.16*t+.05*k,.23*t+.03*k,.055*t);N.push(0,1,0)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3))
 const mat=std({vertexColors:true,side:T.DoubleSide,roughness:.8})
 mat.onBeforeCompile=twoSided;alVento(mat,'vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);float f=position.y*position.y,g=raffica(o.xz);vec2 w=vD*(g*1.9+sin(vT*2.6+o.x*.9+o.z*.6)*(.12+.8*g))*f;transformed+=inLocale(vec3(w.x,0.,w.y),instanceMatrix);transformed*=smoothstep(41.,26.,distance(o.xyz,cameraPosition));')
 const pool=[],live=new Map(),d=new T.Object3D()
 return (cam,on)=>{
  const u=Math.floor(cam.position.x/TILE),v=Math.floor(cam.position.z/TILE)
  for(const [k,m] of live){const [i,j]=m.userData.at;if(!on||Math.max(Math.abs(i-u),Math.abs(j-v))>RANGE){m.visible=false;pool.push(m);live.delete(k)}}
  if(!on)return
  let made=0
  for(let i=u-RANGE;i<=u+RANGE;i++)for(let j=v-RANGE;j<=v+RANGE;j++){
   const k=i+','+j;if(live.has(k)||made>5)continue
   let m=pool.pop();if(!m){m=new T.InstancedMesh(g,mat,PER);m.receiveShadow=true;m.userData.noAO=true;group.add(m)}
   m.userData.at=[i,j];live.set(k,m);made++
   const q=seeded((i*7919+j*104729)>>>0);q();q();let n=0
   for(let t=0;t<PER;t++){
    const x=(i+q())*TILE,z=(j+q())*TILE,s=.7+q()*1.1,a=q()*6.28,o=roadAt(x,z)
    if(x>EDGE-1||o&&o.d<8||Math.hypot(x-LAKE.x,z-LAKE.z)<LAKE.r+7||x>VILLAGE.x0&&x<VILLAGE.x1&&Math.abs(z-VILLAGE.z)<16||alKart(x,z,1)||FLATS.slice(1).some(f=>Math.abs(x-f[0])<f[2]&&Math.abs(z-f[1])<f[3])||fbm(x*.05,z*.05)<.36)continue
    const y=hill(x,z);if(Math.abs(hill(x+1,z)-y)+Math.abs(hill(x,z+1)-y)>.85)continue
    d.position.set(x,y-.02,z);d.rotation.y=a;d.scale.set(s,s*(fbm(x*.011+3,z*.011+80)>.55?.7:1),s);d.updateMatrix();m.setMatrixAt(n++,d.matrix)
   }
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.boundingSphere=new T.Sphere(new T.Vector3((i+.5)*TILE,hill((i+.5)*TILE,(j+.5)*TILE),(j+.5)*TILE),TILE)
  }
 }
}
