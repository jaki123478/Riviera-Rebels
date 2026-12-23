import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,D=PI/2,S=[-1,1],V=T.Vector3
const lat=(a,n=24)=>new T.LatheGeometry(a.map(([r,y])=>new T.Vector2(r,y)),n)
const ell=(a,b,c,n=16)=>new T.SphereGeometry(1,n,10).scale(a,b,c)
const tor=(r,t,n=24)=>new T.TorusGeometry(r,t,6,n)
const tubo=(a,r,n=12)=>new T.TubeGeometry(new T.CatmullRomCurve3(a.map(p=>new V(...p))),n,r,7,false)
function asta(P,m,a,b,r,n=12){
 const u=new V(...a),v=new V(...b),d=v.clone().sub(u),g=cy(r,r,d.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()))
 P(m,g,...u.lerp(v,.5).toArray())
}
function tela(w,h,f){
 return std(0xffffff,.8,0,{map:tex(w,h,f),side:T.DoubleSide})
}
function scr(c,s,x,y,k,col='#48291e',max=900){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font=`bold ${k}px Arial,sans-serif`;c.fillText(s,x,y,max)
}
function loto(c,x,y,k,col){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let i=-3;i<=3;i++){
  c.save();c.rotate(i*.39);c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-26,-23,-17,-52,0,-75)
  c.bezierCurveTo(17,-52,26,-23,0,0)
  c.fillStyle=col;c.fill();c.strokeStyle='#a97441';c.lineWidth=1.5;c.stroke();c.restore()
 }
 c.restore()
}
function trama(base,legno=false){
 return tex(512,512,c=>{
  c.fillStyle=base;c.fillRect(0,0,512,512)
  for(let i=0;i<1800;i++){
   c.strokeStyle=i%2?'#ffffff0b':'#16090012';c.lineWidth=.3+Math.random()*1.5
   let y=Math.random()*512,x=Math.random()*512
   c.beginPath();c.moveTo(legno?0:x,y)
   if(legno)c.bezierCurveTo(150,y+Math.sin(i)*8,340,y-5,512,y)
   else c.lineTo(x+Math.random()*9,y+Math.random()*5)
   c.stroke()
  }
 })
}
export const LUCI=['luceInsegna','luceLanterna','luceAperto','luceSale','luceVapore','luceAcqua']
export function materiali(){
 const l=(color,e,k)=>std(color,.43,0,{emissive:e,emissiveIntensity:k})
 const M={
  noce:std(0xffffff,.48,0,{map:trama('#512d1d',true)}),
  legno:std(0xffffff,.54,0,{map:trama('#a66a39',true)}),
  scuro:std(0x291913,.42,0),oro:std(0xe4ac42,.27,.68),
  bronzo:std(0x986633,.34,.65),acciaio:std(0xb7b9b7,.25,.82),
  nero:std(0x201e1c,.48,0),rosso:std(0x931c20,.54,0),
  vino:std(0xffffff,.94,0,{map:trama('#722837')}),
  lino:std(0xffffff,.96,0,{map:trama('#f0e2c9')}),
  carta:std(0xfff8ea,.9,0),pelle:std(0x673c32,.55,0),
  crema:std(0xdac29d,.76,0),giada:std(0x86a99a,.23,.06),
  porcellana:std(0xf4eedc,.2,0),blu:std(0x294365,.26,0),
  foglia:std(0x426331,.68,0,{side:T.DoubleSide}),
  verde:std(0x708849,.72,0,{side:T.DoubleSide}),
  canna:std(0x87904b,.56,0),terra:std(0x3c2c22,.95,0),
  rosa:std(0xe4a1b0,.5,0),ambra:std(0x693610,.2,.08),
  pesce:std(0xf58224,.31,.12),vetro:std(0xc0e4dd,.12,.08,{transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),
  acqua:std(0x69babb,.18,0,{transparent:true,opacity:.24,depthWrite:false}),
  luceLanterna:l(0xbb161b,0xff3619,.48),
  luceSale:l(0xffaa66,0xff7834,1.05),
  luceVapore:l(0xffebc2,0xffce87,.65),
  luceAcqua:l(0xc7ffff,0x71eaff,1.1)
 }
 function luce(nome,w,h,f,k){
  let map=tex(w,h,f)
  M[nome]=std(0xffffff,.4,0,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:k})
 }
 luce('luceInsegna',2048,384,c=>{
  c.fillStyle='#74131a';c.fillRect(0,0,2048,384)
  c.strokeStyle='#edc576';c.lineWidth=5;c.strokeRect(15,15,2018,354)
  loto(c,182,251,1.85,'#f4cd79')
  scr(c,'CENTRO MASSAGGI CINESE',1153,137,133,'#ffdfa0',1680)
  scr(c,'Massaggi Tradizionali  Tuina  Riflessologia',1153,274,70,'#fff0cc',1650)
 },.55)
 luce('luceAperto',512,192,c=>{
  c.fillStyle='#151516';c.fillRect(0,0,512,192)
  c.strokeStyle='#ff4930';c.lineWidth=5;c.strokeRect(9,9,494,174)
  c.shadowColor='#ff2400';c.shadowBlur=15
  scr(c,'APERTO',256,100,111,'#ff6948',460)
  c.shadowBlur=0;c.fillStyle='#17090880'
  for(let i=0;i<512;i+=5)for(let j=0;j<192;j+=5)c.fillRect(i,j,2,2)
 },1.15)
 M.tariffe=tela(768,1088,c=>{
  c.fillStyle='#f8edd4';c.fillRect(0,0,768,1088)
  c.strokeStyle='#ba8a46';c.lineWidth=4;c.strokeRect(20,20,728,1048)
  loto(c,384,145,1.25,'#bb6a62')
  scr(c,'TRATTAMENTI',384,209,64,'#79242b')
  let a=[['Tuina','60 min','65 CR'],['Riflessologia plantare','45 min','48 CR'],['Massaggio relax','60 min','60 CR'],['Coppettazione','30 min','35 CR'],['Schiena e cervicale','30 min','38 CR']]
  a.forEach(([s,t,p],i)=>{
   let y=335+i*108
   scr(c,s,235,y,34,'#48291e',365);scr(c,t,500,y,27);scr(c,p,638,y,32,'#85252b')
   c.fillStyle='#c9ac7a';c.fillRect(55,y+49,658,2)
  })
  scr(c,'ORARIO DI APERTURA',384,919,34)
  scr(c,'10:00 – 22:00',384,995,53,'#85252b')
 })
 M.etichetta=tela(256,128,c=>{
  c.fillStyle='#efe1b9';c.fillRect(0,0,256,128)
  scr(c,'植物精油',128,46,38);scr(c,'OLIO',128,93,26)
 })
 M.erbe=tela(1024,1280,c=>{
  let nomi=['当归','甘草','黄芪','白芍','人参','桂枝','薄荷','丹参','茯苓','川芎','菊花','陈皮','山药','红花','枸杞','生姜','大枣','白术','金银花','麦冬','黄芩','百合','莲子','龙眼','山楂','木香','桔梗','杜仲','五味子','紫苏','桑叶','石斛','天麻','泽泻','葛根','白芷','肉桂','决明子','玫瑰','艾叶']
  c.fillStyle='#ead4a6';c.fillRect(0,0,1024,1280)
  nomi.forEach((s,i)=>scr(c,s,128+i%4*256,64+Math.floor(i/4)*128,56))
 })
 return M
}

