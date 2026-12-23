import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos
const V=(x,y,z)=>new T.Vector3(x,y,z)
const disco=(r,h,n=40)=>cy(r,r,h,n)
const sfera=(x,y=x,z=x,n=16)=>new T.SphereGeometry(1,n,10).scale(x,y,z)
const anello=(r,t=.006,n=32)=>new T.TorusGeometry(r,t,6,n)
const lathe=(a,n=40)=>new T.LatheGeometry(a.map(([r,y])=>new T.Vector2(r,y)),n)

// Superficie parametrica con normali continue
function rete(n,m,f,rev=false){
 const a=[],uv=[],idx=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  a.push(...f(i/n,j/m));uv.push(i/n,j/m)
  if(i<n&&j<m){
   let k=j*(n+1)+i,l=k+n+1
   idx.push(...(rev?[k,l,k+1,k+1,l,l+1]:[k,k+1,l,k+1,l+1,l]))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
function tubo(P,m,a,r=.009,n=16){
 const path=new T.CatmullRomCurve3(a.map(p=>V(...p)))
 P(m,new T.TubeGeometry(path,n,r,8,false),0,0,0)
}
function asta(P,m,a,b,r=.012,n=10){
 const A=V(...a),B=V(...b),v=B.clone().sub(A),p=A.clone().lerp(B,.5)
 const g=cy(r,r,v.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 P(m,g,p.x,p.y,p.z)
}
// Smussi economici per gli elementi ripetuti
function morbido(w,h,d,r){
 const g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position
 const lim=V(w/2-r,h/2-r,d/2-r),min=lim.clone().negate()
 for(let i=0;i<p.count;i++){
  const a=new T.Vector3().fromBufferAttribute(p,i),b=a.clone().clamp(min,lim)
  a.sub(b).normalize().multiplyScalar(r).add(b)
  p.setXYZ(i,a.x,a.y,a.z)
 }
 g.computeVertexNormals();return g
}

// Venature procedurali deterministiche
function superficie(tipo){
 let seed=5821
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const t=tex(512,512,q=>{
  q.fillStyle=['#67432f','#e9dfcf','#cbb69a','#eeeeee'][tipo]
  q.fillRect(0,0,512,512)
  if(tipo===0||tipo===2){
   for(let i=0;i<950;i++){
    let x=rnd()*530-9
    q.strokeStyle=rnd()>.48?'rgba(40,18,6,.085)':'rgba(255,220,170,.075)'
    q.lineWidth=.25+rnd()*2.2
    q.beginPath()
    for(let y=0;y<=512;y+=4){
     let a=x+3*s(y*.017+x*.03)+1.4*s(y*.04+x*.08)+rnd()*.8
     q.lineTo(a,y)
    }
    q.stroke()
   }
  }
  if(tipo===1||tipo===2){
   for(let i=0;i<19;i++){
    let x=rnd()*740-130,k=rnd()*.8-.4
    for(let j=0;j<4;j++){
     q.beginPath()
     let a=x+rnd()*7
     for(let y=0;y<=520;y+=3){
      a+=(rnd()-.5)*3
      q.lineTo(a+k*y+14*s(y*.022+x)+5*s(y*.071+x),y)
     }
     q.lineWidth=[7,2,.8,.35][j]
     q.strokeStyle=`rgba(78,57,41,${[.035,.10,.19,.24][j]})`
     q.stroke()
    }
   }
  }
  for(let i=0;i<22000;i++){
   q.fillStyle=rnd()>.5?'rgba(255,255,255,.09)':'rgba(20,12,8,.08)'
   q.fillRect(rnd()*512,rnd()*512,tipo===2?rnd()*4:1,1)
  }
 })
 t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function materiali(){
 const legno=superficie(0),marmo=superficie(1),pietra=superficie(2),fibra=superficie(3)
 const stoffa=color=>new T.MeshPhysicalMaterial({
  color,map:fibra,roughness:.88,sheen:1,sheenColor:new T.Color(color).multiplyScalar(1.7),
  sheenRoughness:.65,bumpMap:fibra,bumpScale:.0015
 })
 const luce=(color,intensity)=>std(color,.3,0,{emissive:color,emissiveIntensity:intensity})
 const schermo=tex(512,256,q=>{
  const g=q.createLinearGradient(0,0,420,256)
  g.addColorStop(0,'#30353a');g.addColorStop(.42,'#101317');g.addColorStop(1,'#050607')
  q.fillStyle=g;q.fillRect(0,0,512,256)
  q.fillStyle='rgba(230,216,190,.035)'
  for(let i=0;i<4;i++)q.fillRect(32+i*43,0,39,256)
 })
 const display=tex(256,64,q=>{
  q.fillStyle='#111213';q.fillRect(0,0,256,64)
  q.font='27px monospace';q.fillStyle='#f8deb4';q.fillText('180°  12:45',33,42)
 })
 return {
  noce:std(0xffffff,.48,0,{map:legno}),
  scuro:std(0x775e50,.55,0,{map:legno}),
  marmo:std(0xffffff,.23,0,{map:marmo}),
  trav:std(0xffffff,.61,0,{map:pietra}),
  oro:std(0xc29a60,.29,.86),bronzo:std(0x795b39,.37,.76),
  nero:std(0x171719,.39,.45),ferro:std(0x343130,.28,.8),
  acciaio:std(0xaaa9a1,.25,.86),vetro:std(0x15191d,.13,.42),
  tv:std(0xffffff,.19,.22,{map:schermo}),
  display:std(0xffffff,.35,0,{map:display,emissive:0xffffff,emissiveMap:display,emissiveIntensity:.3}),
  verde:stoffa(0x203f34),carbone:stoffa(0x343334),sabbia:stoffa(0xb4a38c),
  lino:stoffa(0xe4dace),crema:stoffa(0xf3ece0),cucitura:stoffa(0x756554),
  ceramica:std(0xf3eee6,.21,0),terra:std(0x32261c,.98,0),
  foglia:std(0x385332,.54,0,{side:T.DoubleSide}),
  chiara:std(0x617942,.52,0,{side:T.DoubleSide}),
  ramo:std(0x665038,.85,0),
  specchio:std(0xbfc4c1,.065,.93),
  luce:luce(0xffdfaa,1.8),fuoco:luce(0xff711b,2.4),cuore:luce(0xffd26d,3.2),
  brace:luce(0xb52f09,.85),
  tenda:std(0xd8cbbb,.93,0,{map:fibra,side:T.DoubleSide}),
  velo:std(0xf5eee2,.9,0,{transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false})
 }
}

// Divani ad arco con schienale continuo e imbottitura canalettata
function salotto(P,M,verde){
 const mat=verde?M.verde:M.carbone,R=verde?2.45:2.08,A=verde?.84:.84
 const centro=R-.29
 function punto(a,r,y){return [s(a)*r,y,centro-c(a)*r]}
 /** chiude un'estremità del profilo, con la faccia rivolta in fuori */
 function tappo(m,profilo,a,lato){
  const f=profilo.slice(0,-1).map(([r,y])=>new T.Vector2(r,y)),v=[],out=[c(a)*lato,s(a)*lato]
  for(const t of T.ShapeUtils.triangulateShape(f,[])){
   const q=t.map(i=>punto(a,R+f[i].x,f[i].y)),[A0,B0,C0]=q
   const nx=(B0[1]-A0[1])*(C0[2]-A0[2])-(B0[2]-A0[2])*(C0[1]-A0[1]),nz=(B0[0]-A0[0])*(C0[1]-A0[1])-(B0[1]-A0[1])*(C0[0]-A0[0])
   for(const p of nx*out[0]+nz*out[1]<0?[A0,C0,B0]:q)v.push(...p)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap((_,i)=>i%3?[]:[v[i]+v[i+2],v[i+1]]),2));g.computeVertexNormals();P(m,g,0,0,0)
 }
 function fascia(m,profilo,n,canali=0){
  const g=rete(n,profilo.length-1,(u,v)=>{
   const a=(2*u-1)*A,[r,y]=profilo[Math.round(v*(profilo.length-1))]
   const piega=canali?.012*Math.pow(.5+.5*c(tau*u*canali),4):0
   return punto(a,R+r-Math.sign(r)*piega,y)
  },true)
  P(m,g,0,0,0)
  for(const lato of [-1,1])tappo(m,profilo,lato*A,lato)
 }
 fascia(M.bronzo,[[-.38,.025],[.39,.025],[.39,.085],[-.38,.085],[-.38,.025]],40)
 fascia(mat,[[-.46,.075],[.45,.075],[.49,.12],[.5,.27],[.45,.32],[-.45,.32],[-.49,.27],[-.49,.13],[-.46,.075]],48)
 fascia(mat,[[.25,.25],[.5,.25],[.53,.61],[.51,.765],[.47,.815],[.39,.835],[.32,.81],[.28,.75],[.245,.43],[.25,.25]],verde?144:64,verde?36:4)
 const sezioni=verde?3:2
 for(let i=0;i<sezioni;i++){
  const a0=-A+2*A*i/sezioni+.004,a1=-A+2*A*(i+1)/sezioni-.004
  const prof=[[-.48,.29],[.27,.29],[.29,.35],[.27,.425],[.2,.46],[-.37,.46],[-.46,.435],[-.49,.38],[-.48,.29]]
  const g=rete(24,8,(u,v)=>{
   let [r,y]=prof[Math.round(v*8)]
   return punto(a0+(a1-a0)*u,R+r,y+.012*s(pi*u)*s(pi*v))
  },true)
  P(mat,g,0,0,0)
  tappo(mat,prof,a0,-1);tappo(mat,prof,a1,1)
 }
 for(const l of [-1,1]){
  const a=l*(A-.045),p=punto(a,R-.08,.48)
  P(mat,morbido(.25,.48,.84,.115),...p,-a)
  const b=l*(A-.23),q=punto(b,R-.01,.645)
  P(l===1?M.sabbia:mat,morbido(.49,.45,.19,.085),...q,-b,-.23,l*.14)
  const j=l*(A-.4),k=punto(j,R-.035,.605)
  P(l===1?mat:M.sabbia,morbido(.41,.36,.17,.075),...k,-j,-.27,-l*.17)
 }
}
export function divanoverde(P,M){salotto(P,M,true)}
export function divanoscuro(P,M){salotto(P,M,false)}

export function tavolino(P,M){
 P(M.bronzo,disco(.32,.035),0,.021,0)
 P(M.oro,cy(.205,.265,.32,48),0,.19,0)
 P(M.scuro,disco(.53,.04,64),0,.145,0)
 P(M.oro,anello(.524,.006,56),0,.155,0,0,pi/2)
 P(M.bronzo,disco(.58,.018,56),0,.345,0)
 P(M.marmo,lathe([[0,0],[.655,0],[.67,.008],[.67,.042],[.66,.052],[0,.052]],64),0,.35,0)
 for(let i=0;i<2;i++){
  P(i?M.lino:M.nero,bx(.28,.023,.2),-.21,.415+i*.026,.07,.13+i*.08)
  P(M.crema,bx(.271,.014,.194),-.21,.416+i*.026,.072,.13+i*.08)
 }
 P(M.trav,lathe([[0,0],[.065,0],[.087,.065],[.071,.13],[.035,.17],[.035,.195],[.025,.195],[.025,.17]],28),.19,.403,-.12)
 for(let i=0;i<5;i++){
  const a=i*2.4
  asta(P,M.ramo,[.19,.55,-.12],[.19+.13*s(a),.78+.045*c(a),-.12+.11*c(a)],.0025,6)
 }
}

export function camino(P,M){
 P(M.scuro,bx(6,3,.18),0,1.5,-.17)
 for(const l of [-1,1]){
  for(let j=0;j<3;j++)
   P(M.noce,bx(1.195,.995,.19),l*2.4,.5+j,-.005)
  P(M.bronzo,bx(.09,.4,.055),l*2.36,1.67,.125)
  P(M.oro,disco(.036,.5),l*2.36,1.67,.18)
  for(const h of [1.435,1.905])P(M.luce,disco(.037,.095),l*2.36,h,.18)
 }
 P(M.trav,bx(3.6,2.19,.33),0,1.905,.085)
 for(let i=0;i<3;i++)P(M.trav,bx(.796,2.18,.047),(i-1)*.8,1.91,.261)
 for(const l of [-1,1])for(let i=0;i<12;i++)
  P(M.trav,bx(.035,2.19,.067),l*(1.223+i*.049),1.905,.28)
 P(M.nero,bx(3.6,.53,.13),0,.55,.01)
 for(const l of [-1,1])P(M.ferro,bx(.28,.5,.24),l*1.66,.56,.165)
 P(M.nero,bx(3.1,.035,.28),0,.79,.17)
 P(M.scuro,bx(5.5,.19,.42),0,.095,.075)
 P(M.marmo,rb(5.9,.155,.64,.012),0,.265,.18)
 P(M.nero,bx(3.03,.024,.22),0,.351,.163)
 P(M.brace,bx(2.87,.012,.05),0,.369,.166)
 const pieces=[]
 for(let i=0;i<37;i++){
  const x=(i-18)*.077,h=.07+.12*(.5+.5*s(i*7.31))+.045*c(i*2.13)
  P(M.ferro,sfera(.043,.021,.027,8),x,.373,.21+.014*s(i))
  const g=cy(.001,.036,h,7)
  const p=g.attributes.position
  for(let j=0;j<p.count;j++){
   let f=p.getY(j)/h+.5
   p.setX(j,p.getX(j)+.027*s(i*3)*f*f)
  }
  g.computeVertexNormals()
  pieces.push([M.fuoco,g,x,h/2,.006*s(i),0,0,.12*c(i)])
  pieces.push([M.cuore,cy(.001,.021,h*.57,6),x,h*.285,.019,0,0,-.12*s(i)])
 }
 return {fiamma:{pivot:[0,.374,.165],pieces}}
}

export function paretetv(P,M){
 P(M.bronzo,bx(2.78,.075,.53),0,.038,0)
 P(M.marmo,rb(2.95,.275,.68,.012),0,.208,0)
 for(const l of [-1,1])P(M.oro,bx(.035,2.64,.045),l*.825,1.665,0)
 for(const y of [.365,1.72,2.975])P(M.oro,bx(2.03,.028,.14),0,y,0)
 for(let i=-21;i<=21;i++)P(M.scuro,bx(.029,1.23,.105),i*.046,2.35,0)
 P(M.nero,rb(1.99,1.14,.085,.014),0,1.04,.035)
 P(M.tv,pl(1.955,1.105),0,1.04,.079)
 P(M.ferro,bx(.18,.012,.01),0,.476,.082)
 P(M.luce,sfera(.0025),.895,.477,.082)
 for(const l of [-1,1])P(M.nero,bx(.075,.3,.055),l*.43,1.04,-.032)
}

function sedia(P,M,x,z,a){
 const tr=(u,y,v)=>[x+u*c(a)+v*s(a),y,z-u*s(a)+v*c(a)]
 for(const l of [-1,1])for(const k of [-1,1]){
  asta(P,M.noce,tr(l*.214,.018,k*.205),tr(l*.188,.445,k*.17),.018,8)
  P(M.bronzo,disco(.019,.028,8),...tr(l*.214,.018,k*.205))
 }
 P(M.noce,bx(.44,.047,.405),...tr(0,.419,0),a)
 P(M.sabbia,morbido(.49,.092,.465,.043),...tr(0,.48,0),a)
 for(const l of [-1,1])asta(P,M.noce,tr(l*.19,.43,-.17),tr(l*.215,.79,-.245),.016,8)
 P(M.sabbia,morbido(.5,.2,.09,.04),...tr(0,.766,-.225),a,-.095)
 P(M.oro,bx(.43,.012,.014),...tr(0,.675,-.271),a)
}
export function pranzo(P,M){
 for(const l of [-1,1]){
  P(M.bronzo,disco(.26,.025,24),l*.73,.015,0)
  P(M.noce,cy(.174,.237,.69,28),l*.73,.37,0)
  P(M.oro,disco(.193,.02,24),l*.73,.702,0)
 }
 P(M.marmo,morbido(2.65,.075,1.05,.036),0,.752,0)
 for(const l of [-1,1]){
  for(let i=-1;i<=1;i++)sedia(P,M,i*.78,l*.795,l>0?pi:0)
  sedia(P,M,l*1.57,0,-l*pi/2)
 }
 P(M.oro,bx(1.06,.035,.13),0,2.975,0)
 for(const l of [-1,1])P(M.bronzo,disco(.005,.91,8),l*.46,2.51,0)
 P(M.oro,bx(1.83,.035,.045),0,2.045,0)
 P(M.luce,bx(1.78,.012,.038),0,2.023,0)
 for(const l of [-1,1]){
  P(M.oro,bx(.045,.03,.45),l*.56,2.04,0)
  for(const k of [-1,1])P(M.luce,sfera(.067,.038,.067,10),l*.56,2.04,k*.22)
 }
}

function rubinetto(P,M,x,y,z,h=.32){
 P(M.oro,disco(.035,.024),x,y+.012,z)
 tubo(P,M,[[x,y,z],[x,y+h*.76,z],[x,y+h,z+.055],[x,y+h,z+.16],[x,y+h*.76,z+.21]],.015,22)
 P(M.bronzo,disco(.018,.034),x,y+h*.76,z+.21)
 P(M.oro,disco(.022,.095),x+.065,y+.047,z)
 asta(P,M.oro,[x+.065,y+.084,z],[x+.065,y+.122,z+.067],.007)
}
export function isola(P,M){
 P(M.scuro,bx(2.93,.105,.76),0,.053,-.125)
 P(M.noce,bx(3.02,.755,.806),0,.475,-.115)
 for(let i=-34;i<=34;i++)P(M.scuro,bx(.023,.747,.032),i*.043,.475,.299)
 for(const l of [-1,1])P(M.marmo,bx(.085,.91,1.15),l*1.5575,.455,0)
 // Piano in quattro lastre attorno alla vasca
 for(const [x,z,w,d] of [[-.61,0,1.82,1.15],[1.235,0,.57,1.15],[.625,-.435,.65,.28],[.625,.345,.65,.46]])
  P(M.marmo,bx(w,.065,d),x,.8775,z)
 P(M.acciaio,bx(.65,.015,.41),.625,.717,-.09)
 for(const l of [-1,1]){
  P(M.acciaio,bx(.012,.19,.41),.625+l*.319,.812,-.09)
  P(M.acciaio,bx(.65,.19,.012),.625,.812,-.09+l*.199)
 }
 P(M.ferro,disco(.045,.006),.625,.729,-.09)
 rubinetto(P,M,.625,.91,-.373)
 for(let i=0;i<5;i++){
  P(M.noce,bx(.595,.735,.023),(i-2)*.6,.477,-.53)
  P(M.bronzo,bx(.38,.014,.025),(i-2)*.6,.81,-.55)
 }
}
export function sgabello(P,M){
 for(const l of [-1,1])for(const k of [-1,1]){
  asta(P,M.oro,[l*.208,.015,k*.194],[l*.183,.68,k*.16],.012)
  P(M.nero,disco(.014,.019,10),l*.208,.01,k*.194)
 }
 for(const l of [-1,1]){
  asta(P,M.oro,[l*.198,.235,-.184],[l*.198,.235,.184],.009)
  asta(P,M.oro,[-.198,.235,l*.184],[.198,.235,l*.184],.009)
  asta(P,M.oro,[l*.182,.64,-.16],[l*.196,.91,-.197],.012)
 }
 P(M.bronzo,morbido(.455,.036,.425,.016),0,.666,0)
 P(M.verde,morbido(.47,.095,.44,.045),0,.721,0)
 P(M.verde,morbido(.47,.172,.095,.044),0,.885,-.187,0,-.13)
 P(M.oro,bx(.425,.013,.012),0,.851,-.237)
}
export function globi(P,M){
 for(let i=-1;i<=1;i++){
  const x=i*.76,y=2.03+.09*i
  P(M.oro,disco(.068,.025),x,2.982,0)
  P(M.nero,disco(.004,2.86-y,8),x,(2.98+y+.12)/2,0)
  P(M.oro,disco(.025,.135),x,y+.151,0)
  P(M.luce,sfera(.134,.134,.134,24),x,y,0)
  P(M.oro,new T.SphereGeometry(.138,28,8,0,tau,0,pi/2),x,y,0)
  P(M.bronzo,anello(.137,.005),x,y,0,0,pi/2)
 }
}

export function cucina(P,M){
 P(M.scuro,bx(4,2.98,.12),0,1.49,-.255)
 P(M.nero,bx(3.91,.112,.52),0,.056,-.015)
 for(const l of [-1,1]){
  P(M.noce,bx(.795,2.88,.55),l*1.6,1.55,-.02)
  for(let j=0;j<2;j++)P(M.noce,bx(.79,.395,.035),l*1.6,2.2+j*.4,.276)
 }
 for(const [y,h] of [[.5,.78],[1.45,1.1],[2.8,.39]])
  P(M.noce,bx(.79,h,.036),1.6,y,.277)
 P(M.oro,bx(.016,1.15,.027),1.268,1.25,.308)
 for(const [y,h] of [[.39,.55],[1.84,.31],[2.8,.39]])
  P(M.noce,bx(.79,h,.035),-1.6,y,.276)
 for(let j=0;j<2;j++){
  const y=.92+j*.51
  P(M.ferro,bx(.775,.502,.055),-1.6,y,.293)
  P(M.vetro,rb(.72,.363,.022,.009),-1.6,y-.049,.33)
  P(M.display,pl(.238,.059),-1.6,y+.194,.325)
  for(const l of [-1,1]){
   P(M.acciaio,disco(.032,.024),-1.6+l*.263,y+.192,.338,0,pi/2)
   P(M.acciaio,bx(.023,.022,.049),-1.6+l*.29,y+.091,.348)
  }
  P(M.acciaio,bx(.65,.023,.024),-1.6,y+.091,.375)
 }
 P(M.trav,bx(2.4,1.05,.06),0,1.4,-.157)
 P(M.scuro,bx(2.4,.75,.53),0,.48,-.008)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.6
  for(let j=0;j<2;j++){
   P(M.noce,bx(.594,.363,.038),x,.297+j*.373,.272)
   P(M.bronzo,bx(.46,.011,.02),x,.461+j*.373,.298)
  }
  P(M.noce,bx(.594,1.09,.39),x,2.445,.012)
 }
 P(M.marmo,bx(2.4,.061,.67),0,.887,.012)
 P(M.luce,bx(2.33,.012,.018),0,1.897,.169)
 P(M.vetro,rb(.87,.014,.445,.006),0,.925,.066)
 for(const l of [-1,1])for(const k of [-1,1])
  P(M.ferro,anello(.082,.002,24),l*.219,.933,.066+k*.106,0,pi/2)
 P(M.ferro,bx(.91,.065,.47),0,1.847,.023)
 P(M.nero,bx(.78,.012,.34),0,1.811,.018)
 for(const l of [-1,1])P(M.luce,disco(.035,.007),l*.335,1.806,.156)
}

/** tenda doppia (telo pesante e velo) larga w */
export function tenda(P,M,w=2){
 P(M.bronzo,bx(w,.035,.095),0,2.976,0)
 for(let j=0;j<2;j++){
  const g=rete(Math.round(w*54),12,(u,v)=>{
   let a=tau*(u*w*6+.032*s(v*pi)),f=1-v
   return [(u-.5)*w*(.98+.02*f),.018+2.94*v+.009*c(a)*f,
    (j?.043:.064)*s(a)*(1+.18*f)+.008*s(2*a)+j*.137]
  })
  P(j?M.velo:M.tenda,g,0,0,0)
 }
}

export function pianta(P,M){
 P(M.trav,lathe([[0,0],[.181,0],[.194,.024],[.221,.393],[.217,.423],[.195,.423],[.187,.37],[0,.37]],36),0,0,0)
 P(M.terra,disco(.19,.012,28),0,.39,0)
 for(let i=0;i<5;i++){
  const a=i*2.399,h=1.42+.42*s(i*1.6),x=.21*s(a),z=.21*c(a)
  tubo(P,M.ramo,[[0,.38,0],[x*.21,.82,z*.21],[x*.78,h-.27,z*.78],[x,h,z]],.012,8)
  for(let j=0;j<6;j++){
   const b=a+j*2.2,y=h-.66+j*.143,r=.28+.13*c(j*1.7+i)
   const X=x*(.45+j*.11),Z=z*(.45+j*.11)
   const g=rete(4,7,(u,v)=>{
    const w=(u-.5)*.177*Math.pow(s(pi*v),.72)
    return [w,.17*v+.09*s(pi*v)-Math.abs(w)*.42,r*v]
   })
   P((i+j)%3?M.foglia:M.chiara,g,X,y,Z,b)
   asta(P,M.chiara,[X,y,Z],[X+.61*r*s(b),y+.187,Z+.61*r*c(b)],.003,5)
  }
 }
}

export function letto(P,M){
 P(M.scuro,bx(1.89,.16,2.03),0,.105,0)
 P(M.sabbia,rb(2.07,.26,2.17,.064),0,.265,0)
 P(M.crema,rb(1.98,.25,2.08,.075),0,.505,.01)
 P(M.noce,bx(3.32,1.28,.105),0,.64,-1.13)
 for(let i=-4;i<=4;i++)P(M.sabbia,morbido(.345,1.04,.134,.058),i*.35,.718,-1.025)
 P(M.oro,bx(3.31,.019,.13),0,1.284,-1.122)
 P(M.lino,rb(2.055,.151,1.61,.066),0,.666,.277)
 P(M.crema,morbido(2.04,.119,.29,.053),0,.747,-.414)
 P(M.carbone,morbido(2.075,.068,.59,.03),0,.756,.675)
 for(const l of [-1,1]){
  P(M.crema,rb(.873,.205,.486,.086),l*.488,.756,-.743,0,-.23,l*.04)
  P(M.sabbia,morbido(.617,.347,.176,.075),l*.427,.865,-.65,0,-.23,l*.095)
  const x=l*1.36
  P(M.bronzo,disco(.183,.09),x,.047,-.687)
  P(M.noce,cy(.23,.205,.352,32),x,.258,-.687)
  P(M.marmo,disco(.257,.044),x,.456,-.687)
  P(M.oro,disco(.087,.025),x,.491,-.687)
  P(M.oro,disco(.012,.263),x,.625,-.687)
  P(M.luce,sfera(.112),x,.798,-.687)
 }
}

export function vasca(P,M){
 const prof=[[0,.035],[.28,.035],[.324,.063],[.37,.21],[.408,.43],[.43,.555],[.429,.584],[.415,.601],[.392,.601],[.38,.583],[.368,.494],[.329,.29],[.271,.172],[.223,.143],[0,.14]]
 const g=lathe(prof,64)
 g.scale(2.02,1,1)
 P(M.ceramica,g,0,0,0)
 P(M.acciaio,disco(.047,.006),-.378,.145,0)
 P(M.oro,disco(.075,.025),.49,.014,-.535)
 P(M.oro,disco(.025,.62),.49,.32,-.535)
 rubinetto(P,M,.49,.617,-.535,.274)
}

export function armadio(P,M){
 P(M.scuro,bx(3,2.95,.56),0,1.515,-.025)
 P(M.bronzo,bx(2.91,.08,.51),0,.04,-.025)
 for(let i=0;i<6;i++){
  let x=(i-2.5)*.5,l=i%2?-1:1
  P(M.noce,bx(.493,2.256,.053),x,1.215,.281)
  P(M.noce,bx(.493,.639,.053),x,2.669,.281)
  P(M.oro,bx(.014,.745,.03),x+l*.206,1.16,.344)
  for(const y of [.817,1.503])P(M.bronzo,bx(.015,.021,.042),x+l*.206,y,.322)
 }
}
export function consolle(P,M){
 P(M.marmo,rb(1.56,.071,.425,.018),0,.861,0)
 P(M.noce,bx(1.47,.168,.376),0,.744,0)
 for(const l of [-1,1]){
  P(M.noce,bx(.724,.152,.025),l*.368,.745,.2)
  P(M.oro,bx(.166,.012,.025),l*.368,.745,.221)
  for(const k of [-1,1])P(M.bronzo,disco(.017,.655),l*.675,.334,k*.155)
  P(M.oro,bx(.034,.024,.344),l*.675,.027,0)
 }
 P(M.bronzo,bx(1.35,.018,.019),0,.112,-.155)
 P(M.noce,disco(.51,.044,64),0,1.572,-.176,0,pi/2)
 P(M.specchio,disco(.488,.012,64),0,1.572,-.146,0,pi/2)
 P(M.oro,anello(.503,.016,64),0,1.572,-.134)
 P(M.trav,lathe([[0,0],[.074,0],[.105,.083],[.088,.19],[.04,.231],[.04,.278],[.031,.278],[.031,.238]],28),-.529,.899,.018)
 P(M.bronzo,lathe([[0,0],[.085,0],[.147,.044],[.149,.054],[.138,.054],[.078,.014],[0,.014]],32),.429,.899,.034)
}
