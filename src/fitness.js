// Fitness Center: palestra a due piani con parcheggio e area all'aperto. Solo misure, ostacoli, posti e azioni.
// La grafica è in fitcenter.js (fuori) e salafit.js (dentro), le macchine in macchine.js, i movimenti in esercizi.js. Coordinate locali: X lungo la strada, Z verso la strada.
import {edificio} from './livelli.js'
const D=124,H=Math.PI/2,PI=Math.PI
/** sala: vetrata a Z 5,9, fondo -17,4, X da -15 a 15, alta 8,6; il soppalco occupa X da 9,6 a 15 a quota 4,2 */
export const F={fronte:5.6,vetro:5.9,fondo:-17.4,x0:-15,x1:15,porta:-.9,alto:8.6,palco:9.6,quota:4.2}
/** colonne d'acciaio in facciata e vetrate [x0,x1] */
export const COLONNE=[-15.4,-9.6,3,15.4],VETRI=[[-15.1,-9.9],[-9.3,-4.7],[3.3,15.1]],SETTI=[[-4.7,-3],[1.2,2.7]]
export const FITNESS={kind:'fitness',road:-2,dir:-1,z:434,sx:-2*D,u:-2*D-D/2,gates:[[-38,-28],[26,36]],
 lamps:[[-24.4,24],[2,31.2],[24.4,24],[-41,2],[40,-6]],palms:[],
 plants:[
  [-19.4,13.6,2,.62,.42],[38,16,2,.72,.42],[-41.6,18,1,.7,.42],[19,41,2,.6,.42],[-4,41,2,.66,.42],
  ...[-22,-16,-10,2,8,14,22].map((x,i)=>[x,40.4+i%2,4,.36+i%4*.06,.42]),...[-34,-24,-14,-4,8,28].map((z,i)=>[-42.8,z,i%2?1:2,.58+i%3*.08,.4]),...[-30,-18,0,10,26].map((z,i)=>[42.8,z,i%2?2:1,.56+i%3*.08,.4]),...[-34,-20,-6,8,22,36].map((x,i)=>[x,-42.8,i%2?1:2,.66+i%3*.08,.3])]}
