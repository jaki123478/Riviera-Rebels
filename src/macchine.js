// Macchine della palestra grande: telai, imbottiture, pacchi pesi e console. Ogni funzione posa i pezzi fermi con P e restituisce le parti mobili {nome:{pivot,pieces}}.
import * as T from 'three'
import {rb,bx,cy,pl,tex,std} from './cantiere.js'

const H=Math.PI/2,D=[-1,1]
const cache=new Map()

// Scatole raccordate con tassellazione controllata.
function sm(w,h,d,r=.012){
  const k=[w,h,d,r].join('/')
  if(cache.has(k))return cache.get(k)
  r=Math.min(r,w*.45,h*.45,d*.45)
  const g=new T.BoxGeometry(w,h,d,3,3,3)
  const p=g.attributes.position,n=g.attributes.normal
  const a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3()
  const lim=[w/2-r,h/2-r,d/2-r]
  for(let i=0;i<p.count;i++){
    a.fromBufferAttribute(p,i)
    for(let j=0;j<3;j++){
      const q=a.getComponent(j),l=lim[j]
      a.setComponent(j,Math.sign(q)*(Math.abs(q)>(l+r)*.8?l+r:l))
      b.setComponent(j,T.MathUtils.clamp(a.getComponent(j),-l,l))
    }
    v.subVectors(a,b).normalize()
    a.copy(b).addScaledVector(v,r)
    p.setXYZ(i,a.x,a.y,a.z)
    n.setXYZ(i,v.x,v.y,v.z)
  }
  cache.set(k,g)
  return g
}

export function materiali(){
  const n=tex(256,512,c=>{
    c.fillStyle='#25272a';c.fillRect(0,0,256,512)
    for(let i=0;i<512;i+=3){
      c.fillStyle=i%2?'#303235':'#191b1d'
      c.fillRect(0,i,256,1)
    }
    for(let i=0;i<4000;i++){
      c.fillStyle=i%2?'#ffffff0d':'#00000022'
      c.fillRect(Math.random()*256,Math.random()*512,1,2)
    }
    c.fillStyle='#68696a'
    for(const x of [5,249])c.fillRect(x,0,2,512)
    c.fillStyle='#a1a1a0';c.fillRect(8,15,240,1)
  })
  n.wrapS=n.wrapT=T.RepeatWrapping
  n.repeat.set(1,3)
  const display=tex(512,320,c=>{
    c.fillStyle='#101419';c.fillRect(0,0,512,320)
    c.fillStyle='#273239';c.fillRect(18,18,476,184)
    c.fillStyle='#d9edf4';c.font='bold 17px sans-serif'
    c.fillText('FITNESS   /   PERFORMANCE',32,43)
    c.font='bold 42px monospace';c.fillStyle='#8cdbed'
    c.fillText('08:42',30,100);c.fillText('6.5',350,100)
    for(let i=0;i<34;i++){
      const h=12+Math.sin(i*.47)*10+i*.9
      c.fillStyle=i>25?'#df4939':'#78abc3'
      c.fillRect(32+i*13,185-h,9,h)
    }
    for(let i=0;i<9;i++){
      c.fillStyle=i===4?'#b82f26':'#41494f'
      c.fillRect(25+i*52,225,42,38)
      c.fillStyle='#eee';c.font='bold 16px sans-serif'
      c.fillText(['−','+','1','2','■','3','4','−','+'][i],40+i*52,250)
    }
    c.fillStyle='#9ca5a9';c.font='14px sans-serif'
    c.fillText('INCLINE                  QUICK START                  SPEED',28,295)
  })
  const logo=tex(512,112,c=>{
    c.fillStyle='#191b1e';c.fillRect(0,0,512,112)
    c.fillStyle='#d63b30'
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(20+i*24,82);c.lineTo(47+i*24,25)
      c.lineTo(63+i*24,25);c.lineTo(36+i*24,82);c.fill()
    }
    c.fillStyle='#e3e5e5';c.font='italic bold 49px sans-serif'
    c.fillText('FORZA',115,73)
    c.fillStyle='#919598';c.font='bold 19px sans-serif'
    c.fillText('PRO SERIES',322,70)
  })
  const numeri=tex(80,512,c=>{
    c.fillStyle='#25272a';c.fillRect(0,0,80,512)
    c.font='bold 20px sans-serif';c.textAlign='center'
    for(let i=0;i<16;i++){
      c.fillStyle='#d5d6d5';c.fillText(String((i+1)*5),40,i*32+22)
      c.fillStyle='#08090a';c.fillRect(0,i*32+30,80,2)
    }
  })
  const fori=tex(64,1024,c=>{
    c.fillStyle='#26282b';c.fillRect(0,0,64,1024)
    for(let i=0;i<24;i++){
      const y=22+i*42
      c.fillStyle='#55585a';c.beginPath();c.arc(32,y,10,0,Math.PI*2);c.fill()
      c.fillStyle='#090a0b';c.beginPath();c.arc(32,y+1,8,0,Math.PI*2);c.fill()
    }
  })
  return {
    telaio:std(0x25272a,.43,.68),bordo:std(0x414448,.39,.65),
    nero:std(0x111315,.65,.16),gomma:std(0x17181a,.86,.04),
    pelle:std(0x202124,.48,.06),cucitura:std(0x515254,.65,.08),
    acciaio:std(0xa6aaad,.28,.88),ferro:std(0x565a5e,.36,.78),
    rosso:std(0xb72d24,.42,.4),cavo:std(0x101113,.52,.45),
    nastro:std(0xffffff,.88,.02,{map:n}),
    display:std(0xffffff,.31,.12,{map:display,emissive:0xffffff,
      emissiveMap:display,emissiveIntensity:.23}),
    logo:std(0xffffff,.45,.2,{map:logo}),
    numeri:std(0xffffff,.5,.3,{map:numeri}),
    fori:std(0xffffff,.48,.55,{map:fori})
  }
}

