import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const pi=Math.PI,H=pi/2
const box=(P,m,w,h,d,x,y,z,r=0,a=0,b=0,c=0)=>P(m,r?rb(w,h,d,r):bx(w,h,d),x,y,z,a,b,c)
const rod=(P,m,r,h,x,y,z,a=0,b=0,c=0,n=12)=>P(m,cy(r,r,h,n),x,y,z,a,b,c)
const tube=(P,m,r,A,B,n=10)=>{
 const a=new T.Vector3(...A),b=new T.Vector3(...B),v=b.clone().sub(a)
 const g=cy(r,r,v.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
 P(m,g,...a.lerp(b,.5).toArray())
}
const mov=()=>{const pieces=[];return [((m,g,x,y,z,a=0,b=0,c=0)=>pieces.push([m,g,x,y,z,a,b,c])),{nastro:{pivot:[0,0,0],pieces}}]}
const mapmat=(map,lit=false)=>std(0xffffff,.53,.04,lit?{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.42}:{map})
const label=(s,bg='#111b26',fg='#ffffff',ratio=4)=>{
 const w=512,h=Math.max(64,Math.round(w/ratio))
 return mapmat(tex(w,h,c=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
  c.font=`600 ${Math.floor(h*.64)}px Arial,sans-serif`
  c.fillText(s,w/2,h*.53,w*.91)
 }))
}
const sign=(P,s,w,h,x,y,z,bg,fg,a=0)=>P(label(s,bg,fg,w/h),pl(w,h),x,y,z,a)
const wheel=(P,M,x,y,z,r=.1,d=.055)=>{
 rod(P,M.gomma,r,d,x,y,z,0,H,0,16)
 rod(P,M.acciaio,r*.54,d+.008,x,y,z,0,H)
 rod(P,M.scuro,r*.24,d+.014,x,y,z,0,H,0,8)
}
const foot=(P,M,x,z,h)=>{
 rod(P,M.acciaio,.032,h,x,h/2,z)
 rod(P,M.gomma,.055,.025,x,.013,z)
}

export function materiali(){
 const s=std
 return {
  bianco:s(0xe4e7e6,.38,.16),avorio:s(0xf1eee4,.46,.08),
  acciaio:s(0xabb5bb,.29,.82),cromo:s(0xd0d8dd,.2,.9),
  alluminio:s(0x88969f,.41,.69),scuro:s(0x293540,.4,.52),
  nero:s(0x11161a,.39,.19),gomma:s(0x202327,.85,.01),
  nastro:s(0x353a3e,.76,.08),pelle:s(0x202128,.56,.03),
  cucitura:s(0x51535b,.71,.04),blu:s(0x155382,.36,.25),
  azzurro:s(0x208ab2,.33,.31),giallo:s(0xffbf17,.38,.23),
  rosso:s(0xb72d31,.43,.21),arancio:s(0xe96c21,.42,.18),
  verde:s(0x287967,.46,.19),viola:s(0x695288,.43,.19),
  cemento:s(0xbcbeb9,.82,.02),
  vetro:s(0x82b6c8,.13,.24,{transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}),
  cabina:s(0x285064,.19,.53,{envMapIntensity:1.6}),
  led:s(0x94ffd0,.24,.1,{emissive:0x26ff90,emissiveIntensity:1.9}),
  stop:s(0xff3830,.27,.12,{emissive:0xff1608,emissiveIntensity:1.6}),
  luce:s(0xfff9df,.19,.06,{emissive:0xffedc4,emissiveIntensity:3.2}),
  schermo:mapmat(tex(512,320,c=>{
   c.fillStyle='#102b43';c.fillRect(0,0,512,320)
   c.fillStyle='#167ead';c.fillRect(0,0,512,58)
   c.fillStyle='white';c.font='bold 30px Arial';c.fillText('CHECK-IN',22,39)
   c.font='18px monospace'
   for(let i=0;i<6;i++){
    c.fillStyle=i===2?'#60efbd':'#b8daed'
    c.fillText(['VOLO     RV 104','ROMA     FCO','STATO    APERTO','POSTO    18 A','BAGAGLI  01','PESO     18.4 kg'][i],24,96+37*i)
    c.fillRect(300,85+37*i,80+(i*31)%110,5)
   }
  }),true)
 }
}

