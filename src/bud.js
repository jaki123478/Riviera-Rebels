// Pizzeria Da Bud: saloon di legno con forno a legna, tavolate, botti e parcheggio in terra battuta. Solo misure, ostacoli, posti, listino e azioni.
// Disegno: pizzeriabud.js (fuori e dentro), arredobud.js (forno e arredi), dunabuggy.js. X lungo la strada, Z verso la strada.
import {lotto,metro} from './stanze.js'
/** edificio: facciata FR, retro RE, mezza larghezza L; sala: mezza larghezza SA, davanti ZF, fondo ZB, soffitto TOP; portico fino a PO */
export const FR=10,RE=-16,L=15,SA=14.6,ZF=9.6,ZB=-6,TOP=4.7,PO=13.6,PORTA=2.4
export const BUD=lotto('bud',-1,-1,558,{gates:[[-38,-27],[24,35]],lamps:[[-40.8,30],[-40.8,-6],[40.6,18],[40.6,-18],[2,39.4]],
 plants:[[-39,38,2,.62,.3],[-41,22,1,.6,.3],[-41,2,2,.7,.3],[-40,-22,1,.7,.3],[-38,-39,2,.72,.3],[-20,-40,1,.66,.3],[-2,-39,2,.7,.3],[17,-40,1,.7,.3],[36,-39,2,.66,.3],[41,-30,1,.62,.3],[41,2,2,.66,.3],[41,38,1,.56,.3],
  [-23,29,4,.5,.3],[-21.6,34,4,.42,.3],[-2,28.6,4,.4,.3],[-1,36.6,4,.52,.3],[12,38.2,4,.46,.3],[21.6,37.4,4,.44,.3],[-17.6,8.6,4,.4,.3],[17.8,8.4,4,.46,.3],[17.4,-3,4,.4,.3],[-31,-14,4,.5,.3]]})
/** finestre della sala [centro, larghezza] e del piano di sopra */
export const FINESTRE=[-12.2,-8.4,-4.6,4.6,8.4,12.2],SOPRA=[-11.6,-7,-2.4,2.4,7,11.6]
/** pali del portico, forno, banco, scaffale, cassa */
export const PALI=[-14.8,-9.9,-5.6,-2.1,2.1,5.6,9.9,14.8],FORNO=[-6.6,-4.75],BANCO={x0:-9.4,x1:3.6,z:-.6},SCAFFALE=[-.6,-5.72,7.2],CASSA=2.4
/** tavolate con le panche ai lati, botti alte con gli sgabelli, botte del braccio di ferro */
export const TAVOLATE=[3.1,6.7].flatMap(z=>[-8.4,-3.9,3.9,8.4].map(x=>[x,z])),BOTTI=[[-12.7,7.5],[-12.7,4.1],[12.7,7.5],[12.7,4.1]],FERRO=[9.4,-2.3],PIANO=[8.6,-5.6],CUCINA=[5.4,1.1]
/** fuori: buggy in mostra, cactus [x,z,altezza], insegna su palo, torre dell'acqua, catasta, fermacavalli, botti e panche del portico */
export const BUGGY=[-11,32,-.62],CACTUS=[[-18.4,30.4,3.6],[-4.6,34.8,2.7],[15.4,36,3.2],[38.6,9,4.2],[-38,12,3.8],[-24,-24,4]],PADELLA=[18,36.6],TORRE=[-27,-6],CATASTA=[-15.75,-1],SBARRE=[-7.4,7.4],
 BOTTIF=[[-13.7,10.62],[-13,11.25],[13.7,10.62]],PANCHE=[-8.4,8.4]