export const AIUOLE=[[-17.8,12.6,8.4,3.6],[2.6,13.1,3.6,2.4],[9.2,7.5,12.4,1.5],[-10.6,7.5,9.4,1.5],[0,40.8,48,4.6],[40.8,18,4.6,12],[-42.6,0,2.8,72],[42.7,-8,2.6,40]]
/** ciuffi di graminacee [X, Z, larghezza, profondità, quanti] */
export const CIUFFI=[[-17.8,12.6,7,2.2,15],[2.6,13.1,2.6,1.3,7],[9.2,7.5,11.4,.6,17],[-10.6,7.5,8.6,.6,13],[0,39.6,44,.8,26]]
export const FILE={davanti:[4.6,31.8,14.6],mezzo:[-21,20,36.2]},PASSO=2.72
/** auto in sosta [modello, colore, X, Z, giro] */
export const SOSTE=[['urus',0x5a5f63,-24.8,13.4,90],['m3gtr',0x3a3f46,8.7,17.4,180],['sc300',0xb9bdc0,19.6,17.3,180],['gtr',0x22262b,-13.4,33.4,0],['r34',0xa9adb2,2.9,33.5,0]]
/** area all'aperto col prato sintetico, recinto e sbarre */
export const CAMPO={x0:16.2,x1:31,z0:-14.5,z1:6.6,varco:18.2,sbarre:[[20.6,.6],[20.6,-3],[25.4,-6.4],[25.4,-8.1]],alta:2.32}
/** pali delle sbarre [X, Z, altezza] e dissuasori */
export const PALI=[...[19.2,22].flatMap(x=>[2.3,-1.1,-5].map(z=>[x,z,2.95])),...[24,26.8].flatMap(x=>[-5,-9.2].map(z=>[x,z,2.95]))]
export const PALETTI=[[-12.2,13.9],[-8.9,13.9],[-5.6,13.9],[-2.3,13.9],[.2,13.9]]
/** macchine: [tipo, X, Z, giro, livello, 1 = nella sala corsi, si vede e basta]. Giro 0 = chi si allena guarda −Z (o +Z per quelle con lo schienale) */
const T=[3.6,4.74,5.88,7.02,8.16]
export const MACCHINE=[
 ...[3.9,1.9].flatMap(z=>[11,12.5,14].map(x=>['bici',x,z,PI,0,1])),
 ...T.map(x=>['tapis',x,4.15,PI]),['scala',-5.4,4.4,PI],['scala',-6.7,4.4,PI],['bici',-7.95,4.5,PI],['ellittica',-9.2,4.4,PI],['ellittica',-10.4,4.4,PI],['ellittica',-11.6,4.4,PI],
 ['pressa',1.7,-.7,0],['legext',4.5,-.7,0],['lat',7.1,-.7,0],['lat',1.7,-3.7,PI],['pressa',4.3,-3.7,PI],['legext',6.9,-3.7,PI],
 ['cavi',4.7,-7.1,PI],['rack',-6.9,-12.1,0],['rack',-3.3,-12.1,0],
 ['panca',-6.6,-8.4,0],['panca',-4.4,-8.4,0],['panca',-2.2,-8.4,0],['panca',11.1,-6.6,H],['panca',11.1,-8.6,H],
 ['manubri',-4.9,-16.3,0],['manubri',-1.3,-16.3,0],['manubri',14.3,-15.6,-H],['slitta',-12,-6.4,0],['kettlebell',-14.45,-6.3,H],['kettlebell',-14.45,-8.7,H],['wallball',-14.5,-11.2,H],['wallball',-14.5,-13.1,H],
 ['ellittica',11.6,-13.2,H,1],['ellittica',11.6,-11.8,H,1],...[-9.8,-8.4,-7,-5.6,-4.2].map(z=>['bici',11.5,z,H,1]),...[-2,-.8,.4,1.6].map(z=>['tapis',11.7,z,H,1]),
 ['pressa',7.7,-7.2,PI],['legext',1.7,-7.2,PI],['rack',.3,-12.1,0],['panca',3.2,-11.2,0],['panca',5.4,-11.2,0],['manubri',6.2,-14.8,0]]
