import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const pi=Math.PI,H=pi/2,S=[-1,1],V=(x,y,z)=>new T.Vector3(x,y,z)
const nomi=['FOX & FIR','OLD ANVIL','GOLDEN FINCH','NORTH PIER']
const tinte=['#a43e25','#315249','#c88932','#354759']
const birre=['IPA','STOUT','PALE ALE','AMBER','PILSNER','SEASONAL']
const cibi=['BURGER','FISH & CHIPS','RIBS','NACHOS','CHEESECAKE']
const prezzi=[[6,7,5.5,6,5,7.5],[14,16,19,9,7]]
export const LUCI=['luceAmbra','luceLatte','luceVerde','luceFuoco','luceMenu',...Array.from({length:8},(_,i)=>'luceSpina'+i)]

// Profili di tornitura e tubazioni
function torn(P,m,x,y,z,a,n=24){
 P(m,new T.LatheGeometry(a.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
}
function tubo(P,m,r,a,n=12,k=8){
 const p=a.map(v=>V(...v))
 P(m,new T.TubeGeometry(new T.CatmullRomCurve3(p),n,r,k,false),0,0,0)
}
function asta(P,m,r,a,b,n=10){
 const u=V(...a),v=V(...b),d=v.clone().sub(u),c=u.add(v).multiplyScalar(.5)
 const g=cy(r,r,d.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()))
 P(m,g,c.x,c.y,c.z)
}
function anello(P,m,r,t,x,y,z,rx=H,ry=0,n=32){
 P(m,new T.TorusGeometry(r,t,6,n),x,y,z,ry,rx)
}
function disco(P,m,r,h,x,y,z,n=24){
 P(m,cy(r,r,h,n),x,y,z,0,H)
}
function sfera(P,m,x,y,z,w,h,d,n=12){
 P(m,new T.SphereGeometry(1,n,8).scale(w,h,d),x,y,z)
}
function scr(c,t,x,y,s,col,font='Georgia',max=900){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font=`bold ${s}px ${font}`;c.fillText(t,x,y,max)
}
function linea(c,x,y,u,v,col,w=3){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function cerchio(c,x,y,r,col,w=0){
 c.beginPath();c.arc(x,y,r,0,2*pi)
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 else{c.fillStyle=col;c.fill()}
}
function luppolo(c,x,y,s,col,fondo){
 c.save();c.translate(x,y);c.scale(s,s)
 c.lineJoin='round';c.lineCap='round'
 linea(c,0,-103,0,-68,col,8)
 for(let j=3;j>=0;j--){
  let n=[1,3,2,1][j]
  for(let i=0;i<n;i++){
   let a=(i-(n-1)/2)*41,b=-65+j*34
   c.save();c.translate(a,b);c.rotate(-a*.009)
   c.beginPath();c.moveTo(0,-14);c.bezierCurveTo(-31,-3,-30,25,0,55)
   c.bezierCurveTo(30,25,31,-3,0,-14);c.closePath()
   c.fillStyle=fondo;c.fill();c.strokeStyle=col;c.lineWidth=5;c.stroke()
   linea(c,0,6,0,37,col,3);c.restore()
  }
 }
 c.restore()
}
function grana(c,w,h,n=8000){
 let seed=513
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<n;i++){
  c.fillStyle=rnd()>.5?'rgba(255,230,177,.07)':'rgba(20,8,2,.09)'
  c.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2)
 }
}
function carta(w,h,draw,lum=0){
 const map=tex(w,h,draw)
 return std(0xffffff,.72,0,lum?{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:lum}:{map})
}
function menu(i,chiaro=false){
 return carta(768,1024,c=>{
  const bg=chiaro?'#f5dfb2':'#202523',fg=chiaro?'#35261d':'#f3e8cd',oro=chiaro?'#874929':'#dec08a'
  c.fillStyle=bg;c.fillRect(0,0,768,1024)
  c.strokeStyle=oro;c.lineWidth=3;c.strokeRect(23,23,722,978)
  scr(c,'HOP & GRAIN',384,103,84,fg,'Georgia',662)
  scr(c,'CRAFT ON TAP',384,183,43,oro,'Arial',580)
  linea(c,76,237,692,237,oro)
  scr(c,i?'KITCHEN':'DRAUGHT',384,290,35,oro,'Georgia')
  ;(i?cibi:birre).forEach((t,j)=>{
   const y=375+j*(i?105:88)
   c.save();c.translate(65,y);c.rotate(.008*Math.sin(j*4))
   c.font='bold 43px Trebuchet MS, sans-serif';c.fillStyle=fg
   c.textAlign='left';c.fillText(t,0,0,423)
   c.textAlign='right';c.fillText(prezzi[i][j].toFixed(2)+' CR',638,0,193)
   c.restore()
   for(let x=69;x<700;x+=13)linea(c,x,y+34,x+3,y+34,oro,1)
  })
  scr(c,'•   SMALL BATCH   •   FRESH DAILY   •',384,956,25,oro,'Georgia',641)
  grana(c,768,1024,18000)
 },chiaro?.65:0)
}
export function materiali(){
 const M={}
 const met=(c,r=.32,m=.73)=>std(c,r,m)
 M.ferro=met(0x282624,.39);M.nero=met(0x151719,.44)
 M.rame=met(0xc67648,.27,.8);M.ottone=met(0xc69652,.3,.76)
 M.acciaio=met(0xa6abad,.3,.8);M.zinco=met(0x625e54,.45)
 M.gomma=std(0x181919,.84,0);M.crema=std(0xffedc4,.85,0)
 M.cuoio=std(0x713b25,.46,.03);M.bordo=std(0x432217,.52,0)
 M.filo=std(0xb17a4f,.64,0)
 M.rovere=carta(1024,512,c=>{
  c.fillStyle='#95623c';c.fillRect(0,0,1024,512)
  for(let i=0;i<470;i++){
   c.beginPath()
   for(let x=0;x<=1024;x+=8){
    let y=i*1.1+3*Math.sin(x*.019+i*.044)+1.4*Math.sin(x*.049+i*.08)
    y+=12*Math.sin(i*.065)*Math.exp(-((x-346)**2)/11000)
    c.lineTo(x,y)
   }
   c.strokeStyle=i%3?'rgba(48,21,6,.16)':'rgba(255,210,141,.22)'
   c.lineWidth=.5+(i%7)*.18;c.stroke()
  }
  grana(c,1024,512)
 })
 M.rovere.roughness=.54
 M.noce=M.rovere.clone();M.noce.color.set(0x885735)
 M.vetro=std(0xe4f6ed,.12,.08,{transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})
 M.schiuma=std(0xffefd2,.83,0)
 M.ale=[0xd58a19,0x391b10,0xa94a12].map(c=>std(c,.21,.05))
 M.bottiglie=[0x304329,0x552c17,0x242c20,0x7d4920,0x283b36].map(c=>std(c,.2,.13))
 M.etichette=tinte.map((t,i)=>carta(256,256,c=>{
  c.fillStyle='#e7d09e';c.fillRect(0,0,256,256)
  c.fillStyle=t;c.fillRect(8,10,240,236)
  luppolo(c,128,95,.65,'#efdaa3',t)
  scr(c,nomi[i],128,198,29,'#ffe9bd','Georgia',222)
 }))
 M.lavagne=[menu(0),menu(1)];M.luceMenu=menu(1,true)
 M.poster=tinte.map((t,i)=>carta(512,768,c=>{
  const f='#ebd4a0'
  c.fillStyle=f;c.fillRect(0,0,512,768)
  c.fillStyle=t;c.fillRect(22,22,468,724)
  c.strokeStyle=f;c.lineWidth=3;c.strokeRect(32,32,448,704)
  scr(c,'EST.  19'+(24+i*11),256,74,24,f)
  scr(c,nomi[i],256,142,58,f,'Georgia',405)
  c.save();c.beginPath();c.arc(256,365,182,0,2*pi);c.clip()
  for(let k=0;k<32;k++){
   c.beginPath();c.moveTo(256,365)
   c.arc(256,365,190,k*pi/16,(k+.48)*pi/16);c.closePath()
   c.fillStyle=f;c.fill()
  }
  c.restore();cerchio(c,256,365,133,t);cerchio(c,256,365,128,f,4)
  luppolo(c,256,359,1.15,f,t)
  scr(c,['RED ALE','PORTER','SUMMER IPA','SEA LAGER'][i],256,602,56,f,'Georgia',397)
  scr(c,'INDEPENDENT BREWERY',256,678,25,f,'Arial',397)
  grana(c,512,768,24000)
 }))
 for(const [k,c,e] of [['Ambra',0xffad43,2.1],['Latte',0xffe6ae,2.3],['Verde',0x8cfc62,1.8],['Fuoco',0xff5820,1.5]])
  M['luce'+k]=std(c,.28,.1,{emissive:c,emissiveIntensity:e})
 for(let i=0;i<8;i++)M['luceSpina'+i]=carta(256,256,c=>{
  const f='#ffdfa1',t=tinte[i%4]
  c.fillStyle=f;c.fillRect(0,0,256,256);cerchio(c,128,128,115,t,8)
  luppolo(c,128,103,.73,t,f);scr(c,birre[i%6],128,194,27,t,'Arial',162)
 },.75)
 M.insegna=carta(512,512,c=>{
  c.fillStyle='#191a19';c.fillRect(0,0,512,512)
  cerchio(c,256,256,241,'#e5af53',7);cerchio(c,256,256,222,'#e5af53',2)
  luppolo(c,256,229,1.6,'#ffd77c','#191a19')
  scr(c,'HOP & GRAIN',256,408,37,'#ffd77c','Georgia',300)
 },.45)
 LUCI.forEach(k=>M[k].name=k)
 return M
}