// Vetrina e segnaletica
export function insegna(P,M){
 P(M.scuro,rb(6,1.15,.22,.035),0,0,0)
 P(M.luceInsegna,pl(5.91,1.08),0,0,.112)
 for(let s of S){
  P(M.oro,rb(6,.035,.045,.009),0,s*.556,.111)
  P(M.oro,bx(.035,1.09,.045),s*2.98,0,.111)
  for(let t of S)P(M.bronzo,cy(.014,.014,.012),s*2.978,t*.53,.14,0,D)
 }
}
export function aperto(P,M){
 P(M.nero,rb(.48,.19,.04,.015),0,0,0)
 P(M.luceAperto,pl(.46,.172),0,0,.021)
 for(let s of S)asta(P,M.nero,[s*.18,.09,0],[0,.25,0],.0025)
}
export function listino(P,M){
 P(M.noce,rb(.63,.87,.045,.012),0,0,0)
 P(M.oro,bx(.59,.83,.009),0,0,.025)
 P(M.tariffe,pl(.57,.806),0,0,.031)
}
export function lanterna(P,M){
 P(M.scuro,cy(.004,.004,.5),0,-.25,0)
 P(M.luceLanterna,ell(.225,.158,.225,32),0,-.67,0)
 for(let i=0;i<16;i++){
  let a=i*PI/8,p=[]
  for(let j=0;j<=10;j++){
   let b=-1.24+j*.248,r=.226*Math.cos(b)
   p.push([r*Math.cos(a),-.67+.159*Math.sin(b),r*Math.sin(a)])
  }
  P(M.oro,tubo(p,.0017,10),0,0,0)
 }
 for(let s of S){
  P(M.oro,cy(.077,.077,.034,32),0,-.67+s*.153,0)
  P(M.bronzo,cy(.083,.083,.008,32),0,-.67+s*.14,0)
 }
 P(M.oro,cy(.018,.018,.062),0,-.871,0)
 P(M.rosso,ell(.025,.025,.025),0,-.91,0)
 for(let i=0;i<18;i++){
  let a=i*PI/9
  P(i%3?M.oro:M.rosso,cy(.002,.003,.126,6),.015*Math.sin(a),-.984,.015*Math.cos(a))
 }
}
export function vetro_loto(){
 let map=tex(768,1280,c=>{
  c.fillStyle='#e2e1cd';c.fillRect(0,0,768,1280)
  c.globalAlpha=.66
  for(let i=0;i<5;i++){
   c.save();c.translate(18+i*24,1280);c.rotate((i-2)*.059)
   c.fillStyle='#536344'
   for(let j=0;j<9;j++){
    let y=-j*149
    c.fillRect(-6,y-144,12,142);c.fillRect(-9,y-149,18,4)
    if((i+j)%2)continue
    for(let k=0;k<6;k++){
     c.save();c.translate(0,y-140);c.rotate(.3+k*.32)
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(18,-63,0,-113)
     c.quadraticCurveTo(-10,-56,0,0);c.fill();c.restore()
    }
   }
   c.restore()
  }
  for(let [x,y,k] of [[190,1140,1.1],[580,1180,1.6],[706,1050,.83]]){
   c.fillStyle='#68734e';c.fillRect(x-2,y,4,1280-y)
   c.beginPath();c.ellipse(x-35,y+85,93,28,-.2,0,2*PI);c.fill()
   loto(c,x,y,k,'#c77d87')
  }
 })
 return std(0xffffff,.73,0,{map,transparent:true,opacity:.76,depthWrite:false,side:T.DoubleSide})
}

