// Stazione di servizio vera: pensilina con luci, isole con pompe e tubi, totem dei prezzi, autolavaggio, bar, colonnine elettriche, segnaletica a terra.
// Le misure e gli ostacoli stanno in distributori.js. Tutto è geometria: niente immagini appoggiate.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {compatta} from './compatta.js'
import {RoundedBoxGeometry} from './scatolatonda.js'
import {texture} from './geo.js'
import {cityGlow,roadMaterial} from './light.js'
import {resident} from './human.js'
import {PLAZAS,HALFP,CANOPY,GATES,ISLANDS,TOTEM,WASH,CAFE,CHARGE,inWash} from './distributori.js'
import grassUrl from './assets/land/erba_d.jpg'
const F='"Barlow Condensed",Cond,Arial',ROUND='"Nunito","Varela Round","Trebuchet MS",Arial',CYD='#0a86ab',YE='#f6c21a',Y=.27
/** cane a sei zampe stilizzato in un riquadro 100x78, con la testa girata e la fiamma */
export function cane(c,x,y,s,col,flame=col){
 c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(15,24);c.lineTo(9,17);c.lineTo(16,17);c.lineTo(13,7);c.lineTo(20,13);c.lineTo(23,3);c.lineTo(28,12);c.lineTo(35,8);c.lineTo(35,14)
 c.quadraticCurveTo(43,14,49,19);c.lineTo(42,21);c.lineTo(46,25);c.quadraticCurveTo(38,28,34,28);c.quadraticCurveTo(38,33,50,32);c.quadraticCurveTo(66,29,79,32);c.bezierCurveTo(90,32,90,20,83,18);c.bezierCurveTo(77,17,76,24,81,25);c.lineTo(78,28);c.bezierCurveTo(70,23,74,12,84,12.5);c.bezierCurveTo(98,13,98,34,89,40)
 for(let i=0;i<6;i++){const b=88-i*12.6,k=i%2?1:0;c.quadraticCurveTo(b+3,50,b-1+k,57);c.lineTo(b+4+k,69);c.quadraticCurveTo(b+7,71,b+6,74);c.lineTo(b-3,74);c.lineTo(b-7+k,58);c.quadraticCurveTo(b-6,51,b-8,47);if(i<5)c.lineTo(b-9.4,49)}
 c.bezierCurveTo(14,46,10,33,15,24);c.fill();c.fillStyle=flame;c.beginPath();c.moveTo(51,18);c.bezierCurveTo(56,9,66,7,79,10);c.bezierCurveTo(72,11,69,13,70,16);c.bezierCurveTo(64,13,58,15,51,18);c.fill();c.restore()
}
const SEG={0:'abcdef',1:'bc',8:'abcdefg',9:'abcdfg',5:'acdfg',2:'abged',3:'abgcd',4:'fgbc',6:'afgedc',7:'abc'}
/** cifra a sette segmenti */
function digit(c,n,x,y,w,h,on='#f4fbff'){
 const t=w*.16,P={a:[x+t*.6,y,w-t*1.2,t],g:[x+t*.6,y+h/2-t/2,w-t*1.2,t],d:[x+t*.6,y+h-t,w-t*1.2,t],f:[x,y+t*.6,t,h/2-t*.8],b:[x+w-t,y+t*.6,t,h/2-t*.8],e:[x,y+h/2+t*.3,t,h/2-t*.8],c:[x+w-t,y+h/2+t*.3,t,h/2-t*.8]}
 for(const k in P){c.fillStyle=SEG[n].includes(k)?on:'#ffffff0a';c.fillRect(...P[k])}
}
const price=(c,p,x,y,w,h,col)=>[...p].forEach((n,i)=>digit(c,n,x+i*w*1.26,y,w,h,col))
const swoosh=(c,W,H,y0,col,col2=col)=>{const g=c.createLinearGradient(0,H,W,0);g.addColorStop(0,col2);g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.96);c.bezierCurveTo(W*.4,H*.92,W*.86,H*(y0+.35),W,H*y0);c.lineTo(W,H);c.fill()}
export const dice=s=>{s=s<0?-s:s||1;return ()=>(s=s*16807%2147483647)/2147483647}
const LATO=512,polveri=new Map()
/** foglio trasparente di granelli chiari e scuri con d granelli per pixel: se ne fanno pochi e si riusano per tutte le superfici */
const polvere=d=>{const k=Math.round(Math.log2(d)*3);let t=polveri.get(k);if(t)return t;t=document.createElement('canvas');t.width=t.height=LATO;const c=t.getContext('2d'),r=dice(k*7+911),n=2**(k/3)*LATO*LATO/24
 for(let q=0;q<24;q++){const v=q*7%24;c.fillStyle=(v%2?'rgba(0,0,0,':'rgba(255,255,255,')+((v>>1)+.5)/12+')';for(let i=0;i<n;i++)c.fillRect(r()*LATO,r()*LATO,1+r()*2,1+r()*2)}polveri.set(k,t);return t}
