import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const PI=Math.PI,H=PI/2,V=T.Vector3
export function materiali(){
  const legno=tex(1024,512,c=>{
    c.fillStyle='#88391e';c.fillRect(0,0,1024,512)
    let seed=73
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let i=0;i<1900;i++){
      const x=rnd()*1100-100,y=rnd()*512
      c.strokeStyle=rnd()>.5?'rgba(255,176,90,.105)':'rgba(46,8,2,.16)'
      c.lineWidth=.25+rnd()*1.3;c.beginPath();c.moveTo(x,y)
      c.bezierCurveTo(x+65,y+rnd()*6,x+135,y-3,x+260,y+rnd()*4);c.stroke()
    }
    for(let y=0;y<512;y+=64){
      c.fillStyle='rgba(40,12,4,.65)';c.fillRect(0,y,1024,2)
      c.fillStyle='rgba(255,205,135,.25)';c.fillRect(0,y+2,1024,1)
    }
  })
  const teak=tex(512,512,c=>{
    c.fillStyle='#bc8150';c.fillRect(0,0,512,512)
    for(let i=0;i<16;i++){
      c.fillStyle=i%3?'#bd8657':'#ce9766';c.fillRect(i*32,0,31,512)
      c.fillStyle='#573723';c.fillRect(i*32,0,2,512)
      for(let j=0;j<7;j++){
        c.fillStyle='rgba(87,48,20,.12)'
        c.fillRect(i*32+4+j*4,((i*73+j*57)%250),.8,235)
      }
    }
  })
  const scritta=(s,col='#ffffff')=>std(0xffffff,.48,0,{
    map:tex(1024,128,c=>{
      c.font='italic bold 102px Arial';c.textAlign='center'
      c.textBaseline='middle';c.fillStyle=col;c.fillText(s,512,67,990)
    }),transparent:true,depthWrite:false,side:T.DoubleSide
  })
  return {
    mogano:std(0xffffff,.24,.08,{map:legno}),
    teak:std(0xffffff,.55,0,{map:teak}),
    cromo:std(0xdce5eb,.19,.88),
    acciaio:std(0x89949e,.32,.72),
    nero:std(0x151b21,.65,.1),
    gomma:std(0x252c32,.85,0),
    grigio:std(0x646e77,.58,.13),
    bianco:std(0xf1f3ef,.28,.12),
    panna:std(0xf1ddba,.58,0),
    cucitura:std(0xb3946e,.68,0),
    blu:std(0x102744,.27,.25),
    azzurro:std(0x225991,.3,.22),
    rosso:std(0xcb202d,.33,.15),
    arancio:std(0xf05a23,.38,.1),
    vetro:std(0x86b9cc,.12,.15,{
      transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide
    }),
    vetroscuro:std(0x285065,.16,.28,{
      transparent:true,opacity:.72,depthWrite:false,side:T.DoubleSide
    }),
    specchio:std(0xb9d4df,.09,.92),
    luce:std(0xfff9df,.18,.1,{emissive:0xffe6b2,emissiveIntensity:1.3}),
    lampeggio:std(0x1767ff,.2,.2,{emissive:0x064cff,emissiveIntensity:1.6}),
    verde:std(0x16b778,.25,.1,{emissive:0x008344}),
    fanale:std(0xfa2530,.25,.1,{emissive:0x9b0000}),
    quadrante:std(0x101920,.3,.3),
    display:std(0x28687b,.25,.1,{emissive:0x123e4b}),
    cc:scritta('CARABINIERI'),
    polizia:scritta('POLIZIA'),
    numero:scritta('CC  812'),
    marca:scritta('AQUA  75','#f9dc9b')
  }
}

