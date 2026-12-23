import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,H=PI/2
const acc='#b9c3c8',rosso='#bd2428',crema='#fff1cb',nero='#202126'
const scat=(P,m,w,h,d,x,y,z,r=0,a=0,b=0,c=0)=>P(m,r?rb(w,h,d,r):bx(w,h,d),x,y,z,a,b,c)
const cil=(P,m,r,h,x,y,z,n=16,b=0,c=0,r2=r)=>P(m,cy(r,r2,h,n),x,y,z,0,b,c)
const piano=(P,m,w,h,x,y,z,a=0)=>P(m,pl(w,h),x,y,z,0,a)
function parte(pivot){
 const pieces=[]
 return [{pivot,pieces},(m,g,x,y,z,a=0,b=0,c=0)=>pieces.push([m,g,x,y,z,a,b,c])]
}

// Tubi sagomati e raccordi
function tubo(P,m,r,pts,n=10){
 const v=pts.map(p=>new T.Vector3(...p))
 const curva=new T.CatmullRomCurve3(v,false,'centripetal')
 P(m,new T.TubeGeometry(curva,n,r,6,false),0,0,0)
}
function bulloni(P,M,x,y,z,w,h){
 for(const i of [-1,1])for(const j of [-1,1])
  cil(P,M.cromo,.007,.004,x+i*w/2,y+j*h/2,z,8,H)
}
function piedi(P,M,w,d,h=.14){
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=i*(w/2-.065),z=j*(d/2-.065)
  cil(P,M.acciaio,.027,h-.025,x,(h+.025)/2,z,12)
  cil(P,M.gomma,.034,.025,x,.0125,z,12)
 }
}
function mobile(P,M,w,d,h=.9){
 piedi(P,M,w,d)
 scat(P,M.acciaio,w,h-.18,d,0,(h-.04+.14)/2,0,.015)
 scat(P,M.cromo,w+.022,.045,d+.025,0,h-.0225,0,.01)
 for(const i of [-1,1]){
  const x=i*w*.246
  scat(P,M.scuro,w*.48,h-.28,.014,x,(h-.08+.16)/2,d/2+.001)
  scat(P,M.acciaio,w*.48-.009,h-.292,.017,x,(h-.08+.16)/2,d/2+.006)
  scat(P,M.cromo,.14,.018,.03,x,h-.14,d/2+.028,.006)
 }
}
function grafica(w,h,draw,luce=0){
 const map=tex(w,h,c=>{
  c.clearRect(0,0,w,h)
  c.textBaseline='middle'
  c.textAlign='center'
  draw(c,w,h)
 })
 return std('#ffffff',.43,0,{map,...(luce?{emissive:0xffffff,emissiveMap:map,emissiveIntensity:luce}:{})})
}
function scritta(t,bg,fg=crema,size=58){
 return grafica(512,128,(c,w,h)=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.fillStyle=fg;c.font=`900 ${size}px Arial`
  c.fillText(t,w/2,h/2+2,w-24)
 })
}
function marchio(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s)
 c.fillStyle=crema
 c.beginPath();c.arc(0,-8,40,PI,2*PI);c.fill()
 c.fillRect(-40,0,80,7)
 c.beginPath();c.roundRect(-40,14,80,14,7);c.fill()
 c.fillStyle='#edb441'
 for(const [a,b] of [[-18,-26],[0,-34],[17,-23]]){
  c.beginPath();c.ellipse(a,b,4,2,-.4,0,2*PI);c.fill()
 }
 c.restore()
}
function menu(k){
 const dati=[
  ['I PANINI',['Riviera Classic','8,50'],['Doppio Porto','11,00'],['Chicken Club','9,00'],['Verde Riviera','8,00']],
  ['I MENU',['Classic + patate','12,00'],['Doppio + patate','14,50'],['Chicken + patate','12,50'],['Menu junior','7,50']],
  ['SFIZI E BIBITE',['Patatine dorate','3,50'],['Anelli di cipolla','4,00'],['Bibita media','2,50'],['Milkshake','4,50']]
 ][k]
 return grafica(1024,576,(c,w,h)=>{
  c.fillStyle='#17282a';c.fillRect(0,0,w,h)
  c.fillStyle=rosso;c.fillRect(0,0,w,124)
  marchio(c,72,69,.9)
  c.fillStyle=crema;c.textAlign='left';c.font='900 48px Arial'
  c.fillText('BURGER RIVIERA',133,63)
  c.fillStyle='#ffcb56';c.font='900 53px Arial';c.fillText(dati[0],42,177)
  c.textAlign='right';c.font='bold 30px Arial';c.fillText('PREZZI IN CR',980,179)
  for(let i=1;i<5;i++){
   const y=160+i*87
   c.fillStyle='#354547';c.fillRect(42,y+39,940,2)
   c.textAlign='left';c.fillStyle=crema;c.font='bold 43px Arial'
   c.fillText(dati[i][0],44,y,670)
   c.textAlign='right';c.fillStyle='#ffcc59';c.font='900 43px Arial'
   c.fillText(dati[i][1]+' CR',980,y)
  }
 },.62)
}
export function materiali(){
 const M={
  acciaio:std(acc,.3,.76),cromo:std('#e0e6ea',.19,.88),
  scuro:std('#535b60',.38,.67),ferro:std('#36373a',.67,.54),
  nero:std(nero,.35,.15),gomma:std('#19191b',.86,0),
  bianco:std('#f5f2e9',.48,.04),rosso:std(rosso,.35,.12),
  pelle:std('#b61f2c',.48,.03),bordo:std('#751421',.48,.06),
  panna:std(crema,.56,0),carta:std('#f1e7d2',.86,0,{side:T.DoubleSide}),
  pane:std('#da8a37',.74,0),crosta:std('#ac5624',.77,0),
  carne:std('#62321f',.88,0),griglia:std('#321d17',.9,0),
  verde:std('#75a936',.72,0),insalata:std('#a4c947',.7,0),
  formaggio:std('#ffb622',.55,0),pomodoro:std('#d73928',.55,0),
  patata:std('#f6b942',.67,0),dorata:std('#e69a27',.72,0),
  legno:std('#b87c49',.58,0),vetro:std('#b8dbdf',.12,.1,{transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),
  olio:std('#c58419',.18,.18,{transparent:true,opacity:.91}),
  bolla:std('#ffdc78',.18,.05,{transparent:true,opacity:.75}),
  getto:std('#693219',.15,0,{transparent:true,opacity:.8,depthWrite:false}),
  luce:std('#fff1bd',.25,0,{emissive:0xffbd62,emissiveIntensity:2.1}),
  led:std('#77e78c',.25,0,{emissive:0x42db64,emissiveIntensity:1.1}),
  spia:std('#ff7739',.28,0,{emissive:0xff4212,emissiveIntensity:1.2}),
  logo:scritta('BURGER RIVIERA',rosso),rifiuti:scritta('RIFIUTI',nero),
  vassoi:scritta('VASSOI',rosso),ritiro:scritta('RITIRO ORDINI',rosso),
  ordine:scritta('ORDINA QUI',rosso),pagamento:scritta('PAGA QUI',nero),
  caldo:scritta('ATTENZIONE  •  CALDO','#e8af31',nero,37),
  bevande:['COLA','ZERO','LIMONE','ARANCIA','TÈ','ACQUA'].map((t,i)=>scritta(t,[rosso,nero,'#488842','#dc7026','#8b4630','#267db5'][i],crema,72)),
  menu:[0,1,2].map(menu)
 }
 M.schermo=grafica(600,960,(c,w,h)=>{
  c.fillStyle=crema;c.fillRect(0,0,w,h)
  c.fillStyle=rosso;c.fillRect(0,0,w,222)
  marchio(c,300,75,1.15)
  c.font='900 50px Arial';c.fillStyle=crema;c.fillText('BURGER RIVIERA',300,170)
  c.fillStyle=nero;c.font='900 44px Arial';c.fillText('Cosa ti va oggi?',300,287)
  c.fillStyle='#e3a23e';c.beginPath();c.arc(300,505,159,PI,2*PI);c.fill()
  c.fillStyle='#76a844';c.fillRect(135,505,330,24)
  c.fillStyle='#65301e';c.fillRect(143,529,314,55)
  c.fillStyle='#f7b92c';c.fillRect(135,584,330,16)
  c.fillStyle='#db8c35';c.fillRect(144,600,312,43)
  c.fillStyle=nero;c.font='bold 36px Arial';c.fillText('Riviera Classic',300,697)
  c.fillText('8,50 CR',300,748)
  c.fillStyle=rosso;c.beginPath();c.roundRect(45,806,510,108,30);c.fill()
  c.fillStyle=crema;c.font='900 40px Arial';c.fillText('TOCCA PER INIZIARE',300,861,475)
 },.5)
 M.tovaglia=grafica(512,320,(c,w,h)=>{
  c.fillStyle='#f8efd9';c.fillRect(0,0,w,h)
  c.fillStyle='#e8b8a5'
  for(let i=0;i<16;i++)for(let j=0;j<10;j++)
   if((i+j)%2===0)c.fillRect(i*32,j*32,32,32)
  c.fillStyle=rosso;c.fillRect(90,125,332,70)
  c.fillStyle=crema;c.font='900 30px Arial';c.fillText('BURGER RIVIERA',256,160)
 })
 return M
}

// Pane, farcitura e frittura
function cupola(P,M,x,y,z,r=.061){
 const g=new T.SphereGeometry(r,16,6,0,2*PI,0,H)
 g.scale(1,.62,1);P(M.pane,g,x,y,z)
 cil(P,M.pane,r,.009,x,y-.004,z,16)
 for(let i=0;i<6;i++){
  const a=i*2.4,s=r*(.22+.1*i)
  scat(P,M.panna,.006,.0016,.0025,x+Math.cos(a)*s,y+.62*Math.sqrt(r*r-s*s),z+Math.sin(a)*s,0,a)
 }
}
function burger(P,M,x,y,z){
 cil(P,M.pane,.06,.021,x,y+.0105,z,20)
 cil(P,M.verde,.064,.009,x,y+.025,z,12)
 cil(P,M.carne,.06,.02,x,y+.038,z,20)
 scat(P,M.formaggio,.104,.005,.104,x,y+.049,z,0,.32)
 cil(P,M.pomodoro,.051,.008,x,y+.055,z,16)
 cupola(P,M,x,y+.065,z)
}
function fritti(P,M,x,y,z,n=18){
 for(let i=0;i<n;i++){
  const a=i*2.399,r=.041*Math.sqrt((i+.5)/n)
  scat(P,i%3?M.patata:M.dorata,.009,.075+.016*Math.sin(i*7),.009,
   x+Math.cos(a)*r,y+.008*Math.cos(i*3),z+Math.sin(a)*r*.65,0,a,.2*Math.sin(i),.27*Math.cos(i))
 }
}
function comando(P,M,x,y,z){
 cil(P,M.nero,.029,.026,x,y,z,16,H)
 cil(P,M.scuro,.023,.013,x,y,z+.016,16,H)
 scat(P,M.bianco,.003,.013,.003,x,y+.012,z+.024)
 cil(P,M.spia,.005,.005,x+.046,y+.006,z,8,H)
}

export function piastra(P,M){
 mobile(P,M,1.6,.79,.87)
 scat(P,M.ferro,1.56,.035,.735,0,.889,-.005,.009)
 scat(P,M.acciaio,1.6,.17,.025,0,.97,-.385,.007)
 for(const i of [-1,1])scat(P,M.acciaio,.024,.115,.75,i*.788,.94,-.007,.006)
 scat(P,M.scuro,1.54,.013,.04,0,.904,.353)
 scat(P,M.nero,1.54,.105,.019,0,.799,.409,.006)
 for(let i=0;i<5;i++)comando(P,M,-.61+i*.29,.8,.433)
 piano(P,M.caldo,.19,.047,.664,.8,.42)
 // Cappa con filtri inclinati
 scat(P,M.acciaio,1.76,.18,.93,0,2.025,-.03,.025)
 scat(P,M.scuro,1.67,.015,.83,0,1.932,-.03)
 scat(P,M.acciaio,1.15,.42,.55,0,2.32,-.17,.018)
 for(let i=0;i<3;i++){
  const x=(i-1)*.54
  scat(P,M.ferro,.515,.025,.5,x,1.916,-.12,0,0,-.17)
  for(let j=0;j<8;j++)scat(P,M.acciaio,.016,.028,.48,x+(j-3.5)*.061,1.904,-.12,0,0,-.17)
 }
 for(const i of [-1,1])scat(P,M.luce,.55,.013,.055,i*.43,1.918,.286)
 bulloni(P,M,0,2.02,.437,1.65,.105)
 const out={polpette:[]}
 for(let i=0;i<6;i++){
  const x=(i%3-1)*.33,z=i<3?-.176:.133
  const [p,Q]=parte([x,.92,z])
  cil(Q,M.carne,.083,.024,x,.919,z,24)
  for(let j=-2;j<=2;j++)
   scat(Q,M.griglia,.112-.009*Math.abs(j),.0015,.004,x,.931,z+j*.022,0,.12)
  out.polpette.push(p)
 }
 const [s,Q]=parte([.591,.974,.27])
 scat(Q,M.cromo,.125,.005,.158,.591,.913,.055,.002)
 for(let i=-1;i<=1;i++)scat(Q,M.scuro,.006,.001,.079,.591+i*.024,.916,.05)
 scat(Q,M.cromo,.027,.009,.15,.591,.94,.198,0,0,-.36)
 scat(Q,M.nero,.039,.028,.185,.591,.981,.35,.009,0,-.2)
 for(const z of [.3,.397])cil(Q,M.cromo,.005,.004,.591,.998+(z-.3)*.2,z,8)
 out.spatola=s
 return out
}

export function friggitrice(P,M){
 mobile(P,M,.86,.78,.89)
 scat(P,M.acciaio,.86,.245,.105,0,.992,-.334,.012)
 scat(P,M.nero,.812,.125,.02,0,1.019,-.274,.006)
 const out={}
 for(let k=0;k<2;k++){
  const x=k?.207:-.207
  comando(P,M,x,1.025,-.249)
  scat(P,M.scuro,.384,.016,.556,x,.896,.029,.007)
  scat(P,M.olio,.359,.009,.529,x,.905,.029,.004)
  for(let i=0;i<28;i++){
   const u=Math.sin(i*17.53+k)*.154,v=Math.cos(i*7.7)*.228
   cil(P,M.bolla,.003+.004*(i%4)/3,.002,x+u,.911,.03+v,8)
  }
  const [p,Q]=parte([x,.978,.326])
  // Cestello in filo con doppio bordo
  for(const y of [.916,.997]){
   for(const j of [-1,1]){
    scat(Q,M.cromo,.005,.005,.448,x+j*.147,y,.035)
    scat(Q,M.cromo,.299,.005,.005,x,y,.035+j*.222)
   }
  }
  for(const j of [-1,1]){
   for(let i=0;i<12;i++)
    scat(Q,M.acciaio,.003,.08,.003,x+j*.147,.956,-.174+i*.038)
   for(let i=0;i<8;i++)
    scat(Q,M.acciaio,.003,.08,.003,x-.133+i*.038,.956,.035+j*.222)
   for(let i=1;i<4;i++){
    scat(Q,M.acciaio,.003,.003,.445,x+j*.147,.916+i*.02,.035)
    scat(Q,M.acciaio,.294,.003,.003,x,.916+i*.02,.035+j*.222)
   }
   tubo(Q,M.cromo,.006,[[x+j*.06,.974,.255],[x+j*.057,1.026,.298],[x+j*.013,1.04,.36]],5)
  }
  scat(Q,M.nero,.042,.034,.205,x,1.042,.445,.012)
  for(let i=0;i<38;i++)
   scat(Q,i%3?M.patata:M.dorata,.012,.013,.092,x+.112*Math.sin(i*5.2),.932+.041*(i%5)/5,.035+.164*Math.cos(i*3.1),0,i*1.7,.19*Math.sin(i),.18)
  out['cesto'+(k+1)]=p
 }
 return out
}

export function assemblaggio(P,M){
 mobile(P,M,1.75,.8,.9)
 scat(P,M.acciaio,1.75,.115,.024,0,.957,-.389,.006)
 scat(P,M.bianco,.75,.023,.55,-.439,.913,.058,.009)
 for(let i=0;i<3;i++){
  const x=-.69+i*.214
  cil(P,M.pane,.061,.021,x,.936,.17,16)
  cupola(P,M,x,.936,-.01)
 }
 for(let i=0;i<3;i++){
  const x=-.724+i*.115
  cil(P,[M.pomodoro,M.formaggio,M.panna][i],.034,.16,x,.98,-.293,16,0,0,.039)
  cil(P,M.bianco,.035,.019,x,1.068,-.293,16)
  cil(P,M.bianco,.006,.042,x,1.098,-.293,12,0,0,.018)
 }
 scat(P,M.scuro,.29,.06,.166,-.191,.936,-.276,.009)
 for(let i=0;i<12;i++){
  const g=new T.SphereGeometry(.052,8,4)
  g.scale(1,.26,.74)
  P(i%2?M.verde:M.insalata,g,-.19+.091*Math.sin(i*4),.97+.008*(i%3),-.274+.045*Math.cos(i*2),i,.2,i*.17)
 }
 // Scivolo riscaldato
 const a=.19
 scat(P,M.acciaio,.78,.035,.695,.451,1.045,0,.008,0,a)
 for(let i=0;i<4;i++)scat(P,M.cromo,.012,.083,.69,.07+i*.254,1.086,0,0,0,a)
 for(let i=0;i<6;i++){
  const x=.197+(i%3)*.254,z=i<3?-.156:.134,y=1.114-z*Math.tan(a)
  scat(P,M.carta,.178,.092,.166,x,y,z,.022,0,a)
  scat(P,M.rosso,.035,.003,.163,x,y+.047,z+.009,0,0,a)
  piano(P,M.logo,.125,.031,x,y-.015,z+.085,a)
 }
 for(const x of [.083,.816])cil(P,M.acciaio,.017,.66,x,1.23,-.324,12)
 scat(P,M.acciaio,.806,.105,.53,.45,1.537,-.078,.016)
 for(let i=0;i<3;i++){
  const x=.198+i*.252
  cil(P,M.cromo,.065,.103,x,1.441,-.038,20,0,0,.114)
  cil(P,M.luce,.103,.012,x,1.387,-.038,20)
 }
 piano(P,M.ritiro,.38,.085,.45,1.537,.189)
 return {}
}

export function bibite(P,M){
 mobile(P,M,1.04,.72,.84)
 scat(P,M.nero,.986,.78,.38,0,1.23,-.158,.032)
 scat(P,M.acciaio,.992,.298,.622,0,1.506,-.04,.025)
 scat(P,M.rosso,.954,.155,.018,0,1.563,.273,.007)
 piano(P,M.logo,.57,.131,0,1.563,.283)
 scat(P,M.scuro,.975,.041,.294,0,.866,.188,.009)
 for(let i=0;i<27;i++)scat(P,M.cromo,.012,.008,.252,-.455+i*.035,.89,.187)
 const [leva,Q]=parte([-.394,1.302,.137])
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.145+(i<3?-.032:.032)
  piano(P,M.bevande[i],.13,.061,x,1.414,.273)
  cil(P,M.nero,.034,.052,x,1.332,.184,16)
  cil(P,M.cromo,.017,.042,x,1.289,.184,16,0,0,.012)
  const R=i===0?Q:P
  scat(R,M.scuro,.015,.167,.012,x,1.222,.128,0,0,-.13)
  scat(R,M.nero,.047,.074,.02,x,1.127,.142,.006,0,-.13)
 }
 scat(P,M.scuro,.112,.155,.113,0,1.275,.141,.009)
 scat(P,M.nero,.096,.065,.01,0,1.248,.202)
 scat(P,M.cromo,.105,.023,.09,0,1.201,.176,0,0,-.25)
 cil(P,M.getto,.006,.357,-.3945,1.0895,.184,10,0,0,.008)
 tubo(P,M.gomma,.012,[[-.39,1.48,-.348],[-.44,1.29,-.39],[-.4,.95,-.39],[-.34,.845,-.34]])
 return {leva}
}