// Banco e bilancia con tappeto a doghe
function monitor(P,M,x,y,z,a=0){
 box(P,M.scuro,.22,.022,.15,x,y+.011,z,.009,a)
 rod(P,M.alluminio,.022,.19,x,y+.11,z)
 box(P,M.nero,.47,.29,.045,x,y+.31,z,.014,a)
 P(M.schermo,pl(.435,.253),x+Math.sin(a)*.024,y+.31,z+Math.cos(a)*.024,a)
 tube(P,M.gomma,.006,[x,y+.25,z-.02],[x+.08,y+.015,z-.12])
}
export function checkin(P,M){
 const [Q,R]=mov()
 box(P,M.scuro,1.52,.12,.76,-.47,.06,0,.025)
 box(P,M.bianco,1.6,.96,.8,-.47,.58,0,.035)
 box(P,M.blu,1.53,.61,.025,-.47,.63,.405,.012)
 box(P,M.alluminio,1.7,.066,.93,-.47,1.09,0,.023)
 box(P,M.avorio,1.68,.024,.91,-.47,1.133,0,.01)
 sign(P,'CHECK-IN',1.05,.23,-.47,.69,.42,'#155382')
 box(P,M.azzurro,1.48,.018,.014,-.47,.39,.423)
 monitor(P,M,-.66,1.146,-.12,pi)
 box(P,M.scuro,.31,.16,.24,.035,1.225,-.13,.018)
 box(P,M.nero,.25,.016,.08,.035,1.308,-.13)
 box(P,M.avorio,.19,.008,.15,.035,1.322,-.07,0,0,-.12)
 const x=.86
 box(P,M.alluminio,.95,.27,2.4,x,.155,-.41,.03)
 box(P,M.nero,.8,.046,2.31,x,.302,-.41)
 for(let i=0;i<23;i++)box(Q,M.nastro,.765,.021,.096,x,.331,.69-i*.1)
 for(const k of [-1,1]){
  box(P,M.acciaio,.071,.12,2.42,x+k*.433,.33,-.41,.014)
  for(const z of [-1.47,.65])rod(P,M.scuro,.014,.006,x+k*.433,.393,z)
 }
 for(const z of [-1.53,.715])rod(P,M.gomma,.05,.77,x,.29,z,0,0,H)
 box(P,M.scuro,.47,.15,.035,x,.167,.801,.012)
 sign(P,'18.4 kg',.405,.105,x,.17,.821,'#0d191b','#73ffbe')
 rod(P,M.acciaio,.028,1.52,-1.15,1.89,-.32)
 box(P,M.blu,.69,.49,.07,-1.15,2.53,-.32,.022)
 sign(P,'RV',.62,.42,-1.15,2.53,-.282,'#155382')
 return R
}

// Fondo, palette indipendenti e cerniere del tabellone
export function board(rows){
 rows=rows||[
  ['06:15','AZ 204','ROMA FIUMICINO','A1','IMBARCO'],
  ['06:40','LH 231','MONACO','B04','APERTO'],
  ['07:05','AF 118','PARIGI CDG','A08','IN ORARIO'],
  ['07:20','BA 561','LONDRA','C02','IN ORARIO'],
  ['07:45','VY 633','BARCELLONA','A06','RITARDO'],
  ['08:10','KL 162','AMSTERDAM','B12','IN ORARIO'],
  ['08:35','AZ 952','MILANO LINATE','A02','IN ORARIO'],
  ['09:00','IB 321','MADRID','B07','IN ORARIO']
 ]
 return tex(2048,768,c=>{
  c.fillStyle='#0a1015';c.fillRect(0,0,2048,768)
  c.fillStyle='#ffc72c';c.fillRect(0,0,2048,88)
  c.fillStyle='#111920';c.font='bold 57px Arial';c.fillText('✈  Partenze',35,64)
  c.font='32px Arial';c.fillText('DEPARTURES',450,60)
  const X=[27,269,604,1405,1603],N=[5,7,18,4,10]
  c.font='bold 25px Arial';c.fillStyle='#e2b23e'
  ;['ORA','VOLO','DESTINAZIONE','GATE','STATO'].forEach((s,i)=>c.fillText(s,X[i],129))
  const dy=608/Math.max(1,rows.length)
  rows.forEach((row,i)=>{
   const y=147+i*dy,h=dy-6
   const values=Array.isArray(row)?row:[row.ora,row.volo,row.destinazione,row.gate,row.stato]
   N.forEach((n,j)=>{
    const s=String(values[j]??'').toUpperCase(),w=(j===4?2026-X[j]:X[j+1]-X[j]-20)/n
    for(let k=0;k<n;k++){
     const x=X[j]+k*w
     c.fillStyle='#293038';c.fillRect(x,y,w-3,h/2)
     c.fillStyle='#20262e';c.fillRect(x,y+h/2,w-3,h/2)
     c.fillStyle=j===0||j===3?'#ffcd55':j===4&&s.includes('RITARDO')?'#ff804e':j===4&&s==='IMBARCO'?'#75e4a4':'#edf0e9'
     c.font=`bold ${Math.min(h*.78,w*1.35)}px monospace`
     c.textAlign='center';c.textBaseline='middle'
     c.fillText(s[k]||' ',x+(w-3)/2,y+h*.54,w-5)
     c.fillStyle='#080b10';c.fillRect(x,y+h/2,w-3,2)
     c.fillStyle='#59616a';c.fillRect(x,y+h/2-3,2,7)
    }
   })
  })
 })
}
export function tabellone(P,M,rows){
 box(P,M.scuro,6,2.36,.22,0,2.92,0,.045)
 box(P,M.nero,5.91,2.27,.04,0,2.92,.116,.018)
 P(mapmat(board(rows),true),pl(5.84,2.19),0,2.92,.139)
 for(const k of [-1,1]){
  box(P,M.alluminio,.13,1.84,.17,k*2.35,.92,0,.015)
  box(P,M.scuro,.55,.055,.81,k*2.35,.028,0,.018)
  for(const z of [-.3,.3])rod(P,M.acciaio,.025,.014,k*2.35,.062,z,0,0,0,6)
  for(const y of [1.79,4.05])rod(P,M.acciaio,.015,.012,k*2.95,y,.113,0,H,0,8)
 }
}