// Foglie piegate lungo la nervatura
function foglia(l,w){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-w,l*.42,0,0,l*.48,w*.42,w,l*.42,0,0,l,-l*.19],3))
 g.setIndex([0,2,1,0,3,2,1,2,4,2,3,4]);g.computeVertexNormals();return g
}
export function bambu(P,M,h=1.85){
 let k=h/1.85
 P(M.nero,lat([[.001,0],[.158,0],[.207,.36],[.219,.365],[.219,.406],[.19,.406],[.186,.37]],32),0,0,0)
 P(M.terra,cy(.186,.186,.018,32),0,.373,0)
 for(let i=0;i<9;i++){
  let a=i*2.4,r=i?.105:0,x=r*Math.cos(a),z=r*Math.sin(a),H=(h-.4)*(.71+.25*(.5+.5*Math.sin(i*7.7))),dx=.13*Math.cos(a),dz=.13*Math.sin(a)
  let pos=t=>[x+dx*t,.38+H*t,z+dz*t]
  asta(P,M.canna,pos(0),pos(1),.012,10)
  for(let j=1;j<=7;j++){
   let p=pos(j/7)
   P(M.verde,cy(.015,.015,.013,8),...p)
   if(j<3)continue
   let b=a+j*2.1,q=[p[0]+.135*k*Math.cos(b),p[1]+.067*k,p[2]+.135*k*Math.sin(b)]
   asta(P,M.canna,p,q,.003,6)
   for(let u=0;u<6;u++)P(u%2?M.verde:M.foglia,foglia((.13+.032*Math.sin(u+i))*k,.016*k),...q,b+u*1.1,.65+u*.27,.2*Math.sin(u))
  }
 }
}
export function rotolo(P,M,n=0){
 n=((n%3)+3)%3
 let m=tela(480,1280,c=>{
  c.fillStyle='#e9d8b8';c.fillRect(0,0,480,1280)
  c.fillStyle='#f6e8cb';c.fillRect(38,155,404,957)
  c.save();c.beginPath();c.rect(38,155,404,957);c.clip()
  c.fillStyle=['#bc5940','#c77c46','#ad4335'][n]
  c.beginPath();c.arc(325-n*72,332,42,0,PI*2);c.fill()
  for(let j=0;j<7;j++){
   let y=610+j*72
   c.beginPath();c.moveTo(0,1150)
   for(let x=0;x<=480;x+=2){
    let v=y-155*Math.sin(x*.012+j*.7+n)**4-53*Math.sin(x*.031+j)-13*Math.sin(x*.139+j*4)-6*Math.sin(x*.63)
    c.lineTo(x,v)
   }
   c.lineTo(480,1150);c.closePath()
   let g=c.createLinearGradient(0,y-200,0,y+90)
   g.addColorStop(0,`rgba(42,49,42,${.22+j*.085})`);g.addColorStop(1,'#eee0c100')
   c.fillStyle=g;c.fill()
  }
  for(let i=0;i<22;i++){
   let x=55+(i*83+n*47)%360,y=900+Math.sin(i*4)*95,h=32+i%5*16
   c.fillStyle='#364037a0';c.fillRect(x,y-h,2,h)
   for(let j=0;j<6;j++){
    c.beginPath();c.ellipse(x+Math.sin(j)*5,y-h+j*h/8,5+j*3,4,-.17,0,PI*2);c.fill()
   }
  }
  c.restore()
  for(let i=0;i<4;i++)scr(c,['山水清音','秋山云远','松风明月'][n][i],390,215+i*33,27)
  c.fillStyle='#a53b2b';c.fillRect(377,351,26,26)
 })
 P(m,pl(.6,1.6),0,0,0)
 for(let s of S){
  P(M.noce,cy(.017,.017,.68),0,s*.8,0,0,0,D)
  asta(P,M.scuro,[s*.27,.8,0],[0,.94,0],.002)
 }
}
export function pannello(P,M,w=.62,h=1.65){
 for(let s of S){
  P(M.noce,rb(.044,h,.055,.006),s*(w-.044)/2,0,0)
  P(M.noce,bx(w,.045,.055),0,s*(h-.045)/2,0)
  P(M.legno,bx(.009,h-.09,.04),s*(w/2-.055),0,0)
 }
 let nx=Math.max(2,Math.min(5,Math.round(w/.14))),ny=Math.max(3,Math.min(12,Math.round(h/.15))),a=(w-.12)/nx,b=(h-.1)/ny
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
  let x=(i-(nx-1)/2)*a,y=(j-(ny-1)/2)*b
  for(let s of S)for(let t of S)P(M.noce,bx(.014,Math.hypot(a,b)/2,.027),x+s*a/4,y+t*b/4,0,0,0,s*t*Math.atan2(a,b))
  if((i+j)%2===0)P(M.bronzo,bx(.032,.032,.031),x,y,0,0,0,PI/4)
 }
}