export function cassa(P,M){
 scat(P,M.scuro,.56,.045,.48,0,.0225,0,.019)
 scat(P,M.acciaio,.276,.88,.155,0,.465,-.047,.023)
 scat(P,M.rosso,.219,.8,.012,0,.45,.033,.005)
 scat(P,M.bianco,.566,.997,.139,0,1.201,0,.04)
 scat(P,M.nero,.533,.944,.022,0,1.209,.067,.028)
 piano(P,M.schermo,.484,.774,0,1.265,.079)
 piano(P,M.ordine,.35,.079,0,.802,.079)
 scat(P,M.scuro,.203,.151,.117,.145,.658,.106,.017,0,-.23)
 scat(P,M.nero,.166,.089,.012,.145,.674,.168,.005,0,-.23)
 piano(P,M.pagamento,.139,.04,.145,.683,.177,-.23)
 cil(P,M.led,.006,.005,.217,.652,.173,10,H)
 scat(P,M.nero,.154,.025,.024,-.116,.665,.079,.005)
 scat(P,M.carta,.118,.053,.003,-.116,.643,.094,0,0,-.18)
 bulloni(P,M,0,1.207,.08,.504,.909)
 tubo(P,M.gomma,.012,[[0,.18,-.126],[.07,.064,-.174],[.17,.055,-.214],[.208,.013,-.31]])
 return {}
}

