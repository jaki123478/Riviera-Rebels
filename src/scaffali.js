import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

// RIVA MARKET — arredi modulari, fronte +Z
const verde=0x2d3235,rosso=0xc43b32,avorio=0xf5f0df,antr=0x24282b,
 acc=0xb7bcbe,nero=0x16191b,legno=0xc59561,bianco=0xfafaf5
const nomi=[
 'Spiga d’Oro','Grano Mio','Le Colline','Pasta Lina','Casa Nella','Il Mulino Verde','Girasole','Terra Buona',
 'Pomodoro Re','Orto Rosso','Nonna Lidia','La Dispensa','Basilico Mio','Sole di Puglia','Rosso Vivo','Dolce Orto',
 'Frollini Gioia','Buon Risveglio','Luna di Latte','Biscò','Miele e Grano','Le Merende','Forno Felice','Cacao Mio',
 'Fonte Chiara','Monte Blu','Arancia Viva','Frizzella','Limoneto','Vigna Serena','Frutta Più','Acqua di Luna',
 'Puro Casa','Brilla Tutto','Fresco Lino','Verde Igiene','Pulì','Goccia Blu','Neve Bianca','Lava Bene',
 'Latte Prato','Alpe Bianca','Bontà Mia','Crema Viva','Campo Latte','Mela Rossa','Birra del Porto','Tè del Sole'
]
const colori=['#174b86','#d7a127','#b72d24','#247352','#6f3926','#428b9a','#da6827','#663f78']
const tipi=['PASTA DI SEMOLA','SUGO ITALIANO','BISCOTTI','BEVANDA','CURA DELLA CASA','SAPORI ITALIANI']
function atlas(c){
 c.fillStyle='#fff';c.fillRect(0,0,2048,2048)
 for(let i=0;i<48;i++){
  const x=i%8*256,y=Math.floor(i/8)*320,k=i>>3
  c.save();c.translate(x,y)
  c.fillStyle=colori[(i*3+k)%8];c.fillRect(0,0,256,320)
  c.fillStyle='#fff5da';c.fillRect(7,8,242,304)
  c.fillStyle=colori[(i*3+k)%8];c.fillRect(12,13,232,294)
  c.fillStyle='#ffffff24'
  for(let j=-300;j<300;j+=23){
   c.beginPath();c.moveTo(12,Math.max(14,j));c.lineTo(244,Math.max(14,Math.min(306,j+180)));c.strokeStyle='#ffffff16';c.stroke()
  }
  c.fillStyle='#ffedbc';c.beginPath();c.ellipse(128,96,109,66,0,0,7);c.fill()
  c.textAlign='center';c.fillStyle='#352a21';c.font='bold italic 33px Georgia'
  const a=nomi[i].split(' '),m=Math.ceil(a.length/2)
  if(a.length===1)c.fillText(nomi[i],128,105,192)
  else{c.fillText(a.slice(0,m).join(' '),128,88,182);c.fillText(a.slice(m).join(' '),128,122,176)}
  c.fillStyle='#fff';c.font='bold 15px Arial';c.fillText(tipi[k],128,181,212)
  for(let j=0;j<5;j++){
   c.fillStyle=['#efc459','#e74b30','#d9a25d','#8ad4dc','#cbf5fa','#f6e5bc'][k]
   c.beginPath();c.ellipse(74+j*27,224+Math.sin(j*2)*10,k===0?9:22,k===0?36:20,j*.7,0,7);c.fill()
   if(k===1||k===3){c.fillStyle='#487e34';c.fillRect(70+j*27,195+Math.sin(j*2)*10,10,8)}
   if(k===2){c.fillStyle='#603421';c.fillRect(68+j*27,219+Math.sin(j*2)*10,6,6)}
  }
  c.fillStyle='#fff';c.font='bold 16px Arial';c.fillText(['500 g','350 g','400 g','1 L','750 ml','500 ml'][k],128,286)
  c.restore()
 }
 // Fascia inferiore riservata ai colori pieni e ai cartellini
 c.fillStyle='#fff';c.fillRect(0,1920,2048,128)
 for(let i=0;i<8;i++){
  let x=i*240
  c.fillStyle=i%3?'#fff9e2':'#ffe168';c.fillRect(x,1924,236,108)
  c.fillStyle='#20262a';c.font='bold 20px Arial';c.textAlign='left';c.fillText('RIVA MARKET',x+8,1949)
  c.font='bold 61px Arial';c.fillText(['1,49','2,39','0,99','3,29','1,89','2,59','4,90','1,19'][i],x+8,2016)
  c.font='bold 28px Arial';c.fillText('€',x+184,2012)
  for(let j=0;j<15;j++)c.fillRect(x+160+j*4,1932,1+j%3,25)
 }
}
export function materiali(){
 const map=tex(2048,2048,atlas)
 map.anisotropy=4
 return {
  corpo:std(0xffffff,.48,.12,{vertexColors:true,map}),
  metallo:std(0xffffff,.29,.69,{vertexColors:true}),
  vetro:std(0xd0eff0,.12,.08,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}),
  luce:new T.MeshStandardMaterial({color:0xfff9df,emissive:0xfff3d9,emissiveIntensity:1.55}),
  insegne:new Map()
 }
}

