// Hop & Grain, pub d'angolo in un palazzo di pietra: misure, ostacoli, posti, listino. La grafica è in hopgrain.js, gli arredi in arredopub.js. X lungo la strada, Z verso la strada.
import {lotto,metro,quote,H} from './stanze.js'
/** palazzo: lato sinistro XL, destro XR, facciata FR, retro RE; sala: XS..XD, davanti ZF, fondo ZB, cucina fino a CU; soffitto TOP; soppalco a SOP */
export const XL=-37,XR=44.4,FR=33,RE=-44.4,XS=-36.4,XD=-9.6,ZF=32.4,ZB=17,CU=12.4,TOP=7.3,SOP=4,ZS=21.4
export const PUB=lotto('pub',-2,-1,-310,{lamps:[[-41.4,38],[-6,38.6],[14,38.6],[34,38.6],[-41.4,8],[-41.4,-18]],
 plants:[[-26.9,33.9,1,.42,.42],[-21.6,33.9,1,.42,.42],...[2,12,24,36].map((x,i)=>[x,34.2,i%2?1:2,.46,.42])]})
/** vani ad arco [centro, soglia, larghezza, altezza, freccia]: vetrina, porta, due vetrine sotto le tende */
export const ARCHI=[[-31.7,.45,5.8,6.35,2.2],[-24.3,0,4.6,6.8,2],[-18,.45,4.5,6.35,1.95],[-12.4,.45,4.3,6.35,1.9]],PORTA=-24.3,FIANCO=[[28,.45,4.6,6.35,2],[21.2,.45,4.6,6.35,2]]
/** banco a L, scaffale, spina, sgabelli */
export const BANCO={x0:-34,x1:-22.2,z:20.4,l:.8,z1:18.2},SPINA=-28.9,SGAB=[...Array.from({length:9},(_,i)=>[-33.3+i*1.22,21.45,Math.PI]).filter((_,i)=>i!==4),[-21.15,19.9,-H],[-21.15,18.8,-H]]
/** salottini [x,z,asse della panca 'x' o 'z'], tavoli liberi [x,z,giro], soppalco, pilastri degli archi */
export const SALOTTI=[[-35.35,30.4,'z'],[-35.35,27.9,'z'],[-35.35,25.4,'z'],[-32.2,31.45,'x'],[-29.7,31.45,'x'],[-19.3,31.45,'x'],[-16.8,31.45,'x'],[-14.3,31.45,'x']]
export const LIBERI=[[-31.2,27.4,0],[-28.1,28.4,H],[-20.2,27.9,0],[-17.2,26.9,H],[-14.2,27.8,0],[-15.4,22.9,H],[-12.6,22.9,H]],SU=[[-33.4,19.4],[-30,19.4],[-26.6,19.4],[-23.2,19.4],[-19.8,19.4]],PILE=[-27.5,-18.5],ZA=24.6
export const SCALA={x0:-11.55,x1:-10.2,z0:ZS,z1:29.2},CUCINA=[-17.4,-15.7]
/** fuori: recinti [x0,x1,z0,z1,varco], tavoli, stufe */
export const RECINTI=[[-36.2,-27.6,34,38.4],[-21,-9.8,34,38.6]],FUORI=[[-34,36.2],[-30,36.2],[-18.6,36.2],[-15.2,36.2],[-11.8,36.2]],STUFE=[[-16.9,37.8],[-13.5,37.8]]
export const LISTINO_PUB=[['IPA della casa',28,14],['Stout al caffè',30,16],['Pale Ale',26,14],['Amber Ale',26,14],['Pilsner',22,12],['Hamburger del pub',95,80,1],['Fish & chips',85,70],['Costine glassate',130,95],['Nachos e formaggio',45,32,1],['Cheesecake',40,28,1]]
const m=metro(PUB,FR,(XS+XD)/2),W=x=>PUB.dir*(x-(XS+XD)/2),{k,q,siedi}=m,S=.47,B=.78
export const SALAP=m.stanza({depth:FR-ZB,half:(XD-XS)/2,porta:W(PORTA),tavola:1,sosta:8,lampada:5.6,luce:0xffc68a,counter:m.banco(BANCO.x0/2+BANCO.x1/2,BANCO.z,BANCO.x1-BANCO.x0),cassiere:[FR-19.3,-(-26.2-(XS+XD)/2),'P'],clerk:'male_adult_04',
 people:[q(-31.3,19.2,'P','female_adult_14'),
  q(-32.08,21.4,'F','male_adult_06',B),q(-30.86,21.4,'F','female_adult_03',B),q(-24.76,21.4,'F','male_adult_12',B),q(-23.54,21.4,'F','female_adult_17',B),q(-21.2,19.9,'-','male_adult_14',B),
  q(-35.3,29.55,'P','female_adult_02',S),q(-35.3,31.25,'F','male_adult_08',S),q(-35.3,27.05,'P','male_adult_02',S),q(-35.3,28.75,'F','female_adult_08',S),
  q(-33.05,31.4,'+','male_adult_10',S),q(-31.35,31.4,'-','female_adult_11',S),q(-20.15,31.4,'+','female_adult_05',S),q(-18.45,31.4,'-','male_adult_19',S),q(-15.15,31.4,'+','male_adult_03',S),q(-13.45,31.4,'-','female_adult_01',S),
  q(-28.1,27.55,'P','male_adult_20',S),q(-28.1,29.25,'F','female_adult_13',S),q(-17.2,26.05,'P','female_adult_15',S),q(-17.2,27.75,'F','male_adult_15',S),
  q(-30.85,19.4,'+','female_adult_06',S,SOP),q(-29.15,19.4,'-','male_adult_18',S,SOP),q(-20.65,19.4,'+','male_adult_11',S,SOP),
  q(-30.8,36.2,'+','female_adult_09',S),q(-29.2,36.2,'-','male_adult_01',S),q(-16,36.2,'+','male_adult_16',S),q(-14.4,36.2,'-','female_adult_12',S),q(-18.6,37,'F','female_adult_04',S)],
 giri:[m.giro('female_adult_07',1.1,[-26,23],[-22.5,26],[-22.4,30],[-18,29.4,4,'P'],[-22.5,26],[-26.2,22.8,3,'F'])],
 spots:[...[-27.4,-22.6].map(x=>k(x,21.7,{act:'store',label:'Ordina al banco'})),siedi(-20.95,27.9,'+',{dx:-.5}),siedi(-14.95,27.8,'+',{dx:-.5}),siedi(-27.45,19.4,'+',{lv:1,dx:-.5}),siedi(-22.35,19.4,'-',{lv:1,dx:.6})],
 aperto:[k(-26.6,35.3,{act:'store',desk:'pub',label:'Leggi il menu'}),siedi(-12.6,36.2,'+',{dx:-.4}),siedi(-34,37,'F',{dz:.5})]})
