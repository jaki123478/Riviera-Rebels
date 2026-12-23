import * as T from 'three'
import {rb,bx,cy,pl,tex,std,tiled} from './cantiere.js'
import {piano} from './luogo.js'
import {siepe,cespuglio,bosso,macchie as punti,prato,ciuffi,GERANIO,BIANCHI,ROSA,LAVANDA} from './fiori.js'
const macchie=(...a)=>prato(punti(...a))

export function pensile(P,D){
 const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos
 let seed=71493
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stone=std(0xcdbfa4,.83,0),light=std(0xdcd2bd,.76,0)
 const trim=std(0xb4a184,.83,0),dark=std(0x887662,.86,0)
 const iron=std(0x354441,.42,.68),white=std(0xd8d6cd,.38,.45)
 const clay=std(0xb65f40,.9,0),soil=std(0x503b2b,1,0)
 const wood=std(0xa67b51,.67,0),linen=std(0xcfc6b2,.94,0)
 const blue=std(0x638d94,.87,0),green=std(0x44633a,.96,0)
 const glass=std(0x719da6,.17,.34,{transparent:true,opacity:.78})
 const water=std(0x72b6b5,.13,.12,{transparent:true,opacity:.86})
 const glow=std(0xffedc4,.34,0,{emissive:0xffd69a,emissiveIntensity:.42})
 const box=(f,m,x,y,z,w,h,d,a=0,b=0,c=0)=>f(m,bx(w,h,d),x,y,z,a,b,c)
 const cyl=(f,m,x,y,z,r,s,h,n=12)=>f(m,cy(r,s,h,n),x,y,z)
 // Lastre calcaree e prato falciato
 const paving=tex(512,512,c=>{
  c.fillStyle='#ded1b7';c.fillRect(0,0,512,512)
  for(let j=0;j<8;j++)for(let i=-1;i<5;i++){
   let x=i*128+(j%2)*64,y=j*64,v=217+rnd()*14
   c.fillStyle=`rgb(${v},${v-11},${v-32})`
   c.fillRect(x+1,y+1,126,62)
   c.strokeStyle='rgba(104,88,67,.28)';c.strokeRect(x,y,128,64)
  }
  for(let i=0;i<19000;i++){
   c.fillStyle=rnd()<.5?'#fff2':'#60482813'
   c.fillRect(rnd()*512,rnd()*512,rnd()*3,1)
  }
 },true)
 const grass=tex(512,512,c=>{
  c.fillStyle='#78934e';c.fillRect(0,0,512,512)
  for(let i=0;i<8;i++){
   c.fillStyle=i%2?'#2945200b':'#d7e49b0b';c.fillRect(i*64,0,64,512)
  }
  for(let i=0;i<160;i++){
   let x=rnd()*512,y=rnd()*512,r=10+rnd()*53
   let g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,rnd()<.5?'#b4b76522':'#31532922')
   g.addColorStop(1,'#78934e00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<52000;i++){
   c.strokeStyle=['#354b2944','#a5b96166','#d0cb7844','#42633355'][i%4]
   let x=rnd()*512,y=rnd()*512
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rnd()*3-1.5,y-1-rnd()*4);c.stroke()
  }
 },true)
 const floor=std(0xa9a297,.91,0,{map:paving})
 const turf=std(0xc4c8b8,.98,0,{map:grass})
 // Settore ellittico con coordinate metriche e fianchi opzionali
 function arc(rx,rz,inner,a,b,n,h=0){
  let pos=[],uv=[],ix=[]
  function v(x,y,z){pos.push(x,y,z);uv.push(x/5,z/5)}
  for(let i=0;i<=n;i++){
   let t=a+(b-a)*i/n,x=rx*cos(t),z=rz*sin(t)
   v(x,0,z);v(x*inner,0,z*inner)
   if(h){v(x,-h,z);v(x*inner,-h,z*inner)}
   if(i){
    let k=(i-1)*(h?4:2),l=k+(h?4:2)
    ix.push(k,k+1,l,l,k+1,l+1)
    if(h)ix.push(k,l,k+2,l,l+2,k+2,k+1,k+3,l+1,l+1,k+3,l+3)
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix);g.computeVertexNormals();return g
 }
 // Rampicanti a grappoli su fondo trasparente
 function cascade(purple){
  let map=tex(256,256,c=>{
   c.clearRect(0,0,256,256)
   function dot(x,y,w,h,a,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
   }
   for(let j=0;j<29;j++){
    let x=8+rnd()*240,y=0,len=55+rnd()*190,phase=rnd()*6
    c.strokeStyle='#465728';c.lineWidth=2;c.beginPath();c.moveTo(x,0)
    for(let k=0;k<len;k+=7){
     x+=sin(k*.06+phase)*3;y=k;c.lineTo(x,y)
    }
    c.stroke()
    for(let k=0;k<len;k+=6){
     let u=x+sin(k*.08+phase)*8+rnd()*12-6
     dot(u,k,3+rnd()*4,5+rnd()*5,rnd()*pi,
      ['#375a28','#527536','#769348','#416a37'][j%4])
     if(rnd()<.19){
      let l=purple?12+rnd()*27:8+rnd()*10
      for(let q=0;q<l;q+=2){
       let r=(1-q/l)*7+2
       dot(u+(rnd()-.5)*r*2,k+q,r*.7,3,rnd()*pi,
        (purple?['#9673bf','#c5a6e2','#ae88cf']:['#bd2469','#e0498b','#a51e59'])[Math.floor(rnd()*3)])
      }
     }
    }
   }
  },false)
  return std(0xffffff,.9,0,{map,alphaTest:.42,side:T.DoubleSide})
 }
 const vines=[cascade(false),cascade(true)]
 // Rotazione dei quattro lati e dei giardini
 function local(f,a){
  let c=cos(a),s=sin(a)
  return (m,g,x,y,z,r=0,b=0,t=0)=>f(m,g,x*c+z*s,y,z*c-x*s,r+a,b,t)
 }
 P(floor,piano([[-44.6,44.6,-44.6,44.6]],.012,[5,5]),0,0,0)
 const bal=new T.LatheGeometry([
  [.085,0],[.085,.06],[.055,.1],[.05,.17],[.09,.29],
  [.085,.35],[.045,.47],[.055,.54],[.085,.57],[.085,.61]
 ].map(([x,y])=>new T.Vector2(x,y)),6)
 for(let side=0;side<4;side++){
  let a=side*pi/2,p=local(P,a),d=local(D,a)
  // Cornicione, mensole e balaustra
  for(let [y,z,w,h,m] of [
   [-.12,44.84,.92,.24,light],[-.31,44.73,.86,.14,trim],
   [-.49,44.62,.65,.24,stone],[-.65,44.58,.58,.09,light],
   [.105,44.25,.56,.21,stone],[.89,44.25,.56,.12,light]
  ])box(p,m,0,y,z,2*z+w,h,w)
  for(let i=0;i<112;i++)box(d,light,-44.4+(i+.5)*88.8/112,-.44,45.04,.27,.25,.24)
  for(let i=0;i<32;i++){
   let x=-44+(i+.5)*2.75
   box(d,stone,x,-.62,44.78,.3,.17,.36)
   box(d,trim,x,-.7,44.72,.24,.07,.26)
  }
  for(let i=0;i<16;i++){
   let x=-44+i*5.5,u=x+2.75
   box(p,stone,x,.53,44.25,.57,1.06,.62)
   box(p,light,x,1.08,44.25,.73,.12,.76)
   if(!(i%2)){
    cyl(p,clay,x,1.37,44.25,.34,.22,.46,10)
    cyl(d,clay,x,1.58,44.25,.38,.38,.1,12)
    cyl(d,soil,x,1.635,44.25,.32,.32,.025,10)
    d(ciuffi,macchie(0,0,.62,.62,[GERANIO],.24),x,1.63,44.25)
   }
   if((i+side)%2===0){
    box(p,stone,u,.52,44.25,4.96,.63,.3)
    for(let s of [-1,1]){
     box(d,light,u,.52,44.25+s*.166,4.5,.43,.045)
     box(d,trim,u,.52,44.25+s*.194,4.3,.31,.022)
     box(d,stone,u,.52,44.25+s*.21,4.19,.24,.018)
    }
   }else{
    for(let j=0;j<8;j++)d(light,bal,u+(j-3.5)*.59,.21,44.25)
   }
   if(rnd()<.72){
    let center=u+rnd()*1.7-.85,m=vines[(i+side)%2]
    for(let j=0;j<4;j++){
     let w=.95+rnd()*1.2,h=.34+rnd()*.5
     p(m,pl(w,h),center+(j-1.5)*.72,.04-h/2,45.34+rnd()*.08,rnd()*.15-.075)
     d(m,pl(w,.96),center+(j-1.5)*.72,.05,44.91,0,-pi/2)
    }
   }
  }
  // Viali in pietra con doppio bordo
  box(p,floor,0,.035,26.35,8,.045,35.9)
  for(let s of [-1,1]){
   box(p,dark,s*4.08,.056,26.35,.17,.045,35.9)
   box(p,trim,s*4.33,.047,26.35,.26,.04,35.9)
  }
 }
 // Aiuole tonde delle palme
 for(const [x,z] of [6,-6].flatMap(a=>[26,-26].flatMap(b=>[[a,b],[b,a]])).concat([36,-36].flatMap(a=>[[a,36],[a,-36]]))){
  cyl(P,soil,x,.12,z,.98,.98,.2,20);P(light,arc(1.2,1.2,.82,0,tau,24,.26),x,.27,z)
  D(ciuffi,macchie(0,0,1.3,1.3,[LAVANDA,BIANCHI],.4),x,.2,z)
 }
 // Piazza centrale e fontana
 P(floor,arc(9,9,0,0,tau,64),0,.085,0)
 P(dark,arc(9.15,9.15,.975,0,tau,64),0,.09,0)
 P(trim,arc(8.65,8.65,.985,0,tau,64),0,.092,0)
 cyl(P,stone,0,.245,0,3.15,3.25,.31,48)
 P(light,arc(3.21,3.21,.88,0,tau,48,.29),0,.61,0)
 cyl(P,water,0,.505,0,2.83,2.83,.045,48)
 cyl(P,trim,0,.72,0,.45,.7,.5,20)
 cyl(P,stone,0,1.09,0,.31,.42,.47,20)
 cyl(P,light,0,1.47,0,1.16,.31,.36,32)
 P(stone,arc(1.19,1.19,.89,0,tau,32,.12),0,1.73,0)
 cyl(P,water,0,1.673,0,1.06,1.06,.025,32)
 cyl(D,light,0,1.78,0,.13,.22,.2,16)
 for(let q=0;q<4;q++){
  let a=q*pi/2,p=local(P,a),d=local(D,a)
  let t=pi/4
  p(wood,arc(7.5,7.5,.915,t-.32,t+.32,16,.12),0,.56,0)
  d(wood,arc(7.54,7.54,.98,t-.32,t+.32,16,.38),0,1,0)
  for(let k of [-.25,0,.25]){
   let b=t+k
   box(d,iron,7.19*cos(b),.31,7.19*sin(b),.16,.43,.57,pi/2-b)
   box(d,iron,7.43*cos(b),.66,7.43*sin(b),.08,.66,.08)
  }
  // Prato ovale, cordolo e bordure interrotte
  let X=21,Z=22
  p(turf,arc(10.8,8.1,0,0,tau,56),X,.15,Z)
  p(light,arc(11,8.25,.978,0,tau,56,.16),X,.19,Z)
  for(let j=0;j<4;j++){
   let b=j*pi/2+.16,e=(j+1)*pi/2-.17
   p(soil,arc(12.45,9.34,.895,b,e,15,.09),X,.13,Z)
   p(trim,arc(12.62,9.47,.986,b,e,15,.14),X,.175,Z)
   for(let k=0;k<8;k++){
    let l=b+(e-b)*(k+.5)/8
    let x=X+11.75*cos(l),z=Z+8.81*sin(l)
    d(ciuffi,macchie(0,0,1.38,.85,j%2?[LAVANDA,BIANCHI]:[ROSA,LAVANDA],.37),
     x,.15,z,Math.atan2(-8.81*cos(l),-11.75*sin(l)))
   }
  }
  for(let s of [-1,1]){
   siepe(d,21+s*7,.04,40.5,9,.78,.85,0);box(p,bosso,21+s*7,.4,40.5,8.8,.7,.74)
   siepe(d,40.5,.04,21+s*7,9,.78,.85,pi/2);box(p,bosso,40.5,.4,21+s*7,.74,.7,8.8)
   cespuglio(d,21+s*12,.08,40.5,.7)
   cespuglio(d,40.5,.08,21+s*12,.7)
  }
  // Pergola con copertura di glicine
  let px=21,pz=36
  p(trim,tiled(7.6,.13,4.7,[2,2]),px,.09,pz)
  for(let s of [-1,1]){
   for(let u of [-1,1]){
    box(p,white,px+s*3.4,1.55,pz+u*1.9,.13,2.9,.13)
    box(d,stone,px+s*3.4,.32,pz+u*1.9,.32,.36,.32)
   }
   box(p,white,px,3,pz+s*1.9,7.25,.18,.15)
   box(p,white,px+s*3.4,3,pz,.15,.18,4.1)
   for(let j=0;j<5;j++){
    let h=.36+rnd()*.74
    d(vines[1],pl(1.65,h),px+(j-2)*1.33,3.16-h/2,pz+s*2.02,s<0?pi:0)
   }
  }
  for(let i=-6;i<=6;i++){
   box(d,white,px+i*.55,3.16,pz,.09,.13,4.38)
   if(i%2===0)p(vines[1],pl(1.28,4.26),px+i*.55,3.25,pz,0,-pi/2)
  }
  box(p,wood,px,.42,pz+1,3.6,.29,1)
  box(p,linen,px,.91,pz+1.43,3.6,.78,.22,0,.12)
  for(let i=-1;i<=1;i++){
   d(linen,rb(1.08,.22,.85,.065),px+i*1.11,.66,pz+.94)
   d(i?blue:linen,rb(.78,.53,.22,.07),px+i*1.06,.97,pz+1.21,0,.16)
  }
  for(let s of [-1,1])box(d,wood,px+s*1.77,.68,pz+1,.16,.63,1)
  box(p,wood,px,.57,pz-.48,1.75,.1,.79)
  for(let s of [-1,1])box(d,iron,px+s*.7,.35,pz-.48,.08,.39,.66)
  // Solarium
  for(let s of [-1,1]){
   let x=21+s*1.65,z=9.4
   box(p,wood,x,.32,z,.91,.14,2.17)
   box(p,linen,x,.455,z-.33,.84,.13,1.45)
   box(p,blue,x,.67,z+.68,.84,.13,.84,0,-.52)
   for(let u of [-1,1])box(d,wood,x,.19,z+u*.82,.78,.26,.085)
  }
  cyl(p,iron,21,1.34,9.8,.044,.044,2.62,8)
  cyl(p,stone,21,.14,9.8,.36,.4,.21,12)
  cyl(p,linen,21,2.62,9.8,.08,1.85,.56,12)
  cyl(d,blue,21,2.31,9.8,1.85,1.85,.09,12)
  // Lucernario a due falde
  let sx=36.5,sz=21
  box(p,stone,sx,.26,sz,3,.48,6)
  for(let s of [-1,1]){
   box(p,glass,sx+s*.74,.78,sz,1.59,.055,5.88,0,0,-s*.34)
   box(p,iron,sx+s*1.49,.53,sz,.085,.12,6)
   for(let i=-3;i<=3;i++)
    box(d,iron,sx+s*.74,.82,sz+i*.98,1.61,.075,.065,0,0,-s*.34)
  }
  box(p,iron,sx,1.09,sz,.1,.1,6)
  // Lanterne lungo i percorsi
  for(let [x,z] of [[5,12],[5,33],[12,5],[33,5],[31,34],[34,12]]){
   cyl(p,iron,x,.76,z,.043,.068,1.42,8)
   cyl(d,iron,x,.17,z,.12,.17,.25,8)
   box(p,glow,x,1.63,z,.27,.39,.27)
   cyl(p,iron,x,1.91,z,.045,.27,.18,4)
   box(d,iron,x,1.42,z,.34,.065,.34)
   for(let s of [-1,1])for(let u of [-1,1])
    box(d,iron,x+s*.135,1.63,z+u*.135,.024,.42,.024)
  }
 }
}
