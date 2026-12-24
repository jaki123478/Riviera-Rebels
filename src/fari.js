// Luci delle auto: la superficie vera del fanale si illumina, seguendo la forma della carrozzeria.
// Le posizioni sono misurate modello per modello: [x, y, mezza larghezza, mezza altezza] davanti e dietro, in metri.
import * as T from 'three'
import {glowMap} from './geo.js'
import {STRADA} from './strada.js'
const AT={
 458:[[.7,.64,.11,.12],[.78,.885,.09,.085]],aventador:[[.68,.58,.17,.08],[.7,.78,.18,.055]],agera:[[.72,.57,.2,.08],[.7,.72,.11,.045]],
 miata:[[.51,.54,.15,.035],[.53,.66,.18,.065]],p930:[[.62,.67,.115,.115],[.58,.55,.16,.045]],m3gtr:[[.59,.54,.17,.055],[.53,.73,.18,.065]],
 sc300:[[.66,.6,.14,.05],[.52,.7,.27,.045]],delta:[[.52,.66,.13,.065],[.66,.7,.095,.12]],r34:[[.55,.64,.18,.06],[.53,.83,.21,.1]],
 rx7:[[.61,.52,.14,.055],[.62,.75,.16,.055]],nsx:[[.61,.41,.16,.03],[.5,.74,.23,.055]],testarossa:[[.51,.365,.16,.055],[.69,.6,.21,.085]],
 s14:[[.52,.61,.24,.05],[.45,.77,.28,.045]],urus:[[.68,.9,.18,.065],[.66,1.07,.24,.04]],xj220:[[.72,.39,.1,.035],[.67,.62,.13,.065]],
 gallardo:[[.7,.58,.14,.1],[.61,.78,.17,.06]],gtr:[[.66,.62,.14,.1],[.58,.735,.22,.11]],sian:[[.83,.56,.08,.09],[.62,.73,.26,.045]],
 laferrari:[[.74,.62,.16,.08],[.735,.72,.1,.1]],huayra:[[.72,.6,.12,.09],[.77,.77,.13,.1]],jesko:[[.74,.6,.12,.1],[.75,.745,.17,.05]],f812:[[.77,.71,.12,.1],[.7,.8,.16,.08]],
 pista:[[.73,.6,.15,.09],[.72,.8,.1,.09]],chiron:[[.7,.62,.2,.05],[.6,.71,.38,.06]],p1:[[.7,.58,.17,.07],[.71,.68,.21,.13]],gt3:[[.77,.55,.2,.035],[.65,.59,.1,.05]],gt3rs:[[.7,.68,.11,.11],[.58,.73,.2,.04]],gt500:[[.73,.7,.17,.045],[.6,.81,.15,.075]],
 fastback:[[.72,.69,.09,.09],[.57,.635,.145,.075]],porsche:[[.63,.635,.11,.12],[.55,.645,.2,.04]],pol_giulietta:[[.64,.72,.14,.085],[.62,.88,.18,.085]],pol_carabinieri:[[.64,.72,.14,.085],[.62,.88,.18,.085]],
 punto:[[.52,.6,.19,.055],[.655,.95,.08,.2]],mercedes_e:[[.6,.67,.2,.07],[.57,.72,.18,.09]],cinquecento:[[.42,.57,.09,.09],[.46,.5,.05,.095]],
 audiq7:[[.7,.91,.18,.055],[.64,1.05,.24,.075]],m3e30:[[.5,.625,.19,.085],[.53,.69,.25,.08]],sprinter:[[.7,.8,.12,.14],[.745,.9,.08,.25]],
 logan:[[.6,.71,.18,.075],[.74,.84,.07,.13]],evoque:[[.65,.97,.17,.06],[.67,1.06,.08,.065]],mustang:[[.71,.64,.095,.095],[.57,.67,.16,.08]],
 classeg:[[.64,.88,.11,.11],[.69,.69,.13,.05]],e36:[[.49,.57,.16,.05],[.56,.735,.16,.085]],dodge:[[.67,.715,.18,.075],[.43,.81,.43,.055]],
 audir8:[[.62,.6,.18,.05],[.6,.74,.24,.05]],bmw:[[.62,.68,.15,.06],[.62,.8,.16,.07]]
}
for(const k in STRADA)AT[k]=STRADA[k].f
const cache={}
let map=null
const halo=(r,g,b)=>new T.SpriteMaterial({map:map??=glowMap(),color:new T.Color(r,g,b),blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,fog:false})
/** La pelle luminosa: i triangoli della carrozzeria attorno al fanale, spostati di pochi millimetri verso l'esterno */
function skins(root,kind){
 const inv=root.matrixWorld.clone().invert(),M=new T.Matrix4(),N=new T.Matrix3(),p=[0,1,2].map(()=>new T.Vector3()),n=new T.Vector3(),e=new T.Vector3(),parts=[],box=new T.Box3()
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||!o.geometry?.attributes.position||o.material?.isMeshBasicMaterial||o.material?.isShaderMaterial||/^wheel|^rim|^asse|contatto|livrea/i.test(o.name+'')||/^wheel|^asse/i.test(o.parent.name))return;for(let q=o;q&&q!==root;q=q.parent)if(q.userData.seat||q.userData.fill||q.userData.noAO)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld));parts.push([o,b]);box.union(b)})
 if(box.isEmpty()||box.max.z-box.min.z<2.2)return null
 const out={},L=AT[kind]||[[box.max.x*.68,.64,.13,.06],[box.max.x*.68,.74,.14,.06]]
 for(const [k,s,[X,Y,W,H]] of [['f',-1,L[0]],['r',1,L[1]]]){
  const mx=W*1.35+.04,my=H*1.35+.04,tri=[];let far=-1e9
  const edge=s<0?-box.min.z:box.max.z
  for(const [o,b] of parts){
   if((s<0?-b.min.z:b.max.z)<edge-1.1||b.max.y<Y-my||b.min.y>Y+my)continue
   M.multiplyMatrices(inv,o.matrixWorld);N.getNormalMatrix(M);const g=o.geometry,P=g.attributes.position,Q=g.attributes.normal,ix=g.index,c=ix?ix.count:P.count,lens=o.material.userData?.role==='lens'||/light|lamp|fanale|faro|lens|lente|phare|hlgl|hlmat|tlgl|glass_red|r_glass/i.test(o.material.name)?1:0
   for(let i=0;i<c;i+=3){
    const id=[0,1,2].map(j=>ix?ix.getX(i+j):i+j);for(let j=0;j<3;j++)p[j].fromBufferAttribute(P,id[j]).applyMatrix4(M)
    const z=Math.max(p[0].z*s,p[1].z*s,p[2].z*s);if(z<edge-1.1||Math.max(p[0].y,p[1].y,p[2].y)<Y-my||Math.min(p[0].y,p[1].y,p[2].y)>Y+my)continue
    const xs=p.map(q=>q.x),lo=Math.min(...xs),hi=Math.max(...xs);if(!(hi>X-mx&&lo<X+mx||lo<-(X-mx)&&hi>-(X+mx)))continue
    if(Q){n.set(0,0,0);for(const j of id)n.add(e.fromBufferAttribute(Q,j));n.applyMatrix3(N).normalize()}else n.subVectors(p[1],p[0]).cross(e.subVectors(p[2],p[0])).normalize()
    if(n.z*s<.06&&!lens)continue
    for(const q of p)if(Math.abs(Math.abs(q.x)-X)<W&&Math.abs(q.y-Y)<H)far=Math.max(far,q.z*s)
    tri.push([p.map(q=>[q.x+n.x*.004,q.y+n.y*.004,q.z+n.z*.004]),lens,z])
   }
  }
  if(far<-1e8)for(const t of tri)far=Math.max(far,t[2])
  const good=tri.filter(t=>t[2]>far-.5),some=good.some(t=>t[1]),pos=[],K=[]
  for(const t of good)for(const q of t[0]){pos.push(...q);K.push(t[1]||!some?1:.07)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aK',new T.Float32BufferAttribute(K,1));g.computeBoundingSphere()
  out[k]={g,at:[X,Y,(far>-1e8?far:edge)*s],m:[X,Y,W,H]}
 }
 return out
}
const VS='attribute float aK;varying vec3 vP;varying float vK;void main(){vP=position;vK=aK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const FS=`uniform vec4 uM;uniform vec3 uC;uniform float uI,uRib;varying vec3 vP;varying float vK;
void main(){vec2 p=vec2((abs(vP.x)-uM.x)/uM.z,(vP.y-uM.y)/uM.w);vec2 q=p*p;float d=pow(q.x*q.x+q.y*q.y,.25);
 float body=(1.-smoothstep(.78,1.12,d))*vK,core=exp(-(q.x*2.6+q.y*2.2))*vK,rim=exp(-dot(p,p)*1.1)*.05;
 float rib=mix(1.,.8+.2*sin(vP.x*230.)*sin(vP.y*230.),uRib);
 gl_FragColor=vec4(uC*(body*.62*rib+core*.6+rim)*uI,1.);}`
const skin=(m,c,rib)=>new T.ShaderMaterial({uniforms:{uM:{value:new T.Vector4(...m)},uC:{value:new T.Color(...c)},uI:{value:0},uRib:{value:rib}},vertexShader:VS,fragmentShader:FS,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide})
/** Accende un'auto. set({head,tail,brake}): head e tail 0..1, brake vero/falso. at: posizione dei fanali appena il modello è pronto */
export function lamps(root,kind){
 const g=new T.Group(),S=[];g.userData.noAO=true;root.add(g);let at=null,tries=0,F=null,R=null
 const build=()=>{
  if(tries++%10)return;const p=root.position.clone(),q=root.quaternion.clone(),s=root.scale.clone(),up=root.parent;root.position.set(0,0,0);root.quaternion.identity();root.scale.setScalar(1);if(up)up.remove(root)
  // le luci stanno sulla carrozzeria e si muovono con le molle: ferme sull'auto si staccherebbero dai fanali in frenata
  let corpo=null;root.traverse(o=>{if(!corpo&&o.userData.molle)corpo=o});if(corpo)corpo.rotation.set(0,0,0);root.updateMatrixWorld(true);if(corpo&&g.parent!==corpo){corpo.updateWorldMatrix(true,false);g.matrix.copy(corpo.matrixWorld).invert().multiply(root.matrixWorld);g.matrix.decompose(g.position,g.quaternion,g.scale);corpo.add(g)}
  const l=cache[kind]||skins(root,kind);if(up)up.add(root);root.position.copy(p);root.quaternion.copy(q);root.scale.copy(s);root.updateMatrixWorld(true);if(!l)return
  cache[kind]=l;at={f:l.f.at,r:l.r.at}
  for(const k of ['f','r']){
   const m=skin(l[k].m,k==='f'?[2.6,2.5,2.25]:[1.5,.035,.02],k==='f'?0:1),o=new T.Mesh(l[k].g,m);o.userData.noAO=true;o.userData.nodent=true;o.renderOrder=3;o.visible=false;g.add(o);if(k==='f')F=o;else R=o
   const h=halo(...(k==='f'?[1,.94,.8]:[.75,.03,.02]));for(const x of [-1,1]){const c=new T.Sprite(h);c.userData.noAO=true;c.userData.k=k;c.position.set(x*at[k][0],at[k][1],at[k][2]+(k==='f'?-.07:.06));c.visible=false;g.add(c);S.push(c)}
  }
 }
 return {get at(){return at},set({head:h=0,tail:t=0,brake=false}){
  if(!at){build();if(!at)return}
  const r=brake?1:t*.42;F.visible=h>.02;R.visible=r>.02;F.material.uniforms.uI.value=h;R.material.uniforms.uI.value=r
  for(const q of S){const f=q.userData.k==='f',v=f?h*.5:r*.26;q.visible=v>.02;q.material.opacity=v;q.scale.setScalar(f?.62:brake?.5:.36)}
 }}
}