// Coordinate dei pezzi nel riferimento della macchina.
function officina(P,M){
  const parti={}
  let put=P
  const b=(m,w,h,d,x,y,z,ry=0,rx=0,rz=0,r=0)=>
    put(M[m],r?sm(w,h,d,r):bx(w,h,d),x,y,z,ry,rx,rz)
  const c=(m,r,h,x,y,z,ry=0,rx=0,rz=0,s=16)=>
    put(M[m],cy(r,r,h,s),x,y,z,ry,rx,rz)
  const fac=(m,w,h,x,y,z,ry=0,rx=0,rz=0)=>
    put(M[m],pl(w,h),x,y,z,ry,rx,rz)
  function asta(m,r,a,b,s=12,quadra=false){
    const u=new T.Vector3(...a),v=new T.Vector3(...b)
    const dir=v.clone().sub(u),l=dir.length()
    if(l<.00001)return
    const q=new T.Quaternion().setFromUnitVectors(
      new T.Vector3(0,1,0),dir.normalize())
    const e=new T.Euler().setFromQuaternion(q,'YXZ')
    u.lerp(v,.5)
    put(M[m],quadra?bx(r,l,r):cy(r,r,l,s),u.x,u.y,u.z,e.y,e.x,e.z)
  }
  const tr=(a,b,w=.065,m='telaio')=>asta(m,w,a,b,4,true)
  const tubo=(a,b,r=.022,m='telaio',s=12)=>asta(m,r,a,b,s)
  function muovi(nome,pivot,fn){
    const g=parti[nome]??={pivot,pieces:[]}
    const old=put
    put=(m,g0,x,y,z,ry=0,rx=0,rz=0)=>g.pieces.push([m,g0,x,y,z,ry,rx,rz])
    fn();put=old
  }
  function piede(x,z,w=.13,d=.13){
    b('gomma',w,.028,d,x,.014,z,0,0,0,.008)
    b('ferro',w*.9,.014,d*.9,x,.035,z)
  }
  function vite(x,y,z,r=.012){
    c('acciaio',r,.009,x,y,z,0,H,0,6)
  }
  function pad(x,y,z,w,h,d,rx=0){
    b('pelle',w,h,d,x,y,z,0,rx,0,.035)
    const co=Math.cos(rx),si=Math.sin(rx)
    for(const s of D){
      const dy=h*.47,dz=s*d*.37
      b('cucitura',w*.83,.003,.003,x,y+dy*co-dz*si,z+dy*si+dz*co,0,rx)
      const dx=s*w*.42
      b('cucitura',.003,.003,d*.74,x+dx,y+dy*co,z+dy*si,0,rx)
    }
  }
  function schiena(x,y,z,w,h,rx=-.13){
    b('pelle',w,h,.105,x,y,z,0,rx,0,.036)
    for(const s of D)b('cucitura',.003,h*.86,.003,x+s*w*.41,
      y-.052*Math.sin(rx),z+.052*Math.cos(rx),0,rx)
  }
  function console(y,z,w=.41){
    const a=-.34,h=w*.68
    b('nero',w,h,.079,0,y,z,0,a,0,.024)
    fac('display',w*.89,h*.84,0,y-.041*Math.sin(a),z+.041*Math.cos(a),0,a)
    b('bordo',w*.77,.024,.115,0,y-h*.51,z+.043,0,a,0,.01)
    b('rosso',.052,.014,.032,0,y-h*.49,z+.098,0,a,0,.005)
  }
  function base(w,l){
    for(const s of D){
      const z=s*l/2
      b('telaio',w,.07,.085,0,.068,z,0,0,0,.012)
      for(const t of D)piede(t*(w/2-.055),z,.105,.115)
    }
    b('telaio',.09,.085,l,0,.105,0)
  }
  function ruota(x,y,z,r){
    c('nero',r,.115,x,y,z,0,0,H,32)
    for(const s of D){
      c('bordo',r*.87,.012,x+s*.06,y,z,0,0,H,28)
      c('rosso',r*.69,.015,x+s*.067,y,z,0,0,H,28)
      c('telaio',r*.62,.018,x+s*.073,y,z,0,0,H,28)
      c('acciaio',r*.15,.04,x+s*.085,y,z,0,0,H)
    }
  }
  function disco(x,y,z,r=.215,d=.048){
    c('gomma',r,d,x,y,z,0,0,H,24)
    for(const s of D){
      c('nero',r*.79,.008,x+s*d/2,y,z,0,0,H,20)
      c('ferro',r*.25,.012,x+s*(d/2+.004),y,z,0,0,H,14)
    }
  }
  function carrucola(x,y,z){
    c('nero',.064,.041,x,y,z,0,0,H,20)
    c('ferro',.043,.05,x,y,z,0,0,H)
    c('acciaio',.014,.06,x,y,z,0,0,H,8)
  }
  function torre(x,z,h=1.86){
    for(const s of D){
      const X=x+s*.245
      piede(X,z,.13,.43)
      b('telaio',.078,h-.1,.135,X,h/2,z,0,0,0,.018)
      c('acciaio',.014,h-.28,x+s*.119,h/2,z+.045)
      vite(X,h-.16,z+.071)
    }
    b('bordo',.57,.14,.19,x,h-.074,z,0,0,0,.032)
    b('telaio',.55,.105,.27,x,.092,z,0,0,0,.016)
    b('nero',.42,h-.26,.026,x,h/2,z-.082)
    fac('logo',.285,.062,x,h-.074,z+.097)
    carrucola(x,h-.16,z+.055)
    tubo([x,.72,z+.05],[x,h-.15,z+.05],.005,'cavo',8)
    muovi('pacco',[x,.16,z+.05],()=>{
      for(let i=0;i<16;i++){
        const y=.172+i*.039
        b('ferro',.365,.035,.16,x,y,z+.05)
        b('telaio',.32,.031,.009,x,y,z+.132)
      }
      fac('numeri',.062,.624,x-.085,.465,z+.138)
      c('rosso',.018,.06,x,.388,z+.163,0,H)
      b('acciaio',.13,.027,.1,x,.79,z+.05)
    })
  }
  return {b,c,fac,tr,tubo,muovi,piede,vite,pad,schiena,console,base,
    ruota,disco,carrucola,torre,parti}
}

