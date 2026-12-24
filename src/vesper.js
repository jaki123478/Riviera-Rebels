// Maison Vesper, albergo sul mare: hall, bar, soppalco, spa con sauna, piscina a sfioro e attico. Solo misure, ostacoli, persone e azioni.
// La grafica è in vesperdentro.js (dentro e piscina) e vesperesterno.js (edificio), gli arredi in arredovesper.js. X lungo la strada, Z verso il mare.
import {lotto,metro,quote,H} from './stanze.js'
/** hall: lati X0..X1, fondo Z0, vetrata Z1, soffitto TOP; soppalco a SOP; terrazza della piscina a DK; attico a AT */
export const X0=-30,X1=14,Z0=-22,Z1=4,TOP=7.2,SOP=4,DK=1,AT=18.4,PORTA=-12
export const VESPER=lotto('vesper',0,-1,-682,{gates:[[-16,-6]],
 lamps:[[-38,38],[10.6,38]],
 palms:[[-34,33,1.05],[-24,36.5,.95],[9.4,27,1],[8.6,14.6,.94],[15.9,15.7,.9,1.35],[40.9,-7,.92,1.35],[41,20.6,.88,1.35],[24,36,1.05],[36,38.6,.98]],
 plants:[[-31,18,4,.7,.36],[-26,24,4,.62,.36],[-37.6,12,4,.66,.36],[2,20,4,.6,.36],[30,30,4,.66,.36],[18,31,4,.6,.36]]})
