// Cassone dei furgoni in 3D: le due ante dietro si staccano dal modello lungo la loro fuga e prendono spessore e pannello interno;
// dietro c'è un vano vuoto, lo stesso per tutti, dove si appoggiano i pacchi. Si prepara alla prima apertura: chiuso, non pesa niente.
import * as T from 'three'
import {texture} from './geo.js'
import {FURGONI,VANO,POSTI,angolo,larga,posto} from './furgone.js'
import {mucchio} from './pacco.js'
const v=new T.Vector3(),tagli=new WeakMap(),SP=.05
const escluso=(o,root)=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.name==='sagoma'||o.material?.blending===T.AdditiveBlending||!o.geometry?.attributes?.position)return true;for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.persona||q.userData.fodera||q.name==='abitacolo'||/^door_/.test(q.name))return true;return false}
/** mezza larghezza delle ante all'altezza y */
const meta=(F,y)=>{const P=F.P.slice(1,-1);if(y<=P[0][1])return P[0][0];for(let i=1;i<P.length;i++)if(y<=P[i][1]){const [a,b]=[P[i-1],P[i]];return a[0]+(b[0]-a[0])*(y-a[1])/Math.max(1e-6,b[1]-a[1])}return P.at(-1)[0]}
/** separa la lamiera delle ante da quella che resta: {resto, 1:anta destra, -1:anta sinistra} nelle coordinate del furgone. Vale per tutti i furgoni di quel tipo */
function ritaglia(o,M,F,sana=o.geometry){
 const gia=tagli.get(o.geometry);if(gia)return gia
 const G=o.geometry,P=sana.attributes.position,I=G.index,N=I?I.count:P.count,X=larga(F),y0=F.P[0][1],y1=F.P.at(-1)[1],nomi=Object.keys(G.attributes).filter(n=>!/^(skin|morph)/.test(n)),A=nomi.map(n=>G.attributes[n]),W=A.reduce((s,a)=>s+a.itemSize,0)
 const p=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p[i*3]=v.x;p[i*3+1]=v.y;p[i*3+2]=v.z}
 // lati del contorno, a destra e a sinistra: dentro = positivo
 const lati=[];for(const s of [1,-1])for(let i=1;i<F.P.length;i++){const [a,b]=[F.P[i-1],F.P[i]],dx=(b[0]-a[0])*s,dy=b[1]-a[1],n=Math.hypot(dx,dy);lati.push([-dy/n*s,dx/n*s,(dy*a[0]*s-dx*a[1])/n*s])}
 const interno=/interr|interno/i.test([].concat(o.material)[0].name),fondo=F.dietro-.1,resta=[],nuovi=[],anta={1:[],'-1':[]};let mosso=false
 const vert=i=>{const r=[p[i*3],p[i*3+1],p[i*3+2]];for(const a of A)for(let k=0;k<a.itemSize;k++)r.push(a.getComponent(i,k));return r},mezzo=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t)
 const dividi=(L,d)=>{const si=[],no=[];let c=0;for(let i=0;i<L.length;i++){const a=L[i],b=L[(i+1)%L.length],u=d(a),w=d(b);(u>=0?si:no).push(a);if(u>=0!==w>=0){const m=mezzo(a,b,u/(u-w));si.push(m);no.push(m);c++}}return c?[si,no]:d(L[0])+d(L[1])+d(L[2])>=0?[L,null]:[null,L]}
 const fan=(L,out)=>{for(let i=2;i<L.length;i++)out.push(L[0],L[i-1],L[i])}
 for(let t=0;t<N;t+=3){const a=I?I.getX(t):t,b=I?I.getX(t+1):t+1,c=I?I.getX(t+2):t+2,[ax,ay,az,bx,by,bz,cx,cy,cz]=[p[a*3],p[a*3+1],p[a*3+2],p[b*3],p[b*3+1],p[b*3+2],p[c*3],p[c*3+1],p[c*3+2]],zm=(az+bz+cz)/3,Y0=Math.min(ay,by,cy),Y1=Math.max(ay,by,cy),X0=Math.min(ax,bx,cx),X1=Math.max(ax,bx,cx)
  // quello che sta in mezzo al vano sparisce
  if(X0>-VANO.w-.01&&X1<VANO.w+.01&&Y0>VANO.y-.12&&Y1<VANO.alto+.02&&Math.min(az,bz,cz)>F.dietro-VANO.lungo-.1&&zm<F.taglio){mosso=true;continue}
  if(zm<F.taglio||Y1<y0||Y0>y1||X0>X||X1<-X){resta.push(a,b,c);continue}
  let L=[vert(a),vert(b),vert(c)];const fuori=[];for(const [x,y,q] of lati){const [si,no]=dividi(L,r=>r[0]*x+r[1]*y+q);if(no)fuori.push(no);L=si;if(!L||L.length<3)break}
  if(!L||L.length<3){resta.push(a,b,c);continue}
  mosso=true;for(const f of fuori)if(f.length>2)fan(f,nuovi);if(interno)continue
  const [dx,sx]=dividi(L,r=>r[0]);if(dx?.length>2)fan(dx,anta[1]);if(sx?.length>2)fan(sx,anta[-1])}
 let ris={resto:null};if(mosso){
  const base=P.count,g=new T.BufferGeometry();let k=3;A.forEach((a,j)=>{const s=a.itemSize,f=new Float32Array((base+nuovi.length)*s);for(let i=0;i<base;i++)for(let e=0;e<s;e++)f[i*s+e]=a.getComponent(i,e);nuovi.forEach((r,i)=>{for(let e=0;e<s;e++)f[(base+i)*s+e]=r[k+e]});k+=s;g.setAttribute(nomi[j],new T.BufferAttribute(f,s))})
  for(let i=0;i<nuovi.length;i++)resta.push(base+i);g.setIndex(resta);ris.resto=g
  const Nm=new T.Matrix3().getNormalMatrix(M);for(const l of [1,-1]){const L=anta[l];if(!L.length)continue;const q=new T.BufferGeometry();let k=3;A.forEach((a,j)=>{const s=a.itemSize,f=new Float32Array(L.length*s),n=nomi[j];L.forEach((r,i)=>{if(n==='position')f.set(r.slice(0,3),i*3);else if(n==='normal'){v.set(r[k],r[k+1],r[k+2]).applyMatrix3(Nm).normalize();v.toArray(f,i*3)}else for(let e=0;e<s;e++)f[i*s+e]=r[k+e]});k+=s;q.setAttribute(n,new T.BufferAttribute(f,s))});ris[l]=q}}
 tagli.set(o.geometry,ris);return ris
}
/** toglie le ante dalla carrozzeria: anche dalla copia ammaccata, triangolo per triangolo */
function sostituisci(o,M,F){const u=o.userData,sana=u.whole,g=o.geometry,r=ritaglia(o,M,F,sana||g).resto;if(!r)return;if(sana){const q=ritaglia({geometry:sana,material:o.material},M,F).resto;if(q&&q.attributes.position.count===r.attributes.position.count){u.whole=q;u.start=q.attributes.position}}u.modello=sana||g;o.geometry=r}
/** profondità della lamiera delle ante in una griglia u (dal centro al bordo) × w (dal basso): serve per spessore, pannello e telaio */
function superficie(F,L){const NU=8,NW=16,y0=F.P[0][1],y1=F.P.at(-1)[1],Z=new Float32Array((NU+1)*(NW+1)).fill(-9),k=(i,j)=>j*(NU+1)+i,py=j=>y0+(y1-y0)*j/NW
 for(const g of L){const P=g.attributes.position.array;for(let t=0;t<P.length;t+=9){const ax=Math.abs(P[t]),ay=P[t+1],az=P[t+2],bx=Math.abs(P[t+3]),by=P[t+4],bz=P[t+5],cx=Math.abs(P[t+6]),cy=P[t+7],cz=P[t+8],D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(D)<1e-8)continue
  const e0=Math.min(ay,by,cy),e1=Math.max(ay,by,cy);for(let j=0;j<=NW;j++){const y=Math.min(y1-.03,Math.max(y0+.03,py(j)));if(y<e0||y>e1)continue;const X=meta(F,y);for(let i=0;i<=NU;i++){const x=.012+(X-.03)*i/NU,s=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/D,q=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/D;if(s<-.001||q<-.001||s+q>1.001)continue;const z=az+(bz-az)*s+(cz-az)*q;if(z>Z[k(i,j)])Z[k(i,j)]=z}}}}
 for(let n=0;n<14;n++)for(let j=0;j<=NW;j++)for(let i=0;i<=NU;i++)if(Z[k(i,j)]<0){let s=0,c=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>NU||J>NW||Z[k(I,J)]<0)continue;s+=Z[k(I,J)];c++}if(c)Z[k(i,j)]=s/c}
 // il pannello interno è liscio: le nervature restano fuori
 const S=Z.slice();for(let n=0;n<3;n++){const O=S.slice();for(let j=0;j<=NW;j++)for(let i=0;i<=NU;i++){let s=O[k(i,j)]*2,c=2;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>NU||J>NW)continue;s+=O[k(I,J)];c++}S[k(i,j)]=Math.min(Z[k(i,j)],s/c)}}
 const z=(x,y)=>{const j=Math.min(NW-1e-4,Math.max(0,(y-y0)/(y1-y0)*NW)),i=Math.min(NU-1e-4,Math.max(0,Math.abs(x)/meta(F,y)*NU)),a=Math.floor(i),b=Math.floor(j),f=i-a,g=j-b;return (S[k(a,b)]*(1-f)+S[k(a+1,b)]*f)*(1-g)+(S[k(a,b+1)]*(1-f)+S[k(a+1,b+1)]*f)*g}
 return {z,NU,NW,py}
}
/** raccoglie facce piane con un colore per faccia */
class Facce{constructor(){this.p=[];this.c=[];this.u=[]}
 q(a,b,c,d,k=0xffffff,uv){this.t(a,b,c,k,uv&&[uv[0],uv[1],uv[2]]);this.t(a,c,d,k,uv&&[uv[0],uv[2],uv[3]])}
 t(a,b,c,k=0xffffff,uv){this.p.push(...a,...b,...c);const [r,g,l]=Array.isArray(k)?k:new T.Color(k).toArray();for(let i=0;i<3;i++){this.c.push(r,g,l);this.u.push(...(uv?uv[i]:[0,0]))}}
 scatola(w,h,d,x,y,z,k){const [X,x1,Y,y1,Z,z1]=[x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2];this.q([X,Y,z1],[x1,Y,z1],[x1,y1,z1],[X,y1,z1],k);this.q([x1,Y,Z],[X,Y,Z],[X,y1,Z],[x1,y1,Z],k);this.q([X,Y,Z],[X,Y,z1],[X,y1,z1],[X,y1,Z],k);this.q([x1,Y,z1],[x1,Y,Z],[x1,y1,Z],[x1,y1,z1],k);this.q([X,y1,z1],[x1,y1,z1],[x1,y1,Z],[X,y1,Z],k);this.q([X,Y,Z],[x1,Y,Z],[x1,Y,z1],[X,Y,z1],k);return this}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.computeVertexNormals();return g}}
