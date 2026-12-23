import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

// Profili raccordati, con smusso leggero sui due bordi.
function profilo(w,h,d,r,b=.003,n=3){
 r=Math.min(r,w*.49,h*.49);b=Math.min(b,r*.8,d*.4)
 const v=[],uv=[],ix=[],N=4*(n+1)
 for(const [z,e] of [[-d/2,b],[-d/2+b,0],[d/2-b,0],[d/2,b]]){
  for(let k=0;k<4;k++)for(let j=0;j<=n;j++){
   const a=(k+j/n)*Math.PI/2,x=(k===0||k===3?1:-1)*(w/2-r)+(r-e)*Math.cos(a),
   y=(k<2?1:-1)*(h/2-r)+(r-e)*Math.sin(a)
   v.push(x,y,z);uv.push(x/w+.5,y/h+.5)
  }
 }
 for(let k=0;k<3;k++)for(let i=0;i<N;i++){
  const a=k*N+i,c=k*N+(i+1)%N
  ix.push(a,c,a+N,c,c+N,a+N)
 }
 for(let i=1;i<N-1;i++)ix.push(0,i+1,i,3*N,3*N+i,3*N+i+1)
 return geo(v,ix,uv)
}
function geo(v,ix,uv){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ix);g.computeVertexNormals();return g
}
function scritta(t,s,w,h,c='#fff',f='bold'){
 t.fillStyle=c;t.font=`${f} ${s}px Arial`;t.textAlign='center'
 t.textBaseline='middle';t.fillText(w,h[0],h[1])
}
function mappa(w,h,draw,luce=0){
 const map=tex(w,h,draw)
 return std(0xffffff,.55,0,{map,...(luce?{emissive:0xffffff,emissiveMap:map,emissiveIntensity:luce}:{})})
}
function pelle(c,filo){
 return mappa(256,256,t=>{
  const g=t.createLinearGradient(0,0,256,0)
  g.addColorStop(0,'#101722');g.addColorStop(.065,c);g.addColorStop(.935,c);g.addColorStop(1,'#101722')
  t.fillStyle=g;t.fillRect(0,0,256,256)
  t.strokeStyle=filo;t.lineWidth=1.5;t.setLineDash([5,4])
  for(const a of [12,18]){
   t.beginPath();t.roundRect(a,a,256-2*a,256-2*a,19);t.stroke()
  }
  t.globalAlpha=.12
  for(let i=0;i<1800;i++){t.fillStyle=i%2?'#fff':'#000';t.fillRect(Math.random()*256,Math.random()*256,1,1)}
 })
}
function display(gps=false){
 return mappa(512,320,t=>{
  t.fillStyle='#071a32';t.fillRect(0,0,512,320)
  t.fillStyle='#123d58';t.fillRect(0,46,512,226)
  t.fillStyle='#28736f'
  for(const p of [[[0,60],[111,47],[203,92],[157,142],[88,155],[32,232],[0,216]],[[512,80],[361,92],[302,159],[348,207],[412,195],[465,271],[512,271]]]){
   t.beginPath();p.forEach(([x,y])=>t.lineTo(x,y));t.closePath();t.fill()
  }
  t.strokeStyle='#508394';t.lineWidth=1
  for(let x=0;x<512;x+=48){t.beginPath();t.moveTo(x,46);t.lineTo(x,272);t.stroke()}
  for(let y=46;y<272;y+=38){t.beginPath();t.moveTo(0,y);t.lineTo(512,y);t.stroke()}
  t.strokeStyle=gps?'#ff6be4':'#63eaff';t.lineWidth=4
  t.beginPath();t.moveTo(55,225);t.quadraticCurveTo(255,45,457,136);t.stroke()
  for(const [x,y] of [[55,225],[457,136]]){
   t.fillStyle='#fff';t.beginPath();t.arc(x,y,6,0,7);t.fill()
  }
  scritta(t,22,gps?'NAV   118.75     GPS     124.80':'FLIGHT MAP     •     10 668 m',[256,24])
  scritta(t,19,gps?'DTK  083°       124 KT       12 NM':'LONDON        01:42        ROMA',[256,296],'#a9eaff')
  t.save();t.translate(256,113);t.rotate(-.25);t.fillStyle='#fff'
  t.beginPath();for(const [x,y] of [[23,0],[4,-4],[-8,-19],[-12,-19],[-8,-3],[-18,-2],[-22,-7],[-24,0],[-22,7],[-18,2],[-8,3],[-12,19],[-8,19],[4,4]])t.lineTo(x,y)
  t.fill();t.restore()
 },.65)
}
function quadrante(i){
 return mappa(256,256,t=>{
  t.translate(128,128);t.fillStyle='#10171c';t.fillRect(-128,-128,256,256)
  if(i===1){
   t.save();t.rotate(.12);t.fillStyle='#4287b7';t.fillRect(-90,-90,180,90)
   t.fillStyle='#946744';t.fillRect(-90,0,180,90)
   t.strokeStyle='white';t.lineWidth=3
   for(let j=-3;j<=3;j++){t.beginPath();t.moveTo(j?-25:-90,j*14);t.lineTo(j?25:90,j*14);t.stroke()}
   t.restore()
  }
  for(let j=0;j<60;j++){
   t.save();t.rotate(j*Math.PI/30);t.fillStyle='#e1ecdc'
   t.fillRect(-1.5,-114,3,j%5?7:15);t.restore()
   if(j%5===0){
    const a=j*Math.PI/30
    scritta(t,14,String(i===4?j*6:j/5),[85*Math.sin(a),-85*Math.cos(a)])
   }
  }
  scritta(t,12,['KNOTS','ATT','ALT','TURN','HDG','VSI'][i],[0,42],'#a9c5c6')
  t.rotate([1.3,1.57,2.4,-.15,.42,-1.2][i])
  t.fillStyle=i===1?'#ffb42c':'#f3f5ec';t.beginPath();t.moveTo(-5,17);t.lineTo(0,-95);t.lineTo(5,17);t.fill()
  t.fillStyle='#87949b';t.beginPath();t.arc(0,0,9,0,7);t.fill()
 },.18)
}
export function materiali(){
 const M={
  guscio:std(0xe4e5e3,.48,0),panna:std(0xf4f1e9,.42,0),
  bordo:std(0x9ca8b3,.42,.27),ombra:std(0x354252,.65,.1),
  nero:std(0x111921,.46,.12),gomma:std(0x232932,.85,0),
  acciaio:std(0xa6b2be,.27,.78),cromo:std(0xd9e1e4,.19,.92),
  blu:std(0x162f52,.56,0),cuoio:pelle('#203e65','#92b0ce'),
  crema:pelle('#e5d6ba','#a28d6b'),avorio:std(0xdbcbb1,.6,0),
  cintura:std(0x455b74,.88,0),rosso:std(0xc63430,.42,.15),
  legno:std(0x805a40,.32,.1),vetro:std(0x83b8cc,.17,.1,{transparent:true,opacity:.43,depthWrite:false}),
  oblo:std(0xbde6ff,.09,.04,{transparent:true,opacity:.115,depthWrite:false,side:T.DoubleSide}),
  led:std(0xa6d7ff,.2,0,{emissive:0x549fff,emissiveIntensity:2.1}),
  luce:std(0xfff4dc,.22,0,{emissive:0xffe6bd,emissiveIntensity:1.55}),
  verde:std(0x54f0ab,.3,0,{emissive:0x18bf75,emissiveIntensity:1.2}),
  schermo:display(),gps:display(true),
  uscita:mappa(384,96,t=>{
   t.fillStyle='#08704c';t.fillRect(0,0,384,96)
   scritta(t,61,'← EXIT →',[192,49])
  },.9),
  rivista:mappa(128,160,t=>{
   t.fillStyle='#e7e9e5';t.fillRect(0,0,128,160)
   t.fillStyle='#2789a6';t.fillRect(0,41,128,119)
   scritta(t,23,'VOYAGE',[64,21],'#183953')
   scritta(t,19,'ITALIA',[64,65])
  }),
  tappeto:mappa(512,128,t=>{
   t.fillStyle='#152a45';t.fillRect(0,0,512,128)
   t.fillStyle='#586273';t.fillRect(218,0,76,128)
   for(let x of [217,221,290,294]){t.fillStyle='#a0a9b5';t.fillRect(x,0,1,128)}
   t.globalAlpha=.13
   for(let i=0;i<14000;i++){t.fillStyle=i%2?'#fff':'#000';t.fillRect(Math.random()*512,Math.random()*128,1,2)}
  })
 }
 M.dials=Array.from({length:6},(_,i)=>quadrante(i))
 return M
}

