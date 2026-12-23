import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,TA=2*PI,S=Math.sin,C=Math.cos
const V=(x,y,z)=>new T.Vector3(x,y,z)
const giro=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n)}
const lati=[-1,1]
const scala=(g,x,y,z)=>g.scale(x,y,z)
const tubo=(a,b,r,n=8)=>new T.TubeGeometry(new T.LineCurve3(V(...a),V(...b)),1,r,n,false)
const curva=(p,r,n=12,k=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>V(...a))),n,r,k,false)
const anello=(r,s,n=32)=>new T.TorusGeometry(r,s,6,n).rotateX(PI/2)
const tornio=(p,n=32)=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),n)
const ell=(x,y,z,n=16,k=8)=>scala(new T.SphereGeometry(1,n,k),x,y,z)
function geo(p,i,u){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 g.setIndex(i);g.computeVertexNormals()
 return g
}
// Spigoli raccordati con suddivisione controllata
function tondo(w,h,d,r){
 const g=new T.BoxGeometry(w,h,d,3,3,3),a=g.attributes.position
 const v=V(0,0,0),q=v.clone(),e=[w,h,d]
 r=Math.min(r,w*.49,h*.49,d*.49)
 for(let i=0;i<a.count;i++){
  v.fromBufferAttribute(a,i)
  for(let j=0;j<3;j++){
   let x=v.getComponent(j),b=e[j]/2
   if(Math.abs(x)<b*.8)v.setComponent(j,Math.sign(x)*(b-r))
   q.setComponent(j,T.MathUtils.clamp(v.getComponent(j),r-b,b-r))
  }
  v.sub(q).normalize().multiplyScalar(r).add(q)
  a.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals()
 return g
}
// Profilo chiuso lungo un arco centrato sul lato posteriore
function arco(r,d,h,a,n=28,b=0){
 const p=[],u=[],ix=[],x=d/2,y=h/2
 b=Math.min(b,x*.95,y*.95)
 const f=b?[
 [-x,-y+b],[-x,y-b],[-x+b,y],[x-b,y],
 [x,y-b],[x,-y+b],[x-b,-y],[-x+b,-y]
 ]:[[-x,-y],[-x,y],[x,y],[x,-y]]
 const m=f.length
 for(let j=0;j<=n;j++){
  const t=a*(j/n-.5)
  f.forEach(([s,v],k)=>{
   p.push((r+s)*S(t),v,-(r+s)*C(t));u.push(j/n,k/m)
   if(j<n){
    const l=j*m+k,o=j*m+(k+1)%m
    ix.push(l,l+m,o,o,l+m,o+m)
   }
  })
 }
 for(let k=1;k<m-1;k++){
  const z=n*m
  ix.push(0,k,k+1,z,z+k+1,z+k)
 }
 return geo(p,ix,u)
}
function rumore(c,w,h,n,alpha){
 giro(n,()=>{
  c.fillStyle=`rgba(65,40,22,${Math.random()*alpha})`
  c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1.5)
 })
}
function pietra(base,vena,legno=false){
 return tex(512,512,c=>{
  c.fillStyle=base;c.fillRect(0,0,512,512)
  giro(legno?185:38,i=>{
   const y=Math.random()*660-80,f=Math.random()*6
   c.beginPath()
   for(let x=-5;x<525;x+=5){
    const z=y+(legno?3:21)*S(x*.018+f)+(legno?1:7)*S(x*.05+f)+
     (legno?0:x*.32)+Math.random()*(legno?1:4)
    c.lineTo(x,z)
   }
   c.globalAlpha=.05+Math.random()*.23
   c.strokeStyle=vena;c.lineWidth=i%8?Math.random()*1.7:5
   c.stroke()
  })
  c.globalAlpha=1;rumore(c,512,512,9000,.13)
 })
}
export const LUCI=['luceLed','luceAmbra','luceOnice','luceFuoco','luceOro','luceSchermo']
export function materiali(){
 const trav=pietra('#d2bda0','#785f48',true)
 const marm=pietra('#eee7db','#806d5d')
 const nero=pietra('#252321','#bda78a')
 const ced=pietra('#c28551','#633719',true)
 const noc=pietra('#70442c','#24150e',true)
 const onice=pietra('#f1c48b','#a46237')
 const lana=tex(256,256,c=>{
  c.fillStyle='#fffcf5';c.fillRect(0,0,256,256)
  rumore(c,256,256,27000,.24)
 })
 const logo=tex(1024,384,c=>{
  c.clearRect(0,0,1024,384)
  c.fillStyle=c.strokeStyle='#ffda91';c.textAlign='center'
  c.lineWidth=3
  giro(12,i=>{
   c.save();c.translate(512,91);c.rotate(i*PI/6)
   c.beginPath();c.ellipse(0,-29,13,35,0,0,TA);c.stroke();c.restore()
  })
  c.font='44px Georgia';c.fillText('V',512,106)
  c.font='72px Georgia';c.fillText('MAISON VESPER',512,244)
  c.fillRect(372,272,280,2)
  c.font='24px Georgia';c.fillText('H O T E L   &   P R I V A T E   C L U B',512,327)
 })
 const fuoco=tex(256,256,c=>{
  c.clearRect(0,0,256,256)
  giro(29,()=>{
   let x=Math.random()*256,h=60+Math.random()*190,w=9+Math.random()*30
   const g=c.createLinearGradient(0,256,0,256-h)
   g.addColorStop(0,'#fffbd1');g.addColorStop(.28,'#ffda67')
   g.addColorStop(.65,'#ff7b18');g.addColorStop(1,'#ff4a0000')
   c.fillStyle=g;c.beginPath();c.moveTo(x-w,256)
   c.bezierCurveTo(x-w,225,x+15,256-h*.7,x-9,256-h)
   c.bezierCurveTo(x+7,256-h*.63,x+w,220,x+w,256)
   c.fill()
  })
 })
 const m={
  oro:std(0xc69b59,.27,.87),bronzo:std(0x80552f,.35,.76),
  acciaio:std(0x777878,.27,.84),ferro:std(0x242322,.35,.69),
  carbone:std(0x171718,.81,.1),lava:std(0x544d46,.93,0),
  nero:std(0xffffff,.24,.08,{map:nero}),
  marmo:std(0xffffff,.23,.04,{map:marm}),
  trav:std(0xffffff,.66,0,{map:trav}),
  cedro:std(0xffffff,.52,0,{map:ced}),
  noce:std(0xffffff,.39,.02,{map:noc}),
  boucle:std(0xf5ebd6,.94,0,{map:lana,bumpMap:lana,bumpScale:.0018}),
  lino:std(0xfffaf0,.91,0,{map:lana}),
  sabbia:std(0xbda78e,.88,0,{map:lana}),
  cuoio:std(0x995031,.47,.03),pelle:std(0x49332b,.46,.02),
  verde:std(0x24463a,.85,0,{map:lana}),
  vetro:std(0xcce8e7,.09,.15,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
  cristallo:std(0xffefcf,.12,.19,{transparent:true,opacity:.59,depthWrite:false}),
  specchio:std(0xc5d2d2,.07,.87),
  bottiglia:std(0x314335,.18,.28),whisky:std(0x904119,.2,.17),
  foglia:std(0x355738,.72,0,{side:T.DoubleSide}),
  oliva:std(0x75834b,.77,0,{side:T.DoubleSide}),
  tenda:std(0xfff9ed,.9,0,{side:T.DoubleSide}),
  luceLed:std(0xffe6b5,.35,0,{emissive:0xffbd66,emissiveIntensity:2.1}),
  luceAmbra:std(0xffcf88,.4,0,{emissive:0xff9c36,emissiveIntensity:1.55}),
  luceOnice:std(0xffffff,.34,0,{map:onice,emissiveMap:onice,emissive:0xffce88,emissiveIntensity:.85}),
  luceFuoco:std(0xffffff,1,0,{map:fuoco,emissiveMap:fuoco,emissive:0xffdb94,emissiveIntensity:3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),
  luceOro:std(0xffda91,.31,.35,{map:logo,emissiveMap:logo,emissive:0xffb95d,emissiveIntensity:1.2,transparent:true,depthWrite:false}),
  luceSchermo:std(0x273c44,.25,.1,{emissive:0x18343d,emissiveIntensity:.7})
 }
 LUCI.forEach(k=>m[k].name=k)
 return m
}
export function spirale(P,M,h=3.8){
 P(M.oro,cy(.89,.86,.065,48),0,-.033,0)
 P(M.luceLed,anello(.8,.012,40),0,-.069,0)
 const g=tornio([[0,-.107],[.036,-.077],[.042,-.032],[.014,.078],[0,.093]],5)
 const lamp=cy(.021,.022,.111,5)
 lati.forEach(s=>{
  const punti=[]
  giro(60,(i)=>{
   const t=i/59,a=t*TA*1.65+(s<0?PI:0),r=.82-.69*t
   const x=r*S(a),z=r*C(a),y=-.25-t*(h-.36)
   punti.push([x,y+.065,z])
   P(M.cristallo,g,x,y,z,a)
   P(M.luceLed,lamp,x,y,z)
   if(i%5===0)P(M.oro,cy(.002,.002,-y-.13,4),x,(y+.001)/2,z)
  })
  P(M.oro,curva(punti,.009,59,4),0,0,0)
 })
}
function seduta(P,M,r,a,m,n){
 P(M.bronzo,arco(r,.69,.095,a,n),0,.06,0)
 P(m,arco(r,.83,.225,a,n,.045),0,.205,0)
 P(m,arco(r+.34,.205,.57,a,n,.068),0,.522,0)
 const k=Math.max(1,Math.min(10,Math.ceil(r*a/.84)))
 giro(k,i=>{
  let t=a*((i+.5)/k-.5)
  P(m,arco(r-.067,.666,.161,a/k-.008,Math.max(4,Math.ceil(n/k)),.038),0,.39,0,-t)
 })
 P(m,arco(r-.398,.014,.012,a,n),0,.411,0)
}
export function divano_curvo(P,M,r=1.85,ang=2.05){
 seduta(P,M,r,ang,M.boucle,32)
 for(const s of lati){
  const t=s*ang*.34
  P(M.sabbia,tondo(.44,.42,.145,.07),r*S(t),.648,-r*C(t),-t,-.17,s*.08)
 }
}
export function poltrona(P,M,colore=0){
 const m=[M.boucle,M.cuoio,M.verde][colore]||M.boucle
 P(M.oro,cy(.35,.34,.075,36),0,.048,0)
 P(m,tornio([[0,0],[.35,0],[.402,.035],[.428,.21],[.4,.263],[0,.263]],36),0,.078,0)
 P(m,arco(.382,.14,.53,3.98,32,.061),0,.518,0)
 P(m,ell(.361,.105,.36,28,12),0,.376,.052)
 P(m,anello(.354,.006),0,.377,.052)
}
export function tavolino(P,M){
 P(M.bronzo,cy(.215,.24,.055,32),0,.03,0)
 P(M.oro,cy(.153,.19,.37,32),0,.226,0)
 P(M.nero,cy(.425,.425,.036,48),0,.15,0)
 P(M.oro,anello(.424,.006,48),0,.14,0)
 P(M.oro,cy(.55,.54,.021,48),0,.421,0)
 P(M.nero,cy(.555,.555,.04,48),0,.45,0)
}
function lampada(P,M,x,y,z){
 P(M.oro,cy(.082,.093,.017,24),x,y+.009,z)
 P(M.oro,cy(.009,.013,.32,10),x,y+.17,z)
 P(M.oro,tornio([[.126,0],[.119,.043],[.085,.079],[.038,.1],[0,.103]],24),x,y+.303,z)
 P(M.luceLed,cy(.117,.115,.014,24),x,y+.3,z)
}
export function banco(P,M){
 P(M.bronzo,bx(4.21,.13,.69),0,.065,0)
 P(M.trav,tondo(4.39,.89,.77,.04),0,.555,0)
 const g=cy(.026,.026,.87,8)
 giro(79,i=>P(M.trav,g,(i-39)*.055,.554,.385))
 P(M.luceLed,bx(4.39,.023,.82),0,1.009,0)
 P(M.nero,tondo(4.5,.072,.91,.022),0,1.055,0)
 P(M.oro,bx(4.43,.009,.01),0,1.034,.456)
 P(M.ferro,bx(.28,.018,.17),-.77,1.101,-.1)
 P(M.ferro,bx(.055,.19,.035),-.77,1.194,-.1)
 P(M.ferro,tondo(.55,.337,.043,.012),-.77,1.373,-.1,0,.1)
 P(M.luceSchermo,pl(.518,.303),-.77,1.371,-.123,PI,-.1)
 lampada(P,M,1.65,1.091,0)
 P(M.oro,cy(.08,.095,.034),.38,1.108,.18)
 P(M.oro,ell(.074,.055,.074),.38,1.13,.18)
 P(M.oro,cy(.014,.012,.026),.38,1.19,.18)
}
export function bar(P,M){
 P(M.bronzo,bx(4.81,.145,.66),0,.073,0)
 P(M.luceOnice,tondo(4.9,.9,.72,.035),0,.58,0)
 giro(25,i=>P(M.oro,bx(.012,.9,.022),(i-12)*.2,.58,.366))
 P(M.luceLed,bx(4.9,.023,.77),0,1.037,0)
 P(M.nero,tondo(5,.079,.88,.025),0,1.087,0)
 P(M.oro,tubo([-2.36,.19,.565],[2.36,.19,.565],.019),0,0,0)
 giro(5,i=>P(M.oro,bx(.026,.026,.22),(i-2)*1.13,.19,.465))
 P(M.noce,bx(4.96,2.95,.14),0,1.475,-1.92)
 P(M.nero,bx(4.92,.9,.54),0,.45,-1.6)
 giro(5,i=>P(M.oro,bx(.032,2.06,.35),(i-2)*1.2,1.92,-1.69))
 const bott=tornio([[0,0],[.037,0],[.038,.152],[.015,.187],[.014,.255],[0,.255]],8)
 giro(4,j=>{
  const y=.94+j*.49
  P(M.noce,bx(4.91,.039,.47),0,y,-1.64)
  P(M.oro,bx(4.91,.016,.018),0,y,-1.402)
  P(M.luceLed,bx(4.79,.019,.045),0,y-.027,-1.48)
  if(j===3)return
  giro(16,i=>{
   const x=(Math.floor(i/4)-1.5)*1.2+(i%4-1.5)*.167
   const z=-1.574+.033*S(i*4+j),s=.85+.22*C(i*7+j)
   P((i+j)%3?M.bottiglia:M.whisky,bott.clone().scale(1,s,1),x,y+.02,z)
   P(M.trav,bx(.053,.065,.008),x,y+.02+.089*s,z+.036)
   P(M.oro,cy(.016,.016,.026,6),x,y+.02+.25*s,z)
  })
 })
}
export function sgabello(P,M){
 giro(4,i=>{
  const a=PI/4+i*PI/2
  P(M.ferro,tubo([.238*S(a),.017,.238*C(a)],[.176*S(a),.726,.176*C(a)],.015),0,0,0)
  P(M.oro,cy(.019,.019,.033,8),.238*S(a),.018,.238*C(a))
 })
 P(M.oro,anello(.218,.012),0,.267,0)
 P(M.bronzo,cy(.229,.217,.035,28),0,.711,0)
 P(M.boucle,ell(.245,.077,.245,24,10),0,.768,0)
 P(M.boucle,arco(.217,.084,.269,2.68,20,.034),0,.936,0)
}
function fiamme(M,y,z,w,h,n=5){
 const pieces=[]
 giro(n,i=>{
  const x=w*((i+.5)/n-.5),k=h*(.8+.2*C(i*7))
  for(const a of [-.42,.42])pieces.push([M.luceFuoco,pl(w/n*1.48,k),x,k/2,0,a,0,0])
 })
 return {fiamma:{pivot:[0,y,z],pieces}}
}
export function camino(P,M,w=3.6){
 P(M.nero,tondo(w,.287,.66,.028),0,.144,0)
 P(M.carbone,bx(w-.16,.57,.13),0,.56,-.22)
 P(M.nero,bx(w,2.12,.51),0,1.885,-.05)
 lati.forEach(s=>P(M.nero,bx(.18,.56,.52),s*(w/2-.09),.56,-.05))
 P(M.bronzo,bx(w-.4,.026,.275),0,.3,.052)
 P(M.luceAmbra,bx(w-.48,.012,.09),0,.316,.065)
 P(M.luceOro,pl(Math.min(2.42,w*.83),Math.min(2.42,w*.83)*.375),0,1.92,.211)
 return fiamme(M,.32,.067,w-.55,.37,9)
}
export function scala_volante(P,M){
 const a=Math.atan2(4,6),l=Math.hypot(4,6)
 P(M.ferro,bx(.19,.225,l),0,1.87,-3,0,a)
 giro(24,i=>{
  const y=(i+1)/6,z=-(i+.5)*.25
  P(M.noce,tondo(1.4,.079,.288,.012),0,y-.0395,z)
  P(M.acciaio,bx(.81,.021,.17),0,y-.089,z)
  P(M.luceLed,bx(1.22,.009,.015),0,y-.082,z+.114)
  for(const s of lati)P(M.oro,cy(.017,.017,.041,8),s*.695,y-.04,z,0,0,PI/2)
 })
 for(const s of lati){
  const x=s*.703
  giro(6,j=>{
   const g=bx(.016,1.01,.993)
   const p=g.attributes.position
   for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)-p.getZ(i)*2/3)
   g.computeVertexNormals()
   P(M.vetro,g,x,(j+.5)*2/3+.495,-j-.5)
  })
  P(M.oro,bx(.038,.041,l),x,1+2,-3,0,a)
 }
}
export function letto(P,M){
 P(M.bronzo,bx(1.96,.14,2.04),0,.08,0)
 P(M.luceLed,bx(1.98,.017,2.07),0,.135,0)
 P(M.pelle,tondo(2.14,.28,2.23,.045),0,.293,0)
 P(M.lino,tondo(2.04,.26,2.14,.098),0,.531,0)
 P(M.pelle,tondo(3.55,1.36,.145,.06),0,.68,-1.135)
 const g=tondo(.147,1.29,.116,.052)
 giro(23,i=>P(M.pelle,g,(i-11)*.151,.714,-1.053))
 P(M.lino,tondo(2.108,.154,1.67,.074),0,.687,.266)
 P(M.lino,tondo(2.12,.106,.251,.049),0,.783,-.491)
 P(M.sabbia,tondo(2.148,.069,.616,.032),0,.796,.653)
 giro(7,i=>P(M.sabbia,bx(2.15,.016,.012),0,.825,.403+i*.079))
 for(const s of lati){
  P(M.lino,tondo(.924,.479,.203,.096),s*.491,.847,-.829,0,-.32)
  P(M.sabbia,tondo(.713,.373,.163,.078),s*.457,.864,-.63,0,-.23,s*.048)
  P(M.trav,cy(.284,.284,.493,28),s*1.447,.263,-.703)
  P(M.oro,cy(.265,.265,.034,24),s*1.447,.019,-.703)
  P(M.marmo,cy(.299,.299,.048,32),s*1.447,.533,-.703)
  lampada(P,M,s*1.447,.557,-.703)
 }
}
function rubinetto(P,M,x,y,z,h,d){
 P(M.oro,cy(.038,.043,.018,16),x,y+.009,z)
 P(M.oro,curva([[0,0,0],[0,h-.065,0],[0,h,.047],[0,h,d-.04],[0,h-.04,d]],.014,15,8),x,y,z)
 P(M.oro,cy(.018,.021,.024,12),x,y+h-.049,z+d)
 P(M.oro,bx(.082,.012,.019),x+.031,y+h*.67,z)
}
export function vasca(P,M){
 const g=tornio([[0,.015],[.33,.015],[.375,.046],[.429,.163],[.495,.501],[.499,.565],[.491,.582],[.451,.582],[.44,.563],[.396,.243],[.35,.147],[.294,.126],[0,.126]],48)
 P(M.marmo,scala(g,1.79,1,1),0,0,0)
 P(M.oro,cy(.044,.044,.006,24),.32,.13,0)
 rubinetto(P,M,-.42,0,-.56,.821,.321)
}
export function lavabo(P,M){
 P(M.noce,tondo(2.184,.442,.521,.02),0,.479,-.015)
 P(M.luceLed,bx(2.09,.016,.437),0,.251,-.022)
 P(M.marmo,tondo(2.25,.126,.628,.019),0,.759,0)
 P(M.oro,bx(2.11,.012,.024),0,.632,.252)
 P(M.oro,bx(.012,.397,.013),0,.477,.252)
 P(M.luceLed,tondo(2.113,1.082,.041,.019),0,1.545,-.328)
 P(M.specchio,tondo(2.069,1.039,.028,.013),0,1.545,-.301)
 for(const s of lati){
  const x=s*.549
  P(M.marmo,scala(tornio([[0,0],[.159,0],[.205,.072],[.219,.132],[.204,.139],[.193,.127],[.173,.078],[.136,.037],[0,.037]],36),1.48,1,1),x,.82,.039)
  P(M.oro,cy(.029,.029,.006,16),x,.86,.039)
  rubinetto(P,M,x,.82,-.225,.249,.19)
 }
}
export function sauna(P,M){
 const a=1.42,R=5/a
 for(let j=0;j<2;j++){
  const r=R-.627+j*.627,y=.422+j*.414
  giro(6,i=>P(M.cedro,arco(r-.257+i*.103,.098,.053,a,21),0,y,0))
  giro(3,i=>P(M.cedro,arco(r-.277,.046,.09,a,21),0,y-.102-i*.097,0))
  P(M.luceAmbra,arco(r-.304,.014,.019,a,21),0,y-.043,0)
  giro(5,i=>{
   const t=(i-2)*a*.239
   P(M.noce,bx(.058,y-.03,.461),r*S(t),(y-.03)/2,-r*C(t),-t)
  })
 }
 giro(4,i=>P(M.cedro,arco(R+.301,.061,.099,a,25),0,1.033+i*.113,0))
 P(M.luceAmbra,arco(R+.324,.032,.019,a,24),0,1.427,0)
 giro(6,i=>{
  const t=(i/5-.5)*a*.96
  P(M.noce,bx(.047,1.41,.054),(R+.35)*S(t),.705,-(R+.35)*C(t),-t)
 })
}
export function stufa(P,M){
 P(M.carbone,cy(.302,.258,.673,32),0,.357,0)
 P(M.ferro,cy(.347,.334,.059,32),0,.069,0)
 giro(5,j=>P(M.acciaio,anello(.332,.012,28),0,.133+j*.145,0))
 giro(16,i=>{
  const a=i*TA/16
  P(M.acciaio,cy(.009,.009,.642,6),.33*S(a),.399,.33*C(a))
 })
 giro(26,i=>{
  const a=i*2.4,r=.275*Math.sqrt(i/26)
  P(i%3?M.lava:M.carbone,scala(new T.IcosahedronGeometry(.073,0),1.14,.86,1),r*S(a),.742+.063*C(i*2)-.08*r,r*C(a),a,a*.5)
 })
 P(M.cedro,tornio([[0,0],[.114,0],[.148,.235],[.134,.235],[.101,.022],[0,.022]],24),.58,0,.21)
 for(const y of [.043,.198])P(M.acciaio,anello(.114+y*.145,.008,24),.58,y,.21)
 P(M.noce,tubo([.57,.087,.21],[.744,.475,.169],.013),0,0,0)
 P(M.cedro,ell(.063,.033,.062),.744,.475,.169)
}
export function lettino(P,M){
 for(const s of lati){
  P(M.noce,bx(.052,.073,2.088),s*.371,.231,0)
  for(const t of lati)P(M.noce,bx(.055,.222,.056),s*.371,.111,t*.877)
 }
 P(M.noce,bx(.776,.04,2.06),0,.254,0)
 P(M.lino,tondo(.79,.129,1.364,.052),0,.332,.345)
 P(M.noce,tondo(.773,.042,.746,.019),0,.423,-.672,0,.47)
 P(M.lino,tondo(.793,.132,.753,.055),0,.501,-.633,0,.47)
 P(M.lino,tondo(.638,.124,.238,.055),0,.703,-.829,0,.47)
 P(M.sabbia,tondo(.558,.044,.397,.02),0,.416,.638)
 for(const z of [.48,.794])P(M.lino,bx(.554,.005,.014),0,.44,z)
}
function velo(s){
 const p=[],u=[],ix=[]
 for(let j=0;j<=8;j++)for(let i=0;i<=12;i++){
  const v=j/8,t=i/12,b=.21+.48*Math.pow(Math.abs(v-.43)*1.8,1.5)
  p.push(s*(t*b+.024*S(v*PI)),v*2.32,.048*S(t*PI*8)*(.42+b))
  u.push(t,v)
  const k=j*13+i
  if(j<8&&i<12)ix.push(k,k+1,k+13,k+1,k+14,k+13)
 }
 return geo(p,ix,u)
}
function lume(P,M,x,y,z){
 P(M.ferro,cy(.116,.127,.039,8),x,y+.02,z)
 P(M.luceAmbra,cy(.065,.065,.207,16),x,y+.142,z)
 P(M.vetro,cy(.108,.108,.29,8),x,y+.177,z)
 P(M.ferro,cy(.062,.13,.062,8),x,y+.351,z)
 giro(4,i=>P(M.ferro,bx(.011,.303,.011),x+.105*S(i*PI/2),y+.18,z+.105*C(i*PI/2)))
 P(M.oro,new T.TorusGeometry(.045,.006,5,16),x,y+.417,z)
}
export function lanterna(P,M){lume(P,M,0,0,0)}
export function gazebo(P,M){
 for(const s of lati){
  for(const t of lati){
   P(M.ferro,bx(.087,2.45,.087),s*1.453,1.225,t*1.453)
   P(M.oro,bx(.094,.044,.094),s*1.453,.108,t*1.453)
   P(M.tenda,velo(-s),s*1.399,.046,t*1.397)
   P(M.oro,bx(.241,.046,.129),s*1.301,1.04,t*1.397)
  }
  P(M.ferro,bx(3,.131,.094),0,2.392,s*1.453)
  P(M.ferro,bx(.094,.131,2.812),s*1.453,2.392,0)
 }
 giro(15,i=>P(M.noce,bx(.124,.041,2.82),(i-7)*.192,2.397,0))
 P(M.noce,tondo(2.33,.205,2.12,.041),0,.19,-.119)
 P(M.lino,tondo(2.294,.214,2.085,.087),0,.393,-.119)
 P(M.sabbia,tondo(2.27,.063,.527,.03),0,.525,.531)
 giro(3,i=>P(M.lino,tondo(.701,.471,.208,.094),(i-1)*.719,.684,-.924,0,-.31))
 P(M.ferro,cy(.005,.005,.451,6),0,2.145,.83)
 lume(P,M,0,1.47,.83)
}
export function braciere(P,M){
 P(M.trav,tondo(.9,.9,.9,.024),0,.45,0)
 P(M.bronzo,bx(.859,.018,.859),0,.88,0)
 P(M.ferro,tornio([[0,0],[.157,0],[.244,.04],[.349,.134],[.414,.263],[.413,.282],[.386,.282],[.349,.216],[0,.2]],40),0,.9,0)
 P(M.carbone,cy(.361,.342,.019,36),0,1.116,0)
 P(M.luceAmbra,anello(.229,.012),0,1.13,0)
 return fiamme(M,1.125,0,.592,.438,4)
}
export function conversazione(P,M,r=2.15){
 const y=-.46,a=TA-1.04
 P(M.trav,cy(r+.51,r+.51,.105,56),0,y-.0525,0)
 P(M.trav,arco(r+.481,.161,.46,a,44),0,y/2,0)
 P(M.luceLed,arco(r-.374,.019,.024,a,40),0,y+.056,0)
 seduta((m,g,x,b,z,...q)=>P(m,g,x,y+b,z,...q),M,r,a,M.boucle,44)
 P(M.bronzo,cy(.423,.456,.271,32),0,y+.136,0)
 P(M.trav,cy(.622,.622,.143,48),0,y+.332,0)
 P(M.nero,cy(.411,.415,.017,40),0,y+.412,0)
 P(M.oro,anello(.412,.009),0,y+.419,0)
 P(M.luceAmbra,anello(.271,.011),0,y+.425,0)
 return fiamme(M,y+.426,0,.659,.362,5)
}
export function sasso(P,M){
 P(M.trav,tondo(1,.154,1,.038),0,.077,0)
 P(M.bronzo,bx(.89,.024,.89),0,.013,0)
}
// Foglia nervata con piega centrale e punta ricadente
function foglia(l,w,c){
 const p=[],u=[],ix=[]
 for(let i=0;i<=6;i++){
  const v=i/6,b=w*Math.pow(S(PI*v),.72)
  for(let j=-1;j<=1;j++){
   p.push(j*b,l*(v-c*v*v)-Math.abs(j)*b*.25,l*v*v*.55)
   u.push((j+1)/2,v)
   const k=i*3+j+1
   if(i<6&&j<1)ix.push(k,k+1,k+3,k+1,k+4,k+3)
  }
 }
 return geo(p,ix,u)
}
export function vaso(P,M,h=1.75){
 const r=h*.146,y=h*.36
 P(M.trav,tornio([[0,0],[r*.71,0],[r*.8,y*.06],[r,y*.91],[r,y],[r*.91,y],[r*.9,y*.89],[0,y*.89]],32),0,0,0)
 P(M.oro,anello(r*.773,.006,32),0,y*.046,0)
 P(M.carbone,cy(r*.9,r*.9,.018,28),0,y*.925,0)
 giro(23,i=>{
  const a=i*2.4,k=i/22,d=h*(.035+.115*k)
  const x=d*S(a),z=d*C(a),b=y+h*(.12+.315*(1-k))
  P(M.oliva,curva([[0,y*.917,0],[x*.33,(y+b)*.5,z*.33],[x,b,z]],h*.0037,5,5),0,0,0)
  const l=h*(.272+.094*S(i*5)**2)
  P(i%3?M.foglia:M.oliva,foglia(l,l*.166,.197+.38*k),x,b,z,a,.23+.71*k)
 })
}
export function pianta_pendente(P,M,L=1.2){
 const n=12
 giro(n,i=>{
  const x=(i/(n-1)-.5)*.95,d=L*(.55+.45*S(i*8.9+1)**2)
  const p=[]
  for(let j=0;j<=10;j++){
   const v=j/10,b=x+.039*S(i+v*7),z=.061+.065*S(i*9+v*3)
   p.push([b,-v*d,z])
   if(j===10)continue
   const l=.098+.059*S(i*4+j)**2
   P((i+j)%3?M.foglia:M.oliva,foglia(l,l*.31,.18),b,-v*d,z,(j%2?1:-1)*1.16+i*.18,2.03+.23*S(j+i))
  }
  P(M.oliva,curva(p,.0035,10,4),0,0,0)
 })
}
