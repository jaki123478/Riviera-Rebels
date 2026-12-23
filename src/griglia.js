// Roadhouse: steak house con parcheggio, veranda e bancone a L. Solo misure, ostacoli, posti e azioni.
// La grafica è in roadhouse.js (fuori) e salaroad.js (dentro). Coordinate locali: X lungo la strada, Z verso la strada.
const D=124
/** sala: facciata a Z 4 (dentro 3,6), fondo -13,2, X da -16 a 15,6; la porta sta sotto la torre */
export const R={fronte:4.2,fondo:-13.2,x0:-16,x1:15.6,xc:-.2,porta:-11.5,vetro:4.6,ala:30,retro:-20}
/** finestre [centro, larghezza] in facciata e sul fianco sinistro */
export const FINESTRE=[-2.2,2.6,7.4,12.2].map(x=>[x,4.1]),FIANCO=[-4.6,-7.4,-10.2].map(z=>[z,2.3])
export const GRIGLIA={kind:'griglia',road:-2,dir:-1,z:310,sx:-2*D,u:-2*D-D/2,gates:[[-38,-27],[24,35]],
 lamps:[[-22.6,20],[22.5,22],[-40.6,6],[39.4,10],[-40.6,-24]],palms:[],
 plants:[...[[-18.6,-5.4],[-18.8,-7.6],[-18.5,-9.6],[-18.8,-12],[-18.6,-14.4],[-18.7,-16.8],[-18.5,-18.8]].map(([x,z],i)=>[x,z,4,.34+i%3*.08,.36]),
  ...[[-19.6,14.6],[-17.8,16.9],[-15.4,15],[-13.9,16.8],[-19.3,17]].map(([x,z],i)=>[x,z,4,.3+i%3*.09,.44]),
  ...[-22,-17.5,-13,-8,-3.4,1.6,6.4,11,15.4,20].flatMap((x,i)=>[[x,40.2+i%2*1.3,4,.36+i%4*.07,.44],...(i%3===1?[[x+1.8,41,2,.62+i%2*.1,.44]]:[])]),
  ...[[39.6,23],[41.8,25.4],[39.4,28],[42,30.6],[40,33.6]].map(([x,z],i)=>[x,z,4,.4+i%3*.08,.44]),[41,27,1,.6,.44],
  ...[-36,-28,-19,-10,-1,8].map((z,i)=>[-42.8,z,i%2?1:2,.58+i%3*.08,.4]),...[-33,-24,-14,-5,4,13].map((z,i)=>[-42.7,z,4,.42+i%3*.06,.4]),
  ...[-34,-24,-12,2,14,26,38].map((x,i)=>[x,-42.8,i%2?1:2,.66+i%3*.08,.3])]}
