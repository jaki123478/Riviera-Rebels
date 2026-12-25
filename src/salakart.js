// Forme del Kartodromo del Lago: asfalto gommato, cordoli, ghiaia, muri di gomme, recinzione, box, torretta dei tempi, semaforo, ponte, tende, fari, avversari col casco, commissario, meccanici e podio. Misure e regole in kartodromo.js e garakart.js.
import * as T from 'three'
import {KD,ASSE,NP,DS,LUNGO,CURVE,CORDOLI,CORD,GHIAIA,PADDOCK,IMBOCCHI,VIALE,RACCORDO,BARRIERE,RAIL,MURETTO,GOMME,TORRE,TENDE,POSTIKART,ISCRIZIONI,ARCO,PONTE,PODIO,FARI,TRIBUNA,SQUADRONI,PARCHEGGIO,contornoMuro,puntoPista,traiettoria,px} from './kartodromo.js'
import {griglia,luci,classifica,tempo,SEMAFORO,inPista} from './garakart.js'
import {kart3d,pila,SQUADRE,SEDUTA,PIEDI} from './kart3d.js'
import {pilotaKart} from './guidatori.js'
import {human} from './human.js'
import {trofeo} from './movimenti/trofeo.js'
import {festeggia} from './movimenti/festeggia.js'
import {meccanicokart} from './movimenti/meccanicokart.js'
import {bandierascacchi} from './movimenti/bandierascacchi.js'
import {cityGlow} from './light.js'
const PI=Math.PI,Y=KD.y,C3=k=>new T.Color(k),FOLLA=['female_adult_06','male_adult_10','female_adult_11','male_adult_15','female_adult_14','male_adult_18'],LOOK=['male_adult_05','male_adult_11','male_adult_13','male_adult_03']
/** superfici piatte con colori ai vertici */
function suolo(){
 const P=[],C=[],U=[],I=[]
 return {
  /** fila di sezioni: ognuna è [[x,y,z,colore],…] con lo stesso numero di punti, da sinistra a destra guardando avanti */
  nastro(S){const n=S[0].length,b=P.length/3;for(const s of S)for(const [x,y,z,c] of s){P.push(x,y,z);C.push(c.r,c.g,c.b);U.push(x/3.2,z/3.2)}for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=b+i*n+j;I.push(a,a+1,a+n,a+1,a+n+1,a+n)}return this},
  poligono(L,y,c){const s=new T.Shape(L.map(([x,z])=>new T.Vector2(x,-z))),g=new T.ShapeGeometry(s),p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++){P.push(p.getX(i),y,-p.getY(i));C.push(c.r,c.g,c.b);U.push(p.getX(i)/3.2,-p.getY(i)/3.2)}for(const i of g.index.array)I.push(b+i);return this},
  rett(x,z,w,d,a,y,c){const u=Math.cos(a),v=Math.sin(a),b=P.length/3;for(const [i,k] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const X=x+u*i*w-v*k*d,Z=z+v*i*w+u*k*d;P.push(X,y,Z);C.push(c.r,c.g,c.b);U.push(X/3.2,Z/3.2)}I.push(b,b+2,b+1,b,b+3,b+2);return this},
  geo(){const g=new T.BufferGeometry(),N=new Float32Array(P.length);
   // tutte le facce guardano in su
   for(let i=0;i<I.length;i+=3){const [a,b,c]=[I[i]*3,I[i+1]*3,I[i+2]*3],ny=(P[b+2]-P[a+2])*(P[c]-P[a])-(P[b]-P[a])*(P[c+2]-P[a+2]);if(ny<0){const t=I[i+1];I[i+1]=I[i+2];I[i+2]=t}}
   for(let i=1;i<N.length;i+=3)N[i]=1
   g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}}
}
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const grana=(base,forza,n=128)=>{const t=tela(n,n,(g,w,h)=>{const d=g.createImageData(w,h);let s=7;for(let i=0;i<w*h;i++){s=(s*16807)%2147483647;const v=base+((s/2147483647)-.5)*forza;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const SPONSOR=[['KARTODROMO DEL LAGO','#c8201f','#fff'],['BAR CORALLO','#0f7f90','#fff3d6'],['GARAGE 73','#15171a','#f5c518'],['RIVIERA FM 98.5','#5b2bb0','#fff'],['LA MAREGGIATA','#17457a','#ffd36b'],['GOMME LIDO','#f2c200','#15171a'],['AUTOPORTO RIVA NOVA','#e8e6df','#b3261f'],['CLUB AURORA','#e4488f','#fff']]
/** tutto il kartodromo nel gruppo; restituisce l'aggiornamento per fotogramma (tempo, telecamera) */
export function kartodromo(group){
 const g=new T.Group();group.add(g);const N=traiettoria(),V=(x,y,z)=>new T.Vector3(x,y,z),mesh=(geo,m,o=g,ombra=true)=>{const q=new T.Mesh(geo,m);q.castShadow=ombra;q.receiveShadow=true;o.add(q);return q}
 // ---------------------------------------------------------------- terra
 const asf=suolo(),grigio=C3(0x5a5753),scuro=C3(0x373431),bordo=C3(0x67635c)
 {const S=[];for(let i=0;i<=NP;i++){const p=ASSE[i%NP],o0=N[i%NP].o,fr=N[(i+6)%NP].v<N[i%NP].v-.35?1:0,R=[];for(let j=0;j<=12;j++){const o=(j/12*2-1)*p.h,d=Math.abs(o-o0),k=Math.max(0,1-(d/1.9)**2)*(.62+.3*fr),c=bordo.clone().lerp(grigio,Math.min(1,(p.h-Math.abs(o))/1.2)).lerp(scuro,k);R.push([p.x+Math.cos(p.a)*o,Y,p.z+Math.sin(p.a)*o,c])}S.push(R)}asf.nastro(S)}
 const chiaro=C3(0x726e66);asf.poligono(PADDOCK,Y-.004,chiaro);for(const L of IMBOCCHI)asf.poligono(L,Y-.006,chiaro)
 asf.rett(RACCORDO[0][0],(RACCORDO[0][1]+RACCORDO[1][1])/2,5,(RACCORDO[1][1]-RACCORDO[0][1])/2,0,Y-.006,grigio)
 const mAsf=new T.MeshStandardMaterial({vertexColors:true,map:grana(226,58),roughness:.94,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,emissive:0x4a4e55,emissiveIntensity:0});mesh(asf.geo(),mAsf,g,false)
 {const v=suolo(),S=[];for(let z=VIALE.z0-3;z<=KD.z-KD.hl+13;z+=3){const y=z<VIALE.z0?8.02:8+(Y-8)*Math.min(1,(z-VIALE.z0)/32)+.004;S.push([[VIALE.x-VIALE.w,y,z,bordo],[VIALE.x,y,z,grigio],[VIALE.x+VIALE.w,y,z,bordo]])}v.nastro(S);mesh(v.geo(),mAsf,g,false)}
 // ghiaia nelle vie di fuga
 {const q=suolo(),a=C3(0xc9b48c),b=C3(0xb39d76);for(const l of [0,1]){const v=l?1:-1,G=GHIAIA[l];let S=[];const chiudi=()=>{if(S.length>1)q.nastro(S);S=[]};for(let i=0;i<=NP;i++){const w=G[i%NP],p=ASSE[i%NP];if(!w){chiudi();continue}const R=[];for(let j=0;j<=3;j++){const o=(p.h+1.4+w*j/3)*v;R.push([p.x+Math.cos(p.a)*o,Y-.012,p.z+Math.sin(p.a)*o,(i+j)%2?a:b])}S.push(v>0?R:R.reverse())}chiudi()}
  mesh(q.geo(),new T.MeshStandardMaterial({vertexColors:true,map:grana(205,110),roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),g,false)}
 // righe bianche, cordoli, griglia, traguardo, corsia box
 {const q=suolo(),b=C3(0xf1efe8),r=C3(0xc9231f),n=C3(0x17181a),gi=C3(0xf2c200)
  for(const v of [-1,1]){const S=[];for(let i=0;i<=NP;i++){const p=ASSE[i%NP];S.push([.2,.07].map(d=>{const o=(p.h-d)*v;return [p.x+Math.cos(p.a)*o,Y+.008,p.z+Math.sin(p.a)*o,b]}))}q.nastro(S)}
  for(const k of CORDOLI)for(let s=Math.ceil(k.da);s<k.a;s++){const c=((s%2)+2)%2?b:r,sez=s=>{const p=puntoPista(s);return [[-.02,.01],[.35,.03],[CORD.w-.12,.062],[CORD.w,.0]].map(([d,y])=>{const o=(p.h+d)*k.lato;return [p.x+Math.cos(p.a)*o,Y+y,p.z+Math.sin(p.a)*o,c]})};q.nastro([sez(s),sez(s+.5),sez(s+1)])}
  for(let k=0;k<12;k++){const t=griglia(k),f=(d,o,w,l)=>{const p=puntoPista(t.s+d,t.o+o);q.rett(p.x,p.z,w,l,p.a,Y+.009,b)};f(1.15,0,.85,.06);f(.75,-.8,.05,.4);f(.75,.8,.05,.4)}
  for(let i=0;i<20;i++)for(let j=0;j<3;j++){const p=puntoPista(-.6+j*.5,-4.75+i*.5);q.rett(p.x,p.z,.25,.25,p.a,Y+.01,(i+j)%2?b:n)}
  // corsia box: riga gialla, stalli, frecce, strisce al cancello
  {const [x0,z0]=px(620,376),[,z1]=px(1140,376);q.rett(x0,(z0+z1)/2,.07,(z1-z0)/2,0,Y+.006,gi)}
  for(const t of POSTIKART)for(const o of [-1,1])q.rett(t.x-.1,t.z+o*1.75,1.7,.05,0,Y+.006,b)
  for(let k=0;k<9;k++){const t=k%2;q.rett(VIALE.x-3+k*.75,KD.z-KD.hl+12.3,.2,1.1,0,Y+.006,t?b:gi)}
  for(const P of PARCHEGGIO)for(let i=0;i<=P.n;i++)q.rett(P.x,P.z0+i*2.8,2.5,.05,0,Y+.006,b)
  mesh(q.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,emissive:0x5a5a58,emissiveIntensity:0}),g,false).name='righe'}
 const mRighe=g.getObjectByName('righe').material
 // ---------------------------------------------------------------- muri di gomme: una pila sola, ripetuta curva per curva
 {const L=[];for(let k=0;k<3;k++){const y=k*.2;L.push([.2,y+.02],[.27,y],[.305,y+.05],[.305,y+.15],[.27,y+.2])}L.push([.17,.6]);const geo=new T.LatheGeometry(L.map(p=>new T.Vector2(...p)),10),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,side:T.DoubleSide}),o=new T.Object3D(),K=new Map();for(const q of GOMME){const k=q.c+'/'+Math.floor(q.n/60);(K.get(k)||K.set(k,[]).get(k)).push(q)}
  for(const l of K.values()){const q=new T.InstancedMesh(geo,m,l.length);l.forEach((t,i)=>{o.position.set(t.x,Y-.05,t.z);o.rotation.y=t.n*1.7;o.updateMatrix();q.setMatrixAt(i,o.matrix);const f=Math.floor(t.n/5)%4;q.setColorAt(i,C3(f===0?0xc22420:f===2?0xe9e7e0:0x1c1d1f))});q.castShadow=q.receiveShadow=true;q.computeBoundingSphere();g.add(q)}}
 // ---------------------------------------------------------------- cinta: muro, rete, pali, cartelloni
 const fisso=pila(),lampade=pila(),M=contornoMuro(),reti=[],cart=[]
 const muro=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.atan2(dz,dx);fisso.box((a[0]+b[0])/2,Y+.42,(a[1]+b[1])/2,l+.3,.96,.32,0xb9b7b0,0,0,-t);fisso.box((a[0]+b[0])/2,Y+.93,(a[1]+b[1])/2,l+.3,.08,.38,0xd9d7d0,0,0,-t);const n=Math.max(1,Math.round(l/3.2));for(let i=0;i<=n;i++){const x=a[0]+dx*i/n,z=a[1]+dz*i/n;fisso.asta([x,Y+.95,z],[x,Y+3.05,z],.032,0x7d8589,6)}fisso.asta([a[0],Y+3.03,a[1]],[b[0],Y+3.03,b[1]],.022,0x7d8589,5);reti.push([a,b,l]);return [l,t]}
 for(let i=0;i<M.length;i++){const a=M[i],b=M[(i+1)%M.length];if(i===M.length-1){muro(a,[VIALE.x-4.2,a[1]]);muro([VIALE.x+4.2,b[1]],b)}else muro(a,b)}
 {const P=[],U=[];for(const [a,b,l] of reti){const A=[a[0],Y+.95,a[1]],B=[b[0],Y+.95,b[1]],h=2.08;P.push(...A,...B,B[0],B[1]+h,B[2],...A,B[0],B[1]+h,B[2],A[0],A[1]+h,A[2]);U.push(0,0,l*2.2,0,l*2.2,h*2.2,0,0,l*2.2,h*2.2,0,h*2.2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.computeVertexNormals();const t=tela(64,64,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='rgba(168,176,180,.95)';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(w,w);c.moveTo(w,0);c.lineTo(0,w);c.stroke()});t.wrapS=t.wrapT=T.RepeatWrapping;const r=mesh(q,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.6,metalness:.4}),g,false);r.userData.noAO=true}
 const tsp=tela(1024,512,(c)=>{SPONSOR.forEach(([n,f,s],i)=>{const x=i%2*512,y=(i>>1)*128;c.fillStyle=f;c.fillRect(x,y,512,128);c.fillStyle=s;c.font='900 54px Arial Narrow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x+256,y+68,470);c.fillRect(x+16,y+110,480,5)})})
 /** cartellone: centro, larghezza, altezza, direzione verso cui guarda, numero dello sponsor */
 const cartello=(x,y,z,w,h,a,n)=>cart.push([x,y,z,w,h,a,n])
 {const S=[[M[1],M[2],1],[M[0],M[1],2],[M[4],M[3],1.6],[M[2],M[3],1.4]];let n=0;for(const [a,b,d] of S){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let nx=-dz/l,nz=dx/l;if((KD.x-(a[0]+b[0])/2)*nx+(KD.z-(a[1]+b[1])/2)*nz<0){nx=-nx;nz=-nz}for(let s=6;s<l-6;s+=6.4*d){const x=a[0]+dx*s/l,z=a[1]+dz*s/l;if(Math.abs(x-VIALE.x)<8&&z<KD.z-KD.hl+20)continue;cartello(x+nx*.18,Y+.47,z+nz*.18,5.2,.78,Math.atan2(nx,nz),n++%8)}}}
 // guardrail a due onde e muretto dei box
 RAIL.forEach((L,n)=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.atan2(dz,dx),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  if(n===MURETTO){fisso.box(x,Y+.5,z,l,1,.24,0xe4e2dc,0,0,-t);fisso.box(x,Y+1.02,z,l,.07,.34,0xc22420,0,0,-t);for(let k=0;k<l;k+=2.5)fisso.asta([a[0]+dx*k/l,Y+1,a[1]+dz*k/l],[a[0]+dx*k/l,Y+1.75,a[1]+dz*k/l],.02,0x7d8589,5);fisso.asta([a[0],Y+1.74,a[1]],[b[0],Y+1.74,b[1]],.018,0x7d8589,5);continue}
  for(const y of [.42,.62])fisso.box(x,Y+y,z,l+.06,.13,.07,0xaab1b5,0,0,-t);fisso.box(x,Y+.52,z,l+.06,.1,.035,0x8d9599,0,0,-t);const k=Math.max(1,Math.round(l/2.4));for(let j=0;j<=k;j++)fisso.box(a[0]+dx*j/k,Y+.32,a[1]+dz*j/k,.09,.74,.12,0x6f777b,0,0,-t)}})
 // barriere di plastica rosse e bianche sul raccordo chiuso
 for(const z of BARRIERE)for(let i=0;i<8;i++){const x=RACCORDO[0][0]-4.05+i*1.16,c=i%2?0xeceae4:0xc9231f;fisso.box(x,Y+.36,z,1.1,.72,.3,c,.06);fisso.box(x,Y+.1,z,1.12,.2,.46,c,.05)}
 // ---------------------------------------------------------------- semaforo sopra il traguardo
 const pt=puntoPista(ARCO.s),lato=(l,y=0,d=0)=>[pt.x+Math.cos(pt.a)*l+Math.sin(pt.a)*d,Y+y,pt.z+Math.sin(pt.a)*l-Math.cos(pt.a)*d],L0=pt.h+1.7
 for(const l of [-L0,L0]){for(const [i,k] of [[-.18,-.18],[.18,-.18],[.18,.18],[-.18,.18]]){fisso.asta(lato(l+i,0,k),lato(l+i,6.2,k),.035,0xc7ccd0,7)}for(let y=0;y<6;y+=.75){fisso.asta(lato(l-.18,y,-.18),lato(l+.18,y+.75,-.18),.016,0xc7ccd0,5);fisso.asta(lato(l+.18,y,.18),lato(l-.18,y+.75,.18),.016,0xc7ccd0,5)}fisso.box(...lato(l,.12),.9,.24,.9,0x8f8d87)}
 for(const [y,d] of [[5.3,-.18],[5.3,.18],[6.1,-.18],[6.1,.18]])fisso.asta(lato(-L0,y,d),lato(L0,y,d),.035,0xc7ccd0,7);for(let l=-L0;l<L0-.1;l+=.8)for(const d of [-.18,.18])fisso.asta(lato(l,5.3,d),lato(l+.8,6.1,d),.016,0xc7ccd0,5)
 const insegna=(w,h,f)=>new T.MeshStandardMaterial({map:tela(w,h,f),roughness:.5,emissive:0xffffff,emissiveMap:null,emissiveIntensity:0})
 const nome=insegna(1024,128,(c,w,h)=>{c.fillStyle='#101317';c.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#fff':'#101317';c.fillRect(i<8?i*16:w-256+i*16,j*32,16,32)}c.fillStyle='#fff';c.font='900 72px Arial Narrow, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('KARTODROMO DEL LAGO',w/2,h/2+6,720)});nome.emissiveMap=nome.map
 for(const d of [-1,1]){const q=mesh(new T.PlaneGeometry(9.6,1.2),nome);q.position.set(...lato(0,5.72,d*.26));q.rotation.y=-pt.a+(d>0?PI:0)}
 fisso.box(...lato(0,5.72),9.7,1.3,.4,0x15171a,0,0,-pt.a)
 // cinque luci rosse e una fila verde rivolte a chi aspetta in griglia
 const rosse=[],verdi=new T.MeshStandardMaterial({color:0x0d3b1c,emissive:0x23ff6a,emissiveIntensity:0,roughness:.35});fisso.box(...lato(0,4.72,-.1),3.5,.86,.22,0x101214,.05,0,-pt.a)
 for(let i=0;i<5;i++){const m=new T.MeshStandardMaterial({color:0x4a0e0c,emissive:0xff2a1c,emissiveIntensity:0,roughness:.35}),d=new T.CircleGeometry(.17,20);rosse.push(m);const p=lato(-1.3+i*.65,4.9,-.225),v=lato(-1.3+i*.65,4.52,-.225);for(const [k,q] of [[m,p],[verdi,v]]){const o=mesh(d,k,g,false);o.position.set(...q);o.rotation.y=-pt.a}}
 // ---------------------------------------------------------------- ponte a traliccio
 {const [a,b]=[PONTE.a,PONTE.b],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),t=Math.atan2(dz,dx),q=(s,o,y)=>[a[0]+dx/l*s-dz/l*o,Y+y,a[1]+dz/l*s+dx/l*o],col=0xc22420
  for(const s of [0,l])for(const [i,k] of [[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]])fisso.asta(q(s+i,k,0),q(s+i,k,7.1),.07,col,8);for(const s of [0,l])for(let y=0;y<5.6;y+=1.4)for(const k of [-.8,.8]){fisso.asta(q(s-.8,k,y),q(s+.8,k,y+1.4),.035,col,6);fisso.asta(q(s+k,-.8,y),q(s+k,.8,y+1.4),.035,col,6)}
  for(const o of [-.8,.8]){for(const y of [5.6,7.1])fisso.asta(q(-.8,o,y),q(l+.8,o,y),.07,col,8);const n=Math.round(l/1.5);for(let i=0;i<n;i++){fisso.asta(q(l*i/n,o,i%2?7.1:5.6),q(l*(i+1)/n,o,i%2?5.6:7.1),.035,col,6)}}
  fisso.box((a[0]+b[0])/2,Y+5.62,(a[1]+b[1])/2,l+1.6,.07,1.5,0x8d9599,0,0,-t);for(const o of [-.9,.9])cartello(...q(l/2,o,6.36),7.4,1.12,Math.atan2(-dz/l*o,dx/l*o),o>0?0:4)}
 // ---------------------------------------------------------------- torretta dei tempi
 const tx=TORRE.x,tz=TORRE.z,W=TORRE.w;for(let k=0;k<3;k++){const y=Y+k*2.9;fisso.box(tx,y+1.4,tz,W,2.8,W,k%2?0xe9e7e1:0xdedcd5);fisso.box(tx,y+2.84,tz,W+.5,.2,W+.5,0xc22420)}
 fisso.box(tx,Y+10.05,tz,W+1.5,.24,W+1.5,0x3a3f44);fisso.box(tx,Y+8.86,tz,W+1.2,.16,W+1.2,0x9aa1a5);for(const [i,k] of [[1,1],[1,-1],[-1,1],[-1,-1]])fisso.box(tx+i*2.9,Y+9.45,tz+k*2.9,.14,1.1,.14,0x3a3f44);fisso.asta([tx-1.8,Y+10.1,tz-1.8],[tx-1.8,Y+13.6,tz-1.8],.03,0x9aa1a5,6);for(let i=0;i<14;i++)fisso.box(tx-W/2-.55,Y+.1+i*.42,tz-W/2+.3+i*.33,.95,.06,.32,0x7d8589)
 const vetro=new T.MeshPhysicalMaterial({color:0x35505e,roughness:.08,metalness:.3,transparent:true,opacity:.62,emissive:0xffd9a0,emissiveIntensity:0});mesh(new T.BoxGeometry(W+.9,1.05,W+.9),vetro,g,false).position.set(tx,Y+9.45,tz)
 for(let k=0;k<3;k++)for(const [dx,dz,a] of [[W/2+.01,0,PI/2],[0,W/2+.01,0],[0,-W/2-.01,PI]]){if(k===1&&dx)continue;const q=mesh(new T.PlaneGeometry(3,1.2),vetro,g,false);q.position.set(tx+dx,Y+k*2.9+1.6,tz+dz);q.rotation.y=a}
 // tabellone luminoso verso il rettilineo e la griglia
 const lav=document.createElement('canvas');lav.width=512;lav.height=640;const cx=lav.getContext('2d'),tLed=new T.CanvasTexture(lav);tLed.colorSpace=T.SRGBColorSpace;const mLed=new T.MeshBasicMaterial({map:tLed,toneMapped:false});{const s=mesh(new T.PlaneGeometry(4.2,5.25),mLed,g,false);s.position.set(tx+W/2+.32,Y+5.6,tz);s.rotation.y=PI/2;fisso.box(tx+W/2+.15,Y+5.6,tz,.3,5.5,4.45,0x101214)}
 // ---------------------------------------------------------------- tende, iscrizioni, podio, coni, tavoli
 const teli=pila();for(const t of TENDE){const c=[0xf2f0ea,0xc9231f,0x1b5fc4][t.t],r=t.r,h=2.35;for(const [i,k] of [[1,1],[1,-1],[-1,1],[-1,-1]]){fisso.asta([t.x+i*r*.94,Y,t.z+k*r*.94],[t.x+i*r*.94,Y+h,t.z+k*r*.94],.035,0xd4d8da,7);fisso.box(t.x+i*r*.94,Y+.05,t.z+k*r*.94,.3,.1,.3,0x3a3f44)}
  const P=[],top=[t.x,Y+h+.95,t.z],Q=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([i,k])=>[t.x+i,Y+h,t.z+k]);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];P.push(...a,...top,...b);const a1=[a[0],a[1]-.24,a[2]],b1=[b[0],b[1]-.24,b[2]];P.push(...a,...b,...b1,...a,...b1,...a1)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.computeVertexNormals();teli.add(q,c)
  if(t.t!==1){fisso.box(t.x-.4,Y+.72,t.z,.7,.04,1.7,0xe9e7e1);for(const k of [-.75,.75])fisso.box(t.x-.4,Y+.36,t.z+k,.5,.7,.04,0x7d8589);fisso.box(t.x-.4,Y+.86,t.z-.35,.34,.24,.46,0xc22420,.02);fisso.box(t.x-.35,Y+.82,t.z+.4,.22,.18,.3,0x2a2e33,.02)}}
 mesh(teli.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}))
 {const t=TENDE[3];fisso.box(t.x+.6,Y+.5,t.z,.62,1,2.5,0xc22420,.03);fisso.box(t.x+.62,Y+1.02,t.z,.8,.05,2.7,0xe9e7e1);fisso.box(t.x+.5,Y+1.17,t.z-.7,.04,.26,.42,0x15171a);cartello(t.x+.925,Y+.52,t.z,2.3,.58,PI/2,0)}
 for(const [d,h,c] of [[0,.62,0xd9a52a],[-1.4,.42,0xb9c0c5],[1.4,.3,0xb0713a]]){fisso.box(PODIO.x,Y+h/2,PODIO.z+d,1.3,h,1.36,0xe9e7e1);fisso.box(PODIO.x+.66,Y+h/2,PODIO.z+d,.02,h*.8,1.1,c)}fisso.box(PODIO.x-.8,Y+1.5,PODIO.z,.08,3,4.6,0x15171a);cartello(PODIO.x-.75,Y+2.3,PODIO.z,4.4,1,PI/2,0)
 for(const [u,v] of [[600,352],[650,352],[690,352],[1100,352],[1125,352],[1150,356],[700,470],[770,470],[930,470]]){const [x,z]=px(u,v);fisso.add(new T.CylinderGeometry(.03,.14,.44,9),0xf26a12,new T.Matrix4().setPosition(x,Y+.24,z));fisso.box(x,Y+.02,z,.36,.04,.36,0xf26a12);fisso.add(new T.CylinderGeometry(.075,.1,.1,9),0xf4f2ea,new T.Matrix4().setPosition(x,Y+.28,z))}
 // officina aperta dietro gli stalli: banco, carrelli degli attrezzi, bombole, gomme di scorta
 {const [bx,bz]=px(890,432);for(let k=-2;k<=2;k++)fisso.asta([bx,Y,bz+k*8],[bx,Y+3,bz+k*8],.06,0xc7ccd0,8),fisso.asta([bx+5.2,Y,bz+k*8],[bx+5.2,Y+3.5,bz+k*8],.06,0xc7ccd0,8);fisso.box(bx+2.6,Y+3.3,bz,6.4,.1,33.4,0xe9e7e1,0,0,0,.096);fisso.box(bx+5.85,Y+3.6,bz,.12,.5,33.4,0xc22420);for(const k of [-12,-4,4,12]){fisso.box(bx+.4,Y+.45,bz+k,.7,.9,2.2,k%8?0x1b5fc4:0xc22420,.02);fisso.box(bx+.4,Y+.93,bz+k,.8,.05,2.3,0x9aa1a5);fisso.box(bx+.35,Y+1.06,bz+k-.6,.3,.2,.5,0x2a2e33,.02)}for(const k of [-8,0,8])for(let j=0;j<4;j++)fisso.add(new T.TorusGeometry(.11,.065,7,14),0x1c1d1f,new T.Matrix4().makeRotationX(PI/2).setPosition(bx+.35,Y+.07+j*.13,bz+k));cartello(bx+5.92,Y+3.6,bz-8,7,.46,PI/2,0);cartello(bx+5.92,Y+3.6,bz+8,7,.46,PI/2,5)}
 // tribuna in tubi con gradoni di legno, parapetto e tettuccio
 {const {x,z,l,file,passo,alto}=TRIBUNA;for(let i=0;i<file;i++){const u=x-passo*(i+.5),y=Y+alto*(i+1);fisso.box(u-.08,y,z,.42,.06,l,0xb98a55);fisso.box(u+.28,y-.36,z,.36,.05,l,0x8d9599);for(let k=0;k<=6;k++){const w=z-l/2+.2+k*(l-.4)/6;fisso.asta([u,Y,w],[u,y,w],.03,0x9aa1a5,6)}}
  const u=x-passo*file-.1,h=Y+alto*file;for(let k=0;k<=6;k++){const w=z-l/2+.2+k*(l-.4)/6;fisso.asta([u,Y,w],[u,h+2.5,w],.045,0xc7ccd0,7);fisso.asta([u,h+2.5,w],[x-1,h+2.9,w],.035,0xc7ccd0,6);if(k<6){fisso.asta([u,Y+.2,w],[u,h,w+(l-.4)/6],.022,0x9aa1a5,5)}}for(const y of [h+.5,h+1])fisso.asta([u,y,z-l/2+.2],[u,y,z+l/2-.2],.025,0xc7ccd0,6);fisso.box((u+x-1)/2,h+2.76,z,x-1-u+.5,.06,l+.3,0xc22420,0,0,0,.115);cartello(x-1+.32,h+2.86,z,8,.5,PI/2,0)
  for(const w of [-l/2+.05,l/2-.05])fisso.asta([x-.1,Y+.95,z+w],[u,h+1,z+w],.028,0xc7ccd0,6)}
 // furgoni delle squadre: cassone bianco con la fascia, cabina, ruote, tenda laterale
 for(const q of SQUADRONI){const c=[0xc22420,0x1b5fc4][q.c]||0x1f8a4c,{x,z}=q;fisso.box(x,Y+1.75,z+1,2.4,2.5,6.6,0xf0eee8,.06);fisso.box(x,Y+1.35,z+1,2.43,.5,6.62,c);fisso.box(x,Y+1.12,z-3.4,2.2,1.5,2,c,.12);fisso.box(x,Y+1.55,z-4.2,1.9,.7,.5,0x18222a,.06);fisso.box(x,Y+.45,z,2.1,.3,8.4,0x23262a);for(const w of [-3.3,1.9,3])for(const o of [-1.02,1.02])fisso.add(new T.CylinderGeometry(.42,.42,.28,16),0x1c1d1f,new T.Matrix4().makeRotationZ(PI/2).setPosition(x+o,Y+.42,z+w));fisso.box(x+2.4,Y+2.75,z+1,2.6,.05,5.6,c,0,0,0,-.09);for(const w of [-1.7,3.7])fisso.asta([x+3.6,Y,z+w],[x+3.6,Y+2.62,z+w],.03,0xc7ccd0,6);cartello(x+1.23,Y+2.35,z+1,5,.62,PI/2,q.c*3+1);fisso.box(x+2.3,Y+.42,z+2.4,.7,.84,1.6,0x2a2e33,.03);for(let j=0;j<3;j++)fisso.add(new T.TorusGeometry(.11,.065,7,14),0x1c1d1f,new T.Matrix4().makeRotationX(PI/2).setPosition(x+2.3,Y+.9+j*.13,z+2.2))}
 // cartelli delle distanze e numeri di curva
 const cifre=tela(1024,128,c=>{['100','50','1','2','3','4','5','6','7','8','9','10','11','12','13','14'].forEach((t,i)=>{const x=i*64;c.fillStyle=i<2?'#f4f2ea':'#c9231f';c.fillRect(x,0,64,128);c.fillStyle=i<2?'#15171a':'#fff';c.font='900 '+(i<2?34:46)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(t,x+32,66)})}),segni=[]
 {const T0=CURVE.filter(c=>c.a-c.da>12).sort((a,b)=>((a.da+LUNGO)%LUNGO)-((b.da+LUNGO)%LUNGO));T0.forEach((c,i)=>{const l=c.k>0?-1:1;for(const [d,n] of [[50,1],[4,i+2]]){if(n>15)continue;const p=puntoPista(c.da-d),o=(p.h+3.4)*l,x=p.x+Math.cos(p.a)*o,z=p.z+Math.sin(p.a)*o;if(d>40&&c.r>22)continue;fisso.asta([x,Y,z],[x,Y+1.5,z],.03,0x7d8589,6);segni.push([x-Math.sin(p.a)*.04,Y+1.35,z+Math.cos(p.a)*.04,.52,.9,Math.atan2(-Math.sin(p.a),Math.cos(p.a)),n])}})}
 // torri faro
 for(const [x,z] of FARI){fisso.asta([x,Y,z],[x,Y+11,z],.15,0x9aa1a5,10,.08);fisso.box(x,Y+.15,z,.7,.3,.7,0x8f8d87);const a=Math.atan2(KD.x-x,KD.z-z);fisso.box(x,Y+11,z,2.4,.12,.3,0x7d8589,0,0,a);for(let i=-1.5;i<=1.5;i++){const u=x+Math.cos(a)*i*.62,w=z-Math.sin(a)*i*.62;fisso.box(u,Y+11.3,w,.5,.42,.22,0x3a3f44,0,.5,a);lampade.box(u+Math.sin(a)*.12,Y+11.24,w+Math.cos(a)*.12,.44,.36,.03,0xfff6e0,0,.5,a)}}
 // cancello sul vialetto con l'insegna
 {const z=M[0][1],q=[VIALE.x-4.4,VIALE.x+4.4];for(const x of q){fisso.box(x,Y+2.6,z,.6,5.3,.6,0xe9e7e1);fisso.box(x,Y+5.32,z,.8,.16,.8,0xc22420)}fisso.box(VIALE.x,Y+5.7,z,10,1.3,.34,0x101317);for(const d of [-1,1]){const o=mesh(new T.PlaneGeometry(9.6,1.2),nome,g,false);o.position.set(VIALE.x,Y+5.7,z+d*.19);o.rotation.y=d>0?0:PI}}
 mesh(fisso.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12}));const mFari=new T.MeshStandardMaterial({vertexColors:true,emissive:0xfff2d8,emissiveIntensity:.05});mesh(lampade.geo(),mFari,g,false)
 const quadri=(L,tex,uv,riga)=>{const P=[],U=[],Nn=[];for(const [x,y,z,w,h,a,n] of L){const ux=Math.cos(a)*w/2,uz=-Math.sin(a)*w/2,p=[[x-ux,y-h/2,z-uz],[x+ux,y-h/2,z+uz],[x+ux,y+h/2,z+uz],[x-ux,y+h/2,z-uz]],[a0,b0,a1,b1]=uv(n),q=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];for(const i of [0,1,2,0,2,3]){P.push(...p[i]);U.push(...q[i]);Nn.push(Math.sin(a),0,Math.cos(a))}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));q.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));return mesh(q,new T.MeshStandardMaterial({map:tex,roughness:.55,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0}),g,false).material}
 const mCart=quadri(cart,tsp,n=>[n%2/2,1-((n>>1)+1)/4,(n%2+1)/2,1-(n>>1)/4]),mSeg=quadri(segni,cifre,n=>[n/16,0,(n+1)/16,1])
 // ---------------------------------------------------------------- avversari e gente dei box
 const mani=(()=>{const k=kart3d(0);k.muovi(0,0);return k.mani()})(),rivali=[],P0={seat:SEDUTA[1],z:SEDUTA[2],grips:mani,pegs:PIEDI}
 const rivale=(i,r)=>rivali[i]??=(()=>{const k=kart3d(r.squadra,r.numero),[t,,c]=SQUADRE[r.squadra%12],p=pilotaKart(LOOK[i%LOOK.length],P0,t,c);k.g.add(p);g.add(k.g);return {k,p,giro:0,sq:r.squadra}})()
 const gente=[];const persona=(i,look)=>gente[i]??=(()=>{const h=human(null,1,look);g.add(h.root);return h})()
 const [mx,mz]=[POSTIKART[4].x,POSTIKART[4].z],MECC=[{x:mx+.2,z:mz+1.12,a:0,t0:0,look:'construction_male_01'},{x:POSTIKART[1].x+.2,z:POSTIKART[1].z-1.12,a:PI,t0:6,look:'construction_male_03'}]
 const cp=puntoPista(6,ASSE[3].h+1.9),COMM={x:cp.x,z:cp.z,a:cp.a-PI/2}
 // bandiera a scacchi: 8 per 5 quadretti che ondeggiano
 const ban=new T.PlaneGeometry(.9,.66,8,4),bp=ban.attributes.position,bm=new T.MeshStandardMaterial({map:tela(128,96,(c,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++){c.fillStyle=(i+j)%2?'#fff':'#111';c.fillRect(i*16,j*16,16,16)}}),side:T.DoubleSide,roughness:.8}),bandiera=new T.Group(),telo=mesh(ban,bm,bandiera),asta=mesh(new T.CylinderGeometry(.012,.012,1.15,6),new T.MeshStandardMaterial({color:0xd4b27a,roughness:.7}),bandiera);asta.position.y=.42;g.add(bandiera)
 // coppa del vincitore
 const coppa=(()=>{const {P,I}=trofeo(22),q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();const m=mesh(q,new T.MeshStandardMaterial({color:0xe0b23c,metalness:.95,roughness:.22,side:T.DoubleSide}));m.visible=false;return m})()
 let prima=null,led=-1,podio=null
 const tabella=K=>{
  cx.fillStyle='#07090b';cx.fillRect(0,0,512,640);cx.fillStyle='#ffb11c';cx.font='900 44px Arial Narrow, Arial';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(K?.gara?K.gara.nome.toUpperCase():'KARTODROMO DEL LAGO',256,36,490);cx.fillStyle='#2b3136';cx.fillRect(16,66,480,3);cx.font='700 34px Consolas, monospace'
  const riga=(i,a,b,c='#e9f3ff')=>{cx.fillStyle=c;cx.textAlign='left';cx.fillText(a,18,98+i*42);cx.textAlign='right';cx.fillText(b,494,98+i*42)}
  if(K?.gara){const L=classifica(K);L.forEach((q,i)=>{const d=i?(L[0].s-q.s)/11:0;riga(i,String(i+1).padStart(2)+' '+q.nome.split(' ').at(-1).toUpperCase(),q.arrivo!=null?tempo(q.arrivo-SEMAFORO):i?'+'+d.toFixed(1):'G '+Math.min(K.gara.giri,Math.max(1,Math.floor(q.s/LUNGO)+1))+'/'+K.gara.giri,q.io?'#6dff9a':i<3?'#ffd36b':'#e9f3ff')})}
  else{const P=K?.prova,D=inPista.s?.kartData;riga(0,'GIRI LIBERI',P?String(P.giri):'');riga(2,'TEMPO',tempo(P?.tg));riga(3,'ULTIMO',tempo(P?.ultimo));riga(4,'MIGLIORE',tempo(P?.migliore),'#ffd36b');riga(6,'RECORD',tempo(D?.giro),'#6dff9a');riga(9,'GARE ALLA TENDA ROSSA','','#7fd4ff')}
  tLed.needsUpdate=true}
 return (time,cam,sim)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const c=cam?.position,d=c?Math.hypot(Math.max(0,Math.abs(c.x-KD.x)-KD.hw),Math.max(0,Math.abs(c.z-KD.z)-KD.hl)):0;g.visible=d<420;if(!g.visible)return
  const n=Math.min(1,cityGlow.value);mAsf.emissiveIntensity=.42*n;mRighe.emissiveIntensity=.6*n;mFari.emissiveIntensity=.05+5*n;vetro.emissiveIntensity=.55*n;mCart.emissiveIntensity=mSeg.emissiveIntensity=.42*n;nome.emissiveIntensity=.05+.75*n
  const s=sim||inPista.s,K=s?.kart,l=K?.gara?luci(K.t):null;rosse.forEach((m,i)=>m.emissiveIntensity=l&&i<l.rosse?3.2:0);verdi.emissiveIntensity=l?.verde?3:0
  if(d<140&&Math.floor(time*3)!==led){led=Math.floor(time*3);tabella(K)}
  // avversari in gara, oppure chi gira per conto suo
  const R=K?.gara?K.rivali:s?.kartVivi?.rivali||[]
  for(let i=0;i<Math.max(R.length,rivali.length);i++){const r=R[i];if(!r){if(rivali[i])rivali[i].k.g.visible=false;continue}
   const q=rivale(i,r),e=c?Math.hypot(r.x-c.x,r.z-c.z):0;if(q.sq!==r.squadra||q.nu!==r.numero){q.sq=r.squadra;q.nu=r.numero;q.k.colora(r.squadra,r.numero)}
   q.k.g.visible=e<300;if(!q.k.g.visible)continue;q.giro=(q.giro+r.v*dt)%1e4;q.k.g.position.set(r.x,Y+(r.v>3?Math.abs(Math.sin(time*31+i))*.002:0),r.z);q.k.g.rotation.y=-(r.a+(r.spin>0?Math.sin(r.spin*9)*.35:0));q.k.muovi(q.giro,r.sterzo||0);q.p.visible=e<170;q.p.userData.fill?.()}
  // commissario col drappo, meccanici ai box, podio
  const vicino=c&&Math.hypot(c.x-COMM.x,c.z-COMM.z),arrivi=K?.gara&&(K.fine!=null||K.rivali.some(r=>r.arrivo!=null))
  if(vicino<110){const h=persona(0,LOOK[3]),f=[Math.sin(COMM.a),-Math.cos(COMM.a)],r=[Math.cos(COMM.a),Math.sin(COMM.a)],qui=(a,b,y)=>[COMM.x+f[0]*a+r[0]*b,Y+y,COMM.z+f[1]*a+r[1]*b],b=arrivi?bandierascacchi(time,0):{giro:-.2,alza:-1.05,piega:0};h.root.visible=true;h.style.suolo=Y
   const m=qui(.34,.3+.16*Math.sin(b.giro),1.12+.35*Math.max(-.6,b.alza));h.style.auto={giu:0,seat:.93,f:.04,r:.05*Math.sin(b.giro),su:0,km:[.2,1],piano:[1,1],mani:[qui(.05,-.27,.82),m],piedi:[qui(0,-.11,.06),qui(.05,.13,.06)]};h.pose(COMM.x,COMM.z,COMM.a,0,0,dt)
   bandiera.visible=true;bandiera.position.set(...m);bandiera.rotation.set(0,-COMM.a,-b.giro*.75-.1,'YXZ');telo.position.set(.47,.62,0);if(arrivi)for(let i=0;i<bp.count;i++){const u=i%9/8,w=bandierascacchi(time,u);bp.setZ(i,w.onda+w.piega)}else for(let i=0;i<bp.count;i++)bp.setZ(i,.05*Math.sin(time*2+i%9*.7)*(i%9)/8);bp.needsUpdate=true}else{if(gente[0])gente[0].root.visible=false;bandiera.visible=vicino<260}
  MECC.forEach((q,i)=>{const e=c?Math.hypot(c.x-q.x,c.z-q.z):1e9;if(e>70){if(gente[1+i])gente[1+i].root.visible=false;return}const h=persona(1+i,q.look),b=meccanicokart(time+q.t0),f=[Math.sin(q.a),-Math.cos(q.a)],r=[Math.cos(q.a),Math.sin(q.a)],qui=(a,b,y)=>[q.x+f[0]*a+r[0]*b,Y+y,q.z+f[1]*a+r[1]*b],G=b.giu,m=(a,b)=>a+(b-a)*G;h.root.visible=true;h.style.suolo=Y
   const dx=b.pollice?[.36,.2,1.18+.06*b.pollice]:[m(.05,.5),m(.27,.1)+.07*Math.cos(b.chiave*3),m(.84,.42)+.06*Math.sin(b.chiave*3)];h.style.auto={giu:G,seat:m(.93,.34),f:.03+.42*G-.2*b.guarda,r:.1*b.guarda,su:-.1*G,km:[.2+.7*G,.2+.7*G],piano:[1,1-.5*G],mani:[qui(m(.05,.46),m(-.27,-.16),m(.84,.4)),qui(...dx)],piedi:[qui(m(0,.12),-.13,.06),qui(m(.04,-.2),.13,.06)]};h.pose(q.x,q.z,q.a,0,0,dt)})
  // qualcuno sui gradoni: seduto, e quando passano i kart in gara si alza ad applaudire
  for(let i=0;i<6;i++){const {x,z,l,passo,alto}=TRIBUNA,r=[1,3,2,0,3,1][i],px=x-passo*(r+.5)-.02,pz=z-l/2+1.4+i*2.75+(i%2)*.5,y=Y+alto*(r+1)-.34,e=c?Math.hypot(c.x-px,c.z-pz):1e9;if(e>75){if(gente[6+i])gente[6+i].root.visible=false;continue}const h=persona(6+i,FOLLA[i]),su=K?.gara&&K.rivali.some(q=>Math.abs(q.z-z)<26&&Math.abs(q.x+1161)<9)?1:0,k=h.style.alzato=(h.style.alzato||0)+(su-(h.style.alzato||0))*Math.min(1,dt*2.2),b=k*(.5+.5*Math.sin(time*13+i));h.root.visible=true;h.style.suolo=y
   const m=o=>[px+.3+.06*k,y+(.56+.66*k),pz+o*(.13-.1*b*k)];h.style.auto={giu:1-k,seat:.44,f:.08+.02*Math.sin(time*.8+i*2),r:.04*Math.sin(time*.5+i),su:0,km:[.3,.3],piano:[1,1],mani:[m(-1),m(1)],piedi:[[px+.42-.2*k,y+.06,pz-.12],[px+.42-.2*k,y+.06,pz+.12]]};h.pose(px,pz,PI/2,0,0,dt)}
  // i primi tre avversari festeggiano sul podio dopo la gara; se sul podio ci sei tu, il tuo gradino resta libero
  if(K?.gara&&K.posto&&podio?.K!==K)podio={K,t:time,L:classifica(K).slice(0,3)}
  const e=podio&&time-podio.t<75&&c&&Math.hypot(c.x-PODIO.x,c.z-PODIO.z)<120;coppa.visible=!!e
  for(let i=0;i<3;i++){const q=podio?.L[i],on=e&&q&&!q.io;if(!on){if(gente[3+i])gente[3+i].root.visible=false;continue}const h=persona(3+i,LOOK[(i+1)%3]),b=festeggia(time+i*1.3),z=PODIO.z+[0,-1.4,1.4][i],y=Y+[.62,.42,.3][i],x=PODIO.x,su=b.salto;h.root.visible=true;h.style.suolo=y+su;h.style.tuta=SQUADRE[q.r?.squadra??0][0]
   const mano=o=>[x+.12+.12*b.braccia,y+su+.84+.98*b.braccia+.07*b.pugno*o,z+o*(.27+.06*b.braccia)];h.style.auto={giu:0,seat:.93,f:-.05*b.braccia,r:0,su:.2*b.braccia,km:[.8,.8],piano:[1,1],mani:[mano(-1),mano(1)],piedi:[[x,y+su+.06,z-.12],[x+.04,y+su+.06,z+.12]]};h.pose(x,z,PI/2,0,0,dt);if(i===0)coppa.position.set(x+.14+.12*b.braccia,y+su+.8+1*b.braccia,z)}
  if(e&&podio.L[0].io)coppa.position.set(PODIO.x,Y+.62,PODIO.z)
 }
}
