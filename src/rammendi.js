// Rammendi ai modelli scaricati: griglie rotte, pezzi che bucano il cofano, passaruota bianchi, specchi senza braccio.
// Si applicano una volta sola al modello appena caricato, già in metri e col muso verso -Z.
import * as T from 'three'
import {livrea} from './livreascuola.js'
const {PI}=Math
const NERO=new T.MeshStandardMaterial({name:'rammendo_nero',color:0x08090a,roughness:.92,side:T.DoubleSide})
const SATIN=new T.MeshStandardMaterial({name:'rammendo_satin',color:0x8d9196,roughness:.38,metalness:.85})
const ROSSO=new T.MeshStandardMaterial({name:'rammendo_rosso',color:0x8e1016,roughness:.45,metalness:.2})
let rete=null
/** griglia a nido d'ape: una piccola trama ripetuta */
function nido(){
 if(rete)return rete;const c=document.createElement('canvas');c.width=96;c.height=56;const x=c.getContext('2d');x.fillStyle='#050506';x.fillRect(0,0,96,56);x.strokeStyle='#3b3e43';x.lineWidth=5
 for(const [a,b] of [[0,0],[48,28],[96,0],[0,56],[96,56],[48,-28],[48,84]]){x.beginPath();for(let i=0;i<=6;i++){const t=i*PI/3;x.lineTo(a+Math.cos(t)*32,b+Math.sin(t)*28)}x.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return rete=new T.MeshStandardMaterial({name:'rammendo_nido',map:t,roughness:.5,metalness:.35,side:T.DoubleSide})
}
/** ferri del mestiere su un modello: togli triangoli, cambia colore, aggiungi pezzi */
class Sarto{
 constructor(root){this.root=root;root.updateMatrixWorld(true);/* i modelli dei concessionari sono girati di mezzo giro: si ragiona sempre col muso verso -Z */this.inv=root.parent?new T.Matrix4().copy(root.parent.matrixWorld).invert():new T.Matrix4();this.nuovi=new Map()}
 maglie(re,f){this.root.traverse(o=>{if(o.isMesh&&re.test(o.material?.name||''))f(o)})}
 /** materiale del modello con quel nome, o quello di scorta */
 mat(nome,scorta){let m=null;this.root.traverse(o=>{if(!m&&o.isMesh&&o.material?.name===nome)m=o.material});return m||scorta}
 /** il vetro del modello, dovunque sia */
 vetro(){let m=null;this.root.traverse(o=>{if(!m&&o.isMesh&&[].concat(o.material)[0]?.userData.role==='glass')m=[].concat(o.material)[0]});return m}
 /** toglie i triangoli di quel materiale che stanno tutti dentro il riquadro */
 togli(re,[ax,ay,az],[bx,by,bz]){
  const M=new T.Matrix4(),v=new T.Vector3();this.maglie(re,o=>{const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,S=new Uint8Array(P.count);M.multiplyMatrices(this.inv,o.matrixWorld)
   for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);S[i]=v.x>=ax&&v.x<=bx&&v.y>=ay&&v.y<=by&&v.z>=az&&v.z<=bz?1:0}
   const ix=[];for(let i=0;i<n;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;if(!(S[a]&&S[b]&&S[c]))ix.push(a,b,c)}
   if(ix.length<n){const G=g.clone();G.setIndex(ix);o.geometry=G}});return this}
 /** raddrizza i triangoli girati al contrario rispetto ai vicini: si facevano ombra da soli e restavano macchie scure */
 orienta(re){this.maglie(re,o=>{const g=o.geometry,P=g.attributes.position,n=g.index?g.index.count:P.count,I=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i),T3=n/3,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),id=new Map(),W=new Int32Array(P.count),lati=new Map(),F=new Float32Array(n),A=new Float32Array(T3),V=Array.from({length:T3},()=>[]);g.computeBoundingBox();const mm=2500/g.boundingBox.getSize(a).length()
  for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*mm)+','+Math.round(P.getY(i)*mm)+','+Math.round(P.getZ(i)*mm);let w=id.get(k);if(w===undefined)id.set(k,w=id.size);W[i]=w}
  for(let t=0;t<T3;t++){a.fromBufferAttribute(P,I[t*3]);b.fromBufferAttribute(P,I[t*3+1]).sub(a);c.fromBufferAttribute(P,I[t*3+2]).sub(a);b.cross(c);A[t]=b.length();b.normalize().toArray(F,t*3);for(let j=0;j<3;j++){const u=W[I[t*3+j]],w=W[I[t*3+(j+1)%3]];if(u===w)continue;const e=u<w?u*P.count+w:w*P.count+u,z=lati.get(e);if(!z){lati.set(e,[t,u<w,1]);continue}if(++z[2]>2)continue;const q=z[0],giro=z[1]===(u<w),d=(F[q*3]*F[t*3]+F[q*3+1]*F[t*3+1]+F[q*3+2]*F[t*3+2])*(giro?-1:1);if(d<.7)continue;V[t].push(q,giro);V[q].push(t,giro)}}
  const segno=new Int8Array(T3),gira=[];for(let i=0;i<T3;i++){if(segno[i])continue;segno[i]=1;const pila=[i],gruppo=[];let su=0,giu=0;while(pila.length){const t=pila.pop(),L=V[t];gruppo.push(t);segno[t]>0?su+=A[t]:giu+=A[t];for(let k=0;k<L.length;k+=2)if(!segno[L[k]]){segno[L[k]]=L[k+1]?-segno[t]:segno[t];pila.push(L[k])}}if(su&&giu){const m=su>=giu?-1:1;for(const t of gruppo)if(segno[t]===m)gira.push(t)}}
  if(!gira.length)return;const G=g.clone(),da=[],N=P.count;for(const t of gira){const q=[I[t*3],I[t*3+2],I[t*3+1]];for(let j=0;j<3;j++){I[t*3+j]=N+da.length;da.push(q[j])}}
  for(const [k,at] of Object.entries(g.attributes)){const s=at.itemSize,B=new Float32Array((N+da.length)*s);for(let i=0;i<N;i++)for(let j=0;j<s;j++)B[i*s+j]=at.getComponent(i,j);da.forEach((v,i)=>{for(let j=0;j<s;j++)B[(N+i)*s+j]=at.getComponent(v,j)});if(k==='normal')gira.forEach((t,i)=>{for(let j=0;j<3;j++){const v=(N+i*3+j)*3;if(B[v]*F[t*3]+B[v+1]*F[t*3+1]+B[v+2]*F[t*3+2]>0){B[v]*=-1;B[v+1]*=-1;B[v+2]*=-1}}});G.setAttribute(k,new T.BufferAttribute(B,s))}
  G.setIndex(new T.BufferAttribute(I,1));o.geometry=G});return this}
 /** normali rifatte morbide dove la riduzione del modello ha lasciato facce piatte; gli spigoli oltre l'angolo restano vivi */
 liscia(re,gradi=38){const lim=Math.cos(gradi*PI/180);this.maglie(re,o=>{const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,id=new Map(),W=new Int32Array(P.count),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),F=[],giro=[];g.computeBoundingBox();const mm=2500/g.boundingBox.getSize(a).length();for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)*mm)+','+Math.round(P.getY(i)*mm)+','+Math.round(P.getZ(i)*mm);let w=id.get(k);if(w===undefined){w=id.size;id.set(k,w);giro.push([])}W[i]=w}
   const mio=new Float32Array(P.count*3);for(let i=0;i<n;i+=3){const q=[0,1,2].map(j=>I?I[i+j]:i+j);a.fromBufferAttribute(P,q[0]);b.fromBufferAttribute(P,q[1]).sub(a);c.fromBufferAttribute(P,q[2]).sub(a);const f=b.cross(c).clone();F.push(f);for(const k of q){giro[W[k]].push(F.length-1);mio[k*3]+=f.x;mio[k*3+1]+=f.y;mio[k*3+2]+=f.z}}
   const N=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){a.set(mio[i*3],mio[i*3+1],mio[i*3+2]).normalize();b.set(0,0,0);for(const j of giro[W[i]]){const f=F[j],l=f.length();if(l>0&&f.dot(a)/l>lim)b.add(f)}b.lengthSq()?b.normalize():b.copy(a);N[i*3]=b.x;N[i*3+1]=b.y;N[i*3+2]=b.z}
   const G=g.clone();G.setAttribute('normal',new T.BufferAttribute(N,3));o.geometry=G});return this}
 /** toglie i triangoli ripetuti due volte nella stessa maglia */
 doppioni(re){this.maglie(re,o=>{const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,K=new Set(),ix=[],k=i=>Math.round(P.getX(i)*5e3)+','+Math.round(P.getY(i)*5e3)+','+Math.round(P.getZ(i)*5e3);for(let i=0;i<n;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2,q=[k(a),k(b),k(c)].sort().join('|');if(K.has(q))continue;K.add(q);ix.push(a,b,c)}if(ix.length<n){const G=g.clone();G.setIndex(ix);o.geometry=G}});return this}
 /** cambia tinta a un materiale del modello, solo qui */
 tinta(re,color,o={}){const fatti=new Map();this.maglie(re,q=>{if(!fatti.has(q.material)){const m=q.material.clone();m.color.set(color);m.map=null;m.emissive?.set(o.emissive??0);Object.assign(m,{roughness:o.r??.9,metalness:o.m??0});fatti.set(q.material,m)}q.material=fatti.get(q.material)});return this}
 /** due strati alla stessa altezza sfarfallano: questo va dietro */
 arretra(re){const fatti=new Map();this.maglie(re,q=>{let m=fatti.get(q.material);if(!m){m=q.material.clone();m.polygonOffset=true;m.polygonOffsetFactor=2;m.polygonOffsetUnits=60;fatti.set(q.material,m)}q.material=m});return this}
 /** il fianco sinistro rovinato dal vecchio taglio della porta si rifà specchiando quello destro, fra z0 e z1 e oltre xm dal centro */
 specchia(z0,z1,xm=.5){
  this.root.getObjectByName('door_l')?.removeFromParent();const L=[];this.root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending)return;for(let q=o;q&&q!==this.root;q=q.parent)if(/^(wheel|asse_|rim)/i.test(q.name))return;L.push(o)})
  const M=new T.Matrix4(),S=new T.Matrix4(),N=new T.Matrix3(),v=new T.Vector3()
  for(const o of L){const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count;M.multiplyMatrices(this.inv,o.matrixWorld);const X=new Float32Array(P.count),Z=new Float32Array(P.count);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);X[i]=v.x;Z[i]=v.z}
   const ix=[],nu=[],id=new Map();let via=0;for(let i=0;i<n;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2,x=(X[a]+X[b]+X[c])/3,z=(Z[a]+Z[b]+Z[c])/3,q=z>z0&&z<z1;if(q&&x<-xm){via++;continue}ix.push(a,b,c);if(q&&x>xm)for(const k of [a,c,b]){if(!id.has(k)){id.set(k,P.count+nu.length);nu.push(k)}ix.push(id.get(k))}}
   if(!via&&!nu.length)continue;S.makeScale(-1,1,1).premultiply(M.clone().invert()).multiply(M);N.getNormalMatrix(S);const G=new T.BufferGeometry()
   for(const [k,A] of Object.entries(g.attributes)){const w=A.itemSize,F=new Float32Array((P.count+nu.length)*w);for(let i=0;i<P.count;i++)for(let j=0;j<w;j++)F[i*w+j]=A.getComponent(i,j);nu.forEach((s,t)=>{const i=(P.count+t)*w;if(k==='position'||k==='normal'){v.fromBufferAttribute(A,s);k==='position'?v.applyMatrix4(S):v.applyMatrix3(N).normalize();F[i]=v.x;F[i+1]=v.y;F[i+2]=v.z}else for(let j=0;j<w;j++)F[i+j]=A.getComponent(s,j)});G.setAttribute(k,new T.BufferAttribute(F,w))}
   G.setIndex(ix);if(g.groups?.length)for(const q of g.groups)G.addGroup(0,ix.length,q.materialIndex);o.geometry=G}return this}
 metti(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));if(!this.nuovi.has(m))this.nuovi.set(m,[]);this.nuovi.get(m).push(g);return this}
 scatola(m,w,h,p,...q){return this.metti(m,new T.BoxGeometry(w,h,p),...q)}
 /** lastra piana dal suo contorno, guardata dal davanti (fronte -Z) o da dietro */
 lastra(m,P,z,{spess=0,giro=PI,uv=0}={}){const s=new T.Shape(P.map(p=>new T.Vector2(giro?-p[0]:p[0],p[1]))),g=spess?new T.ExtrudeGeometry(s,{depth:spess,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}):new T.ShapeGeometry(s);if(uv){const U=g.attributes.uv,V=g.attributes.position;for(let i=0;i<U.count;i++)U.setXY(i,V.getX(i)/uv,V.getY(i)/uv*1.71)}return this.metti(m,g,0,0,z,0,giro)}
 /** riquadro dei soli vertici usati: i due assi dividono lo stesso elenco di punti */
 riquadro(a,b){const M=new T.Matrix4(),v=new T.Vector3();b.makeEmpty();a.traverse(o=>{if(!o.isMesh)return;M.multiplyMatrices(this.inv,o.matrixWorld);const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;for(let i=0;i<n;i+=1)b.expandByPoint(v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M))});return b}
 /** passaruota scuri: mezzo tubo sopra ogni ruota e chiusura verso l'interno */
 passaruota({agio=.05,dentro=.06,fuori=.05,quali=['asse_f','asse_r']}={}){const b=new T.Box3();for(const n of quali){const a=this.root.getObjectByName(n);if(!a)continue;this.riquadro(a,b);const y=(b.max.y+b.min.y)/2,z=(b.max.z+b.min.z)/2,r=(b.max.y-b.min.y)/2,X=b.max.x-fuori;let xi=X-.34;const R=r+agio
   for(const s of [-1,1]){const l=X-xi+dentro,c=new T.CylinderGeometry(R,R,l,18,1,true,-PI*.56,PI*1.12);this.metti(NERO,c.rotateZ(PI/2).rotateX(-PI/2),s*(X-l/2),y,z);this.metti(NERO,new T.CircleGeometry(R,18,-PI*.06,PI*1.12).rotateY(PI/2),s*(X-l),y,z)}}return this}
 /** tappa i buchi della lamiera: ogni buco è il suo orlo [x,y,z]…, convesso e in senso antiorario; il lustro viene dai vertici vicini, così la toppa non si vede */
 tappa(re,buchi){let m=null;const vic=buchi.map(b=>b.map(()=>({d:.0004,n:[0,0,1]}))),v=new T.Vector3(),M=new T.Matrix4(),N=new T.Matrix3();this.root.traverse(o=>{if(!o.isMesh||o.name==='rammendo'||!re.test([].concat(o.material)[0].name))return;m??=[].concat(o.material)[0];M.multiplyMatrices(this.inv,o.matrixWorld);N.getNormalMatrix(M);const P=o.geometry.attributes.position,Q=o.geometry.attributes.normal;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);buchi.forEach((b,j)=>b.forEach((p,k)=>{const d=(p[0]-v.x)**2+(p[1]-v.y)**2+(p[2]-v.z)**2,o=vic[j][k];if(d<o.d+1e-9){const n=new T.Vector3().fromBufferAttribute(Q,i).applyMatrix3(N).normalize();if(n.z>.8){o.d=d;o.n=n.toArray()}}}))}})
  if(m)buchi.forEach((b,j)=>{const p=[],n=[];for(let k=2;k<b.length;k++)for(const i of [0,k-1,k]){p.push(...b[i]);n.push(...vic[j][i].n)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));this.metti(m,g)});return this}
 cuci(){for(const [m,L] of this.nuovi){const n=L.reduce((s,g)=>s+g.attributes.position.count,0),G=new T.BufferGeometry();for(const [k,w] of [['position',3],['normal',3],['uv',2]]){const a=new Float32Array(n*w);let i=0;for(const g of L){a.set(g.attributes[k].array,i);i+=g.attributes[k].array.length}G.setAttribute(k,new T.BufferAttribute(a,w))}
   const o=new T.Mesh(G,m);o.name='rammendo';o.castShadow=false;o.receiveShadow=true;const q=new T.Group();q.name='rammendi';q.matrixAutoUpdate=true;q.applyMatrix4(this.inv.clone().invert());q.applyMatrix4(new T.Matrix4().copy(this.root.matrixWorld).invert());q.add(o);this.root.add(q)}}
}
/** vetro laterale che nel modello manca: contorno [z,y,x], uguale sui due lati */
function vetrino(s,P){const m=s.mat('glass',null)||s.vetro();if(!m)return;for(const l of [-1,1]){const p=[],c=P.reduce((a,q)=>a.map((v,i)=>v+q[i]/P.length),[0,0,0]);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];for(const q of l<0?[c,a,b]:[c,b,a])p.push(q[2]*l,q[1],q[0])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();s.metti(m,g)}}
/** guarnizione nera lungo una fessura del fianco: L=[[z,y,x]…], larga il doppio di w */
function guarnizione(s,L,w=.045){const F=y=>{const q=[...L].sort((a,b)=>a[1]-b[1]);if(y<=q[0][1])return q[0][2];for(let i=1;i<q.length;i++)if(y<=q[i][1]){const [a,b]=[q[i-1],q[i]],k=(y-a[1])/Math.max(1e-6,b[1]-a[1]);return a[2]+(b[2]-a[2])*k}return q.at(-1)[2]-(y-q.at(-1)[1])*.6}
 const B=L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dz,dy)||1;return [-1,1].map(k=>{const z=p[0]-dy/n*w*k,y=p[1]+dz/n*w*k;return [F(y)-.02,y,z]})})
 for(const l of [-1,1]){const p=[];for(let i=1;i<B.length;i++){const [a,b]=B[i-1],[c,d]=B[i];for(const q of [a,c,b,b,c,d])p.push(q[0]*l,q[1],q[2])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();s.metti(NERO,g)}}
