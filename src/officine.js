// Officina Speedworks Performance: un isolato intero con capannone, palazzina uffici e piazzale. Solo misure e ostacoli (la grafica sta in speedworks.js).
// Coordinate locali come i distributori: X lungo la strada, Z verso la strada, origine al centro dell'isolato.
const D=124
/** finché la grafica (speedworks.js) non c'è, l'isolato resta quello di sempre */
export const PRONTA=false
export const OFFICINA={kind:'officina',road:-2,dir:-1,z:186,sx:-2*D,u:-2*D-D/2,gates:[[-30,-10],[8,26]],lamps:[[-36,40],[0,41],[37,38],[-41,-4]]}
/** capannone, palazzina, porte [centro, larghezza, quanto è alzata la serranda] e ponti sollevatori */
export const HALL={x0:-24,x1:8,z0:-36,z1:-8,h:8.6},TOWER={x0:8,x1:24,z0:-28,z1:2,h:10.6},DOOR=4.9
export const DOORS=[{x:-17.5,w:7,up:4.6},{x:-6.2,w:6.6,up:2.75},{x:3.7,w:6,up:0}]
export const LIFTS=[[-17.5,-27.5,0],[-6.2,-27.5,1.62]]
/** auto ferme: [modello, colore, X, Z, giro in gradi, alzata, 1 dentro] */
export const PARKED=[['gtr',0x4a4844,-6.2,-15.6,180,0,1],['rx7',0x9c1f1c,-6.2,-27.5,0,1.62,1],['m3gtr',0x1c2f96,-32.5,3,18,0,0],['s14',0x6d6a66,13.5,9.5,-62,0,0],['r34',0x1b2226,-35.5,-10,8,0,0]]
export const TYRES=[[-13,-6.7,4],[-22.8,-6.9,4],[-26,-13,3],[-26,-14.4,2],[36.5,-8,3],[38,-7,2],[-23,-32.8,5,1],[-23,-31.6,4,1]]
export const BOLLARDS=[[-21.7,-6.6],[-10.6,-6.6],[-2.2,-6.6],[7.2,-6.6],[17.2,4],[22.6,4]],BARRELS=[[-9.9,-6.8,0],[-.2,-6.5,1],[-26,-16.5,0],[34.4,-7.6,0],[.2,-10.4,1,1],[1.1,-9.7,0,1],[-3.6,-35,0,1]]
export const inHall=(X,Z)=>X>HALL.x0&&X<HALL.x1&&Z>HALL.z0&&Z<HALL.z1
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function officinaSolids(add){
 const wall=(x0,x1,z0,z1)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2),{x0,x1,z0,z1}=HALL
 wall(x0-.2,x0+.2,z0,z1);wall(x0,x1,z0-.2,z0+.2);wall(TOWER.x0-.2,TOWER.x1,TOWER.z0,TOWER.z1);wall(x1-.2,x1+.2,z0,TOWER.z0)
 let X=x0;for(const d of DOORS){wall(X,d.x-d.w/2,z1-.2,z1+.2);X=d.x+d.w/2;if(!d.up)wall(d.x-d.w/2,d.x+d.w/2,z1-.2,z1+.1)}wall(X,x1,z1-.2,z1+.2)
 for(const [x,z] of LIFTS)for(const s of [-1,1])add(x+s*1.78,z,.2,.26)
 for(const [,,x,z,g,y] of PARKED){if(y)continue;const a=g*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));for(const k of [-1.35,0,1.35])add(x+Math.sin(a)*k,z+Math.cos(a)*k,.92*c+.5*s,.92*s+.5*c)}
 for(const [x,z] of TYRES)add(x,z,.36,.36);for(const [x,z] of BOLLARDS)add(x,z,.1,.1);for(const [x,z] of BARRELS)add(x,z,.3,.3)
 // banchi e carrelli lungo il fondo, scaffali, scala, banco del meccanico
 add(-17.2,-35.2,2.2,.5);add(-12.2,-35.2,.7,.4);add(-10.3,-35.2,.8,.4);add(-8,-34.6,.7,.8);add(-5.6,-35.2,1.3,.4);add(-2.4,-35,.4,.4);add(1.2,-35.1,1.7,.5);add(5.2,-35.1,1.7,.5)
 add(-23.3,-12,.45,.75);add(-23.4,-19,.4,1.7);add(-23.4,-23.5,.4,1.7);add(3.9,-9.2,1.6,.5);add(7.2,-18.5,.7,7);add(3.4,-29,1.5,.5)
 // davanti e di lato: carrello attrezzi, banco da lavoro, scaffale cerchi, recinzione
 add(-11.9,-6.7,.5,.4);add(3.6,-6.9,1.5,.45);add(6.95,-3.4,.4,1.9);add(28,-2,.9,.5)
 add(0,-43.6,43.8,.15);for(const s of [-1,1])add(s*43.7,-12,.15,31.6)
 for(const [x,z] of OFFICINA.lamps)add(x,z,.14,.14)
}