export function varco(P,M){
 for(const k of [-1,1]){
  const x=k*.495
  box(P,M.scuro,.21,.072,.77,x,.036,0,.018)
  box(P,M.bianco,.145,2.19,.58,x,1.15,0,.035)
  box(P,M.alluminio,.015,2.02,.52,x-k*.073,1.13,0)
  box(P,M.blu,.085,1.92,.015,x,1.115,.292,.007)
  for(let i=0;i<16;i++)box(P,i===12?M.led:M.cabina,.044,.077,.009,x,.25+i*.115,.303)
  for(const y of [.13,2.12])rod(P,M.acciaio,.012,.014,x,y,.294,0,H,0,8)
 }
 box(P,M.bianco,1.14,.24,.6,0,2.27,0,.035)
 box(P,M.scuro,.86,.15,.025,0,2.27,.304,.011)
 sign(P,'CONTROLLO',.56,.105,-.06,2.27,.32)
 rod(P,M.led,.038,.012,.336,2.27,.323,0,H)
 box(P,M.gomma,.84,.014,.58,0,.007,0)
}

export function radiogeni(P,M){
 const [Q,R]=mov()
 for(const k of [-1,1]){
  for(const z of [-1.74,1.74,-.65,.65])foot(P,M,k*.49,z,.71)
  box(P,M.acciaio,.075,.15,4.18,k*.531,.735,0,.012)
 }
 box(P,M.scuro,1.16,.49,1.48,0,.419,0,.032)
 box(P,M.blu,1.27,.25,1.61,0,1.655,0,.04)
 for(const k of [-1,1]){
  box(P,M.bianco,.18,.89,1.6,k*.545,1.155,0,.028)
  box(P,M.blu,.025,.56,1.2,k*.64,1.18,0)
  for(let i=0;i<11;i++)box(P,M.gomma,.083,.696,.027,(i-5)*.082,1.176,k*.742,0,0,(i%3-1)*.025)
  for(let i=0;i<12;i++)rod(P,M.acciaio,.043,.982,0,.765,k*(.843+i*.106),0,0,H,12)
 }
 box(Q,M.nastro,.965,.042,1.61,0,.789,0)
 for(let i=0;i<2;i++){
  const z=1.18+i*.56
  box(Q,M.alluminio,.72,.027,.49,0,.827,z,.012)
  for(const k of [-1,1]){
   box(Q,M.alluminio,.025,.105,.49,k*.348,.878,z,.008)
   box(Q,M.alluminio,.674,.105,.025,0,.878,z+k*.232,.008)
  }
 }
 sign(P,'RAGGI X',.62,.14,0,1.66,.809,'#155382')
 box(P,M.giallo,.22,.15,.014,-.484,1.65,.811)
 sign(P,'☢',.14,.137,-.484,1.65,.82,'#ffbf17','#191e21')
 rod(P,M.stop,.065,.09,.46,1.825,.54)
 rod(P,M.giallo,.054,.04,.555,1.22,.818,0,H)
 rod(P,M.rosso,.035,.057,.555,1.22,.847,0,H)
 return R
}