/** esercizi disponibili: nome del movimento, etichetta, dove si arriva a prendere la macchina (in coordinate della macchina) */
const USO={tapis:['tapis','Corri sul tapis roulant',0,1.45],scala:['scala','Sali sulla scala mobile',0,1.15],ellittica:['ellittica','Usa l’ellittica',0,1.2],bici:['bici','Pedala sulla spin bike',.62,.5],pressa:['pressa','Chest press',.75,.6],legext:['legext','Leg extension',.75,.5],lat:['lat','Lat machine',.8,.45],cavi:['cavi','Croci ai cavi',0,1.6],rack:['rack','Squat al rack',0,1.75],panca:['spinte','Panca con manubri',.75,.1],manubri:['curl','Prendi i manubri',0,1.15],slitta:['slitta','Spingi la slitta',0,1.3],kettlebell:['swing','Slanci con la ghiria',0,1.15]}
/** tappetini a terra [X, Z, giro] per gli addominali e sbarre fuori per le trazioni */
export const TAPPETI=[[13.1,-6.1,0],[13.1,-8.6,0],[13.1,-11.1,0]],BANCONE={x:-6.3,z:-1.4,l:4.2},FONDALE={x:-9,z0:-3.6,z1:.9}
/** punto della macchina n in coordinate del lotto */
export const puntoM=(n,x,z)=>{const [,X,Z,a]=MACCHINE[n],s=Math.sin(a),c=Math.cos(a);return [X+x*c+z*s,Z-x*s+z*c]}
const k=(X,Z,o)=>({d:F.fronte-Z,w:-X,...o}),q=(X,Z,f,m,s,mac)=>[F.fronte-Z,-X,f,m,s,null,mac]
const m=(tipo,n=0)=>MACCHINE.map((v,i)=>v[0]===tipo?i:-1).filter(i=>i>=0)[n]
const inUso=[[1,'female_adult_15'],[2,'male_adult_17'],[4,'female_adult_09'],[m('tapis',1),'female_adult_08'],[m('tapis',3),'sports_male_03'],[m('scala',0),'female_adult_03'],[m('ellittica',1),'male_adult_10'],[m('lat',1),'male_adult_14'],[m('pressa',1),'female_adult_17'],[m('rack',1),'male_adult_02'],[m('bici',8),'female_adult_05'],[m('bici',10),'male_adult_06'],[m('tapis',6),'female_adult_01']]
const presi=new Set(inUso.map(v=>v[0]))
export const SALAF={luce:0xf3f3ff,face:62-F.fronte,depth:23,half:15,z:FITNESS.z,porta:-F.porta,sosta:8,counter:[F.fronte-BANCONE.z,-BANCONE.x,BANCONE.l],cassiere:[F.fronte+.6,7.5,'-'],clerk:'female_adult_14',
 people:[q(-7.5,-2.6,'-','male_adult_05',2),q(-1.6,-7.2,'F','male_adult_20',0),q(9.2,-5.2,'-','female_adult_11',0),q(-11.2,-1.6,'P','male_adult_08',0),...inUso.map(([n,p])=>q(MACCHINE[n][1],MACCHINE[n][2],'P',p,0,n))],
 spots:[...MACCHINE.flatMap(([tipo,,,,lv,chiusa],n)=>{const u=USO[tipo];if(!u||chiusa||presi.has(n))return [];const [X,Z]=puntoM(n,u[2],u[3]);return [k(X,Z,{act:'train',move:u[0],mac:n,lv:lv||0,label:u[1]})]}),
  ...TAPPETI.map(([X,Z,a],i)=>k(X-.8,Z,{act:'train',move:'crunch',tappeto:i,lv:0,label:'Addominali sul tappetino'})),
  k(-5.2,-.9,{act:'store',desk:'fitness',lv:0,label:'Bar della palestra'}),k(-5.2,-2.4,{act:'tessera',lv:0,label:'Abbonamento'})]}
