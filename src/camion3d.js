// Le motrici del trasporto pesante: cabina a superficie unica con vetri veri, sportello, interni, telaio, ralla e ruote. Misure in camion.js.
// Coordinate: x destra, y su, z dietro. Il muso guarda verso -z.
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {MOTRICI,RIMORCHI,attaccato} from './camion.js'
import {suono} from './moto.js'
import {CABIN} from './abitacolo.js'
import {hands} from './mani.js'
import {interni,sportello,vano} from './internicamion.js'
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),std=(color,roughness=.6,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
/** materiali in comune fra motrici e rimorchi; le luci hanno ognuno le sue */
let M=null
export function materiali(){
 return M??={nero:std(0x15171a,.72),guarnizione:std(0x101214,.8,0,{side:T.DoubleSide}),gomma:std(0x1b1c1e,.92),plastica:std(0x24272b,.62),acciaio:std(0x8b9097,.38,.85),inox:std(0xd4d8dc,.16,1),cromo:std(0xe6e9ec,.08,1),alluminio:std(0xb9bdc2,.42,.8),telaio:std(0x2a2d31,.55,.45),fodera:std(0x55585c,.92),tessuto:std(0x2c3036,.95),pelle:std(0x6b4a33,.6),beige:std(0x9a9285,.9),
  vetro:new T.MeshPhysicalMaterial({color:0x26343b,roughness:.05,metalness:.1,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide}),fume:new T.MeshPhysicalMaterial({color:0x0c0f12,roughness:.08,metalness:.2,transparent:true,opacity:.72,side:T.DoubleSide}),lente:new T.MeshPhysicalMaterial({color:0xdfe8ee,roughness:.04,transparent:true,opacity:.28,depthWrite:false}),specchio:std(0xb8c6cf,.04,1),
  arancio:std(0xff8a1e,.35,0,{emissive:0xff6a00,emissiveIntensity:.35}),giallo:std(0xf0b51c,.55),rosso:std(0xb3161b,.45),bianco:std(0xe9ebee,.45),legno:std(0x7a5a3a,.9),ghiaia:std(0x8d877c,1)}
}
/** raccoglie forme per materiale e le unisce: una mesh per materiale */
export function banco(){
 const L=new Map()
 const q={add(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){const h=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(h.attributes))if(!['position','normal','uv'].includes(k))h.deleteAttribute(k);if(!h.attributes.uv)h.setAttribute('uv',new T.BufferAttribute(new Float32Array(h.attributes.position.count*2),2));h.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));if(!L.has(m))L.set(m,[]);L.get(m).push(h);return q},
  box:(m,x,y,z,w,h,d,r=.02,rx=0,ry=0,rz=0)=>q.add(m,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)):new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz),
  cil:(m,x,y,z,r,h,asse='y',n=20,r1=r)=>q.add(m,new T.CylinderGeometry(r1,r,h,n),x,y,z,asse==='z'?PI/2:0,0,asse==='x'?PI/2:0),
  asta(m,a,b,r,n=8){const A=V(...a),d=V(...b).sub(A),l=d.length(),g=new T.CylinderGeometry(r,r,l,n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));A.addScaledVector(d,.5);return q.add(m,g,A.x,A.y,A.z)},
  tubo:(m,P,r,n=24,k=8)=>q.add(m,new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V(...p))),n,r,k)),
  arco:(m,x,y,z,r,sp,w,a0=0,a1=PI)=>{const s=new T.Shape();s.absarc(0,0,r+sp,a0,a1,false);s.absarc(0,0,r,a1,a0,true);const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:18});g.translate(0,0,-w/2);return q.add(m,g,x,y,z,0,PI/2,0)},
  in(root,ombra=true){for(const [m,l] of L){const o=new T.Mesh(mergeGeometries(l),m);o.castShadow=ombra&&!m.transparent;o.receiveShadow=true;if(m.transparent){o.userData.noAO=true;o.renderOrder=2}root.add(o)}return root}}
 return q
}
/** ruota di camion: gomma scolpita e cerchio; g = gemellata (due gomme) */
let RUOTE=null
function forme(){
 if(RUOTE)return RUOTE
 const giro=(p,n)=>{const g=new T.LatheGeometry(p.map(([r,a])=>new T.Vector2(r,a)),n);g.rotateZ(-PI/2);return g}
 const gomma=giro([[.29,-.13],[.33,-.148],[.41,-.155],[.468,-.146],[.49,-.125],[.5,-.09],[.5,-.066],[.484,-.063],[.484,-.049],[.5,-.046],[.5,-.01],[.484,-.007],[.484,.007],[.5,.01],[.5,.046],[.484,.049],[.484,.063],[.5,.066],[.5,.09],[.49,.125],[.468,.146],[.41,.155],[.33,.148],[.29,.13]],40)
 // fuori = +x. davanti il disco è bombato in fuori, dietro (gemellate) è incavato
 const disco=k=>{const B=banco(),A=materiali(),o=k?-1:1;B.add(A.alluminio,giro([[.3,.13],[.285,.135],[.275,.1],[.262,.06],[.25,.02*o],[.19,.06*o+.0],[.15,.075*o],[.12,.08*o],[.115,.12*o+(k?.1:0)],[.1,.15*o+(k?.14:.0)],[.001,.155*o+(k?.14:0)]],36));B.add(A.alluminio,giro([[.292,-.13],[.292,.13]],36))
  for(let i=0;i<10;i++){const a=i/10*PI*2;B.cil(A.cromo,.085*o+(k?.02:0),Math.cos(a)*.168,Math.sin(a)*.168,.0145,.04,'x',6);B.cil(A.nero,.034*o,Math.cos(a+.314)*.222,Math.sin(a+.314)*.222,.023,.03,'x',12)}return B}
 return RUOTE={gomma,avanti:disco(false),dietro:disco(true)}
}
export function ruota(gemella,R=.5){
 const g=new T.Group(),q=new T.Group(),F=forme(),A=materiali();g.add(q);(gemella?F.dietro:F.avanti).in(q,false)
 for(const x of gemella?[0,-.335]:[0]){const o=new T.Mesh(F.gomma,A.gomma);o.position.x=x;o.castShadow=true;o.receiveShadow=true;q.add(o)}
 g.scale.set(R/.5,R/.5,R/.5);g.userData.q=q;return g
}
const scritta=(t,colore='#f2f4f6',font='800 88px "Barlow Condensed",Arial',w=512,h=110,sfondo=null)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(sfondo){x.fillStyle=sfondo;x.fillRect(0,0,w,h)}x.fillStyle=colore;x.font=font;x.textAlign='center';x.textBaseline='middle';const L=t.split('|');L.forEach((r,i)=>x.fillText(r,w/2,h*(i+.55)/L.length,w-16));const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m}
export const cartello=(t,w,h,o={})=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:scritta(t,o.colore,o.font,o.W||512,o.H||Math.round(512*h/w),o.sfondo),transparent:!o.sfondo,roughness:.45,metalness:o.metallo||0,polygonOffset:true,polygonOffsetFactor:-2}));return m}
const profilo=(K,y)=>{if(y<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(y<=K[i][0]){const u=(y-K[i-1][0])/(K[i][0]-K[i-1][0]);return K[i-1][1]+(K[i][1]-K[i-1][1])*u}return K.at(-1)[1]}
/** forma di ogni cabina: arretra = quanto il muso va indietro salendo, largo = quanto si stringe, alto = tetto, parabrezza e finestrino [y0,y1] */
const CAB={
 scaniar:{alto:3.78,lungo:2.42,r:.2,arretra:[[.36,.1],[.5,.02],[.8,0],[1.3,.01],[1.95,.05],[2.9,.2],[3.1,.27],[3.3,.42],[3.5,.66],[3.66,.98],[3.78,1.5]],largo:[[.36,-.05],[.55,0],[2.1,0],[2.95,-.03],[3.2,-.07],[3.45,-.15],[3.64,-.28],[3.78,-.55]],vetro:[1.96,2.8],porta:[1.98,2.7]},
 volvofh:{alto:3.86,lungo:2.5,r:.24,arretra:[[.36,.08],[.5,.01],[.85,0],[1.4,.03],[1.95,.09],[2.9,.33],[3.12,.42],[3.35,.58],[3.6,.85],[3.76,1.18],[3.86,1.62]],largo:[[.36,-.05],[.55,0],[2.1,0],[2.95,-.05],[3.2,-.09],[3.5,-.17],[3.7,-.3],[3.86,-.58]],vetro:[1.93,2.84],porta:[1.95,2.68]},
 sway:{alto:3.72,lungo:2.3,r:.28,arretra:[[.36,.09],[.5,.02],[.8,0],[1.3,.02],[1.95,.08],[2.88,.27],[3.08,.35],[3.28,.5],[3.48,.76],[3.62,1.08],[3.72,1.5]],largo:[[.36,-.06],[.55,0],[2.1,0],[2.9,-.04],[3.15,-.08],[3.4,-.17],[3.6,-.32],[3.72,-.58]],vetro:[1.98,2.8],porta:[2,2.68]}
}
const PORTA={da:.4,a:1.4,y0:1.16,y1:3}
/** la superficie della cabina come funzione: F = davanti (u=x), L e R = fianchi (u=z) */
function superficie(K,zf,W0){
 const Z=y=>zf+profilo(K.arretra,y),W=y=>W0+profilo(K.largo,y),r=K.r,g=.05
 const fronte=(x,y)=>{const w=W(y),t=Math.abs(x)-(w-r);return Z(y)+g*(x/w)**2+(t>0?r-Math.sqrt(Math.max(0,r*r-t*t)):0)},fianco=(z,y)=>{const t=Z(y)+g+r-z;return W(y)-(t>0?r-Math.sqrt(Math.max(0,r*r-Math.min(r,t)**2)):0)}
 return {Z,W,fronte,fianco,p:(s,u,y,o=0)=>s==='F'?[u,y,fronte(u,y)-o]:[(s==='L'?-1:1)*(fianco(u,y)+o),y,u]}
}
const griglia=(P,n,m,I)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
/** contorno di un rettangolo con gli angoli tondi */
function contorno(u0,u1,y0,y1,r,n=6){const L=[];for(const [cx,cy,a] of [[u1-r,y1-r,0],[u0+r,y1-r,PI/2],[u0+r,y0+r,PI],[u1-r,y0+r,PI*1.5]])for(let i=0;i<=n;i++){const b=a+i/n*PI/2;L.push([cx+Math.cos(b)*r,cy+Math.sin(b)*r])}return L}
/** pezza appoggiata sulla cabina: piena, seguendo le curve */
function toppa(S,s,u0,u1,y0,y1,o,r=.04,nu=10){
 const ys=[0,.15,.4,.7,1].map(k=>y0+r*k),righe=[...ys,...[1,2,3,4].map(k=>y0+r+(y1-y0-2*r)*k/5),...ys.map(y=>y1-(y-y0)).reverse()],P=[],I=[],n=nu+1
 for(const y of righe){const d=Math.min(y-y0,y1-y),e=d<r?r-Math.sqrt(Math.max(0,r*r-(r-d)**2)):0;for(let i=0;i<n;i++)P.push(...S.p(s,u0+e+(u1-u0-2*e)*i/nu,y,o))}
 for(let j=0;j<righe.length-1;j++)for(let i=0;i<nu;i++){const a=j*n+i,b=a+1,c=a+n+1,d=a+n;s==='L'?I.push(a,b,c,a,c,d):s==='R'?I.push(a,c,b,a,d,c):I.push(a,c,b,a,d,c)}
 return griglia(P,0,0,I)
}
/** cornice: anello fra due contorni tondi */
function cornice(S,s,u0,u1,y0,y1,o,w,r=.06){
 const A=contorno(u0,u1,y0,y1,r),B=contorno(u0+w,u1-w,y0+w,y1-w,Math.max(.012,r)),P=[],I=[],n=A.length;for(const [u,y] of [...A,...B])P.push(...S.p(s,u,y,o))
 for(let i=0;i<n;i++){const a=i,b=(i+1)%n,c=n+b,d=n+a;s==='L'?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)}
 if(s==='F')for(let i=0;i<I.length;i+=3)[I[i+1],I[i+2]]=[I[i+2],I[i+1]]
 return griglia(P,0,0,I)
}
/** guscio della cabina: fuori la lamiera, dentro il rivestimento; i vetri sono buchi veri, lo sportello sinistro è a parte */
function guscio(S,K,zf,W,ruotaZ){
 const zb=zf+K.lungo,[v0,v1]=K.vetro,[p0,p1]=K.porta,VX=1.0,PZ=[zf+PORTA.da+.12,zf+PORTA.a-.12],zd=[zf+PORTA.da,zf+PORTA.a]
 const ys=[...new Set([.36,.44,.52,.6,.7,.82,.95,1.06,PORTA.y0,1.3,1.5,1.72,1.88,v0,p0,2.2,2.45,p1,v1,2.92,PORTA.y1,3.08,3.16,3.24,3.32,3.4,3.48,3.56,3.62,3.67,3.72,3.76,3.81,K.alto].filter(y=>y<=K.alto))].sort((a,b)=>a-b)
 const lati=[zb,zb-.16,zb-.34,zb-.52,zb-.7,zd[1],PZ[1],...[.8,.6,.4,.2].map(k=>PZ[0]+(PZ[1]-PZ[0])*k),PZ[0],zd[0],zd[0]-.06]
 const col=[...lati.map(z=>({s:'L',u:z})),...[.12,.3,.5,.7,.88].map(k=>({s:'l',u:k})),...[-1.02,-VX,-.8,-.55,-.28,0,.28,.55,.8,VX,1.02].map(x=>({s:'F',u:x})),...[.88,.7,.5,.3,.12].map(k=>({s:'r',u:k})),...lati.slice().reverse().map(z=>({s:'R',u:z}))]
 const punto=(c,y,o)=>{
  if(c.s==='F')return S.p('F',cl(c.u,-(S.W(y)-K.r),S.W(y)-K.r),y,o)
  if(c.s==='l'||c.s==='r'){const a=c.u*PI/2,w=S.W(y)-K.r,x=w+(K.r+o)*Math.cos(a),z=S.Z(y)+.05*(1-.35*Math.sin(a))+K.r-(K.r+o)*Math.sin(a);return [c.s==='l'?-x:x,y,z]}
  // il passaruota: la lamiera si ferma sopra la gomma
  const z=Math.min(Math.max(c.u,S.Z(y)+.05+K.r),zb+Math.min(0,o)*1.6),d=z-ruotaZ,alto=Math.abs(d)<.64?.5+Math.sqrt(.64*.64-d*d):0,Y=Math.max(y,Math.min(alto,PORTA.y0));return S.p(c.s,z,Y,o)}
 const crea=o=>{const P=[],F=[[],[]],n=col.length;for(const y of ys)for(const c of col)P.push(...punto(c,y,o))
  for(let j=0;j<ys.length-1;j++)for(let i=0;i<n-1;i++){const A=col[i],B=col[i+1],a=ys[j],b=ys[j+1],fra=(x,p,q)=>x>=p-1e-6&&x<=q+1e-6
   if(A.s==='F'&&B.s==='F'&&fra(A.u,-VX,VX)&&fra(B.u,-VX,VX)&&fra(a,v0,v1)&&fra(b,v0,v1))continue
   const L=A.s===B.s&&/[LR]/.test(A.s);if(L&&fra(A.u,...PZ)&&fra(B.u,...PZ)&&fra(a,p0,p1)&&fra(b,p0,p1))continue
   const porta=A.s==='L'&&L&&fra(A.u,...zd)&&fra(B.u,...zd)&&fra(a,PORTA.y0,PORTA.y1)&&fra(b,PORTA.y0,PORTA.y1),I=F[porta?1:0],q=j*n+i,r=q+1,s=q+n+1,t=q+n;o<0?I.push(q,r,s,q,s,t):I.push(q,s,r,q,t,s)}
  // tetto chiuso e parete di dietro
  const J=(ys.length-1)*n,I=F[0];for(let i=0;i<Math.floor(n/2);i++){const a=J+i,b=J+i+1,c=J+n-2-i,d=J+n-1-i;if(b>c)break;o<0?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)}
  for(let j=0;j<ys.length-1;j++){const a=j*n,b=a+n-1,c=b+n,d=a+n;o<0?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d)}
  return F.map(I=>{const g=griglia(P,0,0,I).toNonIndexed();return g})}
 return {fuori:crea(0),dentro:crea(-.035),VX,PZ,zd,zb}
}
/** cruscotto col tachimetro vivo */
function strumenti(){
 const c=document.createElement('canvas');c.width=640;c.height=224;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let era='',f=0
 const quadro=(cx,k,etichetta,num,max)=>{x.strokeStyle='#39424c';x.lineWidth=10;x.beginPath();x.arc(cx,118,84,PI*.78,PI*2.22);x.stroke();x.strokeStyle=k>.86?'#ff5a36':'#7fd4ff';x.beginPath();x.arc(cx,118,84,PI*.78,PI*(.78+1.44*cl(k,.002,1)));x.stroke();x.strokeStyle='#9aa6b2';x.lineWidth=2;for(let i=0;i<=max;i++){const a=PI*(.78+1.44*i/max);x.beginPath();x.moveTo(cx+Math.cos(a)*72,118+Math.sin(a)*72);x.lineTo(cx+Math.cos(a)*62,118+Math.sin(a)*62);x.stroke()}x.fillStyle='#f4f7fa';x.font='700 58px Barlow Condensed,Arial';x.textAlign='center';x.fillText(num,cx,134);x.font='500 21px Barlow Condensed,Arial';x.fillStyle='#9aa6b2';x.fillText(etichetta,cx,166)}
 return {t,agg(s,dt,rimorchio,info){f-=dt;if(f>0)return;f=.09;const v=Math.round(Math.abs(s.v)*3.6),m=s.v<-.2?'R':Math.abs(s.v)<.4?'N':String(Math.min(12,1+Math.floor(v/7.6))),rpm=s.v<.4?.24:.34+(v/7.6%1)*.38,b=Math.round(s.fuel??100),k=v+m+b+rimorchio+info.lights;if(k===era)return;era=k
  x.fillStyle='#07090c';x.fillRect(0,0,640,224);quadro(110,v/120,'km/h',String(v),12);quadro(530,rpm,'giri x100',String(Math.round(rpm*25)),10)
  x.fillStyle='#f4f7fa';x.font='800 84px Barlow Condensed,Arial';x.textAlign='center';x.fillText(m,320,104);x.font='500 22px Barlow Condensed,Arial';x.fillStyle=rimorchio?'#8fe08a':'#9aa6b2';x.fillText(rimorchio||'SENZA RIMORCHIO',320,140,190);x.fillStyle='#2a323a';x.fillRect(235,160,170,14);x.fillStyle=b<15?'#ff5a36':'#f0b51c';x.fillRect(235,160,1.7*b,14);x.fillStyle='#9aa6b2';x.font='500 18px Barlow Condensed,Arial';x.fillText('GASOLIO '+b+'%',320,198);if(info.lights){x.fillStyle='#57d36a';x.fillText('●',320,30)}t.needsUpdate=true}}
}
/** la motrice completa. Ritorna quello che render.js chiede a ogni mezzo da guidare */
export function camion3d(kind,colore){
 const q=MOTRICI[kind],K=CAB[kind],A=materiali(),root=new T.Group(),corpo=new T.Group(),telaio=new T.Group(),W=1.245,zf=-q.hl,S=superficie(K,zf,W),za=q.assi[0].z,G=guscio(S,K,zf,W,za),zb=G.zb
 root.add(telaio,corpo);root.name='camion '+kind
 const vernice=new T.MeshPhysicalMaterial({color:colore,roughness:.34,metalness:.12,clearcoat:.9,clearcoatRoughness:.08,side:T.DoubleSide}),faro=new T.MeshStandardMaterial({color:0xf4f8ff,emissive:0xfff2d8,emissiveIntensity:.12,roughness:.2}),stop=new T.MeshStandardMaterial({color:0x8c1014,emissive:0xff1408,emissiveIntensity:.08,roughness:.3})
 const porta=new T.Group();porta.position.set(-S.fianco(G.zd[0],1.9),0,G.zd[0]);corpo.add(porta)
 const C=banco(),X=banco(),TE=banco();for(const [g,m] of [[G.fuori[0],vernice],[G.dentro[0],A.beige]])C.add(m,g);const px=-porta.position.x,pz=-porta.position.z;for(const [g,m] of [[G.fuori[1],vernice],[G.dentro[1],A.fodera]])X.add(m,g,px,0,pz)
 // vetri con la banda nera, guarnizioni, tagli dello sportello
 const [v0,v1]=K.vetro,[p0,p1]=K.porta
 C.add(A.nero,cornice(S,'F',-G.VX-.05,G.VX+.05,v0-.06,v1+.06,.006,.12,.1));C.add(A.vetro,toppa(S,'F',-G.VX,G.VX,v0,v1,.002,.08,14))
 for(const [s,B,a,b] of [['L',X,px,pz],['R',C,0,0]]){B.add(A.nero,cornice(S,s,G.PZ[0]-.05,G.PZ[1]+.05,p0-.05,p1+.05,.006,.09,.09),a,0,b);B.add(A.vetro,toppa(S,s,G.PZ[0],G.PZ[1],p0,p1,.002,.07),a,0,b);B.add(A.nero,cornice(S,s,G.zd[0],G.zd[1],PORTA.y0,PORTA.y1,.013,.018,.05),a,0,b);B.add(A.plastica,toppa(S,s,G.zd[1]-.3,G.zd[1]-.1,1.6,1.68,.02,.03),a,0,b);B.add(A.nero,toppa(S,s,G.zd[1]-.33,G.zd[1]-.07,1.56,1.72,.006,.06),a,0,b)}
 C.add(A.guarnizione,cornice(S,'F',-G.VX-.05,G.VX+.05,v0-.05,v1+.05,-.038,.1,.05));for(const [s,B,a,b] of [['L',X,px,pz],['R',C,0,0]])B.add(A.guarnizione,cornice(S,s,G.PZ[0]-.05,G.PZ[1]+.05,p0-.05,p1+.05,-.038,.09,.05),a,0,b)
 const F=(m,u0,u1,y0,y1,o=.012,r=.03,n=8)=>C.add(m,toppa(S,'F',u0,u1,y0,y1,o,r,n)),FF=(m,u0,u1,...a)=>{F(m,u0,u1,...a);F(m,-u1,-u0,...a)},Lt=(m,z0,z1,y0,y1,o=.01,r=.03)=>{for(const s of 'LR')C.add(m,toppa(S,s,z0,z1,y0,y1,o,r))}
 // muso: griglia, fari e paraurti di ogni marca
 const barre=(m,x,y0,y1,n,h,o=.03)=>{for(let i=0;i<n;i++){const y=y0+(y1-y0)*(i+.5)/n;F(m,-x,x,y-h/2,y+h/2,o,h*.4,14)}}
 F(A.nero,-1.02,1.02,.46,.72,.01,.05,14);barre(A.plastica,.7,.48,.7,4,.022,.022)
 if(kind==='scaniar'){
  F(A.nero,-.84,.84,1.08,1.78,.012,.07,14);barre(vernice,.8,1.1,1.76,5,.082,.05);barre(A.cromo,.8,1.1,1.76,5,.012,.056);F(A.nero,-1,1,1.8,1.92,.012,.04,14)
  FF(A.nero,.62,1.2,.76,1.02,.012,.07);FF(A.lente,.62,1.2,.76,1.02,.045,.07);FF(faro,.66,1.18,.96,.985,.03,.01);for(const s of [-1,1])for(const x of [.74,.94])C.cil(faro,s*x,.87,S.fronte(x,.87)-.018,.062,.03,'z',24),C.add(A.cromo,new T.TorusGeometry(.066,.009,8,28),s*x,.87,S.fronte(x,.87)-.03)
  const w=cartello('SCANIA',.86,.115,{H:68,font:'800 62px "Barlow Condensed",Arial',colore:'#e9edf0',metallo:.6});w.position.set(0,1.86,S.fronte(0,1.86)-.022);w.rotation.y=PI;corpo.add(w);const b=cartello('V8',.17,.1,{W:180,H:106,colore:'#e8c04a'});b.position.set(-.62,1.18,S.fronte(.62,1.18)-.07);b.rotation.y=PI;corpo.add(b)
 }else if(kind==='volvofh'){
  F(A.nero,-.86,.86,1.02,1.8,.012,.1,14);for(let j=0;j<9;j++)for(let i=0;i<17;i++){const x=(i-8)*.096+(j%2?.048:0),y=1.08+j*.081;if(Math.abs(x)<.8)C.box(A.plastica,x,y,S.fronte(x,y)-.02,.07,.058,.02,0)}
  C.asta(A.cromo,[-.8,1.08,S.fronte(.8,1.08)-.045],[.8,1.74,S.fronte(.8,1.74)-.045],.017);C.add(A.cromo,new T.TorusGeometry(.115,.02,10,36),0,1.41,S.fronte(0,1.41)-.05);C.cil(A.nero,0,1.41,S.fronte(0,1.41)-.045,.1,.02,'z',28);C.asta(A.cromo,[.09,1.5,S.fronte(0,1.41)-.05],[.17,1.58,S.fronte(0,1.5)-.05],.014)
  FF(A.nero,.58,1.2,.76,1.12,.012,.08);FF(A.lente,.58,1.2,.76,1.12,.04,.08);FF(faro,.64,1.16,.925,.955,.028,.012);for(const s of [-1,1]){C.asta(faro,[s*1.0,.94,S.fronte(1,.94)-.03],[s*1.14,1.07,S.fronte(1.14,1.07)-.03],.012);for(const x of [.72,.88])C.cil(faro,s*x,.85,S.fronte(x,.85)-.02,.05,.03,'z',20)}
  const w=cartello('VOLVO',.5,.1,{H:102,colore:'#eef1f4',metallo:.6});w.position.set(0,1.41,S.fronte(0,1.41)-.062);w.scale.set(.42,.42,1);w.rotation.y=PI;corpo.add(w);const f=cartello('FH16',.3,.1,{W:300,H:100});f.position.set(-.98,1.86,S.fronte(.98,1.86)-.014);f.rotation.y=PI;corpo.add(f)
 }else{
  F(A.nero,-1.04,1.04,1.6,1.9,.012,.06,14);F(A.nero,-.78,.78,1.02,1.5,.012,.12,14);barre(A.plastica,.72,1.05,1.47,6,.045,.034);barre(A.cromo,.72,1.05,1.47,6,.007,.04)
  FF(A.nero,.7,1.21,.78,1.34,.012,.1);FF(A.lente,.7,1.21,.78,1.34,.04,.1);FF(faro,.75,1.16,1.27,1.295,.028,.01);FF(faro,1.12,1.14,.86,1.27,.028,.008);for(const s of [-1,1])for(const y of [.92,1.1])C.cil(faro,s*.92,y,S.fronte(.92,y)-.02,.066,.03,'z',24)
  const w=cartello('IVECO',.74,.14,{H:97,font:'900 92px Arial',colore:'#eef1f4',metallo:.5});w.position.set(0,1.75,S.fronte(0,1.75)-.02);w.rotation.y=PI;corpo.add(w)
 }
 FF(A.arancio,1.06,1.2,.6,.66,.02,.015);{const t=cartello('RR 750 TP',.52,.112,{W:520,H:112,sfondo:'#f4f5f6',colore:'#14161a',font:'700 90px "Barlow Condensed",Arial'});t.position.set(0,.6,S.fronte(0,.6)-.04);t.rotation.y=PI;corpo.add(t);const d=t.clone();d.rotation.y=0;d.position.set(.55,.72,q.hl+.012);telaio.add(d)}
 // tergicristalli, aletta parasole, luci d'ingombro sul tetto
 for(const x of [-.62,.0,.62]){const y=v0-.03;C.asta(A.nero,[x,y,S.fronte(x,y)-.03],[x+.34,y+.4,S.fronte(x+.34,y+.4)-.02],.009);C.asta(A.nero,[x+.2,y+.08,S.fronte(x+.2,y+.08)-.014],[x+.44,y+.7,S.fronte(x+.44,y+.7)-.014],.008)}
 {const P=[],I=[],n=12;for(let i=0;i<=n;i++){const x=-1.04+2.08*i/n,z=S.fronte(x,v1+.1);P.push(x,v1+.16,z-.02,x,v1-.06,z-.24)}for(let i=0;i<n;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}C.add(A.fume,griglia(P,0,0,I))}
 for(const x of [-.86,-.43,0,.43,.86])C.box(A.arancio,x,3.12,S.fronte(x,3.12)-.02,.11,.045,.05,.015)
 if(kind==='scaniar'){C.tubo(A.cromo,[[-1.05,3.36,S.Z(3.2)+.1],[-.9,3.42,S.Z(3.2)-.14],[0,3.44,S.Z(3.2)-.2],[.9,3.42,S.Z(3.2)-.14],[1.05,3.36,S.Z(3.2)+.1]],.028);for(const x of [-.72,-.26,.26,.72]){const z=S.Z(3.2)-.24;C.cil(A.cromo,x,3.56,z+.04,.115,.1,'z',28,.09);C.cil(faro,x,3.56,z-.015,.1,.02,'z',28);C.asta(A.cromo,[x,3.42,z+.04],[x,3.5,z+.04],.014)}}
 if(kind==='volvofh'){for(const x of [-.86,.86]){C.cil(A.nero,x,3.52,S.Z(3.3)+.28,.1,.05,'y',20);C.cil(A.arancio,x,3.61,S.Z(3.3)+.28,.075,.15,'y',20,.06)}const t=cartello('TRASPORTO ECCEZIONALE',1.5,.24,{W:900,H:144,sfondo:'#f4c21a',colore:'#121416'});t.position.set(0,3.36,S.fronte(0,3.3)-.03);t.rotation.set(0,PI,0);corpo.add(t)}
 // specchi: braccio, due vetri per lato e quello che guarda il muso
 for(const s of [-1,1]){const z=zf+.34,x=s*(W+.2);C.asta(A.nero,[s*(W-.06),2.72,z+.06],[x,2.66,z],.02);C.asta(A.nero,[s*(W-.06),2.0,z+.06],[x,2.06,z],.02);C.box(A.nero,x+s*.05,2.36,z,.27,.72,.13,.05);C.box(vernice,x+s*.05,2.5,z-.05,.275,.4,.05,.03);C.box(A.specchio,x+s*.05,2.46,z+.063,.22,.42,.008,.01);C.box(A.specchio,x+s*.05,2.13,z+.063,.22,.17,.008,.01)}
 C.asta(A.nero,[.86,v1+.12,S.fronte(.86,v1)-.02],[.98,v1+.1,zf-.18],.014);C.box(A.nero,.98,v1-.02,zf-.2,.2,.2,.07,.04)
 // gradini d'ingresso, passaruota, fianchetti dietro la cabina
 for(const s of [-1,1]){const x=S.fianco(zf+.55,.6);for(const [y,p] of [[.42,.2],[.8,.16]]){C.box(A.nero,s*(x-.1),y+.1,zf+.56,.26,.3,.5,.04);C.box(A.alluminio,s*(x-.07),y,zf+.56,.24,.035,.44,.01)}C.arco(A.nero,s*(W-.17),.5,za,.6,.045,.36,.05,PI-.05)
  C.box(vernice,s*(W-.03),2.05,zb+.3,.035,2.3,.62,.015);C.asta(A.cromo,[s*(W+.045),1.75,G.zd[1]+.1],[s*(W+.03),2.7,G.zd[1]+.1],.016)}
 // giunti della lamiera, alette d'angolo, fascia e insegna sui fianchi, frecce laterali
 C.add(A.nero,cornice(S,'F',-1.05,1.05,1.0,v0-.09,.009,.012,.05));for(const s of [-1,1])for(let i=0;i<3;i++)C.add(A.nero,toppa(S,'F',s>0?1.09:-1.17,s>0?1.17:-1.09,1.16+i*.2,1.3+i*.2,.012,.03,4))
 {const c2=new T.Color(colore).multiplyScalar(kind==='sway'?.0:.32),fascia=std(kind==='sway'?0x1c5fa8:c2.getHex(),.35,.2),oro=kind==='scaniar'?A.giallo:kind==='volvofh'?A.alluminio:std(0x7fb2e6,.35,.2)
  Lt(fascia,G.zd[1]+.2,zb-.06,1.36,1.62,.008,.02);Lt(oro,G.zd[1]+.2,zb-.06,1.3,1.335,.009,.01);Lt(oro,G.zd[1]+.2,zb-.06,1.645,1.68,.009,.01);C.add(fascia,toppa(S,'R',G.zd[0]+.04,G.zd[1]-.04,1.36,1.52,.008,.02));X.add(fascia,toppa(S,'L',G.zd[0]+.04,G.zd[1]-.04,1.36,1.52,.008,.02),px,0,pz)
  for(const s of [-1,1]){const t=cartello('RIVIERA|TRASPORTI',.78,.3,{W:780,H:300,colore:kind==='sway'?'#1c5fa8':'#f2f4f6',font:'800 128px "Barlow Condensed",Arial'}),z=(G.zd[1]+zb)/2+.06;t.position.set(s*(S.fianco(z,2.45)+.012),2.45,z);t.rotation.y=s*PI/2;corpo.add(t)}}
 C.box(A.nero,0,1.42,zb+.012,2.05,.95,.03,.03);for(const x of [-.7,0,.7])C.box(A.plastica,x,2.5,zb+.008,.05,1.7,.03,.01);C.box(A.lente,0,2.05,zb+.04,.24,.12,.05,.02)
 Lt(A.arancio,zf+.24,zf+.34,1.12,1.17,.02,.015)
 // ---- dentro ----
 const B=banco(),y0=1.3,xs=-.62,zs=zf+1.24
 const dettagli=new T.Group();corpo.add(dettagli);const PI1={zf,zb,W,y0,xs,zs,S,K};interni(kind,PI1,dettagli);{const D={S,zd:G.zd,PZ:G.PZ,porta:K.porta,y0:PORTA.y0,y1:PORTA.y1};sportello(kind,X,D,'L',px,pz);sportello(kind,B,D,'R');vano(kind,C,D,'L',vernice)}
 B.in(dettagli,false)
 // volante, mani e strumenti
 const nido=new T.Group();nido.position.y=y0;corpo.add(nido);const occhio=[xs,1.27,zs-.2],hub=new T.Group(),turn=new T.Group();hub.position.set(xs+.0,occhio[1]-.35,occhio[2]-.5);hub.rotation.x=-.62;hub.add(turn);nido.add(hub)
 {const R=.2,v=banco();v.add(A.nero,new T.TorusGeometry(R,.0175,12,48));v.cil(A.plastica,0,0,-.01,.072,.05,'z',28);for(const a of [0,PI,-PI/2])v.box(A.plastica,Math.cos(a)*.12,Math.sin(a)*.12,-.006,a===-PI/2?.04:.15,a===-PI/2?.15:.04,.02,.008);v.box(A.nero,0,-.004,.012,.1,.085,.022,.02);v.add(A.acciaio,new T.TorusGeometry(.017,.0022,6,24),0,.004,.0245);for(const s of [-1,1]){v.box(A.nero,s*.118,.002,.01,.062,.036,.012,.005);for(const a of [-1,1])for(const b of [-1,1])v.box(A.telaio,s*.118+a*.015,.002+b*.009,.018,.024,.013,.006,.002)}v.in(turn,false);const p=banco();p.asta(A.nero,[0,0,-.03],[0,-.05,-.42],.03);p.asta(A.nero,[.08,.0,-.03],[.24,.02,-.02],.008);p.asta(A.nero,[-.08,.0,-.03],[-.24,.02,-.02],.008);p.in(hub,false)}
 const cr=strumenti(),video=new T.Mesh(new T.PlaneGeometry(.45,.1575),new T.MeshBasicMaterial({map:cr.t,toneMapped:false}));video.position.set(xs,2.17-y0,zf+.25);video.rotation.x=-.42;nido.add(video)
 // ---- telaio ----
 const z1=q.hl;for(const s of [-1,1]){TE.box(A.telaio,s*.43,.92,(zf+.7+z1-.1)/2,.09,.27,z1-.8-zf,.01)}for(let z=zb;z<z1-.2;z+=.75)TE.box(A.telaio,0,.92,z,.8,.16,.09,.01)
 TE.box(A.nero,0,.86,zf+1.3,.8,.62,1.5,.08);TE.box(A.nero,0,.74,z1-.05,2.42,.16,.09,.02)
 {const zr=q.ralla;TE.box(A.telaio,0,1.09,zr,1.0,.08,.9,.01);const s=new T.Shape();s.absarc(0,0,.47,PI*.62,PI*2.38,false);s.lineTo(.075,.04);s.absarc(0,0,.075,0,-PI,true);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:24});g.rotateX(PI/2);TE.add(A.acciaio,g,0,1.2,zr);for(const x of [-.43,.43])TE.box(A.telaio,x,1.13,zr,.1,.12,.34,.02);for(const x of [-.3,.3])TE.box(A.acciaio,x,1.11,zr+.62,.2,.03,.5,.005,.24)}
 const post=q.assi.slice(1),prima=post[0].z-.6;for(const s of [-1,1])for(const a of q.assi){TE.box(A.telaio,s*.62,.5,a.z,.7,.13,.13,.04);if(a!==q.assi[0]){TE.arco(A.nero,s*.93,.5,a.z,.56,.03,.62,.06,PI-.06);TE.box(A.telaio,s*.5,.74,a.z,.12,.3,.2,.05)}}
 for(const s of [-1,1]){TE.box(A.gomma,s*.93,.5,post.at(-1).z+.64,.6,.6,.02,.005);TE.box(A.nero,s*.92,.78,z1-.02,.5,.13,.06,.02);TE.box(stop,s*.98,.78,z1+.015,.26,.09,.02,.01);TE.box(A.arancio,s*.76,.78,z1+.015,.12,.09,.02,.01)}
 {const da=zb+.12,a=Math.min(prima,da+1.5);if(a-da>.35)for(const s of [-1,1]){const l=a-da,z=(a+da)/2;if(s<0||kind==='volvofh'){TE.cil(A.inox,s*.86,.72,z,.33,l,'z',32);for(const k of [-.32,.32])TE.arco(A.nero,s*.86,.72,z+k*l,.33,.008,.05,0,PI*2);TE.cil(A.nero,s*.98,1.05,z,.05,.06,'y',18)}else{TE.box(A.nero,s*.86,.74,z,.62,.62,l,.04);TE.box(A.alluminio,s*1.18,.74,z,.02,.5,l*.8,.01)}if(kind!=='volvofh')TE.box(vernice,s*(W-.02),.55,z,.03,.42,l+.1,.012)}}
 TE.box(A.alluminio,0,1.1,zb+.42,1.5,.03,.7,.005)
 // tubi dell'aria a molla fra cabina e ralla
 for(const [m,x] of [[A.rosso,-.22],[A.giallo,0],[A.nero,.22]]){const P=[];for(let i=0;i<=70;i++){const u=i/70,g=u*PI*18;P.push([x+Math.cos(g)*.045,1.95-.75*Math.sin(PI*Math.min(1,u*.62))+Math.sin(g)*.045,zb+.12+u*.8])}TE.tubo(m,P,.011,210,5)}
 if(kind==='scaniar')for(const s of [-1,1]){TE.cil(A.cromo,s*.98,2.2,zb+.42,.075,2.5,'y',24);TE.asta(A.cromo,[s*.98,3.42,zb+.42],[s*.98,3.62,zb+.56],.074,24);TE.cil(A.inox,s*.98,1.75,zb+.42,.105,1.1,'y',24)}
 if(kind==='volvofh'){TE.box(A.telaio,0,1.9,zb+.5,2.3,1.75,.62,.03);for(const s of [-1,1]){TE.box(A.inox,s*.58,2.0,zb+.82,1.0,1.4,.02,.01);for(let i=0;i<6;i++)TE.box(A.nero,s*.58,1.5+i*.2,zb+.835,.86,.03,.01,0)}TE.box(A.giallo,0,2.84,zb+.5,2.3,.06,.64,.01)}
 C.in(corpo);X.in(porta);TE.in(telaio)
 // ruote
 const sterzanti=[],tutte=[];for(const [i,a] of q.assi.entries())for(const s of [-1,1]){const g=ruota(!!a.g),p=new T.Group();p.position.set(s*(a.g?1.08:1.04),.5,a.z);p.rotation.y=s<0?PI:0;p.add(g);root.add(p);tutte.push([g.userData.q,s]);if(!a.g)sterzanti.push([p,s,i?.35:1])}
 const arms=hands(hub,turn,{...CABIN.rim,R:.2,rho:.0175});for(const s of arms.sides)s.group.visible=s.arm.visible=false
 let ang=0,th=0,mu=0,ro=0,giri=.1,dentro=null,vol=0
 const o={root,kind,camion:true,dettagli,door:undefined,seat:null,bank:nido,eye:occhio,fit:{x:-xs,z:zs,y:.5,k:1,tetto:3},lontano:1.55,scala:{W,zf,hl:q.hl,y0},sterzo:0,
  fari:{at:{f:[.9,.92,zf],r:[.98,.78,q.hl]},set({head=0,tail=0,brake=false}){faro.emissiveIntensity=.1+head*3.2;stop.emissiveIntensity=brake?3.2:.08+tail*1.1}},
  apri(k){porta.rotation.y=-1.38*k},
  drive(v,t,drift,brake,nitro,dt,g){dt=dt||0;ang=(ang+v*dt/.5)%(PI*2);for(const [w,s] of tutte)w.rotation.x=-ang*s;th+=(cl(t*.6/(1+Math.abs(v)*.03),-.62,.62)-th)*Math.min(1,dt*9);o.drive.steer=th;for(const [p,s,k] of sterzanti)p.rotation.y=(s<0?PI:0)-th*k
   if(g&&!g.parked&&g.ride?.camion){const u=Math.abs(v)%2.7/2.7,k=(Math.abs(v)<.4?.1:.26+u*.46)+(g.gas?.1:0);giri+=(k-giri)*Math.min(1,dt*6);suono.t=performance.now();suono.rev=giri;suono.voce=[15,36,.3];suono.vivo=true;suono.banco=false}
   const ax=g?.ax||0,ay=g?.ay||0;mu+=(cl(ax*.006,-.035,.028)-mu)*Math.min(1,dt*4);ro+=(cl(-ay*.006,-.04,.04)-ro)*Math.min(1,dt*3.4);corpo.rotation.set(mu,0,ro)},
  cabin:{arms,fuori(){},tick({on,steer,dt,sim,info}){vol+=(cl(steer*4.2,-2.1,2.1)-vol)*(1-Math.exp(-dt*12));turn.rotation.z=-vol;dentro=on;for(const s of arms.sides)s.group.visible=s.arm.visible=on;if(on)arms.tick();const r=sim?.rimorchi&&attaccato(sim),n=r?RIMORCHI[r.tipo].nome.toUpperCase():'';cr.agg(sim,dt,n,info||{});if(sim?.x!=null)PI1.video.agg(sim,dt,info?.nav,n)}}}
 root.userData.roll=(v,dt)=>o.drive(v,0,false,false,false,dt)
 return o
}