export function sedute(P,M){
 box(P,M.alluminio,3.04,.105,.12,0,.343,0,.017)
 for(const x of [-1.17,1.17]){
  box(P,M.acciaio,.115,.33,.11,x,.18,0,.016)
  box(P,M.acciaio,.135,.048,.67,x,.041,0,.018)
  for(const z of [-.267,.267])box(P,M.gomma,.12,.025,.103,x,.013,z,.008)
 }
 for(let i=-2;i<=2;i++){
  const x=i*.608
  box(P,M.acciaio,.57,.047,.5,x,.409,.018,.02)
  box(P,M.pelle,.548,.084,.473,x,.469,.027,.038)
  box(P,M.acciaio,.569,.55,.052,x,.708,-.275,.024,0,-.19)
  box(P,M.pelle,.545,.516,.086,x,.713,-.232,.039,0,-.19)
  for(const k of [-1,1]){
   box(P,M.cucitura,.004,.004,.38,x+k*.233,.512,.027)
   box(P,M.cucitura,.004,.429,.004,x+k*.231,.719,-.187,0,0,-.19)
  }
  box(P,M.cucitura,.455,.004,.004,x,.506,.218)
 }
 for(let i=0;i<=5;i++){
  const x=(i-2.5)*.608
  tube(P,M.cromo,.019,[x,.37,-.05],[x,.649,.125])
  tube(P,M.cromo,.019,[x,.649,.125],[x,.649,-.235])
  box(P,M.gomma,.057,.036,.334,x,.669,-.035,.015)
 }
}

export function gate(P,M,varco='A1'){
 box(P,M.scuro,1.39,.085,.67,0,.043,0,.02)
 box(P,M.bianco,1.48,1.01,.71,0,.575,0,.035)
 box(P,M.blu,1.41,.75,.029,0,.58,.358,.012)
 sign(P,'Imbarchi',1.13,.29,0,.63,.376,'#155382')
 box(P,M.acciaio,1.58,.055,.81,0,1.09,0,.02)
 monitor(P,M,-.29,1.119,-.116,pi)
 box(P,M.nero,.27,.11,.32,.442,1.171,.143,.024)
 box(P,M.cabina,.205,.013,.224,.442,1.23,.143,.005)
 box(P,M.stop,.174,.004,.006,.442,1.24,.15)
 box(P,M.led,.089,.012,.006,.442,1.194,.305)
 rod(P,M.acciaio,.035,1.51,-.637,1.84,-.25)
 box(P,M.scuro,.92,.6,.095,-.637,2.49,-.25,.025)
 sign(P,varco,.855,.52,-.637,2.49,-.199,'#111b26','#ffce32')
 for(const x of [1.04,1.99]){
  rod(P,M.acciaio,.061,.987,x,.494,0)
  rod(P,M.scuro,.157,.037,x,.019,0)
  rod(P,M.led,.064,.03,x,.954,0)
 }
 box(P,M.vetro,.82,.6,.025,1.514,.614,0,.01)
 box(P,M.azzurro,.81,.048,.03,1.514,.69,0)
}