let MAT=null
const materiali=()=>MAT??=(()=>{
 const suolo=texture(512,512,c=>{c.fillStyle='#4a3a2b';c.fillRect(0,0,512,512);let n=11;const r=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(20,12,6,.12)':'rgba(170,130,90,.07)';c.fillRect(r()*512,r()*512,20+r()*120,1+r()*2)}c.strokeStyle='rgba(16,10,6,.5)';c.lineWidth=2;for(let y=0;y<32;y++)for(let x=0;x<33;x++){const X=x*16+(y%2)*8,Y=y*16;c.beginPath();c.moveTo(X,Y-5);c.lineTo(X+5,Y);c.lineTo(X,Y+5);c.lineTo(X-5,Y);c.closePath();c.stroke()}});suolo.wrapS=suolo.wrapT=T.RepeatWrapping;suolo.anisotropy=8
 return {vario:new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08,emissive:0xfff2dc,emissiveIntensity:.05}),suolo:new T.MeshStandardMaterial({map:suolo,roughness:.82,emissive:0xfff2dc,emissiveIntensity:.02}),luce:new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff6e4,emissiveIntensity:2.2})}})()
/** mezza larghezza del vano all'altezza h: sopra le fiancate si stringono */
const mezzoVano=h=>h<=VANO.y+.6?VANO.w:VANO.w+(VANO.su-VANO.w)*Math.min(1,(h-VANO.y-.6)/(VANO.alto-VANO.y-.6))
/** il vano: z=0 sulla soglia, poi verso il muso. Un solo modello per tutti i furgoni */
let vanoGeo=null
const vano=()=>vanoGeo??=(()=>{const {w,su,y,alto,lungo}=VANO,mezzo=h=>mezzoVano(h),F=new Facce(),P=new Facce(),L=new Facce(),B=0xd9dad6,LG=0xa98a63,N=6,ombra=(k,t)=>new T.Color(k).multiplyScalar(1-.34*t).toArray()
 for(let i=0;i<N;i++){const z=-lungo*i/N,q=-lungo*(i+1)/N,t=(i+.5)/N,my=y+.6
  P.q([-w,y,z],[w,y,z],[w,y,q],[-w,y,q],0xffffff,[[0,z/.72],[2,z/.72],[2,q/.72],[0,q/.72]])
  for(const s of [-1,1]){const R=(a,b,k)=>{const Q=[[s*mezzo(a),a,z],[s*mezzo(b),b,z],[s*mezzo(b),b,q],[s*mezzo(a),a,q]];F.q(...(s>0?Q:Q.reverse()),ombra(k,t))};R(y,my,LG);R(my,alto,B)}
  F.q([-su,alto,q],[su,alto,q],[su,alto,z],[-su,alto,z],ombra(0xe4e5e1,t))}
 F.q([-w,y,-lungo],[w,y,-lungo],[w,y+.6,-lungo],[-w,y+.6,-lungo],ombra(0xb9bcbb,.9));F.q([-w,y+.6,-lungo],[w,y+.6,-lungo],[su,alto,-lungo],[-su,alto,-lungo],ombra(0xb9bcbb,.9))
 for(const h of [y+.32,y+.66,y+1])F.scatola(w*2-.1,.035,.02,0,h,-lungo+.01,ombra(0x9ea1a1,.8))
 for(let i=0;i<4;i++){const z=-.3-i*.56,t=-z/lungo;const k=ombra(0xc6c8c4,t),a=y+.62,b=alto,d=.022,e=.028;for(const s of [-1,1]){const x=s*mezzo(a),X=s*su,i=x-s*d,I=X-s*d,f=(...Q)=>F.q(...(s>0?Q:Q.reverse()),k);f([i,a,z+e],[I,b,z+e],[I,b,z-e],[i,a,z-e]);f([x,a,z+e],[X,b,z+e],[I,b,z+e],[i,a,z+e]);f([i,a,z-e],[I,b,z-e],[X,b,z-e],[x,a,z-e])}F.scatola(su*2,.022,.05,0,alto-.011,z,ombra(0xc9cbc7,t))}
 // binari per le cinghie, passaruota e profili del pavimento
 for(const s of [-1,1]){F.scatola(.016,.05,lungo-.1,s*(w-.008),y+.6,-lungo/2,0x5b5f63);for(let i=0;i<8;i++)F.scatola(.006,.018,.05,s*(w-.018),y+.6,-.22-i*.24,0x16181a);F.scatola(.03,.03,lungo-.02,s*(w-.015),y+.015,-lungo/2,0x3a3d40);F.scatola(.17,.29,1,s*(w-.085),y+.145,-.79,0x3b3e42)}
 F.scatola(w*2-.02,.012,.07,0,y+.006,-.035,0x9fa3a6)
 for(const s of [-1,1])F.scatola(.05,.02,1.3,s*.42,alto-.01,-1,0x7c8084);for(const s of [-1,1])L.scatola(.034,.012,1.24,s*.42,alto-.024,-1)
 return {vario:F.geo(),suolo:P.geo(),luce:L.geo()}})()
