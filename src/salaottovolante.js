// Forme delle montagne russe «La Mareggiata»: binario a tre tubi, sostegni nel mare, stazione con pensilina, due treni di cinque vagoni, gente a bordo, luci la sera. Misure, tempi e regole stanno in ottovolante.js.
import * as T from 'three'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {MOLO,GIRO,BIGLIETTI,COLONNE,linea,pali,treni,treno,vagone,muovi,occhio} from './ottovolante.js'
import {lucciole} from './salalungomare.js'
import {passeggeroSeduto} from './guidatori.js'
import {cityGlow} from './light.js'
import {giocata} from './casino.js'
import {STREET} from './people.js'
const PI=Math.PI,TINTE=[[0xc81f25,0xf6e9c9],[0xf0a416,0x17457a]],V=(x,y,z)=>new T.Vector3(x,y,z)
/** unisce forme colorate in una sola, senza indici */
function pila(){
 const P=[],N=[],C=[],c=new T.Color()
 const q={add(g,colore,m){const h=g.index?g.toNonIndexed():g.clone();if(m)h.applyMatrix4(m);const p=h.attributes.position.array,n=h.attributes.normal.array;c.set(colore);for(let i=0;i<p.length;i+=3){P.push(p[i],p[i+1],p[i+2]);N.push(n[i],n[i+1],n[i+2]);C.push(c.r,c.g,c.b)}return q},
  box:(x,y,z,w,h,d,k,r=0,rx=0,ry=0)=>q.add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),k,new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,0)).setPosition(x,y,z)),
  asta(a,b,r,k,n=8,r1=r){const A=V(...a),d=V(...b).sub(A),l=d.length();return q.add(new T.CylinderGeometry(r1,r,l,n),k,new T.Matrix4().compose(A.addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.multiplyScalar(1/l)),V(1,1,1)))},
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}}
 return q
}
/** le rotaie, il tubo portante e la catena: tubi che seguono il tracciato */
function binario(){
 const r=linea(),P=[],N=[],C=[],I=[],c=new T.Color()
 const tubo=(s,u,ra,K,colore,a=0,b=r.n)=>{
  const chiuso=b-a===r.n,m=chiuso?r.n:b-a+1,base=P.length/3;c.set(colore)
  for(let k=0;k<m;k++){const j=(a+k)%r.n,p=r.P[j],S=r.S[j],U=r.U[j];for(let i=0;i<K;i++){const f=i/K*PI*2,cs=Math.cos(f),sn=Math.sin(f);for(let e=0;e<3;e++){const n=S[e]*cs+U[e]*sn;N.push(n);P.push(p[e]+S[e]*s+U[e]*u+n*ra)}C.push(c.r,c.g,c.b)}}
  for(let k=0;k<(chiuso?m:m-1);k++)for(let i=0;i<K;i++){const x=base+k*K+i,y=base+k*K+(i+1)%K,z=base+(k+1)%m*K+i,w=base+(k+1)%m*K+(i+1)%K;I.push(x,z,y,y,z,w)}
 }
 tubo(-.46,0,.06,7,0x23b3bd);tubo(.46,0,.06,7,0x23b3bd);tubo(0,-.55,.17,9,0x0f7f90);tubo(0,-.1,.035,4,0x34383b,8,r.cima)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g
}
/** vagone: x a destra, y in su, muso verso -z; quota 0 = rotaie. `testa` aggiunge il muso con i fari */
function vagoneForma([carrozza,fascia],testa){
 const q=pila(),SCURO=0x22262b,ACCIAIO=0x8f979c,gira=new T.Matrix4().makeRotationY(PI/2)
 const lato=new T.Shape();lato.moveTo(-1.06,.2);lato.lineTo(.98,.2);lato.quadraticCurveTo(1.12,.24,1.12,.5);lato.quadraticCurveTo(1.12,.98,.92,1.04);lato.quadraticCurveTo(.7,1.06,.5,.9);lato.quadraticCurveTo(.3,.76,.02,.78);lato.quadraticCurveTo(-.34,.82,-.52,1.16);lato.quadraticCurveTo(-.66,1.44,-.9,1.48);lato.quadraticCurveTo(-1.1,1.48,-1.1,1.2);lato.lineTo(-1.1,.3);lato.quadraticCurveTo(-1.1,.2,-1.06,.2)
 const fianco=new T.ExtrudeGeometry(lato,{depth:.05,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:2,curveSegments:7})
 for(const x of [-.66,.61])q.add(fianco,carrozza,gira.clone().setPosition(x,0,0))
 const lista=(punti,w,k,s=.05)=>{const C=new T.SplineCurve(punti.map(p=>new T.Vector2(...p))).getPoints(14),A=[],B=[];C.forEach((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(14,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/l*s,ny=-(b.x-a.x)/l*s;A.push(p);B.unshift(new T.Vector2(p.x-nx,p.y-ny))});q.add(new T.ExtrudeGeometry(new T.Shape([...A,...B]),{depth:w,bevelEnabled:false}),k,gira.clone().setPosition(-w/2,0,0))}
 lista([[1,.2],[1.13,.3],[1.14,.6],[1.06,.96],[.86,1.03],[.66,.98]],1.24,carrozza);lista([[-1.12,.22],[-1.12,.8],[-1.1,1.3],[-1.0,1.46]],1.24,carrozza)
 q.box(0,.27,0,1.24,.05,2.1,SCURO);for(const s of [-1,1]){q.box(s*.692,.5,.04,.014,.13,1.86,fascia,.006);q.box(s*.692,.34,.04,.014,.035,1.86,fascia)}
 // sedili sagomati e poggiatesta
 for(const x of [-.3,.3]){q.box(x,.62,.12,.5,.2,.54,SCURO,.07,.08);q.box(x,1.06,.5,.5,.88,.15,SCURO,.07,.16);q.box(x,1.55,.6,.34,.26,.13,SCURO,.06,.16);q.box(x,1.06,.415,.3,.7,.03,fascia,.012,.16);for(const s of [-1,1])q.box(x+s*.225,1.1,.42,.07,.72,.12,SCURO,.03,.16)}
 // carrello: assi, ruote sopra, di lato e sotto le rotaie
 q.box(0,.12,0,.66,.1,1.9,ACCIAIO,.03);const rota=new T.CylinderGeometry(.075,.075,.06,14).rotateZ(PI/2)
 for(const z of [-.72,.72]){q.box(0,.13,z,1.06,.07,.09,ACCIAIO);for(const s of [-1,1]){q.box(s*.57,.03,z,.05,.3,.3,0x4a5156,.02);for(const e of [-.1,.1])q.add(rota,0x16181a,new T.Matrix4().setPosition(s*.46,.135,z+e));q.add(rota,0x16181a,new T.Matrix4().setPosition(s*.46,-.13,z))}}
 q.asta([0,.14,.95],[0,.14,1.36],.035,0x3b4145)
 if(testa){q.add(new T.SphereGeometry(1,28,14,0,PI*2,0,PI/2).rotateX(-PI/2).scale(.655,.4,.62),carrozza,new T.Matrix4().setPosition(0,.6,-1.08));q.box(0,.62,-1.1,1.3,.09,.12,fascia,.03);for(const s of [-1,1])q.add(new T.CylinderGeometry(.125,.125,.09,18).rotateX(PI/2),0xd9dde0,new T.Matrix4().setPosition(s*.33,.66,-1.555))}
 return q.geo()
}
/** barra di sicurezza dei due posti, dal suo perno dietro i sedili */
function barra(){
 const q=pila();for(const s of [-1,1]){q.asta([s*.57,0,0],[s*.57,.2,-.34],.022,0xb9c0c5);q.asta([s*.57,.2,-.34],[s*.57,.21,-.55],.022,0xb9c0c5)}
 q.asta([-.57,.21,-.55],[.57,.21,-.55],.022,0xb9c0c5);for(const s of [-1,1])q.asta([s*.09,.21,-.55],[s*.5,.21,-.55],.045,0x1d2023,10);return q.geo()
}
const PERNO=V(0,.74,.44)
function cartello(testo,w,h,font,fondo){
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');if(fondo){g.fillStyle=fondo;g.fillRect(0,0,w,h);g.strokeStyle='#f6e9c9';g.lineWidth=6;g.strokeRect(9,9,w-18,h-18)}
 g.font=font;g.textAlign='center';g.textBaseline='middle';if(!fondo){g.lineJoin='round';g.lineWidth=h*.13;g.strokeStyle='#8f1218';g.strokeText(testo,w/2,h*.54,w*.95)}
 const s=g.createLinearGradient(0,h*.2,0,h*.8);s.addColorStop(0,'#fffbe8');s.addColorStop(1,'#ffcf5a');g.fillStyle=s;g.fillText(testo,w/2,h*.54,w*.95)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
/** monta tutto nel gruppo; restituisce l'aggiornamento per fotogramma (tempo, telecamera) */
export function montagneRusse(group){
 const r=linea(),tutto=new T.Group(),M=new T.Matrix4(),X=V(0,0,0),Y=V(0,0,0),Z=V(0,0,0);group.add(tutto)
 const smalto=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12}),opaco=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.05}),luce=new T.MeshStandardMaterial({color:0xfff2d2,emissive:0xffd890,emissiveIntensity:.05,roughness:.4})
 const centro=new T.Sphere(V(62,9,-108),82),posa=(g,m,ombra=true)=>{const o=new T.Mesh(g,m);o.castShadow=ombra;o.receiveShadow=true;tutto.add(o);return o},serie=(g,m,n,ombra=true)=>{const o=new T.InstancedMesh(g,m,n);o.boundingSphere=centro;o.castShadow=ombra;o.receiveShadow=true;tutto.add(o);return o}
 const base=(q,out)=>out.makeBasis(X.set(...q.S),Y.set(...q.U),Z.set(-q.T[0],-q.T[1],-q.T[2])).setPosition(...q.p)
 posa(binario(),smalto)
 // traverse: una al metro, a V verso il tubo portante
 {const q=pila();q.box(0,-.04,0,.92,.06,.09,0x23b3bd);for(const s of [-1,1])q.asta([s*.44,-.05,0],[s*.07,-.5,0],.036,0x23b3bd,5);const t=serie(q.geo(),smalto,r.n,false);for(let j=0;j<r.n;j++)t.setMatrixAt(j,base({p:r.P[j],S:r.S[j],U:r.U[j],T:r.T[j]},M))}
 // passerella di servizio lungo la salita
 {const q=pila(),l=r.ds*1.03;q.box(1.02,-.3,0,.62,.045,l,0x8d969b);q.box(.72,-.38,0,.5,.05,.07,0x8d969b);q.asta([1.31,-.3,0],[1.31,.72,0],.02,0xf1f2ef,6);for(const y of [.24,.72])q.asta([1.31,y,-l/2],[1.31,y,l/2],.02,0xf1f2ef,6)
  const da=14,n=r.cima-6-da,t=serie(q.geo(),opaco,n,false);for(let j=0;j<n;j++){const i=j+da;t.setMatrixAt(j,base({p:r.P[i],S:r.S[i],U:r.U[i],T:r.T[i]},M))}}
 // sostegni bianchi, puntoni e pile di cemento nel mare
 {const s=pila(),c=pila(),piede=(x,z)=>{c.box(x,-1.2,z,1.05,.8,1.05,0xa9a399,.06);c.asta([x,-7,z],[x,-1.5,z],.36,0x8f8a80,10)}
  for(const p of pali()){const R=.13+Math.min(.12,p.y*.006),i=p.j,U=r.U[i];s.asta([p.x,-.9,p.z],[p.x,p.y,p.z],R,0xf1f2ef,12);s.asta([p.x,p.y-.02,p.z],[p.x+U[0]*.2,p.y+U[1]*.2,p.z+U[2]*.2],.2,0xf1f2ef,12);s.add(new T.CylinderGeometry(R+.13,R+.13,.07,12),0xc9ccc9,new T.Matrix4().setPosition(p.x,-.77,p.z));piede(p.x,p.z);if(p.gamba){s.asta([p.gamba[0],-.9,p.gamba[1]],[p.x,p.y-.35,p.z],R*.8,0xf1f2ef,12);piede(...p.gamba)}}
  posa(s.geo(),smalto);posa(c.geo(),opaco,false)}
 // ---- stazione: trave sotto i binari, cancelletti, pensilina a botte, biglietteria ----
 const st=pila(),lc=pila(),RIGA=[0xc8262b,0xf6ecd4]
 st.box(34.05,-1.05,-149,2.1,.5,26,0xa9a399);for(let z=-161;z<-137;z+=5.5)st.box(34.05,-3.4,z,1,4.8,1,0x8f8a80);st.box(32.86,.02,-151,.3,.52,29.6,0xb5ab9b)
 // pensilina: arco da ovest a est, a strisce, con costole e colonne
 const arco=k=>{const f=k*PI;return [32.4-Math.cos(f)*4.3,4.15+Math.sin(f)*1.35]},K=14,z0=-162.4,z1=-139.6,strisce=16
 for(let i=0;i<strisce;i++)for(let k=0;k<K;k++){const [ax,ay]=arco(k/K),[bx,by]=arco((k+1)/K),l=Math.hypot(bx-ax,by-ay),d=(z1-z0)/strisce;st.add(new T.BoxGeometry(l+.012,.07,d),RIGA[i%2],new T.Matrix4().makeRotationZ(Math.atan2(by-ay,bx-ax)).setPosition((ax+bx)/2,(ay+by)/2,z0+d*(i+.5)))}
 for(const z of [z0,...COLONNE,z1])for(let k=0;k<K;k++){const A=arco(k/K),B=arco((k+1)/K);st.asta([A[0],A[1]-.09,z],[B[0],B[1]-.09,z],.06,0xf1f2ef,7)}
 for(const e of [0,1]){const [x,y]=arco(e);st.box(x,y-.03,(z0+z1)/2,.16,.24,z1-z0+.2,0xf6ecd4,.03)}
 for(const z of COLONNE){const y=5.32;st.add(new T.CylinderGeometry(.1,.14,y-.2,14),0xf1f2ef,new T.Matrix4().setPosition(29.6,.24+(y-.2)/2-.1,z));st.box(29.6,.34,z,.46,.22,.46,0xc8262b,.05);st.asta([29.6,3.6,z],[33.4,5.33,z],.05,0xf1f2ef,8);st.asta([29.6,3.1,z],[28.3,4.2,z],.045,0xf1f2ef,8)}
 for(let z=z0+1.4;z<z1;z+=2.8)for(const x of [30.3,33.6]){const y=arco(Math.acos(1-(x-28.1)/4.3)/PI)[1]-.13;lc.add(new T.CylinderGeometry(.16,.2,.07,14),0xffffff,new T.Matrix4().setPosition(x,y,z))}
 // parapetto verso i binari: varchi davanti a ogni vagone, con i cancelletti che si aprono a treno fermo
 const porte=[];for(let i=0;i<GIRO.vagoni;i++)porte.push(r.P[0][2]+i*GIRO.passo+.05)
 {const bordo=(a,b)=>{if(b-a<.1)return;for(const y of [.52,.9,1.28])st.asta([MOLO.x1,y,a],[MOLO.x1,y,b],.026,0xf1f2ef,7);for(let z=a;z<=b+.01;z+=(b-a)/Math.max(1,Math.round((b-a)/1.3)))st.asta([MOLO.x1,.24,z],[MOLO.x1,1.32,z],.036,0xc8262b,8)};let a=MOLO.z0+.3;for(const z of porte){bordo(a,z-.5);a=z+.5}bordo(a,MOLO.z1-.3)
  st.box(MOLO.x1-.32,.248,(porte[0]+porte.at(-1))/2,.14,.012,porte.at(-1)-porte[0]+2.2,0xf4c21c)}
 // transenne della fila
 for(const [ax,az,bx,bz] of [[24.6,-153,24.6,-147.4],[26.2,-154.6,26.2,-149],[27.8,-153,27.8,-147.4]]){for(const y of [.62,1.12])st.asta([ax,y,az],[bx,y,bz],.024,0xc3c9cc,7);for(let k=0;k<=3;k++)st.asta([ax+(bx-ax)*k/3,.24,az+(bz-az)*k/3],[ax+(bx-ax)*k/3,1.16,az+(bz-az)*k/3],.034,0x17457a,8)}
 // biglietteria a chiosco con tetto a spicchi
 {const {x,z}=BIGLIETTI,q=st;q.box(x,.75,z,2.7,1.02,2.7,0x17457a,.06);q.box(x,.32,z,2.86,.16,2.86,0xf6ecd4,.03);q.box(x,1.3,z,2.96,.09,2.96,0xf6ecd4,.03);for(const i of [-1,1])for(const j of [-1,1])q.box(x+i*1.26,1.95,z+j*1.26,.14,1.3,.14,0xf6ecd4,.03);q.box(x,2.64,z,2.9,.16,2.9,0xc8262b,.04)
  for(let i=0;i<8;i++)q.add(new T.ConeGeometry(2.25,1.15,3,1,true,i*PI/4,PI/4),RIGA[i%2],new T.Matrix4().setPosition(x,3.28,z));q.add(new T.SphereGeometry(.16,14,10),0xffcf5a,new T.Matrix4().setPosition(x,3.92,z));q.box(x+.2,1.75,z,1.5,.72,.5,0x3a2f28,.04)}
 posa(st.geo(),opaco);const lampade=posa(lc.geo(),luce,false)
 const vetro=new T.Mesh(new T.BoxGeometry(2.5,1.24,2.5),new T.MeshStandardMaterial({color:0xa9cad6,roughness:.08,metalness:.1,transparent:true,opacity:.3,depthWrite:false}));vetro.position.set(BIGLIETTI.x,1.95,BIGLIETTI.z);tutto.add(vetro)
 // cancelletti
 const cg=pila();cg.box(0,.36,-.46,.03,.05,.92,0xc8262b);cg.box(0,.84,-.46,.03,.05,.92,0xc8262b);for(const z of [-.02,-.31,-.61,-.9])cg.box(0,.6,z,.026,.52,.026,0xf1f2ef);const cancelli=serie(cg.geo(),opaco,porte.length,false)
 // insegne: grande sul tetto verso la strada, tavola all'ingresso, biglietti
 const scritte=[],segno=(testo,w,h,L,A,font,fondo,x,y,z)=>{const f=cartello(testo,w,h,font,fondo),m=new T.MeshStandardMaterial({map:f,emissiveMap:f,emissive:0xffffff,emissiveIntensity:.08,roughness:.6,transparent:!fondo,alphaTest:fondo?0:.35,side:T.DoubleSide}),o=new T.Mesh(new T.PlaneGeometry(L,A).rotateY(-PI/2),m);o.position.set(x,y,z);o.castShadow=!!fondo;tutto.add(o);scritte.push(m);return o}
 segno('LA MAREGGIATA',2048,300,15.5,2.27,'italic 900 215px "Arial Black",Arial,sans-serif',null,28.0,5.75,-151);{const q=pila();for(const z of [-157.5,-153.2,-148.8,-144.5]){q.asta([28.15,4.1,z],[28.15,6.7,z],.045,0x3b4145,7);q.asta([28.15,6.3,z],[30.1,5.2,z],.035,0x3b4145,7)}q.asta([28.12,5.1,-158],[28.12,5.1,-144],.035,0x3b4145,7);q.asta([28.12,6.35,-158],[28.12,6.35,-144],.035,0x3b4145,7);posa(q.geo(),opaco)}
 segno('MONTAGNE RUSSE',1024,128,6.2,.78,'700 74px Georgia,serif','#7c1015',14.93,3.5,(MOLO.varco[0]+MOLO.varco[1])/2);segno('BIGLIETTI',512,96,2,.375,'700 62px Georgia,serif','#7c1015',BIGLIETTI.x-1.47,2.64,BIGLIETTI.z)
 // ---- treni ----
 const nv=GIRO.vagoni,teste=TINTE.map(t=>serie(vagoneForma(t,true),smalto,1)),corpi=TINTE.map(t=>serie(vagoneForma(t,false),smalto,nv-1)),barre=serie(barra(),smalto,nv*2,false),fg=pila();for(const s of [-1,1])fg.add(new T.SphereGeometry(.1,14,10).scale(1,1,.45),0xffffff,new T.Matrix4().setPosition(s*.33,.66,-1.6));const fari=serie(fg.geo(),luce,2,false)
 // gente a bordo: posti sparsi, qualcuno con le braccia in alto; il vagone di testa resta libero
 const posti=[0,1].map(k=>Array.from({length:nv},(_,i)=>{const g=new T.Group();g.matrixAutoUpdate=false;tutto.add(g);if(i)for(const s of [-1,1])if((k*3+i*2+(s>0))%5!==1){const p=passeggeroSeduto(STREET[(k*11+i*4+(s>0)*2)%STREET.length],(k+i+(s>0))%3===0);p.position.set(s*.3,GIRO.piano,.16);g.add(p)}return g}))
 // la sera: due file di lucine lungo il binario, con l'onda che corre
 const P=[],F=[];for(let j=0;j<r.n;j++)for(const s of [-1,1]){const p=r.P[j],S=r.S[j],U=r.U[j];P.push(...[0,1,2].map(i=>p[i]+S[i]*s*.62-U[i]*.12));F.push(j/r.n*8)}
 for(let i=0;i<=44;i++)for(const e of [0,1]){const [x,y]=arco(e);P.push(x+(e?.1:-.1),y-.03,z0+(z1-z0)*i/44);F.push(i/11)}
 const luci=lucciole(P,F);tutto.add(luci)
 const su=new T.Object3D(),B=new T.Matrix4(),G=new T.Matrix4(),apri=[0,0];let era=null,mia=false,chiusi=-1
 return (time,camera)=>{
  const dt=era==null?0:Math.min(.1,Math.max(0,time-era));era=time;muovi(dt,treni.rete?Date.now()/1000:null)
  const cx=camera?.position.x??0,cz=camera?.position.z??0,d=Math.hypot(cx-60,cz+108),notte=Math.max(0,cityGlow.value-.4);tutto.visible=d<1300;if(!tutto.visible)return
  luci.visible=notte>.02;if(luci.visible)luci.userData.passo(time,notte);luce.emissiveIntensity=.05+notte*2.6;for(const m of scritte)m.emissiveIntensity=.08+notte*1.1
  let aperto=0
  for(const k of [0,1]){
   const q=treno(k),vuole=q.ferma&&q.u>.5&&q.u<GIRO.sosta-2.2?1:0;apri[k]+=(vuole-apri[k])*Math.min(1,dt*3.2);aperto=Math.max(aperto,apri[k])
   for(let i=0;i<nv;i++){
    const w=vagone(k,i);base(w,B);(i?corpi[k]:teste[k]).setMatrixAt(i?i-1:0,B);if(!i)fari.setMatrixAt(k,B)
    G.makeRotationX(apri[k]*1.15).setPosition(PERNO);barre.setMatrixAt(k*nv+i,M.multiplyMatrices(B,G))
    const g=posti[k][i],vicino=Math.hypot(cx-w.p[0],cz-w.p[2])<85;g.visible=vicino&&i>0;if(g.visible){g.matrix.copy(B);g.matrixWorldNeedsUpdate=true;for(const p of g.children)p.userData.fill?.()}
   }
   teste[k].instanceMatrix.needsUpdate=corpi[k].instanceMatrix.needsUpdate=true
  }
  barre.instanceMatrix.needsUpdate=fari.instanceMatrix.needsUpdate=true
  if(Math.abs(aperto-chiusi)>.002){chiusi=aperto;porte.forEach((z,i)=>cancelli.setMatrixAt(i,M.makeRotationY(aperto*1.5).setPosition(MOLO.x1,.24,z+.46)));cancelli.instanceMatrix.needsUpdate=true}
  // chi è a bordo guarda dal vagone di testa: la vista si inclina con il binario e resta libera
  if(treni.k>=0&&giocata.chi){const s=giocata.chi,o=occhio(treni.k,s.look??s.a,s.tilt||0,treni.act?.a??s.a),w=vagone(treni.k,0);su.quaternion.setFromRotationMatrix(base(w,B));giocata.occhio=o.E;giocata.vista={cam:o.E,aim:o.A,io:0,su,mira:1};mia=true}
  else if(mia){mia=false;giocata.occhio=giocata.vista=null}
 }
}