export function schermo(P,M){
 for(let i=0;i<3;i++){
  const x=(i-1)*1.125
  scat(P,M.nero,1.1,.635,.066,x,.3175,0,.018)
  piano(P,M.menu[i],1.066,.6,x,.3175,.034)
  cil(P,M.led,.003,.003,x+.513,.009,.034,8,H)
  scat(P,M.scuro,.35,.226,.047,x,.319,-.055,.009)
  bulloni(P,M,x,.318,-.08,.29,.18)
 }
 return {}
}

export function vassoio(P,M){
 scat(P,M.rosso,.443,.014,.316,0,.007,0,.006)
 for(const j of [-1,1]){
  scat(P,M.bordo,.442,.021,.009,0,.019,j*.154,.004)
  scat(P,M.bordo,.009,.021,.30,j*.217,.019,0,.004)
 }
 piano(P,M.tovaglia,.413,.283,0,.0145,0,-H)
 const [panino,A]=parte([-.104,.015,.039])
 burger(A,M,-.104,.015,.039)
 // Carta ripiegata sulla metà sinistra
 scat(A,M.carta,.087,.006,.147,-.137,.019,.039,.003)
 scat(A,M.carta,.008,.075,.144,-.174,.055,.039,.003,0,0,.08)
 scat(A,M.carta,.066,.005,.142,-.146,.102,.039,.002,0,0,.28)
 for(const j of [-1,1])scat(A,M.carta,.084,.067,.005,-.137,.052,.039+j*.069,.002,0,j*.13)
 piano(A,M.logo,.073,.018,-.137,.055,.113)
 const [patatine,B]=parte([.038,.015,.048])
 scat(B,M.rosso,.098,.087,.057,.038,.0585,.048,.009)
 scat(B,M.rosso,.103,.033,.005,.038,.11,.022,.002)
 piano(B,M.logo,.089,.024,.038,.059,.077)
 fritti(B,M,.038,.115,.048,22)
 const [bicchiere,C]=parte([.145,.015,-.067])
 cil(C,M.rosso,.044,.137,.145,.0835,-.067,24,0,0,.032)
 cil(C,M.bianco,.045,.009,.145,.154,-.067,24)
 cil(C,M.bianco,.039,.006,.145,.161,-.067,24)
 cil(C,M.panna,.0035,.102,.15,.207,-.067,10,0,-.1)
 cil(C,M.rosso,.0037,.014,.154,.249,-.067,10,0,-.1)
 piano(C,M.logo,.068,.018,.145,.088,-.026)
 return {panino,patatine,bicchiere}
}

