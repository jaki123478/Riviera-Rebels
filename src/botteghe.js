// Botteghe al piano terra dei palazzi: facciate vere in rilievo (fronti.js) vicino a chi guarda, parete dipinta dallo shader da lontano.
// Tutte le facciate usano una sola immagine e pochi materiali: ogni modello è una InstancedMesh, il vetro è uno solo per tutti.
import * as T from 'three'
import {cityGlow} from './light.js'
import {materiali,fronte} from './fronti.js'
import {pane} from './cantiere.js'

/** larghezze dei due modelli di facciata, altezza di posa e distanza a cui diventano vere */
export const LARGA=9.4,STRETTA=6,BASE=.265,ALTA=1.04,VICINO=88,DENTRO=42
const V=0x203f39,N=0x26282c,B=0x6b2b22,Z=0x23365a,P=0xf0e8d8,O=0x5a4a2a,G=0x4b2436,A=0x2b5d63
/** nome, stile, colore, merce in vetrina, tenda */
export const TIPI=[
 ['ABBIGLIAMENTO','classico',V,'abiti',1],['PANETTERIA','legno',B,'pane',1],['OTTICA VISTA','acciaio',N,'ottica',0],['LIBRERIA','legno',V,'libri',1],
 ['FIORI','classico',A,'fiori',1],['CALZATURE','marmo',Z,'scarpe',1],['FARMACIA','moderno',P,'farmacia',0],['ENOTECA','legno',G,'vino',1],
 ['ELETTRONICA','acciaio',N,'elettronica',0],['GELATERIA','classico',Z,'gelato',1],['SARTORIA CONTI','marmo',N,'abiti',0],['PASTICCERIA','classico',G,'pane',1],
 ['CARTOLERIA','acciaio',A,'libri',1],['ERBORISTERIA','classico',V,'farmacia',1],['BOTTEGA DEL CUOIO','legno',O,'scarpe',0],['TELEFONIA','moderno',P,'elettronica',0],
 ['VINI E OLI','marmo',V,'vino',1],['IL GIARDINO','legno',B,'fiori',1],['BOUTIQUE LEVANTE','moderno',P,'abiti',1],['GRANITE E GELATI','acciaio',Z,'gelato',1]
]
/** modelli stretti per gli avanzi di facciata */
export const PICCOLI=[['EDICOLA','classico',V,'libri',1],['FIORAIO','legno',B,'fiori',1],['PROFUMI','marmo',N,'farmacia',0],['OCCHIALI','acciaio',Z,'ottica',1]]
const TUTTI=[...TIPI.map(t=>[...t,LARGA]),...PICCOLI.map(t=>[...t,STRETTA])]
/** divide un lato libero in negozi: [centro, larghezza, modello] */
export function dividi(a,b,seme){
 const L=b-a;if(L<3.6)return [];const n=Math.max(1,Math.round(L/9.5)),w=L/n
 return Array.from({length:n},(_,i)=>{const k=Math.abs(seme+i*7)%997;return [a+w*(i+.5),w,w<7.6?TIPI.length+k%PICCOLI.length:k%TIPI.length]})
}