export function tapis(P,M){
  const {b,c,fac,tr,tubo,piede,vite,console,parti}=officina(P,M)
  b('nero',.835,.13,1.98,0,.137,0,0,0,0,.045)
  fac('nastro',.59,1.6,0,.205,.135,0,-H)
  for(const s of D){
    const x=s*.367
    for(const t of D)piede(x,t*.835,.11,.21)
    b('bordo',.115,.052,1.84,x,.208,.04,0,0,0,.014)
    for(let i=-1;i<=1;i++)b('gomma',.009,.005,1.58,x+i*.025,.236,.13)
    tr([x,.2,-.54],[x,1.14,-.795],.08)
    b('nero',.106,.108,.54,x,1.115,-.54,0,0,0,.026)
    tubo([x,1.12,-.42],[x,1.09,-.13],.033,'gomma')
    c('acciaio',.034,.035,x,1.105,-.285,0,H)
    vite(x,.15,1)
    b('rosso',.063,.012,.09,x,.24,.84)
  }
  b('bordo',.79,.16,.34,0,.245,-.82,0,-.09,0,.04)
  b('nero',.85,.115,.25,0,1.135,-.765,0,0,0,.03)
  for(const s of D)c('gomma',.06,.012,s*.302,1.195,-.76)
  tr([0,1.16,-.76],[0,1.36,-.815],.078)
  console(1.43,-.817,.48)
  fac('logo',.22,.048,0,.249,-.641)
  return parti
}