export function pattumiera(P,M){
 piedi(P,M,.686,.565,.081)
 scat(P,M.legno,.686,.824,.565,0,.493,0,.017)
 scat(P,M.bordo,.644,.77,.017,0,.492,.283,.006)
 scat(P,M.rosso,.628,.751,.022,0,.492,.292,.009)
 scat(P,M.nero,.51,.245,.014,0,.703,.308,.006)
 const [sportello,Q]=parte([0,.813,.319])
 scat(Q,M.acciaio,.49,.221,.018,0,.7025,.319,.008)
 piano(Q,M.rifiuti,.24,.059,0,.703,.329)
 cil(P,M.cromo,.01,.51,0,.817,.324,16,0,H)
 scat(P,M.cromo,.718,.043,.6,0,.926,0,.012)
 for(const j of [-1,1])scat(P,M.legno,.035,.215,.585,j*.34,1.049,0,.009)
 scat(P,M.legno,.685,.212,.026,0,1.049,-.278,.009)
 scat(P,M.rosso,.716,.036,.604,0,1.165,0,.011)
 piano(P,M.vassoi,.208,.052,0,1.061,-.263)
 cil(P,M.cromo,.013,.012,.253,.441,.31,12,H)
 bulloni(P,M,0,.704,.319,.55,.271)
 return {sportello}
}