quote(PUB,{box:[XS,XD,ZB,ZF],piani:[[XS,SCALA.x1,ZB,ZS,SOP,.45]],rampe:[[SCALA.x0,SCALA.x1,SCALA.z0,SCALA.z1,SOP,0,'z',17]],soglia:1.7})
/** il tavolo dove ci si siede dopo aver ordinato: strada dal banco, sedia, tavolo */
export const TAVOLO_PUB={porta:'tagliere',via:[[FR-23.4,W(-22.6)],[FR-27.2,W(-22.2)]],sedia:[FR-27.9,W(-21.05),'-'],alto:S,tavolo:[FR-27.9,W(-20.2),.77]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
export function pubSolids(add){
 const F='foot',b=(x0,x1,z0,z1,c=F,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c,lv)
 // palazzo: la sala è vuota per chi va a piedi
 b(XL,XR,RE,FR,'car');b(XD,XR,RE,FR);b(XL,XD,RE,CU);b(XL,XS,CU,FR);b(XL,PORTA-1.9,ZF,FR);b(PORTA+1.9,XD,ZF,FR);b(XS,CUCINA[0],CU,ZB,F,0);b(CUCINA[1],XD,CU,ZB,F,0);b(XS,XD,CU,ZB,F,1)
 // banco, scaffale, pile
 b(BANCO.x0,BANCO.x1,20,20.8,F,0);b(BANCO.x1-.8,BANCO.x1,17,20.8,F,0);b(-34.4,-22.2,17,17.6,F,0);for(const [x,z] of SGAB)add(x,z,.2,.2,F,0)
 for(const x of PILE)add(x,ZA,.5,.5);for(const x of [XS+.3,XD-.3])add(x,ZA,.35,.5);for(const x of [-34.8,-22])add(x,ZS-.12,.1,.1,F,0)
 for(const [x,z,a] of SALOTTI){const X=a==='x';add(x,z,X?.38:.72,X?.72:.38,F,0);for(const s of [-1,1])add(x+(X?s*.95:0),z+(X?0:s*.95),X?.3:.75,X?.75:.3,F,0)}
 for(const [x,z,a] of LIBERI){add(x,z,a?.36:.6,a?.6:.36,F,0);for(const s of [-1,1])add(x+(a?0:s*.85),z+(a?s*.85:0),.2,.2,F,0)}
 b(SCALA.x0-.06,SCALA.x0+.02,SCALA.z0,SCALA.z1-.2,F);b(SCALA.x1,SCALA.x1+.06,ZS,SCALA.z1-.2,F);b(SCALA.x0,XD,ZS,ZS+3.9,F,0);b(SCALA.x1,XD,ZS-.06,ZS+.06,F,1);b(XS,SCALA.x0,ZS-.06,ZS+.06,F,1);for(const [x,z] of SU){add(x,z,.55,.36,F,1);for(const s of [-1,1])add(x+s*.85,z,.2,.2,F,1)}
 b(-14.6,-13.6,17,17.7,F,0);b(-13,-11.4,17,17.8,F,0)
 // cucina
 b(-21,-10.4,CU,CU+.9,F,0)
 // fuori
 for(const [a,c,d,e] of RECINTI){b(a,c,e-.05,e+.05);b(a,a+.1,d,e);b(c-.1,c,d,e)}for(const [x,z] of FUORI){add(x,z,.6,.4);for(const s of [-1,1])add(x+s*.8,z,.2,.2)}for(const [x,z] of STUFE)add(x,z,.25,.25)
 add(-26.6,37.4,.35,.35);add(-41,24,.5,1.8);add(-41,14,.35,.7);for(const [x,z] of PUB.lamps)add(x,z,.2,.2);for(const [x,z] of PUB.plants)add(x,z,.3,.3)
}