export function scala(P,M){
  const {b,c,tr,tubo,piede,muovi,console,fac,parti}=officina(P,M)
  b('nero',.79,.155,1.43,0,.116,0,0,0,0,.035)
  b('telaio',.745,.93,.35,0,.575,-.53,0,0,0,.045)
  for(const s of D){
    const x=s*.385
    for(const t of D)piede(x,t*.56)
    b('bordo',.098,.235,1.67,x,.614,-.015,0,.63,0,.035)
    tr([x,.16,-.56],[x,1.14,-.55],.088)
    tubo([x,.47,.45],[x,1.13,.26],.03)
    tubo([x,1.13,.26],[x,1.56,-.44],.03,'gomma')
    tubo([x,1.56,-.44],[x,1.55,-.63],.03)
    tubo([x,1.55,-.63],[x,1.05,-.62],.03)
    c('ferro',.115,.024,x+s*.05,.29,.478,0,0,H,24)
  }
  muovi('gradino',[0,.242,.535],()=>{
    {
      const y=.242,z=.535
      b('gomma',.67,.048,.25,0,y,z,0,0,0,.009)
      b('nero',.655,.176,.027,0,y-.104,z+.108)
      b('bordo',.66,.018,.024,0,y+.021,z+.108)
      for(let j=-2;j<=2;j++)b('nero',.63,.005,.009,0,y+.026,z+j*.035)
    }
  })
  b('telaio',.8,.086,.11,0,1.54,-.605)
  tr([0,1.53,-.605],[0,1.79,-.67],.075)
  console(1.83,-.67,.447)
  fac('logo',.21,.046,0,.115,.718)
  return parti
}

export function ellittica(P,M){
  const {b,c,tr,tubo,base,ruota,muovi,console,parti}=officina(P,M)
  base(.695,1.57)
  for(const s of D){
    const x=s*.196
    b('ferro',.046,.048,1.36,x,.118,.089)
    tr([x,.14,-.72],[s*.08,.38,-.55])
    tr([x,.14,.74],[0,.145,.77],.045)
  }
  tr([0,.23,-.53],[0,1.42,-.39],.095)
  b('nero',.23,.31,.38,0,.352,-.54,0,0,0,.055)
  muovi('volano',[0,.36,-.55],()=>{
    ruota(0,.36,-.55,.274)
    for(const s of D){
      tr([s*.11,.36,-.55],[s*.11,.36+s*.135,-.55],.036,'ferro')
      c('acciaio',.023,.12,s*.152,.36+s*.135,-.55,0,0,H)
    }
  })
  c('ferro',.045,.52,0,1.16,-.42,0,0,H)
  for(const s of D){
    const x=s*.207,y=.36+s*.135
    muovi(s<0?'braccioS':'braccioD',[0,1.16,-.42],()=>{
      tubo([x,.29,-.29],[x,1.16,-.42],.027)
      tubo([x,1.16,-.42],[s*.287,1.46,-.26],.025)
      tubo([s*.287,1.46,-.26],[s*.295,1.68,-.34],.027,'gomma')
      c('bordo',.059,.063,x,1.16,-.42,0,0,H)
      c('rosso',.022,.071,x,1.16,-.42,0,0,H)
    })
    muovi(s<0?'pedaleS':'pedaleD',[0,y,-.55],()=>{
      tr([x,y,-.55],[x,.211,.68],.043,'ferro')
      const yp=y+(.211-y)*.62
      b('nero',.163,.044,.424,x,yp+.036,.21,0,0,0,.016)
      for(let i=-3;i<=3;i++)b('gomma',.137,.009,.014,x,yp+.062,.21+i*.046)
      c('gomma',.047,.062,x,.19,.68,0,0,H)
      tubo([x,.29,-.29],[x,y+(.211-y)*.21,-.29],.018,'acciaio')
    })
    tubo([0,1.29,-.4],[s*.16,1.33,-.26],.021)
    tubo([s*.16,1.33,-.26],[s*.16,1.48,-.31],.023,'gomma')
  }
  console(1.545,-.4,.375)
  return parti
}

