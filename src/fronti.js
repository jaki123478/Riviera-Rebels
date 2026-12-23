import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

// Facciate dei negozi: zoccolo, lesene, vetrine profonde con merce, porta, insegna e tenda. Disegnate con ChatGPT (Astra).
const pi=Math.PI,H=pi/2
const cache=new Map()
function unico(k,f){
 if(!cache.has(k))cache.set(k,f())
 return cache.get(k)
}
function superficie(k,w,h,draw,opt={}){
 return unico(k,()=>std(0xffffff,.68,0,{map:tex(w,h,draw),...opt}))
}
function colore(c,r=.42,m=.12){
 return unico('c'+c+':'+r+':'+m,()=>std(c,r,m))
}
function css(c){return '#'+new T.Color(c).getHexString()}
function pietra(base,vena){
 return superficie(base+vena,512,512,c=>{
  c.fillStyle=base;c.fillRect(0,0,512,512)
  let s=153
  const rnd=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<11000;i++){
   c.fillStyle=rnd()>.5?'#ffffff14':'#3926130d'
   c.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*2)
  }
  for(let j=0;j<16;j++){
   c.beginPath();let y=rnd()*620-55
   c.moveTo(0,y)
   for(let x=0;x<=528;x+=12)c.lineTo(x,y+=rnd()*12-5)
   c.strokeStyle=vena;c.lineWidth=.4+rnd()*1.7;c.stroke()
  }
 })
}
function tavola(){
 return superficie('noce',256,512,c=>{
  c.fillStyle='#70432b';c.fillRect(0,0,256,512)
  for(let i=0;i<110;i++){
   let x=i*2.4
   c.strokeStyle=i%3?'#3a180b32':'#edb57335'
   c.lineWidth=.4+i%4*.35;c.beginPath();c.moveTo(x,0)
   c.bezierCurveTo(x+Math.sin(i)*13,165,x-8,312,x,512);c.stroke()
  }
 })
}
export function materiali(){
 return {
  pietra:pietra('#d2c2aa','#80684a30'),
  marmo:pietra('#ece8de','#6769703c'),
  basamento:pietra('#918779','#50483e35'),
  noce:tavola(),rovere:std(0xb68b5c,.55),
  ferro:std(0x202426,.32,.72),nero:std(0x161b1c,.48,.42),
  ottone:std(0xc69b54,.27,.8),cromo:std(0xb6b8b5,.23,.88),
  panna:std(0xf2e5cb,.72),tela:std(0xe9dfca,.9),
  interno:std(0xdac6a5,.78,0,{emissive:0x49321b,emissiveIntensity:.3}),
  ombra:std(0x302a25,.89),terra:std(0x382a20,.98),
  verde:std(0x355d39,.82),foglia:std(0x62844b,.74),
  cotto:std(0xa8593c,.8),rosso:std(0xa63935,.48),
  vetro:std(0xafd4da,.11,.14,{transparent:true,opacity:.155,depthWrite:false,side:T.DoubleSide}),
  luce:std(0xffedc7,.22,.05,{emissive:0xffd69a,emissiveIntensity:2.1}),
  neon:std(0xeaffef,.26,0,{emissive:0xb6ffdb,emissiveIntensity:1.6}),
  orari:superficie('orari',256,320,c=>{
   c.fillStyle='#17322f';c.fillRect(0,0,256,320)
   c.strokeStyle='#d9bb7c';c.lineWidth=4;c.strokeRect(9,9,238,302)
   c.fillStyle='#fff0ce';c.textAlign='center'
   c.font='bold 31px Georgia';c.fillText('ORARIO',128,55)
   c.font='21px Georgia';c.fillText('LUN – SAB',128,108)
   c.font='bold 25px Georgia';c.fillText('9.00 – 13.00',128,151)
   c.fillText('16.00 – 20.00',128,190)
   c.fillStyle='#d9bb7c';c.fillRect(45,218,166,2)
   c.font='italic 19px Georgia';c.fillText('Domenica chiuso',128,265)
  })
 }
}