export function divano(P,M){
 scat(P,M.nero,1.154,.093,.535,0,.0465,-.021,.014)
 scat(P,M.bordo,1.218,.245,.602,0,.205,-.015,.023)
 scat(P,M.cromo,1.223,.022,.608,0,.315,-.014,.008)
 scat(P,M.bordo,1.244,.755,.167,0,.65,-.261,.038,0,-.09)
 for(const j of [-1,1]){
  const x=j*.305
  scat(P,M.pelle,.603,.148,.539,x,.396,.044,.048)
  scat(P,M.bordo,.583,.009,.011,x,.411,.312,.004)
  scat(P,M.pelle,.603,.554,.136,x,.743,-.177,.043,0,-.115)
  for(let i=-1;i<=1;i++){
   const u=x+i*.165
   scat(P,M.bordo,.004,.438,.005,u,.744,-.107,.002,0,-.115)
   cil(P,M.bordo,.012,.008,u,.749,-.103,12,H-.115)
  }
  scat(P,M.panna,.586,.012,.014,x,.966,-.131,.005)
 }
 scat(P,M.bordo,1.224,.035,.177,0,1.017,-.231,.016)
 for(const j of [-1,1])
  scat(P,M.panna,.012,.117,.496,j*.61,.396,.04,.005)
 return {}
}