// Accumulatore indicizzato: un'unica geometria per materiale
function officina(P,M){
 const gruppi=new Map(),v=new T.Vector3(),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler()
 function gruppo(mat){
  if(!gruppi.has(mat))gruppi.set(mat,{p:[],n:[],u:[],c:[],i:[]})
  return gruppi.get(mat)
 }
 function add(g,col,x,y,z,ry=0,rx=0,rz=0,id=-1,mat=M.corpo){
  const a=gruppo(mat),o=a.p.length/3,b=g.attributes,C=new T.Color(col)
  q.setFromEuler(e.set(rx,ry,rz,'YXZ'))
  for(let j=0;j<b.position.count;j++){
   v.fromBufferAttribute(b.position,j).applyQuaternion(q)
   a.p.push(v.x+x,v.y+y,v.z+z)
   n.fromBufferAttribute(b.normal,j).applyQuaternion(q)
   a.n.push(n.x,n.y,n.z);a.c.push(C.r,C.g,C.b)
   let u=b.uv?.getX(j)??0,t=b.uv?.getY(j)??0
   if(id<0)a.u.push(.987,.025)
   else if(id<48)a.u.push((id%8*256+3+250*u)/2048,1-(Math.floor(id/8)*320+317-314*t)/2048)
   else a.u.push(((id-48)%8*240+3+230*u)/2048,1-(2030-104*t)/2048)
  }
  if(g.index)for(let j of g.index.array)a.i.push(o+j)
  else for(let j=0;j<b.position.count;j++)a.i.push(o+j)
 }
 const B=(c,w,h,d,x,y,z,ry=0,rx=0,rz=0)=>add(bx(w,h,d),c,x,y,z,ry,rx,rz)
 const S=(c,w,h,d,x,y,z,ry=0,rx=0,rz=0)=>add(bx(w,h,d),c,x,y,z,ry,rx,rz,-1,M.metallo)
 const R=(c,w,h,d,r,x,y,z,ry=0,rx=0,rz=0)=>add(rb(w,h,d,r),c,x,y,z,ry,rx,rz)
 const C=(c,r,h,x,y,z,s=12,rx=0,rz=0,r2=r)=>add(cy(r,r2,h,s),c,x,y,z,0,rx,rz)
 const L=(w,h,d,x,y,z)=>add(bx(w,h,d),bianco,x,y,z,0,0,0,-1,M.luce)
 const G=(w,h,d,x,y,z,rx=0)=>add(bx(w,h,d),bianco,x,y,z,0,rx,0,-1,M.vetro)
 const F=(id,w,h,x,y,z,ry=0,rx=0)=>add(pl(w,h),0xffffff,x,y,z,ry,rx,0,id)
 const prezzo=(x,y,z,i=0,ry=0)=>F(48+i%8,.081,.037,x,y,z,ry)
 function asta(c,r,a,b,s=8){
  const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),h=D.length()
  if(!h)return
  let g=cy(r,r,h,s)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.normalize()))
  A.addScaledVector(D,h/2);add(g,c,A.x,A.y,A.z)
 }
 function fine(){
  for(const [mat,a] of gruppi){
   const g=new T.BufferGeometry()
   for(const [k,d,s] of [['position',a.p,3],['normal',a.n,3],['uv',a.u,2],['color',a.c,3]])
    g.setAttribute(k,new T.Float32BufferAttribute(d,s))
   g.setIndex(a.i);g.computeBoundingSphere();P(mat,g,0,0,0)
  }
 }
 return {add,B,S,R,C,L,G,F,prezzo,asta,fine}
}

