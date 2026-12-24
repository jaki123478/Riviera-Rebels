// Casinò Sanremo: palazzo belle époque sulla terrazza, scalone, giardino e viale. Solo misure, quote e ostacoli (la grafica sta in sanremo.js).
// Coordinate locali come i distributori: X lungo la strada, Z verso la strada, origine al centro dell'isolato.
import {quotaChiesa} from './chiesa.js'
import {gradinata} from './livelli.js'
const D=124
/** altezza della terrazza sul viale; scalone esterno e scala interna [Z in basso, Z in alto, mezza larghezza] */
export const TERRA=2.4,FUORI=[26.8,20.4,7],DENTRO=[2,8,4]
/** sala: X ±24, Z da -20 a 8; davanti c'è il vestibolo (X ±7, fino a 12) alla quota della terrazza */
export const SALA={hw:24,z0:-20,z1:8,h:9},ATRIO={hw:7,z:12}
export const COLONNE=[[-17.5,-1],[-17.5,-11],[-6.5,-1],[-6.5,-11],[6.5,-1],[6.5,-11],[17.5,-1]]
/** isole di slot [X, Z, verso: 0 due facce, 1 solo verso +X] da cinque macchine per lato */
export const ISOLE=[[-12,2.2,0],[-12,-5.2,0],[-12,-12.6,0],[-23.2,-1.2,1],[-23.2,-11.6,1]],PASSO=.94
export const ROULETTE=[[11.6,-5],[19.4,-5]],CARTE=[[10.4,3.4],[15.4,3.4],[20.4,3.4]],BAR={x:15,z:-13,r:3.5}
/** giro in corso al tavolo del giocatore (lo scrive main.js, lo mostra sala.js): slot {idx,x,z,t}, roul {n,x,z,t} */
export const giocata={slot:null,roul:null}
/** sgabelli liberi: roulette, blackjack e bar */
export const SGABELLI=[...ROULETTE.flatMap(([x,z])=>[-.4,.55,1.5].map(u=>[x+u,z+1.3])),...CARTE.flatMap(([x,z])=>[-1.5,-.5,.5,1.5].map(k=>[x+Math.sin(k*.5)*1.6,z+.4-Math.cos(k*.5)*1.75])),...[...Array(10)].map((_,k)=>{const a=(k+.5)*Math.PI/5;return [BAR.x+Math.sin(a)*4.15,BAR.z+Math.cos(a)*4.15]})]
const L=(X,Z)=>({d:ATRIO.z-Z,w:-X})
/** la sala come stanza del gioco: porta al centro della facciata, d = metri dalla porta, w = -X */
export const STANZA={face:50,depth:32,half:24,counter:[29.6,0,6],
 people:[[18.2,-11.9,'P','business_male_02',0],[18.2,-19.7,'P','business_female_02',0],[7.4,-10.4,'F','business_male_04',0],[7.4,-15.4,'F','business_female_03',0],[7.4,-20.4,'F','business_male_06',0],[22.9,-15,'P','business_male_03',0],
  [8.86,10.38,'+','female_adult_14',.62],[10.74,13.62,'-','male_adult_10',.62],[17.2,10.38,'+','male_adult_18',.62],[24.6,13.62,'-','female_adult_09',.62],[15.6,-9.7,'F','female_party_01',0],[23.4,3.4,'-','male_adult_14',0],[23.4,2.1,'+','female_party_02',0],[20.4,-7.6,'+','female_adult_05',0]],
 spots:[...ISOLE.flatMap(([x,z,one])=>[-2,-1,0,1,2].flatMap(i=>(one?[1]:[-1,1]).map(s=>({...L(x+s*(one?1.42:1.62),z+i*PASSO),act:'slot',label:'Slot machine'})))),
  ...ROULETTE.flatMap(([x,z])=>[.1,1.1].map(u=>({...L(x+u,z+1.7),act:'roulette',label:'Roulette'}))),...CARTE.map(([x,z])=>({...L(x,z-1.9),act:'blackjack',label:'Blackjack'})),
  ...[0,1.26,-1.26].map(a=>({...L(BAR.x+Math.sin(a)*4.6,BAR.z+Math.cos(a)*4.6),act:'bar',label:'Bar'})),{...L(0,-16.3),act:'cage',label:'Cassa'}]}
