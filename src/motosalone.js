// Riviera Moto: concessionaria di moto sul lungomare. Solo misure, moto esposte e ostacoli (la grafica sta in riviera.js).
// Coordinate locali come i distributori: X lungo la strada, Z verso la strada, origine al centro dell'isolato.
const D=124
/** sala: X ±24, Z da -18 a 12; porta scorrevole al centro del portale */
export const STANZA={face:50,depth:30,half:24},PORTA={x:-6,open:4},PEDANA=.16
/** moto esposte in sala: [modello, X, Z, giro in gradi]; la prima sta sulla giostra */
export const MOTO_ESPOSTE=[
 ['h2r',2.2,-3.6,200],
 ['africa',-16.2,8.3,218],['cb750',-11,8.3,218],['roadking',-11,3.2,218],['hdfxt',-11,-1.9,218],
 ['panigale',-.4,8.3,142],['xdiavel',4.6,8.3,142],['fatboy',9.6,8.3,142],['mt09',14.6,8.3,142],['r3',19.4,8.3,142],
 ['supersport',-.4,3.1,142],['m1000',4.9,3.1,142],['gsxr',9.6,3.1,142],['monster',14.6,3.1,142],['desmo',19.4,3.1,142]]
/** moto che si vedono soltanto: [modello, X, Z, quota, giro]; fuori = 1 */
export const MOTO_SCENA=[['panigale',5.6,23,0,200,1],['fatboy',9.2,23,0,200,1],['cb750',12.8,23,0,200,1],['africa',16.6,23,0,200,1],['xdiavel',-19,-11.2,4.42,230],['monster',-14.2,-11.2,4.42,230],['supersport',-9.4,-11.2,4.42,230],['r3',12.9,-12.6,.86,180],['gsxr',19.2,-12.6,.86,180]]
/** cilindrata e potenza vere */
export const SCHEDA={xdiavel:'1262 cm³ · 152 CV',roadking:'1584 cm³ · V2',hdfxt:'1202 cm³ · V2',fatboy:'1584 cm³ · V2',cb750:'736 cm³ · 67 CV',supersport:'937 cm³ · 110 CV',gsxr:'750 cm³ · 150 CV',panigale:'1103 cm³ · 214 CV',r3:'321 cm³ · 42 CV',desmo:'MotoGP · oltre 250 CV',monster:'1078 cm³ · 95 CV',africa:'998 cm³ · 95 CV',h2r:'998 cm³ · 310 CV',mt09:'847 cm³ · 115 CV',m1000:'999 cm³ · 212 CV'}
/** la moto che si sta guardando da vicino: idx in MOTO_ESPOSTE, motore acceso, colpo di gas (secondi), inquadratura */
export const mostra={idx:-1,on:false,gas:0,inq:0}
/** aiuole [X,Z,larghezza,profondità] */
export const AIUOLE=[[12,15.6,21,3.6],[-19.4,15.8,8.6,4],[-39,14,8,30],[39,12,8,34]]
export const RIVIERA={kind:'riviera',road:0,dir:-1,z:558,sx:0,u:-D/2,gates:[[-31,-19],[20,32]],lamps:[[-41,42.6],[-10,42.8],[10,42.8],[41,42.4]],
 palms:[[-39.6,24,.95],[-38,8,.82],[-40.4,16,.7],[39.6,24,.9],[38.2,6,.98],[40.4,15,.74],[18.4,15.4,.6],[20.8,16.2,.82],[-21.6,16,.36],[-17,15.4,.26],[3.4,16,.25],[7.6,15,.2]].map(([x,z,s])=>s<.4?[x,z,s,1-11*s+.2]:[x,z,s]),
 plants:[...[[-41.6,1],[-36.6,4],[-41.4,11],[-36.4,20],[-41.8,26],[41.6,-2],[36.6,1],[41.4,10],[36.4,19],[41.6,27]].map(([x,z],i)=>[x,z,4,.3+i%4*.06,1]),
  ...[[-22.6,14.6],[-19.6,16.8],[-15.8,16.6],[2.4,14.8],[5.4,16.6],[10.2,14.6],[14.8,16.4],[17,14.7],[21.8,14.8]].map(([x,z],i)=>[x,z,4,.2+i%3*.05,.4])]}
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function rivieraSolids(add){
 const a=PORTA.x-PORTA.open/2,b=PORTA.x+PORTA.open/2
 add((-24+a)/2,12,(a+24)/2,.2);add((24+b)/2,12,(24-b)/2,.2);add(0,-18.1,24,.3);for(const s of [-1,1]){add(s*24.2,-3,.3,15.2);add(s*26.6,-4,2.6,12.2);add(PORTA.x+s*6.2,15,.42,.42)}
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2)
 add(0,-34,35,11)
 const moto=(x,z,g)=>{const a=g*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));for(const k of [-.85,0,.85])add(x+Math.sin(a)*k,z+Math.cos(a)*k,.6*c+.42*s,.6*s+.42*c)}
 MOTO_ESPOSTE.forEach(([,x,z,g],i)=>i?moto(x,z,g):[[1.66,.66],[1.24,1.24],[.66,1.66]].forEach(([p,q])=>add(x,z,p,q)))
 for(const [,x,z,y,g,out] of MOTO_SCENA)if(out)moto(x,z,g)
 // banco, pannello, officina a vetri, scala, colonne del soppalco, salotto, colonnina, stender
 add(3.5,-12.4,3.5,.5);add(3.5,-17.4,4.3,.3);add(16.4,-8.4,7.5,.14);add(9,-13,.14,4.7);add(-4.5,-12,.75,4.2)
 for(const [x,z] of [[-23,-9],[-14.5,-9],[-5.7,-9]])add(x,z,.2,.2);add(-20.6,.2,.62,1.35);add(-17.6,-3.4,1.35,.62);add(-17.8,.2,.75,.5);add(-14.9,-8,.45,.35)
 add(-23.4,1.4,.42,5.8);for(const x of [-20.4,-16.4,-12.4])add(x,-13.6,1.35,.4)
 for(const [x,z] of RIVIERA.lamps)add(x,z,.14,.14);for(const x of [4.6,9.6,14.6])add(x,16.6,.12,.12)
}