// Profili torniti con normali continue e UV cilindriche
function profilo(righe,s=8){
 let p=[],u=[],i=[],h=righe.at(-1)[1]||1
 for(let j=0;j<righe.length;j++){
  const [r,y]=righe[j]
  for(let k=0;k<=s;k++){
   let a=(k/s-.5)*Math.PI*2
   p.push(Math.sin(a)*r,y,Math.cos(a)*r);u.push(k/s,y/h)
   if(j&&k){
    let b=j*(s+1)+k
    i.push(b-s-2,b-s-1,b,b-s-2,b,b-1)
   }
  }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(i);g.computeVertexNormals()
 return g
}
function ovale(A,c,x,y,z,w,h,d,ry=0,rx=0,rz=0,s=8,t=5){
 let g=new T.SphereGeometry(1,s,t);g.scale(w,h,d)
 A.add(g,c,x,y,z,ry,rx,rz)
}
function scatola(A,id,x,y,z,w,h,d,sg=1){
 const c=[0x2d5f9e,0xd9a52c,0xb3322a,0x2f7a58,0xe6dcc4,0x7a4632,0xd86a2c,0x64477e,0xf0ece0,0x3f8f9c,0xe0b84a,0x9c2c3c,0x86a83c][(id*7+(id>>3)*3)%13]
 A.B(c,w,h,d,x,y+h/2,z)
 A.F(id,w*.99,h*.99,x,y+h/2,z+sg*(d/2+.0008),sg<0?Math.PI:0)
}
function bottiglia(A,id,x,y,z,h=.28,r=.044,sg=1){
 const c=[0x724529,0x9b3024,0xb96525,0x79a9a7,0x4f9fae,0xe8e5d4][id>>3]
 A.add(profilo([[r*.88,0],[r,h*.07],[r,h*.69],[r*.46,h*.83],[r*.46,h*.96],[0,h*.96]],8),c,x,y,z)
 A.C([rosso,verde,0x2d6198,avorio][id%4],r*.54,h*.075,x,y+h*.96,z,8)
 A.F(id,r*1.72,h*.52,x,y+h*.405,z+sg*r*1.008,sg<0?Math.PI:0)
}
function barattolo(A,id,x,y,z,h=.16,r=.052,sg=1){
 A.C(id<16?0x9c3829:0xa4a8a4,r,h,x,y+h/2,z,10)
 A.C(id%2?verde:0xd9b55b,r*1.025,.012,x,y+h,z,10)
 A.F(id,r*1.78,h*.83,x,y+h*.49,z+sg*r*1.006,sg<0?Math.PI:0)
}
function merce(A,k,j,x,y,z,sg=1){
 const id=k*8+j%8
 if(k===1)barattolo(A,id,x,y,z,.185,.058,sg)
 else if(k===3||k===4)bottiglia(A,id,x,y,z,.27+(j%3)*.015,.057,sg)
 else scatola(A,id,x,y,z,.139,.24+(j%3)*.019,.15,sg)
}
function ripiano(A,w,y,z,sg=1){
 A.B(0xe4e5e0,w,.035,.416,0,y,z)
 A.B(antr,w,.044,.023,0,y,z+sg*.205)
 for(let j=0;j<4;j++)A.prezzo((j-1.5)*w/4,y,z+sg*.218,j+Math.floor(y*4),sg<0?Math.PI:0)
}
export function gondola(P,M,n=0){
 const A=officina(P,M),{B,S,fine}=A,K=((Math.floor(n)%5)+5)%5
 B(antr,1.27,.13,.86,0,.065,0)
 B(0xd9ded9,1.24,1.91,.042,0,1.094,0)
 for(let s of [-1,1]){
  S(acc,.047,2.06,.075,s*.621,1.03,0)
  B(verde,1.3,.09,.036,0,2.055,s*.041)
  for(let l=0;l<5;l++){
   let y=.158+l*.378
   ripiano(A,1.296,y,s*.234,s)
   for(let j=0;j<8;j++){
    const x=(j-3.5)*.151,id=(l*3+Math.floor(j/2)+(s<0?2:0))%8,k=[[0,0,5,0,2],[1,1,5,1,1],[2,2,0,5,2],[3,3,4,3,3],[4,4,2,4,4]][K][(l+(s<0?2:0))%5]
    if(k===3||k===4){
     if(j%2===0)merce(A,k,id,x,y+.018,s*.336,s)
     else scatola(A,k*8+id,x,y+.018,s*.336,.134,.267,.129,s)
    }else if(k===1&&j%2)scatola(A,8+id,x,y+.018,s*.33,.131,.211,.135,s)
    else merce(A,k,id,x,y+.018,s*.334,s)
    scatola(A,k*8+id,x,y+.018,s*.137,.14,.245+.018*(id%3),.15,s)
   }
  }
 }
 fine()
}
export function testata(P,M,n=0){
 const A=officina(P,M),{B,S,fine}=A
 B(antr,.92,.13,.51,0,.065,0)
 B(0xe1e4dc,.91,1.91,.045,0,1.085,-.228)
 for(let s of [-1,1])S(acc,.04,2.06,.06,s*.442,1.03,-.21)
 B(verde,.93,.125,.11,0,2.037,-.192)
 for(let l=0;l<5;l++){
  let y=.16+l*.374,k=((n+l)%5+5)%5
  ripiano(A,.92,y,.019)
  for(let j=0;j<6;j++){
   let x=(j-2.5)*.146
   merce(A,k,j+l,x,y+.018,.126)
   scatola(A,k*8+(j+l)%8,x,y+.018,-.064,.137,.24,.148)
  }
 }
 fine()
}
export function frigo_verticale(P,M,n=0){
 const A=officina(P,M),{B,S,G,L,prezzo,fine}=A
 B(antr,1.48,.21,.76,0,.105,0)
 B(0xe5e9e5,1.48,1.89,.072,0,1.15,-.345)
 B(verde,1.48,.185,.77,0,2.127,0)
 for(let s of [-1,1]){
  B(0x2a2e31,.065,1.85,.72,s*.707,1.12,0)
  L(.018,1.74,.021,s*.663,1.12,.282)
  G(.655,1.762,.012,s*.345,1.119,.354)
  for(let a of [-1,1])S(antr,.029,1.81,.043,s*.345+a*.336,1.125,.36)
  for(let y of [.23,2.015])S(antr,.69,.035,.046,s*.345,y,.36)
  S(acc,.021,.55,.033,s*.08,1.17,.423)
  for(let y of [.901,1.436])S(acc,.022,.022,.069,s*.08,y,.396)
 }
 for(let l=0;l<5;l++){
  const y=.251+l*.349
  B(0xd9dfda,1.34,.024,.597,0,y,-.008)
  S(acc,1.34,.033,.02,0,y,.291)
  L(1.29,.009,.012,0,y-.018,.272)
  for(let j=0;j<8;j++){
   const x=(j-3.5)*.156,g=(l*2+(j>>1)+n)%8,id=(n===2?24:n===1?(l%2?8:16):40)+g,b=n===2||n===0&&l>2
   if(b)bottiglia(A,id,x,y+.012,.182,.27,.054)
   else for(let q=0;q<(n===1?1:2);q++)scatola(A,id,x,y+.012+q*.105,.17,.136,n===1?.235:.1,.16)
   scatola(A,id,x,y+.012,-.066,.13,b?.262:.2,.24)
   if(j%2===0)prezzo(x,y,.304,j+l)
  }
 }
 for(let j=0;j<6;j++)B(nero,1.32,.009,.008,0,.042+j*.024,.382)
 L(1.33,.038,.015,0,2.12,.39);fine()
}
function banco(A,c=verde){
 const {B,S,G,L}=A
 B(antr,1.74,.145,.83,0,.073,0)
 B(0x2a2e31,1.8,.561,.91,0,.424,0)
 B(c,1.805,.13,.025,0,.59,.46)
 S(acc,1.84,.062,.98,0,.717,0)
 B(0xd3dad8,1.74,.045,.79,0,.762,0)
 B(0xbdc9c7,1.76,.31,.05,0,.896,-.424)
 for(let s of [-1,1]){
  S(acc,.036,.47,.86,s*.885,.954,0)
  G(.012,.28,.86,s*.86,1.17,0)
 }
 G(1.76,.36,.014,0,.957,.443,-.13)
 S(acc,1.83,.031,.047,0,1.137,.422)
 L(1.68,.016,.02,0,1.102,.405)
 for(let j=0;j<5;j++)A.prezzo((j-2)*.34,.679,.484,j)
}
export function banco_freschi(P,M){
 const A=officina(P,M);banco(A)
 for(let j=0;j<6;j++)for(let l=0;l<3;l++){
  const x=(j-2.5)*.272,z=(l-1)*.233
  A.B(avorio,.254,.046,.21,x,.807,z)
  for(let k=0;k<2;k++){
   const id=40+(j+l+k)%6
   A.B([0xe5c376,0xf5db9d,0xc57762,0xefe9d4][j%4],.111,.048,.182,x+(k-.5)*.118,.85,z)
   A.F(id,.088,.112,x+(k-.5)*.118,.875,z,0,-Math.PI/2)
  }
 }
 A.fine()
}
export function pescheria(P,M){
 const A=officina(P,M);banco(A,0x3a4a52)
 A.B(0xdbeaed,1.69,.083,.75,0,.821,0)
 for(let i=0;i<72;i++){
  let x=((i*37)%71/71-.5)*1.6,z=((i*19)%73/73-.5)*.69
  A.B(i%2?0xf0f8fa:0xbfdce2,.069,.041,.054,x,.86,z,i*.7,i*.83,i*.33)
 }
 for(let j=0;j<5;j++)for(let k=0;k<2;k++){
  const x=(j-2)*.321,z=(k-.5)*.325,a=(j%2?.15:-.15)
  ovale(A,j%2?0x91abb1:0x76959e,x,.914,z,.066,.048,.144,a,0,0,10,5)
  ovale(A,0xcad9da,x,.933,z+.017,.052,.034,.115,a,0,0,8,4)
  for(let s of [-1,1]){
   ovale(A,0x557a82,x+s*.026-Math.sin(a)*.133,.915,z-.132,.026,.015,.048,a-s*.55,0,0,6,3)
   ovale(A,nero,x+s*.037+Math.sin(a)*.08,.944,z+.083,.009,.009,.009,0,0,0,6,3)
  }
 }
 A.fine()
}
export function macelleria(P,M){
 const A=officina(P,M);banco(A,0x3a3032)
 for(let j=0;j<5;j++)for(let k=0;k<3;k++){
  let x=(j-2)*.329,z=(k-1)*.238
  A.B(0x282e2d,.311,.037,.221,x,.809,z)
  for(let s of [-1,1]){
   let X=x+s*.069,a=(j+k+s)*.18
   ovale(A,0xf2d9be,X,.851,z,.067,.028,.095,a,0,0,8,4)
   ovale(A,[0xac4440,0xc85b53,0xe1917a][j%3],X,.866,z,.058,.027,.086,a,0,0,8,4)
   A.B(0xf4c7b5,.009,.005,.105,X,.892,z,a+.29)
  }
 }
 A.fine()
}
export function panetteria(P,M){
 const A=officina(P,M),{B,S,G,C,L,fine}=A
 B(antr,1.8,.12,.82,0,.06,0)
 B(legno,1.8,.73,.8,0,.47,0)
 for(let x of [-.6,0,.6]){
  B(0xb3824d,.574,.604,.027,x,.467,.411)
  S(acc,.19,.02,.036,x,.687,.444)
 }
 S(acc,1.84,.058,.87,0,.858,0)
 B(0x494c49,1.77,1.09,.45,0,1.443,-.194)
 for(let k=0;k<2;k++){
  let y=1.255+k*.481
  S(acc,1.65,.443,.047,0,y,.054)
  B(nero,1.37,.32,.034,-.088,y,.084)
  G(1.291,.264,.012,-.088,y,.105)
  L(1.25,.017,.016,-.088,y+.107,.103)
  S(acc,1.31,.027,.049,-.088,y+.159,.14)
  for(let j=0;j<2;j++)C(nero,.043,.039,.717,y-.082+j*.156,.102,14,Math.PI/2)
  for(let j=0;j<5;j++)ovale(A,0xc7863c,(j-2)*.23-.09,y-.054,.103,.094,.035,.016,0,0,0,8,4)
 }
 B(verde,1.8,.11,.47,0,2.041,-.19)
 for(let j=0;j<4;j++){
  let x=(j-1.5)*.437
  B(0x95602e,.413,.055,.34,x,.916,.252)
  for(let s of [-1,1]){
   B(legno,.026,.148,.34,x+s*.193,.968,.252)
   for(let h=0;h<3;h++)B(legno,.412,.028,.021,x,.926+h*.046,.252+s*.16)
  }
  for(let k=0;k<4;k++){
   let X=x+(k-1.5)*.087
   ovale(A,k%2?0xd89843:0xe4b365,X,1.032,.245,.046,.054,.157,0,-.19,0,9,5)
   for(let t=-1;t<=1;t++)B(0xf1ce8d,.058,.008,.012,X,1.084+t*.009,.245+t*.052,.45,-.18)
  }
  A.prezzo(x,.972,.425,j)
 }
 fine()
}
/** frutta e verdura: [tinte, forma, raggio] */
const ORTO=[
 [[0xb3261c,0xc43a22,0x9c1f1a],'tonda',.052],[[0x8fae2e,0x9dbb3a,0x7f9e26],'tonda',.052],[[0xe8811c,0xf0932a,0xdd7414],'tonda',.05],[[0xe9c52c,0xf0d244,0xdcb51e],'limone',.046],
 [[0xc8281a,0xd63a22,0xb52014],'tonda',.043],[[0x35183a,0x432148,0x2a122e],'lunga',.05],[[0xc93a1c,0xe0a81c,0x3f7f26],'tozza',.052],[[0xa8844e,0xb8935c,0x94733f],'limone',.048],
 [[0x4f8a2c,0x67a038,0x3d7522],'foglia',.12],[[0x2f5f24,0x3a6e2c,0x274f1e],'lunga',.036],[[0xe8c93a,0xf0d650,0xd9b82c],'banana',.03],[[0xe9e4cf,0xf3eedc,0xddd6bc],'cavolo',.088]]
/** isola dell'ortofrutta: telaio nero, doghe di legno, sei cassette inclinate piene */
export function ortofrutta(P,M,n=0){
 const A=officina(P,M),{B,S,fine}=A,FR=M.foglia??=std(0xffffff,.6,0,{vertexColors:true,map:M.corpo.map,side:T.DoubleSide}),t=.3,co=Math.cos(t),si=Math.sin(t)
 let q=n*977+13;const r=()=>(q=(q*16807)%2147483647)/2147483647
 for(let s of [-1,1]){for(let z of [-.42,.42])B(nero,.05,z>0?.6:.86,.05,s*.81,z>0?.3:.43,z);B(nero,.05,.05,.86,s*.81,.1,0);for(let y=0;y<3;y++)B([legno,0xb98553,0xcb9f6d][y],.02,.13,.8,s*.835,.24+y*.145,-.01)}
 for(let y=0;y<3;y++)B([0xc59561,0xb98553,0xcfa473][(y+n)%3],1.62,.13,.022,0,.24+y*.145,.45)
 B(nero,1.66,.04,.05,0,.63,.45);B(nero,1.66,.04,.05,0,.9,-.45);B(0x3a2c20,1.6,.03,.86,0,.1,0)
 for(let l=0;l<2;l++)for(let j=0;j<3;j++){
  const x0=(j-1)*.555,z0=.235-l*.455,y0=.69+l*.15,[C,forma,R]=ORTO[(n*5+l*3+j*2+(l&&j?1:0))%12],T0=(px,py,pz)=>[x0+px,y0+py*co-pz*si,z0+py*si+pz*co]
  const b=(c,w,h,d,x,y,z)=>{const p=T0(x,y,z);B(c,w,h,d,p[0],p[1],p[2],0,t)}
  b(0x6e4e30,.53,.02,.44,0,0,0);for(let s of [-1,1]){for(let h=0;h<2;h++){b(h?0xc49a68:0xb58752,.53,.046,.014,0,.035+h*.054,s*.216);b(h?0xb98d5a:0xc49a68,.014,.046,.44,s*.262,.035+h*.054,0)}}
  if(forma==='foglia'||forma==='cavolo'){
   for(let a=0;a<3;a++)for(let c=0;c<2;c++){const p=T0((a-1)*.165+(r()-.5)*.02,.09,(c-.5)*.2+(r()-.5)*.02)
    if(forma==='cavolo')for(let k=0;k<9;k++){const g=k*2.4,e=k?.045:0;ovale(A,C[k%3],p[0]+Math.cos(g)*e,p[1]+.045-(k?.012:0)+r()*.008,p[2]+Math.sin(g)*e,.034,.03,.034,0,0,0,7,5)}
    for(let k=0;k<11;k++){const h=k/11,f=r()*.4+(forma==='cavolo'?.55:h*.85),G=new T.PlaneGeometry(R*1.2,R*1.7,3,3),w=G.attributes.position;for(let m=0;m<w.count;m++){const u=w.getX(m)/(R*.6),z=w.getY(m)/(R*1.7)+.5;w.setXYZ(m,w.getX(m)*(.45+.75*Math.sin(Math.min(1,z*1.1)*2.6)),z*R*1.5,-(z*z)*R*.75*(1.1-h*.6)+u*u*.018+Math.sin(u*4+z*9)*.006)}G.computeVertexNormals();A.add(G,forma==='cavolo'?[0x4f8a2c,0x5e9a38][k%2]:C[k%3],p[0],p[1]-.035,p[2],k*2.4,-f*.9+.1,0,-1,FR)}}
  }else if(forma==='lunga'||forma==='banana'){
   const m=forma==='banana'?8:R>.04?4:6;for(let e=0;e<2;e++)for(let a=0;a<m;a++){const p=T0((a-(m-1)/2)*(.47/m),.05+e*R*1.25,(r()-.5)*.05+(e?.02:0));if(forma==='banana')for(let k=-1;k<=1;k++)ovale(A,k?C[0]:C[1],p[0],p[1]+(k?0:.018),p[2]-k*.055,.019,.02,.05,0,t+k*.42,0,7,5);else{ovale(A,C[(a+e)%3],p[0],p[1],p[2],R*.9,R*.88,.17,(r()-.5)*.12,t,0,9,8);ovale(A,0x4f7a34,p[0],p[1]+.052,p[2]-.158,R*.42,R*.4,.02,0,t,0,6,4)}}
  }else{
   const m=R>.049?4:5,w=.48/m,o=R>.049?4:4;for(let e=0;e<2;e++)for(let a=0;a<m-e;a++)for(let c=0;c<o-e;c++){const p=T0((a-(m-1-e)/2)*w+(r()-.5)*.008,.055+e*R*1.35,(c-(o-1-e)/2)*(.4/o)+(r()-.5)*.008),g=r()*6;ovale(A,C[Math.floor(r()*3)],p[0],p[1],p[2],R*(forma==='limone'?1.25:1),R*(forma==='tozza'?1.12:.94),R,g,(r()-.5)*.5,0,9,7);if(e&&(forma!=='limone'))B(forma==='tozza'?0x3f6b22:0x4a3a20,.007,.02,.007,p[0],p[1]+R*.98,p[2],g,.3)}
  }
  const p=T0(0,.06,.232);A.F(48+(l*3+j+n)%8,.12,.058,p[0],p[1]+.02,p[2],0,-.05)
 }
 fine()
}
/** bilancia self service col rotolo dei sacchetti */
export function bilancia(P,M){
 const A=officina(P,M),{B,S,R,C,F,fine}=A
 B(antr,.42,.03,.42,0,.03,0);for(let s of [-1,1])for(let z of [-1,1])C(nero,.03,.03,s*.17,.016,z*.17,10);S(0x3a3f42,.08,.82,.08,0,.44,0);B(antr,.4,.04,.4,0,.86,0)
 R(0xe9ebea,.38,.1,.36,.02,0,.93,0);S(acc,.36,.018,.3,0,.99,.02);S(0x3a3f42,.04,.36,.04,0,1.14,-.15);R(0xe9ebea,.34,.26,.06,.018,0,1.36,-.13,0,-.18);B(0x9fc4d8,.29,.2,.006,0,1.362,-.098,0,-.18);for(let i=0;i<8;i++)B([0xc8402c,0x5c9a34,0xe08a22,0xe8cb3a][i%4],.055,.045,.004,(i%4-1.5)*.066,1.4-(i>>2)*.062,-.092,0,-.18)
 C(0xf2f0ea,.07,.24,0,.68,.12,18,0,Math.PI/2);B(0xf6f5f1,.24,.16,.003,0,.6,.19,0,.08);B(0xc89a66,.26,.34,.02,.02,.4,.12,.1,-.2)
 fine()
}
/** scaffale di legno col pane dietro al banco: filoni, pagnotte, sfilatini nelle ceste */
export function scaffale_pane(P,M){
 const A=officina(P,M),{B,L,fine}=A;let q=31;const r=()=>(q=(q*16807)%2147483647)/2147483647
 B(0xb98a5a,1.8,2.3,.04,0,1.15,-.2);for(let s of [-1,1])B(0x3a2a1c,.05,2.3,.42,s*.9,1.15,0)
 for(let l=0;l<4;l++){const y=.55+l*.44;B(0xc79c69,1.76,.03,.42,0,y,.02,0,.16);B(0x3a2a1c,1.76,.05,.02,0,y-.02,.23);L(1.66,.012,.012,0,y+.36,.12);for(let j=0;j<4;j++)A.prezzo((j-1.5)*.42,y-.02,.243,j+l)
  for(let j=0;j<(l%2?13:9);j++){const w=l%2?.13:.19,x=(j-(l%2?6:4))*w,c=[0xb9772f,0xc98a3e,0xa9662a,0xd6a058][Math.floor(r()*4)];if(l===3)ovale(A,c,x,y+.1,.02,.052,.045,.19,(r()-.5)*.1,.16,0,9,7);else if(l%2)ovale(A,c,x,y+.12,.03,.045,.045,.2,(r()-.5)*.08,-.3,0,9,7);else ovale(A,c,x,y+.09,.04,.088,.07,.12,r()*3,.1,0,10,7);for(let k=-1;k<=1;k++)B(0xe9c78e,.05,.006,.012,x,y+(l%2?.165:.158)-(l===3?.01:0),.03+k*.05,.5,l%2?-.3:.1)}}
 B(0x3a2a1c,1.86,.08,.46,0,2.3,0);fine()
}
/** barra d'acciaio con prosciutti e salami appesi */
export function salumi(P,M){
 const A=officina(P,M),{S,B,C,fine}=A;S(acc,1.7,.03,.03,0,.95,.1)
 for(let k=0;k<9;k++){const x=(k-4)*.19;S(acc,.008,.12,.008,x,.89,.1);if(k%3===1){ovale(A,0x8e4a2c,x,.62,.11,.085,.2,.06,0,0,.06,12,9);ovale(A,0xb0693c,x+.02,.5,.115,.07,.1,.055,0,0,0,10,7);C(0xe6d2b0,.018,.12,x-.01,.84,.1,8)}else{ovale(A,k%2?0x7a2f26:0x9a4030,x,.66,.1,.036,.17,.036,0,0,0,9,8);for(let i=0;i<4;i++)B(0xe8dcc4,.076,.005,.076,x,.56+i*.065,.1)}}
 fine()
}
/** cestino da spesa singolo, da portare in mano: manico a quota 0 */
export function cestino(P,M){
 const A=officina(P,M),{B,asta,fine}=A,c=0x80868a
 B(c,.4,.014,.26,0,-.42,0);for(let s of [-1,1]){B(c,.45,.02,.014,0,-.2,s*.155);B(c,.014,.02,.32,s*.226,-.2,0);for(let h=0;h<3;h++){B(c,.42+h*.012,.026,.01,0,-.385+h*.06,s*(.135+h*.006));B(c,.01,.026,.28+h*.01,s*(.203+h*.007),-.385+h*.06,0)}for(let j=0;j<9;j++)B(c,.014,.2,.008,(j-4)*.05,-.31,s*.146,0,s*.09);for(let j=0;j<5;j++)B(c,.008,.2,.014,s*.214,-.31,(j-2)*.055,0,0,-s*.09);asta(nero,.007,[s*.2,-.2,0],[s*.16,-.02,0])}
 asta(nero,.012,[-.165,-.01,0],[.165,-.01,0],12);fine()
}
function terminale(A,x,y,z){
 const {B,S}=A
 S(acc,.045,.27,.045,x,y+.135,z)
 B(antr,.398,.267,.055,x,y+.342,z,0,-.14)
 B(0x7ab5ab,.354,.216,.009,x,y+.346,z+.031,0,-.14)
 for(let i=0;i<4;i++)B(0xdce9d5,.165,.009,.006,x-.06,y+.406-i*.031,z+.047-i*.004,0,-.14)
 B(verde,.089,.045,.008,x+.112,y+.287,z+.027,0,-.14)
}
function pos(A,x,y,z){
 A.B(nero,.115,.057,.185,x,y,z,0,-.27)
 A.B(0x73ad9d,.087,.009,.059,x,y+.039,z-.036,0,-.27)
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)
  A.B(i===2&&j===2?verde:acc,.021,.008,.017,x+(j-1)*.028,y+.028-i*.006,z+.016+i*.024,0,-.27)
}
export function cassa(P,M){
 const A=officina(P,M),{B,S,R,asta,fine}=A
 B(antr,2.44,.115,.79,0,.058,0)
 B(0x3b4044,2.51,.7,.85,0,.462,0)
 B(verde,2.53,.168,.029,0,.672,.436)
 S(acc,2.63,.068,.95,0,.839,0)
 R(0x303636,1.25,.034,.654,.012,-.645,.886,0)
 for(let s of [-1,1]){
  S(acc,1.29,.045,.043,-.645,.895,s*.349)
  S(acc,.79,.087,.035,.89,.916,s*.415)
 }
 for(let j=0;j<10;j++)B(0x444949,.006,.003,.634,-1.19+j*.119,.904,0)
 S(acc,.41,.035,.46,.227,.895,0)
 B(nero,.297,.013,.317,.227,.916,0)
 B(0x623733,.225,.009,.266,.227,.923,0)
 B(0xf04434,.004,.003,.233,.227,.929,0)
 B(antr,.352,.263,.083,.222,1.019,-.265)
 B(0x4b2224,.277,.169,.012,.222,1.037,-.218)
 B(0xabbbb9,.756,.025,.742,.884,.886,0)
 for(let j=0;j<7;j++)S(acc,.687,.008,.014,.879,.901,(j-3)*.088)
 S(acc,.041,.116,.84,1.274,.927,0)
 terminale(A,.529,.881,-.307);pos(A,.51,.952,.314)
 asta(antr,.009,[.51,.946,.241],[.441,.918,.143])
 asta(antr,.009,[.441,.918,.143],[.414,.91,-.22])
 for(let s of [-1,1])asta(acc,.012,[.72,.916,s*.298],[.72,1.119,s*.298])
 asta(acc,.012,[.72,1.119,-.298],[.72,1.119,.298])
 fine()
}
export function cassa_automatica(P,M){
 const A=officina(P,M),{B,S,R,L,fine}=A
 B(antr,1.264,.09,.627,0,.045,0)
 B(0xe6e7e1,.515,.834,.606,-.08,.495,0)
 B(verde,.518,.148,.616,-.08,.179,0)
 B(antr,.464,.043,.019,-.08,.697,.307)
 R(antr,.51,.618,.161,.021,-.08,1.266,-.194)
 B(0x94cbc0,.438,.455,.013,-.08,1.307,-.108)
 for(let j=0;j<4;j++)B(0xe8f0df,.324,.039,.008,-.08,1.448-j*.067,-.098)
 B(verde,.167,.056,.008,.009,1.137,-.098)
 S(acc,.546,.046,.616,-.08,.946,0)
 B(nero,.342,.015,.267,-.08,.977,.099)
 B(0x743532,.27,.008,.198,-.08,.988,.099)
 B(rosso,.008,.004,.193,-.08,.994,.099)
 for(let s of [-1,1]){
  let x=s<0?-.498:.42,w=s<0?.298:.471
  S(acc,w,.055,.606,x,.817,0)
  B(0xc5ccc7,w-.026,.019,.55,x,.853,0)
  S(acc,.045,.76,.426,x,.408,0)
 }
 for(let z of [-.205,.205]){
  S(acc,.019,.324,.019,.557,1.024,z)
  S(acc,.196,.019,.019,.466,1.184,z)
 }
 pos(A,.259,1.064,.151)
 S(acc,.034,.68,.034,-.286,1.594,-.267)
 L(.064,.139,.064,-.286,1.964,-.267)
 fine()
}
export function carrello(P,M){
 const A=officina(P,M),{B,C,asta,fine}=A
 for(let s of [-1,1]){
  asta(acc,.017,[s*.23,.176,-.377],[s*.23,.176,.369])
  asta(acc,.017,[s*.23,.176,-.356],[s*.26,.991,-.462])
  asta(acc,.013,[s*.23,.176,.346],[s*.256,.534,.373])
  for(let z of [-.338,.341]){
   C(nero,.062,.037,s*.23,.069,z,14,0,Math.PI/2)
   C(acc,.031,.042,s*.23,.069,z,12,0,Math.PI/2)
   B(acc,.031,.092,.044,s*.23,.135,z)
  }
  for(let j=0;j<10;j++){
   let z=-.34+j*.079
   asta(acc,.0045,[s*.211,.474,z*.88],[s*.269,.873,z])
  }
 }
 for(let j=0;j<5;j++){
  let t=j/4,x=.211+.058*t,y=.474+.399*t,z=.326+.059*t
  for(let s of [-1,1]){
   asta(acc,j===4?.011:.005,[s*x,y,-z],[s*x,y,z])
   asta(acc,j===4?.011:.005,[-x,y,s*z],[x,y,s*z])
  }
 }
 for(let j=0;j<7;j++){
  let x=(j-3)*.065
  asta(acc,.005,[x,.474,-.326],[x,.474,.326])
  for(let s of [-1,1])asta(acc,.0045,[x,.474,s*.326],[x*1.23,.873,s*.385])
 }
 asta(verde,.023,[-.29,.991,-.462],[.29,.991,-.462],14)
 B(verde,.38,.119,.022,0,.803,-.352)
 B(0x687a72,.378,.02,.204,0,.672,-.227)
 fine()
}
export function cestini(P,M){
 const A=officina(P,M),{B,asta,fine}=A
 B(antr,.526,.058,.375,0,.052,0)
 for(let s of [-1,1])for(let t of [-1,1])B(nero,.04,.034,.043,s*.212,.017,t*.14)
 for(let l=0;l<8;l++){
  let y=.093+l*.048,c=l%2?0x868c90:0x767c80
  B(c,.413,.017,.274,0,y,0)
  for(let s of [-1,1]){
   B(c,.49,.029,.018,0,y+.199,s*.17)
   B(c,.018,.029,.346,s*.238,y+.199,0)
   B(c,.447,.104,.013,0,y+.067,s*.147,0,s*.14)
   B(c,.013,.104,.298,s*.219,y+.067,0,0,-s*.14)
   for(let j=0;j<9;j++)B(c,.016,.089,.012,(j-4)*.054,y+.152,s*.162,0,s*.15)
   for(let j=0;j<5;j++)B(c,.012,.089,.017,s*.231,y+.152,(j-2)*.068,0,0,-s*.15)
  }
 }
 for(let s of [-1,1]){
  asta(antr,.009,[-.221,.637,0],[-.193,.663,s*.145])
  asta(antr,.009,[.221,.637,0],[.193,.663,s*.145])
  asta(antr,.011,[-.193,.663,s*.145],[.193,.663,s*.145])
 }
 fine()
}
export function freezer_isola(P,M){
 const A=officina(P,M),{B,S,G,L,fine}=A
 B(antr,1.96,.122,.911,0,.061,0)
 B(0xe4e8e4,2.04,.576,.984,0,.407,0)
 B(0xadbcb9,1.91,.042,.843,0,.701,0)
 for(let s of [-1,1]){
  B(verde,2.04,.105,.023,0,.575,s*.495)
  S(acc,2.09,.14,.058,0,.769,s*.471)
  S(acc,.064,.148,.957,s*1.008,.768,0)
  L(1.91,.014,.015,0,.793,s*.431)
  G(.96,.012,.858,s*.489,.866,0)
  S(acc,.022,.025,.85,s*.012,.877,0)
  B(antr,.224,.029,.037,s*.153,.889,.362)
  for(let j=0;j<6;j++)A.prezzo((j-2.5)*.312,.774,s*.503,j,s<0?Math.PI:0)
 }
 for(let j=0;j<8;j++)for(let k=0;k<3;k++){
  let x=(j-3.5)*.233,z=(k-1)*.262
  B([0x375983,0x9a3827,0xe0b456,0x387456][j%4],.217,.073,.238,x,.758,z)
  A.F(40+(j+k)%8,.208,.229,x,.795,z,0,-Math.PI/2)
 }
 for(let j=-3;j<=3;j++)S(acc,.008,.099,.829,j*.233,.754,0)
 fine()
}

// Cartelli riutilizzati per testo, indipendenti dall'atlante dei prodotti
export function insegna_corsia(P,M,text='PASTA E RISO'){
 const A=officina(P,M),{B,asta,fine}=A,key=String(text)
 if(!M.insegne.has(key)){
  const map=tex(1024,256,c=>{
   c.fillStyle='#2b2f32';c.fillRect(0,0,1024,256)
   c.fillStyle='#f8f2de';c.fillRect(0,222,1024,34)
   c.fillStyle='#c0894f';c.fillRect(0,222,184,34)
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 36px Arial';c.fillText('R I V A   M A R K E T',512,47)
   c.font='bold 100px Arial';c.fillText(key.toUpperCase(),512,143,955)
  })
  M.insegne.set(key,std(0xffffff,.55,.01,{map}))
 }
 B(antr,1.644,.431,.063,0,2.655,0)
 for(let s of [-1,1]){
  asta(acc,.006,[s*.593,2.87,0],[s*.593,3.35,0])
  P(M.insegne.get(key),pl(1.62,.405),0,2.655,s*.033,s<0?Math.PI:0)
 }
 fine()
}
