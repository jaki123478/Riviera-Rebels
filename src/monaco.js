// Monaco Prestige Motors: salone in travertino e vetro curvo, giostre, soppalco, banco, configuratore, piazzale d'ardesia e palazzo coi balconi.
// Le misure e gli ostacoli stanno in concessionario.js. Rifatto dalle foto in production/officina/foto_concessionario.
import * as T from 'three'
import {cityGlow} from './light.js'
import {shopCar} from './shopcar.js'
import {palms} from './palms.js'
import {place} from './distributori.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import viewA from './assets/hf/tramonto.jpg'
import viewB from './assets/hf/lungomare_notte.jpg'
import {MONACO,SALONE,PORTALE,ESPOSTE,GIOSTRA,PILASTRI,AIUOLE,VASI,contorno} from './concessionario.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {yard,std,tex,rb,bx,cy,pl,stretch,tiled,flip,ring,along,fence,smoothLine,pane,polished,specchio,lettering,ribbon,slab,loop,curve,dice,grit,travertine,marble,slate,pavers,walnut,brushed} from './cantiere.js'
/** palme in vaso dentro il salone */
const TERRAZZA=[[-20.6,7.6],[-15.2,9.6],[-6.4,9.9],[-4.6,8.8],[4.4,9.9],[17.6,8.2],[19.4,4.6]]
const PIANTE=[[-6.4,9.6],[20.5,2.2],[-23.6,1.6],[4.6,-15.6],[-12.6,-13.4]]
const Y=.28,SANS='Montserrat,"Century Gothic","Segoe UI",Arial',H=Math.PI/2,D2='esterno',IN='interno',GR='terra'
/** ala stilizzata del marchio, 3 x 1 */
function wings(){const s=new T.Shape();for(const [i,[x,y]] of [[0,.08],[-1.5,.62],[-1.12,.3],[-.78,.27],[-.98,.16],[-.56,.09],[-.62,0],[0,-.3],[.62,0],[.56,.09],[.98,.16],[.78,.27],[1.12,.3],[1.5,.62]].entries())i?s.lineTo(x,y):s.moveTo(x,y);return new T.ExtrudeGeometry(s,{depth:.05,bevelSize:.012,bevelThickness:.012,bevelSegments:1})}
/** poltrona di pelle: seduta, schienale avvolgente e base girevole; guarda verso +Z quando a=0 */
function sofa(f,I,x,y,z,a){
 const s=Math.sin(a),c=Math.cos(a),P=(m,g,u,v,w,rx=0,t=0)=>f(m,g,x+u*c+w*s,y+v,z-u*s+w*c,a+t,rx)
 P(I.leather,rb(.72,.17,.68,.07),0,.38,.03);P(I.leather,rb(.76,.52,.15,.07),0,.66,-.33,-.16);for(const e of [-1,1]){P(I.leather,rb(.13,.34,.7,.06),e*.41,.47,.01);P(I.leather,rb(.2,.44,.14,.06),e*.34,.6,-.27,-.12,e*.5)}
 P(I.leather,rb(.6,.09,.56,.04),0,.49,.05);P(I.steel,cy(.035,.035,.26,12),0,.17,0);P(I.steel,cy(.3,.32,.025,28),0,.0125,0)
}
/** una carrozzeria ferma: tutti i pezzi con lo stesso materiale diventano una mesh sola */
function still(car,shade){
 const root=car.root;root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),by=new Map()
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.visible)return;const g=new T.BufferGeometry(),a=o.geometry.attributes,n=a.position.count;for(const k of ['position','normal','uv','color']){const s=a[k];if(!s||k==='color'&&!o.material.vertexColors)continue;const z=s.itemSize,F=new Float32Array(n*z);for(let i=0;i<n;i++)for(let j=0;j<z;j++)F[i*z+j]=s.getComponent(i,j);g.setAttribute(k,new T.BufferAttribute(F,z))}
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setIndex(o.geometry.index?[...o.geometry.index.array]:[...Array(n).keys()]);g.applyMatrix4(inv.clone().multiply(o.matrixWorld));(by.get(o.material)||by.set(o.material,[]).get(o.material)).push(g)})
 root.clear();for(const [m,l] of by){const g=mergeGeometries(l);if(!g)continue;const o=new T.Mesh(g,m);o.castShadow=shade&&!m.transparent;o.receiveShadow=true;if(m.transparent)o.userData.noAO=true;root.add(o)}
}
function build(){
 const B=yard(),{put,lit}=B,sheet=brushed(),stoneT=travertine()
 const M={
  stone:std(0xe3dccf,.72,0,{map:stoneT}),dark:std(0x231f1b,.42,.6),bronze:std(0x5b4a3a,.36,.75,{map:sheet}),steel:std(0xb9b7b2,.34,.8,{map:sheet,side:T.DoubleSide}),glass:pane(0xb9c9cc,.13),rail:pane(0xcfe0e2,.12),cap:std(0xd6cdbd,.7),
  led:lit(std(0xffe2b4,.4,0,{emissive:0xffc67a}),1.1,3.2),letter:lit(std(0xfff1da,.4,0,{emissive:0xffe2b0,side:T.DoubleSide}),.6,1.55),terrace:std(0xb3a893,.9),soffit:std(0xcfc3ae,.7),spot:lit(std(0xffffff,.4,0,{emissive:0xffe6bd}),.5,2.4),pot:std(0x2d2824,.5,.35),soil:std(0x3b2c20,1)}
 const quadro=src=>{const t=new T.TextureLoader().load(src);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.repeat.set(1,.87);t.offset.y=.06;return std(0xffffff,.5,0,{map:t})}
 Object.assign(M,{tenda:std(0xe5dcc8,.95,0,{side:T.DoubleSide}),tenda2:std(0xb9a68a,.95,0,{side:T.DoubleSide}),leaf:std(0x33502a,.9),leaf2:std(0x54713a,.9),fior:std(0xc42a5c,.8),fior2:std(0xf0ebe2,.8),q0:quadro(viewA),q1:quadro(viewB)})
 const {x:cx,z:cz,w,d,r,h1,h2,top}=SALONE,at=(m,g,x,y,z,...q)=>put(D2,m,g,cx+x,Y+y,cz+z,...q),zf=d/2,px=PORTALE.x-cx,door=(x,z)=>z>zf-.6&&Math.abs(x-px)<PORTALE.w/2,open=(x,z)=>z>-1.2
 const wall=(W,Dp,R,y0,y1,out,skip)=>stretch(ribbon(W,Dp,R,y0,y1,out,6,skip),1,(y1-y0)/3)
 // ---- involucro: zoccolo, vetrate curve, fasce, cornice, parapetto ----
 at(M.stone,wall(w,d,r,-.06,.34,.16,(x,z)=>z>zf-.6&&Math.abs(x-px)<PORTALE.open/2),0,0,0);at(M.cap,ring(w,d,r,-.1,.16,1,1,door),0,.34,0)
 at(M.stone,wall(w,d,r,.3,h2+.1,0,(x,z)=>open(x,z)),0,0,0)
 for(const [a,b] of [[.34,h1],[h1+.6,h2]])at(M.glass,ribbon(w,d,r,a,b,-.06,3,(x,z)=>!open(x,z)||door(x,z)),0,0,0)
 for(const p of along(w,d,r,2.96,1.2)){if(!open(p.x,p.z)||door(p.x,p.z))continue;for(const [a,b] of [[.34,h1],[h1+.6,h2]])at(M.dark,bx(.085,b-a,.19),p.x-p.nx*.05,(a+b)/2,p.z-p.nz*.05,p.a)}
 at(M.dark,ribbon(w,d,r,.34,.44,.03,1,(x,z)=>!open(x,z)||door(x,z)),0,0,0)
 const vetro=(x,z)=>!open(x,z)||door(x,z);at(M.steel,stretch(ribbon(w,d,r,h1,h1+.6,.16,2.4,vetro),1,.5),0,0,0);for(const [y,u] of [[h1,0],[h1+.6,1]])at(M.steel,ring(w,d,r,-.24,.16,u,2.4,vetro),0,y,0);at(M.steel,flip(ribbon(w,d,r,h1,h1+.6,-.24,2.4,vetro)),0,0,0)
 at(M.steel,stretch(ribbon(w,d,r,h2,h2+.95,.3,2.4,door),1,.8),0,0,0);at(M.steel,ring(w,d,r,-.3,.3,0,2.4,door),0,h2,0);at(M.led,ribbon(w,d,r,h2+.95,h2+1.06,.36,1,door),0,0,0);at(M.dark,ring(w,d,r,.2,.36,1,1,door),0,h2+.95,0)
 at(M.stone,wall(w,d,r,h2+1.05,top,.42),0,0,0);at(M.cap,ring(w,d,r,-.35,.46,1),0,top,0);at(M.stone,flip(wall(w,d,r,top-.6,top,-.35)),0,0,0);at(M.terrace,slab(w-.6,d-.6,r-.3,1,2),0,top-.45,0)
 at(M.rail,ribbon(w,d,r,top,top+1.05,.1,2),0,0,0);at(M.steel,ribbon(w,d,r,top+1.03,top+1.09,.13,2),0,0,0);at(M.steel,flip(ribbon(w,d,r,top+1.03,top+1.09,.07,2)),0,0,0);at(M.steel,ring(w,d,r,.07,.13,1,2),0,top+1.09,0);for(const p of along(w,d,r,1.85))at(M.steel,bx(.045,1.05,.05),p.x+p.nx*.1,top+.52,p.z+p.nz*.1,p.a)
 // ---- portale in pietra con le lettere accese ----
 {
  const X=PORTALE.x,o=PORTALE.open/2,P=(m,g,x,y,z,...q)=>put(D2,m,g,X+x,Y+y,z,...q),yt=h2+2.75
  for(const s of [-1,1]){P(M.stone,tiled(1.8,yt,1.9,[6,3]),s*(o+.9),yt/2,12.45);P(M.bronze,rb(.16,.62,.2,.02),s*(o+.9),3.15,13.5);for(const e of [-1,1])P(M.spot,cy(.055,.055,.02,14),s*(o+.9),3.15+e*.32,13.5);P(M.dark,bx(.05,.3,.12),s*(o+.9),3.15,13.42)}
  P(M.stone,tiled(o*2,yt-9.5,1.9,[6,3]),0,(yt+9.5)/2,12.45);P(M.cap,bx(o*2+3.7,.12,2),0,yt+.05,12.45)
  const let1=lettering(['MONACO PRESTIGE'],2048,256,'700 196px '+SANS,6),let2=lettering(['MOTORS'],1024,256,'700 196px '+SANS,6),Ma=map=>[lit(std(0x4a3826,.35,.55,{map,alphaTest:.5,emissive:0xffdfa8,emissiveMap:map}),.03,1.7),std(0x3a2c1f,.35,.6,{map,alphaTest:.5})]
  for(const [m,wd,y] of [[Ma(let1),8.5,11.55],[Ma(let2),4.25,10.45]])B.relief(D2,...m,wd,1.0625,X,Y+y,13.44,0,.16,9)
  // vetrata sopra la pensilina, traverso, porta scorrevole
  P(M.glass,pl(o*2,h2-5.6),0,(h2+5.2)/2,12.05);for(const x of [-3,-1.5,1.5,3])P(M.dark,bx(.09,h2-.4,.18),x*.985,h2/2+.1,12.05);for(const y of [3.16,h1,h1+.62,h2-.3])P(M.dark,bx(o*2,.1,.18),0,y,12.05);P(M.steel,bx(o*2,.55,.3),0,h1+.32,12)
  for(const s of [-1,1])P(M.glass,pl(1.4,3.1),s*2.25,1.58,12.05);P(M.glass,pl(o*2,1.45),0,3.92,12.05)
  P(M.steel,bx(8.6,.3,3),0,5.15,14.3);P(M.dark,bx(8.5,.03,2.9),0,4.985,14.3);for(const x of [-2.4,-.8,.8,2.4])P(M.spot,cy(.09,.09,.02,18),x,4.96,14.4)
  P(M.dark,bx(PORTALE.open,.02,2.4),0,.012,13)
 }
 // ---- finestre del palazzo e dell'attico: vetro scorrevole, tende, luce accesa in alcune ----
 const flat=(seed,big)=>{const draw=night=>tex(1024,big?512:640,(c,W,Hh)=>{
  const r=dice(seed),n=big?2:4;for(let i=0;i<n;i++){const x=i*W/n,q=W/n,on=r()<(big?.9:.42),warm='rgb('+(236+r()*19|0)+','+(178+r()*36|0)+','+(104+r()*50|0)+')'
   c.save();c.beginPath();c.rect(x,0,q,Hh);c.clip()
   if(night){c.fillStyle='#000';c.fillRect(x,0,q,Hh);if(on){const g=c.createLinearGradient(0,0,0,Hh);g.addColorStop(0,warm);g.addColorStop(1,'#5a3a1c');c.fillStyle=g;c.fillRect(x+q*.08,Hh*.06,q*.84,Hh*.9)}}
   else{c.fillStyle='#cfc2ab';c.fillRect(x,0,q,Hh);const g=c.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#5f6d74');g.addColorStop(.5,'#37424a');g.addColorStop(1,'#262c30');c.fillStyle=g;c.fillRect(x+q*.08,Hh*.06,q*.84,Hh*.94)}
   // tende, mobili, montanti
   const k=.1+r()*.2;c.fillStyle=night?(on?'rgba(255,232,190,.55)':'#000'):'rgba(214,206,190,.72)';for(const [a,b] of [[.08,k],[.92-k,k]]){c.fillRect(x+q*a,Hh*.06,q*b,Hh*.9);c.fillStyle=night?'rgba(70,40,10,.28)':'rgba(90,82,70,.35)';for(let v=0;v<b*50;v++)c.fillRect(x+q*a+v*q*.02,Hh*.06,q*.008,Hh*.9);c.fillStyle=night?(on?'rgba(255,232,190,.55)':'#000'):'rgba(214,206,190,.72)'}
   if(on||!night){c.fillStyle=night?'rgba(40,20,8,.6)':'rgba(20,22,24,.55)';c.fillRect(x+q*(.34+r()*.1),Hh*.68,q*.26,Hh*.28);c.beginPath();c.arc(x+q*(.4+r()*.2),Hh*.2,q*.03,0,7);c.fillStyle=night?'#fff3d6':'#8d8f90';c.fill()}
   c.fillStyle=night?'#000':'#6d675d';for(const e of [.075,.28,.5,.72,.905])c.fillRect(x+q*e,Hh*.05,q*.02,Hh*.95);c.fillRect(x+q*.075,Hh*.045,q*.85,Hh*.02);c.restore()
  }
 },1);const day=draw(0),lampM=draw(1);return lit(std(0xffffff,.28,.05,{map:day,emissive:0xffffff,emissiveMap:lampM}),.04,.95)}
 M.living=flat(5,1);const W1=flat(17),W2=flat(43),W3=flat(91),Wa=[W1,W2,W3]
 // ---- terrazza: attico vetrato e pensilina ovale in acciaio ----
 {
  const a=[36,17,7.5,-5,-10.5],b=[45,25,12,-4.6,-7.4],P=(q,m,g,y=0)=>put(D2,m,g,q[3],Y+y,q[4])
  P(a,M.stone,wall(a[0],a[1],a[2],top-.5,top+4,0,(x,z)=>z>-2));P(a,M.living,ribbon(a[0],a[1],a[2],top-.1,top+3.5,0,10.4,(x,z)=>z<=-2));P(a,M.stone,wall(a[0],a[1],a[2],top+3.5,top+4,.05))
  for(const p of along(a[0],a[1],a[2],5.2,2.6))put(D2,M.stone,tiled(.62,4,.5,[6,3]),a[3]+p.x,Y+top+1.6,a[4]+p.z,p.a)
  P(b,M.steel,stretch(ribbon(b[0],b[1],b[2],top+3.75,top+4.95,0,2.4),1,1));P(b,M.soffit,slab(b[0],b[1],b[2],0,3),top+3.75);P(b,M.terrace,slab(b[0]-.4,b[1]-.4,b[2]-.2,1,3),top+4.8);P(b,M.steel,ring(b[0],b[1],b[2],-.5,0,1),top+4.95)
  for(const p of along(b[0]-3.2,b[1]-3.2,b[2]-1.6,3.1))put(D2,M.spot,cy(.1,.1,.03,18),b[3]+p.x,Y+top+3.74,b[4]+p.z)
 }
 // ---- palazzo: fasce curve, terrazzi con vetro, setti, tende da sole ----
 {
  const q=[62,28,13,2,-29],P=(m,g,y=0)=>put(D2,m,g,q[3],Y+y,q[4]),F=3.3,y0=18.2,N=9,back=(x,z)=>z>5,far=(x,z)=>z<=5
  for(let i=0;i<5;i++){const y=.4+i*3.55;P(M.stone,wall(q[0],q[1],q[2],y-.5,y+.7,0,back));P(Wa[i%3],ribbon(q[0],q[1],q[2],y+.7,y+3.05,-.12,20.8,back));for(const p of along(q[0],q[1],q[2],5.2))if(p.z<=5.2)put(D2,M.stone,tiled(1.7,2.4,.34,[6,3]),q[3]+p.x-p.nx*.02,Y+y+1.88,q[4]+p.z-p.nz*.02,p.a)}
  P(M.stone,wall(q[0],q[1],q[2],0,y0+.1,-.3,far))
  for(let i=0;i<N;i++){
   const y=y0+i*F,g=[q[0]-3.8,q[1]-3.8,q[2]-1.9]
   P(Wa[(i*2+1)%3],stretch(ribbon(...g,y+.02,y+F-.3,0,20.8),1,1));P(M.stone,stretch(ribbon(q[0],q[1],q[2],y-.32,y+.02,0,6),1,.12));P(M.soffit,ring(q[0],q[1],q[2],-1.95,0,0,3),y-.32);P(M.terrace,ring(q[0],q[1],q[2],-1.95,0,1,3),y+.02)
   P(M.rail,ribbon(q[0],q[1],q[2],y+.08,y+1.08,-.09,2));P(M.steel,ribbon(q[0],q[1],q[2],y+1.06,y+1.13,-.05,2));P(M.steel,ring(q[0],q[1],q[2],-.12,-.05,1,2),y+1.13)
   along(q[0],q[1],q[2],5.2,2.6).forEach((p,k)=>{
    put(D2,M.stone,tiled(.3,F-.3,1.75,[6,3]),q[3]+p.x-p.nx*1.02,Y+y+F/2-.14,q[4]+p.z-p.nz*1.02,p.a)
    if((k*7+i*5)%9<3){const m=(k+i)%4?M.tenda:M.tenda2,t=[p.nz,-p.nx],x=q[3]+p.x-p.nx*.95+t[0]*2.6,z=q[4]+p.z-p.nz*.95+t[1]*2.6;put(D2,m,bx(4.7,.03,1.65),x,Y+y+F-.72,z,p.a,.42);put(D2,m,bx(4.7,.2,.03),x+p.nx*.75,Y+y+F-1.13,z+p.nz*.75,p.a)}
   })
  }
  const y=y0+N*F;P(M.stone,wall(q[0],q[1],q[2],y-.32,y+1.1,0));P(M.terrace,slab(q[0]-.2,q[1]-.2,q[2]-.1,1,3),y+.6);P(M.cap,ring(q[0],q[1],q[2],-.3,.12,1),y+1.1)
  const t=[38,15,6.5];put(D2,Wa[0],ribbon(...t,y+.7,y+3.7,0,20.8),q[3],Y,q[4]);put(D2,M.steel,ribbon(41,18,8,y+3.7,y+4.3,0,2.4),q[3],Y,q[4]);put(D2,M.soffit,slab(41,18,8,0,3),q[3],Y+y+3.7,q[4]);put(D2,M.terrace,slab(40.8,17.8,7.9,1,3),q[3],Y+y+4.2,q[4])
 }
 // ---- interni: guscio, soffitto a gola luminosa, colonne ----
 const I={
  wall:std(0xe6dfd3,.62,0,{map:marble('crema','#ddd3c2','rgba(150,128,100,',4,36,'rgba(120,104,84,.35)')}),white:std(0xeceae5,.85),steel:std(0xc9c8c5,.3,.86,{map:sheet,side:T.DoubleSide}),bronze:std(0x7a6048,.34,.72,{map:sheet}),walnut:std(0xffffff,.44,0,{map:walnut(1)}),brown:std(0xffffff,.16,0,{map:marble('bruno','#3d2a22','rgba(214,178,146,',6,80,'')}),
  marbleW:std(0xffffff,.14,0,{map:marble('bianco','#e9e7e3','rgba(118,116,118,',6,54)}),lit:lit(std(0xf3eadb,.3,0,{map:marble('onice','#efe4d0','rgba(170,132,90,',8,60),emissive:0xffe0b0,emissiveMap:marble('onice','#efe4d0','rgba(170,132,90,',8,60)}),.35,.5),
  led:lit(std(0xffffff,.4,0,{emissive:0xffefd6}),1.15,1.5),cove:lit(std(0xffffff,.5,0,{emissive:0xffd9a2}),.9,1.2),spot:lit(std(0xffffff,.4,0,{emissive:0xfff2dc}),1.6,2.4),dark:std(0x17171a,.4,.5),glass:pane(0xd6e6e8,.1),leather:std(0x7a4526,.5),pot:std(0xe8e6e1,.32),soil:std(0x3b2c20,1),gold:std(0xd9a53a,.2,1),screenB:std(0x08080a,.2,.3),rope:std(0x6d1420,.8),carpet:std(0x4a4540,.95)
 }
 const i_=(m,g,x,y,z,...q)=>put(IN,m,g,x,Y+y,z,...q),c_=(m,g,x,y,z,...q)=>put(IN,m,g,cx+x,Y+y,cz+z,...q),HT=10.05
 {
  const w1=w-.5,d1=d-.5,r1=r-.25
  c_(I.wall,flip(stretch(ribbon(w1,d1,r1,0,HT,0,4.8,(x,z)=>open(x,z)),1,HT/4.8)),0,0,0)
  c_(I.white,slab(w1,d1,r1,0,3),0,HT,0);c_(I.white,ring(w1,d1,r1,-4.4,0,0,3),0,HT-.62,0);c_(I.white,flip(ribbon(w1,d1,r1,HT-.62,HT-.4,-4.4)),0,0,0);c_(I.cove,flip(ribbon(w1,d1,r1,HT-.38,HT-.26,-4.55)),0,0,0)
  for(const p of along(w1,d1,r1,2.96,1.2))if(p.z>-1&&p.x>-99)c_(I.spot,cy(.075,.075,.02,14),p.x-p.nx*1.5,HT-.63,p.z-p.nz*1.5)
  for(const p of along(w1-6,d1-6,r1-3,3.4))c_(I.spot,cy(.075,.075,.02,14),p.x,HT-.63,p.z);for(const x of [-9,0,9])for(const z of [-3,3])c_(I.spot,cy(.075,.075,.02,14),x,HT-.01,z)
  // anelli luminosi sospesi
  const hoop=(x,z,R,y,wires=1)=>{i_(I.steel,ribbon(2*R,2*R,R,-.09,.09,.0,2),x,y,z);i_(I.steel,flip(ribbon(2*R,2*R,R,-.09,.09,-.26,2)),x,y,z);i_(I.led,ring(2*R,2*R,R,-.24,-.02,0),x,y-.09,z);i_(I.steel,ring(2*R,2*R,R,-.26,0,1),x,y+.09,z);if(wires)for(let k=0;k<3;k++){const a=k*2.094+.4;i_(I.dark,cy(.008,.008,HT-y,6),x+Math.cos(a)*(R-.13),(HT+y)/2,z+Math.sin(a)*(R-.13))}}
  hoop(-11,2.4,5,8.55);hoop(9.6,2.6,3.4,8.3);hoop(13.6,-11.6,2.3,4.4,0)
  for(const [x,z] of PILASTRI){const h=z<-5&&x<13?HT:HT;i_(I.steel,stretch(cy(.4,.4,h,36),1,4),x,h/2,z);for(const y of [.06,h-.06])i_(I.dark,cy(.44,.44,.1,36),x,y,z)}
  // striscia calda alla base delle pareti
  c_(I.cove,flip(ribbon(w1,d1,r1,.02,.05,-.03,2,(x,z)=>open(x,z))),0,0,0)
 }
 // ---- soppalco curvo, balaustra in vetro, salotto e ufficio ----
 const EDGE=smoothLine([[-13.9,-17.6],[-13.9,-14],[-13.7,-11.2],[-12.2,-10],[-8,-9.75],[-2,-9.7],[3,-9.2],[7,-7.2],[11,-5.2],[16,-4.5],[21.6,-4.4]],64)
 {
  const s=new T.Shape();EDGE.forEach(([x,z],k)=>k?s.lineTo(x,-z):s.moveTo(x,-z));s.lineTo(21.7,10);s.absarc(14,10,7.7,0,Math.PI/2);s.closePath()
  const up=new T.ShapeGeometry(s);up.rotateX(-H);i_(I.carpet,up,0,5.22,0);const dn=flip(up);i_(I.white,dn,0,h1,0)
  const k=.12,out=EDGE.map(([x,z],n)=>{const a=EDGE[Math.max(0,n-1)],b=EDGE[Math.min(EDGE.length-1,n+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [x-dz/l*-k,z+dx/l*k]})
  i_(I.steel,stretch(fence(out,h1-.04,5.3,2.4),1,.5),0,0,0);i_(I.cove,fence(EDGE.map(([x,z])=>[x,z-.02]),h1-.09,h1-.04),0,0,0);i_(I.glass,fence(out,5.3,6.3,2),0,0,0)
  i_(I.steel,new T.TubeGeometry(new T.CatmullRomCurve3(out.map(([x,z])=>new T.Vector3(x,0,z))),90,.032,8),0,6.33,0);for(let n=0;n<out.length;n+=3)i_(I.steel,bx(.05,1.05,.05),out[n][0],5.8,out[n][1])
  // pareti del piano di sopra: noce, luce radente, quadri
  i_(I.walnut,stretch(bx(19,4.1,.12),8,1.8),2.6,7.3,-17.5);i_(I.cove,bx(19,.05,.08),2.6,9.3,-17.36);i_(I.cove,bx(19,.04,.08),2.6,5.3,-17.36)
  for(const [x,n] of [[-9,0],[-1.6,1]]){i_(I.dark,bx(4.3,2.2,.08),x,7.4,-17.38);i_([M.q0,M.q1][n]||I.dark,pl(4.1,2),x,7.4,-17.33)}
  for(const [x,z] of [[-10.4,-13.4],[-7.6,-13.4],[-10.4,-15.6],[-7.6,-15.6],[-1.6,-13.2],[1.4,-13.2]])sofa(i_,I,x,5.22,z,x<-9||x===-1.6?H:-H)
  for(const [x,z] of [[-9,-14.5],[-.1,-13.2]]){i_(I.dark,cy(.5,.5,.03,28),x,5.62,z);i_(I.steel,cy(.03,.03,.4,10),x,5.42,z);i_(I.steel,cy(.26,.28,.02,24),x,5.24,z)}
  // ufficio in vetro
  for(const [x0,z0,x1,z1] of [[8,-15.8,8,-9],[8,-9,20.6,-9]]){const l=Math.hypot(x1-x0,z1-z0),ry=x0===x1?H:0;i_(I.glass,pl(l,3.6),(x0+x1)/2,7.05,(z0+z1)/2,ry);for(let n=0;n<=4;n++)i_(I.dark,bx(.06,3.6,.06),x0+(x1-x0)*n/4,7.05,z0+(z1-z0)*n/4);for(const y of [5.27,8.85])i_(I.dark,x0===x1?bx(.07,.07,l):bx(l,.07,.07),(x0+x1)/2,y,(z0+z1)/2)}
  i_(I.dark,rb(3,.06,1.2,.02),14.6,6,-13.4);for(const s of [-1,1])i_(I.steel,bx(.06,.74,1),14.6+s*1.35,5.6,-13.4);i_(I.screenB,rb(.9,.52,.04,.01),14.6,6.4,-13.2);i_(I.steel,cy(.1,.12,.16,16),14.6,6.1,-13.2);for(const x of [13.6,15.6])sofa(i_,I,x,5.22,-11.4,Math.PI);sofa(i_,I,14.6,5.22,-15.2,0)
  i_(I.walnut,stretch(bx(3.4,3.4,.4),1.4,1.4),18.6,6.95,-15.6);for(let n=0;n<4;n++)i_(I.cove,bx(3.1,.03,.03),18.6,5.7+n*.75,-15.38)
 }
 // ---- scala in acciaio con ringhiera di vetro ----
 {
  const N=24,x0=-22.7,x1=-14,z=-12.1,run=(x1-x0)/N,rise=5.22/N;for(let k=0;k<N;k++){i_(I.steel,rb(run+.05,.05,1.75,.012),x0+run*(k+.5),rise*(k+1)-.025,z);i_(I.cove,bx(.02,.012,1.6),x0+run*k+.04,rise*(k+1)-.056,z)}
  const L=Math.hypot(x1-x0,5.22),a=Math.atan2(5.22,x1-x0);for(const s of [-1,1]){i_(I.dark,bx(L+.2,.34,.06),(x0+x1)/2,2.5,z+s*.9,0,0,a);const f=t=>.12+t*5.22,l=[[x0,z+s*.94],[x1,z+s*.94]];i_(I.glass,fence(l,f,t=>f(t)+.98,2),0,0,0);i_(I.steel,cy(.028,.028,L,10),(x0+x1)/2,3.74,z+s*.94,0,0,a-H);for(let k=0;k<=6;k++)i_(I.steel,bx(.045,1.02,.045),x0+(x1-x0)*k/6,.62+5.22*k/6,z+s*.94)}
  for(const s of [-1,1]){i_(I.steel,cy(.03,.03,.95,12),x0-.5,.48,z+s*.8);i_(I.steel,cy(.16,.18,.03,20),x0-.5,.015,z+s*.8);i_(I.steel,new T.SphereGeometry(.05,12,8),x0-.5,.97,z+s*.8)}i_(I.rope,curve([[0,.86,-.78],[0,.62,0],[0,.86,.78]],16,.022,8),x0-.5,0,z)
 }
 // ---- parete col marchio e banco ----
 {
  const z=-14.7,F=(m,wd,h,x,y,t=.3)=>i_(m,stretch(bx(wd,h,t),wd/2.4,h/2.4),x,y,z);F(I.brown,4.1,h1,-9,h1/2);F(I.brown,4.1,h1,2.4,h1/2);F(I.bronze,7.3,h1,-3.3,h1/2,.36)
  for(let k=0;k<=4;k++)i_(I.dark,bx(.014,h1,.38),-6.95+k*1.825,h1/2,z);for(const y of [1.55,3.1])i_(I.dark,bx(7.3,.014,.38),-3.3,y,z)
  const l1=lettering(['MONACO PRESTIGE'],2048,256,'700 196px '+SANS,6),l2=lettering(['MOTORS'],1024,256,'700 196px '+SANS,6),Mm=t=>[std(0xf3e6cf,.25,.55,{map:t,alphaTest:.5,emissive:0xffdca8,emissiveIntensity:.35,emissiveMap:t}),std(0x9d8660,.3,.8,{map:t,alphaTest:.5})]
  B.relief(IN,...Mm(l1),4.9,.6125,-3.3,Y+2.62,z+.19,0,.06,5);B.relief(IN,...Mm(l2),2.45,.6125,-3.3,Y+2.02,z+.19,0,.06,5);const W=wings();W.scale(.78,.78,1);i_(std(0xf0e2c8,.22,.9),W,-3.3,3.55,z+.2)
  i_(I.dark,bx(8,.05,.05),-3.3,h1-.2,z+2.6);for(let k=0;k<6;k++){const x=-6.6+k*1.32;i_(I.dark,cy(.05,.06,.2,14),x,h1-.36,z+2.55,0,-.5);i_(I.spot,cy(.045,.045,.01,14),x,h1-.455,z+2.5,0,-.5)}
  // banco: bronzo a riquadri, blocco in marmo più alto, lama di luce a terra
  i_(I.bronze,rb(5.6,1,.9,.03),-2.9,.56,-10.9);for(let k=0;k<5;k++)i_(I.dark,bx(.014,.94,.93),-5+k*1.05,.56,-10.9);i_(I.cove,bx(5.5,.03,.86),-2.9,.045,-10.9);i_(I.dark,rb(5.7,.05,1,.015),-2.9,1.08,-10.9);i_(I.marbleW,stretch(rb(3.7,.52,.36,.02),1.4,.3),-3.75,1.08,-10.52);i_(I.marbleW,rb(3.8,.05,.42,.012),-3.75,1.36,-10.52)
  for(const x of [-3.9,-1.6]){i_(I.steel,rb(.62,.4,.022,.01),x,1.46,-11,0,.08);i_(I.screenB,bx(.58,.34,.006),x,1.47,-11.016,0,.08);i_(I.steel,bx(.16,.24,.02),x,1.21,-10.96);i_(I.steel,rb(.24,.012,.18,.005),x,1.112,-11)}
  i_(I.glass,cy(.075,.06,.28,18),-5.2,1.5,-10.52);const rr=dice(8),fl=[std(0xf2ece4,.7),std(0xe9b9b4,.7),std(0x4f6f3a,.8)];for(let k=0;k<34;k++){const a=rr()*6.28,e=rr(),R=.05+e*.17;i_(fl[k%5===4?2:k%3?0:1],new T.IcosahedronGeometry(.028+rr()*.024,1),-5.2+Math.cos(a)*R,1.74+(1-e)*.17+rr()*.05,-10.52+Math.sin(a)*R)}
 }
 // ---- teche con le coppe, configuratore, giostre, piante, quadri ----
 {
  const cup=new T.LatheGeometry([[0,0],[.1,0],[.1,.03],[.035,.06],[.025,.16],[.05,.2],[.1,.27],[.125,.4],[.13,.46],[.118,.46],[.09,.28],[0,.22]].map(p=>new T.Vector2(...p)),28)
  for(const [n,x] of [6.3,8].entries()){i_(I.dark,rb(.72,1,.72,.02),x,.5,-13.2);i_(I.glass,bx(.66,.85,.66),x,1.44,-13.2);i_(I.dark,bx(.7,.03,.7),x,1.88,-13.2);i_(I.spot,cy(.05,.05,.01,12),x,1.86,-13.2);i_(I.gold,cup,x,1.03,-13.2,n);for(const s of [-1,1])i_(I.gold,new T.TorusGeometry(.07,.012,8,20,4.2),x+s*.14,1.37,-13.2,0,0,s>0?-2.1:1.05)}
  const z=-16.5;i_(I.walnut,stretch(bx(3,h1,.3),1.3,1.9),9,h1/2,z);i_(I.walnut,stretch(bx(3,h1,.3),1.3,1.9),18.3,h1/2,z);i_(I.lit,stretch(bx(6.3,3.9,.12),1.3,.8),13.65,2.15,z+.12);i_(I.white,bx(6.6,.5,.3),13.65,h1-.25,z);for(const s of [-1,1])i_(I.cove,bx(.06,3.9,.1),13.65+s*3.2,2.15,z+.1);i_(I.cove,bx(6.3,.05,.1),13.65,4.15,z+.12)
  const conf=tex(1280,720,(c,W,Hh)=>{const g=c.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#1b1e24');g.addColorStop(1,'#0b0c0f');c.fillStyle=g;c.fillRect(0,0,W,Hh);c.fillStyle='#e9e4da';c.font='600 40px '+SANS;c.fillText('CONFIGURA LA TUA AUTO',56,92);c.font='400 22px '+SANS;c.fillStyle='#9aa0aa';['Vernice','Cerchi','Interni','Pinze freno','Scarico'].forEach((t,i)=>c.fillText(t,56,180+i*42));c.textAlign='right';c.fillStyle='#e9e4da';c.font='600 26px '+SANS;c.fillText('MONACO PRESTIGE',W-56,86);c.fillStyle='#9aa0aa';c.font='400 20px '+SANS;c.fillText('8 modelli in pronta consegna',W-56,118)
   // profilo di una supercar
   c.save();c.translate(400,300);const p=new Path2D('M10 150 C20 118 70 104 140 92 C210 60 270 34 350 32 C430 32 480 56 530 84 C590 88 640 96 662 118 C668 140 664 156 652 162 L580 164 A46 46 0 0 0 488 164 L206 166 A46 46 0 0 0 114 166 L30 166 C16 162 8 158 10 150 Z');const s=c.createLinearGradient(0,30,0,170);s.addColorStop(0,'#e6e9ee');s.addColorStop(.5,'#8d949f');s.addColorStop(1,'#33373e');c.fillStyle=s;c.fill(p);c.fillStyle='#12151a';c.beginPath();c.moveTo(214,88);c.quadraticCurveTo(280,44,350,42);c.quadraticCurveTo(420,42,470,82);c.closePath();c.fill();for(const x of [160,534]){c.beginPath();c.arc(x,164,40,0,7);c.fillStyle='#0c0d10';c.fill();c.lineWidth=5;c.strokeStyle='#aeb4bd';c.beginPath();c.arc(x,164,29,0,7);c.stroke();for(let k=0;k<10;k++){c.lineWidth=3;c.beginPath();c.moveTo(x,164);c.lineTo(x+Math.cos(k*.628)*28,164+Math.sin(k*.628)*28);c.stroke()}}c.restore()
   ;['#a50d12','#16307c','#f2b705','#b4b9be','#0b5a37','#0b0c0e','#e2560f','#f2f1ee'].forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.roundRect(300+i*88,590,70,52,8);c.fill();c.strokeStyle=i?'#ffffff30':'#fff';c.lineWidth=i?2:4;c.stroke()})})
  i_(I.screenB,rb(3.9,2.24,.09,.02),13.65,2.2,z+.24);i_(lit(std(0x111111,.25,0,{map:conf,emissive:0xffffff,emissiveMap:conf}),.95,1.05),pl(3.8,2.14),13.65,2.2,z+.29)
  for(const x of [10.6,16.4])sofa(i_,I,x,0,-12.6,x<13?2.5:-2.5);i_(I.dark,cy(.55,.55,.04,30),13.5,.42,-12.4);i_(I.steel,cy(.035,.035,.4,12),13.5,.21,-12.4);i_(I.steel,cy(.3,.32,.02,26),13.5,.01,-12.4)
  for(const [,,x,zz,,k] of ESPOSTE)if(k==='giostra'){i_(I.dark,cy(GIOSTRA,GIOSTRA,.12,72),x,.06,zz);i_(I.led,ribbon(2*GIOSTRA,2*GIOSTRA,GIOSTRA,.015,.055,.045),x,0,zz);i_(I.steel,ring(2*GIOSTRA,2*GIOSTRA,GIOSTRA,-.55,0,1,2.4),x,.125,zz);i_(I.dark,ring(2*GIOSTRA,2*GIOSTRA,GIOSTRA,-.6,-.55,1),x,.124,zz)}
  for(const [x,zz] of VASI){const g=new T.CylinderGeometry(.56,.4,.98,4,1);g.rotateY(Math.PI/4);put(D2,M.pot,g.toNonIndexed(),x,Y+.49,zz);g.deleteAttribute('normal');put(D2,M.soil,bx(.66,.03,.66),x,Y+.96,zz)}
  for(const [x,zz] of PIANTE){i_(I.pot,new T.LatheGeometry([[0,0],[.3,0],[.4,.12],[.44,.42],[.38,.66],[.35,.66],[.34,.58],[0,.58]].map(p=>new T.Vector2(...p)),32),x,0,zz);i_(I.soil,cy(.34,.34,.02,24),x,.58,zz)}
  // boiserie in noce con foto incorniciate e luce radente sulle pareti laterali
  for(const [X,s] of [[-25.72,1],[21.72,-1]])for(const [n,zz] of [-9.2,-5].entries()){i_(I.walnut,stretch(bx(.08,3.6,3.7),1.5,1.5),X+s*.02,2.3,zz);i_(I.cove,bx(.06,.05,3.7),X+s*.05,4.16,zz);i_(I.dark,bx(.06,1.72,3.02),X+s*.09,2.35,zz);i_(n?M.q1:M.q0,pl(2.9,1.6),X+s*.125,2.35,zz,s*H)}
 }
 // ---- piazzale: ardesia lucida, posti auto, caditoia, faretti, aiuole, cordolo bianco e rosso ----
 {
  const G=(m,g,x,y,z,...q)=>put(GR,m,g,x,y,z,...q),over=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n}),S={slate:std(0xffffff,.3,.05,{map:slate(),envMapIntensity:1.2,...over(1)}),line:std(0xd9d6cc,.7,0,over(3)),edge:std(0xa39c90,.75,0,over(2)),brick:std(0xffffff,.88,0,{map:pavers(),...over(2)}),red:std(0xa3181a,.6,0,over(4)),wht:std(0xd6d2c8,.6,0,over(4)),grate:std(0x2a2b2c,.5,.6,over(3)),gap:std(0x0a0a0b,.9,0,over(4)),stone:M.stone,soil:std(0x4a3a2a,1),lamp:M.spot}
  const q=(m,x0,x1,z0,z1,y,per=1)=>{const g=pl(x1-x0,z1-z0).rotateX(-H);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/per,(p.getZ(i)+(z0+z1)/2)/per);G(m,g,(x0+x1)/2,y,(z0+z1)/2)}
  // ardesia ovunque tranne sotto il salone
  {const s=new T.Shape([[-44.4,-44.4],[44.4,-44.4],[44.4,44.4],[-44.4,44.4]].map(p=>new T.Vector2(...p))),o=new T.Path();contorno({...SALONE,w:w-.3,d:d-.3},10).forEach(([x,z],n)=>n?o.lineTo(x,-z):o.moveTo(x,-z));s.holes.push(o);const g=new T.ShapeGeometry(s);g.attributes.uv.array.forEach((n,i,a)=>a[i]=n/4.8);G(S.slate,g.rotateX(-H),0,.272,0)}
  // marciapiede di mattoni e cordolo a strisce, interrotti ai passi
  let x=-44.4;for(const [a,b] of [...MONACO.gates,[44.4,44.4]]){if(a>x){q(S.brick,x,a,44.4,50.02,.279,2);for(let k=x,n=0;k<a-.01;k+=1.5,n++){const e=Math.min(a,k+1.5);q(n%2?S.red:S.wht,k,e,50.02,50.36,.283);G(n%2?S.red:S.wht,pl(e-k,.27),(k+e)/2,.14,50.365)}}x=b}
  {const asf=std(0xffffff,.88,0,{map:tex(512,512,(c,W,Hh)=>{c.fillStyle='#323335';c.fillRect(0,0,W,Hh);grit(c,W,Hh,42000,.22,3)},1),...over(2)});for(const [a,b] of MONACO.gates)q(asf,a,b,44.2,49.98,.235,3)}
  q(S.grate,-44.2,44.2,43.86,44.2,.281);for(let k=0;k<220;k++)q(S.gap,-44+k*.4,-43.8+k*.4,43.92,44.14,.283)
  // posti auto: bordo in pietra e strisce inclinate
  q(S.edge,-15.5,-15.2,24.4,36.8,.279);q(S.edge,-15.5,17,36.8,37.1,.279)
  for(const X of [-13.2,-4,5.2,14.4]){const g=bx(.14,.004,9.4);G(S.line,g,X,.281,30.8,.62)}
  for(const [X,Z] of [[-30,17],[-24,17.5],[-18,16.6],[-10,15.6],[-1,15.4],[19,15.8],[-31,24],[-31,31],[-31,38],[-17.6,23],[-17.6,30],[-17.6,37],[20,24],[24,31]]){G(S.lamp,cy(.11,.11,.012,18),X,.284,Z);G(M.steel,cy(.16,.16,.008,18),X,.281,Z)}
  for(const [X,Z,W,Dp,h] of AIUOLE){const g=(a,b,c,d)=>put(D2,M.stone,tiled(a,h,b,[6,3]),X+c,.27+h/2,Z+d);for(const s of [-1,1]){g(W,.34,0,s*(Dp/2-.17));g(.34,Dp,s*(W/2-.17),0);put(D2,M.cap,bx(W+.08,.07,.42),X,.27+h+.03,Z+s*(Dp/2-.17));put(D2,M.cap,bx(.42,.07,Dp+.08),X+s*(W/2-.17),.27+h+.03,Z);for(let k=0;k<Math.max(2,Dp/5);k++)put(D2,M.led,bx(.03,.09,.34),X+s*(W/2+.01),.6,Z-Dp/2+1.5+k*5);for(let k=0;k<Math.max(1,W/6);k++)put(D2,M.led,bx(.34,.09,.03),X-W/2+2+k*6,.6,Z+s*(Dp/2+.01))}
   put(D2,S.soil,bx(W-.6,.05,Dp-.6),X,.27+h-.14,Z);const rr=dice(Math.round(X*7)&255||9),n=W*Dp*1.7|0;for(let k=0;k<n;k++){const e=rr(),m=e<.42?M.leaf:e<.7?M.leaf2:e<.86?M.fior:M.fior2,s=.05+rr()*.09;put(D2,m,new T.IcosahedronGeometry(m===M.fior||m===M.fior2?s*.55:s*1.5,0),X+(rr()-.5)*(W-1),.27+h-.08+rr()*.14,Z+(rr()-.5)*(Dp-1),rr()*6)}}
 }
 const floor=slab(w-.45,d-.45,r-.22,1,4.8);floor.translate(cx,Y+.004,cz)
 return {parts:B.close(),B,I,M,floor}
}
/** Mette in scena il concessionario: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function monacoIn(open,dry,renderer){
 const p=MONACO,k=build(),Z={},add=(n,to)=>{const g=Z[n]=new T.Group();g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
 add(D2,open);add(IN,dry);add(GR,dry);add('auto',dry);add('porte',dry)
 for(const [z,o] of k.parts){if(o.material.transparent)o.userData.noAO=true;if(z===GR)o.castShadow=false;Z[z].add(o)}
 // pavimento di marmo a specchio
 const marmo=polished(std(0xa8a6a3,.12,0,{map:marble('salone','#e4e1dc','rgba(92,90,96,',9,110)}),.8),floor=new T.Mesh(k.floor,marmo);floor.receiveShadow=true;Z[IN].add(floor);specchio.floors.push(floor)
 indoorAll(Z[IN],indoorEnv(renderer),.9,.3)
 // porte scorrevoli
 const leaves=[-1,1].map(s=>{const g=new T.Group(),v=new T.Mesh(pl(1.48,3.02),k.M.glass);v.userData.noAO=true;g.add(v);for(const x of [-.72,.72]){const o=new T.Mesh(bx(.07,3.06,.07),k.M.dark);o.position.x=x;g.add(o)}for(const y of [-1.5,1.5]){const o=new T.Mesh(bx(1.5,.08,.07),k.M.dark);o.position.y=y;g.add(o)}for(const z of [-.09,.09]){const o=new T.Mesh(rb(.05,1.1,.05,.02),k.M.bronze);o.position.set(-s*.55,-.1,z);g.add(o)}g.position.set(PORTALE.x+s*.75,Y+1.56,11.9);Z.porte.add(g);return [g,s]})
 // palme nei vasi: d'ingresso e del salone
 const pots=[...VASI.map(([x,z])=>[x,z,.36,2.75]),...PIANTE.map(([x,z],i)=>[x,z,.27,1.75+i%3*.2]),...TERRAZZA.map(([x,z],i)=>[x,z,.3+i%3*.06,SALONE.top+1.2+i%3*.35])].map(([X,z,s,h],i)=>{const [x,c]=place(p,X,z);return [x,Y+h-11*s,c,s,i*2.4]}),green=new T.Group();dry.add(green);const leafs=palms(green,pots)
 // auto vere, ferme: carrozzeria, interni e ruote del modello che si può comprare
 const cars=ESPOSTE.map(([kind,color,x,z,g,where])=>{const c=shopCar(kind,color);c.root.position.set(x,where==='giostra'?Y+.12:where==='dentro'?Y:.275,z);c.root.rotation.y=g*Math.PI/180;Z.auto.add(c.root);c.ready.then(()=>{const r=c.root.rotation.y,q=c.root.position.clone(),par=c.root.parent;par.remove(c.root);c.root.position.set(0,0,0);c.root.rotation.y=0;still(c,where==='fuori');c.root.position.copy(q);c.root.rotation.y=r;par.add(c.root)});return {o:c.root,where}})
 const [dx,dz]=place(p,PORTALE.x,12);let gap=0,was=-1
 return (sim,time,dt=0,eye)=>{
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z),inside=x>p.u-18&&x<p.u+12&&Math.abs(z-p.z-2)<24
  if(Math.abs(n-was)>.004){was=n;k.B.glow(n)}
  Z[D2].visible=d<1100;const near=d<230;for(const g of [Z[IN],Z[GR],Z.porte,green])g.visible=near;Z.auto.visible=d<170;if(!near)return
  if(eye)leafs(eye,true)
  for(const c of cars){c.o.visible=c.where==='fuori'?!inside||d<60:d<95;if(c.where==='giostra')c.o.rotation.y+=dt*.09}
  const w=sim&&sim.parked&&Math.hypot(sim.x-dx,sim.z-dz)<4.6?1:0;gap+=(w-gap)*Math.min(1,dt*4.5);for(const [g,s] of leaves)g.position.x=PORTALE.x+s*(.75+1.42*gap)
 }
}