// Superficie a ordinate, con normali continue e tappi separati.
// Ogni ordinata contiene z, semilarghezza, quota minima e massima.
function loft(rows,n=16,forma='scafo'){
  const pos=[],uv=[],idx=[],N=rows.length
  const pow=(a,p)=>Math.sign(a)*Math.pow(Math.abs(a),p)
  for(let i=0;i<N;i++){
    const [z,w,b,t]=rows[i]
    for(let j=0;j<n;j++){
      const a=j*2*PI/n,s=Math.sin(a),c=Math.cos(a)
      let x,y
      if(forma==='scafo'){
        const f=(c+1)/2
        x=w*pow(s,.53)*(.64+.36*f)
        y=b+(t-b)*(c>0?.77+.23*pow(c,.42):.77*(1-Math.pow(-c,1.55)))
      }else{
        const p=forma==='morbido'?.72:1
        x=w*pow(s,p);y=(t+b)/2+(t-b)*.5*pow(c,p)
      }
      pos.push(x,y,z);uv.push(i/(N-1),j/n)
    }
  }
  for(let i=0;i<N-1;i++)for(let j=0;j<n;j++){
    const a=i*n+j,b=i*n+(j+1)%n
    idx.push(a,a+n,b,b,a+n,b+n)
  }
  for(const i of [0,N-1]){
    const [z,,b,t]=rows[i],k=pos.length/3
    pos.push(0,(b+t)/2,z);uv.push(.5,.5)
    for(let j=0;j<n;j++){
      const a=i*n+j,d=i*n+(j+1)%n
      if(i===0)idx.push(k,a,d);else idx.push(k,d,a)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

// Coperta sagomata con fasciame longitudinale.
function ponte(rows,f=.88,dy=0){
  const p=[],u=[],ix=[]
  rows.forEach(([z,w,b,t],i)=>{
    for(const s of [-1,1]){
      p.push(s*w*f,t+dy,z);u.push(.5+s*w*.19,i/(rows.length-1))
    }
    const a=i*2
    if(i)ix.push(a-2,a,a-1,a-1,a,a+1)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2))
  g.setIndex(ix);g.computeVertexNormals();return g
}
function tubo(points,r,seg=6,steps=0){
  const a=points.map(p=>new V(...p))
  const path=a.length===2?new T.LineCurve3(...a):new T.CatmullRomCurve3(a)
  return new T.TubeGeometry(path,steps||Math.max(1,(a.length-1)*2),r,seg,false)
}
function disco(r,h,n=12){return cy(r,r,h,n)}
function ovale(x,y,z,n=12,m=8){
  return new T.SphereGeometry(1,n,m).scale(x,y,z)
}
function anello(r,t,n=20){return new T.TorusGeometry(r,t,6,n)}
function pannello(a,b,c,d){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2))
  g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return g
}
function parti(){
  const pieces=[]
  return {pieces,Q:(m,g,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>pieces.push([m,g,x,y,z,ry,rx,rz])}
}
function accessori(P,M){
  const B=(m,w,h,d,x,y,z,r=.025,ry=0,rx=0,rz=0)=>
    P(m,r?rb(w,h,d,Math.min(r,w*.45,h*.45,d*.45)):bx(w,h,d),x,y,z,ry,rx,rz)
  const L=(m,a,r=.018,k=6,t=0)=>P(m,tubo(a,r,k,t),0,0,0)
  const S=(m,x,y,z,a,b,c)=>P(m,ovale(a,b,c),x,y,z)
  const D=(m,r,h,x,y,z,rx=0,rz=0,n=12)=>P(m,disco(r,h,n),x,y,z,0,rx,rz)
  const label=(m,w,h,x,y,z,s)=>P(m,pl(w,h),x,y,z,s*H)
  const bitta=(x,y,z)=>{
    D(M.cromo,.045,.09,x,y+.045,z)
    B(M.cromo,.065,.045,.25,x,y+.1,z,.018)
  }
  const sedile=(x,y,z,w,d=.52)=>{
    B(M.panna,w,.15,d,x,y,z,.065)
    B(M.panna,w,.48,.14,x,y+.24,z+d*.43,.065,0,-.12)
    for(const s of [-1,1]){
      L(M.cucitura,[[x+s*(w/2-.055),y+.078,z-d*.38],
        [x+s*(w/2-.055),y+.078,z+d*.31]],.007,5)
      L(M.cucitura,[[x+s*(w/2-.055),y+.1,z+d*.29],
        [x+s*(w/2-.055),y+.43,z+d*.22]],.007,5)
    }
  }
  return {B,L,S,D,label,bitta,sedile}
}

export function motoscafo(P,M){
  const {B,L,D,label,bitta,sedile}=accessori(P,M)
  const a=[
    [-3.75,.012,.79,1.16],[-3.63,.18,.53,1.15],
    [-3.43,.37,.31,1.13],[-3.15,.59,.19,1.1],
    [-2.8,.78,.1,1.07],[-2.4,.94,.045,1.04],
    [-1.95,1.065,.015,1.01],[-1.45,1.155,0,.98],
    [-.9,1.205,0,.95],[-.35,1.23,.005,.93],
    [.25,1.235,.015,.915],[.85,1.22,.025,.9],
    [1.45,1.19,.04,.89],[2.05,1.155,.06,.885],
    [2.65,1.11,.085,.89],[3.18,1.065,.11,.91],
    [3.58,1.025,.14,.93],[3.75,1,.155,.94]
  ]
  P(M.mogano,loft(a,24),0,0,0)
  P(M.teak,ponte(a.slice(0,9),.77,.008),0,0,0)
  P(M.teak,ponte(a.slice(13),.79,.008),0,0,0)
  for(const s of [-1,1]){
    L(M.cromo,a.map(([z,w,b,t])=>[s*w*.86,t-.045,z]),.027,7,30)
    L(M.panna,a.map(([z,w,b,t])=>[s*w*.84,b+(t-b)*.69,z]),.018,6,25)
    L(M.cromo,a.slice(1).map(([z,w,b,t])=>[s*w*.69,t+.012,z]),.013,5,24)
    B(M.mogano,.19,.12,3.04,s*.96,.965,.58,.045)
    B(M.panna,.12,.085,2.85,s*.87,1.035,.59,.036)
    bitta(s*.72,1.035,-1.86);bitta(s*.76,.94,3.22)
    label(M.marca,.67,.13,s*.949,.743,2.7,s)
    P(M[s===1?'verde':'fanale'],ovale(.054,.038,.1),s*.8,1.075,-1.59)
  }
  B(M.gomma,1.73,.045,2.91,0,.937,.58,.015)
  B(M.mogano,1.81,.33,.18,0,1.104,-.794,.045,0,-.15)
  B(M.cromo,1.76,.035,.16,0,1.277,-.816,.012)
  for(const s of [-1,1]){
    sedile(s*.427,1.105,.22,.75,.58)
    B(M.mogano,.61,.16,.44,s*.427,1.006,.22,.025)
  }
  sedile(0,1.09,1.53,1.68,.56)
  B(M.panna,1.65,.145,.88,0,1.015,2.57,.065)
  for(let i=-3;i<=3;i++)
    L(M.cucitura,[[i*.2,1.09,2.19],[i*.2,1.09,2.95]],.006,5)
  for(const [x,r] of [[-.65,.058],[-.49,.084],[-.31,.058],[.31,.049],[.45,.049]]){
    D(M.cromo,r,.033,x,1.177,-.682,H)
    D(M.quadrante,r*.82,.037,x,1.177,-.678,H)
    L(M.luce,[[x,1.177,-.657],[x+r*.39,1.177+r*.48,-.657]],.004,4)
  }
  // Pare-brise avvolgente in quattro lastre.
  const base=[[-.95,1.015,-.27],[-.82,1.05,-.91],[0,1.09,-1.05],
    [.82,1.05,-.91],[.95,1.015,-.27]]
  const cima=base.map(([x,y,z],i)=>[x*.95,y+(i===0||i===4?.22:.43),z+.22])
  for(let i=0;i<4;i++)P(M.vetro,pannello(base[i],base[i+1],cima[i+1],cima[i]),0,0,0)
  for(let i=0;i<5;i++)L(M.cromo,[base[i],cima[i]],.019)
  L(M.cromo,cima,.022,7,16);L(M.cromo,base,.024,7,16)
  B(M.teak,1.64,.075,.29,0,.52,3.82,.024)
  for(const s of [-1,1])D(M.cromo,.075,.16,s*.51,.42,3.76,H)
  const {Q,pieces}=parti()
  Q(M.mogano,anello(.185,.021,28),0,0,0)
  Q(M.cromo,disco(.053,.064),0,0,0,0,H)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3
    Q(M.cromo,tubo([[0,0,0],[.174*Math.sin(a),.174*Math.cos(a),0]],.013))
  }
  D(M.acciaio,.034,.24,-.48,1.19,-.574,H)
  return {timone:{pivot:[-.48,1.19,-.455],pieces}}
}

export function acquascooter(P,M){
  const {B,L,S,D}=accessori(P,M)
  const a=[[-1.65,.025,.25,.47],[-1.57,.19,.16,.54],
    [-1.4,.37,.085,.58],[-1.15,.49,.032,.59],
    [-.8,.57,.005,.56],[-.4,.61,0,.535],[0,.625,0,.51],
    [.43,.62,.01,.49],[.84,.595,.03,.45],
    [1.21,.55,.055,.41],[1.5,.49,.09,.38],[1.65,.43,.12,.36]]
  P(M.bianco,loft(a,20),0,0,0)
  P(M.azzurro,loft([
    [-1.61,.045,.43,.49],[-1.45,.28,.43,.65],[-1.15,.42,.45,.79],
    [-.85,.45,.45,.91],[-.57,.39,.45,.99],[-.29,.29,.45,.85],
    [.12,.25,.43,.69],[.67,.28,.4,.7],[1.15,.31,.36,.67],
    [1.43,.27,.33,.54],[1.55,.16,.32,.42]
  ],18,'morbido'),0,0,0)
  P(M.nero,loft([[-.35,.1,.69,.79],[-.21,.19,.68,.85],
    [.05,.225,.65,.82],[.32,.24,.64,.805],[.57,.25,.66,.85],
    [.75,.27,.68,.93],[1.02,.265,.65,.91],[1.22,.22,.58,.83],
    [1.29,.14,.57,.72]],16,'morbido'),0,0,0)
  for(const s of [-1,1]){
    L(M.gomma,a.map(([z,w,b,t])=>[s*w*.88,t-.065,z]),.032,7,22)
    L(M.rosso,[[s*.21,.54,-1.42],[s*.414,.61,-1.04],
      [s*.43,.63,-.78],[s*.32,.6,-.41]],.028,6,10)
    B(M.gomma,.25,.06,1.53,s*.401,.493,.5,.026)
    for(let i=0;i<8;i++)B(M.grigio,.19,.013,.024,s*.4,.528,-.12+i*.172,.005)
    L(M.grigio,[[s*.193,.778,-.15],[s*.232,.751,.3],
      [s*.246,.81,.74],[s*.218,.805,1.12]],.009,5)
    L(M.nero,[[s*.23,.6,1.07],[s*.31,.63,1.26],[s*.28,.56,1.4]],.027)
  }
  B(M.gomma,.81,.065,.26,0,.408,1.47,.025)
  D(M.acciaio,.135,.18,0,.229,1.614,H)
  D(M.nero,.105,.19,0,.229,1.625,H)
  S(M.nero,0,.932,-.668,.267,.137,.24)
  B(M.display,.26,.115,.025,0,.979,-.461,.01,0,-.42)
  D(M.nero,.055,.235,0,.989,-.362,0,0,14)
  const {Q,pieces}=parti()
  Q(M.acciaio,tubo([[-.47,.075,.045],[-.26,.095,0],[0,0,0],
    [.26,.095,0],[.47,.075,.045]],.025,8,12))
  Q(M.nero,rb(.23,.105,.13,.042),0,.044,0)
  for(const s of [-1,1]){
    Q(M.gomma,disco(.038,.19),s*.405,.08,.032,0,0,H)
    Q(M.nero,tubo([[s*.255,.083,0],[s*.345,.186,-.072]],.016))
    Q(M.nero,ovale(.115,.065,.037),s*.39,.194,-.075,s*.22)
    Q(M.specchio,ovale(.098,.051,.011),s*.39,.194,-.044,s*.22)
    Q(M.acciaio,tubo([[s*.296,.055,.015],[s*.41,.025,.095]],.011))
  }
  Q(M.rosso,disco(.021,.017),-.273,.125,0)
  return {manubrio:{pivot:[0,1.085,-.362],pieces}}
}

export function motovedetta(P,M){
  const {B,L,D,S,label,bitta}=accessori(P,M)
  const a=[[-6,.02,1.42,2.06],[-5.83,.27,1.02,2.04],
    [-5.54,.55,.65,2],[-5.14,.86,.37,1.94],
    [-4.62,1.14,.18,1.87],[-4.03,1.38,.075,1.79],
    [-3.35,1.55,.022,1.73],[-2.55,1.68,0,1.68],
    [-1.65,1.75,0,1.64],[-.65,1.79,.005,1.6],
    [.4,1.8,.012,1.565],[1.5,1.79,.03,1.53],
    [2.55,1.75,.065,1.51],[3.55,1.71,.105,1.495],
    [4.5,1.66,.15,1.49],[5.3,1.6,.2,1.49],[6,1.54,.24,1.5]]
  P(M.blu,loft(a,22),0,0,0)
  P(M.bianco,ponte(a,.87,.018),0,0,0)
  for(const s of [-1,1]){
    L(M.gomma,a.map(([z,w,b,t])=>[s*w*.871,t-.105,z]),.06,7,27)
    L(M.rosso,a.map(([z,w,b,t])=>[s*w*.89,b+(t-b)*.755,z]),.047,6,28)
    L(M.bianco,a.map(([z,w,b,t])=>[s*w*.835,b+(t-b)*.58,z]),.023,5,25)
    const ring=a.slice(1,9).map(([z,w,b,t])=>[s*w*.74,t+.59,z])
    L(M.acciaio,ring,.027,6,16)
    L(M.acciaio,ring.map(([x,y,z])=>[x,y-.27,z]),.017,5,14)
    for(let i=1;i<9;i+=2){
      const [z,w,b,t]=a[i]
      L(M.acciaio,[[s*w*.74,t,z],[s*w*.74,t+.59,z]],.023)
    }
    for(const z of [-3.4,3.51,5.48])bitta(s*1.12,z<0?1.77:1.525,z)
    label(M.cc,2.55,.29,s*1.59,1.04,.26,s)
    label(M.numero,1.07,.2,s*1.484,.998,3.92,s)
    L(M.acciaio,[[s*1.28,1.54,2.72],[s*1.28,2.09,2.88],
      [s*1.2,2.09,5.67],[s*1.2,1.53,5.79]],.026)
    for(const z of [3.38,4.59])D(M.acciaio,.022,.56,s*1.24,1.8,z)
  }
  B(M.bianco,2.48,.76,4.85,0,1.96,.29,.12)
  B(M.blu,2.51,.115,4.76,0,2.219,.3,.035)
  B(M.bianco,2.32,.19,4.2,0,3.427,.39,.075)
  B(M.blu,2.38,.07,4.22,0,3.521,.39,.024)
  // Vetrate inclinate della plancia.
  for(const s of [-1,1]){
    const p0=[s*1.18,2.31,-2.05],p1=[s*1.08,3.34,-1.55]
    const p2=[s*1.08,3.34,2.36],p3=[s*1.18,2.31,2.57]
    P(M.vetroscuro,pannello(p0,p1,p2,p3),0,0,0)
    P(M.vetroscuro,pannello([0,2.31,-2.05],p0,p1,[0,3.34,-1.55]),0,0,0)
    for(const [u,v] of [[p0,p1],[p2,p3],[p0,p3],[p1,p2]])
      L(M.bianco,[u,v],.055,7)
    for(const z of [-.61,.49,1.51])
      L(M.bianco,[[s*1.18,2.31,z],[s*1.08,3.34,z+.08]],.047)
    B(M.bianco,.065,.88,.12,s*1.184,2.78,1.6,.023)
    B(M.acciaio,.075,.045,.27,s*1.225,2.46,1.88,.018)
    B(M.nero,.3,.12,.48,s*.77,3.62,-.91,.042)
    B(M.lampeggio,.25,.16,.41,s*.77,3.747,-.91,.056)
    S(s>0?M.verde:M.fanale,s*1.13,3.56,-.88,.06,.06,.12)
    B(M.nero,.49,.41,.42,s*.53,2.48,.25,.08)
    B(M.nero,.49,.61,.13,s*.53,2.72,.44,.05)
  }
  L(M.bianco,[[0,2.31,-2.05],[0,3.34,-1.55]],.051)
  B(M.bianco,2.23,1.07,.1,0,2.82,2.46,.035)
  B(M.vetroscuro,.72,.74,.035,-.58,2.86,2.52,.012)
  B(M.blu,.78,1.65,.055,.45,2.35,2.53,.022)
  B(M.vetroscuro,.61,.62,.035,.45,2.87,2.569,.012)
  B(M.acciaio,.19,.035,.05,.69,2.37,2.59,.012)
  B(M.nero,1.87,.36,.49,0,2.47,-1.39,.07)
  B(M.bianco,1.18,.18,.94,0,1.88,-3.39,.067)
  B(M.vetroscuro,.92,.043,.66,0,1.988,-3.39,.016)
  D(M.acciaio,.145,.27,0,2.035,-4.75)
  D(M.acciaio,.21,.067,0,2.185,-4.75)
  B(M.bianco,2.24,.49,.81,0,1.772,4.65,.092)
  B(M.gomma,2.13,.089,.77,0,2.049,4.65,.035)
  B(M.bianco,2.45,.12,.43,0,.73,5.96,.04)
  for(const s of [-1,1]){
    L(M.acciaio,[[s*.79,3.58,.73],[s*.52,4.56,1.05],
      [s*.32,4.76,1.05]],.059,8)
    L(M.acciaio,[[s*.79,3.58,1.72],[s*.52,4.56,1.05]],.045)
    D(M.acciaio,.017,1.52,s*.73,4.31,1.86)
    D(M.nero,.012,.8,s*.73,5.46,1.86)
  }
  B(M.bianco,1.33,.115,.47,0,4.62,1.05,.043)
  D(M.acciaio,.126,.26,0,4.794,1.05)
  const {Q,pieces}=parti()
  Q(M.bianco,rb(1.69,.2,.29,.067),0,.09,0)
  Q(M.nero,bx(1.48,.067,.012),0,.087,-.147)
  Q(M.bianco,disco(.17,.14),0,0,0)
  return {radar:{pivot:[0,4.93,1.05],pieces}}
}

export function elicottero(P,M){
  const {B,L,D,S,label}=accessori(P,M)
  const a=[[-3.97,.045,1.31,1.45],[-3.89,.34,1.1,1.68],
    [-3.71,.65,.91,1.93],[-3.44,.88,.77,2.18],
    [-3.12,1.04,.66,2.43],[-2.74,1.15,.59,2.66],
    [-2.31,1.23,.55,2.86],[-1.84,1.28,.53,3.01],
    [-1.35,1.3,.52,3.09],[-.81,1.31,.52,3.13],
    [-.23,1.31,.53,3.13],[.35,1.29,.56,3.09],
    [.92,1.24,.62,3.01],[1.46,1.16,.73,2.91],
    [1.95,1.035,.9,2.8],[2.39,.88,1.12,2.72],
    [2.78,.7,1.37,2.65],[3.15,.54,1.59,2.61],
    [3.49,.43,1.76,2.58],[3.8,.36,1.89,2.55]]
  P(M.azzurro,loft(a,24,'morbido'),0,0,0)
  // Calotta inferiore e trave di coda.
  P(M.bianco,loft(a.slice(1,17).map(([z,w,b,t])=>
    [z,w*.96,b-.025,b+(t-b)*.53]),20,'morbido'),0,0,0)
  P(M.azzurro,loft([[3.16,.48,1.7,2.58],[3.8,.37,1.87,2.56],
    [4.7,.32,2.02,2.61],[5.65,.267,2.18,2.69],
    [6.6,.225,2.35,2.79],[7.42,.19,2.51,2.87],
    [7.89,.17,2.59,2.95]],14,'tondo'),0,0,0)
  // Parabrezza sporgente, montanti e vetri laterali.
  for(const s of [-1,1]){
    const A=[s*.035,1.61,-3.93],B0=[s*.82,1.53,-3.54],
      C=[s*1.08,2.11,-3.03],E=[s*.79,2.82,-2.18],
      F=[s*.035,2.91,-2.26],G=[s*.035,2.27,-3.42]
    P(M.vetro,pannello(A,B0,C,G),0,0,0)
    P(M.vetro,pannello(G,C,E,F),0,0,0)
    L(M.nero,[A,B0,C,E,F],.038,6,10)
    L(M.bianco,[A,G,F],.031,6,5)
    const vetri=[
      [[1.1,1.59,-3.01],[1.287,1.53,-1.69],[1.22,2.71,-1.69],[1.04,2.62,-2.42]],
      [[1.305,1.54,-1.55],[1.335,1.54,-.48],[1.245,2.71,-.48],[1.222,2.71,-1.55]],
      [[1.335,1.54,-.33],[1.306,1.55,.74],[1.218,2.66,.74],[1.25,2.71,-.33]],
      [[1.284,1.56,.88],[1.162,1.62,1.67],[1.056,2.53,1.67],[1.198,2.65,.88]]
    ]
    for(const v of vetri){
      const q=v.map(([x,y,z])=>[s*x,y,z])
      P(M.vetroscuro,pannello(...q),0,0,0)
      for(let i=0;i<4;i++)L(M.nero,[q[i],q[(i+1)%4]],.024,5)
    }
    L(M.bianco,[[s*.88,1.31,-3.44],[s*1.24,1.29,-2.2],
      [s*1.32,1.29,-.5],[s*1.29,1.32,.75],[s*1.11,1.42,1.81],
      [s*.72,1.71,2.73],[s*.4,2.05,3.66]],.046,6,15)
    L(M.rosso,[[s*1.25,1.22,-2.08],[s*1.3,1.215,-.5],
      [s*1.271,1.24,.75],[s*1.09,1.36,1.82]],.019,5,9)
    label(M.polizia,1.32,.225,s*1.327,1.41,-.09,s)
    B(M.acciaio,.046,.054,.25,s*1.335,1.485,-.72,.02)
    B(M.acciaio,.046,.054,.25,s*1.312,1.485,.54,.02)
    L(M.nero,[[s*1.28,1.06,-1.62],[s*1.32,1.51,-1.62],
      [s*1.255,2.71,-1.62]],.016,5)
    // Pattini e traverse ammortizzate.
    L(M.acciaio,[[s*1.23,.39,-2.79],[s*1.23,.13,-2.47],
      [s*1.23,.085,-1.93],[s*1.23,.085,1.91],
      [s*1.23,.13,2.36]],.077,9,13)
    for(const z of [-1.54,1.32]){
      L(M.acciaio,[[s*.68,.87,z],[s*.91,.59,z],[s*1.23,.13,z]],.066,8)
      B(M.nero,.19,.057,.43,s*1.23,.045,z,.022)
    }
    L(M.nero,[[s*1.08,.94,-1.08],[s*1.43,.66,-1.08],
      [s*1.43,.66,.43],[s*1.08,.94,.43]],.028,6,7)
    // Due turbine con prese d'aria e scarichi.
    P(M.bianco,loft([[-1.41,.14,2.91,3.23],[-1.18,.34,2.82,3.49],
      [-.67,.39,2.84,3.64],[.18,.385,2.86,3.65],
      [.95,.34,2.82,3.53],[1.51,.28,2.79,3.36],
      [1.95,.19,2.78,3.2]],12,'tondo'),s*.54,0,0)
    D(M.nero,.246,.105,s*.54,3.187,-1.207,H)
    P(M.acciaio,anello(.242,.025,16),s*.54,3.187,-1.266)
    D(M.acciaio,.19,.38,s*.54,3.019,1.963,H)
    D(M.nero,.15,.39,s*.54,3.019,1.973,H)
    S(s>0?M.verde:M.fanale,s*1.266,2.15,.81,.07,.07,.105)
    B(M.bianco,1.45,.095,.47,s*.81,2.54,6.17,.04,s*.12)
    B(M.azzurro,.062,.36,.47,s*1.51,2.62,6.085,.024,0,-.22)
  }
  B(M.nero,.85,.18,.93,0,3.32,-.02,.075)
  D(M.acciaio,.15,.65,0,3.703,0)
  D(M.nero,.29,.1,0,3.886,0)
  S(M.fanale,0,3.17,1.87,.082,.084,.085)
  // Deriva raccordata alla carenatura del fenestron.
  P(M.azzurro,loft([[7.05,.108,2.43,2.89],[7.43,.129,2.28,3.29],
    [7.74,.147,2.08,3.67],[7.98,.14,1.97,3.84],
    [8.14,.123,1.95,3.92]],10,'morbido'),0,0,0)
  P(M.azzurro,new T.TorusGeometry(.623,.129,10,32),0,3.285,8.286,H)
  P(M.bianco,new T.TorusGeometry(.595,.043,6,28),.112,3.285,8.286,H)
  P(M.bianco,new T.TorusGeometry(.595,.043,6,28),-.112,3.285,8.286,H)
  B(M.azzurro,.19,.53,.45,0,3.98,8.406,.064,0,.27)
  B(M.bianco,.2,.12,.46,0,4.193,8.47,.038)
  S(M.fanale,0,4.293,8.48,.064,.065,.083)
  D(M.acciaio,.085,.32,0,3.285,8.286,0,H)
  L(M.acciaio,[[0,.96,-3.16],[0,.66,-3.16]],.079,8)
  const r=parti(),c=parti(),f=parti()
  r.Q(M.acciaio,disco(.32,.19,16),0,0,0)
  r.Q(M.nero,ovale(.26,.12,.26),0,.118,0)
  for(let i=0;i<4;i++){
    const a=i*H,dx=Math.sin(a),dz=Math.cos(a)
    r.Q(M.acciaio,rb(.15,.077,.77,.028),dx*.53,0,dz*.53,a)
    r.Q(M.nero,rb(.282,.052,4.75,.023),dx*3.13,.015,dz*3.13,a,0,.054)
    r.Q(M.bianco,bx(.28,.055,.22),dx*5.34,.016,dz*5.34,a)
    r.Q(M.rosso,bx(.28,.054,.095),dx*5.463,.016,dz*5.463,a)
  }
  c.Q(M.nero,disco(.111,.25),0,0,0,0,0,H)
  for(let i=0;i<10;i++){
    const a=i*PI/5
    c.Q(M.acciaio,bx(.045,.423,.072),0,.304*Math.cos(a),.304*Math.sin(a),0,a,.13)
  }
  f.Q(M.nero,ovale(.22,.205,.226),0,-.134,0)
  f.Q(M.acciaio,disco(.166,.105,16),0,-.171,-.166,0,H)
  f.Q(M.luce,disco(.139,.021,16),0,-.171,-.226,0,H)
  return {
    rotore:{pivot:[0,4.04,0],pieces:r.pieces},
    rotorecoda:{pivot:[0,3.285,8.286],pieces:c.pieces},
    faro:{pivot:[0,.663,-3.16],pieces:f.pieces}
  }
}

export function gommone(P,M){
  const {B,L,D,S}=accessori(P,M)
  const a=[[-2.5,.025,.36,.59],[-2.36,.33,.19,.64],
    [-2.08,.61,.09,.63],[-1.71,.8,.025,.58],
    [-1.2,.89,0,.54],[-.6,.92,0,.52],[0,.925,.01,.51],
    [.65,.925,.025,.5],[1.23,.91,.05,.49],
    [1.73,.88,.08,.48],[2.08,.81,.115,.48]]
  P(M.bianco,loft(a,18),0,0,0)
  P(M.grigio,ponte(a,.83,.008),0,0,0)
  for(const s of [-1,1]){
    const tub=[[-2.49,.045,.51,.62,0],[-2.37,.19,.36,.79,.24],
      [-2.12,.249,.29,.84,.492],[-1.78,.272,.24,.81,.695],
      [-1.32,.277,.21,.77,.838],[-.79,.28,.195,.755,.91],
      [-.25,.28,.19,.75,.93],[.38,.28,.185,.745,.93],
      [1.05,.28,.18,.74,.917],[1.61,.278,.175,.731,.9],
      [2.02,.266,.17,.707,.883],[2.27,.204,.221,.63,.876],
      [2.38,.105,.319,.528,.874],[2.42,.023,.398,.447,.874]]
    const g=loft(tub,16,'tondo'),p=g.attributes.position
    for(let i=0;i<tub.length;i++)for(let j=0;j<16;j++){
      const k=i*16+j;p.setX(k,p.getX(k)+s*tub[i][4])
    }
    p.setX(tub.length*16+1,s*.874);g.computeVertexNormals()
    P(M.gomma,g,0,0,0)
    L(M.grigio,tub.map(([z,w,b,t,x])=>[s*(x+w),b+(t-b)*.49,z]),.032,6,24)
    L(M.arancio,tub.slice(1,-1).map(([z,w,b,t,x])=>
      [s*(x+w*.91),b+(t-b)*.715,z]),.015,5,20)
    for(const i of [4,6,8,10]){
      const [z,w,b,t,x]=tub[i]
      P(M.nero,anello(w+.003,.014,16),s*x,(b+t)/2,z)
    }
    for(const z of [-1.19,-.13,.94,1.86]){
      B(M.nero,.137,.048,.215,s*.928,.746,z,.022)
      L(M.grigio,[[s*.93,.755,z-.073],[s*.93,.831,z],
        [s*.93,.755,z+.073]],.016,6,5)
    }
    L(M.panna,[[s*.93,.795,-1.19],[s*.98,.756,-.66],
      [s*.93,.795,-.13],[s*.98,.751,.41],[s*.93,.79,.94],
      [s*.97,.738,1.39],[s*.93,.777,1.86]],.012,5,18)
    B(M.acciaio,.059,.43,.1,s*.49,.693,1.977,.022)
  }
  B(M.bianco,1.42,.45,.115,0,.615,1.989,.043)
  B(M.grigio,1.19,.225,.46,0,.628,.95,.067)
  B(M.nero,1.21,.115,.47,0,.802,.95,.052)
  B(M.bianco,.65,.58,.54,.18,.812,-.36,.075)
  B(M.nero,.69,.095,.55,.18,1.126,-.36,.039)
  B(M.display,.245,.144,.035,.18,1.076,-.073,.013,0,-.18)
  P(M.vetro,pannello([-.16,1.16,-.6],[.52,1.16,-.6],
    [.486,1.52,-.49],[-.126,1.52,-.49]),0,0,0)
  L(M.acciaio,[[-.16,1.16,-.6],[-.126,1.52,-.49],
    [.486,1.52,-.49],[.52,1.16,-.6]],.019,6,7)
  P(M.nero,anello(.149,.019),.18,1.118,.029,0,-.21)
  D(M.acciaio,.036,.159,.18,1.113,-.018,H)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3
    L(M.acciaio,[[.18,1.118,.029],[.18+Math.sin(a)*.14,
      1.118+Math.cos(a)*.14,.029]],.011)
  }
  B(M.panna,.78,.11,.55,0,.667,-1.44,.051)
  // Fuoribordo con piede, pinna ed elica.
  B(M.acciaio,.32,.39,.225,0,.658,2.095,.045)
  B(M.nero,.52,.587,.58,0,.936,2.247,.118)
  B(M.grigio,.51,.075,.57,0,1.137,2.245,.033)
  B(M.rosso,.525,.047,.584,0,.927,2.247,.018)
  B(M.acciaio,.174,.494,.244,0,.416,2.25,.039,0,.13)
  B(M.nero,.43,.045,.4,0,.335,2.265,.019)
  S(M.acciaio,0,.167,2.296,.096,.092,.208)
  D(M.nero,.054,.138,0,.167,2.463,H)
  for(let i=0;i<3;i++){
    const a=i*2*PI/3
    P(M.acciaio,ovale(.053,.104,.019,8,5),
      -.074*Math.sin(a),.167+.074*Math.cos(a),2.495,0,.26,a)
  }
  return {}
}
