import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js'
import {piano,qui} from './luogo.js'
import * as Or from './ornati.js'
import * as Ar from './arredoandrone.js'
import * as Ve from './arredovesper.js'

const PI=Math.PI,H=PI/2
const pareti=[[-4.94,-4.5,.06,4.5],[4.94,-4.5,.06,4.5],[0,-8.94,5,.06]]
const laterali=[-1.55,-4,-6.45]
const fondo=[-1.55,1.05]
const sedili=[
 ...laterali.flatMap(z=>[[-4.44,z-.39,90,.47],[-4.44,z+.39,90,.47]]),
 ...fondo.flatMap(x=>[[x-.39,-8.39,180,.47],[x+.39,-8.39,180,.47]])
]
const panche=[[-4.45,-4,.42,3.54],[-.25,-8.42,2.52,.42]]
const tavoli=[
 ...laterali.map(z=>[-3.38,z,.48,.48]),
 ...fondo.map(x=>[x,-7.31,.48,.48])
]
const banco=[[3,-3.65,.48,2.45],[4.57,-3.65,.31,2.65]]
export const INGOMBRI={
 caffe:[...pareti,...panche,...tavoli,...banco,[3.95,-7.84,.68,.67],[-4.15,-8.25,.43,.43]],
 libreria:[...pareti,...panche,[-3.28,-4,.55,3.07],
 ...tavoli.slice(3),...banco,[4.62,-7.45,.27,1.32],
 [3.36,-7.97,.55,.55],[-4.19,-8.12,.52,.62],[3.94,-6.99,.41,.56]],
 seteria:[...pareti,...panche,...tavoli.slice(3),[-3.25,-4,.54,2.86],
 ...banco,[3.72,-7.97,.97,.56],[-4.1,-8.19,.47,.47],
 [1.91,-.75,.34,.34]]
}
export const SEDUTE={
 caffe:sedili.map(a=>[...a]),
 libreria:sedili.map(a=>[...a]),
 seteria:sedili.map(a=>[...a])
}
export const GENTE={
 caffe:[[3.9,-2.4,270,'barista'],[3.91,-4.85,270,'cameriere'],
 [1.98,-2.12,90,'cliente'],[1.93,-4.65,90,'cliente'],
 [-2.32,-1.62,270,'cliente'],[-2.25,-5.66,270,'cameriere'],
 [.12,-6.45,0,'cliente'],[.11,-2.98,180,'cliente']],
 libreria:[[3.91,-3.15,270,'libraio'],[1.98,-3.2,90,'cliente'],
 [-2.15,-1.87,270,'lettore'],[-2.15,-4.78,270,'lettore'],
 [.45,-6.37,0,'cliente'],[2.62,-6.83,90,'lettore'],
 [.42,-2.21,180,'cliente']],
 seteria:[[3.92,-2.45,270,'commessa'],[3.92,-4.9,270,'sarto'],
 [1.98,-2.39,90,'cliente'],[-2.12,-3.05,270,'commessa'],
 [-2.11,-5.25,270,'cliente'],[.32,-6.25,0,'cliente'],
 [.22,-1.39,90,'cliente']]
}

