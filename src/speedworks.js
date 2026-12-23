// Speedworks Performance • capannone, uffici e piazzale. Misure in officine.js, quote dal pavimento.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {texture,seeded} from './geo.js'
import {cityGlow,roadMaterial} from './light.js'
import {OFFICINA as p,HALL,TOWER,DOOR,DOORS,LIFTS,TYRES,BOLLARDS,BARRELS,PARKED,PRONTA} from './officine.js'
import {indoorAll,indoorEnv} from './chiuso.js'
import {still} from './cantiere.js'
import {shopCar} from './shopcar.js'
import {felled} from './solid.js'

const Y=.27,P=Math.PI,H=P/2,S=[-1,1],V=(...v)=>new T.Vector3(...v)
let kit
function build(){
 const r=seeded(167),tex=(w,h,draw,repeat=true)=>{
  const t=texture(w,h,draw);if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
 },noise=(c,w,h,k)=>{
  const d=c.getImageData(0,0,w,h),a=d.data
  for(let i=0;i<a.length;i+=4){const q=(r()-.5)*k;a[i]+=q;a[i+1]+=q;a[i+2]+=q}
  c.putImageData(d,0,0)
 },rect=(c,col,...a)=>{c.fillStyle=col;c.fillRect(...a)},line=(c,col,w,...v)=>{
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...v[0]);for(const a of v.slice(1))c.lineTo(...a);c.stroke()
 },spot=(c,x,y,s,col)=>{
  const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col);g.addColorStop(1,'#15100600');rect(c,g,x-s,y-s,2*s,2*s)
 },dirt=(c,w,h,n)=>{
  for(let i=0;i<n;i++)spot(c,r()*w,r()*h,8+r()*w*.18,r()<.64?'#1f130d24':'#fff7e31c')
 },crack=(c,x,y,a,n,k)=>{
  for(let i=0;i<n;i++){
   const b=a+r()*1.8-.9,u=x+Math.sin(b)*(2+14*r()),v=y+Math.cos(b)*(3+12*r())
   line(c,'#221b19ac',k,[x,y],[u,v])
   if(k>.95&&r()<.095)crack(c,u,v,b+1.1,8,.65)
   x=u;y=v;a+=r()*.62-.31;k*=.988
  }
 },oil=(c,x,y,s)=>{
  for(let j=0;j<20;j++){const d=j?1.7:.16;c.beginPath();c.ellipse(x+s*d*(r()-.5),y+s*d*(r()-.5),s*(j?r()*.39:.8),s*(j?r()*.22:.55),r()*3,0,7);c.fillStyle='#241f1935';c.fill()}
  spot(c,x,y,1.5*s,'#221b1952')
 }
 // Fughe incassate e bordi scheggiati. Stessa trama per i blocchi imbiancati sul fondo.
 const masonry=tex(1024,1024,(c,w,h)=>{
  rect(c,'#59514b',0,0,w,h)
  for(let j=0;j<20;j++)for(let i=-1;i<10;i++){
   const x=(i+j%2*.5)*102.4,y=j*51.2,t=128+Math.floor(43*r())
   for(const [dy,col] of [[1,'#221d1a'],[4,'#d8cfc6'],[3,'rgb('+t+','+(t-8)+','+(t-14)+')']]){
    c.fillStyle=col;c.beginPath();c.roundRect(x+2,y+dy,98.5,46,3);c.fill()
   }
   for(let k=0;k<12;k++)rect(c,k%2?'#31201333':'#f1e4ce40',x+r()*99,y+(k<7?2:43)+r()*4,1+r()*6,1+r()*3)
  }
  for(let i=0;i<70;i++)spot(c,r()*w,r()*h,8+r()*60,r()<.6?'#1f1a1722':'#fff7e312');noise(c,w,h,30)
 }),metal=tex(768,768,(c,w,h)=>{
  rect(c,'#dcdddc',0,0,w,h);for(let i=0;i<60;i++)spot(c,r()*w,r()*h,10+r()*90,r()<.6?'#26262620':'#ffffff16')
  for(let i=0;i<1200;i++)rect(c,i%2?'#76685a17':'#ffffff21',w*r(),h*r(),r()*2,r()*175)
  for(let i=0;i<26;i++){
   const x=r()*w,y=r()*h;spot(c,x,y,4+11*r(),'#99431b38')
   for(let j=0;j<32;j++)rect(c,'#853b1852',x+r()*12,y+22*r()**4,r()*3,1+6*r())
  }
  noise(c,w,h,24)
 }),rubber=tex(1024,256,(c,w,h)=>{
  rect(c,'#404143',0,0,w,h);rect(c,'#313235',0,78,w,100)
  for(let i=0;i<64;i++)for(const s of S){
   const x=i*16;line(c,'#15161a',3,[x,128+s*4],[x+10,128+s*32],[x+7,128+s*52])
   rect(c,'#626265',x,128+s*71,9,2)
  }
  for(const a of [-46,-20,0,20,46]){rect(c,'#666669',0,125+a,w,6);rect(c,'#16171a',0,126+a,w,5)}
  noise(c,w,h,12)
 }),halo=tex(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [a,b] of [[0,1],[.32,.68],[.68,.16],[1,0]])g.addColorStop(a,'rgba(255,255,255,'+b+')')
  rect(c,g,0,0,128,128)
 },false)
 const std=(roughness,metalness=0,extra)=>new T.MeshStandardMaterial({roughness,metalness,vertexColors:true,envMapIntensity:.85,...extra})
 const tile=(map,u,v,rough,met,bump)=>{const m=std(rough,met,{map,bumpMap:map,bumpScale:bump});m.userData.tile=[u,v];return m}
 const brick=tile(masonry,3.2,3.2,.86,0,.026),gal=tile(metal,2.4,2.4,.51,.58,.008),paint=std(.37,.29),iron=std(.27,.8,{envMapIntensity:1.15}),matte=std(.77),tyre=std(.76,0,{map:rubber,bumpMap:rubber,bumpScale:.014})
 const glass=std(.095,.21,{transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.5,forceSinglePass:true})
 const glow=(a,b,color)=>{const m=std(.32,.08,{emissive:color,emissiveIntensity:a});m.userData.luce=[a,b];return m}
 const bulb=glow(.92,2.25,0xffedcb),faro=glow(.025,2.6,0xffdda2),letter=glow(.12,.83,0xffe7c2),sky=glow(.65,.04,0xc0d9fa)
 const pool=new T.MeshBasicMaterial({map:halo,color:0xffcb85,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,fog:false})
 const shadow=new T.MeshBasicMaterial({map:halo,color:0x100d0b,transparent:true,depthWrite:false,opacity:.69,vertexColors:true})
 const rust=[gal,0x726c67],steel=[gal,0xb7b9ba],beam=[gal,0x55504c],dark=[gal,0x39393b],brown=[brick,0x6c6e71],chrome=[iron,0xd3d5d4],black=[matte,0x16171a],wood=[matte,0x92623d],yellow=[gal,0xffc333],tin=[gal,0x67696b]
 const blue=0x274876,red=0xa5211d,ink=0x242529,white=0xe6e1d7
 // Un materiale distinto per zona: dress() aggiunge la neve solo al gruppo esterno.
 const bins=[new Map(),new Map()],parts=[],lights=[],Q=new T.Quaternion(),E=new T.Euler(),A=new T.Matrix4(),C=new T.Color(),up=V(0,1,0),one=V(1,1,1)
 let zone=0,base=new T.Matrix4().makeTranslation(0,Y,0)
 const at=(x,y,z,a,f)=>{const b=base;base=b.clone().multiply(A.makeRotationY(a).setPosition(x,y,z));f();base=b}
 function put(m,g,x,y,z,a=0,b=0,c=0){
  let col=0xffffff
  if(typeof m==='number'){col=m;m=paint}else if(Array.isArray(m))[m,col]=m
  const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,t=m.userData.tile
  if(t)for(let i=0;i<p.count;i++){
   const X=p.getX(i)+x,Z=p.getZ(i)+z
   u.setXY(i,(Math.abs(n.getX(i))>.65?Z:X)/t[0],(Math.abs(n.getY(i))>.65?Z:p.getY(i)+y)/t[1])
  }
  if(!g.index){const a=new Uint32Array(p.count);for(let i=0;i<a.length;i++)a[i]=i;g.setIndex(new T.BufferAttribute(a,1))}
  g.applyMatrix4(A.compose(V(x,y,z),Q.setFromEuler(E.set(b,a,c,'YXZ')),one).premultiply(base))
  C.set(col);const data=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const f=m.isMeshBasicMaterial||m.userData.luce?1:(.71+.29*Math.min(1,Math.max(0,(p.getY(i)-Y)*2)))*(.92+.08*n.getY(i))
   data.set([C.r*f,C.g*f,C.b*f],3*i)
  }
  g.setAttribute('color',new T.BufferAttribute(data,3))
  const bin=bins[zone];if(!bin.has(m))bin.set(m,[]);bin.get(m).push(g)
 }
 const box=(m,x,y,z,w,h,d,a=0,b=0,c=0)=>put(m,new T.BoxGeometry(w,h,d),x,y,z,a,b,c)
 const rb=(m,x,y,z,w,h,d,k=.025,a=0,b=0,c=0)=>put(m,new RoundedBoxGeometry(w,h,d,1,Math.min(k,w*.45,h*.45,d*.45)),x,y,z,a,b,c)
 const cy=(m,x,y,z,R,h,b=0,n=16,R1=R,c=0)=>put(m,new T.CylinderGeometry(R1,R,h,n),x,y,z,0,b,c)
 const ring=(m,x,y,z,R,d,a=0,b=0,n=24)=>put(m,new T.TorusGeometry(R,d,6,n),x,y,z,a,b)
 const wire=(m,k,...v)=>put(m,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(q=>V(...q))),v.length*4,k,6),0,0,0)
 const bar=(m,s,e,k,d=0)=>{const v=V(...e).sub(V(...s)),l=v.length(),mid=v.clone().multiplyScalar(.5).add(V(...s))
  const g=d?new T.BoxGeometry(k,l,d):new T.CylinderGeometry(k,k,l,8)
  put(m,g.applyQuaternion(Q.setFromUnitVectors(up,v.normalize())),...mid.toArray())
 }
 const plane=(m,x,y,z,w,h,a=0,b=0,u=1,v=1)=>{
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v)
  put(m,g,x,y,z,a,b)
 },ao=(x,z,w,d,y=.024)=>plane(shadow,x,y,z,w,d,0,-H),shine=(x,z,w,d,k=1)=>plane([pool,new T.Color(k,k,k)],x,.037,z,w,d,0,-H)
 const bolt=(x,y,z,k=.026)=>cy(chrome,x,y,z,k,.033,H,6)
 const {x0:L,x1:R,z0:B,z1:F,h}=HALL,{x0:l,x1:t,z0:b,z1:f,h:j}=TOWER

 // Piazzale: la fascia da 44 a 44,4 chiude il bordo col marciapiede di world.js.
 const road=roadMaterial(),pad=44.4
 road.color.setHex(0x9c948e)
 const quad=(m,x0,x1,z0,z1,y=0,y1=y,scale=10)=>{
  const g=new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-H),a=g.attributes.position
  for(let i=0;i<4;i++){const X=a.getX(i)+(x0+x1)/2,Z=a.getZ(i)+(z0+z1)/2
   a.setXYZ(i,X,i<2?y:y1,Z);g.attributes.uv.setXY(i,X/scale,-Z/scale)}
  g.computeVertexNormals();put(m,g,0,0,0)
 }
 // Giunti, crepe, derapate e vernice consumata
 const mark=tex(2048,2048,(c,w,q)=>{
  c.save();c.scale(w/(2*pad),q/(2*pad));c.translate(pad,pad)
  const W='#e5ded2df'
  for(const [x,z,n,a] of [[-32.5,3,3,18],[-35.5,-10,3,8],[13.5,9.5,3,-62],[37,4,5,90],[36,25,4,90],[-39,26,4,90],[3,32,3,0]]){
   c.save();c.translate(x,z);c.rotate(-a*P/180)
   for(let i=0;i<=n;i++)rect(c,W,(i-n/2)*3.35,-2.8,.12,5.6)
   rect(c,W,-n*1.675,-2.8,n*3.35,.11);c.restore()
  }
  for(const [x,z] of [[-24,-4.5],[21,20],[-11,25]]){
   c.strokeStyle=W;c.lineWidth=.11;c.strokeRect(x,z,3.8,5.2)
   for(let i=0;i<5;i++)line(c,W,.16,[x+.1,z+1+i],[x+3.7,z+.1+i])
  }
  for(const [x,z] of p.gates)for(const X of [x+.35,z-.35])rect(c,W,X,37,.14,7.3)
  c.restore();c.globalCompositeOperation='destination-out'
  for(let i=0;i<18500;i++)rect(c,'#0009',w*r(),q*r(),1+r()*4,1+r()*4)
  c.globalCompositeOperation='source-over'
  for(let i=0;i<90;i++)crack(c,w*r(),q*r(),7*r(),12+r()*37,1.34)
  for(let i=0;i<125;i++)oil(c,w*r(),q*r(),1+14*r())
  for(let i=0;i<15;i++){
   const x=400+1220*r(),y=570+r()*1030,R=165+245*r(),a=r()*6
   for(const s of S)for(const d of [-2,0,2]){c.beginPath();c.arc(x,y,R+s*18+d,a,a+1+r()*2.9);c.lineWidth=1.7;c.strokeStyle='#17141635';c.stroke()}
  }
  for(const {x,up} of DOORS)if(up)for(const s of S)for(let i=0;i<6;i++)line(c,'#1c191621',2,[1024+23*x+18*s+i,815],[1024+23*x+18*s+i,1100+r()*180])
 },false)
 const decal=std(.9,0,{map:mark,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 // Ritagli orizzontali: mai asfalto innevato sotto ai ponti
 for(const [x,X,z,Z] of [[-pad,L,-pad,pad],[L,R,-pad,B],[L,R,F,pad],[l,t,-pad,b],[l,t,f,pad],[t,pad,-pad,pad]]){
  quad(road,x,X,z,Z)
  const g=new T.PlaneGeometry(X-x,Z-z).rotateX(-H),a=g.attributes.position
  for(let i=0;i<4;i++)g.attributes.uv.setXY(i,.5+(a.getX(i)+(x+X)/2)/(2*pad),.5-(a.getZ(i)+(z+Z)/2)/(2*pad))
  put(decal,g,(x+X)/2,.009,(z+Z)/2)
 }
 for(const [x,X] of p.gates){quad(road,x,X,pad,49.72);quad(road,x,X,49.72,50.32,0,.012-Y)}
 const water=std(.065,.46,{transparent:true,opacity:.76,depthWrite:false,envMapIntensity:1.55})
 for(const [x,z,w,d] of [[-15,2,2,.56],[1,15,2.4,.75],[-26,18,1.2,.37],[27,8,2,.5],[9,36,1.25,.4],[-33,-21,1,.6],[35,-24,2.3,.85]]){
  const shape=new T.Shape()
  for(let i=0;i<64;i++){const a=i*P/32,k=.86+r()*.24+.1*Math.sin(5*a);shape[i?'lineTo':'moveTo'](k*w*Math.cos(a),d*k*Math.sin(a))}
  put([water,0x514c46],new T.ShapeGeometry(shape),x,.019,z,r()*.5,-H)
 }
 for(const [x,z] of [[-29,9],[-6,5],[15,17],[34,-3],[-32,-24],[13,33],[-14,34]]){
  box(black,x,.002,z,1.46,.032,.57);for(const s of S)box(beam,x,.015,z+s*.27,1.52,.032,.055)
  for(let i=-9;i<=9;i++)box(tin,x+i*.077,.017,z,.04,.026,.495)
 }
 const floor=tex(2048,1792,(c,w,q)=>{
  rect(c,'#85888c',0,0,w,q);dirt(c,w,q,800)
  for(let i=0;i<=8;i++)for(let k=0;k<7;k++){
   const x=i*256,y=k*256
   rect(c,'rgba(39,31,23,'+r()*.1+')',x,y,256,256);c.lineWidth=2;c.strokeStyle='#433f3cb8';c.strokeRect(x,y,256,256)
   rect(c,'#d9d9d638',x+2,y,1,256);rect(c,'#d9d9d638',x,y+2,256,1)
  }
  for(let i=0;i<24;i++)crack(c,256*Math.floor(8*r()),q*r(),6*r(),10+r()*10,1.25)
  LIFTS.forEach(([x,z],i)=>{
   const a=(x-L)*64,v=(z-B)*64
   for(const s of S)for(const e of S)line(c,'#efba47df',7,[a+s*86,v+e*216],[a+s*155,v+e*216],[a+s*155,v+e*69])
   c.fillStyle='#efe8d6';c.font='bold 34px Arial';c.textAlign='center';c.fillText('BAY '+(2-i),a,v+231)
   for(const s of S)for(let k=0;k<18;k++){
    const u=a+51*s+r()*12
    line(c,'#231e1920',1.8,[u,v-110],[u,v+450],[u+4,q])
   }
   for(let n=0;n<45;n++)oil(c,a+r()*160-80,v+r()*300-150,1+r()*14)
  })
  for(let i=0;i<310;i++)oil(c,w*r(),q*r(),1+12*r()**3)
  for(let i=0;i<85;i++){c.lineWidth=2;c.strokeStyle='#15121004';c.strokeRect(i,i,w-i*2,q-i*2)}
  noise(c,w,q,19)
 },false)
 zone=1
 const concrete=std(.77,.11,{map:floor,bumpMap:floor,bumpScale:.008,envMapIntensity:.3})
 plane(concrete,(R+L)/2,0,(F+B)/2,R-L,F-B,0,-H)
 box([matte,0x766e63],16,-.08,-13,16,.16,30)
 zone=0
 for(const {x,w} of DOORS){box(tin,x,-.036,F,w,.098,.38);box([gal,0xb5ab9a],x,-.049,F+1.24,w+.3,.132,2.07)}
 // La rete è traforata anche in profondità, con tiranti e correnti veri
 const net=std(.64,.4,{side:T.DoubleSide,alphaTest:.32,map:tex(128,128,c=>{
  for(const s of S)for(const k of [-128,0,128]){const y=s>0?0:128;line(c,'#423f3d',9,[k,y],[k+128,128-y]);line(c,'#a39c90',4,[k,y],[k+128,128-y])}
 })})
 const fence=w=>{
  plane(net,0,1.2,0,w,2.22,0,0,w/.135,14)
  for(const y of [.12,2.32])box(steel,0,y,0,w,.045,.045)
  const n=Math.ceil(w/3.5)
  for(let i=0;i<=n;i++){
   const x=w*(i/n-.5)
   cy(tin,x,1.19,0,.049,2.38,0,10);cy(steel,x,2.4,0,.068,.07,0,10,.038)
   if(!(i%5)&&i<n)bar(tin,[x,2.3,0],[x+w/n,.13,0],.024)
  }
 }
 at(0,0,-43.6,0,()=>fence(87.6));for(const s of S)at(s*43.7,0,-12,H,()=>fence(63.2))
 // Lettere scatolate. Contorni in dodicesimi, con occhielli passanti.
 const glyph={
  S:'00 80 a2 a5 87 37 39 a9 ac 2c 0a 07 25 75 73 03',
  P:'00 30 34 84 a6 aa 8c 0c/37 77 79 39',
  E:'00 a0 a3 33 35 85 87 37 39 a9 ac 0c',D:'00 70 a3 a9 7c 0c/33 63 74 78 69 39',
  W:'10 40 56 60 90 ac 7c 76 6a 4a 36 3c 0c',O:'02 20 80 a2 aa 8c 2c 0a/33 73 79 39',
  R:'00 30 35 45 70 a0 75 85 a7 aa 8c 0c/37 77 79 39',
  K:'00 30 35 70 a0 67 ac 7c 37 3c 0c',F:'00 30 35 85 88 38 39 ac 0c',
  A:'00 30 34 74 70 a0 8c 2c/46 66 59',
  N:'00 30 36 70 a0 ac 7c 76 3c 0c',C:'02 20 a0 a3 33 39 a9 ac 2c 0a',
  M:'00 30 36 53 76 70 a0 ac 7c 56 3c 0c',U:'02 20 80 a2 ac 7c 73 33 3c 0c',
  T:'0c ac a9 79 70 30 39 09',I:'00 40 4c 0c',G:'02 20 a0 a7 57 55 75 73 33 39 a9 ac 2c 0a',
  '&':'02 20 60 71 80 b0 93 b6 86 74 56 89 8a 6c 2c 0a 08 26 04/33 53 34/39 48 59'
 }
 function word(str,x,y,z,w,h,d,m,slant=0){
  const step=k=>k===' '?5:k==='I'?5.4:11.35,u=w/([...str].reduce((a,k)=>a+step(k),0)-1.35)
  let X=x-w/2
  for(const k of str){
   if(k!==' '){
    const paths=glyph[k].split('/').map(s=>s.split(' ').map(a=>{const b=parseInt(a[1],16)/12;return new T.Vector2(parseInt(a[0],16)*u+slant*(b-.5)*h,b*h)}))
    const shape=new T.Shape(paths[0]);for(const a of paths.slice(1))shape.holes.push(new T.Path(a))
    const t=Math.min(h*.017,.011)
    put(m,new T.ExtrudeGeometry(shape,{depth:d,bevelSegments:1,bevelThickness:t,bevelSize:t}),X,y-h/2,z)
   }
   X+=step(k)*u
  }
 }
 const tag='CUSTOM TUNING & GARAGE'
 function logo(x,y,z,w,inside){
  const k=w/10
  at(x,y,z,0,()=>{
   rb(beam,0,0,0,w+.18,1.98*k,.22,.1)
   rb(ink,0,0,.12,w,1.81*k,.091,.045)
   word('SPEEDWORKS',0,.324*k,.173,9.33*k,.83*k,.06,letter,.2)
   word('PERFORMANCE',1.81*k,-.526*k,.173,5.75*k,.405*k,.055,letter,.18)
   let a=-4.69
   for(const v of [.1,.13,.18,.23,.33,.41,1.74]){
    const g=new T.BoxGeometry(v*k,.44*k,.08)
    put(0xe54330,g.applyMatrix4(new T.Matrix4().makeShear(0,0,.18,0,0,0)),(a+v*.5)*k,-.52*k,.214);a+=v+.072
   }
   if(inside){
    rb([gal,0xffddb1],0,-.29,-.06,w+.52,2.14,.2,.05)
    word(tag,0,-1.052,.07,w-.15,.37,.036,ink)
    for(const s of S)plane(pool,s*w*.42,-.19,.25,3,3.8)
   }
  })
 }
 // Ossatura a doppio T, piastre di giunzione e lamiera a greche, anche sul lato interno
 const girder=(x,y,z,w,d=.34,m=beam)=>{
  box(m,x,y,z,w,d,.065)
  for(const s of S)box(m,x,y+s*d*.48,z,w,.049,.26)
 },post=(x,z,h)=>{
  box(beam,x,h/2,z,.085,h,.49)
  for(const s of S)box(rust,x+s*.16,h/2,z,.048,h,.57)
  for(const y of [.23,5.55,h-.33]){
   box(beam,x,y,z+.205,.335,.411,.059)
   for(const e of S)for(const d of S)bolt(x+.093*e,y+.126*d,z+.244)
  }
 },fold=(x,y,w,q,both=true)=>{
  box(tin,x,y,0,w,q,.34)
  const n=Math.ceil(w/.235)
  for(const s of both?S:[1])for(let i=0;i<n;i++){
   const u=x-w/2+(i+.5)*w/n
   box([gal,i%5?0x999796:0x848382],u,y,s*.183,w/n-.011,q-.02,.046)
   box(tin,u-w/n*.37,y,s*.21,.031,q-.029,.068)
  }
 },band=(w,height=h)=>{
  fold(0,(5.5+height)/2,w,height-5.5)
  for(const y of [5.52,height-.21])for(const s of S)girder(0,y,.27*s,w,.38,rust)
 },wall=(x,w,z=0,y=0,q=5.5)=>box(brown,x,y+q/2,z,w,q,.4)
 function panes(x,y,w,q,n,z=0,d=.14){
  plane([glass,0xb5c6cf],x,y,z,w,q)
  for(let i=0;i<=n;i++)box(dark,x+(i/n-.5)*w,y,z,.082,q+.04,d)
  for(const k of [-.5,-.116,.5])box(ink,x,y+q*k,z,w,.07,d+.02)
  box(tin,x,y-q/2-.054,z,w+.14,.105,d+.25)
 }
 // Tre vani a misura. Guide esterne al passaggio, ultima stecca all'altezza della collisione
 const stamp=std(.81,0,{transparent:true,opacity:.61,depthWrite:false,map:tex(512,512,c=>{
  c.translate(256,256);c.rotate(-.27)
  for(const R of [156,207,222]){c.beginPath();c.arc(0,0,R,0,7);c.strokeStyle='#1f1b1b';c.lineWidth=R===207?26:6;c.stroke()}
  c.textAlign='center';c.font='900 48px Arial';c.fillStyle='#242123';c.fillText('GARAGE',0,-81)
  rect(c,'#832a24',-244,-49,488,98);c.font='italic 900 60px Arial';c.fillStyle='#faf1d4';c.fillText('SPEEDWORKS',0,21,455);c.font='bold 34px Arial';c.fillStyle='#171618';c.fillText('TUNING',0,109)
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<5300;i++)rect(c,'#000a',r()*520-260,r()*520-260,r()*6,r()*10)
 },false)})
 at(0,0,F,0,()=>{
  let end=L-.2
  for(const {x,w,up} of DOORS){
   const X=x-w/2;wall((end+X)/2,X-end);end=x+w/2
   wall(x,w,0,DOOR,5.5-DOOR)
   for(const s of S){
    const a=x+s*(w/2+.088)
    box(beam,a,DOOR/2,.132,.16,DOOR,.19);box(steel,a,DOOR/2,.241,.124,DOOR,.041)
    box(black,a-s*.063,DOOR/2,.16,.03,DOOR,.115)
    for(let i=0;i<6;i++)bolt(a,.24+.83*i,.266,.018)
    cy(beam,a,5.075,.405,.296,.113,0,18,.296,H)
   }
   rb(steel,x,5.075,.405,w+.11,.55,.57,.126)
   box(dark,x,4.846,.345,w-.02,.077,.37)
   const n=Math.ceil((DOOR-up)/.145),k=(DOOR-up)/n
   box(beam,x,(up+DOOR)/2,0,w+.02,DOOR-up,.099)
   for(let i=0;i<n;i++){
    const y=up+(i+.5)*k
    box([gal,i%4?0xb7afa5:0xaca9a3],x,y,.048,w,k-.014,.084,0,-.083)
    box(tin,x,y,-.066,w,k-.016,.055)
   }
   box(rust,x,up+.057,0,w,.114,.24)
   box(black,x,up+.017,0,w-.02,.034,.26)
   if(up<3)plane(stamp,x,up?3.85:2.31,.11,2.37,up?1.91:2.37)
   if(up)shine(x,.3,w*1.35,8,.93)
  }
  wall((R+end)/2,R-end);at((L+R)/2-.1,0,0,0,()=>band(R-L+.2))
  for(const x of [L+.04,-11.63,-1.12,7.53])post(x,.228,h)
  for(const s of S){box(beam,-17.54,6.99+s*.61,.32,9.43,.166,.212);box(beam,-1.97,6.98+s*.236,.376,17.1,.089,.323)}
  logo(-17.54,6.99,.494,10.31,false)
  word(tag,-1.97,6.98,.54,17.42,.84,.14,letter)
 })
 at(-8,0,B,P,()=>{wall(0,32.4);band(32.4);for(const x of [-15.91,-8,0,8,15.91])post(x,.2,h)})
 at(L,0,-22,-H,()=>{
  band(27.6)
  let a=-13.8
  for(const x of [-7,6]){
   wall((a+x-3)/2,x-3-a);wall(x,6,0,0,3.7);wall(x,6,0,4.83,.67);panes(x,4.265,6,1.13,10,0,.22);a=x+3
  }
  wall((a+13.8)/2,13.8-a)
  for(const x of [-13.48,-1.85,13.45])post(x,.212,h)
  rb(dark,-.31,1.25,.25,1.42,2.5,.1);box(tin,-.31,1.18,.315,1.24,2.36,.055);bar(chrome,[.1,1,.41],[.1,1.28,.41],.022)
 })
 at(R,0,-31.9,H,()=>{wall(0,7.8);band(7.8);post(0,.21,h)})
 // Palazzina. Il lato ovest fa anche da parete della sala, con pianerottolo dietro il vetro
 function office(w,front=false,inside=false){
  if(front){
   wall(-2.87,10.26,0,0,5);wall(6.77,2.06,0,0,5);wall(4,3.48,0,3.05,1.95)
   panes(4,1.525,3.48,3.05,2,.068,.25)
   for(const s of S){
    const x=4+s*.18
    bar(chrome,[x,.97,.33],[x,1.72,.33],.029)
    for(const y of [1.01,1.68])bar(chrome,[x,y,.33],[x,y,.07],.021)
    bar(tin,[4+s*2,4.27,.2],[4+s*2,3.29,1.63],.033)
   }
   rb(beam,4,3.21,.95,4.7,.2,1.94);box(steel,4,3.32,.93,4.8,.058,2)
   box(faro,4,3.09,1,1.82,.044,.18)
   for(let i=0;i<3;i++)wire(black,.017,[-7.7,4.63,.32],[-3,3.87+i*.17,.32],[.56,4.57,.32],[4.28,4.1+i*.15,.36],[7.51,4.65,.34])
  }else wall(0,w,0,0,5)
  const top=inside?8.33:9.55
  if(inside){
   panes(-8.75,6.69,2.5,3.38,2,0,.24);panes(2.25,6.69,15.5,3.38,9,0,.24)
   box(ink,-6.5,6.68,0,2,3.36,.25);panes(-6.5,6.4,1.56,2.6,1,.15)
   box(chrome,-5.9,6.17,.264,.05,.52,.06)
  }else panes(0,(5+top)/2,w,top-5,Math.round(w/1.76),0,.23)
  fold(0,(top+j)/2,w,j-top,false)
  for(const y of [4.93,top,j-.2])girder(0,y,.19,w,.37,rust)
  for(const x of [-w/2+.11,w/2-.11])post(x,.1,j)
 }
 at(16,0,f,0,()=>office(15.6,true))
 at(16,0,b,P,()=>office(15.6))
 at(t-.2,0,-13,H,()=>office(29.6))
 at(l,0,-3,-H,()=>office(10))
 zone=1
 at(l,0,-18,-H,()=>office(20,false,true))
 box(tin,16,4.89,-13,15.71,.32,29.67);box([matte,0xb6ab99],16,10.24,-13,15.65,.14,29.69)
 for(let z=-27;z<2;z+=1.2)box(tin,16,10.15,z,15.6,.047,.028)
 for(let x=9;x<24;x+=1.2)box(tin,x,10.15,-13,.025,.048,29.6)
 for(const z of [-25,-19,-13,-6,-1])for(const x of [10.5,16.5,21.5])box(bulb,x,10.096,z,1.14,.043,.66)
 for(const z of [-21,-8.6])box([matte,0xa99c86],16,7.62,z,15.58,5.15,.146)
 box([matte,0xb0a28b],16,2.31,-2,15.67,4.78,.2)
 for(const z of [-24.3,-17,-11,-4])for(const x of [11.3,20.5]){
  box(wood,x,5.86,z,2.6,.109,1.13)
  for(const s of S)box(dark,x+s*1.03,5.43,z,.37,.79,.92)
  box(ink,x,6.28,z,.91,.55,.084);box(tin,x,6.01,z,.14,.23,.17)
  cy(tin,x,5.31,z+1,.071,.54);rb(black,x,5.59,z+1,.63,.127,.6);rb(ink,x,5.98,z+1.26,.62,.71,.143)
  box(beam,x+2,6.17,z,.92,2.24,1)
  for(let i=0;i<5;i++){box(tin,x+2,5.35+.405*i,z+.51,.82,.358,.033);box(chrome,x+2,5.4+.405*i,z+.55,.26,.04,.05)}
  plane([pool,0x939393],x,5.08,z,7,6,0,-H)
 }
 // Scala in due rampe, con corrimano e battute antiscivolo
 at(7.14,0,-11.5,H,()=>{
  for(let k=0;k<2;k++){
   const a=k*6.38,y=k*2.525
   for(let i=0;i<15;i++){
    const x=a+(i+.5)*.352,Y=y+(i+1)*2.525/15
    box(tin,x,Y-.043,0,.35,.086,1.23);box(steel,x-.145,Y+.009,0,.041,.018,1.16)
   }
   box(beam,a+5.83,y+2.449,0,1.1,.152,1.31)
   for(const s of S){
    const z=s*.619
    bar(beam,[a,y,z],[a+5.28,y+2.41,z],.234,.09)
    for(let i=0;i<=5;i++){const X=a+i*1.056,Y=y+i*.505;bar(tin,[X,Y,z],[X,Y+1.05,z],.03)}
    for(const d of [.57,1.05]){bar(tin,[a,y+d,z],[a+5.28,y+2.525+d,z],.032);bar(tin,[a+5.28,y+2.525+d,z],[a+6.38,y+2.525+d,z],.032)}
   }
   box(beam,a+6,y/2+1.19,.52,.102,y+2.38,.1)
  }
  box(beam,13.33,4.98,0,1.14,.14,1.3);bar(tin,[13.8,5.05,.62],[13.8,6.1,.62],.033);bar(tin,[12.76,6.1,.62],[13.8,6.1,.62],.033)
 });ao(7,-18.5,3.1,19)
 zone=0
 box(tin,16,j-.12,-13,16.29,.24,30.43)
 // Tetto con due aperture vere e vetratura opalina
 let edge=L-.21
 for(const x of [-17.5,-6.2]){
  box(tin,(edge+x-1.39)/2,h-.112,-22,x-1.39-edge,.224,28.44)
  for(const s of S){
   box(tin,x,h-.112,-22+s*12.61,2.78,.224,3.22)
   box(beam,x+s*1.388,h,-22,.126,.44,22.3)
  }
  box(sky,x,h-.044,-22,2.78,.071,22.02)
  for(let i=0;i<=11;i++)box(dark,x,h,-33+i*2,2.82,.28,.069)
  box(tin,x,h,-22,.075,.27,22.1);edge=x+1.39
 }
 box(tin,(edge+R)/2,h-.112,-22,R-edge,.224,28.44)
 zone=1
 for(const x of [-22.9,-19.45,-15.6,-12,-8.14,-4.24,-1,2.5,6.6])box(dark,x,8.294,-22,.102,.164,27.56)
 for(const z of [-35.58,-28,-21.5,-15,-9.36]){
  girder(-8,7.14,z,31.59,.28);girder(-8,8.19,z,31.56,.245)
  for(let i=0;i<22;i++){
   const x=-23.75+i*31.5/22
   bar(beam,[x,i%2?7.25:8.1,z],[x+31.5/22,i%2?8.1:7.25,z],.103,.122)
   if(!(i%2)){box(beam,x,8,z,.256,.32,.147);bolt(x,7.98,z+.087)}
  }
 }
 for(const x of [-23.63,7.59])for(const z of [-34.55,-28,-21.5,-15,-9.4]){
  box(dark,x,6.16,z,.29,4.22,.215)
  bar(beam,[x,6.05,z],[x+(x<0?1:-1)*1.46,7.13,z],.143,.162)
 }
 box([brick,0xfffcf1],-12.47,2.645,-35.738,17.74,5.29,.119)
 for(const x of [-21.26,-14.34,-8.78,-3.65])box(tin,x,2.6,-35.62,.24,5.2,.23)
 box(beam,-12,6.72,-35.52,7.56,1.14,.42);logo(-12,6.72,-35.23,8.16,true)
 // Carroponte, riduttore, festoni del cavo di alimentazione e bozzello
 for(const x of [-23.2,7.2])box(beam,x,6.65,-22,.27,.25,27.65)
 at(0,0,-18.65,0,()=>{
  girder(-8,6.39,0,30.85,.47,[gal,0xd79930])
  for(const x of [-23.16,7.14])rb(beam,x,6.56,0,.84,.38,.96)
  for(let i=0;i<6;i++)wire(black,.025,[.9+i,6.24,.19],[1.41+i,5.87-r()*.4,.26],[1.9+i,6.24,.19])
  rb(yellow,1,6,0,.8,.44,.77);cy(beam,1,5.78,0,.244,1.07,0,20,.244,H)
  for(const s of S){
   cy(yellow,1+s*.52,5.78,0,.21,.091,0,18,.21,H)
   bar(black,[1+s*.135,5.74,0],[1+s*.085,4.21,0],.017)
  }
  cy(yellow,1,4.21,0,.155,.16,H);bolt(1,4.21,.084,.05)
  wire(chrome,.033,[1,4.11,0],[1,3.94,0],[.9,3.83,0],[.94,3.74,0],[1.06,3.75,0],[1.1,3.84,0])
 })
 // Ripresa, mandata e diffusori in lamiera zincata
 const duct=(x,y,z,len,a)=>at(x,y,z,a,()=>{
  box(steel,0,0,0,len,.46,.61)
  const n=Math.ceil(len/1.76)
  for(let i=0;i<=n;i++)box(tin,len*(i/n-.5),0,0,.041,.508,.65)
  for(let i=0;i<n;i++)for(const s of S)bar(tin,[len*(i/n-.5),s*.203,.307],[len*((i+1)/n-.5),-s*.203,.307],.009)
 })
 duct(-8,7.83,-32.72,29.3,0)
 for(const x of [-21.26,-7.41,2.38]){
  box(steel,x,7.17,-32.72,.617,1.68,.613)
  for(const y of [6.85,7.56])box(tin,x,y,-32.72,.677,.06,.656)
  duct(x,6.54,-21.65,21.57,H)
  for(const z of [-29.2,-23.9,-14.5]){
   cy(steel,x,6.14,z,.204,.405);cy(tin,x,5.91,z,.323,.063,0,24,.21)
   cy(black,x,5.87,z,.269,.032);for(const q of [.13,.21,.286])ring(steel,x,5.843,z,q,.015,0,H,18)
  }
 }
 for(const x of [-22.42,6.1]){
  cy(steel,x,5.79,-32.72,.19,3.68);wire(steel,.184,[x,4.01,-32.72],[x,3.69,-32.76],[x,3.44,-33.16],[x,3.44,-35.81])
  for(let i=0;i<8;i++)cy(tin,x,4.2+i*.49,-32.72,.209,.036)
 }
 cy(steel,-12.1,4.53,-35.32,.161,18.3,0,20,.161,H)
 for(let i=0;i<15;i++)cy(tin,-20.4+1.22*i,4.53,-35.32,.18,.061,0,16,.18,H)
 // Neon sospesi, plafoniere sui banchi e campane
 function neon(x,y,z,w,wall=false){
  box(tin,x,y+.09,z,w+.14,.105,.32)
  for(const s of S){
   if(!wall)bar(beam,[x+s*w*.41,y+.14,z],[x+s*w*.41,8.39,z],.012)
   box(steel,x+s*w*.5,y,z,.075,.132,.308)
   cy(bulb,x,y,z+s*.082,.034,w,0,10,.034,H)
  }
  if(wall)plane(pool,x,y-.41,-35.53,w*2.15,3.83)
  else shine(x,z,w*3.86,7.56)
 }
 for(const x of [-17.2,-11.5,-5.7])neon(x,3.19,-35.38,2.53,true)
 for(const z of [-31.27,-24.76,-12.72])for(const x of [-17.5,-6.2])neon(x,5.72,z,2.94)
 for(const z of [-26,-15.75])for(const x of [-21.8,-11.9,4.1]){
  bar(beam,[x,8.3,z],[x,5.87,z],.018)
  cy(tin,x,5.83,z,.121,.22);cy(beam,x,5.64,z,.396,.252,0,24,.142)
  cy(bulb,x,5.503,z,.346,.028);put(bulb,new T.SphereGeometry(.093,14,9),x,5.467,z)
  shine(x,z,9,9,.78)
 }
 function cam(x,y,z,a){
  at(x,y,z,a,()=>{
   box(tin,0,0,0,.21,.28,.09);bar(tin,[0,0,0],[0,.04,.5],.043)
   rb(steel,0,.159,.52,.217,.201,.504,.023,0,.277)
   box(tin,0,.259,.53,.27,.046,.638,0,.277);cy(black,0,.077,.78,.078,.099,H+.277)
   cy(chrome,0,.054,.835,.051,.019,H+.277)
  })
 }
 cam(-23.76,3.34,-15.7,H)
 zone=0
 cam(-22.52,4.67,-7.77,.27);cam(22.84,4.07,2.19,-.48);cam(-24.18,4.68,-10.26,-1.92)
 for(const {x} of DOORS)for(const y of [5.69,8.36]){
  const a=y>7?-.99:.97,z=F+(y>7?1.21:.86)
  bar(dark,[x,y,F+.27],[x,y,z],.039);rb(beam,x,y,z,.647,.337,.165,.029,0,a)
  box(faro,x,y-.102*Math.sin(a),z+.102*Math.cos(a),.542,.241,.044,0,a)
  if(y>7)plane([pool,0x939393],x,7.28,F+.49,7,3.5)
 }
 function ac(x,y,z,a){
  at(x,y,z,a,()=>{
   rb(steel,0,0,0,1.58,1.04,.675,.062)
   cy(black,-.207,0,.341,.418,.04,H,24);cy(tin,-.207,0,.38,.096,.06,H)
   for(let i=0;i<5;i++){
    const a=2*P*i/5;box(tin,-.207+.221*Math.cos(a),.221*Math.sin(a),.382,.304,.094,.021,0,0,a+.35)
   }
   for(const v of [.17,.25,.325,.409])ring(tin,-.207,0,.425,v,.012)
   for(const s of S){
    box(beam,s*.59,-.583,0,.082,.086,.91);box(tin,-.207,0,.437,.845,.017,.024,0,0,s*.77)
   }
   for(let i=0;i<10;i++)box(tin,.527,-.402+i*.055,.343,.337,.02,.026)
   box(red,.517,.328,.35,.226,.06,.023)
   wire(black,.03,[.77,-.32,0],[.96,-.54,-.04],[.86,-.87,-.36])
  })
 }
 ac(-24.68,6.61,-28.22,-H);ac(-24.68,6.69,-11,-H);ac(7.43,7.11,-6.41,-H)
 for(const [x,y,z] of [[-19,8.6,-19],[3,8.6,-23],[15,10.6,-14]]){
  rb(steel,x,y+.69,z,3.32,1.35,2.29,.061);box(beam,x,y+.118,z,3.47,.182,2.45)
  box(black,x-.41,y+.761,z+1.15,2.17,.92,.046)
  for(let i=0;i<12;i++)box(tin,x-.41,y+.342+i*.077,z+1.19,2.19,.027,.063)
  for(const s of S)box(tin,x-.41+s*.477,y+.755,z+1.23,.036,1,.05)
 }
 // Gomiti rettangolari dello scarico e scala fissa
 at(L,0,-20,-H,()=>{
  box(steel,0,6.56,.71,.83,4.69,.75)
  for(let i=0;i<5;i++)box(tin,0,4.23+i*1.17,.72,.893,.072,.815)
  for(const s of S){
   const y=s===1?8.86:4.24
   for(let i=0;i<9;i++){
    const a=(i+.5)*H/9
    box(steel,0,y+s*.68*Math.sin(a),.03+.68*Math.cos(a),.834,.2,.748,0,-s*a)
   }
   box(tin,0,y+s*.68,-.45,.862,.777,1)
  }
  box(steel,0,9.54,-2.91,.837,.75,4.16)
 })
 for(const s of S){
  const z=-33+s*.32
  wire(tin,.044,[-24.59,.23,z],[-24.59,7.92,z],[-24.59,9.07,z],[-24.42,9.31,z],[-24.13,9.29,z],[-23.99,8.62,z])
  for(let y=1;y<8;y+=2)bar(beam,[-24.59,y,z],[-24.2,y,z],.033)
 }
 for(let i=0;i<26;i++)bar(steel,[-24.59,.39+i*.32,-33.32],[-24.59,.39+i*.32,-32.68],.026)
 // Pneumatico cavo, spalla raccordata e battistrada. Cerchi con canale, mozzo e cinque razze
 const profile=[[.215,-.097],[.23,-.114],[.29,-.118],[.332,-.107],[.351,-.089],[.356,-.052],[.356,.052],[.351,.089],[.332,.107],[.29,.118],[.23,.114],[.215,.097],[.215,-.097]]
 const tire=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),28)
 const wheel=(x,y,z,axis,rim=false)=>{
  put(tyre,tire.clone(),x,y,z,0,axis===1?H:0,axis===2?H:0)
  if(!rim)return
  cy(tin,x,y,z,.218,.173,H,24);cy(black,x,y,z+.089,.19,.018,H,24)
  ring(chrome,x,y,z+.12,.204,.016,0,0,28)
  cy(chrome,x,y,z+.127,.062,.047,H)
  for(let i=0;i<5;i++){
   const a=2*P*i/5,c=Math.cos(a),s=Math.sin(a)
   box(chrome,x+.121*c,y+.121*s,z+.123,.159,.036,.035,0,0,a+.13)
   cy(ink,x+.039*c,y+.039*s,z+.154,.01,.014,H,6)
  }
 }
 for(const [x,z,n,inHall] of TYRES){
  zone=+!!inHall;ao(x,z,1.56,1.48)
  for(let i=0;i<n;i++)wheel(x+.024*Math.sin(i),.118+i*.236,z,0)
 }
 function rack(x,z,w,a){
  at(x,0,z,a,()=>{
   ao(0,0,w*1.41,1.76)
   for(const s of S)for(const e of S)box(tin,s*(w/2-.046),1.3,e*.342,.074,2.6,.074)
   for(const s of S)bar(tin,[-s*w*.49,.14,-.357],[s*w*.49,2.42,-.357],.019)
   for(let i=0;i<3;i++){
    const y=.16+i*.802
    box(tin,0,y,0,w,.079,.734)
    const X=w/2-.48
    for(const s of S)wheel(X*s,y+.395,.049,1,true)
    for(let k=-2;k<=2;k++)wheel(k*.258,y+.395,0,2)
   }
  })
 }
 zone=0;rack(6.95,-3.4,3.8,-H)
 zone=1;for(const x of [1.2,5.2])rack(x,-35.1,3.4,0)
 for(const z of [-19,-23.5])rack(-23.4,z,3.4,H)
 zone=0
 for(const [x,z] of BOLLARDS){
  cy(tin,x,.029,z,.162,.055);cy(yellow,x,.605,z,.102,1.125)
  put(yellow,new T.SphereGeometry(.102,16,6,0,P*2,0,H),x,1.16,z)
  cy(beam,x,.19,z,.111,.048);cy(white,x,.976,z,.112,.087)
  for(const s of S)cy(chrome,x+.13*s,.064,z,.021,.028,0,6)
  ao(x,z,.85,.82)
 }
 for(const [x,z,k,inside] of BARRELS){
  zone=+!!inside
  const m=[gal,k?0xc33827:0x295880]
  cy(m,x,.467,z,.288,.915,0,30)
  cy([gal,k?0xfff9df:0x547394],x,.46,z,.298,.306,0,30)
  for(const v of [.038,.307,.616,.928])ring(tin,x,v,z,.294,.016,0,H)
  cy(beam,x-.147,.94,z,.05,.031);cy(chrome,x-.147,.96,z,.037,.021,0,8)
  ao(x,z,1.48,1.33)
 }
 function reel(x,y,z,a){
  at(x,y,z,a,()=>{
   box(beam,0,.24,.075,.22,.46,.17);cy(tin,0,.24,.19,.103,.309,H)
   for(let i=0;i<5;i++)ring(i===4?blue:0x164475,0,0,.16+i*.058,.352+i*.014,.026)
   wire(blue,.021,[.24,.32,.39],[.45,-.17,.44],[.36,-.77,.3],[.08,-.83,.21],[.02,-.58,.22])
   cy(chrome,.02,-.56,.22,.032,.126)
  })
 }
 function electrics(x,z,a){
  at(x,0,z,a,()=>{
   for(const s of S){
    rb(steel,s*.272,1.44,.15,.519,.86,.27);box(tin,s*.272,1.44,.292,.47,.797,.025)
    box(ink,.272*s+.16,1.44,.327,.027,.175,.038)
    box(yellow,.272*s,1.6,.321,.167,.112,.023)
    box(ink,.272*s,1.6,.344,.027,.082,.022,0,0,-.42)
    wire(black,.023,[s*.25,1.08,.14],[s*.21,.65,.14],[s*.5,.34,.1],[s*.55,1.06,.08],[s*.55,5.34,.08])
   }
  })
 }
 function fire(x,z,a){
  at(x,0,z,a,()=>{
   box(red,0,1.86,.043,.382,.47,.058);box(white,0,1.83,.086,.102,.198,.033);box(white,0,1.979,.083,.176,.041,.03)
   cy(red,0,1,.161,.112,.54);cy(red,0,1.305,.161,.112,.078,0,16,.049)
   cy(white,0,1.09,.161,.121,.137);cy(tin,0,1.38,.161,.031,.103)
   box(black,.031,1.447,.161,.218,.046,.054,0,0,.16)
   wire(black,.015,[0,1.39,.17],[.145,1.35,.174],[.167,.851,.198])
  })
 }
 zone=0;reel(-11.92,1.77,-7.77,0);electrics(-24.21,-12.1,-H);fire(-24.22,-23.55,-H)
 zone=1;reel(-13.71,1.85,-35.66,0);electrics(-23.77,-14.5,H);fire(7.78,-10.48,-H);fire(-20.77,-35.54,0)
 // Banchi con ripiano, scatole, morsa e chiavi
 function bench(x,z,w,a,office=false){
  at(x,0,z,a,()=>{
   ao(0,0,w*1.46,2.1)
   for(const s of S)for(const e of S)box(tin,s*(w/2-.089),.48,e*.351,.072,.952,.072)
   box(tin,0,.243,0,w-.05,.06,.71);box(dark,0,.908,0,w,.08,.865)
   rb(wood,0,.996,0,w,.108,.91,.022)
   for(let i=0;i<3;i++){
    const X=(i-1)*w*.272
    box([matte,i===1?0x614132:0xb69267],X,.471,0,w*.217,.391,.572)
    box([matte,0xd4b782],X,.476,.289,.076,.384,.016);box(white,X-.113,.494,.288,.12,.08,.018)
   }
   if(office){
    rb(blue,0,.532,.414,w-.115,.806,.071)
    word('SPEEDWORKS',0,.54,.46,2.38,.246,.024,letter,.18)
    return
   }
   const X=.348*w
   rb(red,X,1.135,.19,.267,.16,.219);cy(ink,X,1.13,.345,.034,.185,H)
   for(const s of S)box(tin,X,1.231,.184+s*.073,.227,.098,.061)
   bar(chrome,[X-.088,1.222,.44],[X+.098,1.057,.44],.014)
   for(let i=0;i<4;i++){const X=-w*.381+i*.152;cy(i%2?steel:blue,X,1.177,-.16,.057,.253);cy(red,X,1.321,-.16,.034,.044)}
   for(let i=0;i<3;i++){
    const X=-.49+i*.307;box(chrome,X,1.066,.2,.208,.023,.034,0);ring(chrome,X+.109,1.066,.2,.033,.011,0,H,10)
   }
  })
 }
 function chest(x,z,w,a,m){
  at(x,0,z,a,()=>{
   ao(0,0,w*1.6,1.62)
   for(const s of S)for(const e of S){
    const X=s*(w/2-.117),Z=e*.293
    cy(black,X,.087,Z,.084,.073,H,12);cy(tin,X,.087,Z,.036,.098,H,10);box(tin,X,.159,Z,.075,.128,.071)
   }
   rb(m,0,.628,0,w,.901,.69,.038)
   box(ink,0,.656,.35,w-.088,.815,.028)
   for(let i=0;i<6;i++){
    const y=.31+i*.133,z=i===4?.418:.38
    box(m,0,y,z,w-.129,.115,i===4?.136:.06);box(chrome,0,y+.031,z+(i===4?.077:.039),w-.19,.024,.036)
   }
   rb(black,0,1.109,0,w+.047,.069,.751,.022)
   bar(chrome,[-w*.412,1.05,.416],[w*.412,1.05,.416],.018)
  })
 }
 zone=0;bench(3.6,-6.9,3,0);chest(-11.9,-6.7,1,0,ink)
 zone=1;bench(-17.2,-35.2,4.4,0);bench(3.9,-9.2,3.2,P);bench(3.4,-29,3,0,true)
 chest(-12.2,-35.2,1.4,0,red);chest(-10.3,-35.2,1.6,0,tin);chest(-5.6,-35.2,2.6,0,ink);chest(-23.3,-12,1.5,H,red)
 const perf=std(.57,.4,{map:tex(128,128,c=>{
  rect(c,'#696967',0,0,128,128)
  for(let i=8;i<128;i+=16)for(let k=8;k<128;k+=16)for(const d of [1,0]){
   c.fillStyle=d?'#a9a9a3':'#191b1d';c.beginPath();c.arc(i,k+d,3.3,0,7);c.fill()
  }
 })})
 function board(x,w){
  at(x,1.873,-35.58,0,()=>{
   rb(beam,0,0,0,w,1.22,.119)
   plane(perf,0,0,.071,w-.073,1.153,0,0,w/.32,3.6)
   for(let i=0;i<Math.floor((w-.22)/.217);i++){
    const x=-w/2+.19+i*.217,d=.19+i%6*.034
    bolt(x,.397,.085,.017)
    if(i%12<5){
     ring(chrome,x,.377,.119,.039,.013,0,0,12)
     box(chrome,x,.345-d*.5,.118,.043,d,.037)
     for(const s of S)bar(chrome,[x,.35-d,.12],[x+s*.047,.276-d,.12],.016)
    }else if(i%12===5){
     bar(wood,[x,-.147,.13],[x,.38,.13],.033);box(tin,x,.358,.127,.21,.091,.088)
    }else if(i%12===6){
     for(const s of S){bar(chrome,[x+s*.04,.4,.13],[x-s*.023,.215,.13],.017);bar(red,[x-s*.023,.215,.13],[x-s*.064,-.05,.13],.022)}
     bolt(x,.267,.155)
    }else{
     cy(chrome,x,.218,.127,.012,.377,0,8)
     cy(i%2?blue:red,x,-.036,.127,.034,.185,0,10)
    }
   }
   box(tin,-w*.16,-.417,.157,w*.5,.046,.16)
   for(let i=0;i<9;i++)cy(chrome,-w*.35+.094*i,-.351,.15,.022+i*.002,.092,0,8)
  })
 }
 board(-17.2,4.23);board(-11.46,3.35);board(-5.65,2.52)
 // Grù da motori con martinetto e catena, compressore verticale col manometro
 at(-8,0,-34.6,0,()=>{
  ao(0,0,2.39,2.51)
  for(const s of S){
   bar(red,[s*.312,.156,-.61],[s*.596,.156,.71],.112,.105)
   for(const z of [-.54,.675])cy(black,s*(z<0?.321:.59),.078,z,.074,.071,0,10,.074,H)
   bar(red,[s*.318,.162,-.56],[0,1.05,-.352],.07,.075)
  }
  box(red,0,.177,-.565,.91,.15,.13);bar(red,[0,.184,-.54],[0,1.971,-.268],.152,.167)
  bar(red,[0,1.94,-.42],[0,2.08,.467],.127,.136);bar(beam,[0,2.071,.39],[0,2.121,.731],.083,.076)
  bar(chrome,[0,.451,-.342],[0,2,.216],.037);bar(red,[0,.46,-.34],[0,1.29,-.042],.069)
  for(let i=0;i<7;i++)ring(tin,0,2.056-i*.06,.68,.043,.012,i%2*H,0,10)
  wire(tin,.019,[0,1.66,.68],[-.045,1.587,.68],[.024,1.54,.68],[.076,1.59,.68])
 })
 at(-2.4,0,-35,0,()=>{
  ao(0,0,1.63,1.58);cy(red,0,.68,0,.301,1.021)
  for(const s of S){
   put(red,new T.SphereGeometry(.3,16,8).scale(1,.51,1),0,.68+s*.505,0)
   cy(tin,s*.214,.089,0,.062,.157);cy(tin,s*.135,1.409,0,.088,.235)
   for(let i=0;i<5;i++)cy(beam,s*.135,1.355+i*.035,0,.115,.016,0,12)
  }
  cy(white,0,1.438,.223,.096,.084,H);ring(beam,0,1.438,.27,.098,.014);box(ink,0,1.457,.28,.011,.094,.016,0,0,.64)
  wire(black,.022,[.18,1.518,0],[.345,1.188,.27],[.321,.283,.33],[.234,.13,.281],[.22,.578,.236])
 })
 // Cric a carrello
 zone=0
 at(28,0,-2,0,()=>{
  ao(0,0,2.49,1.21)
  for(const s of S){
   rb(red,0,.136,s*.234,1.62,.147,.089)
   for(const x of [-.677,.615])cy(ink,x,.095,s*.308,.095,.086,H,12)
  }
  bar(beam,[.67,.154,0],[-.58,.22,0],.32,.109)
  cy(tin,-.58,.266,0,.134,.093);cy(black,-.58,.33,0,.157,.041)
  bar(tin,[.462,.15,0],[.836,1.385,0],.041);bar(black,[.746,1.097,0],[.844,1.412,0],.053)
 })
 // Ponti: la quota è quella della ruota. Pattini sotto i longheroni, a filo terra a ponte scarico.
 zone=1
 for(const [x,z,y] of LIFTS)at(x,0,z,0,()=>{
  box(blue,0,4.46,0,3.88,.175,.332);box(tin,0,4.36,0,3.39,.042,.087)
  box(tin,0,.001,0,3.43,.027,.275)
  ao(0,0,5.5,1.4)
  for(const s of S){
   const X=s*1.78
   rb(blue,X,2.255,0,.35,4.45,.448,.038)
   box(ink,X-s*.17,2.185,0,.06,4.16,.272)
   cy(chrome,X-s*.21,2.17,0,.046,4.1)
   box(beam,X,.056,0,.424,.104,.555);rb(blue,X-s*.189,y+.372,0,.217,.591,.466)
   for(const e of S){
    box(blue,X-s*.16,2.228,e*.212,.115,4.358,.048)
    for(const k of S)cy(chrome,X+k*.155,.125,e*.223,.031,.048,0,6)
    bar(blue,[X,.337,e*.194],[X,.102,e*.276],.157,.054)
    const A=[X-s*.235,y+.087,e*.154],U=[s*(y?1.094:1.393),y+.087,e*.593],D=[s*(y?.713:1.27),y+.087,e*(y?.904:1.115)]
    bar(yellow,A,U,.154,.118);bar([gal,0xc89019],U,D,.11,.08)
    cy(beam,A[0],y+.167,A[2],.067,.073)
    cy(chrome,D[0],y+.114,D[2],.052,.106)
    cy(black,D[0],y+.171,D[2],.106,.048)
    ao(D[0],D[2],.82,.79)
   }
   rb(ink,X+s*.202,1.46,0,.212,.53,.324)
   box(yellow,X+s*.2,1.46,.177,.153,.375,.047)
   for(const v of [1.393,1.53])cy(v>1.5?red:black,X+s*.2,v,.213,.043,.046,H,12)
   for(let i=0;i<3;i++){
    box(i===1?yellow:white,X,2.23+.251*i,.236,.192,.204,.019)
    for(let k=0;k<4;k++)box(ink,X,2.18+.251*i+.032*k,.256,.139,.014,.012)
   }
   for(const e of S)bolt(X+e*.093,4.324,.239)
   wire(black,.021,[X,4.455,0],[X-s*.251,4.04,0],[X-s*.319,4.269,0],[X-s*.36,4.428,0])
  }
 })
 // In città il fusto con la lampada è abbattibile e lo monta già world.js.
 // Mensole, isolatori e fili si sganciano se cade un palo. Fusti autonomi per la vista isolata.
 zone=0
 const lineMetal=std(.47,.52),pole=std(.5,.53),led=glow(.03,2,0xffe6bb)
 for(const [x,z] of p.lamps){
  const s=z>0?-1:1
  cy(tin,x,.049,z,.186,.095,0,12)
  cy([pole,0x514b43],x,3.83,z,.131,7.63,0,14,.077)
  bar([pole,0x626568],[x,6.42,z],[x,7.16,z+1.86*s],.065)
  rb([pole,0x515254],x,7.14,z+1.98*s,.4,.19,.94)
  box(led,x,7.021,z+1.98*s,.32,.067,.78)
  box([lineMetal,0x756557],x,5.51,z,.138,.123,1.63)
  for(const a of [-.67,.67]){
   cy([lineMetal,0xb7aca3],x,5.718,z+a,.076,.294,0,10)
   for(let i=0;i<3;i++)cy([lineMetal,0x636661],x,5.67+.062*i,z+a,.098,.034,0,10)
  }
 }
 for(const [i,k] of [[0,1],[1,2],[0,3]]){
  const [x,z]=p.lamps[i],[u,v]=p.lamps[k]
  for(const a of [-.67,.67])wire([lineMetal,0x201e1e],.021,[x,5.83,z+a],[(x+u)/2,4.96,(z+v)/2+a],[u,5.83,v+a])
 }
 for(const [zone,bin] of bins.entries())for(const [src,list] of bin){
  const m=zone&&bins[0].has(src)?src.clone():src
  if(m.userData.luce)lights.push([m,...m.userData.luce])
  if(src===pool)lights.push([m,zone?.075:.005,zone?.28:.22])
  const o=new T.Mesh(mergeGeometries(list),m)
  o.receiveShadow=!m.isMeshBasicMaterial
  o.castShadow=!m.transparent&&!m.userData.luce&&src!==road&&src!==concrete&&src!==net&&src!==tyre&&src!==iron&&src!==lineMetal&&src!==matte
  o.renderOrder=src===decal?1:src===water?2:src===shadow?3:src===pool?4:src===glass?5:0
  parts.push([zone,o,src===pole||src===led,src===lineMetal])
 }
 return kit={parts,lights}
}