export function bici(P,M){
  const {b,c,tr,tubo,base,ruota,muovi,console,pad,fac,parti}=officina(P,M)
  base(.59,1.02)
  tr([0,.13,.44],[0,.68,.26],.085)
  tr([0,.12,-.45],[0,.86,-.345],.08)
  tr([0,.34,.06],[0,.76,-.35],.09)
  tr([0,.36,.065],[0,.62,.29],.072)
  b('nero',.142,.235,.63,0,.327,-.119,0,.06,0,.052)
  ruota(0,.343,-.32,.232)
  c('bordo',.117,.18,0,.343,.066,0,0,H,24)
  c('acciaio',.027,.32,0,.343,.066,0,0,H)
  muovi('pedali',[0,.343,.066],()=>{
    for(const s of D){
      const x=s*.112,y=.343+s*.163
      tr([x,.343,.066],[x,y,.066],.029,'acciaio')
      c('acciaio',.012,.115,s*.16,y,.066,0,0,H)
    }
  })
  for(const s of D)muovi(s<0?'appoggioS':'appoggioD',[s*.182,.343+s*.163,.066],()=>{
    const y=.343+s*.163
    b('gomma',.112,.031,.092,s*.182,y,.066,0,0,0,.009)
    b('rosso',.061,.012,.005,s*.182,y,.114)
  })
  tr([0,.62,.27],[0,.918,.323],.046,'acciaio')
  b('telaio',.065,.047,.232,0,.921,.29)
  pad(0,.979,.333,.265,.083,.202)
  pad(0,.968,.191,.117,.072,.16)
  c('rosso',.027,.037,.057,.669,.267,0,0,H)
  tr([0,.79,-.353],[0,1.125,-.4],.053,'acciaio')
  for(const s of D){
    tubo([0,1.102,-.4],[s*.235,1.102,-.34],.024)
    tubo([s*.235,1.102,-.34],[s*.235,1.18,-.16],.023,'gomma')
    tubo([s*.235,1.18,-.16],[s*.19,1.292,-.235],.022,'gomma')
  }
  console(1.29,-.405,.305)
  fac('logo',.136,.03,0,.335,.207,H)
  return parti
}

function seduta(o,z=.12){
  const {b,c,tr,pad,piede}=o
  b('telaio',.65,.075,.105,0,.075,z+.23,0,0,0,.012)
  for(const s of D)piede(s*.27,z+.23)
  tr([0,.085,z+.23],[0,.39,z],.085)
  c('acciaio',.031,.16,0,.416,z)
  b('bordo',.32,.045,.335,0,.483,z)
  pad(0,.551,z,.43,.105,.404)
  c('rosso',.025,.052,.066,.37,z+.018,0,0,H)
}

export function pressa(P,M){
  const o=officina(P,M)
  const {b,c,tr,tubo,torre,schiena,muovi,carrucola,parti}=o
  torre(0,-.605,1.76)
  seduta(o,.165)
  tr([0,.109,-.61],[0,.109,.398],.09)
  tr([0,.13,-.31],[0,1.49,-.246],.085)
  tr([0,.69,-.27],[0,1.36,-.21],.072)
  schiena(0,.976,-.112,.392,.775,-.13)
  tr([0,1.47,-.25],[0,1.51,-.445],.085)
  c('ferro',.061,1.01,0,1.486,-.274,0,0,H,20)
  carrucola(0,1.53,-.39)
  tubo([0,1.6,-.55],[0,1.585,-.39],.005,'cavo')
  muovi('braccio',[0,1.486,-.274],()=>{
    for(const s of D){
      const x=s*.444
      c('bordo',.091,.082,x,1.486,-.274,0,0,H,24)
      c('acciaio',.029,.095,x,1.486,-.274,0,0,H)
      tr([x,1.486,-.274],[x,1.175,.174],.058)
      tr([x,1.175,.174],[x,1.065,.386],.058)
      tubo([x,1.065,.386],[s*.237,1.065,.386],.024,'gomma')
      c('rosso',.025,.015,s*.245,1.065,.386,0,0,H)
      tubo([x,1.065,.386],[x,1.25,.386],.023,'gomma')
    }
    b('ferro',.86,.049,.054,0,1.473,-.33)
  })
  return parti
}