function bottega(K,M,O,A,V,tipo){
 const I=K.i
 const B=(m,x,y,z,w,h,d,a=0)=>I(m,bx(w,h,d),x,y,z,a)
 const R=(m,x,y,z,w,h,d,r=.025,a=0)=>I(m,rb(w,h,d,r),x,y,z,a)
 const C=(m,x,y,z,r,h,n=20)=>I(m,cy(r,r,h,n),x,y,z)
 const ar=(f,l,x,y,z,a,...p)=>K.arreda(I,f,l,x,y,z,a,...p)
 const oro=M.ottone,ferro=M.ferro,bianco=std(0xf4ead5,.29,0)
 const legno=std([0x533023,0x422516,0x64412d][tipo],.35,0)
 const scuro=std(0x261712,.42,0),crema=std([0xe5ceb0,0xc3a77c,0xead8bf][tipo],.78,0)
 const velluto=std([0x721e2d,0x27463b,0x245357][tipo],.91,0)
 const luce=K.lit(std(0xffedc4,.34,0,{emissive:0xffcb78}),.32,1.65)
 const spec=std(0xb9c9c4,.105,.87)
 const vetro=std(0xc9e6ea,.09,.04,{transparent:true,opacity:.23,depthWrite:false})
 const marmo=M.marmo
 const tinta=[0xb68b51,0x775331,0xc6a067][tipo]
 const filetto=std(tinta,.32,.55)
 const pav=tipo===1?legno:marmo
 K.pavimento(piano([[-5,5,-9,0]],0,[1.15,1.15]),pav)
 // Fasce perimetrali e intarsi del pavimento
 for(const x of [-4.78,4.78])B(scuro,x,.009,-4.5,.105,.016,9)
 for(const z of [-8.78,-.19])B(scuro,0,.009,z,9.6,.016,.105)
 for(const x of [-4.65,4.65])B(oro,x,.012,-4.5,.022,.012,8.6)
 if(tipo!==1){
  for(let j=0;j<8;j++)for(let i=0;i<9;i++)
   B(scuro,i-4,.012,-.85-j,.095,.012,.095,PI/4)
 }else{
  for(let i=0;i<19;i++)B(scuro,-4.5+i*.5,.006,-4.5,.009,.009,8.6)
 }
 B(crema,0,2.5,-8.94,10,5,.12)
 for(const s of [-1,1])B(crema,s*4.94,2.5,-4.5,.12,5,9)
 B(crema,0,4.97,-4.5,10,.06,9)
 // Cassettoni con doppia cornice e rosette
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  const x=-4+i*2,z=-1.125-j*2.25
  B(bianco,x,4.925,z,1.84,.035,2.09)
  for(const s of [-1,1]){
   B(filetto,x+s*.84,4.892,z,.028,.03,1.91)
   B(filetto,x,4.892,z+s*.95,1.7,.03,.028)
  }
  C(filetto,x,4.884,z,.125,.032,12)
  C(bianco,x,4.862,z,.078,.025,12)
 }
 for(let i=0;i<=5;i++)B(tipo===1?legno:bianco,-5+2*i,4.84,-4.5,.13,.2,9)
 for(let j=0;j<=4;j++)B(tipo===1?legno:bianco,0,4.84,-2.25*j,10,.2,.13)
 const cornici=[[.13,.25,.13],[.93,.105,.16],[1.04,.042,.19],[4.36,.1,.17],[4.53,.22,.24],[4.69,.105,.31]]
 for(const [y,h,d] of cornici){
  const m=y===1.04||y===4.36?oro:y<1?legno:tipo===1?legno:bianco
  B(m,0,y,-8.88+d/2,9.8,h,d)
  for(const s of [-1,1])B(m,s*(4.88-d/2),y,-4.5,d,h,9)
 }
 for(let i=0;i<10;i++){
  const x=-4.41+i*.98
  B(legno,x,.51,-8.85,.955,.78,.085)
  B(scuro,x,.51,-8.795,.78,.57,.03)
  B(legno,x,.51,-8.77,.72,.51,.025)
 }
 for(const s of [-1,1])for(let i=0;i<9;i++){
  const z=-.5-i
  B(legno,s*4.84,.51,z,.09,.78,.98)
  B(scuro,s*4.78,.51,z,.032,.57,.81)
  B(legno,s*4.76,.51,z,.025,.51,.75)
 }
 // Cornici in un sistema locale con faccia verso la stanza
 function quadro(x,y,z,a,w,h,m){
  const P=qui(I,x,y,z,a)
  P(m,pl(w,h),0,0,.018)
  for(const s of [-1,1]){
   P(legno,bx(.095,h+.18,.115),s*(w/2+.045),0,0)
   P(oro,bx(.035,h+.075,.13),s*(w/2+.005),0,.025)
   P(legno,bx(w+.18,.095,.115),0,s*(h/2+.045),0)
   P(oro,bx(w+.075,.035,.13),0,s*(h/2+.005),.025)
   P(filetto,bx(.022,h-.09,.04),s*(w/2-.055),0,.045)
   P(filetto,bx(w-.09,.022,.04),0,s*(h/2-.055),.045)
  }
 }
 function insegna(nome){
  const map=tex(1536,256,c=>{
   c.fillStyle=['#49232a','#26382f','#183e42'][tipo]
   c.fillRect(0,0,1536,256)
   c.strokeStyle='#d9b675';c.lineWidth=5;c.strokeRect(15,15,1506,226)
   c.lineWidth=2;c.strokeRect(26,26,1484,204)
   c.fillStyle='#f0d39a';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 112px Georgia, serif';c.fillText(nome,768,133,1390)
  })
  quadro(0,3.95,-8.62,0,4.25,.59,std(0xffffff,.5,0,{map}))
 }
 insegna(['CAFFE IMPERIALE','ANTICA LIBRERIA','SETERIE DORIA'][tipo])
 for(const z of [-2.18,-6.1]){
  ar(Ar.lampadario,A,0,4.73,z,0,1.08)
  C(luce,0,3.65,z,.155,.13)
 }
 for(const x of [-3.02,3.02]){
  ar(Ar.applique,A,x,2.73,-8.66,0)
  C(luce,x,2.94,-8.43,.085,.19)
 }
 // Divanetti capitonné con zoccolo e cordoncino
 function panca(x,z,a,w){
  const P=qui(I,x,0,z,a)
  P(legno,bx(w,.29,.69),0,.17,0)
  P(oro,bx(w,.035,.71),0,.29,0)
  P(velluto,rb(w,.18,.76,.055),0,.38,.015)
  P(velluto,rb(w,.88,.17,.055),0,.84,-.31)
  P(oro,bx(w,.026,.035),0,1.255,-.21)
  const n=Math.floor(w/.33)
  for(let j=0;j<3;j++)for(let i=0;i<n;i++)
   P(filetto,cy(.014,.014,.019,8),-w/2+(i+.4+.2*(j%2))*w/n,.66+j*.21,-.217,0,H)
  for(const s of [-1,1])P(legno,rb(.075,.52,.7,.025),s*(w/2-.038),.48,0)
 }
 panca(-4.45,-4,H,7.08)
 panca(-.25,-8.42,0,5.04)
 function tavolino(x,z){
  C(ferro,x,.055,z,.29,.09)
  C(oro,x,.115,z,.195,.04)
  C(ferro,x,.408,z,.065,.58)
  C(oro,x,.65,z,.105,.075)
  C(oro,x,.715,z,.465,.05,32)
  C(marmo,x,.758,z,.46,.065,32)
 }
 for(const [x,z] of tavoli.slice(tipo===0?0:3))tavolino(x,z)
 // Banco di vendita, cassetti e piano di servizio
 B(legno,3,.5,-3.65,.89,.94,4.86)
 B(scuro,3,.075,-3.65,.94,.15,4.9)
 B(oro,3,.18,-3.65,.95,.034,4.9)
 for(let i=0;i<5;i++){
  const z=-1.72-i*.965
  B(scuro,2.545,.56,z,.045,.65,.82)
  B(legno,2.515,.56,z,.035,.57,.74)
  for(const s of [-1,1])B(oro,2.49,.56,z+s*.36,.02,.57,.018)
 }
 R(tipo===1?legno:marmo,3,1.015,-3.65,1.01,.105,4.97,.027)
 B(oro,2.49,.951,-3.65,.025,.04,4.95)
 B(legno,4.57,.48,-3.65,.6,.94,5.3)
 B(marmo,4.56,.975,-3.65,.65,.075,5.33)
 for(let i=0;i<7;i++){
  const z=-1.4-i*.75
  B(scuro,4.256,.53,z,.025,.72,.68)
  B(legno,4.236,.53,z,.023,.66,.62)
  B(oro,4.205,.74,z,.055,.035,.18)
 }
 // Registratore e piccolo espositore sul banco
 R(scuro,3,1.123,-1.58,.38,.11,.44,.02)
 I(ferro,bx(.075,.255,.35),3.08,1.285,-1.58,0,0,-.22)
 B(oro,2.965,1.215,-1.58,.035,.035,.32)
 return {I,B,R,C,ar,quadro,oro,ferro,bianco,legno,scuro,crema,velluto,
  luce,spec,vetro,marmo,filetto}
}