// Superficie estrusa lungo Z, sezione nel piano XY.
function fascia(p,l=.8,chiusa=false){
 const v=[],ix=[],uv=[]
 for(let i=0;i<p.length;i++){
  const [x,y]=p[i];v.push(x,y,-l/2,x,y,l/2);uv.push(i/(p.length-1),0,i/(p.length-1),1)
  if(i){const a=2*i;ix.push(a-2,a-1,a,a,a-1,a+1)}
 }
 if(chiusa){
  const N=p.length-1
  for(let i=1;i<N-1;i++)ix.push(0,2*i,2*i+2,1,2*i+3,2*i+1)
 }
 return geo(v,ix,uv)
}
function doppio(m){
 if(!m.userData.doppio){const q=m.clone();q.side=T.DoubleSide;m.userData.doppio=q}
 return m.userData.doppio
}
function parete(P,M,s){
 const X=y=>s*(1.765-.145*(y-1.05)**2)
 const v=[],ix=[]
 function quad(y,Y,a,b,A,B){
  const i=v.length/3
  v.push(X(y),y,a,X(y),y,b,X(Y),Y,B,X(Y),Y,A)
  ix.push(i,i+1,i+2,i,i+2,i+3)
 }
 // I pannelli terminano sul contorno del foro, senza facce retrostanti.
 const ys=[0,.18,.38,.58,.75,.87]
 for(let j=1;j<=6;j++)ys.push(.87+.07*(1-Math.cos(j*Math.PI/12)))
 ys.push(1.16)
 for(let j=1;j<=6;j++)ys.push(1.16+.07*Math.sin(j*Math.PI/12))
 ys.push(1.38,1.53,1.68,1.82,1.95)
 const R=y=>.06+Math.sqrt(Math.max(0,.07**2-Math.max(0,Math.abs(y-1.05)-.11)**2))
 for(let i=1;i<ys.length;i++){
  const y=ys[i-1],Y=ys[i]
  if(Y<=.870001||y>=1.229999)quad(y,Y,-.4,.4,-.4,.4)
  else{
   const a=R(y),b=R(Y)
   quad(y,Y,-.4,-a,-.4,-b);quad(y,Y,a,.4,b,.4)
  }
 }
 P(doppio(M.guscio),geo(v,ix),0,0,0)
 const anello=(m,rings)=>{
  const v=[],ix=[],N=36
  for(const [e,off] of rings){
   for(let k=0;k<4;k++)for(let j=0;j<9;j++){
    const a=(k+j/8)*Math.PI/2,y=1.05+(k<2?.11:-.11)+(.07+e)*Math.sin(a),
    z=(k===0||k===3?.06:-.06)+(.07+e)*Math.cos(a)
    v.push(X(y)-s*off,y,z)
   }
  }
  for(let k=1;k<rings.length;k++)for(let j=0;j<N;j++){
   const a=(k-1)*N+j,b=(k-1)*N+(j+1)%N
   ix.push(a,b,a+N,b,b+N,a+N)
  }
  P(doppio(m),geo(v,ix),0,0,0)
 }
 anello(M.panna,[[.064,.002],[.051,.015],[.021,.025],[0,.006],[0,-.031]])
 anello(M.bordo,[[.002,-.027],[-.004,-.034]])
 P(M.oblo,profilo(.258,.358,.002,.069,.0005,6),s*1.791,1.05,0,Math.PI/2)
 P(M.panna,profilo(.219,.028,.012,.012),s*1.745,1.226,0,Math.PI/2)
 P(M.bordo,bx(.009,.009,.075),s*1.735,1.219,0)
 P(M.bordo,bx(.026,.092,.799),s*1.613,.046,0)
 P(M.bordo,bx(.008,.66,.003),s*1.75,1.05,.398)
}
export function modulo(P,M){
 P(M.tappeto,pl(3.53,.8),0,.001,0,0,-Math.PI/2)
 P(M.ombra,bx(3.53,.034,.8),0,-.018,0)
 const arco=[]
 for(let j=-16;j<=16;j++){
  const x=j*1.65/16;arco.push([x,2.18-.275*(x/1.65)**2])
 }
 P(doppio(M.panna),fascia(arco),0,0,0)
 for(const s of [-1,1]){
  parete(P,M,s)
  const F=(m,p,l=.798)=>P(doppio(m),fascia(p.map(([x,y])=>[s*x,y]),l,true),0,0,0)
  F(M.guscio,[[.64,2.123],[.645,2.055],[.67,1.972],[.717,1.894],[.78,1.824],[.86,1.772],[.95,1.746],[1.51,1.716],[1.64,1.785],[1.64,1.95],[1.26,2.05],[.64,2.123]])
  F(M.panna,[[.631,2.085],[.636,2.024],[.654,1.967],[.69,1.901],[.748,1.838],[.813,1.789],[.886,1.761],[.946,1.754],[.968,1.779],[.82,1.86],[.705,2.044],[.631,2.085]],.786)
  P(M.ombra,bx(.026,.016,.79),s*.933,1.751,0)
  P(M.acciaio,profilo(.135,.032,.016,.012),s*.805,1.802,0,-s*Math.PI/2,0,-s*.55)
  P(M.led,bx(.032,.014,.8),s*.60,2.118,0)
  P(M.led,bx(.023,.016,.8),s*1.514,1.697,0)
  P(M.bordo,bx(.336,.019,.55),s*1.155,1.723,0)
  P(M.panna,bx(.323,.018,.534),s*1.155,1.713,0)
  for(let j=-1;j<=1;j++){
   const z=j*.155
   P(M.acciaio,cy(.038,.038,.012,16),s*1.08,1.699,z)
   P(M.luce,cy(.029,.029,.008,16),s*1.08,1.69,z)
   P(M.bordo,cy(.037,.031,.018,16),s*1.213,1.696,z)
   P(M.nero,cy(.022,.023,.009,14),s*1.213,1.684,z)
   P(M.acciaio,cy(.011,.013,.008,12),s*1.213,1.679,z)
   P(M.ombra,bx(.018,.006,.026),s*1.145,1.7,z)
  }
 }
 return {}
}

