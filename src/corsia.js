import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,H=PI/2,S=[-1,1]
const luce=(map,k=.55)=>std(0xffffff,.38,0,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:k})
function scritta(t,b='#f7faf9',f='#17364a'){
 return std(0xffffff,.55,0,{map:tex(512,96,c=>{
  c.fillStyle=b;c.fillRect(0,0,512,96)
  c.fillStyle=f;c.font='600 49px Arial';c.textAlign='center';c.textBaseline='middle'
  c.fillText(t,256,50,484)
 })})
}
function ecg(c){
 c.fillStyle='#061820';c.fillRect(0,0,768,512)
 c.strokeStyle='#15343c';c.lineWidth=1
 for(let x=0;x<550;x+=20){c.beginPath();c.moveTo(x,42);c.lineTo(x,460);c.stroke()}
 for(let y=42;y<460;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(550,y);c.stroke()}
 c.font='bold 20px Arial';c.fillStyle='#c9e6ef';c.fillText('SAN NICOLA    •    ADULTO',18,28)
 c.fillText('10:42',683,28)
 ;['#66ff9e','#58daff','#ffdb68'].forEach((col,i)=>{
  let y=115+i*139
  c.strokeStyle=c.fillStyle=col;c.lineWidth=3;c.beginPath()
  for(let x=12;x<540;x++){
   let u=(x%132)/132,g=(a,s)=>Math.exp(-((u-a)**2)/s)
   let v=i===0?8*g(.17,.002)-12*g(.3,.0005)+58*g(.34,.0004)-24*g(.38,.0006)+15*g(.59,.006):
    i===1?38*g(.32,.016)+12*g(.57,.007)-11:24*Math.sin(x*.036)
   c.lineTo(x,y-v+1.2*Math.sin(x*.15))
  }
  c.stroke();c.font='bold 20px Arial';c.fillText(['ECG  II','SpO₂','RESP'][i],565,y-43)
  c.font='bold 68px Arial';c.fillText(['72','98','16'][i],568,y+24)
  c.font='16px Arial';c.fillText(['bpm','%','rpm'][i],687,y+20)
 })
 c.fillStyle='#183b49';c.fillRect(0,455,768,57)
 c.fillStyle='#f1f8ff';c.font='bold 27px Arial';c.fillText('NIBP   118 / 76    (90)      TEMP   36.7 °C',22,493)
}
function lastre(c){
 c.fillStyle='#d9f4ff';c.fillRect(0,0,1024,512)
 for(let i=0;i<2;i++){
  c.save();c.translate(256+i*512,245);c.scale(i?.91:1,1)
  let g=c.createRadialGradient(0,0,10,0,0,300)
  g.addColorStop(0,'#52778b');g.addColorStop(1,'#081622')
  c.fillStyle=g;c.fillRect(-240,-229,480,480)
  c.fillStyle='#d8f6ff';c.font='20px monospace';c.fillText(i?'L':'R',-215,-193)
  c.fillStyle='rgba(173,220,239,.32)'
  for(let j=0;j<21;j++)c.fillRect(-14,-182+j*17,28,12)
  for(let s of S){
   c.save();c.scale(s,1)
   c.fillStyle='rgba(3,19,30,.62)';c.beginPath()
   c.ellipse(86,5,66,156,-.12,0,2*PI);c.fill()
   c.strokeStyle='rgba(202,239,255,.52)';c.lineWidth=7
   for(let j=0;j<10;j++){
    let y=-147+j*28,w=105+53*Math.sin(j*.29)
    c.beginPath();c.moveTo(12,y);c.bezierCurveTo(w,-45+y,w+65,y+52,47,y+73);c.stroke()
   }
   c.lineWidth=11;c.beginPath();c.moveTo(8,-122);c.quadraticCurveTo(85,-130,161,-179);c.stroke()
   c.restore()
  }
  c.fillStyle='rgba(185,221,235,.42)';c.beginPath();c.ellipse(24,92,64,87,-.45,0,2*PI);c.fill()
  c.restore()
 }
}
export function materiali(){
 return {
  bianco:std(0xf1f3ef,.36,.04),avorio:std(0xdce3df,.48,.06),
  blu:std(0x86b9cf,.4,.06),azzurro:std(0xb9dce6,.52,.02),
  petrolio:std(0x35687f,.48,.08),sedile:std(0x527d99,.58,.02),
  verde:std(0x81a8a8,.6,.02),navy:std(0x203b55,.48,.12),
  cromo:std(0xc3cdd2,.23,.82),acciaio:std(0x9caab0,.37,.65),
  gomma:std(0x28363d,.78,.02),nero:std(0x142127,.45,.12),
  lino:std(0xf8f8f3,.92,0),piega:std(0xd7e3e7,.85,0),
  tenda:std(0xcbdedb,.91,0,{side:T.DoubleSide}),
  rete:std(0xe4eeed,.83,0,{transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false}),
  vetro:std(0xb9e3ea,.15,.06,{transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}),
  acqua:std(0x82c9df,.18,.04,{transparent:true,opacity:.58,depthWrite:false}),
  rosso:std(0xb8343b,.39,.1),giallo:std(0xf4c442,.43,.06),
  led:std(0x72ffa1,.26,0,{emissive:0x26d96b,emissiveIntensity:1.2}),
  lampada:std(0xf3fcff,.2,.08,{emissive:0xd9f4ff,emissiveIntensity:1.5}),
  legno:std(0xffffff,.55,0,{map:tex(512,512,c=>{
   c.fillStyle='#c9a580';c.fillRect(0,0,512,512)
   for(let i=0;i<240;i++){
    c.strokeStyle=i%3?'#ae865e44':'#efd2aa55';c.lineWidth=1+i%3;c.beginPath()
    for(let x=0;x<=512;x+=8)c.lineTo(x,i*2.15+2*Math.sin(x*.027+i)+Math.sin(x*.06))
    c.stroke()
   }
  })}),
  ecg:luce(tex(768,512,ecg),.65),rx:luce(tex(1024,512,lastre),.68),
  acc:scritta('ACCETTAZIONE','#35687f','#ffffff'),
  farmaci:scritta('FARMACI'),dea:scritta('DAE  •  EMERGENZA','#b8343b','#ffffff'),
  ticket:scritta('RITIRA NUMERO','#35687f','#ffffff'),
  numero:scritta('A  042','#102b38','#75ffba'),
  sn:scritta('SAN NICOLA'),pc:scritta('SAN NICOLA','#315970','#e2f5fc')
 }
}