export function legext(P,M){
  const o=officina(P,M)
  const {b,c,tr,tubo,torre,schiena,muovi,carrucola,parti}=o
  torre(-.618,-.18,1.64)
  seduta(o,.03)
  tr([-.62,.094,-.18],[0,.094,-.18],.088)
  tr([0,.1,-.18],[0,.1,.264],.088)
  tr([0,.112,-.18],[0,1.15,-.41],.075)
  schiena(0,.892,-.251,.412,.66,-.24)
  for(const s of D){
    const x=s*.269
    tr([0,.465,.064],[x,.465,.064],.044)
    tubo([x,.465,.064],[x,.632,.064],.019)
    tubo([x,.632,-.075],[x,.632,.155],.022,'gomma')
  }
  tr([-.298,.115,-.18],[-.298,.565,.302],.065)
  carrucola(-.301,.562,.302)
  tubo([-.618,1.48,-.129],[-.301,.562,.302],.005,'cavo')
  muovi('leva',[-.301,.562,.302],()=>{
    c('bordo',.153,.056,-.349,.562,.302,0,0,H,32)
    c('nero',.116,.061,-.349,.562,.302,0,0,H,28)
    c('acciaio',.03,.095,-.349,.562,.302,0,0,H)
    tr([-.304,.562,.302],[-.304,.184,.491],.057)
    c('acciaio',.021,.651,0,.184,.491,0,0,H)
    for(const s of D){
      c('pelle',.084,.225,s*.137,.184,.491,0,0,H,24)
      c('bordo',.068,.011,s*.251,.184,.491,0,0,H,20)
    }
    c('rosso',.02,.049,-.396,.484,.369,0,0,H)
  })
  return parti
}

export function lat(P,M){
  const o=officina(P,M)
  const {b,c,tr,tubo,torre,muovi,carrucola,parti}=o
  torre(0,-.595,2.185)
  seduta(o,.247)
  tr([0,.105,-.59],[0,.105,.475],.09)
  for(const s of D){
    tr([s*.214,2.08,-.585],[s*.115,2.172,.237],.067)
    tr([s*.214,1.76,-.585],[s*.146,2.139,-.132],.047)
  }
  b('telaio',.31,.064,.08,0,2.17,.23)
  carrucola(0,2.113,.228)
  tubo([0,2.075,-.54],[0,2.168,.228],.005,'cavo')
  tubo([0,2.113,.287],[0,1.928,.287],.005,'cavo')
  tr([0,.131,-.035],[0,.727,-.035],.057)
  c('acciaio',.021,.642,0,.742,-.035,0,0,H)
  for(const s of D){
    c('pelle',.079,.229,s*.151,.742,-.035,0,0,H,24)
    c('bordo',.064,.011,s*.27,.742,-.035,0,0,H)
  }
  muovi('barra',[0,1.928,.287],()=>{
    c('acciaio',.017,.09,0,1.9,.287)
    c('ferro',.027,.106,0,1.858,.287,0,0,H)
    for(const s of D){
      tubo([0,1.858,.287],[s*.377,1.858,.287],.016,'acciaio')
      tubo([s*.377,1.858,.287],[s*.61,1.752,.287],.022,'gomma')
      c('rosso',.023,.014,s*.377,1.858,.287,0,0,H)
    }
  })
  return parti
}

export function cavi(P,M){
  const o=officina(P,M)
  const {b,c,tr,tubo,torre,piede,muovi,carrucola,fac,parti}=o
  for(const s of D){
    const x=s*1.49,u=s*1.235
    torre(x,-.25,2.245)
    for(const t of D){
      const X=x+t*.227
      b('telaio',.079,.075,1.028,X,.077,.045)
      piede(X,.505)
      tr([X,.108,.462],[X,.845,-.217],.052)
    }
    b('telaio',.081,2.13,.08,u,1.118,.341)
    tr([u,2.145,.341],[x,2.145,-.25],.075)
    tr([u,.096,.341],[x,.096,-.25],.075)
    fac('fori',.065,1.83,u,1.118,.382)
    b('bordo',.127,.179,.137,u,1.213,.35,0,0,0,.014)
    c('rosso',.021,.055,u+s*.077,1.213,.35,0,0,H)
    carrucola(u,1.213,.444)
    carrucola(u,2.092,.341)
    tubo([x,2.117,-.193],[u,2.151,.341],.005,'cavo',8)
    tubo([u,2.09,.395],[u,1.215,.395],.005,'cavo',8)
    tubo([u,1.215,.494],[u-s*.132,1.17,.584],.005,'cavo',8)
    const a=u-s*.132
    muovi(s>0?'maniglia dx':'maniglia sx',[a,1.17,.584],()=>{
      for(const t of D)tubo([a,1.17,.584],[a-s*.095,1.17+t*.09,.652],.009,'ferro',8)
      c('gomma',.019,.19,a-s*.095,1.17,.652)
      c('rosso',.021,.014,a-s*.095,1.255,.652)
    })
  }
  b('telaio',3.56,.116,.122,0,2.178,-.246,0,0,0,.02)
  b('bordo',2.55,.075,.08,0,2.156,.337)
  for(const s of D){
    tr([s*1.25,2.138,-.242],[s*.859,2.138,.334],.057)
    tubo([s*.19,2.113,.339],[s*.44,2.035,.505],.022,'gomma')
    tubo([s*.44,2.035,.505],[s*.618,2.073,.336],.021)
  }
  fac('logo',.298,.065,0,2.179,-.183)
  return parti
}