// Sedili orientati verso il muso, lungo -Z.
function sedile(P,M,x,w,lusso){
 const a=lusso?M.avorio:M.blu,c=lusso?M.crema:M.cuoio
 const R=(m,W,H,D,r,y,z,rx=0,X=x)=>P(m,profilo(W,H,D,r,.005,2),X,y,z,0,rx)
 R(a,w,.105,.438,.043,.388,-.044)
 // Rivestimento superiore con doppia cucitura.
 P(c,profilo(w-.014,.427,.036,.046,.006,2),x,.432,-.049,0,-Math.PI/2)
 R(a,w,.664,.103,.057,.752,.201,.105)
 R(c,w-.024,.553,.048,.045,.749,.137,.105)
 R(c,w-.066,.183,.081,.043,1.009,.143,.105)
 for(const s of [-1,1]){
  P(a,profilo(.061,.172,.12,.028,.006,2),x+s*(w/2-.048),1.008,.105,s*-.25,.105)
  P(M.ombrello||M.ombra,bx(.029,.225,.045),x+s*w*.32,.23,.069)
 }
 R(M.ombra,w*.78,.221,.023,.025,.864,.274,.105)
 P(M.schermo,pl(w*.71,.18),x,.864,.287,0,.105)
 R(M.guscio,w*.81,.187,.023,.018,.632,.247,.105)
 P(M.bordo,bx(w*.65,.009,.009),x,.55,.253,0,.105)
 P(M.acciaio,bx(.059,.021,.014),x,.725,.272,0,.105)
 P(M.rivista,pl(.122,.144),x-.033,.464,.243,0,.105)
 R(a,w*.78,.122,.025,.023,.418,.247,.105)
 P(M.bordo,bx(w*.74,.008,.008),x,.477,.264)
 for(const s of [-1,1]){
  P(M.cintura,bx(w*.43,.009,.043),x+s*w*.24,.457,-.062,s*.28)
  P(M.acciaio,bx(.046,.014,.047),x+s*.031,.464,-.09,s*.16)
 }
 P(M.nero,bx(.022,.006,.024),x-.03,.474,-.09)
}
function rang(P,M,s,b){
 const n=b?2:3,p=b?.686:.463,w=b?.55:.421,base=b?.611:.51
 for(let i=0;i<n;i++)sedile(P,M,s*(base+i*p),w,b)
 for(let i=0;i<=n;i++){
  const x=s*(base+(i-.5)*p)
  P(M.acciaio,bx(.027,.199,.077),x,.468,.104)
  P(b?M.avorio:M.gomma,profilo(b?.084:.045,.052,.372,.019,.004,2),x,.581,-.014)
 }
 for(const i of [0,1]){
  const x=s*(base+(n-1)*p*(i?.84:.16))
  P(M.acciaio,bx(.044,.336,.062),x,.17,.03,0,-.18)
  P(M.ombra,bx(.058,.024,.384),x,.018,-.015)
 }
 P(M.ombra,bx(n*p-.13,.055,.064),s*(base+(n-1)*p/2),.308,.017)
 if(b){
  const x=s*(base+p/2)
  P(M.avorio,profilo(.136,.432,.512,.033),x,.34,-.037)
  P(M.legno,profilo(.131,.493,.021,.025),x,.568,-.037,0,-Math.PI/2)
  for(const z of [-.173,-.048]){
   P(M.cromo,cy(.047,.047,.009,24),x,.583,z)
   P(M.gomma,cy(.041,.041,.01,24),x,.585,z)
  }
 }
 return {}
}
export function terna(P,M,lato){return rang(P,M,lato,false)}
export function business(P,M,lato){return rang(P,M,lato,true)}