export const VETTURE=[['f812',0x4b4e53,-19,23.6,90],['sc300',0xb7bcc1,19.4,23.6,90],['miata',0x0d0e10,27.4,28.4,62],['p930',0xe9e6dd,33.4,23.6,90]]
/** aiuole ovali del giardino [X,Z,mezza larghezza,mezza profondità] */
export const GIARDINI=[[-35,33.4,7.6,8.4],[35.4,35,7,7],[0,38.2,8,3.6]]
export const FIORIERE=[[-7.35,27.9],[7.35,27.9],[-9.6,29.6],[9.6,29.6]]
export const LAMPIONI=[[-10.4,26.4],[10.4,26.4],[-26,22.6],[26.2,22.4],[-24.6,41.6],[24.8,41.6],[-5.6,42.4],[5.6,42.4]]
const cica=(l,s0=.26)=>l.map(([x,z],i)=>{const s=s0+i%4*.035;return [x,z,s,1-11*s+.35]})
export const CASINO={kind:'casino',road:0,dir:-1,z:434,sx:0,u:-D/2,gates:[[-26,-10],[10,26]],lamps:[],
 palms:[[-38,36.4,1.12],[-31.4,29.4,.86],[-41.6,28.4,.94],[37.6,37.6,1.08],[32.4,32,.8],[41,29,.92],[-42.6,-30,.9],[-30,-33,1],[-14,-32,.9],[6,-34,1],[22,-32,.92],[38,-34,1],
  ...cica([[-33.6,35.6],[-37.6,30.4],[-31.6,38.4],[-40.4,34.4],[-34.6,26.6],[33.6,38.2],[38.4,33.6],[35.2,30.2],[40.2,35.6],[-2.6,38.4],[3,38]]),
  // sulla terrazza, davanti alle finestre
  ...[[-12,17,.42],[-18.6,17.6,.36],[-27,16.6,.34],[-37,17,.38],[12.4,17,.42],[18,17.6,.36],[28,16.8,.34],[37.4,17,.38]].map(([x,z,s])=>[x,z,s,3-11*s+1.5])],
 plants:[-40,-33,-26,-19,-12,-5,2,9,16,23,30,37].map((x,i)=>[x,-43.7,4,.6+i%3*.1])}
/** quota del suolo dentro l'isolato (scalone, terrazza, scala interna), o null dove il terreno è quello normale */
export function rialzo(x,z){
 const c=quotaChiesa(x,z);if(c!=null)return c
 const X=CASINO.z-z,Z=x-CASINO.u;if(X<-7.2||X>7.2||Z>FUORI[0]||Z<DENTRO[0])return null
 if(Z>=FUORI[1])return .28+TERRA*(FUORI[0]-Z)/(FUORI[0]-FUORI[1])
 if(Z>=DENTRO[1])return .28+TERRA
 return Math.abs(X)<DENTRO[2]+.1?.28+TERRA*(Z-DENTRO[0])/(DENTRO[1]-DENTRO[0]):null
}
{const u=CASINO.u,z=CASINO.z
 gradinata([u+FUORI[1],u+FUORI[0],z-7.2,z+7.2,.28+TERRA,.28,'x',16]);gradinata([u+DENTRO[0],u+DENTRO[1],z-DENTRO[2],z+DENTRO[2],.28,.28+TERRA,'x',16])}
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function casinoSolids(add){
 const wall=(x0,x1,z0,z1,w)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,w)
 for(const s of [-1,1]){
  const m=(a,b,z0,z1,w)=>wall(Math.min(s*a,s*b),Math.max(s*a,s*b),z0,z1,w)
  m(24,42.6,-21.2,20.5);m(7,24,8,20.5);m(7,7.7,20.5,27.6);m(9.9,40.9,20.5,22.1)
  // facciata: porta aperta al centro, le due laterali chiuse
  m(1.3,7,11.7,12.3,'foot')
  // parapetto del vestibolo e ringhiere delle scale
  m(4,7,7.8,8.1,'foot');m(4,4.2,2,8,'foot');m(2.15,2.3,20.6,26.6,'foot')
 }
 wall(-24,24,-21.2,-20);wall(-7,7,20.5,26.8,'car')
 for(const [x,z] of COLONNE)add(x,z,.62,.62)
 for(const [x,z,o] of ISOLE){add(o?x+.1:x,z,o?.8:.95,PASSO*2.5+.05);for(let i=-2;i<3;i++)for(const s of o?[1]:[-1,1])add(x+s*(o?1.45:1.62),z+i*PASSO,.2,.2,'foot')}
 for(const [x,z] of ROULETTE)add(x,z,2.3,.85);for(const [x,z] of CARTE)add(x,z,1.4,.75)
 for(const [x,z] of SGABELLI)add(x,z,.19,.19,'foot')
 for(const [a,b] of [[1,.38],[.92,.71],[.71,.92],[.38,1]])add(BAR.x,BAR.z,BAR.r*a,BAR.r*b)
 // cassa in fondo alla sala
 add(0,-17.6,3.1,.4);for(const s of [-1,1])add(s*3,-18.8,.1,1.2)
 for(const [x,z] of FIORIERE)add(x,z,.55,.55);for(const [x,z] of LAMPIONI)add(x,z,.16,.16)
 for(const [x,z,a,b] of GIARDINI){add(x,z,a*.94,b*.4,'car');add(x,z,a*.7,b*.72,'car');add(x,z,a*.4,b*.94,'car')}
 for(const [,,x,z,g] of VETTURE){const a=g*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));for(const k of [-1.35,0,1.35])add(x+Math.sin(a)*k,z+Math.cos(a)*k,.9*c+.5*s,.9*s+.5*c)}
}