export function rack(P,M){
  const {b,c,fac,tr,tubo,piede,vite,disco,parti,muovi}=officina(P,M)
  for(const s of D){
    const x=s*.571
    b('telaio',.092,.09,1.595,x,.079,0)
    for(const t of D){
      const z=t*.55
      piede(x,t*.714,.151,.159)
      b('telaio',.084,2.247,.084,x,1.169,z)
      fac('fori',.068,1.89,x,1.158,z+.043)
      fac('fori',.068,1.89,x+s*.043,1.158,z,s*H)
      b('bordo',.105,.18,.109,x,.177,z)
      vite(x,.214,z+.059)
      vite(x,2.191,z+.046)
    }
    b('telaio',.073,.093,1.186,x,2.211,0)
    b('bordo',.08,.085,1.12,x,.748,0)
    b('telaio',.109,.185,.115,x,1.275,.55)
    b('ferro',.101,.039,.159,x,1.235,.646)
    b('gomma',.101,.055,.028,x,1.27,.717)
    tr([x,.115,-.757],[x,.433,-.551],.059)
    for(let i=0;i<3;i++){
      const y=.355+i*.489
      c('acciaio',.025,.365,x+s*.206,y,-.55,0,0,H)
      for(let j=0;j<2;j++)disco(x+s*(.097+j*.055),y,-.55,.211-i*.022,.047)
    }
  }
  b('telaio',1.22,.087,.086,0,2.211,-.55)
  b('telaio',1.213,.081,.082,0,.083,-.55)
  tubo([-.575,2.173,.55],[.575,2.173,.55],.024,'telaio',20)
  muovi('bilanciere',[0,1.286,.653],()=>{
  c('acciaio',.015,2.19,0,1.286,.653,0,0,H,20)
  for(const s of D){
    c('acciaio',.025,.412,s*.885,1.286,.653,0,0,H)
    c('ferro',.044,.037,s*.694,1.286,.653,0,0,H)
    for(let j=0;j<2;j++)disco(s*(.75+j*.056),1.286,.653,.225,.05)
    c('rosso',.036,.039,s*.862,1.286,.653,0,0,H)
  }
  })
  fac('logo',.252,.055,0,2.21,-.505)
  return parti
}

export function panca(P,M){
  const {b,tr,piede,pad,vite,fac,parti}=officina(P,M)
  for(const s of D){
    const z=s*.462
    b('telaio',.495,.069,.083,0,.069,z,0,0,0,.012)
    for(const t of D)piede(t*.2,z,.111,.113)
    tr([0,.09,z],[0,.355,s*.371],.079)
    b('ferro',.268,.038,.105,0,.356,s*.371)
    for(const t of D)vite(t*.093,.354,s*.371+.055)
  }
  b('telaio',.084,.077,1.121,0,.318,0)
  pad(0,.426,-.153,.319,.105,.911)
  pad(0,.426,.46,.319,.105,.288)
  fac('logo',.151,.033,0,.423,.606)
  return parti
}