/** immagine unica: ogni disegno finisce in un riquadro, con il bordo allargato per non sporcarsi da lontano */
function raccolta(){
 const W=2048,box=new Map(),list=[]
 return {
  box,
  metti(map,lim){if(box.has(map))return box.get(map);const i=map.image,k=Math.min(1,lim/i.width),q={i,w:Math.round(i.width*k),h:Math.round(i.height*k)};box.set(map,q);list.push(q);return q},
  chiudi(){
   list.sort((a,b)=>b.h-a.h);const pad=6;let x=16,y=0,riga=16
   for(const q of list){if(x+q.w+pad*2>W){x=0;y+=riga;riga=0}q.x=x+pad;q.y=y+pad;x+=q.w+pad*2;riga=Math.max(riga,q.h+pad*2)}
   const H=Math.ceil((y+riga)/64)*64,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,16,16)
   for(const q of list){g.drawImage(q.i,q.x-pad,q.y-pad,q.w+pad*2,q.h+pad*2);g.clearRect(q.x,q.y,q.w,q.h);g.drawImage(q.i,q.x,q.y,q.w,q.h)}
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.flipY=false
   for(const q of list)q.uv=[(q.x+.5)/W,(q.y+q.h-.5)/H,(q.w-1)/W,-(q.h-1)/H]
   t.userData.bianco=[8/W,8/H];return t
  }
 }
}
const occhio={value:new T.Vector3(0,0,0)}
/** dal lontano spariscono i negozi che vicino sono già veri: il centro è uguale per tutti i vertici dello stesso negozio */
export function sparisce(s){
 s.uniforms.occhio=occhio
 s.vertexShader='attribute vec2 cen;uniform vec3 occhio;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nif(distance(cen,occhio.xy)<occhio.z)gl_Position=vec4(2.,2.,2.,1.);')
}
function smalto(map,lontano){
 const m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:1,metalness:1,alphaTest:.45,side:lontano?T.DoubleSide:T.FrontSide})
 m.onBeforeCompile=s=>{
  s.uniforms.cityGlow=cityGlow
  s.vertexShader='attribute vec4 dati;varying vec4 vDati;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDati=dati;')
  s.fragmentShader='uniform float cityGlow;varying vec4 vDati;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=vDati.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vDati.y;')
   .replace('#include <emissivemap_fragment>','float nt=min(1.,cityGlow);totalEmissiveRadiance+=diffuseColor.rgb*(vDati.z*(.1+1.1*nt)+vDati.w*(.05+.6*nt));')
  if(lontano)sparisce(s)
 }
 m.customProgramCacheKey=()=>'bottega'+(lontano?1:0);return m
}
/** elenco dei pezzi di una facciata, porta compresa */
function pezzi(M,[nome,stile,col,vetrina,tenda,larghezza]){
 const out=[],P=(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>out.push({m,g,x,y,z,ry,rx,rz});P.merce=()=>{out.at(-1).merce=1};const r=fronte(P,M,{larghezza,stile,nome,colore:col,vetrina,tenda:!!tenda}),[a,b,c]=r.porta.pivot
 for(const [m,g,x=0,y=0,z=0,...q] of r.porta.pieces)P(m,g,x+a,y+b,z+c,...q)
 return out
}
const E=new T.Euler(),Q=new T.Quaternion(),K=new T.Matrix4(),R=new T.Matrix3(),p=new T.Vector3(),uno=new T.Vector3(1,1,1)
function fondi(list,bianco,raccolte){
 const pos=[],nor=[],uv=[],col=[],dati=[],ind=[]
 for(const q of list){
  const g=q.g,a=g.attributes,n0=pos.length/3,box=q.m.map&&raccolte?.get(q.m.map)?.uv,c=q.m.color,interno=q.z<-.2&&q.y>.47&&q.y<3?1:0,luce=q.m===q.M?.luce?3:q.insegna?.5:0
  K.compose(p.set(q.x,q.y,q.z),Q.setFromEuler(E.set(q.rx,q.ry,q.rz,'YXZ')),uno);R.getNormalMatrix(K)
  for(let i=0;i<a.position.count;i++){
   p.fromBufferAttribute(a.position,i).applyMatrix4(K);pos.push(p.x,p.y,p.z);p.fromBufferAttribute(a.normal,i).applyMatrix3(R).normalize();nor.push(p.x,p.y,p.z)
   if(box)uv.push(box[0]+a.uv.getX(i)*box[2],box[1]+a.uv.getY(i)*box[3]);else uv.push(...bianco)
   col.push(c.r,c.g,c.b);dati.push(q.m.roughness,q.m.metalness,luce,interno)
  }
  const I=g.index,n=I?I.count:a.position.count;for(let i=0;i<n;i++)ind.push(n0+(I?I.getX(i):i))
  // teli, balze e sagome si vedono dai due lati
  if(q.m.side===T.DoubleSide&&!q.m.transparent||q.due)for(let i=ind.length-n,e=ind.length;i<e;i+=3)ind.push(ind[i],ind[i+2],ind[i+1])
 }
 const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',pos,3);f('normal',nor,3);f('uv',uv,2);f('color',col,3);f('dati',dati,4);g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ind,1):new T.Uint16BufferAttribute(ind,1));return g
}
/**
 * Mette le botteghe nella città. `lista`: [x, z, nx, nz, larghezza, modello], punto al centro della facciata.
 * Restituisce la funzione da chiamare a ogni fotogramma con la telecamera (tutte = anche fuori vista, per gli specchietti).
 */
export function botteghe(group,lista){
 const M=materiali(),A=raccolta(),modelli=TUTTI.map(t=>pezzi(M,t)),lim=m=>m.image.width>1100?1024:m.image.width===1024?512:m.image.width>=512?384:m.image.width===256&&m.image.height===320?160:m.image.width
 for(const l of modelli)for(const q of l){q.M=M;q.insegna=q.m.map&&q.m.map.image.width>1100;q.telo=q.m.map&&q.z>.6&&!!q.g.parameters?.width;q.due=q.m.transparent&&q.m.alphaTest>0;if(q.m.map&&q.m.blending!==T.AdditiveBlending)A.metti(q.m.map,lim(q.m.map))}
 const map=A.chiudi(),bianco=map.userData.bianco,opachi=smalto(map),vetro=pane(0xaec6cf,.17,{side:T.FrontSide,envMapIntensity:1.5})
 const vicini=TUTTI.map(()=>0),quante=TUTTI.map(()=>0),per=modelli.map(()=>0);for(const s of lista)per[s[5]]++
 const mesh=(g,m,n,ombra)=>{const o=new T.InstancedMesh(g,m,Math.max(1,n));o.count=0;o.frustumCulled=false;o.castShadow=ombra;o.receiveShadow=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);group.add(o);return o}
 // la merce si disegna solo da vicino: è la parte con più dettagli
 const pieni=l=>l.filter(q=>q.m!==M.vetro&&q.m.blending!==T.AdditiveBlending),corpi=modelli.map((l,i)=>mesh(fondi(pieni(l).filter(q=>!q.merce),bianco,A.box),opachi,Math.min(24,per[i]),true)),merci=modelli.map((l,i)=>mesh(fondi(pieni(l).filter(q=>q.merce),bianco,A.box),opachi,Math.min(12,per[i]),false))
 const lastra=l=>fondi(l.filter(q=>q.m===M.vetro&&!q.banco),bianco),vetri=[lastra(modelli[0]),lastra(modelli[TIPI.length])].map(g=>mesh(g,vetro,96,false));for(const o of vetri)o.receiveShadow=false,o.renderOrder=3
 // da lontano: insegna e tenda in tre rettangoli con gli stessi disegni
 const far={pos:[],nor:[],uv:[],col:[],dati:[],cen:[],ind:[]}
 for(const [x,z,nx,nz,w,k] of lista){
  const [,,col,,tenda,L]=TUTTI[k],s=w/L,tx=nz,tz=-nx,piani=modelli[k].filter(q=>q.insegna||tenda&&q.telo)
  for(const q of piani){const [u,h]=[q.g.parameters.width/2*s,q.g.parameters.height/2],b=A.box.get(q.m.map).uv,n0=far.pos.length/3,cy=Math.cos(q.rx),sy=Math.sin(q.rx)
   for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const Y=BASE+(q.y+j*h*cy)*ALTA,F=q.z+j*h*sy;far.pos.push(x+tx*u*i+nx*F,Y,z+tz*u*i+nz*F);far.nor.push(nx*cy,-sy,nz*cy);far.uv.push(b[0]+(i+1)/2*b[2],b[1]+(j+1)/2*b[3]);far.col.push(1,1,1);far.dati.push(.6,.05,q.insegna?.5:0,0);far.cen.push(x,z)}
   far.ind.push(n0,n0+1,n0+2,n0,n0+2,n0+3)}
 }
 {const g=new T.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new T.Float32BufferAttribute(a,k));f('position',far.pos,3);f('normal',far.nor,3);f('uv',far.uv,2);f('color',far.col,3);f('dati',far.dati,4);f('cen',far.cen,2);g.setIndex(far.ind);const o=new T.Mesh(g,smalto(map,true));o.receiveShadow=true;group.add(o)}
 // posizione di ogni negozio, già pronta
 const posti=lista.map(([x,z,nx,nz,w,k])=>({x,z,k,w,m:new T.Matrix4().compose(new T.Vector3(x,BASE,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.atan2(nx,nz)),new T.Vector3(w/TUTTI[k][5],ALTA,1))}))
 const vista=new T.Frustum(),pv=new T.Matrix4(),palla=new T.Sphere(new T.Vector3(),6);let qui=[],ux=1e9,uz=1e9,tutte0=null,nv=[0,0]
 return (cam,tutte)=>{
  const {x,y,z}=cam.position,raggio=y>90?0:tutte?62:VICINO
  if(Math.hypot(x-ux,z-uz)>3||tutte!==tutte0||occhio.value.z!==raggio){ux=x;uz=z;tutte0=tutte;occhio.value.set(x,z,raggio);qui=raggio?posti.filter(s=>Math.hypot(s.x-x,s.z-z)<raggio).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)):[]}
  vista.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));vicini.fill(0);quante.fill(0);nv[0]=nv[1]=0
  for(const s of qui){
   if(!tutte){palla.center.set(s.x,2.4,s.z);if(Math.hypot(s.x-x,s.z-z)>14&&!vista.intersectsSphere(palla))continue}
   const o=corpi[s.k],i=vicini[s.k];if(i<o.instanceMatrix.count){o.setMatrixAt(i,s.m);vicini[s.k]++}
   if(Math.hypot(s.x-x,s.z-z)<DENTRO&&quante[s.k]<merci[s.k].instanceMatrix.count)merci[s.k].setMatrixAt(quante[s.k]++,s.m)
   const e=s.k<TIPI.length?0:1;if(nv[e]<96)vetri[e].setMatrixAt(nv[e]++,s.m)
  }
  for(const [l,n] of [[corpi,vicini],[merci,quante]])l.forEach((o,i)=>{o.count=n[i];o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=true});vetri.forEach((o,i)=>{o.count=nv[i];o.visible=nv[i]>0;if(nv[i])o.instanceMatrix.needsUpdate=true})
 }
}