// Smalto serigrafato, con filetto e caratteri dimensionati sul nome.
function scritta(nome,fondo,stile='classico',rapporto=6){
 const bg=css(fondo),a=Math.max(1,Math.min(14,rapporto))
 return unico('s'+nome+bg+stile+a,()=>{
  const w=1536,h=Math.round(w/a)
  const map=tex(w,h,c=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   const moderno=stile==='moderno'||stile==='acciaio'
   const col=new T.Color(fondo)
   const scuro=col.r*.3+col.g*.6+col.b*.1<.46
   const ink=scuro?(moderno?'#f7f8ec':'#f1d59b'):'#242c2b'
   c.strokeStyle=ink;c.lineWidth=Math.max(2,h*.012)
   if(!moderno){
    c.strokeRect(h*.075,h*.075,w-h*.15,h*.85)
    c.lineWidth=h*.004;c.strokeRect(h*.115,h*.115,w-h*.23,h*.77)
   }
   c.textAlign='center';c.textBaseline='middle'
   const font=moderno?'Arial':'Georgia'
   const t=String(nome).toUpperCase()
   let size=h*.57
   c.font=`bold ${size}px ${font}`
   size*=Math.min(1,(w-h*.5)/Math.max(1,c.measureText(t).width))
   c.font=`bold ${size}px ${font}`
   c.fillStyle='#00000060';c.fillText(t,w/2+2,h*.535+3)
   c.fillStyle=ink;c.fillText(t,w/2,h*.535)
  })
  return std(0xffffff,.29,.12,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.18})
 })
}
export function righe(c,n){
 return superficie('righe'+c+n,1024,128,g=>{
  for(let i=0;i<n;i++){
   const x=i*1024/n,w=1024/n
   g.fillStyle=i%2?'#f0e5cc':css(c);g.fillRect(x,0,w+1,128)
   g.fillStyle='#00000016';g.fillRect(x,0,2,128)
   g.fillStyle='#ffffff25';g.fillRect(x+2,0,2,128)
  }
 },{side:T.DoubleSide})
}
export function mantovana(c,n){
 return superficie('balza'+c+n,1024,128,g=>{
  for(let i=0;i<n;i++){
   const x=i*1024/n,w=1024/n
   g.beginPath();g.moveTo(x,0);g.lineTo(x+w+.5,0)
   g.lineTo(x+w+.5,84);g.quadraticCurveTo(x+w/2,153,x,84)
   g.closePath();g.fillStyle=i%2?'#f0e5cc':css(c);g.fill()
   g.strokeStyle='#e2c89b';g.lineWidth=3;g.stroke()
  }
 },{transparent:true,alphaTest:.45,side:T.DoubleSide})
}
function asta(P,m,x,y,z,X,Y,Z,r=.012,n=8){
 const v=new T.Vector3(X-x,Y-y,Z-z),l=v.length()
 if(l<.0001)return
 const g=cy(r,r,l,n).clone()
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 P(m,g,(x+X)/2,(y+Y)/2,(z+Z)/2)
}
function ovale(P,m,x,y,z,w,h,d,ry=0,rz=0){
 const g=new T.SphereGeometry(1,8,5)
 g.scale(w/2,h/2,d/2)
 P(m,g,x,y,z,ry,0,rz)
}
function alone(){
 return superficie('alone',128,256,c=>{
  const g=c.createRadialGradient(64,95,0,64,95,95)
  g.addColorStop(0,'#ffdf9190');g.addColorStop(1,'#ffd18200')
  c.fillStyle=g;c.fillRect(0,0,128,256)
 },{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}
function fondale(tipo){
 return superficie('fondale'+tipo,512,512,c=>{
  const g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,'#80684f');g.addColorStop(.28,'#e1c49a')
  g.addColorStop(1,'#ae9273');c.fillStyle=g;c.fillRect(0,0,512,512)
  for(let x=0;x<512;x+=64){
   c.fillStyle='#3d260f28';c.fillRect(x,0,2,512)
   c.fillStyle='#fff3d425';c.fillRect(x+2,0,2,512)
  }
  for(const x of [126,386]){
   const l=c.createRadialGradient(x,135,0,x,135,183)
   l.addColorStop(0,'#fff3c9b0');l.addColorStop(1,'#ffecbd00')
   c.fillStyle=l;c.fillRect(0,0,512,512)
  }
 })
}

// Sagome dettagliate su cartoncino, abbinate a supporti tridimensionali.
function articolo(tipo,i){
 return superficie('art'+tipo+i,256,320,c=>{
  const tinta=['#9c433c','#264b5b','#d3a05d','#52705c','#685270'][i%5]
  function linea(col,w,...p){
   c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round'
   c.beginPath();c.moveTo(p[0],p[1])
   for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1])
   c.stroke()
  }
  function ell(x,y,a,b,col){
   c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,2*pi);c.fill()
  }
  if(tipo==='abiti'){
   ell(128,36,23,29,'#c7ab88')
   c.fillStyle='#bc9975';c.fillRect(115,50,26,34)
   c.fillStyle=tinta;c.beginPath()
   for(const [x,y] of [[104,68],[62,84],[31,171],[53,180],[83,122],[91,179],[60,285],[196,285],[165,179],[173,122],[203,180],[225,171],[194,84],[152,68],[128,105]])c.lineTo(x,y)
   c.closePath();c.fill()
   linea('#f1d9ab',4,104,68,128,105,152,68)
   linea('#dfbb7a',7,91,177,165,177)
   for(let j=0;j<4;j++)ell(128,115+j*15,2.7,2.7,'#f8e3b2')
   for(let j=0;j<5;j++)linea('#00000025',3,100+j*14,183,80+j*24,277)
   linea('#ffffff65',3,67,276,188,276)
  }else if(tipo==='scarpe'){
   c.fillStyle=tinta;c.beginPath();c.moveTo(23,180)
   c.lineTo(32,95);c.quadraticCurveTo(70,135,101,88)
   c.bezierCurveTo(138,138,164,151,216,157)
   c.quadraticCurveTo(248,168,230,190);c.lineTo(25,190);c.fill()
   linea('#f2e3cb',14,25,192,201,192,230,186)
   for(let j=0;j<4;j++)linea('#eedeca',5,96+j*13,113+j*9,82+j*13,130+j*9)
   linea('#ffffff70',3,36,161,82,161,135,174,207,174)
  }else if(tipo==='ottica'){
   for(const x of [69,187]){
    ell(x,153,51,43,'#28221d');ell(x,153,44,36,i%2?'#49616b':'#c8d8d6')
    linea('#ffffff99',6,x-27,155,x-7,132)
   }
   linea('#352c23',9,116,146,128,141,140,146)
   linea('#352c23',7,9,132,22,134);linea('#352c23',7,234,134,247,132)
  }else if(tipo==='fiori'){
   for(let j=0;j<12;j++){
    const x=35+(j*73)%187,y=40+(j*47)%155
    linea('#38633b',5,128,300,x,y)
    ell((128+x)/2+12,(300+y)/2,19,8,'#558244')
    for(let k=0;k<6;k++)ell(x+13*Math.cos(k*pi/3),y+13*Math.sin(k*pi/3),11,11,['#d45853','#fff1ce','#df9c38','#bd6e99'][(i+j)%4])
    ell(x,y,7,7,'#85552c')
   }
  }else if(tipo==='gelato'){
   c.fillStyle='#cc9550';c.beginPath();c.moveTo(61,131)
   c.lineTo(128,304);c.lineTo(195,131);c.fill()
   for(let j=0;j<5;j++)linea('#8b582c',3,78+j*18,148,128+j*7,242)
   ell(95,124,44,43,'#eab3b0');ell(159,122,46,46,'#8e5c40')
   ell(128,65,48,48,'#ecdfac');ell(143,25,12,12,'#ba3435')
  }
 },{transparent:true,alphaTest:.48,side:T.DoubleSide})
}
function etichetta(tipo,i){
 return superficie('et'+tipo+i,128,192,c=>{
  c.fillStyle=['#ede1bf','#f6f0df','#dfe7d2'][i%3];c.fillRect(0,0,128,192)
  c.fillStyle=tipo==='farmacia'?'#278462':'#7e3531'
  if(tipo==='farmacia'){c.fillRect(48,20,32,80);c.fillRect(24,44,80,32)}
  c.textAlign='center';c.font='bold 20px Georgia'
  c.fillText(tipo==='vino'?'RISERVA':tipo==='farmacia'?'VITA':'RIVIERA',64,124)
  c.font='15px Georgia';c.fillText(tipo==='vino'?'DOC':'ITALIA',64,153)
  c.fillRect(15,171,98,3)
 })
}
// manichino vero: corpo tornito, abito o giacca e pantaloni
function manichino(P,M,x,y,z,ry,i){
 const tinte=[0x9c433c,0x264b5b,0xc99a55,0x52705c,0x4c3d5a,0xe4dccb,0x2a2c33],t=colore(tinte[i%7],.82,0),t2=colore(tinte[(i*3+2)%7],.85,0),pelle=colore(0xe9e2d6,.42,.02),c=Math.cos(ry),s=Math.sin(ry)
 const L=(pts,kz,n=14)=>{const g=new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),n);g.scale(1,1,kz);g.computeVertexNormals();return g},D=(m,g,X,Y,Z,rz=0,rx=0)=>P(m,g,x+X*c+Z*s,y+Y,z-X*s+Z*c,ry,rx,rz)
 P(M.cromo,cy(.17,.18,.025,14),x,y+.012,z);P(M.cromo,cy(.012,.012,.5,8),x,y+.25,z)
 if(i%2){ // giacca e pantaloni
  for(const q of [-1,1]){D(t2,L([[.06,.1],[.072,.45],[.078,.8]],1,8),q*.085,0,0);D(M.nero,bx(.085,.055,.23),q*.085,.07,.04)}
  D(t,L([[.0,.79],[.19,.79],[.175,.95],[.158,1.08],[.182,1.26],[.205,1.38],[.17,1.45],[.06,1.5],[.05,1.5]],.62),0,0,0)
  D(M.panna,bx(.09,.26,.02),0,1.34,.118,0,-.12);D(colore(tinte[(i+3)%7],.6,0),bx(.03,.24,.01),0,1.33,.134,0,-.12)
  for(const q of [-1,1])D(t,bx(.045,.3,.012),q*.05,1.32,.127,q*.2,-.1)
 }else{ // abito
  D(t,L([[.0,.42],[.262,.42],[.232,.62],[.195,.85],[.168,.98],[.122,1.09],[.128,1.14],[.158,1.27],[.15,1.37],[.1,1.44],[.0,1.45]],.7,18),0,0,0)
  D(t2,L([[.128,1.07],[.132,1.09],[.132,1.12],[.128,1.14]],.72,16),0,0,0)
  for(const q of [-1,1])D(pelle,L([[.03,.06],[.042,.3],[.052,.5]],1,8),q*.07,0,0)
 }
 for(const q of [-1,1]){D(i%2?t:pelle,cy(i%2?.047:.036,i%2?.037:.028,.31,7),q*.215,1.25,.0,q*.17);D(i%2?t:pelle,cy(i%2?.037:.028,.024,.27,7),q*.25,.98,.045,q*.05,-.32);D(pelle,bx(.03,.085,.045),q*.257,.83,.088)}
 D(pelle,cy(.043,.052,.12,10),0,1.5,0);const testa=new T.SphereGeometry(1,10,7);testa.scale(.078,.112,.094);D(pelle,testa,0,1.65,.008)
}
/** scarpa: sagoma estrusa con suola, due modelli */
const sagome={}
function scarpa(P,m,suola,x,y,z,ry,k,tacco){
 const g=sagome[tacco]??=(()=>{const q=new T.Shape();if(tacco){q.moveTo(-.13,.075);q.quadraticCurveTo(-.14,.14,-.115,.14);q.quadraticCurveTo(-.05,.085,.03,.052);q.quadraticCurveTo(.09,.05,.145,.012);q.lineTo(.05,.008);q.quadraticCurveTo(-.03,.02,-.07,.06);q.lineTo(-.108,.07);q.lineTo(-.114,0);q.lineTo(-.124,0);q.closePath()}
  else{q.moveTo(-.14,.02);q.quadraticCurveTo(-.155,.08,-.135,.125);q.lineTo(-.055,.13);q.quadraticCurveTo(-.03,.085,.03,.07);q.quadraticCurveTo(.13,.06,.148,.02);q.closePath()}
  const e=new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:true,bevelThickness:.018,bevelSize:.012,bevelSegments:1,curveSegments:3});e.translate(0,0,-.025);return e})()
 const a=g.clone().scale(k,k,k);P(m,a,x,y,z,ry);if(!tacco)P(suola,bx(.31*k,.028*k,.1*k),x,y+.012*k,z,ry)
}
function occhiali(P,m,lente,x,y,z){
 for(const q of [-1,1]){const g=new T.TorusGeometry(.033,.0045,3,10);g.scale(1.15,1,1);P(m,g,x+q*.043,y,z);P(lente,cy(.031,.031,.003,8).scale(1.15,1,1),x+q*.043,y,z,0,H);P(m,bx(.004,.006,.12),x+q*.081,y+.012,z-.062)}
 P(m,bx(.018,.005,.005),x,y+.008,z+.002)
}
function merce(P,M,t,x,w,lato){
 const B=(m,a,b,d,u,y,z,ry=0)=>P(m,bx(a,b,d),x+u,y,z,ry)
 const F=(m,a,b,u,y,z,ry=0)=>P(m,pl(a,b),x+u,y,z,ry)
 const n=w>1.55?3:2,passo=w/n
 const palette=[0x963c38,0x405e60,0xc59b53,0x46516b,0x7d654e]
 const ripiano=y=>{
  B(M.rovere,w*.94,.045,.51,0,y,-.395)
  B(M.ottone,w*.94,.018,.018,0,y+.004,-.13)
 }
 if(t==='abiti'){
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*passo,y=.505+(i%2)*.1
   if(i%2)B(M.panna,.52,.1,.46,u,.555,-.42)
   manichino(P,M,x+u,y,-.42,(i-1)*.32+(lato?-.14:.14),i+lato*3+Math.round(w*10)%5)
  }
  return
 }
 if(t==='fiori'){
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*passo,y=.53+(i%2)*.3
   B(M.noce,passo*.75,y-.42,.43,u,(y+.42)/2,-.4)
   P(M.cotto,cy(.16,.105,.32,12),x+u,y+.16,-.37)
   P(M.cotto,cy(.176,.176,.045,12),x+u,y+.3,-.37)
   for(const a of [.35,1.9])F(articolo(t,i+lato),Math.min(.72,passo*1.05),.85,u,y+.62,-.37,a)
  }
  return
 }
 if(t==='gelato'){
  B(M.panna,w*.93,.53,.58,0,.715,-.4)
  B(M.cromo,w*.96,.06,.61,0,1,-.4)
  for(let i=0;i<5;i++){
   const u=(i-2)*w*.17
   B(M.cromo,w*.155,.09,.38,u,1.07,-.38)
   ovale(P,colore([0xf2deb3,0x87523b,0xe29d9e,0xa9be7f,0xe8c05b][i]),x+u,1.13,-.38,w*.145,.12,.32)
  }
  B(M.vetro,w*.95,.35,.018,0,1.23,-.09)
  for(const q of [-1,0,1]){const u=q*w*.29,cono=cy(.115,.012,.42,14);P(colore(0xcc9550,.75),cono,x+u,1.78,-.66);for(let k=0;k<3;k++)ovale(P,colore([0xeab3b0,0x8e5c40,0xecdfac,0xa9be7f][(k+q+3)%4],.6),x+u+[-.055,.055,0][k],2.03+(k===2?.11:0),-.65,.17,.16,.17)}
  return
 }
 const livelli=t==='libri'||t==='vino'||t==='farmacia'?3:2
 for(let j=0;j<livelli;j++){
  const y=.61+j*(livelli===3?.52:.75)
  ripiano(y)
  if(t==='libri'){
   const k=Math.min(26,Math.floor(w/.1))
   for(let i=0;i<k;i++){
    const a=w*.87/k,u=(i-(k-1)/2)*a,v=(i*7+j*3+lato*5)%11,h=.2+v*.0125,l=v%5===0?.17:.21
    if(v===7){B(colore(palette[(i+j)%5]),a*.3,.29,.2,u,y+.17,-.36,.35);continue}
    B(colore(palette[(i*3+j+lato+v)%5]),a*(.62+v%4*.1),h,l,u,y+.025+h/2,-.34);if(v%2)B(M.ottone,a*.5,.01,.004,u,y+h*.78,-.34+l/2+.001)
   }
   continue
  }
  const k=t==='vino'||t==='farmacia'?Math.max(2,Math.min(5,Math.floor(w/.24))):n
  for(let i=0;i<k;i++){
   const u=(i-(k-1)/2)*w*.88/k,q=i+j+lato,a=w*.84/k
   if(t==='vino'){
    const m=colore(q%2?0x293d27:0x442d26,.22,.17)
    P(m,cy(.054,.058,.245,10),x+u,y+.15,-.32)
    P(m,cy(.023,.054,.06,10),x+u,y+.302,-.32)
    P(m,cy(.022,.022,.087,8),x+u,y+.375,-.32)
    P(M.rosso,cy(.024,.024,.044,8),x+u,y+.407,-.32)
    F(etichetta(t,q%3),.084,.119,u,y+.15,-.261)
   }else if(t==='farmacia'){
    const b=Math.min(.17,a*.8),h=.23+.055*(q%3)
    B(M.panna,b,h,.13,u,y+.025+h/2,-.32)
    F(etichetta(t,q%3),b*.98,h*.98,u,y+.025+h/2,-.253)
   }else if(t==='pane'){
    B(M.rovere,a*.94,.095,.35,u,y+.075,-.33)
    for(let b=0;b<2;b++){
     const xx=x+u+(b-.5)*a*.36
     ovale(P,colore(b?0xc88537:0xe4b166,.79),xx,y+.2,-.33,a*.39,.18,.32,.16)
     for(let v=-1;v<=1;v++)P(M.panna,bx(a*.18,.009,.025),xx,y+.288,-.33+v*.056,.28)
    }
   }else if(t==='elettronica'){
    const b=Math.min(a*.76,.37),h=j?.34:.27
    B(M.ferro,b,h,.035,u,y+.08+h/2,-.33)
    B(colore(q%2?0x41879f:0x695a8b,.18,.18),b*.91,h*.88,.007,u,y+.08+h/2,-.308)
    B(M.cromo,.035,.08,.04,u,y+.06,-.34)
    B(M.cromo,b*.7,.018,.16,u,y+.035,-.32)
   }else{
    const b=Math.min(.48,a*.98)
    B(M.panna,b*.88,.08,.23,u,y+.065,-.34)
     if(t==='scarpe'){const m=colore(palette[q%5],.5,.02),k=1.05;for(const e of [0,1])scarpa(P,m,M.panna,x+u-.03+e*.07,y+.108,-.38+e*.15,.38,k,q%3===2?1:0)}
    else for(const e of [-1,0,1])if(b>.4||e)occhiali(P,q%2?M.nero:M.ottone,q%3?M.ombra:M.cromo,x+u+e*b*(b>.4?.34:.24),y+.16+(e?0:.05),-.29)
   }
  }
 }
}

