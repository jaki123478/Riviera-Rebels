import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos,V=(...a)=>new T.Vector3(...a),D=[-1,1]
const giro=(n,f)=>{for(let i=0;i<n;i++)f(i,i*tau/n)}
const lato=(f)=>D.forEach(f)
const tinta=(c,o={})=>std(c,.75,0,{side:T.DoubleSide,...o})
export const LUCI=['luceCalda','luceFaro']
export function materiali(){
 const M={}
 for(const [k,v] of Object.entries({
 bianco:0xf8f2e4,panna:0xeee1c8,blu:0x19395e,rosso:0xc53232,
 azzurro:0x91c6d6,salvia:0x99c6b3,rosa:0xe9aa98,giallo:0xf2bc45,
 legno:0xb6804c,teak:0x875432,corda:0xcab18a,vimini:0xb58a55,
 nero:0x242c30,verde:0x456938,foglia:0x759149,fiore:0xc33172,
 fucsia:0xeb658f,roccia:0xa99a83,pietra:0x8e8477,sabbia:0xc6b69b,
 acqua:0x439caa,arancio:0xee713a
 }))M[k]=tinta(v)
 M.ottone=std(0xc69b54,.29,.72)
 M.acciaio=std(0xb9c3c4,.28,.76)
 M.vetro=std(0xbce0e4,.16,.08,{transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false})
 M.luceCalda=std(0xffe6ae,.35,0,{emissive:0xffbd66,emissiveIntensity:1.6})
 M.luceFaro=std(0xfff4db,.22,0,{emissive:0xffedb5,emissiveIntensity:3})
 // Tessuti e doghe con venature leggere
 function trama(k,c,d,righe=false){
  const map=tex(512,512,g=>{
   g.fillStyle=c;g.fillRect(0,0,512,512)
   if(righe){g.fillStyle=d;for(let i=0;i<8;i++)g.fillRect(i*64,0,32,512)}
   for(let i=0;i<450;i++){
    g.fillStyle=i%2?'#ffffff12':'#30190010'
    g.fillRect((i*73)%512,(i*137)%512,righe?1:20+i%170,righe?512:1)
   }
  })
  M[k]=tinta(0xffffff,{map})
 }
 trama('doghe','#b58452','#80532f')
 trama('righe','#fff6e3','#21446b',true)
 trama('righeR','#fff6e3','#b83a34',true)
 trama('intreccio','#bf945e','#a37848',true)
 function insegna(k,b,c,lines){
  const map=tex(512,256,g=>{
   g.fillStyle=b;g.fillRect(0,0,512,256)
   g.strokeStyle=c;g.lineWidth=3;g.strokeRect(12,12,488,232)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=c
   lines.forEach((s,i)=>{
    g.font=`${i?28:lines.length>2?42:66}px Georgia`
    g.fillText(s,256,256*(i+.65)/(lines.length+.25),460)
   })
  })
  M[k]=tinta(0xffffff,{map})
 }
 insegna('riviera','#f5e6ca','#62432b',['RIVIERA','FORTE DEI MARMI'])
 insegna('menu','#233a37','#f3e7cb',['BAR  RIVIERA','Caffè   ·   Granita   ·   Gelato','Spritz   ·   Limonata','Aperitivo al tramonto'])
 insegna('salvataggio','#c12e28','#fff4dc',['SALVATAGGIO','BAGNINO'])
 return M
}