export function paratia(P,M){
 for(const s of [-1,1]){
  const x=s*.975
  P(M.guscio,profilo(1.35,1.88,.085,.075),x,.94,0)
  P(M.bordo,bx(.023,1.87,.094),s*.312,.935,0)
  P(M.blu,profilo(1.13,1.42,.022,.064),x,.878,.05)
  for(let i=0;i<8;i++){
   const X=s*(.325+i*.027)
   P(i%2?M.blu:M.ombra,cy(.022,.025,1.964,12),X,1.012,-.074+(i%2)*.018)
  }
  P(M.cintura,bx(.224,.064,.073),s*.422,.96,-.071)
  P(M.nero,profilo(.668,.405,.045,.028),x,1.303,.082)
  P(M.schermo,pl(.625,.362),x,1.303,.106)
  P(M.acciaio,bx(.41,.026,.036),x,.674,.085)
 }
 P(M.panna,profilo(1.63,.233,.112,.066),0,1.985,0)
 P(M.nero,profilo(.366,.109,.024,.015),0,1.99,.062)
 P(M.uscita,pl(.34,.085),0,1.99,.076)
 return {}
}

function ruote(P,M,x,y,z,w,d){
 for(const s of [-1,1])for(const a of [-1,1]){
  const X=x+s*w,Z=z+a*d
  P(M.acciaio,bx(.034,.057,.038),X,y+.031,Z)
  P(M.gomma,cy(.038,.038,.025,16),X,y,Z,0,0,Math.PI/2)
  P(M.acciaio,cy(.014,.014,.028,12),X,y,Z,0,0,Math.PI/2)
 }
}
function mobile(P,M,x,z,d=.57){
 ruote(P,M,x,.04,z,.115,d/2-.056)
 P(M.bordo,profilo(.303,.874,d,.018),x,.527,z)
 const f=z+d/2
 P(M.acciaio,profilo(.28,.809,.014,.012),x,.521,f+.006)
 P(M.ombra,bx(.21,.089,.009),x,.842,f+.019)
 P(M.cromo,bx(.17,.021,.022),x,.853,f+.034)
 P(M.rosso,bx(.042,.035,.012),x+.078,.756,f+.024)
 for(let j=0;j<4;j++)P(M.bordo,bx(.229,.006,.007),x,.276+j*.061,f+.016)
 for(const s of [-1,1])P(M.cromo,bx(.012,.868,.016),x+s*.145,.529,f+.009)
}
export function galley(P,M){
 P(M.ombra,profilo(1.594,1.968,.5,.055),0,.984,-.068)
 for(let j=-2;j<=2;j++)mobile(P,M,j*.311,.047,.598)
 P(M.acciaio,profilo(1.61,.058,.694,.02),0,1.005,.014)
 P(M.panna,bx(1.542,.419,.03),0,1.247,.201)
 P(M.luce,bx(1.49,.018,.028),0,1.439,.274)
 for(let j=-1;j<=1;j++){
  const x=j*.516
  P(M.bordo,profilo(.503,.476,.485,.023),x,1.702,.064)
  P(M.nero,profilo(.449,.319,.026,.024),x,1.661,.317)
  P(M.ombrello||M.ombra,profilo(.377,.218,.012,.018),x,1.651,.332)
  for(let k=0;k<3;k++)P(M.acciaio,bx(.341,.009,.008),x,1.592+k*.057,.342)
  P(M.cromo,bx(.37,.027,.039),x,1.79,.356)
  P(M.nero,bx(.444,.064,.018),x,1.872,.319)
  for(let k=0;k<4;k++)P(k===0?M.verde:M.acciaio,cy(.014,.014,.014,14),x-.163+k*.05,1.872,.334,0,Math.PI/2)
  P(M.led,bx(.108,.025,.01),x+.129,1.872,.335)
 }
 for(let j=-2;j<=2;j++){
  P(M.bordo,bx(.3,.312,.035),j*.311,1.233,.237)
  P(M.acciaio,bx(.147,.017,.024),j*.311,1.339,.269)
 }
 return {}
}
export function carrellino(P,M){
 mobile(P,M,0,0,.692)
 P(M.acciaio,profilo(.317,.029,.718,.011),0,.979,0)
 for(const s of [-1,1]){
  P(M.cromo,bx(.012,.043,.709),s*.151,1.005,0)
  P(M.gomma,bx(.285,.033,.024),0,1.027,s*.348)
 }
 for(let j=0;j<3;j++){
  const x=(j-1)*.088
  P(M.vetro,cy(.032,.034,.159,20),x,1.075,-.265)
  P(M.vetro,cy(.014,.032,.039,20),x,1.174,-.265)
  P(M.vetro,cy(.014,.014,.044,16),x,1.213,-.265)
  P(j===1?M.rosso:M.blu,cy(.016,.016,.021,16),x,1.237,-.265)
  P(j===1?M.rosso:M.panna,cy(.034,.034,.056,20),x,1.083,-.265)
 }
 for(const s of [-1,1]){
  const x=s*.069
  P(M.acciaio,cy(.048,.059,.157,24),x,1.074,-.068)
  P(M.gomma,cy(.049,.05,.024,24),x,1.162,-.068)
  P(M.nero,cy(.021,.021,.015,16),x,1.181,-.068)
  P(M.gomma,bx(.022,.104,.018),x,1.088,.009,0,-.15)
  P(M.gomma,bx(.022,.018,.058),x,1.136,-.012)
  P(M.acciaio,cy(.013,.022,.066,14),x,1.136,-.129,0,-.86)
 }
 for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
  const x=i*.089,z=.133+j*.114
  P(M.panna,cy(.037,.028,.079,20),x,1.034,z)
  P(M.legno,cy(.032,.032,.003,20),x,1.073,z)
  P(M.panna,new T.TorusGeometry(.016,.004,6,14),x,1.037,z+.036,Math.PI/2)
 }
 return {}
}