/** sporco fine: n granelli chiari e scuri, opachi al massimo a; s sposta il disegno così due superfici non sono uguali */
export const grit=(c,W,H,n,a=.12,s=9)=>{const t=polvere(n/(W*H)),r=dice(s),x0=-(r()*LATO|0),y0=-(r()*LATO|0);c.save();c.globalAlpha*=Math.min(1,a);for(let y=y0;y<H;y+=LATO)for(let x=x0;x<W;x+=LATO)c.drawImage(t,x,y);c.restore()}
/** consuma la vernice: buchi irregolari dove passano le ruote */
const worn=(c,W,H,n=5200,s=3)=>{const r=dice(s);c.globalCompositeOperation='destination-out';for(let i=0;i<n;i++){c.fillStyle='rgba(0,0,0,'+(.15+r()*.6)+')';const q=.5+r()**6*W*.006;c.beginPath();c.ellipse(r()*W,r()*H,q*(1+r()*2),q,r()*3,0,7);c.fill()}c.globalCompositeOperation='source-over'}
export const curve=(P,n,r,s=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),n,r,s)
/** contorno arrotondato [x,z,nx,nz] di un rettangolo w x d */
export const outline=(w,d,r,n=9)=>{const P=[],C=[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,1],[-w/2+r,-d/2+r,2],[w/2-r,-d/2+r,3]];for(const [cx,cz,q] of C)for(let i=0;i<=n;i++){const a=(q+i/n)*Math.PI/2;P.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}P.push(P[0]);return P}
export const geo=(pos,nor,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(nor)g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(!nor)g.computeVertexNormals();return g}
/** striscia verticale lungo il contorno, alta y0-y1 e spostata in fuori di out; skip(x,z) lascia un varco */
export function ribbon(w,d,r,y0,y1,out,per=1.5,skip){
 const o=outline(w,d,r),pos=[],nor=[],uv=[];let l=0
 for(let i=1;i<o.length;i++){
  const a=o[i-1],b=o[i],s=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(s/1.4)),f=t=>[0,1,2,3].map(j=>a[j]+(b[j]-a[j])*t)
  for(let k=0;k<n;k++){
   const A=f(k/n),B=f((k+1)/n),u0=(l+s*k/n)/per,u1=(l+s*(k+1)/n)/per;if(skip?.((A[0]+B[0])/2,(A[1]+B[1])/2))continue
   for(const [p,y,u,v] of [[A,y0,u0,0],[A,y1,u0,1],[B,y1,u1,1],[A,y0,u0,0],[B,y1,u1,1],[B,y0,u1,0]]){pos.push(p[0]+p[2]*out,y,p[1]+p[3]*out);nor.push(p[2],0,p[3]);uv.push(u,v)}
  }
  l+=s
 }
 return geo(pos,nor,uv)
}
export const loop=(w,d,r,n)=>{const s=new T.Shape();outline(w,d,r,n).forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));return s}
/** faccia orizzontale col contorno arrotondato; up=1 guarda in alto */
export const slab=(w,d,r,up,per=1)=>{const g=new T.ShapeGeometry(loop(w,d,r));g.rotateX(up?-Math.PI/2:Math.PI/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/per,p.getZ(i)/per);return g}
let kit=null
function build(){
 if(kit)return kit
 const std=(color,roughness=.5,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o}),lights=[],lit=(m,day,night)=>{lights.push([m,day,night]);return m}
 const screen=(map,day=.55,night=1,o={})=>lit(std(0xb9bdbd,.4,0,{map,emissive:0xffffff,emissiveMap:map,...o}),day*.3,night*.8)
 const tex=(w,h,f,rep)=>{const t=texture(w,h,f);t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 const sheet=tex(512,256,(c,W,H)=>{c.fillStyle='#8b9096';c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffffff30');g.addColorStop(.5,'#0000');g.addColorStop(1,'#00000040');c.fillStyle=g;c.fillRect(0,0,W,H);grit(c,W,H,5000,.05);c.fillStyle='#22262a';c.fillRect(0,0,4,H);c.fillStyle='#ffffff40';c.fillRect(4,0,2,H)},1)
 const slats=tex(256,256,(c,W,H)=>{for(let i=0;i<8;i++){const g=c.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#6d7276');g.addColorStop(.12,'#c9cccd');g.addColorStop(.9,'#e4e6e6');g.addColorStop(1,'#8c9194');c.fillStyle=g;c.fillRect(0,i*32,W,32)}},1)
 const plaster=tex(512,512,(c,W,H)=>{c.fillStyle='#9a9ea2';c.fillRect(0,0,W,H);grit(c,W,H,42000,.13)},1)
 const M={
  fascia:std(0x6a6f76,.38,.55,{map:sheet,side:T.DoubleSide}),steel:std(0xb4babe,.3,.85),column:std(0xa9adaf,.42,.5),dark:std(0x1b1e21,.5,.4),rubber:std(0x0c0d0e,.75),plaster:std(0x8b9095,.9,0,{map:plaster}),soffit:std(0xc6c9ca,.55,.1,{map:slats}),
  roof:std(0x54585c,.95),white:std(0xc3c7c8,.4,.05),curb:std(0x9a9892,.92),yellow:std(0xf0b90c,.45),black:std(0x141414,.55),red:std(0xc2181c,.32),blue:std(0x1d6fc4,.5),frame:std(0x24282c,.4,.6),green:std(0x1f9d5a,.5),ghost:std(0x3b4044,.7,.4),
  cyan:lit(std(0x0f9fc4,.3,0,{emissive:0x12b5e0}),.42,1.25),amber:lit(std(0xf0b020,.4,0,{emissive:0xffb21e}),.5,1.4),lamp:lit(std(0xffffff,.4,0,{emissive:0xfff4e2}),.75,1.5)
 }
 const L={dry:{},open:{}},E=new T.Euler(),Q=new T.Quaternion(),one=new T.Vector3(1,1,1),D='dry',O='open'
 /** pezzo: zona, materiale, geometria, posto, giro; zona dry = al coperto (niente neve) */
 const put=(zone,m,g,x,y,z,ry=0,rx=0,rz=0)=>{const q=g.index?g.toNonIndexed():g.clone();for(const n of Object.keys(q.attributes))if(!['position','normal','uv'].includes(n))q.deleteAttribute(n);q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),Q.setFromEuler(E.set(rx,ry,rz,'YXZ')),one));(L[zone][m.uuid]??={m,g:[]}).g.push(q)}
 const rb=(w,h,d,r=.03)=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),cy=(r,R,h,n=20)=>new T.CylinderGeometry(r,R,h,n),pl=(w,h)=>new T.PlaneGeometry(w,h),stretch=(g,u,v)=>{g.attributes.uv.array.forEach((n,i,a)=>a[i]=n*(i%2?v:u));return g}

 // ---- pensilina ----
 {
  const {x,z,w,d,y}=CANOPY,Y0=y+Y,Y1=Y0+1.62,at=(m,g,X,Yy,Z,...r)=>put(D,m,g,x+X,Yy,z+Z,...r),logo=X=>X>-9.6&&X<3.4
  put(O,M.fascia,ribbon(w,d,1.5,Y0,Y1,0),x,0,z)
  put(O,M.cyan,ribbon(w,d,1.5,Y0+.72,Y0+1.02,.07,1.5,(X,Z)=>Math.abs(Z)>d/2-.2&&logo(Z>0?X:-X)||Math.abs(X)>w/2-.2&&Math.abs(Z)<4.4),x,0,z)
  put(O,M.amber,ribbon(w,d,1.5,Y0-.03,Y0+.045,.045),x,0,z);put(O,M.frame,ribbon(w,d,1.5,Y1,Y1+.07,.035),x,0,z)
  put(O,M.roof,slab(w,d,1.5,1),x,Y1-.22,z);at(M.soffit,slab(w-.1,d-.1,1.45,0,1.6),0,Y0,0)
  const enilive=tex(1024,420,(c,W,H)=>{c.beginPath();c.moveTo(W*.1,14);c.lineTo(W-14,14);c.lineTo(W*.9,H-14);c.lineTo(14,H-14);c.closePath();const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#17c3e6');g.addColorStop(1,'#0788b4');c.fillStyle=g;c.fill();c.lineWidth=16;c.strokeStyle='#5fe6ff';c.stroke();c.fillStyle='#fff';c.font='800 250px '+ROUND;c.textAlign='center';c.textBaseline='middle';c.fillText('enilive',W/2,H*.5,W*.76)})
  const dog=tex(512,420,c=>cane(c,30,20,4.7,'#fff')),neon=(map,a,b)=>lit(std(0xffffff,.36,0,{map,emissive:0xffffff,emissiveMap:map,transparent:true,alphaTest:.4}),a,b),sign=neon(enilive,.5,1.05),bau=neon(dog,.6,1.15)
  const board=(X,Z,ry)=>{const s=Math.sin(ry),q=Math.cos(ry),P=(o,f)=>[x+X+q*o+s*f,z+Z-s*o+q*f];let [a,b]=P(1.2,.16);put(O,sign,pl(5,2.05),a,Y0+.86,b,ry);[a,b]=P(1.2,.07);put(O,M.frame,bx(4.3,1.6,.12),a,Y0+.86,b,ry);[a,b]=P(-2.75,.09);put(O,bau,pl(2.3,1.89),a,Y0+.84,b,ry)}
  board(-3.2,d/2,0);board(3.2,-d/2,Math.PI);board(w/2,0,Math.PI/2);board(-w/2,0,-Math.PI/2)
  for(const X of [-13.5,-7,0,7,13.5])for(const Z of [-7,-2.3,2.3,7]){at(M.frame,bx(1.72,.05,.34),X,Y0-.02,Z);at(M.lamp,bx(1.6,.03,.24),X,Y0-.05,Z)}
 }

 // ---- isole: cordolo, colonna, pompe, tubi, cassa automatica, estintore, dissuasori ----
 const pump=tex(512,512,(c,W,H)=>{c.fillStyle='#e9eded';c.fillRect(0,0,W,H);swoosh(c,W,H,.12,'#19bfe0','#0b7fa6');swoosh(c,W,H,.42,'#3bb54a','#168a4a');cane(c,40,52,2.5,CYD);c.fillStyle='#4b5257';c.font='700 30px '+F;c.fillText('SELF SERVICE',40,300);c.fillStyle='#ffffffdd';c.font='600 24px '+F;c.fillText('Vietato fumare · Spegnere il motore',60,486)})
 const meter=tex(512,400,(c,W,H)=>{c.fillStyle='#2a2f33';c.fillRect(0,0,W,H);c.fillStyle='#c4d3c0';c.beginPath();c.roundRect(34,30,444,220,10);c.fill();c.fillStyle='#223';c.font='700 26px '+F;c.fillText('IMPORTO  €',54,66);c.fillText('LITRI',54,176);price(c,'5000',220,48,44,72,'#1a2620');price(c,'2514',220,160,44,72,'#1a2620');c.fillStyle='#12b5d8';c.fillRect(34,276,444,8);c.font='700 40px '+F;c.fillStyle='#fff';c.fillText('Benzina   Diesel   HVO',46,346)})
 const pay=tex(256,768,(c,W,H)=>{c.fillStyle='#dfe4e5';c.fillRect(0,0,W,H);swoosh(c,W,H,.55,'#19bfe0','#0b7fa6');c.fillStyle='#11242c';c.fillRect(34,70,188,150);const g=c.createLinearGradient(34,70,222,220);g.addColorStop(0,'#35d4f2');g.addColorStop(1,'#0c6c94');c.fillStyle=g;c.fillRect(42,78,172,134);c.fillStyle='#fff';c.font='700 32px '+F;c.textAlign='center';c.fillText('INSERIRE',128,130);c.fillText('CARTA',128,170);c.fillStyle='#2b3034';c.fillRect(44,250,76,96);c.fillRect(140,250,72,40);for(let i=0;i<12;i++){c.fillStyle='#b8c0c4';c.fillRect(52+i%3*22,258+Math.floor(i/3)*21,16,15)}c.fillStyle='#0c0d0e';c.fillRect(148,266,56,6);cane(c,78,8,.72,CYD)})
 const PRICES=[['Benzina','1989'],['Diesel','1889'],['HVOlution','1899'],['LPG','1899']]
 const tariff=tex(384,900,(c,W,H)=>{c.fillStyle='#dfe3e4';c.fillRect(0,0,W,H);cane(c,110,18,1.65,CYD);c.fillStyle='#0b7fb0';c.fillRect(18,160,W-36,520);PRICES.forEach(([n,p],i)=>{c.fillStyle='#fff';c.font='700 44px '+F;c.textAlign='left';c.fillText(n,38,222+i*128);c.fillStyle='#07222e';c.fillRect(34,236+i*128,W-68,46);price(c,p,150,242+i*128,24,34,'#ffe04a')});c.fillStyle=YE;c.fillRect(18,692,W-36,120);c.fillStyle='#1b1e21';c.font='800 62px '+F;c.textAlign='center';c.fillText('SELF 24h',W/2,775);c.fillStyle='#0b7fb0';c.fillRect(18,824,W-36,58);c.fillStyle='#fff';c.font='600 36px '+F;c.fillText('Pompa servita 7-19',W/2,866)})
 const fire=tex(128,128,c=>{c.fillStyle='#c8181d';c.fillRect(0,0,128,128);c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(6,6,116,116);c.fillStyle='#fff';c.beginPath();c.roundRect(48,46,30,64,9);c.fill();c.fillRect(56,32,14,16);c.fillRect(40,28,34,7);c.beginPath();c.moveTo(92,104);c.bezierCurveTo(78,88,100,80,94,60);c.bezierCurveTo(112,78,114,96,102,106);c.fill()})
 const Mp=std(0xc4c8c8,.38,.05,{map:pump}),Mm=screen(meter,.35,.8),Mc=screen(pay,.25,.65),Mt=screen(tariff,.35,.8),Mf=std(0xffffff,.5,0,{map:fire})
 const bollard=(zone,x,z,h=1.05)=>{put(zone,M.yellow,cy(.085,.085,h,18),x,Y+h/2,z);put(zone,M.yellow,new T.SphereGeometry(.085,18,8,0,7,0,Math.PI/2),x,Y+h,z);for(const y of [.62,.86])put(zone,M.black,cy(.0862,.0862,.12,18),x,Y+y*h,z);put(zone,M.steel,cy(.14,.14,.02,18),x,Y+.012,z)}
 const extinguisher=(x,y,z)=>{put(D,M.red,cy(.082,.082,.46,18),x,y+.23,z);put(D,M.red,new T.SphereGeometry(.082,18,8,0,7,0,Math.PI/2),x,y+.46,z);put(D,M.black,cy(.02,.03,.09,10),x,y+.57,z);put(D,M.black,bx(.12,.02,.03),x+.03,y+.62,z);put(D,M.rubber,curve([[.03,.58,0],[.11,.52,.02],[.12,.3,.03],[.1,.12,.03]],14,.011,6),x,y,z)}
 const NOZ=[M.green,M.black,M.blue,M.yellow]
 for(const [ix,iz] of ISLANDS){
  const P=(m,g,x,y,z,...r)=>put(D,m,g,ix+x,Y+y,iz+z,...r)
  {const g=new T.ExtrudeGeometry(loop(6.7,1.5,.74,8),{depth:.15,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.rotateX(-Math.PI/2);P(M.curb,g,0,.01,0)}
  P(M.column,rb(.56,CANOPY.y-.1,.56,.05),0,CANOPY.y/2,0);P(M.steel,rb(.64,.35,.64,.03),0,.34,0)
  for(const s of [-1,1]){P(M.frame,rb(.86,1.98,.05),0,3.1,s*.31);P(Mt,pl(.8,1.88),0,3.1,s*.342,s>0?0:Math.PI);P(Mf,pl(.3,.3),0,1.86,s*.292,s>0?0:Math.PI)}
  for(const e of [-1,1]){
   const px=e*1.55 // torre coi tubi e armadio basso con la grafica
   P(M.steel,rb(.62,2.05,.6,.04),px-e*.5,1.2,0);P(M.white,rb(1.02,1.02,.62,.03),px+e*.3,.68,0);P(M.dark,bx(1.62,.1,.56),px,.2,0)
   for(const s of [-1,1]){
    P(Mp,pl(.98,.96),px+e*.3,.68,s*.314,s>0?0:Math.PI);P(M.column,rb(.66,.52,.7,.03),px+e*.3,1.62,0);P(Mm,pl(.56,.42),px+e*.3,1.62,s*.353,s>0?0:Math.PI);P(M.frame,bx(.12,.34,.3),px+e*.3,1.28,0)
    NOZ.forEach((m,n)=>{
     const x=px-e*.5+(n-1.5)*.145,z=s*.3
     P(M.black,rb(.105,.3,.09,.02),x,1.16,z+s*.03);P(m,rb(.075,.15,.1,.02),x,1.24,z+s*.1);P(M.rubber,rb(.04,.2,.05,.012),x,1.1,z+s*.12);P(M.steel,cy(.013,.013,.2,8),x,1.38,z+s*.08,0,s*.35)
     P(M.rubber,curve([[x,2.12,z+s*.02],[x,2.05,z+s*.1],[x+.012*(n-1.5),1.5,z+s*.17],[x+.02,.62,z+s*.2],[x+.035,.42,z+s*.16],[x+.03,.55,z+s*.12],[x,1,z+s*.13]],30,.0165),0,0,0)
    })
   }
   P(M.dark,rb(.66,.09,.66,.02),px-e*.5,2.25,0)
  }
  // cassa automatica da un lato, cestino dall'altro
  P(M.white,rb(.5,1.7,.42,.03),-2.86,1.02,0);for(const s of [-1,1])P(Mc,pl(.46,1.52),-2.86,1,s*.214,s>0?0:Math.PI);P(M.cyan,bx(.5,.06,.44),-2.86,1.9,0);P(M.dark,rb(.42,.86,.4,.04),2.84,.6,0);P(M.steel,rb(.44,.08,.42,.02),2.84,1.06,0);extinguisher(ix+2.45,Y+.17,iz+.34);extinguisher(ix-2.45,Y+.17,iz-.34)
  for(const s of [-1,1])for(const e of [-.62,.62])bollard(D,ix+s*3.9,iz+e)
 }

 // ---- totem dei prezzi ----
 {
  const [x,z]=TOTEM,W=1024,H=2700
  const draw=glow=>tex(W/2,H/2,c=>{
   c.scale(.5,.5);c.fillStyle=glow?'#000':'#6b7177';c.fillRect(0,0,W,H)
   if(!glow){for(let i=0;i<900;i++){c.fillStyle='rgba(255,255,255,'+(i*7%13)/300+')';c.fillRect(0,(i*37)%H,W,2)}c.fillStyle='#b9c0c4'}else c.fillStyle='#5d666b';c.fillRect(0,0,W,880)
   c.save();if(glow){c.shadowColor='#ffffff';c.shadowBlur=70}cane(c,170,120,6.8,glow?'#2fd4f4':CYD);c.restore();c.font='800 200px '+ROUND;c.textAlign='center';c.fillStyle=glow?'#25c4e6':CYD;c.fillText('enilive',W/2,820)
   PRICES.forEach(([n,p],i)=>{const y=930+i*188;c.fillStyle=i%2?(glow?'#0a0f12':'#14191c'):(glow?'#075a7c':'#0a86ab');c.fillRect(70,y,430,158);c.fillStyle=glow?'#cfe9f2':'#fff';c.font='700 92px '+F;c.textAlign='left';c.fillText(n,96,y+110,384);c.fillStyle='#0b0e10';c.fillRect(520,y,440,158);price(c,p,552,y+24,76,110,'#f4fbff')})
   ;['Self','Servito'].forEach((n,i)=>{c.fillStyle=glow?'#d8dee0':'#f2f5f5';c.font='600 110px '+F;c.fillText(n,96,1830+i*180);c.fillStyle='#0b0e10';c.fillRect(520,1740+i*180,440,118)})
   c.beginPath();c.moveTo(W,1720+400);c.bezierCurveTo(W*.95,2360,W*.6,2600,60,H-40);c.lineTo(W,H-40);c.fillStyle=glow?'#0c9cc4':'#0fa9cf';c.fill();c.lineWidth=16;c.strokeStyle=glow?'#8ff0ff':'#5fe6ff';c.stroke()
  })
  const face=lit(std(0xffffff,.4,.2,{map:draw(0),emissive:0xffffff,emissiveMap:draw(1)}),.7,1.35)
  put(O,M.fascia,rb(2.72,7.15,.56,.04),x,Y+3.72,z);put(O,M.curb,rb(3.2,.22,1.1,.03),x,Y+.08,z);for(const s of [-1,1])put(O,face,pl(2.66,7.02),x,Y+3.72,z+s*.284,s>0?0:Math.PI)
 }

 // ---- autolavaggio ----
 {
  const {x,z,w,d}=WASH,h=4.35,wall=tex(512,512,(c,W,H)=>{c.fillStyle='#e6eced';c.fillRect(0,0,W,H);c.strokeStyle='#aab4b8';c.lineWidth=3;for(let i=0;i<=8;i++){c.strokeRect(-9,i*64,W+20,64);c.strokeRect(i*64,-9,64,H+20)}},1),tile=std(0xd3dadb,.18,.05,{map:wall}),P=(zn,m,g,X,Yy,Z,...r)=>put(zn,m,g,x+X,Y+Yy,z+Z,...r)
  for(const s of [-1,1]){P(O,M.plaster,bx(.36,h,d),s*(w/2-.2),h/2,0);P(D,tile,stretch(pl(d-.4,h-.5),7,2),s*(w/2-.39),h/2-.1,0,-s*Math.PI/2);P(D,M.lamp,bx(.06,.09,d-1),s*(w/2-.44),h-.55,0);P(D,M.steel,bx(.05,.16,d-2),s*(w/2-.42),.5,0);P(D,M.yellow,bx(.12,.14,d-3),s*1.25,.07,0)}
  P(O,M.roof,bx(w,.35,d),0,h+.12,0);P(D,M.frame,bx(w-.8,.05,d-.2),0,h-.08,0);P(D,M.dark,bx(.5,.012,d-1),0,.012,0)
  const name=tex(1024,190,(c,W,H)=>{c.fillStyle='#20262b';c.fillRect(0,0,W,H);c.fillStyle='#19bfe0';c.beginPath();c.moveTo(0,0);c.lineTo(150,0);c.lineTo(60,H);c.lineTo(0,H);c.fill();c.beginPath();c.moveTo(W,0);c.lineTo(W-150,0);c.lineTo(W-60,H);c.lineTo(W,H);c.fill();c.fillStyle='#fff';c.textAlign='center';c.font='800 98px '+F;c.fillText('CAR WASH',W/2,96);c.font='700 58px '+F;c.fillText('AUTOLAVAGGIO',W/2,162)}),Mn=screen(name,.45,1)
  for(const s of [-1,1]){
   const Z=s*(d/2+.06);P(O,M.fascia,rb(w+.3,1.28,.35,.04),0,h+.02,s*d/2);P(O,Mn,pl(w-.1,1.12),0,h+.02,s*(d/2+.185),s>0?0:Math.PI);P(O,M.amber,bx(w+.32,.06,.37),0,h-.65,s*d/2)
   for(const e of [-1,1]){P(O,M.fascia,rb(.62,h-.6,.42,.04),e*(w/2-.16),(h-.6)/2,s*d/2);P(O,M.cyan,bx(.1,2.6,.02),e*(w/2-.16),1.9,Z+s*.165,0,0,e*s*-.12)}
  }
  P(O,M.white,rb(.5,1.6,.4,.03),w/2+.75,.8,d/2+.4);P(O,Mc,pl(.44,1.44),w/2+.75,.8,d/2+.603)
  for(const s of [-1,1])P(D,M.blue,rb(.3,3.3,.5,.04),s*2.95,1.68,-1);P(D,M.blue,rb(6.2,.4,.5,.04),0,3.4,-1)
 }

 // ---- bar: involucro, fascia, insegna, bancomat, condizionatori ----
 {
  const x0=CAFE.x-9.75,x1=CAFE.annex[0]+CAFE.annex[1]/2,w=x1-x0,cx=(x0+x1)/2,cz=CAFE.z-6.1,h=4.5,zf=cz+.3
  for(const s of [-1,1])put(O,M.plaster,stretch(bx(.22,h,12.7),4,2),CAFE.x+s*9.66,Y+h/2,cz-.05)
  put(O,M.plaster,stretch(bx(19.5,h,.2),6,2),CAFE.x,Y+h/2,CAFE.z-12.42);put(O,M.plaster,stretch(bx(CAFE.annex[1]-.2,h,12.5),4,2),CAFE.annex[0]+.05,Y+h/2,cz)
  put(O,M.fascia,ribbon(w+.7,13.7,.9,Y+4.28,Y+5.4,0),cx,0,zf);put(O,M.amber,ribbon(w+.7,13.7,.9,Y+4.16,Y+4.3,.03),cx,0,zf);put(O,M.frame,ribbon(w+.7,13.7,.9,Y+5.4,Y+5.46,.03),cx,0,zf);put(O,M.roof,slab(w+.68,13.68,.88,1),cx,Y+5.05,zf);put(D,M.soffit,slab(w+.6,13.6,.86,0,1.6),cx,Y+4.18,zf)
  const cafe=tex(1024,220,c=>{c.font='800 190px '+ROUND;c.textBaseline='middle';c.fillStyle='#fff';c.fillText('eni',150,118);c.fillStyle='#38d6f5';c.fillText('café',470,118)}),Ms=lit(std(0xffffff,.4,0,{map:cafe,emissive:0xffffff,emissiveMap:cafe,transparent:true,alphaTest:.3}),.7,1.3);put(O,Ms,pl(5,1.07),CAFE.x-1,Y+4.86,cz+7.24)
  for(let i=0;i<3;i++){const X=x0+4+i*4.6;put(O,M.white,rb(1.3,.95,.6,.03),X,Y+5.75,cz-1);put(O,M.dark,new T.CircleGeometry(.36,28),X-.2,Y+5.75,cz-.695);put(O,M.steel,new T.TorusGeometry(.36,.02,8,28),X-.2,Y+5.75,cz-.69);for(let k=0;k<4;k++)put(O,M.steel,bx(.72,.012,.012),X-.2,Y+5.75,cz-.688,0,0,k*Math.PI/4);put(O,M.dark,bx(1.4,.24,.7),X,Y+5.17,cz-1)}
  const atm=tex(400,820,(c,W,H)=>{c.fillStyle='#2b3034';c.fillRect(0,0,W,H);c.fillStyle='#0c8db4';c.fillRect(0,0,W,120);c.fillStyle='#fff';c.font='800 74px '+F;c.textAlign='center';c.fillText('BANCOMAT',W/2,86);const g=c.createLinearGradient(60,170,340,390);g.addColorStop(0,'#2bb7dd');g.addColorStop(1,'#0a4b74');c.fillStyle=g;c.fillRect(60,170,280,220);c.fillStyle='#fff';c.font='600 40px '+F;c.fillText('Inserire la carta',W/2,290);c.fillStyle='#11161a';c.fillRect(90,440,140,130);for(let i=0;i<12;i++){c.fillStyle='#c9d0d3';c.fillRect(100+i%3*42,450+Math.floor(i/3)*30,34,22)}c.fillStyle='#050607';c.fillRect(260,470,90,16);c.fillRect(70,620,260,30);c.fillStyle='#59e08a';c.fillRect(270,500,66,14)})
  put(O,M.steel,rb(1.25,2.3,.24,.04),31,Y+1.5,CAFE.z-.05);put(O,screen(atm,.35,.8),pl(1.02,2.08),31,Y+1.5,CAFE.z+.076);put(O,M.cyan,bx(1.25,.07,.28),31,Y+2.68,CAFE.z-.03)
  put(O,M.frame,rb(1.1,2.3,.08,.02),40,Y+1.16,CAFE.z+.12);put(O,M.steel,bx(.05,.3,.05),39.6,Y+1.15,CAFE.z+.18)
  for(const X of [28.6,12.2]){put(O,M.dark,rb(.46,.92,.46,.05),X,Y+.47,CAFE.z+1.05);put(O,M.steel,rb(.48,.07,.48,.02),X,Y+.95,CAFE.z+1.05)}
  for(let k=0;k<5;k++)put(D,M.lamp,bx(1.2,.03,.16),x0+3+k*6.2,Y+4.15,CAFE.z+.5)
 }

 // ---- colonnine elettriche ----
 {
  const ev=tex(384,1000,(c,W,H)=>{c.fillStyle='#eef2f1';c.fillRect(0,0,W,H);swoosh(c,W,H,.5,'#7bd04a','#11a06a');swoosh(c,W,H,.68,'#19bfe0','#0b7fa6');cane(c,92,60,2,CYD);c.fillStyle=CYD;c.font='800 58px '+ROUND;c.textAlign='center';c.fillText('plenitude',W/2,262,300);c.fillStyle='#10262e';c.fillRect(96,310,192,170);const g=c.createLinearGradient(96,310,288,480);g.addColorStop(0,'#2fe08a');g.addColorStop(1,'#0a6f6a');c.fillStyle=g;c.fillRect(104,318,176,154);c.fillStyle='#fff';c.font='700 74px '+F;c.fillText('150',W/2,400);c.font='600 36px '+F;c.fillText('kW',W/2,444)}),Me=screen(ev,.25,.6)
  for(const X of CHARGE){
   const z=CAFE.z+1.3;put(O,M.curb,rb(1.2,.14,.9,.03),X,Y+.05,z);put(O,M.white,rb(.86,2.1,.5,.05),X,Y+1.16,z);put(O,Me,pl(.8,2.02),X,Y+1.16,z+.254);put(O,M.cyan,rb(.88,.09,.52,.03),X,Y+2.23,z)
   for(const s of [-1,1]){put(O,M.black,rb(.09,.26,.12,.02),X+s*.46,Y+1.2,z+.08);put(O,M.rubber,curve([[s*.44,1.75,.05],[s*.62,1.5,.14],[s*.66,.7,.2],[s*.56,.3,.18],[s*.5,.6,.14],[s*.48,1.1,.1]],30,.02),X,Y,z)}
   for(const s of [-.8,.8])bollard(O,X+s,z+.8,.95)
  }
 }

 // ---- aria e acqua, cartelli, recinzione, guardrail ----
 {
  const P=(m,g,X,y,Z,...r)=>put(O,m,g,X,Y+y,Z,...r)
  for(const Z of [-24.4,-19.6])P(M.steel,bx(.1,2.5,.1),-38.6,1.25,Z);P(M.cyan,rb(1.9,.14,5.4,.04),-38,2.55,-22);P(M.white,rb(1.8,.1,5.3,.03),-38,2.66,-22)
  for(const [Z,t] of [[-23.4,'ARIA'],[-22,'ACQUA'],[-20.6,'ASPIRA']]){const m=tex(256,640,(q,W,H)=>{q.fillStyle='#e8ecec';q.fillRect(0,0,W,H);swoosh(q,W,H,.5,'#19bfe0','#0b7fa6');q.fillStyle=CYD;q.font='800 74px '+F;q.textAlign='center';q.fillText(t,W/2,120);q.fillStyle='#1c2226';q.beginPath();q.arc(W/2,230,66,0,7);q.fill();q.fillStyle='#dff';q.beginPath();q.arc(W/2,230,54,0,7);q.fill();q.strokeStyle='#c22';q.lineWidth=7;q.beginPath();q.moveTo(W/2,230);q.lineTo(W/2+34,196);q.stroke()});P(M.white,rb(.44,1.42,.62,.03),-38.3,.76,Z);P(std(0xffffff,.4,0,{map:m}),pl(.56,1.36),-38.07,.76,Z,Math.PI/2);P(M.rubber,new T.TorusGeometry(.2,.022,8,26),-38.05,.62,Z+.05,Math.PI/2)}
  const mesh=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),n=Math.round(l/2.5),ry=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++)P(M.ghost,bx(.07,1.7,.07),x0+(x1-x0)*i/n,.85,z0+(z1-z0)*i/n,ry);for(const y of [.12,.6,1.1,1.6])P(M.ghost,bx(l,.035,.03),(x0+x1)/2,y,(z0+z1)/2,ry);const m=Math.round(l/.16);for(let i=0;i<m;i++)P(M.ghost,bx(.014,1.6,.014),x0+(x1-x0)*(i+.5)/m,.85,z0+(z1-z0)*(i+.5)/m,ry)}
  mesh(-43.8,-43.6,43.8,-43.6);mesh(-43.8,17,-43.8,-43.6);mesh(43.8,31,43.8,-43.6)
  const rail=new T.Shape([[-.155,-.03],[-.1,.04],[-.04,.04],[0,-.03],[.04,.04],[.1,.04],[.155,-.03],[.155,-.045],[.1,.025],[.04,.025],[0,-.045],[-.04,.025],[-.1,.025],[-.155,-.045]].map(p=>new T.Vector2(...p))),g=new T.ExtrudeGeometry(rail,{depth:24,bevelEnabled:false});g.rotateZ(Math.PI/2);P(M.steel,g,-41.5,.62,18);for(let i=0;i<=8;i++)P(M.steel,bx(.09,.8,.12),-41.57,.38,18+i*3)
  const road=(X,Z,rows)=>{P(M.steel,cy(.045,.045,3.2,14),X,1.6,Z);rows.forEach(([t,a,c],i)=>{const m=tex(512,150,(q,W,H)=>{q.fillStyle=c;q.beginPath();q.roundRect(0,0,W,H,16);q.fill();q.strokeStyle='#fff';q.lineWidth=7;q.beginPath();q.roundRect(8,8,W-16,H-16,12);q.stroke();q.fillStyle='#fff';q.font='700 62px '+F;q.textBaseline='middle';q.fillText(a<0?'←':'→',a<0?26:W-84,H/2);q.textAlign='center';q.fillText(t,W/2+(a<0?26:-26),H/2+4,350)});P(M.dark,bx(1.5,.42,.03),X,2.95-i*.46,Z);P(std(0xffffff,.45,0,{map:m}),pl(1.48,.41),X,2.95-i*.46,Z+.02)})}
  road(-35.2,31,[['Carburanti',1,'#1f56a8'],['Autolavaggio',1,'#1f56a8'],['Bar · WC',1,'#6d3a24']])
  const park=tex(256,340,(q,W,H)=>{q.fillStyle='#1f6fae';q.fillRect(0,0,W,H);q.strokeStyle='#fff';q.lineWidth=8;q.strokeRect(8,8,W-16,H-16);q.fillStyle='#fff';q.textAlign='center';q.font='800 190px '+F;q.fillText('P',W/2,190);q.font='700 36px '+F;q.fillText('RICARICA EV',W/2,260);q.fillText('MAX 60 MIN',W/2,304)});P(M.steel,cy(.035,.035,2.6,12),35.5,1.3,CAFE.z+1.6);P(M.dark,bx(.62,.82,.03),35.5,2.4,CAFE.z+1.62);P(std(0xffffff,.45,0,{map:park}),pl(.6,.8),35.5,2.4,CAFE.z+1.64)
 }

 // ---- piazzale ----
 const ground=[]
 {
  const road=roadMaterial(),pos=[],uv=[],q=(x0,z0,y0,x1,z1,y1)=>{for(const [x,y,z] of [[x0,y0,z0],[x0,y1,z1],[x1,y1,z1],[x0,y0,z0],[x1,y1,z1],[x1,y0,z0]]){pos.push(x,y,z);uv.push(x/10,z/10)}}
  q(-HALFP,-HALFP,Y,HALFP,HALFP,Y);for(const [a,b] of GATES){q(a,HALFP,Y,b,49.72,Y);q(a,49.72,Y,b,50.32,.012)}
  road.color.setHex(0xb0aca8);const m=new T.Mesh(geo(pos,null,uv),road);m.receiveShadow=true;ground.push(['dry',m])
  // soletta di cemento sotto la pensilina: giunti, macchie d'olio, gomma
  const {x,z,w,d}=CANOPY,conc=tex(2048,1160,(c,W,H)=>{
   c.fillStyle='#a39f97';c.fillRect(0,0,W,H);grit(c,W,H,60000,.11,5);const r=dice(17)
   for(let i=0;i<60;i++){const X=r()*W,Yy=r()*H,R=50+r()*260,k=c.createRadialGradient(X,Yy,0,X,Yy,R);k.addColorStop(0,r()<.6?'rgba(40,36,32,.13)':'rgba(220,214,200,.12)');k.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=k;c.fillRect(0,0,W,H)}
   for(let i=0;i<46;i++){const X=r()*W,Yy=H*(.1+.2*Math.floor(r()*5)+r()*.1),R=6+r()*34,k=c.createRadialGradient(X,Yy,0,X,Yy,R);k.addColorStop(0,'rgba(14,12,12,.6)');k.addColorStop(.6,'rgba(20,18,16,.3)');k.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=k;c.beginPath();c.ellipse(X,Yy,R*1.4,R,0,0,7);c.fill()}
   c.lineCap='round';for(let i=0;i<26;i++){const Yy=H*r();c.strokeStyle='rgba(22,20,20,'+(.05+r()*.13)+')';c.lineWidth=11;c.beginPath();c.moveTo(r()*W*.3,Yy);c.bezierCurveTo(W*.3,Yy+r()*50-25,W*.6,Yy+r()*60-30,W*(.7+r()*.3),Yy+r()*120-60);c.stroke()}
   c.strokeStyle='#5e5b55';c.lineWidth=4;for(let i=0;i<=9;i++){c.beginPath();c.moveTo(i*W/9,0);c.lineTo(i*W/9,H);c.stroke()}for(let i=0;i<=5;i++){c.beginPath();c.moveTo(0,i*H/5);c.lineTo(W,i*H/5);c.stroke()}
  }),over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),o=new T.Mesh(pl(w+3,d+2.6).rotateX(-Math.PI/2),std(0xc2beb8,.78,0,{map:conc,...over(1)}));o.position.set(x,Y+.008,z);o.receiveShadow=true;ground.push(['dry',o])
  // canaletta di scolo tutto attorno
  const grate=tex(512,64,(c,W,H)=>{c.fillStyle='#4a4b4c';c.fillRect(0,0,W,H);c.fillStyle='#0b0b0c';for(let i=0;i<32;i++)c.fillRect(i*16+4,10,8,H-20);c.fillStyle='#7d7f80';c.fillRect(0,0,W,4);c.fillRect(0,H-4,W,4)},1),Mg=std(0xffffff,.5,.6,{map:grate,...over(2)}),drains=[],line=(X,Z,l,ry)=>drains.push(stretch(pl(l,.26),l/2,1).rotateX(-Math.PI/2).rotateY(ry).translate(X,Y+.012,Z))
  line(x,z+d/2+1.45,w+3.3,0);line(x,z-d/2-1.45,w+3.3,0);line(x-w/2-1.65,z,d+3,Math.PI/2);line(x+w/2+1.65,z,d+3,Math.PI/2)
  const hatch=tex(256,200,(c,W,H)=>{c.fillStyle='#3c3d3e';c.fillRect(0,0,W,H);c.fillStyle='#090909';for(let i=0;i<9;i++)for(let k=0;k<7;k++)c.fillRect(16+i*26,14+k*26,16,16);c.strokeStyle='#6d6f70';c.lineWidth=7;c.strokeRect(4,4,W-8,H-8)}),holes=[[-30,34],[12,31],[31,5],[-26,2],[8,-7],[38,24]].map(([X,Z],i)=>pl(1.5,1).rotateX(-Math.PI/2).rotateY(i*.7).translate(X,Y+.013,Z))
  for(const [l,m] of [[drains,Mg],[holes,std(0xffffff,.55,.5,{map:hatch,...over(2)})]]){const p=new T.Mesh(mergeGeometries(l),m);p.receiveShadow=true;ground.push(['dry',p])}
  // segni a terra: vernice consumata
  const paint=(w,h,f)=>std(0xffffff,.8,0,{map:tex(w,h,(c,W,H)=>{f(c,W,H);worn(c,W,H)}),transparent:true,depthWrite:false,...over(3)}),WH='#d9d7cf',YL='#e2a21c'
  const arrow=col=>paint(256,768,(c,W,H)=>{c.fillStyle=col;c.fillRect(W*.42,H*.36,W*.16,H*.62);c.beginPath();c.moveTo(W/2,8);c.lineTo(W*.92,H*.4);c.lineTo(W*.08,H*.4);c.fill()})
  const A={w:arrow(WH),y:arrow(YL),line:paint(64,1024,(c,W,H)=>{c.fillStyle=WH;c.fillRect(6,0,W-12,H)}),stop:paint(768,360,(c,W,H)=>{c.fillStyle=WH;c.font='800 330px '+F;c.textAlign='center';c.textBaseline='middle';c.fillText('STOP',W/2,H/2+16,W-40)}),
   zebra:paint(1024,512,(c,W,H)=>{c.fillStyle=c.strokeStyle=YL;c.lineWidth=20;c.strokeRect(12,12,W-24,H-24);for(let i=-3;i<9;i++){c.beginPath();c.moveTo(i*150,H);c.lineTo(i*150+70,H);c.lineTo(i*150+330,0);c.lineTo(i*150+260,0);c.fill()}}),
   ev:paint(512,1024,(c,W,H)=>{c.fillStyle='#178a55';c.fillRect(0,0,W,H);c.strokeStyle='#f0f3ee';c.lineWidth=16;c.strokeRect(8,8,W-16,H-16);c.lineWidth=20;c.beginPath();c.moveTo(150,640);c.lineTo(150,560);c.quadraticCurveTo(160,530,200,520);c.lineTo(230,450);c.lineTo(330,450);c.lineTo(370,520);c.quadraticCurveTo(400,530,400,560);c.lineTo(400,640);c.closePath();c.stroke();for(const x of [205,345]){c.beginPath();c.arc(x,640,34,0,7);c.fillStyle='#178a55';c.fill();c.stroke()}c.beginPath();c.moveTo(150,590);c.bezierCurveTo(60,590,90,420,150,400);c.stroke()}),
   giveway:paint(256,512,(c,W,H)=>{c.strokeStyle=YL;c.lineWidth=22;c.beginPath();c.moveTo(20,20);c.lineTo(W-20,20);c.lineTo(W/2,H-24);c.closePath();c.stroke();for(const y of [120,230]){c.beginPath();c.moveTo(80,y);c.lineTo(W/2,y+60);c.lineTo(W-80,y);c.stroke()}})}
  const by=new Map(),decal=(m,X,Z,w,h,ry=0)=>{const k=pl(w,h).rotateX(-Math.PI/2).rotateY(ry).translate(X,Y+.014,Z);if(!by.has(m))by.set(m,[]);by.get(m).push(k)},H=Math.PI/2
  for(const [m,X,Z,l,ry] of [[A.w,-24,40,4.4,0],[A.w,-24,31,4.4,0],[A.y,-31,25.5,4.6,-H],[A.y,24,30,4.6,2*H],[A.w,28.5,22,4.4,2*H],[A.w,-20,-6,4.4,0],[A.w,-6,-3.4,4.4,-H],[A.w,-6,27.6,4.4,-H],[A.w,31,8,4.4,2*H],[A.w,-20,-34,4.4,-H]])decal(m,X,Z,1.1,l,ry)
  decal(A.stop,24,39.2,6.2,2.8,Math.PI);decal(A.line,24,42.6,.5,16.4,H);decal(A.giveway,18.2,31,2.2,4.6,Math.PI);decal(A.zebra,20,-9.4,9,3.2)
  for(const X of CHARGE)decal(A.ev,X,-8.6,3.6,6.4);for(let i=0;i<7;i++)decal(A.line,40.8,1+i*3,.12,4.6,H);for(let i=0;i<6;i++)decal(A.line,-40.6,-16+i*3,.12,4.8,H)
  for(const [X,Z] of ISLANDS)for(const s of [-1,1])decal(A.line,X,Z+s*4.1,.1,7,H)
  for(const [m,l] of by){const p=new T.Mesh(mergeGeometries(l),m);p.receiveShadow=true;p.renderOrder=1;ground.push(['dry',p])}
  // aiuole con cordolo: davanti a sinistra, sul fondo e a destra
  const t=new T.TextureLoader().load(grassUrl);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const Me=std(0x8f9a74,.95,0,{map:t})
  for(const [X,Z,w,d,r] of [[-39.2,31,9.4,25.6,2.6],[0,-41.2,87,5.6,1.6],[42.2,34,3.6,18,1.4]]){const s=loop(w,d,r),h=new T.Path();outline(w-.4,d-.4,r-.2).reverse().forEach(([x,z],i)=>i?h.lineTo(x,z):h.moveTo(x,z));s.holes.push(h);const g=new T.ExtrudeGeometry(s,{depth:.17,bevelSize:.015,bevelThickness:.015,bevelSegments:1});g.rotateX(-Math.PI/2);put(O,M.curb,g,X,Y,Z);put(O,Me,slab(w-.38,d-.38,r-.2,1,2.2),X,Y+.13,Z)}
 }
 const parts=[];for(const zone of [D,O])for(const {m,g} of Object.values(L[zone])){const o=new T.Mesh(compatta(mergeGeometries(g)),m);o.castShadow=!m.transparent&&!lights.some(l=>l[0]===m);o.receiveShadow=true;parts.push([zone,o])}
 // spazzole dell'autolavaggio: rulli di setole
 const hair=tex(256,256,(c,W,H)=>{c.fillStyle='#1d58bd';c.fillRect(0,0,W,H);const r=dice(3);c.globalAlpha=.6;for(let i=0;i<2600;i++){c.strokeStyle=r()<.5?'#0d2f70':'#4f8fe6';c.beginPath();const x=r()*W,y=r()*H;c.moveTo(x,y);c.lineTo(x+r()*7-3,y+9);c.stroke()}},1);hair.repeat.set(4,4)
 const roll=new T.CylinderGeometry(.44,.44,2.7,40,24);{const p=roll.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.1*Math.sin(a*20+p.getY(i)*9)+.05*Math.sin(p.getY(i)*31);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}roll.computeVertexNormals()}
 return kit={parts,ground,lights,roll,hair:std(0xffffff,.95,0,{map:hair}),M}
}
/** alone di luce sul piazzale, di notte */
function pool(){
 const {w,d}=CANOPY,m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;void main(){vec2 q=abs(u);float a=smoothstep(1.,.42,q.x)*smoothstep(1.,.36,q.y);gl_FragColor=vec4(vec3(1.,.95,.86)*a*a*k,1.);}'})
 const o=new T.Mesh(new T.PlaneGeometry(w+14,d+15).rotateX(-Math.PI/2),m);o.position.set(CANOPY.x,Y+.03,CANOPY.z);o.renderOrder=3;o.onBeforeRender=()=>{m.uniforms.k.value=Math.max(0,cityGlow.value-.35)*.2};return o
}
/** mette le stazioni in città: open = gruppo del paesaggio (prende la neve), dry = gruppo al coperto. Restituisce tick(sim,tempo,dt) */
export function stationsIn(open,dry){
 const k=build(),all=[]
 for(const p of PLAZAS){
  const G={open:new T.Group(),dry:new T.Group()};for(const g of Object.values(G)){g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*Math.PI/2}open.add(G.open);dry.add(G.dry)
  for(const [z,o] of [...k.ground,...k.parts]){const q=new T.Mesh(o.geometry,o.material);q.position.copy(o.position);q.castShadow=o.castShadow;q.receiveShadow=o.receiveShadow;q.renderOrder=o.renderOrder;G[z].add(q)}
  G.dry.add(pool());const rolls=[],roll=()=>{const r=new T.Mesh(k.roll,k.hair);r.castShadow=true;G.dry.add(r);return r}
  for(const s of [-1,1]){const r=roll();r.position.set(WASH.x+s*1.75,Y+1.55,WASH.z-1);rolls.push([r,s])}{const r=roll();r.scale.set(.8,1.5,.8);r.rotation.z=Math.PI/2;r.position.set(WASH.x,Y+2.75,WASH.z-1);rolls.push([r,0])}
  const man=resident('male_adult_12');dry.add(man.root);all.push({p,G,rolls,man,mx:p.u-p.dir*(CANOPY.z-.4),mz:p.z+p.dir*(ISLANDS[1][0]+6),spin:0})
 }
 return (sim,time,dt=0)=>{
  const n=Math.min(1,Math.max(0,cityGlow.value/1.2));for(const [m,a,b] of k.lights)m.emissiveIntensity=a+(b-a)*n
  const wash=sim?inWash(sim.x,sim.z):-1
  all.forEach((s,i)=>{
   const d=sim?Math.hypot(s.p.u-sim.x,s.p.z-sim.z):1e3,see=d<420;s.G.dry.visible=s.G.open.visible=see;s.man.root.visible=d<130;if(!see)return
   const go=wash===i&&!sim.parked;s.spin+=((go?1:0)-s.spin)*Math.min(1,dt*2)
   for(const [r,e] of s.rolls)if(e){r.rotation.y+=dt*9*s.spin*e;r.position.x=WASH.x+e*(1.75-.42*s.spin)}else{r.rotation.x+=dt*9*s.spin;r.position.y=Y+2.75-.35*s.spin}
   if(d<90)s.man.pose(s.mx,s.mz,sim&&d<26?Math.atan2(sim.x-s.mx,s.mz-sim.z):time*.05,0,0,dt)
  })
 }
}
/** versione piccola per la campagna: una pensilina con un'isola e il totem, orientata come le altre */
export function wayside(open,dry,x,y,z,dir){
 const k=build(),g=new T.Group(),q=new T.Group();for(const a of [g,q]){a.position.set(x,y-Y,z);a.rotation.y=-dir*Math.PI/2}open.add(g);dry.add(q)
 const cut=(o,keep,dx,dz)=>{const s=o.geometry.attributes,P=[],N=[],U=[];for(let i=0;i<s.position.count;i+=3){let X=0,Z=0;for(let j=0;j<3;j++){X+=s.position.getX(i+j)/3;Z+=s.position.getZ(i+j)/3}if(!keep(X,Z))continue;for(let j=0;j<3;j++){P.push(s.position.getX(i+j)-dx,s.position.getY(i+j),s.position.getZ(i+j)-dz);N.push(s.normal.getX(i+j),s.normal.getY(i+j),s.normal.getZ(i+j));U.push(s.uv.getX(i+j),s.uv.getY(i+j))}}if(!P.length)return null;const m=new T.Mesh(geo(P,N,U),o.material);m.castShadow=o.castShadow;m.receiveShadow=true;return m}
 const [ix,iz]=ISLANDS[1]
 for(const [,o] of k.parts){const a=cut(o,(X,Z)=>Math.abs(X-ix)<4.3&&Math.abs(Z-iz)<1.1,ix,iz);if(a){a.position.z=-1.6;q.add(a)}const t=cut(o,(X,Z)=>Math.abs(X-TOTEM[0])<1.8&&Math.abs(Z-TOTEM[1])<.7,...TOTEM);if(t){t.position.set(8.6,0,-2);g.add(t)}}
 const {M}=k,h=CANOPY.y+Y,add=(m,geom,X,Yy,Z,to=g)=>{const o=new T.Mesh(geom,m);o.position.set(X,Yy,Z);o.castShadow=true;o.receiveShadow=true;to.add(o)}
 add(M.fascia,new RoundedBoxGeometry(13,1.1,7.4,3,.3),0,h+.45,0);add(M.cyan,new RoundedBoxGeometry(13.08,.2,7.48,3,.09),0,h+.5,0);add(M.amber,new T.BoxGeometry(12.6,.05,7.05),0,h-.08,0);add(M.soffit,new T.BoxGeometry(12.5,.03,6.95),0,h-.11,0,q);for(const X of [-4,0,4])add(M.lamp,new T.BoxGeometry(1.6,.03,.24),X,h-.135,0,q)
}