/** contorno intero delle ante, in senso antiorario visto da dietro, con un punto in più verso ogni angolo del vano */
function contorno(F){const D=F.P.slice(1,-1),Q=[...D,...D.map(([x,y])=>[-x,y]).reverse()],cy=(VANO.y+VANO.alto)/2,R=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.24));for(let k=0;k<n;k++)R.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 for(const [X,Y] of [[1,-1],[1,1],[-1,1],[-1,-1]]){const t=Math.atan2(Y*(VANO.alto-VANO.y)/2,X*(Y>0?VANO.su:VANO.w)),A=p=>Math.atan2(p[1]-cy,p[0]);for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length];let u=t-A(a),d=A(b)-A(a);u=Math.atan2(Math.sin(u),Math.cos(u));d=Math.atan2(Math.sin(d),Math.cos(d));if(u>.01&&u<d-.01){const c=Math.cos(t),s=Math.sin(t),ex=b[0]-a[0],ey=b[1]-a[1],k=((cy-a[1])*c-(0-a[0])*s)/(ey*c-ex*s);R.splice(i+1,0,[a[0]+ex*k,a[1]+ey*k]);break}}}
 return R}
const bocca=(x,y)=>{const cy=(VANO.y+VANO.alto)/2,h=(VANO.alto-VANO.y)/2,dy=y-cy;let k=1;for(let n=0;n<8;n++)k=Math.min(mezzoVano(cy+dy*k)/Math.max(1e-6,Math.abs(x)),h/Math.max(1e-6,Math.abs(dy)));return [x*k,cy+dy*k]}
/**
 * prepara il cassone di un furgone già in scena e torna {mostra(stato,notte)}; null se il modello non è ancora caricato.
 * Le ante prendono i materiali di quel furgone, quindi anche il suo colore.
 */