// Lettino e biancheria
function asciugamano(P,M,x,y,z,m=M.lino,w=.38){
 P(m,rb(w,.061,.285,.022),x,y,z)
 P(m,rb(w-.008,.025,.279,.01),x,y+.035,z-.004)
 for(let s of S)P(M.crema,bx(.006,.003,.261),x+s*(w/2-.035),y+.049,z)
}
export function lettino(P,M){
 for(let s of S)for(let t of S){
  let x=s*.293,z=t*.696
  P(M.nero,cy(.038,.041,.025),x,.013,z)
  P(M.acciaio,cy(.025,.025,.34),x,.19,z)
  P(M.legno,rb(.082,.42,.082,.009),x,.444,z)
  P(M.bronzo,cy(.017,.017,.018,12),x+s*.045,.32,z,D,0,D)
  for(let j=0;j<4;j++)P(M.scuro,cy(.004,.004,.003,8),x,.265+j*.038,z+t*.042,0,D)
 }
 for(let s of S){
  P(M.legno,rb(.055,.105,1.79,.009),s*.295,.599,0)
  P(M.acciaio,bx(.575,.035,.04),0,.24,s*.695)
 }
 P(M.legno,rb(.58,.035,1.36,.009),0,.24,0)
 asciugamano(P,M,0,.29,.34,M.vino)
 asciugamano(P,M,0,.365,.34)
 P(M.scuro,rb(.746,.055,1.84,.025),0,.658,0)
 P(M.pelle,rb(.76,.116,1.59,.05),0,.738,-.13)
 P(M.carta,rb(.747,.009,1.56,.004),0,.799,-.13)
 P(M.vino,rb(.765,.037,1.29,.016),0,.821,-.255)
 for(let s of S){
  P(M.vino,rb(.025,.165,1.29,.01),s*.377,.751,-.255)
  P(M.crema,bx(.002,.006,1.26),s*.391,.69,-.255)
 }
 // Appoggiatesta con apertura passante
 let shape=new T.Shape()
 shape.moveTo(-.31,-.158);shape.lineTo(.31,-.158);shape.quadraticCurveTo(.375,-.158,.375,-.09)
 shape.lineTo(.375,.09);shape.quadraticCurveTo(.375,.158,.31,.158)
 shape.lineTo(-.31,.158);shape.quadraticCurveTo(-.375,.158,-.375,.09)
 shape.lineTo(-.375,-.09);shape.quadraticCurveTo(-.375,-.158,-.31,-.158)
 let hole=new T.Path();hole.absellipse(0,0,.095,.117,0,PI*2,true)
 shape.holes.push(hole)
 let g=new T.ExtrudeGeometry(shape,{depth:.085,bevelThickness:.012,bevelSize:.011,bevelSegments:3,curveSegments:12})
 P(M.lino,g,0,.7,.845,0,-D)
 for(let s of S)P(M.acciaio,cy(.012,.012,.35),s*.17,.666,.811,0,D)
 P(M.lino,cy(.078,.078,.52,32),0,.918,-.688,0,0,D)
 for(let s of S)for(let r of [.024,.046,.066])P(M.crema,tor(r,.002,18),s*.261,.918,-.688,D)
 asciugamano(P,M,0,.869,.14)
}
export function lampada_sale(P,M){
 P(M.noce,cy(.096,.105,.032,32),0,.016,0)
 let g=lat([[0,0],[.082,0],[.092,.05],[.075,.149],[.049,.198],[.02,.216],[0,.218]],28)
 let a=g.attributes.position
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),z=a.getZ(i),k=1+.065*Math.sin(x*92+z*48+a.getY(i)*83)
  a.setXYZ(i,x*k,a.getY(i),z*k)
 }
 g.computeVertexNormals();P(M.luceSale,g,0,.032,0)
}
export function diffusore(P,M){
 P(M.legno,lat([[0,0],[.08,0],[.098,.023],[.102,.058],[0,.058]],32),0,0,0)
 P(M.luceVapore,lat([[.101,.055],[.101,.096],[.091,.134],[.04,.15],[.022,.17],[.009,.17],[.009,.155]],32),0,0,0)
 P(M.oro,cy(.102,.102,.005,32),0,.057,0)
 P(M.nero,cy(.007,.007,.003),0,.03,.099,0,D)
}
function vassoio(P,M,w,d){
 P(M.noce,rb(w,.019,d,.009),0,.01,0)
 for(let s of S){
  P(M.legno,bx(w,.022,.009),0,.025,s*(d-.009)/2)
  P(M.legno,bx(.009,.022,d),s*(w-.009)/2,.025,0)
 }
}
export function coppette(P,M){
 vassoio(P,M,.46,.294)
 for(let i=0;i<8;i++){
  let x=(i%4-1.5)*.108,z=i<4?-.065:.065
  P(M.vetro,lat([[.036,0],[.042,.006],[.037,.018],[.049,.047],[.047,.071],[.035,.089],[.018,.096],[0,.096],[0,.09],[.028,.084],[.041,.065],[.043,.047],[.031,.016],[.031,0],[.036,0]],18),x,.02,z)
  P(M.vetro,tor(.037,.004,16),x,.025,z,0,D)
 }
}
function sotto(P,x,y,z,a=0){
 return (m,g,u,v,w,ry=0,rx=0,rz=0)=>P(m,g,x+u*Math.cos(a)+w*Math.sin(a),y+v,z+w*Math.cos(a)-u*Math.sin(a),ry+a,rx,rz)
}
export function teiera(P,M){
 vassoio(P,M,.48,.29)
 P(M.porcellana,lat([[0,0],[.054,0],[.082,.04],[.079,.088],[.052,.114],[.045,.123],[0,.123]],28),-.075,.02,-.023)
 P(M.blu,cy(.053,.056,.009,28),-.075,.145,-.023)
 P(M.porcellana,ell(.018,.014,.018),-.075,.159,-.023)
 P(M.porcellana,tubo([[-.012,.067,-.023],[.019,.084,-.023],[.042,.133,-.023],[.066,.143,-.023]],.013),0,0,0)
 P(M.blu,tubo([[-.13,.124,-.023],[-.193,.114,-.023],[-.193,.061,-.023],[-.141,.053,-.023]],.009),0,0,0)
 for(let s of S){
  P(M.porcellana,lat([[0,0],[.025,0],[.037,.043],[.034,.043],[.021,.006],[0,.006]]),.143,.02,s*.067)
  P(M.blu,tor(.036,.002),.143,.062,s*.067,0,D)
  P(M.ambra,cy(.031,.031,.002),.143,.054,s*.067)
 }
}
export function mobile(P,M){
 P(M.noce,rb(1.48,.055,.5,.012),0,.804,0)
 P(M.noce,bx(1.42,.055,.454),0,.11,0)
 P(M.scuro,bx(1.4,.66,.022),0,.45,-.21)
 for(let x of [-.69,0,.69])P(M.noce,bx(.044,.75,.45),x,.4,0)
 for(let s of S){
  P(M.noce,rb(.637,.19,.44,.009),s*.345,.67,0)
  P(M.bronzo,cy(.022,.022,.025),s*.345,.67,.23,0,D)
  P(M.legno,bx(.65,.026,.434),s*.345,.35,0)
  for(let j=0;j<2;j++)asciugamano(P,M,s*.345,.4+j*.079,.026,s>0?M.lino:M.vino,.48)
 }
 for(let i=0;i<3;i++){
  let x=-.6+i*.118
  P(M.ambra,lat([[0,0],[.043,0],[.043,.124],[.019,.145],[.016,.175],[0,.175]]),x,.832,0)
  P(M.etichetta,pl(.071,.058),x,.91,.044)
  P(M.nero,cy(.019,.019,.027),x,1.014,0)
  P(M.nero,rb(.057,.009,.014,.004),x+.014,1.032,0)
 }
 teiera(sotto(P,.36,.832,0),M)
}
export function separe(P,M){
 for(let i=-1;i<=1;i++){
  let a=i*.47,Q=sotto(P,i*.521,0,-Math.abs(i)*.125,a)
  for(let s of S)Q(M.noce,rb(.044,1.86,.05,.006),s*.254,.93,0)
  for(let y of [.12,.42,1.47,1.8])Q(M.noce,bx(.5,.041,.05),0,y,0)
  for(let j=-6;j<=6;j++)Q(M.legno,bx(.014,1.635,.021),j*.035,.96,0)
  for(let y of [.27,1.635])for(let j=-2;j<=2;j++)for(let s of S)
   Q(M.noce,bx(.018,.292,.034),j*.09,y,.009,0,0,s*.31)
  if(i)for(let y of [.32,1.53])Q(M.bronzo,cy(.013,.098/7,.077),-i*.275,y,.023)
 }
}
export function sgabello(P,M){
 P(M.pelle,lat([[0,0],[.15,0],[.176,.016],[.179,.065],[.16,.087],[0,.091]],32),0,.43,0)
 P(M.crema,tor(.177,.0025,32),0,.489,0,0,D)
 P(M.acciaio,cy(.022,.022,.34),0,.264,0)
 P(M.nero,cy(.034,.034,.18),0,.164,0)
 for(let i=0;i<5;i++){
  let a=i*PI*.4,x=.226*Math.cos(a),z=.226*Math.sin(a)
  asta(P,M.acciaio,[0,.132,0],[x,.073,z],.017)
  P(M.nero,cy(.034,.034,.034),x,.035,z,a,0,D)
 }
}
export function appendiabiti(P,M){
 P(M.noce,rb(.89,.107,.04,.009),0,0,0)
 for(let i=0;i<4;i++){
  let x=(i-1.5)*.207
  P(M.bronzo,tubo([[0,.014,.018],[0,-.032,.053],[0,-.027,.1],[0,.063,.12]],.009),x,0,0)
  P(M.oro,ell(.014,.014,.014,10),x,.065,.12)
  P(M.oro,cy(.005,.005,.006),x,.032,.023,0,D)
 }
 P(M.acciaio,tubo([[0,0,0],[.023,.022,0],[.016,.05,0],[-.012,.049,0],[-.015,-.038,0]],.003),.104,-.055,.084)
 for(let s of S)asta(P,M.legno,[.09,-.09,.084],[.09+s*.197,-.188,.084],.012)
 asta(P,M.legno,[-.107,-.188,.084],[.287,-.188,.084],.006)
}
export function pantofole(P,M){
 for(let s of S){
  let Q=sotto(P,s*.076,0,0,s*.08)
  Q(M.crema,rb(.114,.022,.276,.01),0,.012,0)
  Q(M.lino,rb(.108,.012,.266,.005),0,.027,0)
  let g=new T.CylinderGeometry(.056,.056,.102,20,1,true,0,PI)
  g.rotateZ(D);g.rotateY(D)
  Q(M.lino,g,0,.031,-.052)
  for(let z of [-.103,-.001])Q(M.crema,new T.TorusGeometry(.056,.003,6,20,PI),0,.032,z)
 }
}

