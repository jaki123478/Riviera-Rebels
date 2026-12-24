// Monaco Prestige Motors: un isolato intero sul lungomare con salone a due piani, piazzale e palazzo. Solo misure e ostacoli (la grafica sta in monaco.js).
// Coordinate locali come i distributori: X lungo la strada, Z verso la strada, origine al centro dell'isolato.
const D=124
/** salone: rettangolo arrotondato (centro, lati, raggio), piani in metri; stanza = davanti, profondità, mezza larghezza */
export const SALONE={x:-2,z:-3,w:48,d:30,r:8,h1:4.65,h2:9.9,top:13},STANZA={face:50,depth:30,half:24}
export const PORTALE={x:9,w:9.6,open:6,door:3.4}
/** auto esposte: [modello, colore, X, Z, giro in gradi, dove: 'giostra' | 'dentro' | 'fuori'] */
export const ESPOSTE=[
 ['laferrari',0xa50d12,-14.5,2.6,-112,'giostra'],['huayra',0x16307c,-1.8,3.4,-104,'giostra'],
 ['jesko',0xf2b705,14.5,-1.2,-60,'dentro'],['p1',0xe2560f,16.4,5.6,-68,'dentro'],['chiron',0x1b4fd0,-20.3,-6.2,-142,'dentro'],
 ['jesko',0xb4b9be,-8.6,30.6,-142,'fuori'],['f812',0x0b5a37,.6,30.6,-142,'fuori'],['pista',0x0b0c0e,9.8,30.6,-142,'fuori'],['laferrari',0xb9bdc2,29.6,23.6,-128,'fuori'],['f812',0xa3121a,32.4,17.4,-128,'fuori']]
export const GIOSTRA=3.45,PILASTRI=[[-20.5,5.6],[-8.2,8.6],[3.4,8.6],[16,8.8],[-9.4,-8],[4.6,-8],[13,-6.6]]
/** aiuole in pietra [X,Z,larghezza,profondità,altezza] e palme in vaso all'ingresso */
export const AIUOLE=[[-38.4,31,9,23,.95],[33,37.4,19,6,.72],[39.6,10,6.4,34,.72]],VASI=[[3.6,14.6],[14.4,14.6]]
export const MONACO={kind:'monaco',road:0,dir:-1,z:310,sx:0,u:-D/2,gates:[[-31,-19],[13.5,22.5]],lamps:[[-41,42.6],[-14.6,42.8],[5,42.8],[24.6,42.4]],
 palms:[[-40.4,24,.98],[-36.2,33,.86],[-39.6,38.6,.72],[39.6,-2,.92],[40.2,12,.8],[38.6,24,.98],[27,37.4,.66],
  // cicas: palme piccole interrate, si vede solo il ciuffo
  ...[[-35.4,22.4,.3],[-41,29.4,.34],[-35.6,28.6,.26],[-37.8,41,.3],[25.4,38.6,.2],[30.8,36.4,.26],[34.6,38.4,.24],[38.6,36.6,.28],[37.8,4,.3],[41.2,6.8,.26],[38.2,17.4,.3],[41,20,.24]].map(([x,z,s])=>[x,z,s,1-11*s+.2])],
 plants:[...[[-42,21.4],[-34.8,25.2],[-42,34],[-34.8,37.4],[-42,41],[24.4,35.6],[28.6,39.4],[36.4,35.4],[41.6,39.2],[37.4,-5],[42,1],[37.2,9],[42,15],[37.4,21],[42,25.6]].map(([x,z],i)=>[x,z,4,.34+i%4*.06,x<0?1.1:.9]),
  ...[-40,-33,-26,-19,-12,-5,2,9,16,23,30,37].map((x,i)=>[x,-43.7,4,.6+i%3*.1])]}
/** contorno arrotondato a passi corti [x,z,nx,nz] in coordinate dell'isolato */
export function contorno({x,z,w,d,r},n=7){const P=[],C=[[w/2-r,d/2-r,0],[-w/2+r,d/2-r,1],[-w/2+r,-d/2+r,2],[w/2-r,-d/2+r,3]];for(const [a,b,q] of C)for(let i=0;i<=n;i++){const t=(q+i/n)*Math.PI/2;P.push([x+a+Math.cos(t)*r,z+b+Math.sin(t)*r])}P.push(P[0]);return P}
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function monacoSolids(add){
 const P=contorno(SALONE),a0=PORTALE.x-PORTALE.door/2,a1=PORTALE.x+PORTALE.door/2
 for(let i=1;i<P.length;i++){
  const [a,b]=P[i-1],[c,d]=P[i],x0=Math.min(a,c),x1=Math.max(a,c),z0=Math.min(b,d),z1=Math.max(b,d)
  if(z0>11.9){add((x0+a0)/2,12,(a0-x0)/2,.2);add((x1+a1)/2,12,(x1-a1)/2,.2)}else add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2+.12,(z1-z0)/2+.12)
 }
 // spalle del portale, vasi, aiuole, palazzo dietro
 for(const s of [-1,1])add(PORTALE.x+s*3.9,12.5,.9,.95);for(const [x,z] of VASI)add(x,z,.55,.55);for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2)
 add(2,-31,31,12.6)
 for(const [x,z] of PILASTRI)add(x,z,.42,.42)
 for(const [,,x,z,g,w] of ESPOSTE){
  if(w==='giostra'){for(const [a,b] of [[.94,.36],[.72,.7],[.36,.94]])add(x,z,GIOSTRA*a,GIOSTRA*b);continue}
  const a=g*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));for(const k of [-1.35,0,1.35])add(x+Math.sin(a)*k,z+Math.cos(a)*k,.95*c+.5*s,.95*s+.5*c)
 }
 // banco, parete col logo, teche, salottino del configuratore, scala
 add(-2.9,-10.9,2.8,.5);add(-3.3,-14.7,7.8,.25);for(const x of [6.3,8])add(x,-13.2,.4,.4);add(.5,-16.1,21.5,.75);add(24.6,-17.1,2.8,1.1);add(-18.4,-12.1,4.4,1)
 for(const [x,z] of [[10.6,-12.6],[16.4,-12.6]])add(x,z,.45,.45)
 for(const [x,z] of MONACO.lamps)add(x,z,.14,.14)
}