// Elementi comuni, con asse dei tubi orientato fra due punti.
function kit(P,M){
 const b=(m,w,h,d,x,y,z,r=0,ry=0,rx=0,rz=0)=>P(m,r?rb(w,h,d,r):bx(w,h,d),x,y,z,ry,rx,rz)
 const c=(m,r,h,x,y,z,rx=0,rz=0,n=16)=>P(m,cy(r,r,h,n),x,y,z,0,rx,rz)
 const t=(m,r,a,d,n=10)=>{
  let v=new T.Vector3(...d).sub(new T.Vector3(...a)),l=v.length()
  if(!l)return
  let g=cy(r,r,l,n)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  P(m,g,...a.map((q,i)=>(q+d[i])/2))
 }
 const filo=(m,r,v,n=16)=>P(m,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(p=>new T.Vector3(...p))),n,r,6,false),0,0,0)
 const f=(m,w,h,x,y,z)=>P(m,pl(w,h),x,y,z)
 const ruota=(x,z,r=.055)=>{
  c(M.gomma,r,.042,x,r,z,0,H,18)
  c(M.avorio,r*.68,.046,x,r,z,0,H,16)
  c(M.acciaio,r*.22,.056,x,r,z,0,H,10)
  b(M.acciaio,.016,r*1.35,.025,x-.029,r*1.55,z)
  c(M.cromo,.016,r*.65,x,r*2.28,z)
 }
 return {b,c,t,filo,f,ruota}
}
function base(P,M,h,r=.29){
 let {c,t,ruota}=kit(P,M)
 for(let i=0;i<5;i++){
  let a=i*PI*.4,x=r*Math.sin(a),z=r*Math.cos(a)
  ruota(x,z,.035);t(M.acciaio,.017,[0,.15,0],[x,.09,z])
 }
 c(M.avorio,.057,.105,0,.148,0)
 c(M.cromo,.019,h-.17,0,(h+.17)/2,0)
 c(M.avorio,.032,.34,0,.365,0)
 c(M.petrolio,.035,.038,0,.54,0)
}
function mobile(pivot){
 let pieces=[]
 return [{pivot,pieces},(m,g,x,y,z,ry=0,rx=0,rz=0)=>pieces.push([m,g,x,y,z,ry,rx,rz])]
}
function telaio(P,M,w,l,h){
 let {b,c,t,ruota}=kit(P,M)
 for(let s of S){
  for(let q of S)ruota(s*(w/2-.075),q*(l/2-.17),.065)
  b(M.avorio,w-.08,.075,.105,0,.19,s*(l/2-.17),.017)
  b(M.acciaio,.045,.065,l-.28,s*(w/2-.075),.21,0)
  t(M.cromo,.028,[s*w*.3,.24,-.58],[s*w*.3,h-.04,.55])
  t(M.acciaio,.033,[s*w*.3,.24,.58],[s*w*.3,h-.04,-.55])
  c(M.cromo,.038,.045,s*w*.3,(h+.2)/2,0,0,H)
 }
 b(M.avorio,w,.075,l,0,h,0,.025)
 b(M.petrolio,w-.03,.016,l-.025,0,h+.04,0)
}
export function letto(P,M){
 let {b,c,t,f}=kit(P,M)
 telaio(P,M,.94,2.06,.53)
 b(M.avorio,.45,.16,.78,0,.32,0,.035)
 b(M.lino,.88,.145,1.22,0,.657,.39,.045)
 b(M.piega,.89,.018,1.17,0,.694,.39,.008)
 b(M.azzurro,.902,.045,1.02,0,.745,.48,.019)
 b(M.lino,.904,.026,.13,0,.772,.028,.011)
 for(let s of S){
  b(M.bianco,.985,.28,.064,0,.737,s*1.035,.029)
  b(M.blu,.78,.105,.012,0,.72,s*1.071,.005)
  for(let q of S){
   t(M.bianco,.022,[q*.43,.84,s*1.035],[q*.35,.975,s*1.035])
   c(M.acciaio,.014,.012,q*.409,.661,s*1.072,H)
  }
  b(M.bianco,.74,.044,.047,0,.974,s*1.035,.019)
  for(let z of [-.72,-.23,.25,.72]){
   t(M.cromo,.014,[s*.463,.55,z],[s*.463,.925,z])
   c(M.avorio,.023,.045,s*.463,.59,z)
  }
  for(let y of [.79,.925])t(y>.9?M.bianco:M.cromo,.019,[s*.463,y,-.73],[s*.463,y,.73])
 }
 f(M.sn,.26,.049,0,.72,1.079)
 let [schienale,Q]=mobile([0,.58,-.22]),k=kit(Q,M)
 k.b(M.avorio,.88,.03,.77,0,.589,-.605,.012)
 k.b(M.lino,.88,.134,.77,0,.671,-.605,.043)
 k.b(M.piega,.884,.014,.74,0,.693,-.605,.006)
 k.b(M.lino,.64,.119,.37,0,.788,-.77,.055,0,.08)
 k.b(M.piega,.646,.012,.365,0,.789,-.77,.005,0,.08)
 return {schienale}
}
export function monitor_vitale(P,M){
 let {b,c,f,filo}=kit(P,M)
 base(P,M,1.39)
 b(M.avorio,.32,.035,.23,0,1.07,0,.014)
 b(M.bianco,.455,.338,.115,0,1.49,.018,.024)
 b(M.nero,.406,.267,.015,0,1.507,.08,.007)
 f(M.ecg,.39,.251,0,1.507,.089)
 c(M.petrolio,.018,.018,.174,1.35,.081,H)
 for(let i=0;i<5;i++)c(i===0?M.led:M.acciaio,.006,.008,-.174+i*.032,1.35,.079,H,0,10)
 b(M.bianco,.19,.023,.03,0,1.697,0,.01)
 for(let s of S)b(M.bianco,.024,.048,.03,s*.084,1.676,0)
 filo(M.gomma,.005,[[-.2,1.42,0],[-.263,1.13,.05],[-.19,.79,.12],[-.042,.92,0],[0,1.1,0]])
}
export function flebo(P,M){
 let {c,t,b,filo,f}=kit(P,M)
 base(P,M,1.92,.24)
 c(M.acciaio,.024,.047,0,1.22,0)
 t(M.cromo,.006,[-.195,1.91,0],[.195,1.91,0])
 for(let s of S)filo(M.cromo,.005,[[s*.18,1.91,0],[s*.205,1.89,0],[s*.18,1.858,0],[s*.155,1.879,0]],8)
 t(M.avorio,.006,[.18,1.86,0],[.18,1.814,0])
 b(M.vetro,.128,.218,.053,.18,1.71,0,.023)
 b(M.acqua,.117,.141,.045,.18,1.679,0,.018)
 b(M.lino,.096,.071,.003,.18,1.738,.028)
 f(M.sn,.086,.016,.18,1.75,.03)
 for(let i=0;i<5;i++)b(M.petrolio,.012,.002,.003,.218,1.625+i*.019,.028)
 c(M.bianco,.014,.034,.18,1.59,0)
 c(M.vetro,.01,.067,.18,1.54,0)
 filo(M.acqua,.0035,[[.18,1.51,0],[.19,1.19,.02],[.095,.77,.1],[.28,.6,.13],[.38,.83,.2]],24)
 b(M.blu,.025,.052,.022,.19,1.23,.017,.005)
}
export function carrello_farmaci(P,M){
 let {b,c,t,f,ruota}=kit(P,M)
 for(let s of S)for(let q of S)ruota(s*.276,q*.211,.047)
 b(M.avorio,.65,.075,.53,0,.147,0,.016)
 b(M.bianco,.608,.74,.484,0,.547,0,.016)
 for(let i=0;i<5;i++){
  let y=.262+i*.143
  b(M.rosso,.566,.134,.036,0,y,.252,.009)
  b(M.cromo,.31,.017,.027,0,y+.024,.293,.007)
  for(let s of S)b(M.acciaio,.015,.017,.035,s*.143,y+.024,.278)
  b(M.lino,.084,.026,.003,-.204,y-.028,.272)
 }
 b(M.acciaio,.67,.05,.548,0,.937,0,.018)
 b(M.bianco,.626,.015,.5,0,.965,0)
 for(let s of S){
  t(M.cromo,.013,[s*.307,.955,-.236],[s*.307,1.036,-.236])
  t(M.cromo,.013,[s*.307,1.036,-.236],[s*.307,1.036,.208])
 }
 t(M.cromo,.013,[-.307,1.036,-.236],[.307,1.036,-.236])
 b(M.giallo,.145,.22,.21,.38,.652,0,.02)
 b(M.rosso,.154,.03,.219,.38,.774,0,.009)
 for(let i=0;i<3;i++){
  c(M.bianco,.034,.107,-.215+i*.084,1.025,-.13)
  c(i===1?M.rosso:M.petrolio,.031,.023,-.215+i*.084,1.09,-.13)
 }
 f(M.farmaci,.22,.041,0,.937,.276)
}
export function barella(P,M){
 let {b,t,c}=kit(P,M)
 telaio(P,M,.68,1.95,.655)
 b(M.petrolio,.636,.097,1.89,0,.748,0,.036)
 b(M.azzurro,.641,.013,1.82,0,.768,0,.006)
 b(M.lino,.5,.083,.32,0,.83,-.732,.037)
 for(let s of S){
  for(let z of [-.61,0,.61]){
   t(M.cromo,.014,[s*.332,.695,z],[s*.332,.959,z])
   c(M.acciaio,.023,.03,s*.339,.723,z,0,H)
  }
  for(let y of [.845,.958])t(M.cromo,.015,[s*.332,y,-.62],[s*.332,y,.62])
  for(let q of S)t(M.gomma,.019,[s*.259,.655,q*.946],[s*.259,.655,q*1.096])
  b(M.navy,.658,.014,.067,0,.804,s*.33)
 }
}
export function sedia_rotelle(P,M){
 let {b,c,t,ruota}=kit(P,M)
 b(M.navy,.442,.052,.416,0,.477,0,.021)
 b(M.navy,.441,.405,.045,0,.687,-.204,.02,0,-.105)
 for(let s of S){
  let x=s*.285
  for(let [r,d,m,off] of [[.297,.018,M.gomma,0],[.275,.009,M.cromo,0],[.246,.009,M.cromo,s*.038]])
   P(m,new T.TorusGeometry(r,d,8,36),x+off,.315,-.108,H)
  c(M.acciaio,.043,.082,x,.315,-.108,0,H)
  for(let i=0;i<16;i++){
   let a=i*PI/8
   t(M.cromo,.0024,[x+(i%2?.014:-.014),.315,-.108],[x,.315+.273*Math.cos(a),-.108+.273*Math.sin(a)],6)
  }
  ruota(s*.217,.275,.068)
  t(M.navy,.014,[s*.218,.16,.275],[s*.218,.494,.176])
  t(M.navy,.016,[s*.218,.3,-.13],[s*.218,.932,-.258])
  t(M.gomma,.019,[s*.218,.931,-.258],[s*.218,.931,-.393])
  t(M.cromo,.014,[s*.218,.463,.154],[s*.218,.668,.154])
  b(M.gomma,.061,.037,.39,s*.218,.67,-.011,.015)
  t(M.acciaio,.013,[s*.185,.45,.17],[s*.185,.132,.423])
  b(M.gomma,.186,.025,.162,s*.113,.13,.442,.009,0,.1)
  t(M.acciaio,.012,[s*.217,.456,.076],[-s*.217,.24,-.117])
  t(M.navy,.015,[s*.218,.316,-.108],[s*.28,.316,-.108])
 }
}
export function deambulatore(P,M){
 let {t,c,filo}=kit(P,M)
 for(let s of S){
  let x=s*.273
  filo(M.cromo,.014,[[x,.035,-.229],[x,.74,-.184],[x,.865,-.13],[x,.88,.13],[x,.74,.184],[x,.035,.229]],26)
  t(M.gomma,.023,[x,.878,-.091],[x,.878,.109])
  t(M.acciaio,.012,[x,.338,-.21],[x,.338,.21])
  for(let q of S){
   c(M.gomma,.024,.047,x,.024,q*.229)
   c(M.acciaio,.018,.052,x,.268,q*.214)
   for(let j=0;j<4;j++)c(M.gomma,.003,.03,x,.11+j*.032,q*.221,0,H,8)
  }
 }
 for(let y of [.46,.714])t(M.cromo,.015,[-.273,y,-.19],[.273,y,-.19])
}
export function tenda(P,M){
 let {b,c}=kit(P,M)
 b(M.acciaio,2.65,.042,.042,0,2.685,0,.009)
 for(let x of [-1.22,0,1.22])c(M.cromo,.009,.29,x,2.85,0)
 for(let i=0;i<=16;i++)c(M.bianco,.009,.075,-1.23+i*.15,2.629,0,0,0,9)
 function stoffa(m,y,h){
  let g=new T.PlaneGeometry(2.4,h,128,5),p=g.attributes.position
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),v=y+p.getY(i)
   p.setZ(i,.042*Math.cos((x+1.2)*PI/.075)+.006*Math.sin(v*4+x*6))
   p.setX(i,x*(1+.012*(2.59-v)))
  }
  g.computeVertexNormals();P(m,g,-.03,y,0)
 }
 stoffa(M.rete,2.43,.32);stoffa(M.tenda,1.22,2.1)
 stoffa(M.piega,2.265,.032);stoffa(M.piega,.15,.04)
}
export function lampada_scialitica(P,M){
 let {c,t,b}=kit(P,M)
 c(M.bianco,.16,.075,0,2.96,0)
 c(M.avorio,.053,.373,0,2.755,0)
 t(M.bianco,.033,[0,2.585,0],[.66,2.585,0])
 c(M.acciaio,.052,.117,.66,2.585,0)
 t(M.bianco,.028,[.66,2.54,0],[.99,2.19,.165])
 c(M.avorio,.049,.107,.99,2.185,.165)
 for(let s of S){
  t(M.acciaio,.014,[.99,2.16,.165],[.99+s*.294,2.079,.165])
  t(M.acciaio,.014,[.99+s*.294,2.079,.165],[.99+s*.294,1.949,.165])
 }
 let a=-.32
 function disco(m,r,h,x,y,z,n=32){
  c(m,r,h,.99+x,1.95+y*Math.cos(a)-z*Math.sin(a),.165+y*Math.sin(a)+z*Math.cos(a),a,0,n)
 }
 disco(M.bianco,.292,.078,0,0,0,48)
 disco(M.acciaio,.272,.016,0,-.044,0,48)
 disco(M.azzurro,.253,.012,0,-.055,0,48)
 for(let i=0;i<12;i++){
  let u=i*PI/6
  disco(M.lampada,.045,.012,.191*Math.sin(u),-.066,.191*Math.cos(u),20)
 }
 for(let i=0;i<6;i++)disco(M.lampada,.034,.014,.097*Math.sin(i*PI/3),-.067,.097*Math.cos(i*PI/3),16)
 disco(M.petrolio,.025,.14,0,-.12,0)
 disco(M.bianco,.041,.018,0,-.19,0)
}
export function letto_operatorio(P,M){
 let {b,c,t}=kit(P,M)
 b(M.acciaio,.59,.083,.98,0,.074,0,.034)
 b(M.avorio,.48,.112,.76,0,.164,0,.032)
 b(M.acciaio,.316,.377,.36,0,.385,0,.022)
 b(M.cromo,.253,.256,.298,0,.654,0,.014)
 b(M.acciaio,.518,.097,1.84,0,.788,0,.018)
 for(let [z,l] of [[-.835,.32],[-.287,.747],[.28,.35],[.718,.49]]){
  b(M.navy,.544,.092,l,0,.882,z,.027)
  b(M.petrolio,.548,.011,l-.036,0,.885,z,.005)
 }
 for(let s of S){
  t(M.cromo,.013,[s*.294,.807,-.829],[s*.294,.807,.918])
  for(let z of [-.59,.05,.615])b(M.acciaio,.07,.05,.066,s*.267,.807,z,.006)
  b(M.acciaio,.43,.036,.16,s*.481,.83,-.38,.012)
  b(M.navy,.428,.059,.158,s*.481,.872,-.38,.022)
  c(M.petrolio,.031,.032,s*.312,.803,.05,0,H)
  b(M.gomma,.106,.027,.159,s*.136,.13,.509,.009,0,-.16)
 }
}
export function armadio_farmaci(P,M){
 let {b,c,f}=kit(P,M)
 b(M.acciaio,.931,.099,.411,0,.05,0)
 b(M.avorio,.98,1.876,.037,0,1.036,-.207)
 for(let s of S)b(M.bianco,.038,1.88,.45,s*.471,1.036,0,.009)
 for(let y of [.117,.727,1.035,1.342,1.65,1.947])b(M.bianco,.938,.033,.44,0,y,0)
 for(let s of S){
  b(M.bianco,.453,.57,.036,s*.23,.423,.221,.012)
  b(M.vetro,.425,1.131,.012,s*.23,1.335,.232)
  for(let q of S)b(M.avorio,.026,1.179,.035,s*.23+q*.214,1.335,.238)
  for(let y of [.755,1.919])b(M.avorio,.451,.032,.035,s*.23,y,.238)
  for(let y of [.549,1.143])b(M.cromo,.016,.163,.027,s*.06,y,.269,.007)
 }
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
  let x=-.368+i*.121,y=.746+j*.307,h=.112+((i*3+j)%4)*.025
  b(M.lino,.096,h,.131,x,y+h/2,-.038)
  b([M.blu,M.rosso,M.verde,M.petrolio][(i+j)%4],.097,.026,.003,x,y+h*.68,.029)
  b(M.acciaio,.064,.005,.003,x,y+h*.39,.029)
 }
 b(M.bianco,.98,.088,.456,0,1.994,0,.012)
 f(M.farmaci,.36,.068,0,1.994,.23)
}
function computer(P,M,x,y,z){
 let {b,c,f,filo}=kit(P,M)
 b(M.gomma,.242,.018,.173,x,y+.01,z,.007)
 b(M.acciaio,.045,.213,.04,x,y+.11,z)
 b(M.nero,.493,.306,.042,x,y+.272,z,.012)
 b(M.petrolio,.466,.277,.005,x,y+.272,z+.022)
 f(M.pc,.355,.067,x,y+.278,z+.026)
 c(M.led,.003,.004,x+.217,y+.131,z+.023,H,0,8)
 b(M.gomma,.383,.017,.132,x,y+.011,z+.221,.006)
 for(let i=0;i<5;i++)b(M.acciaio,.355,.004,.014,x,y+.022,z+.173+i*.023)
 b(M.nero,.061,.032,.093,x+.262,y+.018,z+.223,.015)
 filo(M.gomma,.004,[[x+.26,y+.02,z+.19],[x+.276,y+.013,z+.09],[x+.14,y+.012,z-.052],[x,y+.143,z-.027]],12)
}
export function scrivania_medico(P,M){
 let {b,c,f}=kit(P,M)
 b(M.bianco,1.6,.055,.773,0,.748,0,.019)
 b(M.legno,1.495,.435,.035,0,.502,-.335)
 for(let s of S)b(M.avorio,.045,.716,.701,s*.747,.36,0,.009)
 b(M.avorio,.431,.65,.621,-.487,.343,0,.012)
 for(let i=0;i<3;i++){
  let y=.147+i*.207
  b(M.bianco,.411,.197,.028,-.487,y,.321,.008)
  b(M.acciaio,.162,.014,.033,-.487,y+.053,.35,.006)
 }
 computer(P,M,.142,.777,-.125)
 b(M.petrolio,.256,.024,.318,-.495,.79,.082,.008)
 b(M.lino,.233,.009,.296,-.495,.807,.082)
 c(M.acciaio,.042,.113,-.637,.832,-.239)
 for(let i=0;i<5;i++)c(i%2?M.navy:M.blu,.004,.171,-.658+i*.011,.86,-.24,0,(i-2)*.12,8)
}
export function panca_attesa(P,M){
 let {b,c,t}=kit(P,M)
 b(M.gomma,2.186,.078,.099,0,.349,0,.01)
 for(let s of S){
  b(M.acciaio,.067,.334,.081,s*.827,.18,0,.011)
  b(M.acciaio,.086,.041,.521,s*.827,.026,0,.012)
  for(let q of S)b(M.gomma,.089,.014,.083,s*.827,.007,q*.207)
 }
 for(let i=0;i<4;i++){
  let x=(i-1.5)*.546,m=i%2?M.verde:M.sedile
  b(m,.496,.073,.457,x,.435,.024,.034,0,-.035)
  b(m,.487,.401,.076,x,.688,-.212,.036,0,-.135)
  for(let s of S){
   t(M.acciaio,.013,[x+s*.219,.367,.14],[x+s*.219,.393,-.188])
   t(M.acciaio,.013,[x+s*.219,.393,-.188],[x+s*.219,.748,-.265])
   c(M.cromo,.012,.012,x+s*.212,.573,-.153,H,0,10)
  }
 }
}
export function banco_accettazione(P,M){
 let {b,c,f}=kit(P,M)
 b(M.acciaio,3.892,.111,.781,0,.056,0,.024)
 b(M.legno,3.96,.663,.833,0,.429,0,.041)
 b(M.bianco,4,.065,.917,0,.775,0,.026)
 for(let s of S){
  b(M.bianco,1.111,.502,.044,s*1.414,.478,.421,.019)
  b(M.legno,.76,.274,.277,s*1.594,.943,.274,.021)
  b(M.bianco,.797,.047,.332,s*1.594,1.087,.274,.018)
  b(M.vetro,1.317,.606,.013,s*.87,1.145,.32,.005)
  for(let q of S)c(M.acciaio,.014,.151,s*.87+q*.541,.875,.32)
  let Q=(m,g,x,y,z,ry=0,rx=0,rz=0)=>P(m,g,s*.881-x,y,-.057-z,ry+PI,rx,rz)
  computer(Q,M,0,.809,0)
 }
 b(M.petrolio,1.35,.279,.033,0,.478,.435,.015)
 f(M.acc,1.276,.239,0,.478,.453)
}
export function distributore_numeri(P,M){
 let {b,c,f}=kit(P,M)
 c(M.acciaio,.243,.047,0,.024,0,0,0,36)
 b(M.avorio,.15,1.015,.116,0,.54,0,.024)
 b(M.bianco,.405,.488,.214,0,1.246,0,.045)
 b(M.petrolio,.365,.298,.019,0,1.307,.109,.009)
 f(M.ticket,.337,.063,0,1.399,.121)
 f(M.numero,.289,.084,0,1.303,.121)
 c(M.led,.039,.017,0,1.203,.126,H,0,24)
 b(M.nero,.208,.024,.029,0,1.094,.109,.009)
 b(M.lino,.134,.091,.004,0,1.061,.146,0,0,-.52)
}
export function defibrillatore(P,M){
 let {b,c,f,filo}=kit(P,M)
 b(M.giallo,.416,.296,.214,0,.16,0,.039)
 b(M.gomma,.426,.046,.221,0,.032,0,.018)
 b(M.avorio,.375,.235,.026,0,.167,.105,.012)
 b(M.nero,.239,.168,.012,-.052,.181,.123,.006)
 f(M.ecg,.225,.151,-.052,.181,.131)
 for(let i=0;i<3;i++)c([M.led,M.giallo,M.rosso][i],.023,.014,.127,.234-i*.064,.126,H,0,20)
 f(M.dea,.202,.038,-.049,.069,.132)
 b(M.gomma,.231,.031,.039,0,.37,0,.014)
 for(let s of S){
  b(M.gomma,.033,.088,.039,s*.101,.331,0,.012)
  b(M.acciaio,.051,.157,.109,s*.225,.169,0,.017)
  b(M.gomma,.034,.113,.046,s*.258,.173,0,.014)
  filo(M.gomma,.005,[[s*.195,.24,-.061],[s*.274,.284,-.085],[s*.304,.112,-.057],[s*.249,.087,0]],14)
 }
}
export function lavandino(P,M){
 let {b,c,t,filo}=kit(P,M)
 b(M.bianco,.68,.175,.094,0,.82,-.203,.027)
 b(M.bianco,.68,.111,.087,0,.838,.215,.024)
 for(let s of S)b(M.bianco,.087,.127,.383,s*.296,.828,.012,.029)
 b(M.avorio,.562,.061,.408,0,.754,0,.027)
 c(M.acciaio,.037,.007,0,.788,.015,0,0,24)
 c(M.gomma,.022,.008,0,.79,.015)
 c(M.cromo,.029,.116,0,.962,-.193)
 filo(M.cromo,.016,[[0,.99,-.193],[0,1.074,-.173],[0,1.086,-.043],[0,1.05,.006]],16)
 t(M.cromo,.012,[0,1.013,-.19],[.107,1.043,-.19])
 filo(M.avorio,.034,[[0,.741,0],[0,.514,0],[0,.463,-.087],[0,.556,-.151],[0,.557,-.25]],16)
 b(M.bianco,.122,.201,.081,.224,1.153,-.211,.022)
 b(M.blu,.044,.085,.008,.224,1.155,-.168,.004)
 c(M.acciaio,.014,.033,.224,1.042,-.193)
}
export function cartello(P,M,text='↑  Triage',color=0x35687f){
 let {b,f}=kit(P,M),col='#'+new T.Color(color).getHexString()
 b(M.acciaio,1.42,.285,.047,0,2.282,0,.012)
 b(M.bianco,1.397,.264,.051,0,2.282,0,.009)
 let map=tex(1024,192,c=>{
  c.fillStyle='#f7f8f5';c.fillRect(0,0,1024,192)
  c.fillStyle=col;c.fillRect(0,0,24,192);c.fillRect(854,0,170,192)
  c.fillStyle='#ffffff';c.fillRect(923,44,32,104);c.fillRect(887,80,104,32)
  let a=String(text).split('\n'),h=176/a.length
  c.textBaseline='middle';c.font=`600 ${Math.min(83,h*.7)}px Arial`
  a.forEach((v,i)=>{
   c.fillStyle='#23343c';c.fillText(v,52,8+h*(i+.5),779)
   if(i){c.fillStyle='#b9c9ce';c.fillRect(34,8+h*i,810,2)}
  })
 })
 f(std(0xffffff,.56,0,{map}),1.385,.259,0,2.282,.027)
}
export function porta_doppia(P,M){
 let {b}=kit(P,M),out={}
 for(let s of S)b(M.acciaio,.086,2.323,.178,s*.957,1.162,0,.009)
 b(M.acciaio,2,.095,.178,0,2.354,0,.009)
 b(M.gomma,1.835,.012,.135,0,.006,0)
 for(let s of S){
  let [part,Q]=mobile([s*.91,0,0]),k=kit(Q,M),x=s*.455
  out[s<0?'anta1':'anta2']=part
  // Foro passante con doppia ghiera e vetro.
  let sh=new T.Shape()
  sh.moveTo(-.45,0);sh.lineTo(.45,0);sh.lineTo(.45,2.28);sh.lineTo(-.45,2.28);sh.closePath()
  let foro=new T.Path();foro.absarc(0,1.476,.165,0,PI*2,true);sh.holes.push(foro)
  let g=new T.ExtrudeGeometry(sh,{depth:.054,bevelEnabled:false,curveSegments:26})
  Q(M.azzurro,g,x,.017,-.027)
  k.c(M.vetro,.164,.009,x,1.493,0,H,0,48)
  k.b(M.gomma,.012,2.272,.057,s*.009,1.155,0)
  for(let q of S){
   Q(M.acciaio,new T.TorusGeometry(.166,.018,8,48),x,1.493,q*.028)
   k.b(M.acciaio,.877,.231,.012,x,.16,q*.033,.005)
   k.b(M.bianco,.862,.114,.019,x,.964,q*.037,.008)
   k.b(M.cromo,.029,.321,.029,s*.112,1.054,q*.094,.013)
   for(let y of [.919,1.189])k.c(M.acciaio,.016,.068,s*.112,y,q*.061,H)
   for(let i=0;i<6;i++){
    let a=i*PI/3
    k.c(M.cromo,.004,.007,x+.166*Math.cos(a),1.493+.166*Math.sin(a),q*.047,H,0,8)
   }
  }
  for(let y of [.244,1.145,2.051])k.c(M.acciaio,.016,.123,s*.91,y,.032)
 }
 return out
}
export function radiografie(P,M){
 let {b,c,f}=kit(P,M)
 b(M.avorio,1.087,.61,.087,0,1.573,0,.022)
 b(M.acciaio,1.048,.553,.025,0,1.59,.047,.01)
 b(M.lampada,1.014,.516,.012,0,1.59,.063,.005)
 f(M.rx,1,.5,0,1.59,.071)
 for(let s of S)b(M.acciaio,.145,.025,.018,s*.249,1.838,.079,.006)
 c(M.led,.007,.009,.486,1.298,.047,H)
 b(M.gomma,.041,.021,.012,.438,1.298,.048,.004)
 f(M.sn,.185,.035,-.417,1.299,.046)
}