/** aiuole [X,Z,larghezza,profondità] */
export const AIUOLE=[[-16.6,15.9,8.6,4.8],[-1,40.7,47,5.4],[40.8,28.3,5.6,14],[-42.7,-13,2.6,60]]
/** ferma ruote e stalli: file [X0, X1, Z davanti, verso]; quelle sul fianco sono girate */
export const FILE={davanti:[-6.6,31,11.9],mezzo:[-9,20.4,31.6],fianco:[-19,6.4,-21.7]},PASSO=2.72
/** auto in sosta [modello, colore, X, Z, giro] */
export const SOSTE=[['urus',0x8d9296,26.2,14.6,180],['m3gtr',0x3a3f46,29,14.5,180],['fastback',0x5b1014,5.8,28.9,0],['sc300',0x9aa3ad,14,28.8,0],['delta',0x1c2d4a,-24.4,-12.2,90],['r34',0xc9ccd0,-24.4,-4,90]]
/** piatti e prezzi: [nome, crediti, energia, da portare via]; la lavagna e la cassa leggono da qui */
export const LISTINO=[['Bistecca alla griglia',180,100],['Costine BBQ',160,100],['Hamburger Roadhouse',110,90],['Tagliata di manzo',170,100],['Alette piccanti',70,50,1],['Patatine e formaggio',45,30,1],['Birra alla spina',25,12],['Torta di mele',40,28,1]]
// ---- sala ----
/** bancone a L: lato A lungo X verso le finestre, lato B lungo Z verso la cucina; lo spigolo è di pietra */
export const BARA={x0:-5.8,x1:4.9,z:-3.2},BARB={x:4.5,z0:-9.8,z1:-3.2},BLOCCO={x0:-4.6,x1:1.2,z0:-8.8,z1:-5.9},CIELO={x0:-6.9,x1:5.9,z0:-10.9,z1:-1.7,y:3.3}
export const SGABELLI=[...[-4.9,-3.75,-2.6,-1.45,-.3].map(x=>[x,-2.2,Math.PI]),...[-4.9,-6.1,-7.3].map(z=>[5.5,z,-Math.PI/2])]
/** salottini: tavolo [X,Z] con le panche ai lati (asse x) o davanti e dietro (asse z) */
export const DAVANTI=[...Array(8)].map((_,k)=>[-2.2+2.2*k,2.85]),SINISTRA=[-4.5,-7.3,-10.1].map(z=>[-15.15,z]),DESTRA=[-.7,-3.3,-5.9,-8.5].map(z=>[14.75,z])
export const TAVOLI4=[[9.9,-2.6],[9.9,-6.2],[-11,-5.4],[-11,-9.4]],LEGGIO=[-8.6,.4],CARRELLO=[7.5,-10.9],PASSA={x0:6.4,x1:14.6,z:-13}
/** veranda: tavoli, stufe a fungo, ringhiera, pali della tettoia */
export const VERANDA={x0:-2.9,x1:17.2,z1:10.1,tavoli:[[.4,7.9],[6.9,7.9],[13.4,7.9]],stufe:[[3.6,8.9],[10.2,8.9]],pali:[-3.9,1.5,6.9,12.3,17.5]}
const k=(X,Z,o)=>({d:R.fronte-Z,w:R.xc-X,...o}),q=(X,Z,f,m,s)=>[R.fronte-Z,R.xc-X,f,m,s],P=.72
// '+' guarda verso −X, '-' verso +X, 'P' verso la strada (+Z), 'F' verso il fondo (−Z)
export const SALAG={face:62-R.fronte,depth:R.fronte-R.fondo,half:15.8,z:GRIGLIA.z-R.xc,porta:R.xc-R.porta,tavola:1,sosta:8,
 counter:[R.fronte-BARA.z,R.xc-(BARA.x0+BARA.x1)/2,BARA.x1-BARA.x0],clerk:'male_adult_04',
 people:[q(3.35,-6.6,'-','female_adult_05',2),q(8.6,-15,'F','male_adult_12',2),q(12.4,-15,'F','male_adult_19',2),q(LEGGIO[0],-.35,'P','female_adult_14',0),
  q(-2.2-P,2.6,'-','male_adult_06',.5),q(-2.2+P,2.7,'+','female_adult_03',.5),q(6.6-P,2.7,'-','female_adult_17',.5),q(6.6+P,2.5,'+','male_adult_14',.5),q(11+P,2.7,'+','male_adult_02',.5),
  q(-15.1,-7.3-P,'P','male_adult_08',.5),q(-15.2,-7.3+P,'F','female_adult_02',.5),q(14.7,-3.3-P,'P','female_adult_08',.5),q(14.8,-3.3+P,'F','male_adult_10',.5),
  q(-3.75,-2.24,'F','male_adult_14',.8),q(5.48,-6.1,'+','male_adult_06',.8),
  q(-11.3,-5.4-.76,'P','female_adult_11',.46),q(-10.7,-5.4+.76,'F','male_adult_08',.46),q(9.6,-6.2-.76,'P','male_adult_03',.46),
  q(6.9-.82,7.9,'-','female_adult_01',.46),q(6.9+.82,7.9,'+','male_adult_04',.46),q(13.4,7.9+.82,'F','male_adult_10',.46)],
 spots:[...[1,2.6].map(X=>k(X,-2.1,{act:'store',label:'Ordina al bancone'})),k(LEGGIO[0],1.5,{act:'store',desk:'griglia',label:'Chiedi il menu'}),k(5.75,-8.8,{act:'store',desk:'griglia',label:'Ordina da bere'})]}