export function manubri(P,M){
  const {b,c,tr,piede,vite,fac,parti}=officina(P,M)
  for(const s of D){
    const x=s*1.451
    b('telaio',.068,.071,.824,x,.074,0)
    for(const t of D)piede(x,t*.344,.096,.121)
    tr([x,.092,.31],[x,.859,-.219],.069)
    tr([x,.092,-.325],[x,.859,-.219],.069)
    b('bordo',.084,.075,.305,x,.829,-.182,0,0,0,.013)
    vite(x,.822,-.024)
  }
  for(let j=0;j<2;j++){
    const y=.331+j*.403,z=.192-j*.398
    for(const s of D){
      b('telaio',2.942,.071,.053,0,y,z+s*.123)
      b('gomma',2.913,.016,.063,0,y+.043,z+s*.123)
    }
    b('bordo',2.945,.041,.308,0,y-.045,z)
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.283,k=i+(1-j)*10
      const r=.068+k*.0034,d=.064+k*.0015,Y=y+.049+r
      c('acciaio',.016,.303,x,Y,z,0,H,0,12)
      for(const s of D){
        const Z=z+s*(.081+d/2)
        c('gomma',r,d,x,Y,Z,0,H,0,16)
        c('nero',r*.76,.008,x,Y,Z+s*d/2,0,H,0,12)
        c('ferro',r*.245,.011,x,Y,Z+s*(d/2+.004),0,H,0,10)
      }
    }
  }
  fac('logo',.209,.046,0,.734,-.055)
  return parti
}

export function slitta(P,M){
  const o=officina(P,M),{b,c,tr,tubo,vite,muovi,parti}=o
  muovi('slitta',[0,0,0],()=>{
  for(const s of D){
    const x=s*.286
    b('gomma',.105,.028,1.019,x,.014,0,0,0,0,.008)
    b('telaio',.092,.069,.995,x,.061,0,0,0,.013)
    for(const t of D){
      const z=t*.394
      tr([x,.055,t*.46],[x,.116,t*.563],.069)
      b('bordo',.109,.129,.114,x,.119,z)
      tubo([x,.105,z],[x,.908,z],.028)
      c('gomma',.03,.211,x,.816,z)
      c('rosso',.031,.017,x,.704,z)
      vite(x,.13,z+.059)
    }
  }
  for(const s of D)b('telaio',.57,.073,.072,0,.065,s*.271)
  b('bordo',.465,.035,.55,0,.098,0,0,0,0,.012)
  c('acciaio',.024,.509,0,.367,0)
  for(let i=0;i<4;i++){
    const y=.144+i*.056
    c('gomma',.216,.05,0,y,0,0,0,0,32)
    c('nero',.17,.007,0,y+.026,0,0,0,0,28)
    c('ferro',.048,.01,0,y+.03,0,0,0,0,16)
  }
  })
  return parti
}

export function kettlebell(P,M){
  const {b,c,tubo,parti}=officina(P,M)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.275,r=.076+i*.0066,y=r*.89
    const g=new T.SphereGeometry(r,16,10)
    g.scale(1,.93,1)
    P(M.telaio,g,x,y,0)
    c('gomma',r*.51,.019,x,.0095,0)
    const w=r*.77,h=y+r*1.66
    for(const s of D){
      tubo([x+s*r*.69,y+r*.49,0],[x+s*w,h-.036,0],.017,'ferro')
      tubo([x+s*w,h-.036,0],[x+s*(w-.027),h,0],.017,'ferro')
    }
    tubo([x-w+.027,h,0],[x+w-.027,h,0],.017,'ferro')
    c('nero',r*.355,.009,x,y,r*.966,0,H,0,16)
    b('rosso',r*.41,.011,.006,x,y,r*.966+.006)
  }
  return parti
}

export function wallball(P,M){
  const {b,c,tr,piede,fac,parti}=officina(P,M)
  for(const s of D){
    const x=s*.781
    b('telaio',.069,.065,.654,x,.063,0)
    for(const t of D)piede(x,t*.265,.098,.109)
    tr([x,.085,-.236],[x,1.464,-.236],.062)
    tr([x,.083,.269],[x,.564,-.236],.052)
  }
  for(let j=0;j<3;j++){
    const y=.173+j*.45
    for(const s of D){
      b('telaio',1.598,.055,.045,0,y,s*.132)
      b('bordo',.054,.05,.444,s*.78,y,-.046)
    }
    b('telaio',1.59,.036,.034,0,y+.178,-.235)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.376,r=.171,Y=y+.151
      P(i%2?M.pelle:M.gomma,new T.SphereGeometry(r,18,12),x,Y,0)
      for(const a of [-.69,.69]){
        const g=new T.TorusGeometry(r*.998,.0024,4,22)
        P(M.bordo,g,x,Y,0,a,0,.22)
      }
      c('nero',.051,.007,x,Y,r-.003,0,H,0,16)
      b('rosso',.046,.009,.004,x,Y,r+.002)
    }
  }
  b('telaio',1.61,.083,.064,0,1.45,-.236)
  fac('logo',.258,.056,0,1.45,-.202)
  return parti
}