// Facciata centrata sull'origine, filo esterno a z=0.
export function fronte(P,M,{larghezza=5.6,stile='classico',nome='Riviera',colore:col=0x203f39,vetrina='abiti',tenda=true}={}){
 const w=larghezza,s=w/2,mod=stile==='moderno',acciaio=stile==='acciaio'
 const classico=stile==='classico',legno=stile==='legno',marmo=stile==='marmo'
 const vernice=colore(col,.38,.18)
 const telaio=acciaio||mod?M.ferro:legno?M.noce:marmo?M.ottone:vernice
 const muro=marmo||mod?M.marmo:M.pietra
 const bordo=acciaio||mod?M.cromo:M.ottone
 const pil=Math.min(.39,w*.09),porta=Math.min(1.13,w*.25)
 const vano=(w-2*pil-porta)/2,centro=(porta+vano)/2
 const B=(m,a,b,d,x,y,z)=>P(m,bx(a,b,d),x,y,z)
 const F=(m,a,b,x,y,z)=>P(m,pl(a,b),x,y,z)
 // Zoccolo, soglia e architrave
 B(M.basamento,w,.105,1.08,0,.0525,-.35)
 B(muro,w,1.19,.42,0,3.605,-.19)
 B(M.ombra,w-.1,2.91,.045,0,1.56,-.96)
 B(M.interno,w-.12,.06,.95,0,2.99,-.48)
 for(const q of [-1,1]){
  const x=q*(s-pil/2)
  B(muro,pil,3.77,.49,x,1.985,-.16)
  B(M.basamento,pil+.025,.35,.57,x,.28,-.12)
  B(muro,pil+.035,.075,.59,x,.49,-.115)
  B(muro,pil+.045,.115,.56,x,2.947,-.104)
  if(classico||legno){
   B(telaio,pil*.78,2.32,.08,x,1.7,.105)
   B(telaio,pil*.61,2.12,.025,x,1.7,.155)
   for(const a of [-1,1])B(bordo,.012,2.13,.018,x+a*pil*.305,1.7,.173)
   for(const y of [.64,2.76])B(bordo,pil*.64,.013,.018,x,y,.173)
  }else{
   for(let j=0;j<5;j++)B(M.basamento,pil,.009,.012,x,.75+j*.47,.091)
  }
  // Applique a doppia emissione
  B(M.ferro,.135,.275,.055,x,2.24,.185)
  B(M.ferro,.115,.227,.135,x,2.24,.257)
  for(const a of [-1,1])B(M.luce,.105,.015,.12,x,2.24+a*.116,.257)
  F(alone(),pil*.96,.69,x,2.18,.181)
  for(const a of [-1,1])P(bordo,cy(.009,.009,.01,8),x+a*.047,2.24,.329,0,H)
 }
 for(const q of [-1,1]){
  const x=q*centro
  B(M.basamento,vano,.32,.81,x,.26,-.32)
  B(muro,vano,.065,.91,x,.45,-.33)
  B(M.rovere,vano-.05,.035,.78,x,.49,-.46)
  B(M.interno,vano-.03,2.44,.05,x,1.72,-.885)
  F(fondale(vetrina),vano-.07,2.37,x,1.71,-.857)
  for(const a of [-1,1]){
   const u=x+a*(vano/2-.035)
   B(M.interno,.045,2.53,.81,u,1.72,-.45)
   B(telaio,.075,2.89,.145,u,1.555,.003)
   B(bordo,.013,2.42,.02,u-a*.026,1.71,.085)
  }
  for(const y of [.51,2.65,2.951])B(telaio,vano,.077,.14,x,y,.005)
  if(classico||legno){
   B(telaio,vano-.05,.285,.085,x,.277,.057)
   B(bordo,vano-.16,.015,.018,x,.381,.109)
   B(bordo,vano-.16,.015,.018,x,.172,.109)
  }
  F(M.vetro,vano-.085,2.403,x,1.73,.038)
  if(vano>2.05)B(telaio,.04,2.43,.07,x,1.73,.047)
  for(const a of [-1,1]){
   const u=x+a*vano*.235
   P(M.nero,cy(.067,.07,.095,12),u,2.852,-.42)
   P(M.luce,cy(.057,.057,.015,12),u,2.799,-.42)
  }
  merce((...a)=>{P(...a);P.merce?.()},M,vetrina,x,vano-.12,q===1?1:0)
 }
 // Ingresso arretrato, sopraluce e stipiti
 B(M.marmo,porta,.045,.93,0,.126,-.32)
 B(M.noce,porta-.07,2.78,.045,0,1.53,-.89)
 B(colore(0x6d5238,.7,0),porta-.2,2.25,.04,0,1.36,-.853);F(fondale(vetrina),porta-.42,1.75,0,1.45,-.83)
 for(const q of [-1,1]){
  B(telaio,.085,2.85,.29,q*(porta/2-.043),1.575,-.07)
  B(bordo,.016,2.76,.018,q*(porta/2-.068),1.56,.084)
 }
 B(telaio,porta,.09,.245,0,2.63,-.058)
 B(telaio,porta,.08,.225,0,2.955,-.058)
 F(M.vetro,porta-.15,.245,0,2.79,-.025)
 const dw=porta-.18,px=-dw/2,pz=-.084,pezzi=[]
 const D=(m,g,x,y,z,ry=0,rx=0,rz=0)=>pezzi.push([m,g,x-px,y,z-pz,ry,rx,rz])
 for(const q of [-1,1])D(telaio,bx(.063,2.425,.079),q*(dw/2-.032),1.37,pz)
 for(const y of [.205,2.544])D(telaio,bx(dw,.092,.079),0,y,pz)
 D(telaio,bx(dw-.08,.215,.062),0,.344,pz)
 D(bordo,bx(dw-.1,.042,.013),0,.24,pz+.045)
 D(M.vetro,pl(dw-.115,2.06),0,1.475,pz)
 const hx=dw/2-.115
 for(const y of [.92,1.33])D(M.ottone,cy(.022,.022,.108,10),hx,y,pz+.067,0,H)
 D(M.ottone,cy(.019,.019,.46,12),hx,1.125,pz+.119)
 D(M.orari,pl(.223,.279),-.045,1.62,pz+.012)
 for(const q of [-1,1])D(M.ottone,bx(.005,.152,.005),-.045+q*.054,1.818,pz+.014,0,0,q*.75)
 for(const y of [.42,1.39,2.35])P(bordo,cy(.019,.019,.105,10),px,y,pz+.045)
 // Cornicione e insegna smaltata
 B(telaio,w-.06,.105,.32,0,3.075,.045)
 B(bordo,w-.12,.023,.34,0,3.137,.045)
 const sw=w-2*pil+.06,sh=.685
 B(telaio,sw+.075,sh+.075,.16,0,3.584,.105)
 F(scritta(nome,col,stile,sw/sh),sw,sh,0,3.584,.188)
 for(const q of [-1,1]){
  B(bordo,sw+.04,.02,.025,0,3.584+q*(sh/2+.009),.187)
  B(bordo,.019,sh+.04,.025,q*(sw/2+.01),3.584,.187)
 }
 B(muro,w,.125,.51,0,4.1375,.005)
 B(telaio,w-.035,.095,.42,0,4.029,.025)
 B(bordo,w-.05,.018,.4,0,3.976,.037)
 // Tenda inclinata con bracci articolati e balza smerlata
 if(!tenda)return {porta:{pivot:[px,0,pz],pieces:pezzi}}
 const aw=w-2*pil+.1,n=Math.max(7,2*Math.floor(aw/.48)+1)
 const dz=.84,dy=.34,lung=Math.hypot(dz,dy)
 P(righe(col,n),pl(aw,lung),0,2.972,.655,0,-Math.atan2(dz,dy))
 P(mantovana(col,n),pl(aw,.175),0,2.717,1.078)
 P(telaio,cy(.027,.027,aw,12),0,2.802,1.069,0,0,H)
 B(telaio,aw+.055,.087,.135,0,3.152,.218)
 for(const q of [-1,1]){
  const x=q*(aw/2-.075)
  asta(P,M.ferro,x,2.47,.113,x,2.65,.602,.015)
  asta(P,M.ferro,x,2.65,.602,x,2.79,1.058,.015)
  P(bordo,cy(.032,.032,.04,10),x,2.65,.602,0,0,H)
 }
 return {porta:{pivot:[px,0,pz],pieces:pezzi}}
}