export const TESSERA=500
/** sbarre all'aperto: punto in città dove ci si appende */
export const FUORI=CAMPO.sbarre.map(([X,Z],i)=>({x:FITNESS.u+Z,z:FITNESS.z-X,act:'train',move:'trazioni',mac:MACCHINE.length+i,label:'Trazioni alla sbarra'}))
// ---- piani: soppalco e scala lungo il fondo ----
export const SCALE={x0:2.6,x1:9.6,z0:-17.3,z1:-15.7}
const P=FITNESS,cx=X=>P.z-X,cz=Z=>P.u+Z // dir −1: x di città = u+Z, z di città = z−X
edificio({x0:cz(F.fondo)-.2,x1:cz(F.vetro),z0:cx(F.x1)-.2,z1:cx(F.x0)+.2,
 piani:[[cz(F.fondo)-.2,cz(F.vetro),cx(F.x1)-.2,cx(F.palco),.28+F.quota]],
 rampe:[[cz(SCALE.z0),cz(SCALE.z1),cx(SCALE.x1),cx(SCALE.x0),.28+F.quota,.28,'z',24]]})
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
const INGOMBRO={tapis:[.44,1],scala:[.42,.75],ellittica:[.36,.85],bici:[.3,.6],pressa:[.5,.85],legext:[.62,.7],lat:[.5,.85],cavi:[1.85,.5],rack:[.85,.95],panca:[.26,.62],manubri:[1.5,.42],kettlebell:[1.1,.2],wallball:[.85,.35]}
const stalli=(x0,x1)=>{const n=Math.floor((x1-x0)/PASSO+.01);return [...Array(n)].map((_,i)=>x0+(i+.5)*PASSO)}
export const STALLI={davanti:stalli(FILE.davanti[0],FILE.davanti[1]),mezzo:stalli(FILE.mezzo[0],FILE.mezzo[1])}
export function fitnessSolids(add){
 const T='foot',a=F.porta-.95,b=F.porta+.95
 // muri: facciata con la porta, fianchi, fondo, blocchi di cemento
 add((-15.7+a)/2,5.95,(a+15.7)/2,.16);add((b+15.7)/2,5.95,(15.7-b)/2,.16);add(F.porta,5.95,.95,.16,'car');add(-15.3,-5.7,.28,11.9,T);add(15.35,-5.7,.33,11.9,T);add(0,-17.75,15.6,.32,T);add(0,-6,15.4,12,'car');add(-19,-6.7,3.4,11.2);add(0,-19.4,22.4,1.6);add(17.4,-16.4,2,1.9)
 for(const [x,z] of [[-3.85,5.7],[1.95,5.7]])add(x,z,.85,.35,T)
 // blocco centrale con gli spogliatoi, colonne del soppalco, scala
 add(12.35,1,2.75,4.7,T,0);for(const z of [-12.2,-4.2])add(9.75,z,.2,.2,T,0)
 const S=SCALE;add((S.x0+S.x1)/2,S.z1+.04,(S.x1-S.x0)/2,.07,T);add(S.x1-.35,(S.z0+S.z1)/2,.3,(S.z1-S.z0)/2,T,0)
 // ringhiera del soppalco, aperta davanti alla scala
 add(9.68,(S.z1+5.8)/2,.08,(5.8-S.z1)/2,T,1);add(12.3,5.6,2.8,.12,T,1)
 for(const [tipo,X,Z,g,lv,chiusa] of MACCHINE){const q=INGOMBRO[tipo];if(!q||chiusa)continue;const t=Math.abs(Math.sin(g))>.7;add(X,Z,t?q[1]:q[0],t?q[0]:q[1],T,lv||0)}
 // reception e fondale, ristoro
 add(BANCONE.x,BANCONE.z,.4,BANCONE.l/2,T);add(FONDALE.x,(FONDALE.z0+FONDALE.z1)/2,.3,(FONDALE.z1-FONDALE.z0)/2,T);add(-14.45,-1.3,.5,2.5,T);add(-11.9,-.3,.4,.4,T)
 add(-14,2.6,.45,.45,T);add(8.95,1.2,.25,.25,T,0)
 // area all'aperto
 const C=CAMPO;add((C.varco+C.x1)/2,C.z1,(C.x1-C.varco)/2,.07);add(C.x0,6.25,.07,.4);add(C.x1,(C.z0+C.z1)/2,.07,(C.z1-C.z0)/2);add((C.x0+C.x1)/2+1.6,C.z0,(C.x1-C.x0)/2-1.6,.07)
 for(const [x,z] of PALI)add(x,z,.08,.08,T);add(17,.4,.4,1.45,T);add(17,-5.6,.42,.86,T);add(25.25,1.5,.45,1,T);add(28.8,-2.2,.35,.65,T)
 // fuori: aiuole, dissuasori, rastrelliere, cestino, tastiera, lampioni, auto in sosta
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2);for(const [x,z] of PALETTI)add(x,z,.12,.12);for(let i=0;i<4;i++)add(-12.6+i*1.1,9.7,.06,.42);add(2.4,7,.34,.34);add(-3.1,7.1,.12,.12)
 for(const [x,z] of FITNESS.lamps)add(x,z,.22,.22)
 for(const [,,x,z,g] of SOSTE){const t=g*PI/180,c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t));for(const u of [-1.35,0,1.35])add(x+Math.sin(t)*u,z+Math.cos(t)*u,.9*c+.5*s,.9*s+.5*c)}
}