// Anelli a forma di pista, estremità semicircolari
function pista(P,m,L,r1,r2,y,h,n=24){
 const v=[],idx=[]
 for(let j=0;j<2;j++)for(let i=0;i<=n;i++){
  const a=-H+j*pi+i*pi/n,x=j?-L:L
  for(const [r,t] of [[r1,0],[r2,0],[r2,h],[r1,h]])v.push(x+r*Math.cos(a),y+t,r*Math.sin(a))
 }
 const N=2*(n+1)
 for(let i=0;i<N;i++)for(let j=0;j<4;j++){
  const a=i*4+j,b=i*4+(j+1)%4,c=((i+1)%N)*4+j,d=((i+1)%N)*4+(j+1)%4
  idx.push(a,c,b,b,c,d)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx)
 const f=g.toNonIndexed();f.computeVertexNormals();P(m,f,0,0,0)
}
export function ritiro(P,M){
 const [Q,R]=mov(),L=2.95
 pista(P,M.scuro,L,.51,1.44,.025,.292)
 pista(P,M.acciaio,L,1.437,1.55,.29,.115)
 pista(P,M.alluminio,L,.48,.65,.31,.27)
 pista(P,M.gomma,L,.64,1.445,.332,.052)
 for(const k of [-1,1]){
  for(let i=0;i<35;i++)box(Q,M.nastro,2*L/35-.005,.048,.793,-L+(i+.5)*2*L/35,.407,k*1.045,0,0,k*.065)
  for(let i=0;i<27;i++){
   const a=(i+.5)*pi/27-H+(k<0?pi:0),da=pi/54-.0025
   const v=[]
   for(const t of [-da,da])for(const r of [.65,1.44])v.push(k*L+r*Math.cos(a+t),.433-(r-.65)*.065,r*Math.sin(a+t))
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals()
   Q(M.nastro,g,0,0,0)
  }
 }
 box(P,M.alluminio,L*2,.09,.98,0,.531,0)
 for(const k of [-1,1])rod(P,M.alluminio,.49,.09,k*L,.531,0,0,0,0,24)
 rod(P,M.acciaio,.042,1.54,0,1.34,0)
 box(P,M.scuro,2.14,.58,.1,0,2.15,0,.028)
 sign(P,'Ritiro bagagli  03',2.04,.43,0,2.15,.053,'#111b26','#ffcc32')
 return R
}

export function carrello(P,M){
 for(const k of [-1,1]){
  const x=k*.267
  tube(P,M.cromo,.019,[x,.181,.428],[x,.181,-.323])
  tube(P,M.cromo,.021,[x,.181,-.323],[x,1.003,-.482])
  tube(P,M.cromo,.014,[x,.181,.13],[x,.69,-.412])
  wheel(P,M,x,.088,-.292,.088)
  box(P,M.acciaio,.05,.096,.072,x,.144,-.292)
  for(const y of [.695,.839])tube(P,M.cromo,.011,[x,y,-.418],[x,y,-.084])
  for(let i=0;i<6;i++)rod(P,M.acciaio,.005,.143,x,.766,-.405+i*.062)
 }
 for(let i=0;i<8;i++)rod(P,M.acciaio,.012,.535,0,.18,-.294+i*.101,0,0,H)
 for(const y of [.695,.839])for(const z of [-.418,-.084])rod(P,M.cromo,.011,.535,0,y,z,0,0,H)
 for(let i=0;i<10;i++){
  const x=-.25+i*.0555
  rod(P,M.acciaio,.005,.143,x,.766,-.084,0,0,0,6)
  rod(P,M.acciaio,.005,.334,x,.695,-.251,0,H,0,6)
 }
 rod(P,M.gomma,.026,.594,0,1.005,-.482,0,0,H)
 rod(P,M.acciaio,.013,.49,0,.956,-.476,0,0,H)
 wheel(P,M,0,.072,.338,.072)
 rod(P,M.acciaio,.025,.096,0,.131,.338)
 box(P,M.blu,.42,.121,.015,0,.766,-.073,.006)
 sign(P,'✈',.16,.105,0,.766,-.063,'#155382')
}

export function valigie(P,M){
 const bags=[
  [-1.05,0,.42,.61,.268,M.blu],[-.512,.09,.47,.718,.32,M.rosso],
  [.039,-.04,.398,.533,.235,M.giallo],[.56,.08,.46,.679,.286,M.verde],
  [1.072,-.02,.414,.59,.274,M.viola]
 ]
 bags.forEach(([x,z,w,h,d,m],i)=>{
  const y=.063+h/2,t=.063+h
  box(P,m,w,h,d,x,y,z,.049)
  box(P,M.gomma,w+.004,h+.004,.019,x,y,z-.015,.008)
  for(const k of [-1,1]){
   for(const l of [-1,1])rod(P,M.gomma,.034,.033,x+k*(w/2-.064),.034,z+l*(d/2-.049),0,H,0,8)
   rod(P,M.acciaio,.009,i%2?.28:.091,x+k*.074,t+(i%2?.14:.045),z-.066,0,0,0,8)
  }
  box(P,M.nero,.18,.029,.035,x,t+(i%2?.28:.092),z-.066,.012)
  if(i===1||i===4){
   box(P,m,w*.82,h*.51,.054,x,y-.067,z+d/2,.024)
   box(P,M.noir||M.nero,w*.72,.012,.008,x,y+.039,z+d/2+.028)
  }else for(let j=-2;j<=2;j++)box(P,m,.022,h*.72,.019,x+j*w*.144,y,z+d/2,.009)
  box(P,M.acciaio,.075,.031,.009,x,t-.077,z+d/2+.014,.004)
  box(P,M.avorio,.062,.105,.008,x+.083,t-.048,z+d/2+.02,0,0,0,-.22)
 })
}