export function caffe(K,M,O,A,V){
 const {I,B,R,C,ar,quadro,oro,ferro,bianco,legno,scuro,luce,spec,vetro,marmo}=bottega(K,M,O,A,V,0)
 const caffe=std(0x351b0e,.22,0),inox=std(0xbac0bd,.19,.88)
 const dolci=[0x8c4125,0xe6b56c,0xeee0be,0xab3438].map(v=>std(v,.48,0))
 for(const z of laterali){
  quadro(-4.79,2.72,z,H,2.02,2.48,spec)
  for(const s of [-1,1]){
   B(oro,-4.65,2.7,z+s*1.1,.09,2.95,.065)
   for(let j=0;j<5;j++)C(oro,-4.6,1.59+j*.557,z+s*1.1,.056,.095,10)
  }
 }
 for(const x of [-1.52,1.04])quadro(x,2.43,-8.75,0,2.14,1.99,spec)
 for(const z of [-1.66,-4.02,-6.38])quadro(4.79,2.76,z,-H,2.02,2.51,spec)
 for(const z of [-2.76,-5.22]){
  ar(Ar.applique,A,-4.61,2.54,z,H)
  C(luce,-4.39,2.78,z,.085,.22)
 }
 ar(Or.orologio,O,3.94,3.62,-8.68,0,.43)
 ar(Ar.pianta,A,-4.15,0,-8.25,0,1.67)
 ar(Ar.pianta,A,3.95,0,-7.84,0,2.25)
 // Macchina a leva con caldaia, gruppi e portafiltri
 R(inox,3,1.15,-4.78,.76,.16,1.47,.045)
 R(ferro,3.21,1.415,-4.78,.33,.52,1.39,.05)
 R(inox,3.02,1.62,-4.78,.71,.24,1.48,.065)
 B(oro,2.655,1.61,-4.78,.025,.065,1.36)
 for(let j=0;j<3;j++){
  const z=-4.33-j*.45
  C(inox,2.85,1.44,z,.095,.15)
  C(oro,2.85,1.36,z,.085,.033)
  I(scuro,cy(.022,.022,.24,12),2.72,1.365,z,0,0,H)
  I(oro,cy(.058,.058,.035,16),2.638,1.625,z,0,0,H)
  I(bianco,cy(.046,.046,.039,16),2.63,1.625,z,0,0,H)
  C(bianco,2.86,1.268,z,.056,.09)
 }
 for(let j=0;j<6;j++)C(bianco,3,1.79,-4.23-j*.22,.072,.097)
 for(const z of [-5.69,-3.85]){
  C(inox,3.08,1.215,z,.135,.29)
  I(vetro,cy(.135,.08,.23,18),3.08,1.47,z)
  C(caffe,3.08,1.45,z,.103,.15)
  C(scuro,3.08,1.6,z,.14,.035)
 }
 // Vetrina refrigerata a due ripiani
 const z0=-2.83
 B(marmo,3,1.125,z0,.87,.115,1.73)
 for(const x of [2.59,3.41])for(const z of [z0-.82,z0+.82])
  B(oro,x,1.49,z,.029,.68,.029)
 B(vetro,2.58,1.49,z0,.016,.65,1.65)
 for(const s of [-1,1])B(vetro,3,1.49,z0+s*.82,.82,.65,.016)
 for(const y of [1.46,1.81]){
  B(vetro,3,y,z0,.86,.021,1.68)
  B(oro,2.57,y,z0,.028,.034,1.7)
  B(luce,3.36,y-.025,z0,.035,.023,1.55)
 }
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  const z=z0-.6+i*.4,y=1.194+j*.287
  C(bianco,2.95,y,z,.17,.022)
  C(dolci[(i+j)%3],2.95,y+.064,z,.14,.11)
  C(dolci[(i+j+1)%3],2.95,y+.125,z,.145,.02)
  for(let n=0;n<5;n++)C(dolci[3],2.95+.087*Math.cos(n*1.257),y+.147,z+.087*Math.sin(n*1.257),.021,.025,8)
 }
 for(const [x,z] of tavoli){
  for(const s of [-1,1]){
   C(bianco,x+.08,.807,z+s*.2,.102,.018)
   I(bianco,cy(.055,.041,.07,14),x+.08,.848,z+s*.2)
   C(caffe,x+.08,.885,z+s*.2,.046,.004)
   B(oro,x+.17,.822,z+s*.2,.014,.009,.126)
  }
  C(oro,x-.16,.86,z,.044,.14)
  C(bianco,x-.16,.946,z,.065,.045)
 }
 for(const y of [1.58,2.1,2.62]){
  B(legno,4.55,y,-3.58,.49,.055,4.9)
  B(oro,4.29,y,-3.58,.025,.048,4.9)
  for(let i=0;i<16;i++){
   const z=-1.36-i*.295
   C(i%3===0?oro:bianco,4.52,y+.105,z,.076,.15)
   C(oro,4.52,y+.19,z,.08,.022)
  }
 }
}