export function speedworksIn(open,dry,renderer){
 const {parts,lights}=kit||build(),groups=[new T.Group(),new T.Group()],cables=[]
 const street=PRONTA&&open.children.some(o=>o.material?.userData?.mirror)
 const keys=p.lamps.map(([x,z])=>Math.round((p.u-p.dir*z)*10)+','+Math.round((p.z+p.dir*x)*10))
 groups.forEach((g,i)=>{g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;(i?dry:open).add(g)})
 for(const [zone,o,extra,wire] of parts){
  if(extra&&street)continue
  const mesh=o.clone();groups[zone].add(mesh);if(wire)cables.push(mesh)
 }
 if(renderer)indoorAll(groups[1],indoorEnv(renderer),.85,.42)
 let auto=null
 const arrivano=()=>{auto=new T.Group();groups[0].add(auto);for(const [kind,color,x,z,giri,alza] of PARKED){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,Y+.005+alza,z);c.root.rotation.y=giri*P/180+P;auto.add(c.root)})}}
 return function tick(sim,time,dt){
  const see=!!sim&&Math.hypot(sim.x-p.u,sim.z-p.z)<420
  groups[0].visible=groups[1].visible=see
  if(!see)return
  const m=Math.hypot(sim.x-p.u,sim.z-p.z);if(!auto&&m<230)arrivano();if(auto)auto.visible=m<260
  const q=Math.max(0,Math.min(1,cityGlow.value/1.2))
  for(const [m,a,b] of lights)m[m.isMeshBasicMaterial?'opacity':'emissiveIntensity']=a+(b-a)*q
  for(const mesh of cables)mesh.visible=!street||!keys.some(k=>felled.has(k))
 }
}