// Porta con finestrino passante e guarnizione.
export function porta(P,M){
 const a=new T.Shape()
 a.moveTo(-.335,.012);a.lineTo(.335,.012)
 a.quadraticCurveTo(.421,.012,.421,.098);a.lineTo(.421,1.753)
 a.quadraticCurveTo(.421,1.86,.316,1.86);a.lineTo(-.316,1.86)
 a.quadraticCurveTo(-.421,1.86,-.421,1.753);a.lineTo(-.421,.098)
 a.quadraticCurveTo(-.421,.012,-.335,.012)
 const foro=new T.Path()
 foro.absellipse(0,1.316,.105,.142,0,Math.PI*2,true)
 a.holes.push(foro)
 P(M.guscio,new T.ExtrudeGeometry(a,{depth:.054,bevelEnabled:true,bevelSize:.005,bevelThickness:.004,bevelSegments:2,curveSegments:12}),0,0,-.027)
 const vet=new T.CircleGeometry(1,36);vet.scale(.104,.141,1)
 P(M.oblo,vet,0,1.316,0)
 const guarnizione=new T.TorusGeometry(.112,.012,8,36)
 guarnizione.scale(1,1.32,1);P(M.bordo,guarnizione,0,1.316,.036)
 for(const s of [-1,1]){
  P(M.ombra,bx(.018,1.654,.045),s*.432,.923,0)
  for(let j=0;j<3;j++)P(M.acciaio,profilo(.063,.107,.041,.015),s*.399,.278+j*.609,.034)
 }
 P(M.bordo,profilo(.432,.193,.04,.031),0,.877,.046)
 P(M.acciaio,cy(.062,.062,.047,28),-.125,.88,.083,0,Math.PI/2)
 P(M.ombra,profilo(.305,.044,.048,.021),.008,.88,.117,0,0,-.12)
 P(M.rosso,bx(.055,.041,.05),.137,.864,.118,0,0,-.12)
 P(M.uscita,pl(.269,.067),0,1.653,.035)
 P(M.rosso,bx(.328,.026,.012),0,.216,.041)
 return {}
}