export function libreria(K,M,O,A,V){
 const {I,B,R,C,ar,quadro,oro,ferro,bianco,legno,scuro,luce,marmo}=bottega(K,M,O,A,V,1)
 const colori=[0x63242a,0x344c3a,0x25394b,0x965632,0x796137,0x46344a,0x542a19]
 const libri=colori.map(c=>std(c,.63,0))
 const carta=std(0xe4cfa4,.86,0),verde=std(0x116346,.25,.12)
 // Dorsi dipinti con nervature, titoli e dorature
 const fronti=Array.from({length:5},(_,k)=>{
  const map=tex(1024,256,c=>{
   let seed=381+k*991
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
   c.fillStyle='#1f130e';c.fillRect(0,0,1024,256)
   for(let x=0;x<1024;){
    const w=22+Math.floor(rnd()*34),h=157+Math.floor(rnd()*95),y=256-h
    const col='#'+colori[Math.floor(rnd()*colori.length)].toString(16).padStart(6,'0')
    c.fillStyle=col;c.fillRect(x+1,y,w-2,h)
    const g=c.createLinearGradient(x,0,x+w,0)
    g.addColorStop(0,'#0008');g.addColorStop(.24,'#fff2');g.addColorStop(.77,'#0000');g.addColorStop(1,'#0009')
    c.fillStyle=g;c.fillRect(x+1,y,w-2,h)
    c.fillStyle='#d1a353'
    for(const dy of [7,12,h-21,h-16,h*.31])c.fillRect(x+4,y+dy,w-8,2)
    c.save();c.translate(x+w*.5,y+h*.63);c.rotate(-H)
    c.font='bold 12px Georgia';c.textAlign='center'
    c.fillText(['ROMA','POESIE','STORIA','DANTE','ARTE','ITALIA','VITA'][Math.floor(rnd()*7)],0,4,h*.49)
    c.restore();x+=w
   }
  })
  return std(0xffffff,.62,0,{map})
 })
 function scaffale(x,z,a,w,basso,indice){
  const P=qui(I,x,0,z,a),n= Math.floor((4.32-basso)/.425),passo=(4.32-basso)/n
  P(scuro,bx(w,4.32-basso,.11),0,(4.32+basso)/2,-.12)
  for(const s of [-1,1]){
   P(legno,bx(.085,4.42-basso,.36),s*(w/2-.04),(4.42+basso)/2,0)
   P(oro,bx(.017,4.29-basso,.023),s*(w/2-.04),(4.29+basso)/2,.19)
  }
  for(let j=0;j<n;j++){
   const y=basso+j*passo
   P(legno,bx(w,.048,.37),0,y,.015)
   P(fronti[(j+indice)%5],pl(w-.105,passo-.048),0,y+passo/2,.154)
   P(oro,bx(w-.08,.009,.014),0,y+.012,.205)
  }
  P(legno,bx(w+.045,.14,.43),0,4.35,.025)
  P(oro,bx(w,.025,.45),0,4.29,.025)
 }
 for(let i=0;i<5;i++)scaffale(-4.69,-.91-i*1.72,H,1.71,1.38,i)
 for(let i=0;i<5;i++)scaffale(4.69,-.91-i*1.72,-H,1.71,i===4?.18:1.04,i+2)
 for(let i=0;i<5;i++)scaffale(-3.76+i*1.88,-8.67,0,1.87,1.39,i+1)
 // Targa sopra i volumi centrali
 B(legno,0,3.95,-8.38,4.54,.79,.075)
 const titolo=tex(1024,160,c=>{
  c.fillStyle='#23382d';c.fillRect(0,0,1024,160)
  c.strokeStyle='#cda75d';c.lineWidth=4;c.strokeRect(9,9,1006,142)
  c.fillStyle='#edd19a';c.font='bold 78px Georgia';c.textAlign='center'
  c.fillText('ANTICA LIBRERIA',512,106,956)
 })
 I(std(0xffffff,.5,0,{map:titolo}),pl(4.4,.68),0,3.95,-8.33)
 function libro(x,y,z,i,a=0){
  const P=qui(I,x,y,z,a),m=libri[i%libri.length]
  P(carta,bx(.23,.042,.315),0,.026,0)
  for(const h of [.004,.05])P(m,bx(.245,.008,.328),0,h,0)
  P(m,bx(.015,.055,.328),-.117,.027,0)
  P(oro,bx(.14,.003,.018),0,.055,-.05)
 }
 R(legno,-3.28,.78,-4,1.1,.105,6.14,.027)
 B(scuro,-3.28,.664,-4,.96,.15,5.96)
 for(const x of [-3.67,-2.89])for(const z of [-1.22,-4,-6.78]){
  C(legno,x,.34,z,.073,.68)
  C(oro,x,.081,z,.09,.055)
 }
 function lampada(x,y,z){
  C(oro,x,y+.027,z,.127,.054)
  C(oro,x,y+.227,z,.019,.37)
  B(oro,x,y+.4,z,.035,.034,.35)
  R(verde,x,y+.43,z,.235,.145,.39,.06)
  B(luce,x,y+.355,z,.185,.018,.32)
  C(oro,x+.09,y+.288,z+.13,.006,.15,8)
 }
 for(let i=0;i<3;i++){
  const z=-1.85-i*2.15
  lampada(-3.19,.835,z)
  for(let j=0;j<=i;j++)libro(-3.28,.835+j*.056,z+.49,i+j,.11*i)
  libro(-3.42,.835,z-.54,i+2,-.16)
 }
 lampada(3,1.07,-3.65)
 for(let i=0;i<5;i++)libro(3,1.07+i*.056,-2.55,i,.07*i)
 for(const x of fondo)libro(x,.795,-7.31,4,.27)
 // Scala scorrevole e binario in ottone
 I(oro,cy(.032,.032,8.05,16),4.28,3.47,-4.46,0,H)
 for(let j=0;j<5;j++)B(oro,4.43,3.47,-.72-j*1.84,.33,.055,.06)
 for(const z of [-6.74,-7.24]){
  I(legno,bx(.075,3.61,.075),3.96,1.77,z,0,0,-.186)
  I(oro,cy(.075,.075,.05,12),4.28,3.47,z,0,H)
 }
 for(let j=0;j<11;j++)B(legno,3.668+j*.055,.23+j*.295,-6.99,.125,.047,.55)
 // Globo a fusi sovrapposti, oceani e continenti
 const terra=std(0x487578,.42,.08),continente=std(0xb69b61,.64,0)
 const x=3.36,z=-7.97
 C(legno,x,.08,z,.35,.15)
 C(legno,x,.56,z,.085,.91)
 C(oro,x,1.02,z,.25,.055)
 for(let j=0;j<18;j++){
  const a=-H+j*PI/18,b=a+PI/18
  I(terra,cy(.39*Math.cos(b),.39*Math.cos(a),.39*(Math.sin(b)-Math.sin(a)),32),
   x,1.47+.195*(Math.sin(a)+Math.sin(b)),z)
 }
 for(let j=0;j<19;j++){
  const a=j*2.4,b=.85*Math.sin(j*1.73)
  I(continente,cy(.055,.059,.012,7),x+.388*Math.cos(b)*Math.sin(a),
   1.47+.388*Math.sin(b),z+.388*Math.cos(b)*Math.cos(a),a,H-b)
 }
 for(let j=0;j<24;j++){
  const a=j*PI/12
  I(oro,bx(.018,.117,.018),x+.442*Math.cos(a),1.47+.442*Math.sin(a),z,0,0,a)
 }
 ar(Ar.statua_busto,A,-4.19,0,-8.12,0)
}