/** posti auto davanti e auto in sosta [modello, colore, X, Z, giro] */
export const STALLI={x0:3.4,n:10,passo:2.9,z0:18.6,z1:24.2},stallo=i=>STALLI.x0+(i+.5)*STALLI.passo
export const SOSTEB=[['fastback',0x5b1014,stallo(1),21.3,180],['golf',0xc9ccd0,stallo(4),21.2,180],['delta',0x1c2d4a,stallo(7),21.3,0],['giulietta',0x6f7478,stallo(8),21.2,180]]
/** piatti e prezzi: [nome, crediti, energia, da portare via] */
export const LISTINO_BUD=[['Pizzone alla Bud, salsiccia e fagioli',140,100],['Padellata di fagioli del cowboy',95,85],['Pizza Quattro Schiaffi',95,80],['Diavola del Far West',90,75],['Margherita del pistolero',70,60],['Trancio salsiccia e fagioli',45,34,1],['Birra in boccale',26,14],['Acqua del pozzo',8,8,1],['Crostata della nonna',38,28,1],['Caffè del saloon',10,8]]
const S=.46,B=.7,PA=.68,m=metro(BUD,FR),{k,q,siedi}=m,W=x=>BUD.dir*x
/** chi siede a una tavolata: numero del tavolo, posto lungo la panca, lato (1 verso la strada) */
const T=(i,u,s,mod)=>q(TAVOLATE[i][0]+u,TAVOLATE[i][1]+s*PA,s>0?'F':'P',mod,S),siediti=(i,u,s)=>siedi(TAVOLATE[i][0]+u,TAVOLATE[i][1]+s*PA,s>0?'F':'P',{dz:s*.62})
export const SALAB=m.stanza({depth:FR-ZB,half:SA,porta:0,tavola:1,sosta:8,lampada:3.4,luce:0xffb878,forza:11,luci:[[-6.4,3,3.3],[6.4,4,3.3],[-3,-2.4,3]],
 counter:m.banco((BANCO.x0+BANCO.x1)/2,BANCO.z,BANCO.x1-BANCO.x0),cassiere:[FR+1.75,W(CASSA),'P'],clerk:'male_adult_04',
 people:[q(FORNO[0]+.2,-2.75,'F','gardener_male_01'),q(-4.2,-1.6,'P','female_adult_14'),
  T(0,-.8,-1,'male_adult_06'),T(0,.4,-1,'female_adult_03'),T(0,-.7,1,'male_adult_12'),T(1,.7,1,'female_adult_17'),T(1,-.6,-1,'male_adult_14'),T(2,-.8,1,'male_adult_08'),T(2,.5,1,'female_adult_02'),T(2,-.1,-1,'male_adult_02'),
  T(4,.7,-1,'female_adult_08'),T(4,-.5,1,'male_adult_10'),T(4,.6,1,'female_adult_11'),T(6,-.7,-1,'female_adult_05'),T(6,.6,-1,'male_adult_03'),T(6,0,1,'male_adult_20'),T(7,.6,1,'female_adult_13'),T(7,-.6,1,'male_adult_15'),
  q(FERRO[0]-.74,FERRO[1],'+','male_adult_11',B),q(FERRO[0]+.74,FERRO[1],'-','male_adult_16',B),q(BOTTI[0][0],BOTTI[0][1]-.76,'P','male_adult_18',B),q(BOTTI[0][0],BOTTI[0][1]+.76,'F','female_adult_06',B),q(BOTTI[3][0],BOTTI[3][1]+.76,'F','female_adult_15',B),
  q(PANCHE[1]+.4,FR+.62,'P','male_adult_01',S),q(-3.9,12.5,'P','female_adult_09')],
 giri:[m.giro('female_adult_07',1.1,[1.6,1.1,3,'F'],[1.4,4.9],[5.9,4.9,2.5,'P'],[1.4,4.9],[-1.4,4.9],[-6.2,4.9,3,'F'],[-1.4,4.9],[1.4,3])],
 spots:[...[-5.4,-2.4,1].map(x=>k(x,.72,{act:'store',label:'Ordina al banco'})),siediti(1,-.9,1),siediti(3,.8,-1),siediti(3,-.6,1),siediti(6,.9,1),siediti(7,.7,-1),
  siedi(BOTTI[1][0],BOTTI[1][1]+.76,'F',{dz:.45,alto:B}),siedi(BOTTI[2][0],BOTTI[2][1]-.76,'P',{dz:-.45,alto:B}),
  k(FERRO[0],FERRO[1]+1.15,{act:'parla',label:'Guarda il braccio di ferro',chi:'Braccio di ferro',testi:['Sono fermi così da venti minuti. Chi perde lava le padelle.','Il campione in carica ha mangiato due pizzoni prima di sedersi: non si sposta.','Qui i conti si pagano alla cassa, le discussioni si chiudono al tavolo.','Piano con quella botte: l’ultima l’hanno rotta sabato.']})],
 aperto:[k(3.5,11.1,{act:'store',desk:'bud',label:'Leggi il menu'}),siedi(PANCHE[0]-.4,FR+.62,'P',{dz:.55}),siedi(PANCHE[1]-.5,FR+.62,'P',{dz:.55}),
  k(BUGGY[0]+2.9,BUGGY[1]-1.2,{act:'parla',label:'Leggi la targa della buggy',chi:'La buggy del capo',testi:['«Vinta a chi mangia più birra e salsiccia. Il pareggio non è ancora stato risolto.»','«Non toccare la cappottina. Il proprietario ha le mani grandi.»','«Un litro di benzina, due padellate di fagioli: così si va fino al mare.»']})]})
