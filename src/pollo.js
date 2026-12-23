// KFC all'angolo di un vecchio palazzo e Roadhouse con il suo parcheggio: isolati, piante, ostacoli, posti a sedere e azioni. Solo misure.
// La grafica è in kfc.js / salakfc.js e roadhouse.js / salaroad.js. Coordinate locali come i distributori: X lungo la strada, Z verso la strada.
const D=124
// ---- KFC ----
/** vetrata a Z 37,7 (muro fino a 38), fianco a X -41,5, sala fino a Z 17,7 e X -13,6 */
export const K={fronte:37.7,fondo:17.7,x0:-41,x1:-13.6,xc:-27.3,fianco:-41.5,passo:6.7,porta:-30.75}
export const vetrine=[-37.45,-30.75,-24.05,-17.35],fianchi=[34,27.4,20.8]
export const PILASTRI=[-34.1,-27.4,-20.7].flatMap(x=>[31,24.4].map(z=>[x,z]))
export const KFC={kind:'pollo',road:-1,dir:-1,z:310,sx:-D,u:-D-D/2,gates:[],lamps:[[-12.6,43.2],[12,43.4],[31,43.4]],palms:[],plants:[]}
/** arredi: banco (lungo Z), totem per ordinare, tavolo alto, panche, tavoli [X,Z,larghezza,profondità], sedie [X,Z,verso] */
export const BANCO={x:-36.1,z:30.7,l:11},TOTEM=[33.8,34.9,36].map(z=>[-33.35,z]),ALTO={x:-24.05,z:27.7,l:4.4}
export const SGABELLI=[-1.65,-.55,.55,1.65].flatMap(q=>[-1,1].map(s=>[ALTO.x+s*.68,ALTO.z+q]))
/** salottini in vetrina: panca, tavolo, panca lungo X */
export const SALOTTI=[-25.3,-22.7,-18.7,-16.1].map(x=>[x,36.1])
/** panca lungo il muro destro e i suoi tavoli */
export const MURO={x:-14.05,z0:19,z1:33.6,tavoli:[20.3,22.5,24.7,26.9,29.1,31.3].map(z=>[-15.2,z])}
export const FONDO={z:18.05,x0:-40.7,x1:-33.4,tavoli:[-39.5,-37.4,-35.3].map(x=>[x,19.15])}
export const QUATTRO=[[-30.7,21],[-24,21.6],[-19.4,21.6],[-19.4,28.6]],ANGOLO=[-39.6,22.6]
export const BIBITE=[-23.2,18.15],CESTINI=[-27.4,22.9]
/** sedie di legno: [X,Z,giro] con giro 0 = chi siede guarda +Z, PI = −Z, PI/2 = +X, −PI/2 = −X */
export const SEDIE=[...FONDO.tavoli.map(([x])=>[x,20.02,Math.PI]),...MURO.tavoli.map(([,z])=>[-16.08,z,Math.PI/2]),...QUATTRO.flatMap(([x,z])=>[-.31,.31].flatMap(u=>[[x+u,z-.72,0],[x+u,z+.72,Math.PI]])),[ANGOLO[0],ANGOLO[1]-.66,0],[ANGOLO[0],ANGOLO[1]+.66,Math.PI]]
/** tavolini fuori, sul fianco */
export const FUORI=[21.2,24.6,30.4,33.8].map(z=>[-43,z])
const k=(X,Z,o)=>({d:K.fronte-Z,w:K.xc-X,...o}),kq=(X,Z,f,m,s)=>[K.fronte-Z,K.xc-X,f,m,s]
// '+' guarda verso −X, '-' verso +X, 'P' verso la strada (+Z), 'F' verso il fondo (−Z)
export const SALAK={face:62-K.fronte,sosta:8,depth:K.fronte-K.fondo,half:13.7,z:KFC.z-K.xc,uscita:[K.porta,40.6],porta:K.xc-K.porta,counter:[K.fronte-29.2,K.xc-BANCO.x,11],
 /** banco messo di fianco: chi serve guarda '-' (+X) */
 banco:{d:K.fronte-BANCO.z,w:K.xc-BANCO.x,l:BANCO.l,verso:'-',giro:[0,0,6.6,[[5.4,5.75]],5.8]},cassiere:[K.fronte-29.2,K.xc+37.15,'-'],clerk:'female_adult_14',
 people:[kq(-38.6,33.6,'+','male_adult_08',2),kq(-38.4,27.2,'+','female_adult_08',2),
  kq(TOTEM[2][0]+.82,36,'+','male_adult_12',0),kq(-34.9,33,'+','female_adult_05',0),
  kq(SALOTTI[0][0]-.86,36.2,'-','female_adult_03',.46),kq(SALOTTI[0][0]+.86,36.2,'+','male_adult_06',.46),kq(SALOTTI[2][0]-.86,36.2,'-','male_adult_14',.46),
  kq(MURO.x-.12,22.5,'+','female_adult_01',.46),kq(-16.08,22.5,'-','male_adult_04',.46),kq(MURO.x-.12,29.1,'+','male_adult_02',.46),
  kq(-24.31,20.88,'P','female_adult_17',.46),kq(-23.69,22.32,'F','male_adult_19',.46),kq(-37.4,18.12,'P','female_adult_02',.46),kq(SGABELLI[2][0],SGABELLI[2][1],'-','male_adult_10',.74)],
 spots:[...[26.9,28.9,31.9].map(Z=>k(-34.95,Z,{act:'store',label:'Ordina al banco'})),...TOTEM.map(([,Z])=>k(-32.5,Z,{act:'store',desk:'pollo',label:'Ordina al totem'})),k(BIBITE[0],19.3,{act:'drink',label:'Riempi il bicchiere · 40 CR'})]}