// Superfici parametriche, raccordi e cime
function pelle(n,m,f){
 const p=[],uv=[],ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/m,a=j*(n+1)+i
  p.push(...f(u,v));uv.push(u,1-v)
  if(i<n&&j<m)ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();return g
}
function asta(P,m,a,b,r=.018,n=8){
 const u=V(...a),v=V(...b),d=v.clone().sub(u),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize())
 P(m,cy(r,r,d.length(),n).applyQuaternion(q),...u.lerp(v,.5).toArray())
}
function tubo(P,m,a,r=.012,n=10,k=6){
 P(m,new T.TubeGeometry(new T.CatmullRomCurve3(a.map(v=>V(...v))),n,r,k,false),0,0,0)
}
function sfera(P,m,x,y,z,a,b=a,c=a,n=12){
 P(m,new T.SphereGeometry(1,n,Math.max(4,n/2)).scale(a,b,c),x,y,z)
}
function anello(P,m,x,y,z,r,d=.012,n=24){
 P(m,new T.TorusGeometry(r,d,5,n),x,y,z,0,pi/2)
}
function tornio(P,m,x,y,z,p,n=24){
 P(m,new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
}
function tetto(P,M,w,h,d,r){
 lato(k=>{
  P(M.bianco,pelle(10,5,(u,v)=>[(u-.5)*w*(1-v),h+r*v-.045*S(pi*v),k*d*(1-v)/2]),0,0,0)
  P(M.bianco,pelle(10,5,(u,v)=>[k*w*(1-v)/2,h+r*v-.045*S(pi*v),(u-.5)*d*(1-v)]),0,0,0)
  lato(l=>asta(P,M.corda,[k*w/2,h,l*d/2],[0,h+r,0],.012))
 })
}
export function ombrellone(P,M,n=0){
 P(M.legno,cy(.022,.032,2.26),0,1.13,0)
 P(M.ottone,cy(.044,.045,.095),0,1.76,0)
 P(M.bianco,cy(.024,.06,.065),0,2.2675,0)
 const col=[M.blu,M.bianco,M.rosso][n%3]
 giro(8,(i,a)=>{
  const f=(u,v)=>{
   const t=a+u*pi/4,r=1.1*v*(1-.055*S(pi*u))
   return [r*C(t),2.245-.18*v-.195*v*v-.037*v*S(pi*u),r*S(t)]
  }
  for(let j=0;j<8;j++)P(j%2?col:M.bianco,pelle(7,2,(u,v)=>f(u,(j+v)/8)),0,0,0)
  P(col,pelle(12,2,(u,v)=>{
   const [x,y,z]=f(u,1);return [x,y-v*(.085+.035*S(pi*u)),z]
  }),0,0,0)
  tubo(P,M.panna,[f(0,0),f(0,.5),f(0,1)],.007,6,5)
  asta(P,M.ottone,[0,1.76,0],f(0,.52),.009,6)
  sfera(P,M.legno,...f(0,1),.017,.02,.017,8)
 })
}
export function lettino(P,M){
 lato(k=>{
  P(M.doghe,bx(.065,.115,2.02),k*.353,.27,0)
  lato(l=>P(M.teak,bx(.068,.27,.078),k*.35,.135,l*.83))
  asta(P,M.teak,[k*.31,.31,-.85],[k*.31,.61,-.67],.023)
  P(M.acciaio,cy(.032,.032,.018,12),k*.394,.329,-.29,0,0,pi/2)
 })
 for(let i=0;i<13;i++)P(M.doghe,bx(.68,.038,.128),0,.317,i*.151-.91)
 P(M.panna,rb(.69,.105,1.27,.042),0,.388,.352)
 P(M.bianco,rb(.69,.105,.76,.042),0,.575,-.604,0,.56)
 P(M.teak,bx(.7,.04,.77),0,.505,-.644,0,.56)
 P(M.panna,rb(.52,.095,.23,.043),0,.782,-.77,0,.56)
}
export function sdraio(P,M){
 lato(k=>{
  const x=k*.31
  asta(P,M.legno,[x,.025,.5],[x,1.08,-.46],.029)
  asta(P,M.teak,[x,.025,-.55],[x,.5,.4],.029)
  asta(P,M.legno,[x,.03,-.52],[x,.76,-.17],.019)
  P(M.ottone,cy(.03,.03,.021,12),k*.344,.335,.215,0,0,pi/2)
 })
 for(const [y,z] of [[1.07,-.45],[.49,.39],[.04,-.52],[.04,.48]])
  asta(P,M.legno,[-.34,y,z],[.34,y,z],.026)
 P(M.righe,pelle(16,18,(u,v)=>[(u-.5)*.564,1.075-.58*v-.335*S(pi*v)-.02*S(pi*u)*S(pi*v),-.45+.84*v]),0,0,0)
}
export function gazebo(P,M){
 lato(k=>{
  P(M.doghe,bx(2.6,.13,.105),0,2.16,k*1.235)
  P(M.doghe,bx(.105,.13,2.6),k*1.235,2.16,0)
  lato(l=>{
   const x=k*1.235,z=l*1.235
   P(M.legno,bx(.1,2.2,.1),x,1.1,z)
   for(let j=0;j<2;j++)P(M.bianco,pelle(16,8,(u,v)=>{
    const w=.12+.48*Math.abs(v-.48)*2,t=u*w-.06,q=.047*S(u*pi*8)+.072
    return [x-k*(j?t:-q),.035+2.09*v,z-l*(j?-q:t)]
   }),0,0,0)
   P(M.corda,cy(.155,.155,.06,14),x,1.035,z)
  })
 })
 tetto(P,M,2.65,2.22,2.65,.43)
 P(M.teak,bx(2.09,.29,2.04),0,.175,0)
 P(M.panna,rb(2.08,.17,2.02,.068),0,.4,0)
 lato(k=>P(M.bianco,rb(.88,.19,.46,.085),k*.497,.59,-.67,0,.18))
}
export function vela(P,M,a,b,c){
 const A=[a,b,c].map(p=>p.isVector3?p.clone():V(...p))
 const centro=A[0].clone().add(A[1]).add(A[2]).multiplyScalar(1/3)
 const B=A.map(p=>p.clone().lerp(centro,.075))
 const f=(u,v)=>{
  const w=[(1-u)*(1-v),u*(1-v),v],p=V()
  w.forEach((s,i)=>p.addScaledVector(B[i],s))
  const t=w[0]*w[1]+w[1]*w[2]+w[2]*w[0]
  p.lerp(centro,t*.38);p.y-=.78*t
  return p.toArray()
 }
 P(M.bianco,pelle(24,18,f),0,0,0)
 B.forEach((p,i)=>asta(P,M.corda,p.toArray(),A[i].toArray(),.018))
 for(const fn of [t=>f(t,0),t=>f(0,t),t=>f(1,t)])
  tubo(P,M.panna,Array.from({length:9},(_,i)=>fn(i/8)),.014,12)
}
export function pallavolo(P,M){
 lato(k=>{
  P(M.bianco,cy(.043,.052,2.65),k*4.75,1.325,0)
  P(M.giallo,cy(.083,.083,1.45),k*4.75,.725,0)
  P(M.bianco,bx(.04,.012,16),k*4,.014,0)
  P(M.bianco,bx(8,.012,.04),0,.014,k*8)
  P(M.bianco,bx(.055,1.04,.025),k*4.5,1.93,0)
  asta(P,M.corda,[k*4.75,2.48,0],[k*5.45,.02,.64],.012)
 })
 for(let i=0;i<=75;i++)P(M.teak,bx(.006,1,.006),i*.12-4.5,1.93,0)
 for(let i=0;i<=9;i++)P(i===9||!i?M.bianco:M.teak,bx(9.5,i===9||!i?.055:.006,.012),0,1.43+i/9,0)
}
export function faro(P,M,h=6){
 const r=h*.116,b=h*.73
 tornio(P,M.bianco,0,0,0,[[0,0],[r*1.48,0],[r*1.48,.055*h],[1.29*r,.075*h],[.85*r,b],[0,b]],32)
 P(M.rosso,cy(.95*r,1.03*r,.118*h,32),0,h*.54,0)
 P(M.bianco,cy(1.37*r,.9*r,.067*h,32),0,b-.03*h,0)
 P(M.nero,cy(1.4*r,1.4*r,.018*h,32),0,b+.009*h,0)
 giro(12,(i,a)=>{
  const x=r*C(a),z=r*S(a)
  asta(P,M.nero,[1.31*x,b,1.31*z],[1.31*x,b+.114*h,1.31*z],.014)
  if(!(i%2))asta(P,M.nero,[.75*x,b,.75*z],[.75*x,h*.917,.75*z],.023)
 })
 for(const y of [.785,.844])anello(P,M.nero,0,h*y,0,r*1.31,.016,32)
 P(M.vetro,cy(.75*r,.75*r,.178*h,24),0,h*.822,0)
 P(M.rosso,cy(.16*r,.95*r,.071*h,28),0,h*.944,0)
 P(M.nero,cy(.02,.08,.04*h),0,.98*h,0)
 P(M.blu,rb(.73*r,.28*h,.09,.04),0,.14*h,1.22*r)
 for(let i=0;i<2;i++)P(M.blu,bx(.31*r,.075*h,.085),0,h*(.35+i*.26),r*(1.12-i*.18))
 return {lampada:{pivot:[0,.827*h,0],pieces:[
 [M.luceFaro,cy(.33*r,.33*r,.10*h,20),0,0,0,0,0,0],
 [M.ottone,cy(.42*r,.22*r,.53*r,20),0,0,-.27*r,0,pi/2,0],
 [M.luceFaro,cy(.29*r,.29*r,.07*r,20),0,0,.36*r,0,pi/2,0]
 ]}}
}
export function bagnino(P,M){
 lato(k=>{
  lato(l=>asta(P,M.bianco,[k*.82,0,l*.72],[k*.62,2.84,l*.55],.055))
  asta(P,M.bianco,[k*.62,2.35,-.55],[k*.62,2.35,.55],.036)
  asta(P,M.bianco,[k*.33,0,1.23],[k*.33,1.67,.56],.034)
  asta(P,M.rosso,[k*.81,.08,-.71],[k*.63,1.52,.55],.029)
 })
 for(let i=0;i<6;i++)asta(P,M.legno,[-.36,.18+i*.265,1.16-i*.106],[.36,.18+i*.265,1.16-i*.106],.029)
 P(M.doghe,bx(1.55,.105,1.4),0,1.58,0)
 P(M.rosso,bx(1.68,.105,1.58),0,2.87,0)
 P(M.bianco,bx(1.36,.52,.06),0,2.1,-.55)
 P(M.rosso,bx(.91,.42,.055),0,1.33,.68)
 P(M.salvataggio,pl(.88,.4),0,1.33,.711)
 P(M.bianco,cy(.017,.017,1.12),.67,3.12,-.54)
 P(M.rosso,pelle(10,3,(u,v)=>[.67+.67*u,3.66-.37*v-.08*u,.08*S(u*9)-.54]),0,0,0)
 sfera(P,M.giallo,-.98,1,0,.12,1,.27,20)
 P(M.rosso,bx(.245,.16,.48),-.98,1,0)
}
function scafo(P,m,x,y,z,w,h,l){
 P(m,pelle(24,20,(u,v)=>{
  const t=2*v-1,f=Math.pow(Math.max(.0001,1-t*t),.55)
  return [w*f*C(tau*u),h*f*S(tau*u)+.13*t*t,t*l]
 }),x,y,z)
}
export function pattino(P,M){
 lato(k=>{
  scafo(P,M.rosso,k*.59,.19,0,.21,.18,2.08)
  P(M.bianco,bx(1.48,.08,.23),0,.398,k*.68)
  asta(P,M.legno,[k*.27,.54,-.48],[k*1.77,.22,.85],.027)
  P(M.bianco,rb(.17,.045,.53,.019),k*1.86,.19,.93,k*.84,.12)
  anello(P,M.ottone,k*.59,.47,k*.68,.059,.013,12)
 })
 P(M.doghe,bx(.88,.075,.36),0,.455,0)
 P(M.rosso,bx(.76,.19,.048),0,.32,.82)
 P(M.salvataggio,pl(.73,.18),0,.32,.847)
}
export function pedalo(P,M){
 lato(k=>{
  scafo(P,M.azzurro,k*.62,.235,0,.31,.23,1.55)
  P(M.bianco,rb(.67,.18,.77,.075),k*.395,.59,-.35)
  P(M.azzurro,rb(.67,.63,.115,.05),k*.395,.85,-.71,0,.19)
  asta(P,M.acciaio,[k*.46,.48,.23],[k*.46,.67,.34],.024)
  P(M.nero,bx(.24,.055,.12),k*.46,.68,.34)
 })
 P(M.bianco,rb(1.65,.2,2.08,.08),0,.41,0)
 P(M.giallo,cy(.31,.31,.56,24),0,.32,1.04,0,0,pi/2)
 giro(8,(i,a)=>P(M.giallo,bx(.62,.12,.046),0,.32+.33*C(a),1.04+.33*S(a),0,a))
}
export function canoe(P,M){
 lato(k=>{
  P(M.teak,bx(.095,2.12,.095),k*1.06,1.06,-.34)
  P(M.teak,bx(.16,.095,1.14),k*1.06,.05,0)
  for(let i=0;i<5;i++)P(M.legno,bx(.09,.065,.83),k*1.06,.21+i*.4,.045)
 })
 ;[M.rosso,M.giallo,M.acqua,M.arancio,M.azzurro].forEach((m,i)=>{
  const y=.38+i*.4
  scafo((m,g,x,y,z)=>P(m,g,x,y,z,pi/2),m,0,y,.07,.316,.145,1.86)
  sfera(P,M.nero,0,y+.133,.07,.47,.026,.186,12)
  P(M.nero,bx(.18,.115,.34),-.34,y+.17,.07,0,0,.18)
 })
}
export function doccia(P,M){
 P(M.doghe,bx(.98,.06,.98),0,.035,0)
 for(let i=0;i<10;i++)P(M.teak,bx(.012,.008,.94),i*.094-.423,.067,0)
 tubo(P,M.acciaio,[[0,.07,-.37],[0,2.04,-.37],[0,2.28,-.29],[0,2.3,.07],[0,2.21,.15]],.031,22,12)
 P(M.acciaio,cy(.047,.145,.063,24),0,2.18,.15)
 P(M.nero,cy(.137,.137,.012,24),0,2.144,.15)
 asta(P,M.acciaio,[0,1.09,-.37],[0,1.09,-.22],.035)
 P(M.acciaio,cy(.021,.021,.19),0,1.15,-.22)
}
export function passerella(P,M,L=6){
 const n=Math.min(180,Math.ceil(L/.155)),d=L/n,k=Math.min(20,Math.ceil(L/1.8))
 for(let i=0;i<n;i++)P(i%4?M.doghe:M.legno,bx(1.6,.068,d*.954),0,.046,(i+.5)*d-L/2)
 lato(s=>{
  const x=s*.775
  P(M.teak,bx(.075,.052,L),s*.61,.026,0)
  for(let i=0;i<=k;i++){
   const z=L*(i/k-.5)
   P(M.legno,cy(.041,.046,.83,10),x,.415,z)
   P(M.corda,cy(.049,.049,.075,10),x,.75,z)
   if(i<k)tubo(P,M.corda,[[x,.76,z],[x,.59,z+L/k/2],[x,.76,z+L/k]],.022,6,5)
  }
 })
}
export function cabina(P,M,n=0){
 const m=[M.azzurro,M.salvia,M.rosa][n%3]
 for(let i=0;i<12;i++){
  const x=(i-5.5)*.12
  lato(k=>{
   P(i%2?m:M.bianco,bx(.118,2.12,.055),x,1.06,k*.68)
   P(i%2?m:M.bianco,bx(.055,2.12,.118),k*.71,1.06,x)
  })
 }
 lato(k=>{
  P(M.bianco,bx(.075,2.13,.09),k*.488,1.065,.722)
  P(M.bianco,bx(.92,.094,1.62),k*.39,2.31,0,0,0,-k*.46)
  P(M.bianco,bx(1.5,.1,.085),0,2.08,k*.69)
  P(m,pelle(1,1,(u,v)=>[(u-.5)*1.46*(1-v),2.1+.4*v,k*.68]),0,0,0)
 })
 for(let i=0;i<6;i++)P(M.bianco,bx(.65,.044,.055),0,1.64+i*.054,.742,0,.3)
 P(M.bianco,bx(.98,.09,.09),0,.13,.73)
 sfera(P,M.ottone,.34,.95,.79,.047)
}
export function chiosco(P,M){
 P(M.doghe,bx(5,.12,3),0,.06,0)
 P(M.bianco,bx(4.96,2.69,.105),0,1.43,-1.43)
 lato(k=>{
  lato(l=>P(M.bianco,bx(.14,2.8,.14),k*2.39,1.46,l*1.4))
  P(M.bianco,bx(.105,1.04,2.86),k*2.4,.61,0)
  P(M.doghe,bx(.44,.082,2.98),k*2.36,1.17,0)
 })
 P(M.bianco,bx(4.84,1.03,.22),0,.625,1.23)
 for(let i=0;i<32;i++)P(M.panna,bx(.014,1,.018),i*.15-2.33,.62,1.35)
 P(M.doghe,rb(5.04,.096,.65,.032),0,1.175,1.27)
 P(M.teak,bx(4.93,.085,.055),0,.2,1.37)
 for(let i=0;i<3;i++){
  const h=1.04+i*.46
  P(M.legno,bx(4.3,.057,.35),0,h,-1.19)
  for(let j=0;j<11;j++){
   const x=-1.98+j*.25,m=[M.verde,M.acqua,M.ottone,M.rosso][(j+i)%4]
   P(m,cy(.041,.045,.19,8),x,h+.125,-1.15)
   P(m,cy(.016,.03,.083,8),x,h+.26,-1.15)
   P(M.panna,bx(.068,.078,.01),x,h+.13,-1.106)
  }
 }
 P(M.teak,bx(1.36,.88,.075),1.44,1.79,-.935)
 P(M.menu,pl(1.29,.81),1.44,1.79,-.893)
 P(M.bianco,bx(5.34,.16,3.4),0,2.81,0)
 P(M.panna,bx(5.36,.064,1.18),0,2.64,1.91,0,.25)
 P(M.panna,bx(5.36,.24,.055),0,2.4,2.47)
 P(M.riviera,pl(1.3,.35),0,2.49,2.505)
 for(let i=0;i<5;i++){
  const x=(i-2)*.91
  P(M.legno,cy(.202,.188,.075,18),x,.803,1.98)
  giro(4,(j,a)=>asta(P,M.teak,[x+.22*C(a),0,1.98+.22*S(a)],[x+.13*C(a),.78,1.98+.13*S(a)],.023,6))
  anello(P,M.ottone,x,.29,1.98,.187,.014,12)
 }
}
export function pergola(P,M,L=6){
 const n=Math.min(16,Math.ceil(L/2.5))
 lato(k=>{
  P(M.bianco,bx(L+.28,.19,.14),0,2.65,k*1.44)
  for(let i=0;i<=n;i++){
   const x=L*(i/n-.5)
   P(M.bianco,bx(.148,2.65,.148),x,1.325,k*1.44)
   asta(P,M.bianco,[x,2.12,k*1.44],[x,2.62,k*.94],.056,4)
  }
 })
 const b=Math.min(60,Math.ceil(L/.33))
 for(let i=0;i<=b;i++)P(M.bianco,bx(.086,.135,3.34),L*(i/b-.5),2.81,0)
 // Bouganville ricadente
 const N=Math.min(88,Math.ceil(L*12))
 for(let i=0;i<N;i++){
  const x=L*(i/N-.5),z=1.47+.16*S(i*7),y=2.83+.105*C(i*2)-.35*Math.pow(Math.max(0,S(i*.47)),5)
  P(i%2?M.verde:M.foglia,new T.IcosahedronGeometry(1,0).scale(.22,.135,.21),x,y,z,i)
  for(let j=0;j<3;j++)P(j?M.fiore:M.fucsia,new T.OctahedronGeometry(.075+.027*S(i+j)),x+.12*C(i+j),y+.115*S(i+j),z+.146,i,j)
 }
}
function sedia(P,M,x,z,a,semplice=false){
 const F=(m,g,u,y,v,r=0,rx=0,rz=0)=>P(m,g,x+u*C(a)+v*S(a),y,z+v*C(a)-u*S(a),a+r,rx,rz)
 lato(k=>lato(l=>asta(F,M.teak,[k*.225,0,l*.217],[k*.186,.47,l*.184],.021,6)))
 F(M.vimini,cy(.268,.245,.076,16),0,.437,0)
 F(M.panna,cy(.25,.25,.074,18),0,.504,0)
 const f=(u,v)=>{
  const a=(u-.5)*3.95,r=.25+.037*v
  return [r*S(a),.455+v*(.26+.195*C(a)), -r*C(a)]
 }
 F(M.intreccio,pelle(18,4,f),0,0,0)
 tubo(F,M.teak,Array.from({length:13},(_,i)=>f(i/12,1)),.019,16,6)
 const n=semplice?7:15
 for(let i=0;i<=n;i++)asta(F,M.vimini,f(i/n,0),f(i/n,1),.009,5)
}
export function sedia_vimini(P,M){sedia(P,M,0,0,0)}
export function tavolo_bianco(P,M){
 P(M.bianco,cy(.695,.695,.05,36),0,.759,0)
 P(M.bianco,pelle(64,5,(u,v)=>{
  const t=tau*u,r=.693+.058*v+.033*v*S(16*t)
  return [r*S(t),.783-v*(.705+.023*S(8*t)),r*C(t)]
 }),0,0,0)
 giro(4,(i,a)=>{
  const x=S(a),z=C(a)
  sedia(P,M,x*.992,z*.992,a+pi,true)
  tornio(P,M.bianco,x*.466,.787,z*.466,[[0,0],[.104,.003],[.137,.019],[.141,.018],[.109,.009],[0,.008]],16)
  const X=x*.33+z*.171,Z=z*.33-x*.171
  tornio(P,M.vetro,X,.789,Z,[[0,0],[.036,.003],[.005,.009],[.005,.071],[.044,.096],[.038,.163]],12)
  P(M.acciaio,bx(.013,.006,.178),x*.483+z*.169,.797,z*.483-x*.169,a)
  P(M.ottone,bx(.012,.006,.174),x*.483-z*.169,.797,z*.483+x*.169,a)
 })
 P(M.ottone,cy(.031,.066,.032,16),0,.803,0)
 P(M.ottone,cy(.009,.009,.18,12),0,.901,0)
 P(M.luceCalda,cy(.055,.105,.114,20),0,1.021,0)
}
export function lampada_vimini(P,M){
 P(M.nero,cy(.008,.008,.235,10),0,-.1175,0)
 P(M.ottone,cy(.043,.043,.073,14),0,-.246,0)
 sfera(P,M.luceCalda,0,-.39,0,.075,.106,.075,14)
 const f=(a,t)=>{
  const r=.043+.257*Math.pow(S(t*pi*.56),.76)
  return [r*S(a),-.21-.39*t,r*C(a)]
 }
 giro(32,(i,a)=>tubo(P,M.vimini,[0,.2,.45,.7,1].map(t=>f(a+.09*t,t)),.007,8,5))
 for(let i=1;i<=7;i++){
  const p=f(0,i/7)
  anello(P,M.legno,0,p[1],0,p[2],i===7?.014:.006,28)
 }
}
export function leggio(P,M){
 P(M.teak,rb(.68,.078,.48,.026),0,.04,0)
 P(M.doghe,bx(.56,1.04,.34),0,.56,0)
 P(M.ottone,bx(.59,.032,.377),0,1.066,0)
 P(M.teak,rb(.74,.055,.52,.02),0,1.14,0,0,.24)
 P(M.panna,bx(.47,.012,.33),0,1.18,0,0,.24)
 P(M.riviera,pl(.53,.265),0,.814,.174)
}
export function corda(P,M){
 lato(k=>{
  const x=k*.745
  tornio(P,M.ottone,x,0,0,[[0,0],[.145,0],[.145,.028],[.066,.064],[.029,.11],[.021,.84],[.042,.87],[.04,.901],[0,.91]],20)
  sfera(P,M.ottone,x,.944,0,.061)
 })
 tubo(P,M.blu,[[-.745,.86,0],[-.38,.616,0],[0,.55,0],[.38,.616,0],[.745,.86,0]],.031,22,8)
}
// Massi a frattura irregolare, 180 facce
export function scoglio(P,M,s=1,n=0){
 n=((n%6)+6)%6
 const g=new T.DodecahedronGeometry(1,1)
 const p=g.attributes.position
 let min=Infinity
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=.49+.063*S(6*x+4*z+n*11)*C(7*y-n)+.038*C(9*z-3*y+n)
  x=(x*r+.09*y)*s
  z=(z*r*(.79+.1*C(n))+.075*y)*s
  y=(Math.max(-.31,Math.min(.37,y*r))+.058*S(x/s*5+n)+.032*z/s)*s
  p.setXYZ(i,x,y,z);min=Math.min(min,y)
 }
 g.translate(0,-min-.055*s,0);g.computeVertexNormals()
 P([M.roccia,M.pietra,M.sabbia][n%3],g,0,0,0,n*1.71)
}
export function asciugamano(P,M,n=0){
 const m=[M.righe,M.righeR,M.salvia][n%3]
 P(m,pelle(18,20,(u,v)=>[(u-.5)*.82,.012+.009*S(17*u+v*5)*S(pi*v)+.006*C(v*34),(v-.5)*1.74]),0,0,0)
 lato(k=>{
  P(M.bianco,bx(.82,.006,.044),0,.022,k*.786)
  for(let i=0;i<24;i++)P(M.panna,bx(.012,.005,.066),i*.034-.39,.012,k*.89,i*.023)
 })
}
export function pallone(P,M){
 giro(8,(i,a)=>{
  const m=[M.rosso,M.bianco,M.acqua,M.bianco,M.giallo,M.bianco,M.blu,M.bianco][i]
  P(m,new T.SphereGeometry(.162,5,16,a,pi/4),0,.162,0)
 })
 lato(k=>P(M.bianco,cy(.042,.042,.008,18),0,.162+k*.158,0))
}
export function secchiello(P,M){
 tornio(P,M.rosso,0,0,0,[[0,.003],[.086,.003],[.114,.193],[.104,.193],[.079,.014],[0,.014]],24)
 anello(P,M.giallo,0,.194,0,.113,.011)
 tubo(P,M.giallo,[[-.111,.16,0],[-.1,.268,0],[0,.306,0],[.1,.268,0],[.111,.16,0]],.009,14)
 asta(P,M.acqua,[.13,.02,.07],[.28,.323,.07],.012)
 P(M.acqua,rb(.092,.123,.024,.01),.148,.069,.07,0,0,-.46)
}
export function surf(P,M,n=0){
 const colori=[M.acqua,M.rosso,M.giallo]
 for(let i=0;i<3;i++){
  const x=(i-1)*.52,h=1.86+.19*C(i*3+n),a=(1-i)*.112
  const F=(m,g,u,y,z)=>P(m,g,x+u*C(a)-y*S(a),y*C(a)+u*S(a)+.025,z,0,0,a)
  const f=(u,v)=>{
   const t=(v-.5)*2,w=.265*Math.pow(Math.max(.0001,1-t*t),.61)*(.94-.08*t)
   return [w*C(u*tau),v*h,.046*S(u*tau)*Math.sqrt(1-t*t)+.079*t*t]
  }
  F(colori[(i+n)%3],pelle(20,24,f),0,0,0)
  F(M.bianco,pelle(4,22,(u,v)=>f(.214+.072*u,v)),0,0,.002)
  for(let j=0;j<2;j++)F(M.panna,pelle(12,2,(u,v)=>f(u*.5,.68+j*.054+.024*v)),0,0,.003)
  F(M.nero,bx(.021,.21,.136),0,.268,-.066)
 }
}