/** il tuo tavolo: strada dal banco, posto sulla panca, piatto */
export const TAVOLO_BUD={porta:'pizzone',scelta:n=>/padellata/i.test(n)?'padella':/pizz|diavola|margherita/i.test(n)?'pizzone':/birra/i.test(n)?'boccale':/caff/i.test(n)?'tazza':/acqua/i.test(n)?'lattina':/trancio/i.test(n)?'trancio':'snack',
 via:[[FR-1.7,W(0)],[FR-4.9,W(-1.2)],[FR-4.98,W(-3.4)]],sedia:[FR-(6.7-PA),W(-3.4),'P'],alto:S,tavolo:[FR-6.5,W(-3.4),.785]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot') */
export function budSolids(add){
 const F='foot',b=(x0,x1,z0,z1,c=F)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c),P=PORTA/2
 b(-L,L,RE,FR,'car');b(-L,-P,ZF,FR);b(P,L,ZF,FR);b(-L,-SA,RE,FR);b(SA,L,RE,FR);b(-L,L,RE,ZB)
 // forno, banco, scaffale, catasta di dentro, lavello
 b(FORNO[0]-1.45,FORNO[0]+1.45,ZB,-3.4);b(BANCO.x0,BANCO.x1,BANCO.z-.42,BANCO.z+.42);b(SCAFFALE[0]-SCAFFALE[2]/2,SCAFFALE[0]+SCAFFALE[2]/2,ZB,-5.45);b(-10.9,-9.1,ZB,-5.4);b(-14.6,-13.9,-5.4,-1.4)
 for(const [x,z] of TAVOLATE){add(x,z,1.5,.44,F);for(const s of [-1,1])add(x,z+s*PA,1.5,.17,F)}
 for(const [x,z] of BOTTI){add(x,z,.36,.36,F);for(const s of [-1,1])add(x,z+s*.76,.2,.2,F)}add(...FERRO,.36,.36,F);for(const s of [-1,1])add(FERRO[0]+s*.74,FERRO[1],.2,.2,F)
 add(PIANO[0],PIANO[1],.8,.36,F);add(PIANO[0],PIANO[1]+.75,.36,.2,F);b(13.6,14.6,-5.6,-1.6)
 // portico: pali, ringhiere, botti, panche, lavagna
 for(const x of PALI)add(x,PO-.2,.12,.12);for(const [a,c] of [[-14.8,-2.1],[2.1,14.8]])b(a,c,PO-.26,PO-.14);for(const s of [-1,1])b(s*14.8-.06,s*14.8+.06,FR,PO-.2)
 for(const [x,z] of BOTTIF)add(x,z,.34,.34);for(const x of PANCHE)add(x,FR+.45,1.1,.24);add(3.5,10.35,.45,.3)
 // cortile
 for(const x of SBARRE)add(x,15.6,1.7,.1);add(BUGGY[0],BUGGY[1],2.5,2.2);for(const [x,z] of CACTUS)add(x,z,.3,.3);add(...PADELLA,.24,.24);for(const a of [-1.7,1.7])for(const c of [-1.7,1.7])add(TORRE[0]+a,TORRE[1]+c,.22,.22);add(CATASTA[0],CATASTA[1],.45,2.5)
 for(const s of [-1,1])add(s*43.4,-2,.1,41.5);add(0,-43.4,43.4,.1);for(const [a,c] of [[-43.4,-38.4],[-26.6,23.6],[35.4,43.4]])b(a,c,43.2,43.4)
 for(const [x,z] of BUD.lamps)add(x,z,.2,.2);for(const [x,z,t] of BUD.plants)if(t<3)add(x,z,.28,.28)
}