export function cassone(root,kind){
 const F=FURGONI[kind],nodo=root.children[0];if(!F||!nodo||root.userData.attesa)return null
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(nodo.matrixWorld).invert(),X=larga(F),M=new T.Matrix4(),L=[],lamiera=[];let vernice=null,piu=0
 nodo.traverse(o=>{if(!escluso(o,root))L.push(o)});if(!L.length)return null
 const g=new T.Group();g.name='cassone';const A={};for(const l of [1,-1]){const a=A[l]=new T.Group();a.name=l>0?'anta_r':'anta_l';a.position.set(l*X,0,F.cerniera);g.add(a)}
 const metti=(a,geo,mat,x=0,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,0,z);m.receiveShadow=true;a.add(m);return m}
 for(const o of L){const r=ritaglia(o,M.multiplyMatrices(inv,o.matrixWorld),F);if(!r.resto)continue;const m=[].concat(o.material)[0],tinta=m.userData.role==='paint'
  for(const l of [1,-1])if(r[l]){metti(A[l],r[l],o.material,-l*X,-F.cerniera);if(tinta){lamiera.push(r[l]);if(r[l].attributes.position.count>piu){piu=r[l].attributes.position.count;vernice=m}}}
  sostituisci(o,M,F)}
 // l'abitacolo, montato dopo, toglie altri triangoli partendo dal modello intero: allora si ritaglia da capo
 const pezzi=L.map(o=>[o,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld)]);root.userData.ritaglia=()=>{for(const [o,m] of pezzi)sostituisci(o,m,F)};root.userData.intera=()=>{for(const [o] of pezzi)if(o.userData.modello){o.geometry=o.userData.modello;delete o.userData.modello;delete o.userData.whole;delete o.userData.start}}
 if(!vernice)return null
 const S=superficie(F,lamiera),{vario,suolo,luce}=materiali(),y0=F.P[0][1],y1=F.P.at(-1)[1]
 for(const l of [1,-1]){
  // lamiera interna e bordo dell'anta, col colore dell'auto; sopra il pannello scuro con la maniglia e i paletti
  const B=new Facce(),D=new Facce(),K=(i,j,m=.006)=>{const y=y0+m+(y1-y0-2*m)*j/S.NW,x=.003+(meta(F,y)-.003-m)*i/S.NU;return [x,y,S.z(x,y)]},a=(p,d)=>[l*p[0],p[1],p[2]-d],f=(o,p,q,r,s,k)=>l>0?o.q(p,q,r,s,k):o.q(s,r,q,p,k)
  for(let j=0;j<S.NW;j++)for(let i=0;i<S.NU;i++)f(B,a(K(i,j),SP),a(K(i,j+1),SP),a(K(i+1,j+1),SP),a(K(i+1,j),SP))
  const bordo=(p,q)=>f(B,a(p,.004),a(p,SP),a(q,SP),a(q,.004));for(let i=0;i<S.NU;i++){bordo(K(i+1,0),K(i,0));bordo(K(i,S.NW),K(i+1,S.NW))}for(let j=0;j<S.NW;j++){bordo(K(0,j),K(0,j+1));bordo(K(S.NU,j+1),K(S.NU,j))}
  const Q=(i,j,d)=>{const y=y0+.09+(y1-y0-.2)*j/8,x=.07+(meta(F,y)-.15)*i/4;return [l*x,y,S.z(x,y)-SP-d]},g1=0x3a3d41,g2=0x2a2c30
  for(let j=0;j<8;j++)for(let i=0;i<4;i++)f(D,Q(i,j,.014),Q(i,j+1,.014),Q(i+1,j+1,.014),Q(i+1,j,.014),j===4?g2:g1)
  const orlo=(p,q)=>{const e=[...p],h=[...q];e[2]+=.014;h[2]+=.014;f(D,e,p,q,h,0x1d1f22)};for(let i=0;i<4;i++){orlo(Q(i+1,0,.014),Q(i,0,.014));orlo(Q(i,8,.014),Q(i+1,8,.014))}for(let j=0;j<8;j++){orlo(Q(0,j,.014),Q(0,j+1,.014));orlo(Q(4,j+1,.014),Q(4,j,.014))}
  const zi=(x,y)=>S.z(x,y)-SP-.014;D.scatola(.13,.04,.03,l*.17,F.mano,zi(.17,F.mano)-.012,0x101214);D.scatola(.03,.22,.035,l*.095,F.mano+.02,zi(.095,F.mano)-.012,0x17191b);for(const [p,q] of [[y0+.12,F.mano-.13],[F.mano+.17,y1-.14]])D.scatola(.014,q-p,.014,l*.095,(p+q)/2,zi(.095,(p+q)/2)-.008,0x8f9498)
  D.scatola(X*.62,.05,.016,l*X*.5,y0+.62,zi(X*.5,y0+.62)-.006,0x24262a)
  metti(A[l],B.geo(),vernice,-l*X,-F.cerniera);metti(A[l],D.geo(),vario,-l*X,-F.cerniera)
 }
 // telaio: battuta verniciata, guarnizione nera, raccordo fino alla bocca del vano
 const C=contorno(F),zb=Math.min(...C.map(([x,y])=>S.z(x,y)))-SP-.075,J=new Facce(),R=new Facce(),r=(p,m)=>{const cy=(y0+y1)/2,d=Math.hypot(p[0],p[1]-cy);return [p[0]*(1-m/d),cy+(p[1]-cy)*(1-m/d)]}
 for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length],za=S.z(...a),zc=S.z(...b),P=(p,m,z)=>[...r(p,m),z],an=bocca(...a),bn=bocca(...b),A0=P(a,0,za-.004),B0=P(b,0,zc-.004),A1=P(a,.002,za-SP-.008),B1=P(b,.002,zc-SP-.008),A2=P(a,.02,za-SP-.01),B2=P(b,.02,zc-SP-.01),A3=P(a,.036,za-SP-.028),B3=P(b,.036,zc-SP-.028)
  J.q(A0,B0,B1,A1);R.q(A1,B1,B2,A2,0x2f3236);R.q(A2,B2,B3,A3,0x0c0d0f);R.q(A3,B3,[...bn,zb],[...an,zb],0x74787b)}
 const V=vano(),dentro=new T.Group();dentro.add(new T.Mesh(J.geo(),vernice),new T.Mesh(R.geo(),vario));for(const [q,m] of [[V.vario,vario],[V.suolo,suolo],[V.luce,luce]]){const o=new T.Mesh(q,m);o.position.z=zb;o.receiveShadow=m!==luce;dentro.add(o)}
 const P=mucchio(POSTI);dentro.add(P.g);g.add(dentro);nodo.add(g);let ultimo=''
 return {gruppo:g,bocca:zb,/** ante, pacchi e luce secondo lo stato del cassone; notte da 0 a 1 */
  mostra(q,notte=0){const su=q.dx>0||q.sx>0;dentro.visible=su;for(const l of [1,-1]){const p=l>0?q.dx:q.sx,a=A[l];a.rotation.y=l*angolo(p);const o=p>.02;if(a.userData.o!==o){a.userData.o=o;a.traverse(m=>{if(m.isMesh)m.castShadow=o})}}
   if(!su)return;vario.emissiveIntensity=.05+.2*notte;suolo.emissiveIntensity=.02+.08*notte;const k=q.pacchi.map(p=>p.t+':'+(p.k??1).toFixed(2)).join();if(k!==ultimo){ultimo=k;P.metti(q.pacchi.map((p,i)=>{const [x,y,z]=posto(q.pacchi,i,zb,p.k??1);return {t:p.t,x,y,z,a:((i*7)%5-2)*.018}}))}}}
}