// Banco e accessori
export function reception(P,M){
 P(M.scuro,rb(2.31,.104,.68,.018),0,.057,0)
 P(M.noce,rb(2.36,.96,.705,.025),0,.567,0)
 for(let i=-18;i<=18;i++)P(M.legno,bx(.018,.801,.018),i*.059,.546,.357)
 for(let s of S){
  P(M.oro,bx(2.31,.009,.018),0,.55+s*.421,.364)
  P(M.noce,rb(.078,.95,.73,.011),s*1.134,.56,0)
 }
 P(M.giada,rb(2.4,.077,.79,.024),0,1.061,0)
 P(M.oro,bx(2.35,.009,.012),0,1.021,.377)
 let Q=sotto(P,-.84,1.1,.026)
 Q(M.rosso,rb(.225,.023,.163,.01),0,.012,0)
 Q(M.oro,ell(.077,.092,.068),0,.1,0)
 Q(M.oro,ell(.086,.071,.074),0,.209,0)
 for(let s of S){
  Q(M.oro,cy(.002,.033,.066,14),s*.052,.266,-.006,0,0,-s*.2)
  Q(M.nero,ell(.006,.009,.004,10),s*.031,.217,.067)
  Q(M.oro,ell(.032,.021,.036,10),s*.043,.043,.049)
 }
 Q(M.rosso,ell(.008,.005,.006,10),0,.2,.074)
 Q(M.rosso,cy(.068,.068,.015),0,.157,0)
 Q(M.oro,ell(.014,.014,.014,10),0,.15,.07)
 Q(M.oro,ell(.024,.049,.024),.063,.105,.05)
 Q(M.oro,cy(.034,.034,.009),.032,.094,.084,0,D)
 Q(M.rosso,bx(.012,.012,.003),.032,.094,.09)
 Q=sotto(P,.83,1.1,0)
 Q(M.porcellana,cy(.092,.066,.138,28),0,.069,0)
 Q(M.terra,cy(.086,.086,.005),0,.14,0)
 for(let i=0;i<7;i++)Q(M.foglia,foglia(.205,.035),0,.14,0,i*.9,1.05)
 Q(M.canna,tubo([[0,.134,0],[.02,.36,0],[-.05,.51,0],[-.165,.485,0]],.0035),0,0,0)
 for(let j=0;j<5;j++){
  let x=.008-j*.043,y=.398+Math.sin(j*.6)*.104
  for(let i=0;i<5;i++){
   let a=i*PI*.4
   Q(M.rosa,ell(.013,.022,.007,8),x+.016*Math.sin(a),y+.016*Math.cos(a),.008,0,0,-a)
  }
  Q(M.oro,ell(.006,.006,.006,8),x,y,.017)
 }
 P(M.nero,rb(.138,.052,.194,.013),.28,1.135,.19,0,.2)
 P(M.giada,bx(.107,.004,.078),.28,1.171,.15,0,.2)
 for(let i=0;i<12;i++)P(i===11?M.verde:M.acciaio,bx(.022,.005,.013),.28+(i%3-1)*.031,1.16-Math.floor(i/3)*.004,.207+Math.floor(i/3)*.02,0,.2)
 return {zampa:{pivot:[-.917,1.242,.062],pieces:[
  [M.oro,ell(.025,.063,.025),-.009,.042,0,0,0,.16],
  [M.oro,ell(.029,.031,.026),-.017,.099,.009,0,0,0],
  [M.rosso,ell(.014,.014,.004,10),-.017,.1,.034,0,0,0]
 ]}}
}
export function poltrona_piedi(P,M){
 P(M.noce,rb(.83,.25,.78,.045),0,.17,-.1)
 P(M.pelle,rb(.73,.18,.72,.07),0,.375,-.055)
 P(M.pelle,rb(.74,.805,.184,.078),0,.787,-.393,0,-.22)
 P(M.crema,rb(.48,.19,.116,.048),0,1.032,-.34,0,-.22)
 for(let s of S){
  P(M.noce,rb(.115,.38,.733,.028),s*.411,.399,-.058)
  P(M.pelle,rb(.148,.115,.751,.048),s*.411,.61,-.058)
  P(M.crema,bx(.006,.005,.635),s*.411,.669,-.06)
 }
 P(M.pelle,rb(.65,.125,.31,.04),0,.325,.378,0,.54)
 P(M.legno,lat([[0,0],[.251,0],[.29,.241],[.288,.26],[.268,.26],[.238,.034],[0,.034]],36),0,0,.804)
 for(let y of [.052,.219])P(M.bronzo,tor(.251+y*.15,.009,36),0,y,.804,0,D)
 P(M.acqua,cy(.26,.26,.008,36),0,.183,.804)
 P(M.lino,cy(.054,.054,.43,28),0,.31,.588,0,0,D)
}
export function divano(P,M){
 for(let s of S)for(let t of S)P(M.noce,rb(.072,.245,.072,.009),s*.876,.124,t*.285)
 P(M.noce,rb(1.967,.156,.736,.026),0,.257,0)
 P(M.noce,rb(1.93,.613,.077,.018),0,.557,-.332,0,-.1)
 for(let i=-1;i<=1;i++){
  P(M.crema,rb(.601,.143,.615,.054),i*.613,.401,.036)
  P(M.crema,rb(.601,.433,.15,.057),i*.613,.657,-.234,0,-.131)
 }
 for(let s of S){
  P(M.noce,rb(.097,.382,.705,.03),s*.955,.477,0)
  P(M.vino,rb(.355,.36,.153,.065),s*.694,.641,-.053,0,-.21,s*.165)
  P(M.oro,ell(.013,.013,.008,10),s*.694,.641,.026)
 }
}
export function acquario(P,M){
 P(M.scuro,rb(.814,.068,.357,.012),0,.034,0)
 P(M.scuro,rb(.814,.046,.357,.012),0,.481,0)
 P(M.luceAcqua,bx(.739,.013,.286),0,.452,0)
 for(let s of S){
  P(M.vetro,bx(.8,.4,.007),0,.261,s*.166)
  P(M.vetro,bx(.007,.4,.324),s*.396,.261,0)
 }
 P(M.acqua,bx(.78,.357,.32),0,.241,0)
 P(M.crema,rb(.783,.037,.315,.009),0,.081,0)
 for(let i=0;i<20;i++){
  let x=.338*Math.sin(i*7.8),z=.121*Math.cos(i*3.4)
  P(i%2?M.giada:M.crema,ell(.024,.018,.019,8),x,.104,z)
 }
 for(let i=0;i<18;i++)P(i%2?M.verde:M.foglia,foglia(.12+.09*Math.sin(i)**2,.017),i%2?.304:-.304,.1,.09*Math.sin(i),i,.23+i%4*.11)
 let pieces=[]
 for(let i=0;i<4;i++){
  let s=i%2?1:-1,x=(i-1.5)*.132,y=.055*Math.sin(i*4),z=.065*Math.cos(i*4)
  pieces.push([M.pesce,ell(.053,.027,.019,12),x,y,z,0,0,0])
  for(let t of S){
   pieces.push([M.pesce,ell(.027,.011,.005,8),x-s*.06,y+t*.014,z,0,0,-s*t*.55])
   pieces.push([M.nero,ell(.004,.004,.004,8),x+s*.033,y+.007,z+t*.014,0,0,0])
  }
 }
 return {pesci:{pivot:[0,.266,0],pieces}}
}
export function armadio_erbe(P,M){
 P(M.scuro,bx(1.286,1.714,.408),0,.937,0)
 for(let s of S){
  P(M.noce,rb(.071,1.86,.466,.009),s*.667,.93,0)
  P(M.noce,rb(1.433,.072,.49,.012),0,.937+s*.849,0)
  P(M.bronzo,bx(1.39,.009,.016),0,.937+s*.84,.244)
 }
 for(let i=0;i<40;i++){
  let u=i%4,v=Math.floor(i/4),x=(u-1.5)*.312,y=1.66-v*.16
  P(M.noce,bx(.301,.149,.052),x,y,.221)
  P(M.bronzo,bx(.155,.061,.009),x,y+.023,.25)
  let g=pl(.142,.052),a=g.attributes.uv
  for(let j=0;j<a.count;j++)a.setXY(j,(u+a.getX(j))/4,1-(v+1-a.getY(j))/10)
  P(M.erbe,g,x,y+.023,.256)
  P(M.bronzo,cy(.015,.015,.024,12),x,y-.035,.258,0,D)
  P(M.oro,cy(.021,.021,.009,12),x,y-.035,.274,0,D)
 }
}