const stalli=(x0,x1)=>{const n=Math.floor((x1-x0)/PASSO+.01);return [...Array(n)].map((_,i)=>x0+(i+.5)*PASSO)}
/** centri degli stalli delle tre file */
export const STALLI={davanti:stalli(FILE.davanti[0],FILE.davanti[1]),mezzo:stalli(FILE.mezzo[0],FILE.mezzo[1]),fianco:stalli(FILE.fianco[0],FILE.fianco[1])}
/** ostacoli: add(X,Z,mezza larghezza, mezza profondità, solo per 'car' o 'foot') */
export function grigliaSolids(add){
 const F='foot',a=R.porta-.95,b=R.porta+.95
 // facciata con la porta, fianco, fondo, ala dei servizi
 add((-17.2+a)/2,4.7,(a+17.2)/2,.3);add((b-4.4)/2,4.7,(-4.4-b)/2,.3);add(6.25,3.85,10.7,.25);add(-16.5,-7.6,.5,12.5);add(-.2,-16.7,16.2,3.4);add(23,-8,7.2,12);add(R.porta,4.7,.95,.3,'car');add(-.2,-5,16.2,9,'car')
 add(-15.9,4.9,1.05,.75);add(-7,4.9,.95,.75);add(-5.2,4.4,.95,.5)
 // bancone, blocco bottiglie, sgabelli, passavivande
 add((BARA.x0+BARA.x1)/2,BARA.z,(BARA.x1-BARA.x0)/2,.44,F);add(BARB.x,(BARB.z0+BARB.z1)/2,.44,(BARB.z1-BARB.z0)/2,F);add((BLOCCO.x0+BLOCCO.x1)/2,(BLOCCO.z0+BLOCCO.z1)/2,(BLOCCO.x1-BLOCCO.x0)/2,(BLOCCO.z1-BLOCCO.z0)/2,F)
 for(const [x,z] of SGABELLI)add(x,z,.2,.2,F);add(10.5,-12.9,4.2,.45,F)
 for(const [x,z] of DAVANTI){add(x,z,.4,.72,F);for(const s of [-1,1])add(x+s*.8,z,.3,.72,F)}
 for(const [x,z] of [...SINISTRA,...DESTRA]){add(x,z,.72,.4,F);for(const s of [-1,1])add(x,z+s*.8,.72,.3,F)}
 for(const [x,z] of TAVOLI4){add(x,z,.65,.42,F);for(const s of [-1,1])for(const u of [-.32,.32])add(x+u,z+s*.76,.2,.2,F)}
 add(...LEGGIO,.62,.32,F);add(...CARRELLO,.46,.3,F);add(-15.5,1.4,.35,1.1,F);add(-9.2,-12.8,.5,.4,F);add(-15.3,-12.6,.7,.4,F)
 // veranda
 const V=VERANDA;add((V.x0+V.x1)/2,V.z1,(V.x1-V.x0)/2,.07);add(V.x1,(4+V.z1)/2,.07,(V.z1-4)/2);add(V.x0,9,.07,1.1);for(const [x,z] of V.tavoli){add(x,z,.42,.42);for(const [u,w] of [[-.82,0],[.82,0],[0,-.82],[0,.82]])add(x+u,z+w,.2,.2)}for(const [x,z] of V.stufe)add(x,z,.22,.22);for(const x of V.pali)add(x,7.3,.1,.1)
 // fuori: aiuole, insegna, cestino, vaso, armadio elettrico, cassonetto, lampioni, auto in sosta
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2);add(-18.6,-11.8,1.3,8);add(-14.4,6.9,.32,.32);add(-3.6,9.6,.4,.4);add(20.6,4.6,.75,.45);add(33.4,-2,1,1.7);add(37.6,-14,.12,14);add(35.5,-.0,2.2,.1)
 for(const [x,z] of GRIGLIA.lamps)add(x,z,.22,.22)
 for(const [,,x,z,g] of SOSTE){const t=g*Math.PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));for(const u of [-1.35,0,1.35])add(x+Math.sin(t)*u,z+Math.cos(t)*u,.9*c+.5*s,.9*s+.5*c)}
}