// Pittogrammi vettoriali su fondo antracite
export function segnaletica(P,M,text='Partenze'){
 if(typeof P==='string'){const s=P;return (p,m)=>segnaletica(p,m,s)}
 const w=3.12,h=.57
 for(const x of [-1.17,1.17]){
  rod(P,M.acciaio,.013,.86,x,3.305,0)
  rod(P,M.scuro,.053,.036,x,3.73,0)
 }
 box(P,M.nero,w,h,.107,0,2.607,0,.023)
 const t=tex(1536,256,c=>{
  const yellow='#ffcc27'
  c.fillStyle='#10151a';c.fillRect(0,0,1536,256)
  c.fillStyle=yellow;c.strokeStyle=yellow;c.lineWidth=15;c.lineCap='round';c.lineJoin='round'
  c.beginPath();c.moveTo(101,194);c.lineTo(101,62);c.moveTo(47,116);c.lineTo(101,62);c.lineTo(155,116);c.stroke()
  c.save();c.translate(298,128)
  if(/bagagl/i.test(text)){
   c.strokeRect(-29,-66,58,37);c.fillRect(-73,-39,146,101)
   c.fillStyle='#10151a';for(const x of [-43,35])c.fillRect(x,-39,8,101)
   c.fillStyle=yellow;for(const x of [-52,38])c.fillRect(x,62,14,12)
  }else if(/imbarch/i.test(text)){
   c.strokeRect(-50,-70,100,140);c.fillRect(-23,-53,48,107)
   c.fillStyle='#10151a';c.fillRect(1,-6,16,12)
  }else{
   c.rotate(/arrivi/i.test(text)?.36:-.36)
   c.beginPath()
   ;[[-79,-43],[-63,-43],[-37,-12],[-9,-12],[-39,-75],[-18,-75],[28,-12],[65,-12],[82,0],[65,12],[28,12],[-18,75],[-39,75],[-9,12],[-37,12],[-63,43],[-79,43],[-65,0]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
   c.closePath();c.fill()
  }
  c.restore();c.fillStyle=yellow;c.font='600 124px Arial,sans-serif';c.textBaseline='middle'
  c.fillText(text,441,135,1054)
 })
 const m=mapmat(t,true)
 for(const k of [-1,1])P(m,pl(3.045,.507),0,2.607,k*.055,k<0?pi:0)
}

export function finger(P,M){
 // Passerella lungo X, quota del pavimento 3,35 m
 box(P,M.alluminio,12.41,.34,2.56,-.56,3.17,0,.032)
 box(P,M.gomma,12.31,.045,2.34,-.56,3.36,0)
 box(P,M.bianco,12.48,.22,2.63,-.56,5.765,0,.04)
 for(const k of [-1,1]){
  const z=k*1.218
  box(P,M.bianco,12.42,.51,.099,-.56,3.606,z)
  box(P,M.vetro,12.27,1.802,.025,-.56,4.756,z)
  box(P,M.acciaio,12.4,.072,.095,-.56,3.899,z)
  rod(P,M.cromo,.024,12.23,-.56,4.307,k*1.115,0,0,H)
  for(let i=0;i<=10;i++){
   const x=-6.708+i*1.23
   box(P,M.alluminio,.08,2.313,.089,x,4.507,z)
   if(i<10)tube(P,M.alluminio,.032,[x,i%2?5.593:3.91,z],[x+1.23,i%2?3.91:5.593,z],8)
  }
  for(const x of [-5.64,3.76]){
   rod(P,M.scuro,.166,1.85,x,1.248,k*.82)
   rod(P,M.acciaio,.121,1.07,x,2.501,k*.82)
   rod(P,M.alluminio,.197,.09,x,2.145,k*.82)
   wheel(P,M,x,.354,k*.91,.354,.24)
  }
 }
 for(const x of [-5.64,3.76])box(P,M.scuro,.43,.27,2.01,x,.476,0,.026)
 for(let i=0;i<9;i++){
  const x=5.684+i*.145,m=i%2?M.gomma:M.scuro
  for(const k of [-1,1])box(P,m,.146,2.62,.135,x,4.512,k*(1.205+(i%2)*.048))
  box(P,m,.146,.137,2.54,x,5.755+(i%2)*.044,0)
  box(P,m,.146,.134,2.54,x,3.268,0)
 }
 for(const k of [-1,1])box(P,M.gomma,.18,2.69,.195,6.91,4.5,k*1.22,.035)
 box(P,M.gomma,.18,.18,2.58,6.91,5.77,0,.03)
 for(let i=0;i<6;i++)box(P,M.luce,.73,.027,.12,-5.7+i*2,5.633,0)
 sign(P,'Imbarchi',1.54,.35,-4.65,3.609,1.273,'#155382')
}

export function trattorino(P,M){
 // Motrice e rimorchi, marcia verso +X
 const x=2.86
 box(P,M.scuro,2.42,.244,1.22,x,.34,0,.045)
 box(P,M.giallo,2.31,.325,1.19,x,.581,0,.06)
 box(P,M.giallo,.845,.39,1.14,x+.713,.894,0,.052)
 box(P,M.nero,.048,.228,.79,x+1.142,.896,0)
 for(let i=-3;i<=3;i++)box(P,M.alluminio,.015,.174,.024,x+1.17,.897,i*.098)
 for(const k of [-1,1]){
  for(const a of [-.767,.767])wheel(P,M,x+a,.275,k*.608,.275,.165)
  rod(P,M.luce,.074,.04,x+1.163,.95,k*.468,H,H)
  box(P,M.stop,.023,.091,.16,x-1.159,.584,k*.405)
  for(const a of [-1,.269])tube(P,M.scuro,.032,[x+a,.724,k*.529],[x+a+.039,1.906,k*.529])
 }
 box(P,M.giallo,1.52,.085,1.27,x-.354,1.954,0,.029)
 box(P,M.vetro,.022,.806,1.014,x+.291,1.47,0)
 box(P,M.pelle,.47,.109,.559,x-.518,.816,0,.049)
 box(P,M.pelle,.109,.55,.56,x-.763,1.063,0,.048,0,0,.09)
 tube(P,M.scuro,.027,[x+.235,.78,0],[x-.03,1.241,0])
 P(M.gomma,new T.TorusGeometry(.164,.019,6,16),x-.03,1.241,0,0,H,.42)
 rod(P,M.arancio,.078,.115,x-.82,2.054,0)
 for(let i=0;i<2;i++){
  const a=-.068-i*2.707
  box(P,M.alluminio,2.136,.16,1.322,a,.48,0,.026)
  box(P,M.gomma,2.056,.045,1.25,a,.58,0)
  tube(P,M.scuro,.044,[a+1,.366,0],[a+1.713,.359,0])
  for(const k of [-1,1]){
   for(const l of [-1,1]){
    wheel(P,M,a+l*.705,.224,k*.618,.224,.116)
    rod(P,M.acciaio,.025,.89,a+l*1.015,1.015,k*.62)
   }
   for(const y of [.772,1.426])rod(P,M.acciaio,.023,2.03,a,y,k*.62,0,0,H)
   for(const y of [.81,1.082,1.409])rod(P,M.acciaio,.024,1.24,a+k*1.015,y,0,0,H)
   box(P,M.giallo,.32,.067,.013,a,.488,k*.667)
  }
 }
}

export function scaletta(P,M){
 const n=16,d=.282,h=.183,L=n*d,Y=n*h
 box(P,M.scuro,5.18,.19,1.77,0,.37,0,.04)
 for(const k of [-1,1]){
  for(const x of [-1.875,1.813])wheel(P,M,x,.284,k*.872,.284,.157)
  tube(P,M.alluminio,.071,[-2.615,.096,k*.785],[1.81,Y-.11,k*.785])
  tube(P,M.alluminio,.061,[-1.28,.45,k*.745],[1.787,Y-.131,k*.745])
  tube(P,M.alluminio,.069,[1.807,.45,k*.745],[1.807,Y-.115,k*.745])
  tube(P,M.alluminio,.058,[2.524,.46,k*.745],[2.524,Y-.097,k*.745])
  tube(P,M.cromo,.033,[-2.686,1.125,k*.83],[1.826,Y+1.015,k*.83])
  tube(P,M.cromo,.033,[1.826,Y+1.015,k*.83],[2.959,Y+1.015,k*.83])
  for(let i=0;i<=n;i+=2)rod(P,M.acciaio,.022,1.055,-2.686+i*d,.574+i*h,k*.83)
  rod(P,M.acciaio,.024,1.057,2.94,Y+.49,k*.83)
  box(P,M.bianco,Math.hypot(L,Y),.383,.059,-.43,Y/2+.106,k*.847,0,0,0,Math.atan2(Y,L))
  box(P,M.bianco,1.164,.402,.055,2.392,Y+.109,k*.847)
 }
 for(let i=0;i<n;i++){
  const x=-2.686+(i+.5)*d,y=(i+1)*h
  box(P,M.alluminio,d+.006,.048,1.642,x,y-.024,0)
  box(P,M.gomma,d-.048,.008,1.556,x,y+.004,0)
  box(P,M.giallo,.034,.013,1.63,x-d/2+.019,y+.004,0)
  box(P,M.bianco,.018,h-.041,1.631,x-d/2+.009,y-h/2-.021,0)
 }
 box(P,M.alluminio,1.16,.113,1.68,2.404,Y-.056,0,.014)
 box(P,M.gomma,1.09,.009,1.595,2.402,Y+.005,0)
}

export function torre(P,M){
 // Corpo in cemento, ballatoio e sala operativa
 const C=(m,rt,rb,h,y,n=32)=>P(m,cy(rt,rb,h,n),0,y,0)
 C(M.cemento,3.27,3.77,.68,.34)
 C(M.cemento,2.016,2.75,22.69,12.025)
 C(M.alluminio,2.12,2.17,.306,23.243)
 C(M.bianco,4.419,2.042,2.41,24.551)
 C(M.scuro,4.687,4.687,.236,25.839)
 C(M.bianco,3.716,3.716,.855,26.357)
 C(M.cabina,4.48,3.715,2.706,28.125,24)
 C(M.scuro,4.689,4.689,.202,29.52)
 C(M.bianco,3.702,4.685,.57,29.9)
 C(M.alluminio,1.642,1.802,.583,30.477)
 C(M.scuro,.082,.118,1.144,31.297,12)
 C(M.stop,.119,.119,.132,31.934,12)
 for(let i=0;i<24;i++){
  const a=i*pi/12,x=Math.sin(a),z=Math.cos(a)
  tube(P,M.acciaio,.052,[x*3.732,26.75,z*3.732],[x*4.501,29.469,z*4.501],8)
  rod(P,M.acciaio,.025,.929,x*4.566,26.412,z*4.566,0,0,0,8)
  if(i%6===0)rod(P,M.stop,.082,.133,x*4.407,29.73,z*4.407)
 }
 for(const y of [26.425,26.865])P(M.acciaio,new T.TorusGeometry(4.567,.027,6,48),0,y,0,0,H)
 for(let i=0;i<7;i++){
  const y=3.77+i*2.83,r=2.75-(y-.68)*.03235
  for(const a of [0,pi]){
   box(P,M.cabina,.707,1.457,.093,Math.sin(a)*r,y,Math.cos(a)*r,0,a)
   box(P,M.alluminio,.745,.064,.147,Math.sin(a)*r,y,Math.cos(a)*r,0,a)
  }
 }
 box(P,M.scuro,1.542,2.487,.192,0,1.256,2.72,.02)
 box(P,M.alluminio,1.316,2.327,.037,0,1.18,2.829)
 box(P,M.cabina,.901,.671,.021,0,1.703,2.86)
 box(P,M.cromo,.048,.362,.063,.486,1.099,2.884,.013)
 sign(P,'TORRE',1.44,.341,0,2.774,2.764)
}

export function lucipista(P,M){
 rod(P,M.scuro,.172,.028,0,.014,0,0,0,0,24)
 rod(P,M.alluminio,.112,.037,0,.045,0,0,0,0,24)
 rod(P,M.giallo,.042,.216,0,.163,0,0,0,0,16)
 rod(P,M.scuro,.052,.037,0,.127,0)
 P(M.giallo,cy(.091,.045,.077,20),0,.292,0)
 rod(P,M.alluminio,.095,.023,0,.342,0,0,0,0,24)
 rod(P,M.luce,.068,.071,0,.389,0,0,0,0,24)
 P(M.luce,new T.SphereGeometry(.068,24,8,0,2*pi,0,H),0,.424,0)
 for(let i=0;i<4;i++){
  const a=i*H+pi/4
  rod(P,M.acciaio,.012,.012,.137*Math.cos(a),.034,.137*Math.sin(a),0,0,0,6)
 }
}