// Banco di mescita, origine sul piano
export function spina(P,M){
 const {rame:r,ottone:o,acciaio:a}=M
 P(r,cy(.084,.084,2.04,24),0,.57,0,0,0,H)
 for(const s of S){
  const x=s*1.19
  P(r,cy(.084,.084,.4,24),x,.2,0)
  P(r,new T.TorusGeometry(.17,.084,16,10,H),s*1.02,.4,0,s<0?pi:0)
  for(const [y,R,h] of [[.016,.11,.032],[.052,.094,.035],[.39,.093,.038]])
   P(o,cy(R,R,h,24),x,y,0)
  P(o,cy(.093,.093,.04,24),s*1.012,.57,0,0,0,H)
 }
 P(a,bx(2.12,.025,.31),0,.013,.235)
 P(M.nero,bx(2.08,.007,.27),0,.028,.235)
 for(let i=0;i<43;i++)P(a,bx(.017,.009,.265),(i-21)*.048,.033,.235)
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.255
  disco(P,o,.047,.12,x,.57,.113,12)
  disco(P,a,.032,.105,x,.57,.203,12)
  P(a,cy(.024,.017,.089,10),x,.529,.24)
  P(M.nero,cy(.013,.013,.005,10),x,.483,.24)
  P(o,cy(.012,.012,.075,10),x,.627,.216)
  P(M.noce,cy(.024,.017,.115,12),x,.708,.216)
  P(o,cy(.024,.024,.009,12),x,.77,.216)
  P(o,cy(.011,.011,.11,8),x,.692,0)
  disco(P,o,.098,.049,x,.81,0,20)
  P(M['luceSpina'+i],new T.CircleGeometry(.087,24),x,.81,.025)
 }
}
function capitonne(P,M,w,h,x,y,z,n=3,k=2){
 P(M.cuoio,rb(w,h,.115,.041),x,y,z)
 for(let j=0;j<k;j++)for(let i=0;i<n;i++){
  let X=x+w*((i+.5)/n-.5),Y=y+h*((j+.5)/k-.5)
  disco(P,M.bordo,.014,.009,X,Y,z+.059,10)
  disco(P,M.ottone,.006,.009,X,Y,z+.064,8)
  for(const s of S)P(M.bordo,bx(.003,h/k*.77,.002),X,Y,z+.058,0,0,s*.65)
 }
}
export function sgabello(P,M){
 for(const i of S)for(const j of S){
  asta(P,M.ferro,.015,[i*.185,.018,j*.185],[i*.119,.69,j*.119])
  P(M.gomma,cy(.019,.02,.025,10),i*.185,.013,j*.185)
 }
 anello(P,M.ferro,.226,.014,0,.273,0)
 P(M.ferro,cy(.181,.166,.043,28),0,.674,0)
 torn(P,M.cuoio,0,0,0,[[0,.691],[.18,.691],[.2,.706],[.203,.741],[.189,.756],[0,.76]],32)
 anello(P,M.bordo,.201,.003,0,.718,0)
 for(const s of S)tubo(P,M.ferro,.012,[[s*.122,.661,-.09],[s*.14,.69,-.21],[s*.14,.89,-.235],[s*.14,1.04,-.24]])
 capitonne(P,M,.39,.244,0,1.005,-.196,3,2)
}
export function tolix(P,M){
 const m=M.zinco
 for(const s of S)for(const t of S){
  const g=bx(.045,.425,.033)
  P(m,g,s*.19,.22,t*.19,0,-t*.12,s*.12)
  P(M.gomma,bx(.048,.016,.036),s*.215,.009,t*.215)
  P(M.acciaio,cy(.007,.007,.006,8),s*.163,.455,t*.163)
 }
 P(m,rb(.445,.043,.436,.017),0,.43,0)
 P(M.ferro,rb(.109,.004,.023,.002),0,.453,0)
 tubo(P,m,.016,[[-.204,.406,-.145],[-.206,.646,-.222],[-.172,.811,-.241],[0,.833,-.254],[.172,.811,-.241],[.206,.646,-.222],[.204,.406,-.145]],30,10)
 P(m,rb(.147,.334,.019,.009),0,.63,-.212,0,-.17)
 for(const s of S){
  P(M.ferro,bx(.012,.024,.47),0,.384,0,s*.785)
  disco(P,M.acciaio,.007,.009,s*.043,.774,-.223,10)
 }
}
export function tavolo(P,M,w=1.35,d=.78){
 const n=Math.max(3,Math.round(d/.18))
 for(let i=0;i<n;i++)P(M.rovere,rb(w,.068,d/n-.002,.006),0,.721,(i-(n-1)/2)*d/n)
 for(const s of S){
  let x=s*w*.353
  P(M.ferro,bx(.105,.022,d*.84),x,.013,0)
  P(M.ferro,bx(.085,.65,.085),x,.35,0)
  P(M.ferro,bx(.15,.024,d*.8),x,.675,0)
  for(const t of S)P(M.acciaio,cy(.012,.012,.008,6),x,.028,t*d*.31)
 }
 P(M.ferro,bx(w*.71,.047,.043),0,.205,0)
}
export function divanetto(P,M,L=1.8){
 P(M.noce,bx(L-.08,.31,.62),0,.17,0)
 P(M.rovere,rb(L,.073,.713,.012),0,.322,0)
 P(M.noce,bx(L,.78,.093),0,.611,-.316)
 P(M.rovere,rb(L+.015,.054,.157,.012),0,1.018,-.29)
 const n=Math.max(1,Math.round(L/.6))
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*L/n
  P(M.cuoio,rb(L/n-.006,.128,.592,.039),x,.396,.056)
  P(M.bordo,bx(L/n-.038,.005,.006),x,.405,.351)
  capitonne(P,M,L/n-.003,.544,x,.723,-.212,3,3)
 }
 for(const s of S)P(M.rovere,bx(.049,.686,.155),s*(L/2-.024),.669,-.289)
}
function quadro(P,M,map,w,h,b,y,z,m=M.noce){
 P(m,bx(w,h,.052),0,y,z)
 P(map,pl(w-2*b,h-2*b),0,y,z+.027)
 for(const s of S){
  P(m,rb(b,h,.068,.006),s*(w-b)/2,y,z+.018)
  P(m,rb(w-2*b,b,.068,.006),0,y+s*(h-b)/2,z+.018)
 }
}
export function lavagna(P,M,lato=0){quadro(P,M,M.lavagne[lato?1:0],1.5,1.9,.066,.95,0)}
export function manifesto(P,M,n=0){quadro(P,M,M.poster[(n%4+4)%4],.54,.79,.029,.395,0)}
export function bacheca(P,M){
 quadro(P,M,M.luceMenu,.7,1,.052,.5,.038,M.ferro)
 P(M.luceLatte,bx(.59,.009,.017),0,.944,.089)
 for(const s of S)for(const t of S)disco(P,M.ottone,.008,.006,s*.324,.5+t*.474,.092,8)
}