export function seteria(K,M,O,A,V){
 const {I,B,R,C,ar,quadro,oro,ferro,bianco,legno,scuro,luce,spec,marmo}=bottega(K,M,O,A,V,2)
 const palette=[0x922c45,0x22585a,0xc49752,0x404c78,0xd3a0a0,0x753959,0x799184,0xe5cf9f]
 const sete=palette.map(c=>std(c,.32,.13))
 const lino=std(0xe1caaa,.88,0)
 // Motivi a rombi su fondo cangiante
 const foulard=palette.map((v,k)=>{
  const map=tex(256,512,c=>{
   c.fillStyle='#'+v.toString(16).padStart(6,'0');c.fillRect(0,0,256,512)
   c.strokeStyle='#ebcc87';c.lineWidth=3;c.strokeRect(10,10,236,492)
   c.lineWidth=1.3;c.strokeRect(17,17,222,478)
   for(let j=0;j<7;j++)for(let i=0;i<3;i++){
    const x=55+i*73,y=48+j*69
    c.beginPath();c.moveTo(x,y-27);c.lineTo(x+26,y);c.lineTo(x,y+27);c.lineTo(x-26,y);c.closePath();c.stroke()
    c.beginPath();c.arc(x,y,5+k%4,0,2*PI);c.stroke()
   }
   for(let i=0;i<8;i++){
    const g=c.createLinearGradient(i*32,0,i*32+32,0)
    g.addColorStop(0,'#0003');g.addColorStop(.52,'#fff2');g.addColorStop(1,'#0003')
    c.fillStyle=g;c.fillRect(i*32,0,32,512)
   }
  })
  return std(0xffffff,.38,.08,{map})
 })
 for(const x of [-1.54,1.06])quadro(x,2.45,-8.75,0,2.11,2.03,spec)
 for(const z of [-1.62,-4.07,-6.52]){
  quadro(-4.78,2.82,z,H,2.08,2.58,scuro)
  I(oro,cy(.026,.026,2.12,12),-4.56,3.88,z,0,H)
  for(let i=0;i<4;i++){
   const zz=z-.745+i*.495,h=1.59+.19*((i+2)%3)
   I(foulard[(i+Math.round(-z))%8],pl(.45,h),-4.51,3.83-h/2,zz,H)
   B(sete[(i+3)%8],-4.53,3.84,zz,.07,.095,.45)
   for(let j=0;j<8;j++)B(oro,-4.51,3.79-h,zz-.19+j*.054,.008,.085,.009)
  }
 }
 // Casellario per i rotoli di seta
 B(legno,4.79,2.69,-3.68,.14,3.13,5.63)
 for(let j=0;j<5;j++){
  const y=1.15+j*.748
  B(legno,4.54,y,-3.68,.58,.066,5.67)
  B(oro,4.24,y,-3.68,.018,.026,5.67)
 }
 for(let i=0;i<=5;i++)B(legno,4.54,2.65,-.87-i*1.124,.58,3.05,.055)
 for(let j=0;j<4;j++)for(let i=0;i<5;i++)for(let n=0;n<3;n++){
  const z=-1.08-i*1.124-n*.346,y=1.36+j*.748
  const m=sete[(i*3+j+n)%8]
  I(m,cy(.148,.148,.49,20),4.51,y,z,0,0,H)
  I(lino,cy(.055,.055,.515,14),4.51,y,z,0,0,H)
  I(scuro,cy(.031,.031,.525,12),4.51,y,z,0,0,H)
  I(oro,cy(.15,.15,.035,20),4.38,y,z,0,0,H)
  if(n!==2){
   I(sete[(i+j+n+4)%8],cy(.14,.14,.48,18),4.51,y+.289,z-.17,0,0,H)
   I(lino,cy(.047,.047,.51,12),4.51,y+.289,z-.17,0,0,H)
  }
 }
 // Grande tavolo da taglio, metro e tessuti ripiegati
 R(legno,-3.25,.807,-4,1.08,.115,5.72,.025)
 B(scuro,-3.25,.69,-4,.98,.14,5.56)
 for(const x of [-3.65,-2.85])for(const z of [-1.38,-4,-6.62]){
  B(legno,x,.34,z,.115,.68,.115)
  B(oro,x,.072,z,.126,.08,.126)
 }
 B(lino,-2.79,.873,-4,.065,.012,5.44)
 for(let j=0;j<109;j++)B(scuro,-2.79,.881,-1.3-j*.05,j%5===0?.054:.029,.005,.006)
 B(sete[1],-3.32,.875,-3.9,.78,.018,2.62)
 I(foulard[1],pl(.76,2.58),-3.32,.887,-3.9,0,-H)
 for(let j=0;j<3;j++){
  const z=-1.57-j*.33
  I(sete[j+3],cy(.105,.105,.84,20),-3.29,.976,z,0,0,H)
  I(lino,cy(.035,.035,.87,12),-3.29,.976,z,0,0,H)
 }
 for(let j=0;j<5;j++)R(sete[(j+2)%8],-3.27,.901+j*.064,-6.06,.68,.062,.77,.02,.026*j)
 for(const s of [-1,1])I(ferro,bx(.022,.014,.29),-3.14,.91,-4.43,s*.21)
 for(let j=0;j<4;j++)R(sete[j],3,1.103+j*.065,-3.04,.56,.064,.67,.02,.04*j)
 for(let j=0;j<3;j++)C(sete[j+3],3,1.21,-4.19-j*.29,.11,.28)
 // Busti sartoriali con collo, spalle e drappeggio
 function busto(x,z,a,k){
  const P=qui(I,x,0,z,a)
  P(legno,cy(.28,.31,.095,24),0,.05,0)
  P(oro,cy(.035,.045,.94,14),0,.55,0)
  P(oro,cy(.12,.12,.045,16),0,.98,0)
  P(lino,cy(.155,.225,.32,20),0,1.15,0)
  P(lino,cy(.238,.155,.33,20),0,1.475,0)
  P(lino,rb(.55,.14,.31,.065),0,1.64,0)
  P(lino,cy(.085,.12,.16,16),0,1.77,0)
  P(oro,cy(.097,.097,.034,16),0,1.86,0)
  P(oro,cy(.033,.051,.07,12),0,1.91,0)
  P(sete[k],rb(.39,.115,.385,.045),0,1.665,0)
  P(foulard[k],pl(.23,.78),.07,1.344,.242,0,0,-.17)
  P(foulard[(k+1)%8],pl(.15,.61),-.112,1.425,.247,0,0,.13)
 }
 busto(1.91,-.75,-.4,0)
 busto(-4.1,-8.19,.55,3)
 R(legno,3.72,.1,-7.97,1.94,.2,1.12,.045)
 busto(3.28,-7.97,-.29,1)
 busto(4.16,-7.97,-.51,5)
 quadro(4.79,2.65,-7.62,-H,1.75,2.95,spec)
 ar(Or.orologio,O,-3.86,3.56,-8.69,0,.36)
}