/** scala sospesa, ascensore, soppalco, porte sul lato destro [centro, metà larghezza] */
export const SCALA={x0:-10.4,x1:-4.4,z0:-21,z1:-19.6},ASC={x:-17,z:-21.5,w:1.5},SU={x0:-4.4,z1:-14.6},MARE=[-6,1.5],SPAP=[-18,.95]
export const BANCO=[-26.8,-12],BAR=[5.5,-19.6],SGAB=[3.6,4.75,6.25,7.4],FUOCO=[-29.35,-1.6]
/** salotti della hall [x,z,divani 1 o 2,poltrone: angoli in quarti di giro] */
export const SALOTTI=[[-22.6,-1.8,2,[1,3]],[-3.2,-3.4,1,[0,1,3]],[-3.2,-11,2,[1,3]],[6.6,-1.6,0,[0,1,2,3]],[7.4,-9.6,0,[0,1,2,3]]]
/** piscina, passerella, salotto del fuoco, scalette [x0,x1,z0,z1], bracieri, gazebi, lettini, ombrelloni */
export const VASCA={x0:20,x1:37,z0:-3,z1:22},PONTE=[27.6,29.4,-3,6.6],BUCA=[28.5,9],GRADINI=[20.4,23.4,-3,0],SCENDE=[15.4,18.4,22,24],SALE=[14.6,16.6,-7.5,-4.5]
export const BRACI=[20.5,36.5].flatMap(x=>[3.4,10,16.6].map(z=>[x,z])),GAZEBI=[.4,4.6,8.8,13],LETTI=[-1,1.2,4.4,6.6,9.8,12,15.2,17.4],OMBRE=[.1,5.5,10.9,16.3]
/** terrazza davanti alla spa: tavoli bassi con poltrone */
export const PRANZO=[[20.5,-8.6],[27,-8.6],[33.5,-8.6]]
/** spa: pareti, sauna, idromassaggio, chaise longue */
export const SPA={x0:14.4,x1:39.6,z0:-28,z1:-14.4,h:3.4},SAUNA={x:29.4,z:-23.2,porta:-20.4,centro:[34.6,-17.3],stufa:[38.4,-15.6]},IDRO=[23.6,-24.4,1.9],CHAISE=[18.4,20.8,23.2,25.6]
/** attico: stanza e terrazza, ascensore in comune con la hall */
export const SUITE={x0:-26,x1:-2,z0:-22,z1:-8.6,zt:-3.35,h:3.3},LETTO=[-10.4,-20.5],BAGNO={x:-6.4,z:-16.6},DIVANO=[-17.4,-12.6],VPOOL=[-10,-2,-7.2,-3.6]
export const LISTINO_BAR=[['Vesper Martini (analcolico)',60,20],['Spritz della casa',45,16],['Champagne Riserva 07',220,30],['Espresso',12,8],['Club sandwich',70,55,1],['Tagliere mediterraneo',110,80],['Ostriche e limone',160,70],['Tiramisù al pistacchio',50,35,1]]
export const CENTRO=(X0+X1)/2
const m=metro(VESPER,Z1,CENTRO),{k,q,siedi}=m,s=metro(VESPER,SPA.z1,(SPA.x0+SPA.x1)/2),S=.47,B=.78
const lettino=(M,X,Z,f,o)=>M.k(X+(f==='+'?1:f==='-'?-1:0)*0,Z,{act:'lettino',label:'Sdraiati al sole',on:[X,Z,f],...o})
/** il padrone di casa, gli ospiti, chi lavora */
export const SALAV=m.stanza({depth:Z1-Z0,half:(X1-X0)/2,porta:VESPER.dir*(PORTA-CENTRO),sosta:8,lampada:6.2,luce:0xffd9a4,forza:46,luci:[[-6,-5,3.6],[-6,-5,3.6],[5,-16,6],[-13,-14,AT+2.6]],
 counter:m.banco(BANCO[0],BANCO[1],4.4),cassiere:[Z1-BANCO[1]+.9,VESPER.dir*(-28.1-CENTRO),VESPER.dir>0?'+':'-'],clerk:'business_male_02',
 people:[q(-28.1,-10.9,'+','business_female_01'),q(5.5,-20.55,'P','male_adult_12'),
  q(3.6,-18.75,'F','female_adult_03',B),q(7.4,-18.75,'F','male_adult_15',B),
  q(-23.6,-3.55,'P','female_adult_11',S),q(-22.2,-3.6,'P','male_adult_07',S),q(-20.4,-1.8,'-','business_male_04',S),
  q(-3.2,-5.2,'P','female_adult_13',S),q(-1,-3.4,'-','male_adult_03',S),q(-4.6,-12.6,'P','male_adult_09',S),q(-2.3,-9.2,'F','female_adult_14',S),
  q(6.6,-3.6,'P','female_adult_06',S),q(6.6,.4,'F','male_adult_18',S),q(9.4,-9.6,'-','female_adult_17',S),
  q(8.2,-17.2,'P','male_adult_05',S,SOP),q(10.2,-15.6,'F','female_adult_09',S,SOP),
  // sulla terrazza della piscina
  q(26.32,9.4,'+','female_adult_12',S,DK-.46),q(30.7,8.6,'-','male_adult_10',S,DK-.46),
  q(20.5,-10.6,'P','male_adult_16',S,DK),q(18.5,-8.6,'+','female_adult_02',S,DK),q(35.5,-8.6,'-','female_adult_08',S,DK),
  q(39.4,4.4,'P','female_party_01',.44,DK),q(39.6,12,'F','male_adult_01',.44,DK)],
 giri:[m.giro('business_male_03',1.1,[-24.6,-15.6],[-16,-15.6],[-15.4,-6],[-15.8,1.6,4,'P'],[-15.4,-6],[-24.4,-7,3,'-']),
  m.giro('female_adult_07',1.05,[1,-17.4],[1,-6.6],[-6.6,-7],[2.6,-7,3,'+'],[1,-13],[2.4,-17.4,3,'F'])],
 spots:[...[-13.2,-10.8].map(z=>k(-25.6,z,{act:'store',desk:'hotel',label:'Reception'})),k(5.5,-18.3,{act:'store',desk:'vesperbar',label:'Ordina al bar'}),
  k(ASC.x,-20.6,{act:'ascensore',quota:AT,nome:'THE VESPER PENTHOUSE',camera:1,label:'Ascensore · attico',lv:0}),k(ASC.x,-20.6,{act:'ascensore',quota:0,nome:'HALL',label:'Ascensore · hall',lv:3}),
  siedi(4.75,-18.75,'F',{lv:0,dz:.75,alto:B}),siedi(-24.8,-1.8,'+',{lv:0,dx:.9}),siedi(-5.4,-3.4,'+',{lv:0,dx:.9}),siedi(-1,-11,'-',{lv:0,dx:-.9}),siedi(4.4,-1.6,'+',{lv:0,dx:.9}),siedi(7.4,-11.8,'P',{lv:0,dz:.9}),siedi(6.2,-17.2,'P',{lv:2,dz:.8}),
  k(LETTO[0]+1.7,LETTO[1]+.4,{act:'letto',camera:1,label:'Dormi nella suite',on:[LETTO[0],LETTO[1]+.75,'P'],lv:3}),siedi(DIVANO[0],DIVANO[1]-1.85,'P',{lv:3,dz:.8}),siedi(-22.2,-5.1,'+',{lv:3,dx:.8}),k(-24.7,-15.4,{act:'snack',label:'Minibar della suite',lv:3}),k(-4.7,-19.6,{act:'doccia',label:'Rinfrescati',lv:3})],
 aperto:[siedi(27,11,'F',{lv:1,dz:-.95,dx:.4,label:'Siediti accanto al fuoco'}),siedi(22.5,-8.6,'-',{lv:1,dx:-.2,dz:.95}),
  ...[2,3,6].map(i=>lettino(m,40.1,LETTI[i],'-',{lv:1,...{}})),...[1,2].map(i=>k(18.6,GAZEBI[i],{act:'lettino',piano:1,label:'Sdraiati nel gazebo',lv:1,on:[17.3,GAZEBI[i],'+'],alto:.5}))]})
