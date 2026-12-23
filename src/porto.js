// Il porticciolo accanto al pontile: due banchine galleggianti con gozzi, vele e un motoscafo, e gli attrezzi del porto sul lungomare. Solo misure e ostacoli; disegno in luoghiporto.js.
/** centro (X verso il mare = x di città, Z = z di città); quota delle assi come il pontile grande */
export const PORTO={kind:'porto',u:0,z:122,dir:-1}
/** banchine: asse x, tratti lungo z, mezza larghezza */
export const BANCHINE={x:22.2,w:1.06,tratti:[[100.3,120.3],[123.7,143.7]]}
export const suBanchina=(x,z)=>Math.abs(x-BANCHINE.x)<BANCHINE.w-.2&&z>BANCHINE.tratti[0][0]+.3&&z<BANCHINE.tratti[1][1]-.3
/** barche ormeggiate [tipo, x, z, giro (0 = prua verso −z), scala, mezza lunghezza, mezza larghezza] */
export const ORMEGGI=[['gozzo',27.1,102.4,1,1,3.4,1.2],['gozzo',27.1,106.2,1,1,3.4,1.2],['vela_barca',29.3,111,1,1,5.6,1.8],['gozzo',27.1,115.2,1,1,3.4,1.2],['vela_barca',29.3,133.2,1,1,5.6,1.8],['motoscafo',27.9,138.2,1,1,4.3,1.3],['gozzo',27.1,142.2,1,1,3.4,1.2]]
/** arredi a terra [pezzo, x, z, gradi, mezza x, mezza z]: sul marciapiede vicino al varco */
export const ATTREZZI=[['reti',14,109.6,20,.75,.9],['casse',14.2,111.8,0,.32,.75],['gru_barche',13.95,127.4,0,.95,.51],['salvagente',14.35,118.6,180,.2,.45],['salvagente',14.35,125.2,180,.2,.45],['bitta',14.3,106,0,.27,.22],['bitta',14.3,130,0,.27,.22]]
export const COLONNINE=[103.5,109,114.5,130,135.5,141]
export function portoSolids(b){
 for(const [,x,z,,,l,w] of ORMEGGI)b(x,z,l,w)
 for(const [n,x,z,,w,d] of ATTREZZI)b(x,z,w,d)
 for(const z of COLONNINE)b(BANCHINE.x-.82,z,.2,.2,'foot')
 for(const [a,c] of BANCHINE.tratti)b(BANCHINE.x,(a+c)/2,BANCHINE.w,(c-a)/2,'car')
}