export function cockpit(P,M){
 P(M.ombra,profilo(1.1,.481,.173,.077,.009,5),0,.801,0)
 P(M.gomma,profilo(1.099,.059,.251,.027),0,1.037,.018)
 P(M.nero,profilo(1.032,.408,.022,.051),0,.8,.092)
 for(let i=0;i<6;i++){
  const x=-.385+(i%3)*.153,y=.909-Math.floor(i/3)*.15
  P(M.acciaio,cy(.069,.069,.017,36),x,y,.11,0,Math.PI/2)
  P(M.gomma,cy(.065,.065,.018,36),x,y,.12,0,Math.PI/2)
  P(M.dials[i],new T.CircleGeometry(.058,40),x,y,.13)
  for(const s of [-1,1])for(const a of [-1,1])
   P(M.acciaio,cy(.0033,.0033,.005,8),x+s*.05,y+a*.05,.132,0,Math.PI/2)
 }
 P(M.ombra,profilo(.371,.252,.058,.019),.249,.86,.12)
 P(M.gps,pl(.288,.177),.229,.874,.151)
 for(let i=0;i<5;i++)P(M.bordo,bx(.039,.015,.013),.117+i*.057,.759,.154)
 for(const y of [.807,.914]){
  P(M.acciaio,cy(.021,.021,.022,18),.405,y,.158,0,Math.PI/2)
  P(M.gomma,cy(.016,.016,.023,18),.405,y,.173,0,Math.PI/2)
 }
 for(let i=0;i<11;i++){
  const x=-.433+i*.083
  P(M.bordo,cy(.014,.014,.013,12),x,.65,.114,0,Math.PI/2)
  P(i===0?M.rosso:M.acciaio,cy(.005,.007,.034,10),x,.652,.135,0,1.23)
 }
 const cloche={pivot:[0,.697,.277],pieces:[]}
 const C=(m,g,x,y,z,ry=0,rx=0,rz=0)=>cloche.pieces.push([m,g,x,y,z,ry,rx,rz])
 for(const x of [-.264,.264]){
  P(M.acciaio,cy(.022,.022,.162,20),x,.697,.192,0,Math.PI/2)
  C(M.gomma,profilo(.084,.063,.052,.022),x,0,0)
  for(const s of [-1,1]){
   C(M.ombra,profilo(.102,.025,.031,.011),x+s*.066,.002,0,0,0,s*.19)
   C(M.gomma,profilo(.033,.101,.044,.015),x+s*.113,.046,0,0,0,-s*.1)
   C(s<0?M.rosso:M.acciaio,cy(.008,.008,.007,12),x+s*.117,.099,0)
  }
  C(M.acciaio,new T.CircleGeometry(.016,20),x,0,.027)
 }
 P(M.ombra,profilo(.168,.153,.212,.025),0,.55,.185)
 for(const x of [-.048,0,.048])P(M.nero,bx(.014,.007,.162),x,.629,.189)
 const manetta={pivot:[0,.617,.189],pieces:[]}
 for(let i=0;i<3;i++){
  const x=(i-1)*.048
  manetta.pieces.push([M.acciaio,cy(.005,.005,.089,12),x,.044,0,0,0,0],
   [[M.nero,M.blu,M.rosso][i],cy(.017,.017,.032,20),x,.094,0,0,0,Math.PI/2])
 }
 return {cloche,manetta}
}