export const SALASPA=s.stanza({depth:SPA.z1-SPA.z0,half:(SPA.x1-SPA.x0)/2,porta:0,sosta:8,lampada:2.8,luce:0xffc890,forza:20,luci:[[23,-20,2.8]],interna:1,ingresso:s.k(0,0,{on:[12.4,SPAP[0],'+']}).on,
 people:[s.q(16.4,-24.9,'P','female_adult_15'),s.q(20.8,-16.9,'P','male_adult_14',S),s.q(36.2,-19.9,'P','female_adult_04',S)],
 spots:[...[0,2,3].map(i=>s.k(CHAISE[i]+.75,-17.6,{act:'lettino',label:'Rilassati',on:[CHAISE[i],-16.3,'P']})),s.k(33.4,-18.7,{act:'sauna',label:'Fai la sauna',on:[33.2,-19.95,'P']}),s.k(17.4,-23.4,{act:'fonte',label:'Tisana della spa',dice:'TISANA CALDA · SALUTE +5'}),s.k(IDRO[0],IDRO[1]+2.5,{act:'idro',label:'Idromassaggio',on:[IDRO[0],IDRO[1]+1.1,'F']})]})
/** piani: soppalco, terrazza della piscina attorno alla vasca, passerella, salotto del fuoco, attico */
const V=VASCA,ZR=-14
quote(VESPER,{box:[-31,42.6,-28.4,24.4],soglia:[.5,2.5,10],
 piani:[[SU.x0,X1,Z0,SU.z1,SOP,.45],[14.6,42.4,ZR,SALE[2],DK],[SALE[1],42.4,SALE[2],SALE[3],DK],[14.6,42.4,SALE[3],V.z0,DK],[14.6,V.x0,V.z0,V.z1,DK],[V.x1,42.4,V.z0,V.z1,DK],[...PONTE,DK],[BUCA[0]-2.1,BUCA[0]+2.1,PONTE[3],BUCA[1]+2.2,DK-.46],[SUITE.x0,SUITE.x1,SUITE.z0,SUITE.zt,AT,.5]],
 rampe:[[SCALA.x0,SCALA.x1,SCALA.z0,SCALA.z1,0,SOP,'x',24],[...SALE,0,DK,'x',6],[...GRADINI,DK,0,'z',6],[...SCENDE,DK,0,'z',6]]})
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
/** giardino: siepi [X,Z,larghezza,profondità,altezza], gruppi di sassi [X,Z] e paletti luminosi [X,Z]; li usano il disegno e gli ostacoli */
export const SIEPI=[[-42,22,1.25,34,1.15],[-30,39.4,18,1.15,.85],[22,39.6,36,1.4,1.05],[42.8,32,.95,17,1.17],[-18.2,33.3,.83,10.5,.56],[-3.8,31.6,.83,9,.56],[10.9,13,1.05,15,.71],[-35.6,12,1.2,12,.72]]
export const SASSI=[[-36,24],[-27,31],[5,30],[31,32],[10,7],[-38,35]]
export const PALETTI=[...[-16.75,-5.25].flatMap(x=>[27.2,31.5,35.8,40.1].map(z=>[x,z])),...[.18,.52,.86,2.28,2.62,2.96].map(a=>[-12+19.65*Math.cos(a),15+11.95*Math.sin(a)])]
export function vesperSolids(add){
 const F='foot',b=(x0,x1,z0,z1,c=F,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c,lv),tutti=(...a)=>{for(const l of [0,1,2])b(...a,F,l)}
 // edificio e terrazza per le auto, muro di cinta con il cancello
 for(const [x,z,w,d] of SIEPI)add(x,z,w/2,d/2);for(const [x,z] of SASSI)add(x+1,z+.9,1.25,1.1);for(const [x,z] of PALETTI)add(x,z,.12,.12)
 b(-40,40,-42,Z1,'car');b(14,42.4,Z1,24,'car');b(-44,-16.8,42.6,43.4);b(-5.2,44,42.6,43.4);add(-3.6,40,1.3,1.3)
 // muri della hall: davanti la vetrata con la porta, a destra la porta della terrazza e quella della spa
 b(-40,X0,-42,Z1);b(-40,40,-42,SPA.z0);tutti(X0,X1,SPA.z0,Z0);tutti(X0,PORTA-1.5,Z1-.15,Z1+.15);tutti(PORTA+1.5,X1+.4,Z1-.15,Z1+.15)
 for(const [a,c] of [[Z0,SPAP[0]-SPAP[1]],[SPAP[0]+SPAP[1],MARE[0]-MARE[1]],[MARE[0]+MARE[1],Z1]])for(const l of [0,1])b(X1-.05,X1+.45,a,c,F,l);b(X1-.1,X1+.45,Z0,SU.z1,F,2)
 for(const x of [-30,-18,-6,6])b(x-.4,x+.4,Z1-.75,Z1,F,0)
 // reception, camino, bar, scala, soppalco
 b(-27.3,-26.3,-14.3,-9.7,F,0);b(-30,-28.9,-15,-9,F,0);b(-30,-28.7,-3.6,.4,F,0);b(3,8,-20.05,-19.15,F,0);b(3,8,Z0,-20.9,F,0);for(const x of SGAB)add(x,-18.75,.2,.2,F,0)
 b(-8.6,SCALA.x1,SCALA.z0,SCALA.z1,F,0);for(const l of [0,1,2])b(SCALA.x0+.5,SCALA.x1,SCALA.z1,SCALA.z1+.08,F,l);for(const l of [1,2])b(SCALA.x0-.1,SCALA.x1,SCALA.z0-.1,SCALA.z0,F,l);b(SU.x0-.05,SU.x0+.05,SCALA.z1,SU.z1,F,2);b(SU.x0,X1,SU.z1-.05,SU.z1+.05,F,2);b(4.8,9.6,-17.7,-16.7,F,2);b(SU.x0+.4,X1,Z0,Z0+.5,F,2);b(-19,-15,Z0,-21.4,F,0)
 // salotti
 for(const [x,z,d,p] of SALOTTI){add(x,z,.45,.45,F,0);if(d)b(x-1.7,x+1.7,z-2.45,z-1.45,F,0);if(d>1)b(x-1.7,x+1.7,z+1.45,z+2.45,F,0);for(const r of p){const a=r*H;add(x-Math.sin(a)*2.2,z-Math.cos(a)*2.2,.42,.42,F,0)}}
 for(const [x,z] of [[-28.6,2.6],[-16.6,2.7],[-7.2,2.7],[12.8,2.8],[-28.8,-20.6],[-20.6,-20.8],[1.4,-21]])add(x,z,.4,.4,F,0)
 // terrazza: chi sta in basso (o in acqua) trova i bordi, chi sta sopra i parapetti
 b(14.6,42.4,ZR,SALE[2],F,0);b(SALE[1]+.4,42.4,SALE[2],SALE[3],F,0);b(14.6,42.4,SALE[3],V.z0,F,0);b(14.6,V.x0,V.z0,V.z1,F,0);b(V.x1,42.4,V.z0,V.z1,F,0);b(V.x0,V.x1,V.z1-.1,V.z1+1.3,F,0)
 b(PONTE[0],PONTE[1],PONTE[2],PONTE[3],F,0);b(BUCA[0]-2.7,BUCA[0]+2.7,BUCA[1]-2.4,BUCA[1]+2.7,F,0)
 b(14.4,14.65,Z1,V.z1,F,1);b(42.25,42.5,ZR,V.z1,F,1);b(14.6,42.4,ZR-.3,ZR+.1,F,1);b(V.x1,42.4,V.z1-.1,V.z1+.1,F,1);b(14.6,SCENDE[0],V.z1-.1,V.z1+.1,F,1);b(SCENDE[1],V.x0,V.z1-.1,V.z1+.1,F,1)
 for(const l of [0,1]){for(const x of [SCENDE[0],SCENDE[1]])b(x-.06,x+.06,V.z1,SCENDE[3],F,l);for(const [x,z] of BRACI)add(x,z,.45,.45,F,l)}for(const z of [SALE[2],SALE[3]])b(SALE[0],SALE[1],z-.05,z+.05,F,1)
 b(PONTE[1],PONTE[1]+.05,PONTE[2]+.4,PONTE[3]-.2,F,1);b(PONTE[0]-.05,PONTE[0],PONTE[2]+.4,PONTE[3]-.2,F,1);add(BUCA[0],BUCA[1],.65,.65,F,1);b(BUCA[0]-2.75,BUCA[0]-1.85,BUCA[1]-1.7,BUCA[1]+2.3,F,1);b(BUCA[0]+1.85,BUCA[0]+2.75,BUCA[1]-1.7,BUCA[1]+2.3,F,1);b(BUCA[0]-1.85,BUCA[0]+1.85,BUCA[1]+1.75,BUCA[1]+2.7,F,1)
 for(const z of GAZEBI)b(15.1,18.1,z-1.5,z+1.5,F,1);for(const z of LETTI)b(39,41.3,z-.42,z+.42,F,1);for(const z of OMBRE)add(41.4,z,.2,.2,F,1);for(const [x,z] of PRANZO){add(x,z,.45,.45,F,1);for(const [a,c] of [[-2,0],[2,0],[0,-2]])add(x+a,z+c,.4,.4,F,1)}
 // spa
 const P=SPA,A=SAUNA;b(P.x0-.4,P.x0,P.z0,SPAP[0]-SPAP[1]);b(P.x0-.4,P.x0,SPAP[0]+SPAP[1],P.z1);b(P.x0-.4,40,P.z1,P.z1+.4,F,0);b(P.x1,40,P.z0,P.z1);b(A.x-.1,A.x+.1,A.z,A.porta-.6,F,0);b(A.x-.1,A.x+.1,A.porta+.6,P.z1,F,0);b(A.x,P.x1,P.z0,A.z,F,0)
 b(31.6,37.6,-21.6,-19.75,F,0);add(A.stufa[0],A.stufa[1],.55,.45,F,0);add(IDRO[0],IDRO[1],1.75,1.75,F,0);for(const x of CHAISE)b(x-.4,x+.4,-18.1,-15.9,F,0);b(15.4,17.5,-25.6,-24.2,F,0);b(27.2,A.x,-27.9,-26.6,F,0)
 // attico
 const U=SUITE;b(U.x0-.2,U.x0,U.z0,U.zt,F,3);b(U.x1,U.x1+.2,U.z0,U.zt,F,3);b(U.x0,U.x1,U.zt-.1,U.zt+.1,F,3);b(U.x0,U.x1,U.z0-.2,U.z0+.25,F,3);b(U.x0,-19.4,U.z1-.08,U.z1+.08,F,3);b(-14.6,U.x1,U.z1-.08,U.z1+.08,F,3)
 b(LETTO[0]-1.85,LETTO[0]+1.1,-22,LETTO[1]+1.15,F,3);b(BAGNO.x-.06,BAGNO.x+.06,U.z0,-18.6,F,3);b(BAGNO.x,U.x1,BAGNO.z-.06,BAGNO.z+.06,F,3);b(-3,U.x1,-15.8,-9.6,F,3);b(DIVANO[0]-1.8,DIVANO[0]+1.8,DIVANO[1]-2.4,DIVANO[1]-1.5,F,3);add(DIVANO[0],DIVANO[1],.5,.5,F,3);for(const a of [-2.2,2.2])add(DIVANO[0]+a,DIVANO[1],.42,.42,F,3)
 b(-26,-25.2,-17,-13.8,F,3);b(VPOOL[0],VPOOL[1],VPOOL[2],VPOOL[3]+.4,F,3);add(-12,-10.2,1.05,1.05,F,0);add(-20.6,-5.1,.5,.5,F,3);b(-24,-22.6,-6.3,-3.9,F,3);b(-4.6,-2.4,-21.8,-21,F,3);add(-2.95,-18.2,.55,.9,F,3)
 for(const [x,z] of VESPER.lamps)add(x,z,.2,.2)
}