// Insegna a tubi sagomati
export function neon(P,M){
 disco(P,M.nero,.85,.063,0,.85,0,64)
 anello(P,M.ottone,.815,.009,0,.85,.036,0,0,64)
 const tube=(m,a,n=12)=>tubo(P,m,.012,a.map(([x,y])=>[x,y,.07]),n,6)
 const g=M.luceVerde,a=M.luceAmbra
 tube(g,[[0,1.6],[0,1.51]],2)
 for(let j=0;j<3;j++)for(let i=0;i<[1,3,2][j];i++){
  let x=(i-([1,3,2][j]-1)/2)*.155,y=1.49-j*.119
  tube(g,[[x,y],[x-.083,y-.07],[x,y-.171],[x+.083,y-.07],[x,y]],12)
 }
 tube(g,[[-.085,1.124],[0,1.018],[.085,1.124]],6)
 tube(a,[[-.21,.946],[-.178,.79],[-.155,.587],[.155,.587],[.178,.79],[.21,.946]],16)
 tube(a,[[.19,.893],[.29,.892],[.29,.749],[.171,.715]],9)
 tube(M.luceLatte,[[-.21,.925],[-.229,.979],[-.15,1.005],[-.08,.979],[0,1.008],[.081,.984],[.18,1],[.216,.926],[-.21,.925]],24)
 for(const x of [-.09,0,.09])tube(a,[[x,.85],[x*.86,.657]],2)
 const glyph={
 H:['00 04','20 24','02 22'],O:['00 04 24 20 00'],P:['00 04 24 22 02'],
 '&':['20 03 14 23 00 10 22'],G:['24 04 00 20 22 12'],
 R:['00 04 24 22 02','12 20'],A:['00 14 20','01 21'],
 I:['04 24','14 10','00 20'],N:['00 04 20 24']
 }
 ;[...'HOP&GRAIN'].forEach((ch,i)=>{
  for(const path of glyph[ch]){
   const pts=path.split(' ').map(p=>[(i-4)*.123+(+p[0]-1)*.042,.328+(+p[1])*.039,.071])
   for(let j=1;j<pts.length;j++)asta(P,a,.008,pts[j-1],pts[j],6)
  }
 })
}
function edison(P,M,x,y,z){
 P(M.ottone,cy(.028,.032,.06,12),x,y+.074,z)
 P(M.ferro,cy(.033,.033,.012,12),x,y+.053,z)
 torn(P,M.luceLatte,x,y,z,[[0,-.073],[.031,-.064],[.052,-.038],[.053,-.007],[.032,.034],[.023,.053],[0,.053]],16)
}
export function lampadario(P,M){
 for(const s of S){
  asta(P,M.ferro,.021,[-1.68,-.592,s*.38],[1.68,-.592,s*.38],14)
  asta(P,M.ferro,.021,[s*1.68,-.592,-.38],[s*1.68,-.592,.38],14)
  for(const t of S){
   P(M.ferro,cy(.012,.012,.593,10),s*1.53,-.296,t*.38)
   P(M.ferro,cy(.05,.05,.024,12),s*1.53,-.012,t*.38)
   P(M.ferro,cy(.032,.032,.068,12),s*1.68,-.592,t*.38)
  }
  for(let i=-2;i<=2;i++){
   P(M.nero,cy(.006,.006,.24,8),i*.754,-.71,s*.38)
   edison(P,M,i*.754,-.927,s*.38)
  }
 }
}
function paralume(P,M,x,y,z,m){
 torn(P,m,x,y,z,[[.001,.218],[.048,.218],[.051,.174],[.071,.153],[.129,.134],[.181,.097],[.212,.055],[.225,.014],[.225,0],[.212,.003],[.195,.044],[.14,.093],[.001,.12]],36)
 anello(P,M.ottone,.22,.006,x,y+.006,z)
 P(M.luceLatte,cy(.204,.204,.008,32),x,y+.014,z)
}
export function cupola(P,M){
 P(M.ferro,cy(.075,.064,.037,24),0,-.019,0)
 P(M.nero,cy(.005,.005,.964,8),0,-.504,0)
 paralume(P,M,0,-1.2,0,M.ottone)
}
export function collo(P,M){
 disco(P,M.ferro,.083,.045,0,0,.024)
 tubo(P,M.ferro,.016,[[0,0,.035],[0,.021,.12],[0,.21,.276],[0,.22,.397],[0,.145,.463],[0,.087,.463]],22,10)
 paralume(P,M,0,-.128,.463,M.ferro)
}
export function boccale(P,M,tipo=0){
 const k=(tipo%3+3)%3,r=[.043,.038,.045][k],b=[.031,.035,.026][k]
 torn(P,M.vetro,0,0,0,[[0,0],[b,0],[b+.002,.011],[r,.144],[r,.18],[r-.002,.18],[r-.002,.145],[b-.001,.012],[0,.012]],32)
 torn(P,M.ale[k],0,0,0,[[0,.012],[b-.002,.012],[r-.003,.145],[r-.003,.157],[0,.157]],28)
 P(M.schiuma,cy(r-.002,r-.003,.021,28),0,.167,0)
 anello(P,M.vetro,r-.001,.0012,0,.179,0)
 for(let i=0;i<9;i++){
  let u=i*2.4,R=r*(.25+.42*(i%3)/2)
  sfera(P,M.schiuma,R*Math.cos(u),.176,R*Math.sin(u),.011,.004,.01,8)
 }
 if(k===1)tubo(P,M.vetro,.007,[[.036,.14,0],[.072,.132,0],[.075,.066,0],[.036,.043,0]],16)
}
export function bottigliera(P,M){
 P(M.rame,bx(2.4,1.45,.035),0,.725,-.151)
 for(const s of S)P(M.noce,bx(.06,1.45,.34),s*1.17,.725,0)
 P(M.rovere,bx(2.4,.067,.36),0,1.417,0)
 for(let j=0;j<3;j++){
  const y=.051+j*.455
  P(M.rovere,bx(2.29,.052,.33),0,y-.026,0)
  P(M.luceAmbra,bx(2.25,.012,.026),0,y+.397,.113)
  for(let i=0;i<20;i++){
   let q=i+20*j,x=(i-9.5)*.112,h=.24+.016*((q*17+j)%7),r=.033+.002*(q%4),z=.021+.012*Math.sin(q*7)
   torn(P,M.bottiglie[(q*7+j)%5],x,y,z,[[r,0],[r,h*.64],[.014,h*.78],[.014,h]],9)
   P(M.ottone,cy(.016,.016,.014,6),x,y+h,z)
   P(M.etichette[(q+j)%4],pl(r*1.44,.084),x,y+.103,z+r+.001)
  }
 }
}
export function botte(P,M){
 torn(P,M.rovere,0,0,0,[[0,0],[.266,0],[.296,.15],[.324,.44],[.296,.73],[.266,.88],[0,.88]],36)
 for(const [y,r] of [[.055,.282],[.199,.306],[.681,.306],[.825,.282]]){
  P(M.ferro,cy(r+(y<.44?.004:-.004),r+(y<.44?-.004:.004),.044,36),0,y,0)
  for(let i=0;i<8;i++)disco(P,M.zinco,.007,.01,r*Math.sin(i*pi/4),y,r*Math.cos(i*pi/4),6)
 }
 for(let i=0;i<20;i++){
  let x=Math.cos(i*pi/10),z=Math.sin(i*pi/10)
  tubo(P,M.noce,.0018,[[.267*x,.006,.267*z],[.297*x,.15,.297*z],[.325*x,.44,.325*z],[.297*x,.73,.297*z],[.267*x,.874,.267*z]],8,4)
 }
 anello(P,M.noce,.256,.009,0,.879,0)
 disco(P,M.noce,.035,.014,0,.44,.325)
}
export function fusto(P,M){
 torn(P,M.acciaio,0,0,0,[[0,.018],[.171,.018],[.19,.056],[.19,.516],[.169,.554],[0,.554]],36)
 for(const y of [.022,.158,.411,.552])anello(P,M.acciaio,.187,.011,0,y,0)
 P(M.acciaio,cy(.192,.192,.048,36),0,.025,0)
 torn(P,M.acciaio,0,0,0,[[.191,.527],[.191,.589],[.18,.589],[.18,.538]],36)
 P(M.ferro,cy(.045,.045,.02,20),0,.563,0)
 P(M.acciaio,cy(.03,.03,.016,20),0,.579,0)
 for(const s of S)P(M.nero,rb(.084,.024,.004,.002),0,.564,s*.19)
}
export function bandiera(P,M){
 P(M.ferro,bx(.093,.65,.045),0,.34,.023)
 asta(P,M.ferro,.024,[0,.58,.04],[0,.58,1.11],14)
 tubo(P,M.ferro,.014,[[0,.11,.04],[0,.14,.204],[0,.426,.42],[0,.565,.64]],15)
 for(const s of S){
  P(M.ottone,cy(.012,.012,.182,10),0,.49,.64+s*.18)
  P(M.insegna,new T.CircleGeometry(.429,48),s*.054,0,.64,s*H)
  anello(P,M.ottone,.439,.009,s*.051,0,.64,0,H,48)
 }
 P(M.ferro,cy(.45,.45,.106,48),0,0,.64,0,0,H)
}
export function fungo(P,M){
 torn(P,M.zinco,0,0,0,[[0,0],[.246,0],[.246,.048],[.19,.084],[.183,.613],[.156,.681],[.052,.702],[0,.702]],32)
 P(M.ferro,cy(.034,.043,1.135,24),0,1.253,0)
 P(M.ferro,cy(.148,.089,.092,28),0,1.814,0)
 P(M.luceFuoco,cy(.128,.128,.198,28),0,1.955,0)
 for(let i=0;i<16;i++){
  let a=i*pi/8
  P(M.ferro,cy(.003,.003,.222,6),.139*Math.cos(a),1.955,.139*Math.sin(a))
 }
 for(const y of [1.86,1.916,1.974,2.044])anello(P,M.ferro,.139,.005,0,y,0)
 torn(P,M.acciaio,0,0,0,[[0,2.2],[.106,2.18],[.39,2.079],[.402,2.056],[.39,2.05],[.121,2.127],[0,2.127]],40)
}
export function cavalletto(P,M){
 for(const s of S){
  for(const t of S)P(M.rovere,bx(.045,1.117,.049),t*.283,.553,s*.147,0,-s*.262)
  P(M.noce,bx(.556,.865,.037),0,.622,s*.127,0,-s*.262)
  P(M.lavagne[s>0?0:1],pl(.486,.786),0,.626,s*.148,s<0?pi:0,-s*.262)
  asta(P,M.ottone,.005,[s*.283,.343,-.198],[s*.283,.343,.198],8)
 }
 P(M.ferro,cy(.018,.018,.627,12),0,1.094,0,0,0,H)
}
export function rastrelliera(P,M){
 for(const s of S)P(M.ferro,bx(1.74,.045,.052),0,.024,s*.238)
 for(let i=-2;i<=2;i++){
  const x=i*.39
  tubo(P,M.ferro,.016,[[x,.037,-.238],[x,.44,-.23],[x,.562,-.16],[x,.582,.16],[x,.44,.23],[x,.037,.238]],14,7)
 }
 for(const s of S){
  const x=s*.462,m=s>0?M.zinco:M.rame
  const A=[x,.344,.048],B=[x,.344,1.118],C=[x,.314,.678],D=[x,.822,.807],E=[x,.789,.29],F=[x,.652,.237]
  for(const [u,y,z] of [A,B]){
   anello(P,M.gomma,.322,.021,u,y,z,0,H,32)
   anello(P,M.acciaio,.298,.009,u,y,z,0,H,28)
   for(let i=0;i<8;i++){
    let a=i*pi/8,d=.298*Math.cos(a),e=.298*Math.sin(a)
    asta(P,M.acciaio,.0018,[x,y+d,z+e],[x,y-d,z-e],4)
   }
   P(M.ferro,cy(.024,.024,.102,8),x,y,z,0,0,H)
  }
  for(const [a,b] of [[A,F],[F,E],[F,C],[C,D],[D,E],[B,D],[B,C],[D,[x,.927,.835]],[E,[x,.974,.256]]])
   asta(P,m,.014,a,b,7)
  P(M.bordo,rb(.148,.048,.224,.022),x,.937,.855)
  tubo(P,M.ferro,.011,[[x-.254,.984,.361],[x-.183,.993,.266],[x,.974,.256],[x+.183,.993,.266],[x+.254,.984,.361]],10,6)
  anello(P,M.ferro,.082,.009,x+.041,.314,.678,0,H,18)
  for(const t of S){
   asta(P,M.ferro,.009,[x+t*.041,.314,.678],[x+t*.065,.314+t*.146,.678],6)
   P(M.gomma,bx(.088,.022,.052),x+t*.1,.314+t*.146,.678)
  }
 }
}
