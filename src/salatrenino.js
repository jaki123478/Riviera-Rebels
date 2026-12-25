// Forme della Linea del Lago: viadotto, stazioni con porte di vetro sul binario, scale, pensiline, tabelloni e treno di tre carrozze (modello di Astra, rialzato nelle giuste proporzioni). Regole in trenino.js.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {treno as formaTreno} from './dola_treno.js'
import {LINEA,TRENO,FERMATE,BANCHINA,SCALA,PILASTRI,COLONNE,POSTI,SOSTA,scale,treno,muovi,arrivo} from './trenino.js'
import {hill} from './hills.js'
import {human} from './human.js'
import {passeggeroSeduto} from './guidatori.js'
import {viaggiatore} from './movimenti/viaggiatore.js'
import {portetreno} from './movimenti/portetreno.js'
import {giocata} from './casino.js'
import {cityGlow} from './light.js'
const PI=Math.PI,X=LINEA.x,Q=LINEA.banchina,Yf=LINEA.ferro,G=['male_adult_05','female_adult_09','business_male_04','female_adult_13','male_adult_15','female_adult_06','male_adult_11','female_adult_02','business_male_03','female_adult_11','male_adult_18','female_adult_14']
/** raccoglitore di pezzi colorati, divisi in tratti lungo la linea */
function pezzi(){
 const L=new Map(),dove=z=>Math.floor((z-LINEA.z0)/170),c=new T.Color(),m=new T.Matrix4(),e=new T.Euler(),q=new T.Quaternion()
 const o={
  geo(g,z,colore,k='cem'){if(!g.index)g=g.clone();else g=g.toNonIndexed();const n=g.attributes.position.count,C=new Float32Array(n*3),P=g.attributes.position,N=g.attributes.normal,U=new Float32Array(n*2);c.set(colore);for(let i=0;i<n;i++){C[i*3]=c.r;C[i*3+1]=c.g;C[i*3+2]=c.b;const a=Math.abs(N.getX(i)),b=Math.abs(N.getY(i));U[i*2]=(a>.6?P.getZ(i):P.getX(i))/2.4;U[i*2+1]=(b>.6?P.getZ(i):P.getY(i))/2.4}
   const h=new T.BufferGeometry();h.setAttribute('position',P);h.setAttribute('normal',N);h.setAttribute('uv',new T.BufferAttribute(U,2));h.setAttribute('color',new T.BufferAttribute(C,3));const key=k+dove(z);if(!L.has(key))L.set(key,[]);L.get(key).push(h);return o},
  box(x,y,z,w,h,l,colore,k,rx=0,ry=0,rz=0){return o.geo(new T.BoxGeometry(w,h,l).applyMatrix4(m.compose(new T.Vector3(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),new T.Vector3(1,1,1))),z,colore,k)},
  tubo(a,b,r,colore,k='met',lati=8){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),lati);g.applyMatrix4(m.compose(A.clone().add(B).multiplyScalar(.5),q.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),new T.Vector3(1,1,1)));return o.geo(g,(a[2]+b[2])/2,colore,k)},
  /** profilo [x,y] tirato lungo z */
  profilo(P,z0,z1,colore,k){const s=new T.Shape(P.map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:false,steps:1});g.translate(0,0,z0);g.computeVertexNormals();return o.geo(g,(z0+z1)/2,colore,k)},
  chiudi(M,gruppo){const R={};for(const [k,l] of L){const tipo=k.slice(0,3),g=mergeGeometries(l),me=new T.Mesh(g,M[tipo]);me.receiveShadow=true;me.castShadow=tipo!=='vet'&&tipo!=='luc';if(tipo==='vet')me.renderOrder=3;g.computeBoundingSphere();gruppo.add(me);(R[tipo]??=[]).push(me)}return R}}
 return o
}
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f?.(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.x=x;return t}
const grana=()=>{const t=tela(128,128,g=>{const d=g.createImageData(128,128);let s=11;for(let i=0;i<16384;i++){s=(s*16807)%2147483647;const v=236+((s/2147483647)-.5)*34-((i%128)<1||i<128?16:0);d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0)});t.wrapS=t.wrapT=T.RepeatWrapping;return t}
/** quota di un punto del modello del treno dopo averlo portato alle proporzioni vere: pavimento più basso, porte alte 1,92 m */
const alza=y=>y<1.5?y*.78:1.17+(y-1.5)*1.36
/** le tre carrozze unite per materiale; le ante del lato banchina restano a parte, divise in due gruppi che scorrono in versi opposti */
function convoglio(){
 const F=formaTreno(),fermi={},ante=[{},{}],add=(o,k,g)=>(o[k]??=[]).push(g),M=new T.Matrix4(),R=new T.Matrix4()
 const porteDi=[[-7.45,6.55],[-7.45,7.45],[-7.45,6.55]]
 ;[[F.motrice,-TRENO.passo,PI],[F.carrozza,0,0],[F.motrice,TRENO.passo,0]].forEach(([C,z,giro],n)=>{
  R.makeRotationY(giro);M.makeTranslation(0,0,z).multiply(R);const fuori=giro?-1:1
  for(const k in C){
   const g=C[k].index?C[k].toNonIndexed():C[k],P=g.attributes.position,N=g.attributes.normal,A=[[],[],[]]
   for(let i=0;i<P.count;i+=3){
    let dest=0;const xs=[0,1,2].map(e=>P.getX(i+e)),ys=[0,1,2].map(e=>P.getY(i+e)),zs=[0,1,2].map(e=>P.getZ(i+e)),x=(xs[0]+xs[1]+xs[2])/3
    if(x*fuori>1.3)for(const d of porteDi[n]){const m=Math.max(...zs.map(v=>Math.abs(v-d)));if(m<.845&&Math.min(...ys)>1.0&&Math.max(...ys)<3.1){dest=m>.795&&k==='nero'?-1:(zs[0]+zs[1]+zs[2])/3>d?1:2;break}}
    if(dest>=0)for(let e=0;e<3;e++)A[dest].push(i+e)
   }
   A.forEach((I,j)=>{if(!I.length)return;const p=new Float32Array(I.length*3),q=new Float32Array(I.length*3);I.forEach((v,e)=>{let y=P.getY(v);y=k==='sedili'?TRENO.pavimento+.33+(y-1.5):alza(y);p.set([P.getX(v),y,P.getZ(v)],e*3);q.set([N.getX(v),N.getY(v),N.getZ(v)],e*3)});const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(p,3));h.setAttribute('normal',new T.BufferAttribute(q,3));h.applyMatrix4(M)
    // per chi guarda da fuori le ante si dividono secondo il verso del mondo, non della carrozza
    if(!j)add(fermi,k,h);else add(ante[giro?2-j:j-1],k,h)})
  }
  for(const e of [-1,1])for(const k in F.carrello){const h=(F.carrello[k].index?F.carrello[k].toNonIndexed():F.carrello[k].clone());h.deleteAttribute('uv');h.applyMatrix4(new T.Matrix4().makeScale(1,.9,1)).translate(0,0,z+(giro?-1:1)*e*F.misure.passoCarrelli/2);add(fermi,k,h)}
  // telaio dei sedili e pavimento blu notte
  const rear=n===1?-11.76:-12.26,end=n===1?11.76:9.25,mid=(rear+end)/2,B=(x,y,zz,w,h,l,k)=>{const g=new T.BoxGeometry(w,h,l).toNonIndexed();g.deleteAttribute('uv');g.translate(x,y,zz);g.applyMatrix4(M);add(fermi,k,g)}
  for(let zz=rear+.78;zz<end-.3;zz+=.91)if(!porteDi[n].some(d=>Math.abs(zz-d)<1.17))for(const s of [-1,1])B(s*.805,TRENO.pavimento+.17,zz,.8,.34,.3,'grigio')
  B(0,TRENO.pavimento+.006,mid,2.64,.012,end-rear-.1,'moquette')
  for(const d of porteDi[n])for(const s of [-1,1])for(const e of [-1,1]){const g=new T.CylinderGeometry(.018,.018,1.72,8).toNonIndexed();g.deleteAttribute('uv');g.translate(s*1.0,TRENO.pavimento+.86,d+e*.92);g.applyMatrix4(M);add(fermi,'giallo',g)}
 })
 const unisci=o=>Object.fromEntries(Object.entries(o).map(([k,l])=>[k,mergeGeometries(l.map(g=>{const h=new T.BufferGeometry();h.setAttribute('position',g.attributes.position);h.setAttribute('normal',g.attributes.normal);return h}))]))
 // pantografo sul tetto della carrozza di mezzo
 const pan=F.pantografo;if(pan?.isBufferGeometry){const h=(pan.index?pan.toNonIndexed():pan.clone());h.deleteAttribute('uv');h.computeBoundingBox();h.translate(0,alza(4.02)-h.boundingBox.min.y,3.5);add(fermi,'nero',h)}
 return {fermi:unisci(fermi),ante:ante.map(unisci),alto:alza(4.09)}
}
/** tutta la linea nel gruppo; restituisce l'aggiornamento per fotogramma (tempo, telecamera) */
export function lineaTreno(group){
 const tutto=new T.Group();group.add(tutto);const S=(c,r,m,e)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e})
 const mCem=S(0xffffff,.9,0,{vertexColors:true,map:grana()}),mMet=S(0xffffff,.42,.62,{vertexColors:true}),mVet=S(0xa9cfd6,.06,.1,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}),mLuc=S(0xffffff,.5,0,{emissive:0xfff1d6,emissiveIntensity:.05}),p=pezzi()
 const CEM=0xb7b1a4,CHIARO=0xcfcabd,SCURO=0x8b8780,ACC=0x9aa3a8,BLU=0x1d5fa8,ANTR=0x3a4147
 // ---- viadotto ----
 const inStaz=z=>FERMATE.some(f=>Math.abs(z-f.z)<BANCHINA.l+.2)
 for(let z=LINEA.z0;z<LINEA.z1;z+=16){const b=Math.min(LINEA.z1,z+16);p.profilo([[X-1.05,5.24],[X+1.05,5.24],[X+1.45,5.72],[X+2.18,5.8],[X+2.18,6],[X-2.18,6],[X-2.18,5.8],[X-1.45,5.72]],z+.015,b-.015,CEM)
  p.box(X-2.12,6.3,(z+b)/2,.14,.62,b-z-.03,CHIARO)}
 for(let z=LINEA.z0;z<LINEA.z1;z+=2)if(!inStaz(z+1)&&!inStaz(z+2)&&!inStaz(z))p.box(X+2.12,6.3,z+1,.14,.62,1.985,CHIARO)
 for(const e of [LINEA.z0,LINEA.z1]){p.box(X,6.45,e,4.36,.9,.3,CHIARO);const s=e<0?1:-1;for(const x of [-.8,.8])p.tubo([X+x,6.95,e+s*.3],[X+x,6.95,e+s*.95],.13,0xb3261f);p.box(X,6.95,e+s*1,2.1,.34,.12,0xb3261f,'met')}
 for(const x of [-.72,.72])for(let z=LINEA.z0+1;z<LINEA.z1-1;z+=80)p.box(X+x,Yf-.08,Math.min(LINEA.z1-1,z+80)/2+z/2,.072,.16,Math.min(LINEA.z1-1,z+80)-z,0x6f6a66,'met')
 // blocchetti sotto le rotaie
 {const n=Math.floor((LINEA.z1-LINEA.z0-3)/.7)*2,g=new T.BoxGeometry(.42,.07,.24),m=S(0x7e7a73,.95,0),I=new T.InstancedMesh(g,m,n),A=new T.Matrix4();for(let i=0;i<n;i++)I.setMatrixAt(i,A.makeTranslation(X+(i%2?.72:-.72),6.0,LINEA.z0+1.5+(i>>1)*.7));I.computeBoundingSphere();I.receiveShadow=true;tutto.add(I);tutto.userData.blocchi=I}
 for(const c of PILASTRI){const y=c.y-.4,h=4.72-y;p.geo(new T.CylinderGeometry(.62,.74,h,20).translate(c.x,y+h/2,c.z),c.z,CEM);p.profilo([[c.x-.66,4.66],[c.x+.66,4.66],[c.x+1.12,5.25],[c.x-1.12,5.25]],c.z-.7,c.z+.7,CEM);p.geo(new T.CylinderGeometry(.98,1.06,.34,20).translate(c.x,c.y+.02,c.z),c.z,SCURO)}
 // linea elettrica: pali dal lato della campagna, mensola, filo di contatto e fune
 const filo=[],altoFilo=Yf+5.32;for(let z=LINEA.z0+5;z<LINEA.z1;z+=34){p.tubo([X-2.42,5.7,z],[X-2.42,altoFilo+1.25,z],.085,ACC);p.box(X-2.3,5.85,z,.4,.3,.4,SCURO);p.tubo([X-2.42,altoFilo+.95,z],[X+.1,altoFilo+.75,z],.035,ACC);p.tubo([X-2.42,altoFilo+.25,z],[X+.1,altoFilo+.75,z],.03,ACC);p.tubo([X,altoFilo+.75,z],[X,altoFilo,z],.014,ANTR)
  if(z+34<LINEA.z1)for(let i=0;i<8;i++){const a=z+i*4.25,b=a+4.25,f=t=>altoFilo+.75-.5*4*t*(1-t);filo.push(X,altoFilo,a,X,altoFilo,b,X,f(i/8),a,X,f((i+1)/8),b);if(i)filo.push(X,altoFilo,a,X,f(i/8),a)}}
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(filo,3));tutto.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x23272a,transparent:true,opacity:.8})))}
 // ---- stazioni ----
 const xm=(BANCHINA.x0+BANCHINA.x1)/2,wb=BANCHINA.x1-BANCHINA.x0,sx=(SCALA.x0+SCALA.x1)/2,sw=SCALA.x1-SCALA.x0,L=BANCHINA.l,tabelle=[]
 scale.forEach(({f,z2,z1,z0,zf,n1,n2,terra,metà},si)=>{
  const c=f.z,v=f.v
  p.box(xm,Q-.21,c,wb,.42,2*L,CEM).box(xm,Q-.004,c,wb,.02,2*L,0xa9a49b);p.box(BANCHINA.x0+.62,Q+.008,c,.42,.014,2*L-.4,0xe8b71c);p.box(BANCHINA.x0+.1,Q+.008,c,.2,.012,2*L-.2,0xe9e7e0)
  p.box(xm-.3,Q-.62,c,wb-1.2,.4,2*L-1,SCURO)
  for(const d of [-33,-20,-7,7,20,33]){const y=hill(X+3.9,c+d)-.3,h=Q-.8-y;p.geo(new T.CylinderGeometry(.3,.34,h,16).translate(X+3.9,y+h/2,c+d),c,CEM);p.box(X+3.4,Q-.86,c+d,2.9,.34,.5,CEM)}
  // parapetto dietro: vetro e corrimano, aperto allo sbarco della scala; testate chiuse
  const s0=z2-v*2.4,tratti=[[c-v*L,s0],[z2,c+v*L]].map(([a,b])=>[Math.min(a,b),Math.max(a,b)])
  for(const [a,b] of tratti){const n=Math.max(1,Math.round((b-a)/1.6)),l=(b-a)/n;for(let i=0;i<=n;i++)p.box(BANCHINA.x1-.02,Q+.55,a+i*l,.05,1.1,.05,ACC,'met');for(let i=0;i<n;i++)p.box(BANCHINA.x1-.02,Q+.53,a+(i+.5)*l,.016,.86,l-.12,0xffffff,'vet');p.tubo([BANCHINA.x1-.02,Q+1.12,a],[BANCHINA.x1-.02,Q+1.12,b],.028,ACC)}
  for(const e of [-1,1]){p.box(xm,Q+.53,c+e*L,wb-.1,.9,.016,0xffffff,'vet');p.tubo([BANCHINA.x0,Q+1.12,c+e*L],[BANCHINA.x1,Q+1.12,c+e*L],.028,ACC);for(const x of [BANCHINA.x0+.03,xm,BANCHINA.x1-.03])p.box(x,Q+.55,c+e*L,.05,1.1,.05,ACC,'met')}
  // porte di vetro sul binario: campate fisse fra una porta e l'altra
  const D=TRENO.porte.map(d=>c+d);let da=c-L;for(const d of [...D,null]){const a=d==null?c+L:d-.9;if(a-da>.3){const n=Math.max(1,Math.round((a-da)/2.1)),l=(a-da)/n;for(let i=0;i<n;i++){p.box(BANCHINA.x0,Q+.7,da+(i+.5)*l,.02,1.2,l-.08,0xffffff,'vet')}for(let i=0;i<=n;i++)p.box(BANCHINA.x0,Q+.72,da+i*l,.09,1.44,.08,ANTR,'met');p.box(BANCHINA.x0,Q+.06,(da+a)/2,.1,.12,a-da,ANTR,'met').box(BANCHINA.x0,Q+1.42,(da+a)/2,.1,.09,a-da,ACC,'met')}if(d!=null){da=d+.9;p.box(BANCHINA.x0+.72,Q+.012,d,.8,.014,1.5,0x2f6f8f)}}
  // pensilina ad ala di gabbiano con strisce di luce
  p.profilo([[X+.55,Q+4.05],[X+3.3,Q+3.28],[X+5.95,Q+3.72],[X+5.95,Q+3.84],[X+3.3,Q+3.44],[X+.55,Q+4.18]],c-L+2,c+L-2,0xe6e8e8,'met')
  for(let d=-L+5;d<=L-5;d+=8.5){p.tubo([X+4.55,Q,c+d],[X+4.55,Q+3.5,c+d],.095,ANTR,'met',12);p.tubo([X+4.55,Q+2.7,c+d],[X+2.4,Q+3.5,c+d],.045,ANTR);p.box(X+4.55,Q+.05,c+d,.34,.1,.34,ANTR,'met')}
  for(let d=-L+4;d<L-4;d+=3.4)p.box(X+2.5,Q+3.46,c+d+1,.16,.035,2.2,0xffffff,'luc')
  // panchine, cestini, emettitrice
  for(const d of [-26,-12,2.5,15]){if(Math.abs(c+d-(z2-v*1.2))<4)continue;for(let i=0;i<4;i++)p.box(X+4.75-.13*i,Q+.46,c+d,.1,.035,2.1,0xa9773f);for(let i=0;i<2;i++)p.box(X+4.87,Q+.68+i*.17,c+d,.035,.11,2.1,0xa9773f);for(const e of [-.8,.8]){p.box(X+4.55,Q+.23,c+d+e,.4,.44,.05,ANTR,'met')}p.geo(new T.CylinderGeometry(.19,.17,.72,14).translate(X+4.95,Q+.36,c+d+1.6),c,0x2f6d4a,'met')}
  {const z=s0-v*1.3;p.box(X+5.05,Q+.85,z,.46,1.7,.78,BLU,'met').box(X+4.81,Q+1.28,z,.02,.36,.5,0x0c1418,'met').box(X+4.81,Q+.92,z-.12,.02,.16,.2,0xc7ccd0,'met').box(X+4.81,Q+.52,z,.03,.16,.34,0x14181b,'met').box(X+5.05,Q+1.74,z,.5,.07,.84,0xf2f4f4,'met')}
  // scala: gradini, pianerottolo, fianchi pieni, corrimano
  const grad=(da,ya,n,alz)=>{for(let i=0;i<n;i++){const y=ya+alz*(i+1),z=da-v*(i+.5)*SCALA.passo;p.box(sx,y-alz/2-.09,z,sw,alz+.18,SCALA.passo+.01,i%2?0xaaa59b:0xb1aca2);p.box(sx,y+.004,z+v*(SCALA.passo/2-.03),sw-.1,.012,.05,0x4b4a47)}}
  grad(zf,terra,n1,(metà-terra)/n1);grad(z1,metà,n2,(Q-metà)/n2);p.box(sx,metà-.16,(z0+z1)/2,sw,.32,Math.abs(z0-z1)+.02,CEM);p.box(sx,Q-.16,(z2+s0)/2,sw,.32,2.42,CEM)
  // fianchi: sagoma [z, y] della scala, dal suolo al corrimano
  for(const x of [SCALA.x0-.02,SCALA.x1+.02]){const dentro=x<sx,fine=dentro?z2:s0,B=[[zf,terra+.95],[z0,metà+.95],[z1,metà+.95],[z2,Q+.95],...(dentro?[]:[[s0,Q+.95]])],giuY=z=>hill(x,z)-.35,A=[...B,[fine,Q-.4],[z1,Math.max(giuY(z1),metà-2.4)],[z1-v*.01,giuY(z1)],[zf,giuY(zf)]],s=new T.Shape(A.map(([z,y])=>new T.Vector2(z,y))),g=new T.ExtrudeGeometry(s,{depth:.14,bevelEnabled:false});g.rotateY(-PI/2);g.translate(x+.07,0,0);g.computeVertexNormals();p.geo(g,c,CHIARO)
   for(let i=0;i<B.length-1;i++){const e=dentro?.12:-.12;p.tubo([x+e,B[i][1]-.02,B[i][0]],[x+e,B[i+1][1]-.02,B[i+1][0]],.026,ACC)}}
  p.box(sx,Q+.5,s0,sw,1,.1,CHIARO);p.box(sx,(Q-.4+metà-2.4)/2,z2-v*.2,sw,Q-metà+1.6,.2,CEM);{const h=Q-.5-terra;p.box(sx,terra+h/2,s0+v*.3,sw-.2,h+.5,.5,CEM)}
  p.geo(new T.CylinderGeometry(.09,.1,.95,12).translate(sx,terra+.45,zf+v*.5),c,0xe0b02a,'met')
  // insegne: nome sulla banchina e totem in fondo alla scala
  const nome=tela(1024,160,(g,w,h)=>{g.fillStyle='#14508f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,h-14,w,14);g.beginPath();g.arc(88,73,50,0,7);g.fill();g.fillStyle='#14508f';g.font='900 74px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('L',88,78);g.fillStyle='#fff';g.textAlign='left';g.font='800 88px "Barlow Condensed","Arial Narrow",Arial';g.fillText(f.nome.toUpperCase(),170,78,820)}),mn=S(0xffffff,.6,0,{map:nome,emissiveMap:nome,emissive:0xffffff,emissiveIntensity:.12})
  for(const d of [-22,0,22])for(const e of [0,1]){const m=new T.Mesh(new T.PlaneGeometry(3.2,.5),mn);m.position.set(X+3.9+(e?.03:-.03),Q+2.75,c+d);m.rotation.y=e?PI/2:-PI/2;tutto.add(m)}for(const d of [-22,0,22])for(const e of [-1.3,1.3])p.tubo([X+3.9,Q+3,c+d+e],[X+3.9,Q+3.5,c+d+e],.015,ANTR)
  {const z=zf+v*1.4,x=SCALA.x1+1.1,y=hill(x,z);p.box(x,y+1.9,z,.34,3.8,1.5,BLU,'met').box(x,y+.08,z,.6,.3,1.8,SCURO);const t=tela(256,640,(g,w,h)=>{g.fillStyle='#14508f';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(128,120,84,0,7);g.fill();g.fillStyle='#14508f';g.font='900 130px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('L',128,128);g.fillStyle='#fff';g.font='800 46px "Arial Narrow",Arial';['LINEA','DEL LAGO'].forEach((s,i)=>g.fillText(s,128,250+i*50));g.fillStyle='#ffd36b';f.nome.toUpperCase().split(' ').forEach((s,i)=>g.fillText(s,128,390+i*50));g.fillStyle='#fff';g.font='700 36px Arial';g.fillText('BINARIO ↑',128,560)}),mt=S(0xffffff,.6,0,{map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.12});for(const e of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(1.44,3.6),mt);m.position.set(x+e*.176,y+2,z);m.rotation.y=e*PI/2;tutto.add(m)}tabelle.push({mat:mt})}
  // tabellone degli arrivi
  const led=tela(768,192),ml=S(0xffffff,.5,0,{map:led,emissiveMap:led,emissive:0xffffff,emissiveIntensity:.9});for(const d of [-11,11]){p.box(X+3.9,Q+2.72,c+d,.12,.62,2.3,0x101417,'met');for(const e of [-1,1]){const m=new T.Mesh(new T.PlaneGeometry(2.2,.55),ml);m.position.set(X+3.9+e*.064,Q+2.72,c+d);m.rotation.y=e*PI/2;tutto.add(m)}}
  tabelle.push({mat:mn,led,i:si,era:''})
 })
 const R=p.chiudi({cem:mCem,met:mMet,vet:mVet,luc:mLuc},tutto)
 // ante di vetro sul binario: sei porte per stazione, due ante ciascuna
 const na=FERMATE.length*TRENO.porte.length*2,AV=new T.InstancedMesh(new T.BoxGeometry(.018,1.24,.86),mVet,na),AT=new T.InstancedMesh(mergeGeometries([[0,.62,.9,.06],[0,-.62,.9,.06],[-.43,0,.04,1.3],[.43,0,.04,1.3]].map(([z,y,l,h])=>new T.BoxGeometry(.034,h,l).translate(0,y,z))),S(0x5b666d,.4,.6),na);for(const m of [AV,AT]){m.frustumCulled=false;tutto.add(m)}
 const era=FERMATE.map(()=>-1),Mt=new T.Matrix4(),apri=(i,k)=>{if(Math.abs(era[i]-k)<.002)return;era[i]=k;TRENO.porte.forEach((d,j)=>[-1,1].forEach((e,q)=>{const n=(i*TRENO.porte.length+j)*2+q;Mt.makeTranslation(BANCHINA.x0+.055,Q+.73,FERMATE[i].z+d+e*(.44+.82*k));AV.setMatrixAt(n,Mt);AT.setMatrixAt(n,Mt)}));AV.instanceMatrix.needsUpdate=AT.instanceMatrix.needsUpdate=true};FERMATE.forEach((_,i)=>apri(i,0))
 // ---- treno ----
 const C=convoglio(),tr=new T.Group();tr.position.set(X,Yf,0);tutto.add(tr)
 const mt={carrozzeria:S(0xe8ebed,.34,.2,{side:T.DoubleSide,envMapIntensity:1.1}),fascia:S(0x1d62ad,.36,.2,{side:T.DoubleSide}),vetro:S(0x86aab4,.05,.15,{transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.4}),nero:S(0x17191c,.5,.2,{side:T.DoubleSide}),grigio:S(0x7b8388,.5,.45),sedili:S(0x24588c,.85,0),luci:S(0xfff3dc,.4,0,{emissive:0xffeccb,emissiveIntensity:.3}),moquette:S(0x33404c,.95,0),giallo:S(0xf0bd1f,.4,.3)}
 const pezzo=(o,g)=>{for(const k in o){const m=new T.Mesh(o[k],mt[k]);m.castShadow=k!=='vetro'&&k!=='luci'&&k!=='moquette';m.receiveShadow=true;if(k==='vetro')m.renderOrder=4;m.frustumCulled=true;g.add(m)}}
 pezzo(C.fermi,tr);const ante=C.ante.map(o=>{const g=new T.Group();pezzo(o,g);tr.add(g);return g})
 const seduti=POSTI.slice(1).map(([x,z,v],i)=>{const q=passeggeroSeduto(G[(i*5+1)%G.length]);q.position.set(x,TRENO.pavimento+.03,z+v*.02);q.rotation.y=v>0?PI:0;tr.add(q);return q})
 // ---- chi aspetta in banchina ----
 const gente=FERMATE.map(()=>[]),uscita=FERMATE.map((_,i)=>stagione(i))
 function stagione(i){return {via:-1e3+i}}
 let prima=null,mia=false,vibra=0
 const aspetta=(i,time,dt,cam)=>{
  const f=FERMATE[i],u=uscita[i],qui=treno.ferma===i,k=qui?treno.dentro:0,sbarco=scale[i];if(qui)u.via=time
  for(let n=0;n<4;n++){
   const h=gente[i][n]??=(()=>{const q=human(null,1,G[(i*4+n*3)%G.length]);tutto.add(q.root);q.root.userData.persona=1;return q})()
   const r=viaggiatore(n*2+i,qui?k:0,qui?treno.porte:0),casa=viaggiatore(n*2+i,0,0),W=q=>[BANCHINA.x0-(q.x+1)*1.05+(q.x>-1?0:.02),f.z+q.z/4*7.45]
   let [x,z]=W(r),a=-PI/2,passo=0,vis=1;const dopo=time-u.via-4-n*3.2
   if(qui){if(u.saliti!==u.via0){u.saliti=u.via0;}if(!r.visibile)vis=0;if(h.fuori){vis=0}if(r.cammina){const s=W(viaggiatore(n*2+i,k+.1,1));a=Math.atan2(s[0]-x,-(s[1]-z));passo=1.35}if(!r.visibile)h.fuori=1}
   else if(h.fuori){ // saliti sul treno: arriva qualcun altro dalle scale
    const [hx,hz]=W(casa),p0=[SCALA.x0+1,sbarco.z2-f.v*1.2],p1=[BANCHINA.x1-1.3,sbarco.z2-f.v*1.2],l0=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),l1=Math.hypot(hx-p1[0],hz-p1[1]),m=dopo*1.3
    if(m<=0)vis=0;else if(m<l0+l1){const q=m<l0?[p0,p1,m/l0]:[p1,[hx,hz],(m-l0)/l1];x=q[0][0]+(q[1][0]-q[0][0])*q[2];z=q[0][1]+(q[1][1]-q[0][1])*q[2];a=Math.atan2(q[1][0]-q[0][0],-(q[1][1]-q[0][1]));passo=1.3}else h.fuori=0
   }
   h.root.visible=!!vis&&Math.hypot(cam.x-x,cam.z-z)<85;if(!h.root.visible)continue
   h.style.suolo=Q+.006;h.style.auto=null;h.giro=(h.giro??a)+Math.atan2(Math.sin(a-(h.giro??a)),Math.cos(a-(h.giro??a)))*Math.min(1,dt*7);h.pose(x,z,h.giro,passo,0,dt)
  }
 }
 return (time,camera)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const s=giocata.chi,cam=camera.position
  muovi(dt,s,s?.share?Date.now()/1000:null)
  const lontano=Math.abs(cam.x-X);tutto.visible=lontano<620;if(!tutto.visible)return
  const notte=Math.max(0,cityGlow.value-.35);mLuc.emissiveIntensity=.05+notte*3.2;mt.luci.emissiveIntensity=.35+notte*2.2;for(const k of ['sedili','moquette'])(mt[k].emissive??=new T.Color).copy(mt[k].color),mt[k].emissiveIntensity=notte*.35;mt.carrozzeria.emissive.setHex(0xffe6c0);mt.carrozzeria.emissiveIntensity=notte*.05;for(const t of tabelle)t.mat.emissiveIntensity=.1+notte*.8
  tutto.userData.blocchi.visible=lontano<190
  vibra=Math.abs(treno.v)>1?Math.sin(time*23)*.004+Math.sin(time*7.1)*.006:0;tr.position.set(X+vibra*.6,Yf+vibra*.35,treno.z);tr.rotation.z=vibra*.35
  const dz=Math.max(0,Math.abs(cam.z-treno.z)-TRENO.mezzo),dist=Math.hypot(lontano,dz),q=treno.ferma>=0?portetreno(treno.dentro/SOSTA*20):{scatto:0,apre:0};treno.porte=Math.max(0,q.apre)
  ante.forEach((g,i)=>{g.position.set(q.scatto*.045,0,(i?-1:1)*q.apre*.76)});for(const p of seduti){p.visible=dist<110;if(p.visible)p.userData.fill?.()}
  FERMATE.forEach((f,i)=>apri(i,treno.ferma===i?q.apre:0))
  for(const t of tabelle)if(t.led&&Math.abs(cam.z-FERMATE[t.i].z)<90&&lontano<90){const m=arrivo(t.i),v=treno.ferma===t.i,txt=v?'in partenza':m>59?Math.floor(m/60)+' min':m<8?'in arrivo':Math.ceil(m/5)*5+' s';if(txt!==t.era){t.era=txt;const g=t.led.x;g.fillStyle='#07090a';g.fillRect(0,0,768,192);g.font='700 58px Consolas,monospace';g.textBaseline='middle';g.fillStyle='#ffb52e';g.textAlign='left';const d=v?FERMATE[treno.prossima].nome:treno.verso>0===(FERMATE[t.i].z>treno.z)?(treno.verso>0?'Porta Sud':'Porta Nord'):(treno.verso>0?'Porta Nord':'Porta Sud');g.fillText(d,24,60);g.textAlign='right';g.fillText(txt,744,136);t.led.needsUpdate=true}}
  FERMATE.forEach((f,i)=>{if(Math.hypot(lontano,Math.max(0,Math.abs(cam.z-f.z)-L))<80)aspetta(i,time,dt,cam);else for(const h of gente[i])h.root.visible=false})
  // chi viaggia guarda dal finestrino
  if(treno.chi&&s?.act===treno.chi){const [px,pz]=POSTI[0];giocata.occhio=[X+px+vibra*.6,Yf+2.52+vibra*.35,treno.z+pz];giocata.vista??={cam:giocata.occhio,aim:[0,0,0],io:0};giocata.vista.cam=giocata.occhio;if(mia){cam.set(...giocata.occhio);camera.updateMatrixWorld()}mia=true}
  else if(mia){mia=false;giocata.occhio=giocata.vista=null}
 }
}