export function kfcSolids(add){
 // palazzo: facciata forata, fianco, corpo
 const F='foot',b=[K.porta-.95,K.porta+.95];add((-41.5+b[0])/2,37.95,(b[0]+41.5)/2,.32);add((b[1]+44.4)/2,37.95,(44.4-b[1])/2,.32);add(K.porta,37.95,.95,.32,'car')
 for(const x of [-40.8,-34.1,-27.4,-20.7,-14])add(x,38.1,.75,.35)
 add(-41.3,-3.3,.3,41.2);add(1.45,-13.5,42.9,31);add(15.5,28,28.9,10);add(-27.5,28,13.7,9.6,'car')
 for(const [x,z] of PILASTRI)add(x,z,.52,.52,F)
 add(BANCO.x,BANCO.z,.42,BANCO.l/2,F);add(-38.2,24.6,3,.14,F);add(-35.75,36.6,.5,.7,F);add(-34.1,35.05,.17,1.85,F);for(const [x,z] of TOTEM)add(x,z,.2,.26,F);add(-40.7,30.9,.6,6,F)
 add(ALTO.x,ALTO.z,.42,ALTO.l/2,F);for(const [x,z] of SGABELLI)add(x,z,.17,.17,F)
 for(const [x,z] of SALOTTI){add(x,z,.36,.62,F);for(const s of [-1,1])add(x+s*.98,z,.32,.66,F)}
 add(MURO.x,(MURO.z0+MURO.z1)/2,.34,(MURO.z1-MURO.z0)/2,F);for(const [x,z] of MURO.tavoli)add(x,z,.36,.36,F);add((FONDO.x0+FONDO.x1)/2,FONDO.z,(FONDO.x1-FONDO.x0)/2,.34,F);for(const [x,z] of FONDO.tavoli)add(x,z,.36,.36,F)
 for(const [x,z] of QUATTRO)add(x,z,.6,.38,F);add(...ANGOLO,.36,.36,F);for(const [x,z] of SEDIE)add(x,z,.2,.2,F);add(BIBITE[0],BIBITE[1],1.5,.4,F);add(...CESTINI,.42,.82,F)
 // fuori: tavolini recintati sul fianco, arredo del marciapiede
 for(const [x,z] of FUORI){add(x,z,.36,.36);for(const s of [-1,1])add(x,z+s*.72,.22,.22)}for(const z of [22.9,32.1])add(-43,z,.3,.3);for(const [a,c] of [[19.4,26.4],[28.6,35.6]]){add(-44.25,(a+c)/2,.08,(c-a)/2);for(const z of [a,c])add(-43.4,z,.85,.08)}
 add(-40.4,42.9,.3,.3);add(-37.6,43.3,.2,.2);for(const [X,Z] of KFC.lamps)add(X,Z,.2,.2);for(let i=0;i<4;i++)add(-9.4+i*.9,42.6,.08,.45);add(-4.6,42.9,.2,.2)
}