/** montante nero lucido fra due finestrini: L=[[y,x,z davanti,z dietro]…] dal basso in alto */
function montante(s,L,m=NERO){for(const l of [-1,1]){const p=[];for(let i=1;i<L.length;i++){const [a,b]=[L[i-1],L[i]],A=[a[1]*l,a[0],a[2]],B=[a[1]*l,a[0],a[3]],C=[b[1]*l,b[0],b[2]],D=[b[1]*l,b[0],b[3]];for(const q of l<0?[A,B,C,B,D,C]:[A,C,B,B,C,D])p.push(...q)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();s.metti(m,g)}}
const LUCIDO=new T.MeshStandardMaterial({name:'rammendo_lucido',color:0x0b0c0e,roughness:.22,metalness:.1,side:T.DoubleSide})
/** 500 nuova: montante nero fra i vetri, pianale e fondo delle soglie che nel modello mancano */
const nuova500=s=>{montante(s,[[.992,.742,.36,.49],[1.1,.664,.36,.49],[1.2,.633,.36,.485],[1.3,.604,.36,.475],[1.41,.566,.36,.465]],LUCIDO);s.scatola(NERO,1.42,.02,2.1,0,.2,.12);for(const l of [-1,1])s.scatola(NERO,.05,.02,1.3,l*.71,.262,-.03).scatola(NERO,.012,.08,1.3,l*.69,.23,-.03);s.passaruota()}
const LAVORI={
 nuova500,scuola500(s){nuova500(s);livrea(s)},
 m3e30(s){s.doppioni(/^Material\.016$/)},m3gtr(s){s.doppioni(/^Material\.0(16|15|04)$/)},p1(s){s.orienta(/^carbon$/).liscia(/^(material_13|carbon)$/,28).doppioni(/^(carbon|door_inner)$/)},laferrari(s){s.orienta(/^Black$/).liscia(/^CarPaint$/,28).doppioni(/^(Black|ClearGlass)$/)},dodge(s){s.doppioni(/^Material__(289|300)$/)},gt3rs(s){s.doppioni(/^(body|door_inner)$/).orienta(/^body$/)},sian(s){s.liscia(/^(Body_Color|Carbon_Fiber)$/,24).doppioni(/^(Black|door_inner)$/)},
 cinquecento(s){vetrino(s,[[-.225,.87,.545],[.185,.87,.548],[.185,1.17,.503],[-.225,1.17,.49]])},
 // cornice cromata col tetto a due falde e lamelle verticali; via i pezzi d'interno che spuntano dal tetto
 aventador(s){s.orienta(/^Black$/).liscia(/^(Body_Colour|Carbon_Fiber)$/,24)},delta(s){s.liscia(/^Paint$/,26)},urus(s){s.liscia(/^body$/,24)},pista(s){s.liscia(/^CarPaint$/,28)},gallardo(s){s.liscia(/^paint$/,26)},gt500(s){s.orienta(/^carpaint$/).liscia(/^carpaint$/,28)},audir8(s){s.liscia(/^Body1$/,28)},
 rx7(s){s.orienta(/^Material\.005$/)},huayra(s){s.orienta(/^mainbody$/)},sprinter(s){s.orienta(/^(Carrosserie|Autre)$/).tappa(/^Carrosserie$/,[[[.155,1.086,2.072],[.155,.963,2.074],[.184,.947,2.073],[.196,.935,2.072],[.34,1.089,2.06],[.289,1.089,2.063]],[[.358,1.101,2.058],[.573,1.089,2.035],[.571,1.153,2.034],[.464,1.123,2.046]],[[-.357,1.101,2.058],[-.464,1.123,2.045],[-.572,1.089,2.034]]])},countach(s){s.orienta(/^plastic$/)},
 mustang(s){s.liscia(/^Color_0[24]$/)},classeg(s){s.liscia(/^Material\.001$/,30)},
 ghost(s){s.orienta(/^(vernice|plastic)$/).liscia(/^vernice$/).tinta(/^vehiclelights128__spec_F[LR]$/,0xdfe8f2);guarnizione(s,[[-.42,1.395,.645],[-.26,1.425,.625],[-.05,1.443,.612],[.3,1.448,.608],[.6,1.442,.61],[.86,1.42,.625],[1.04,1.385,.65],[1.17,1.31,.683],[1.255,1.23,.715],[1.255,1.14,.75],[1.2,1.05,.785]]);const c=s.mat('chrome',SATIN);s.togli(/^chrome$/,[-.39,.545,-2.72],[.39,.935,-2.5]).togli(/^interno$/,[-.8,1.2,.8],[.8,1.7,1.9])
  s.tinta(/^Matte__660D0D0D/,0xdfe8f2,{emissive:0x8f9aa8,r:.3});s.lastra(NERO,[[-.375,.55],[.375,.55],[.375,.87],[0,.905],[-.375,.87]],-2.585);s.lastra(c,[[-.382,.825],[.382,.825],[.382,.885],[0,.925],[-.382,.885]],-2.6,{spess:.05})
  for(const x of [-.37,.37])s.scatola(c,.024,.3,.05,x,.69,-2.625);s.scatola(c,.764,.018,.05,0,.548,-2.625);for(let i=0;i<22;i++)s.scatola(c,.011,.28,.034,-.336+i*.032,.69,-2.622)},
 // griglia esagonale a nido d'ape con i quattro anelli
 rs5(s){s.orienta(/^vernice$/);s.togli(/^plastic$/,[-.57,.19,-2.17],[.57,.75,-2.15]);s.lastra(nido(),[[-.43,.675],[.43,.675],[.545,.55],[.445,.24],[-.445,.24],[-.545,.55]],-2.165,{uv:.055});s.lastra(NERO,[[-.8,.6],[.8,.6],[.8,.2],[-.8,.2]],-2.02)
  const c=s.mat('chrome',SATIN);for(let i=0;i<4;i++)s.metti(c,new T.TorusGeometry(.043,.0065,8,28),(i-1.5)*.064,.6,-2.2)},
 f812(s){s.orienta(/^Carbon$/).specchia(-1.15,.6).arretra(/^Carbon$/)},
 golf(s){s.togli(/^plastic$/,[.28,.72,-1.95],[.8,.84,-1.6]).tinta(/^LightGray$/,0x0b0c0d).tinta(/^vw_logo/,0x8f949a,{r:.3,m:.9})},
 gtr(s){s.orienta(/^auto$/);for(const x of [-1,1])s.scatola(NERO,.1,.018,.03,x*.835,.862,-.455,0,0,x*.32)},
 // paraurti dietro rifatto pulito, con la targa
 defender(s){s.orienta(/^(tetto|plastic)$/);s.togli(/^chrome$/,[-.6,.36,2.05],[.6,.78,2.6]);s.lastra(NERO,[[-.6,.5],[.6,.5],[.6,.76],[-.6,.76]],2.1,{giro:0,spess:.08});s.lastra(SATIN,[[-.36,.44],[.36,.44],[.42,.505],[-.42,.505]],2.1,{giro:0,spess:.07});s.passaruota()},
 trackhawk(s){s.orienta(/^vernice$/);s.passaruota();s.lastra(NERO,[[-.62,.24],[.62,.24],[.62,.4],[-.62,.4]],-2.2)},lp400(s){s.passaruota()},
 // sotto il lunotto mancavano motore e vetro: si vedeva l'asfalto
 c8(s){s.passaruota();s.scatola(NERO,1.02,.02,.8,0,.7,1.14).scatola(NERO,.56,.14,.6,0,.78,1.16);for(let i=0;i<9;i++)s.scatola(SATIN,.4,.014,.022,0,.857,.92+i*.055);for(const x of [-.235,.235])s.scatola(ROSSO,.05,.03,.52,x,.858,1.16)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.27,1.07,.94,-.27,.972,1.46,.27,1.07,.94,.27,1.07,.94,-.27,.972,1.46,.27,.972,1.46],3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.computeVertexNormals();s.metti(s.vetro()||NERO,g)},
 giulietta(s){s.orienta(/^vernice$/);s.passaruota();s.lastra(NERO,[[-.3,.3],[.3,.3],[.32,.74],[-.32,.74]],-2.05).scatola(NERO,1.2,.012,.13,0,.955,-1.06)}
}
/** aggiusta il modello k appena caricato: root è già in metri. Da chiamare dopo la finitura dei materiali */
export function rammenda(root,k){const f=LAVORI[k];if(!f)return;const s=new Sarto(root);f(s);s.cuci()}
