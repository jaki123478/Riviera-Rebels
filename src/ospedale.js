// Ospedale San Nicola: accettazione, sala d'attesa, box del pronto soccorso, degenza, ambulatorio. Solo misure, ostacoli, persone e azioni.
// La grafica è in sannicola.js (fuori) e salaospedale.js (dentro), gli arredi in corsia.js. Coordinate locali: X lungo la strada, Z verso la strada.
const D=124,H=Math.PI/2,PI=Math.PI
/** piano terra: vetrata a Z 6, fondo a Z −20, X da −17 a 11, controsoffitto a 3,3 m */
export const O={fronte:5.7,vetro:6,fondo:-20,x0:-17,x1:11,porta:0,alto:3.3,pil:4.2,reparto:-3.4,muro:-8}
export const OSPEDALE={kind:'ospedale',road:-1,dir:-1,z:-434,sx:-D,u:-D-D/2,gates:[[-30,-20],[24,36]],
 lamps:[[-21,27],[1,27],[21,28],[-40.6,6],[40.6,4]],palms:[],
 plants:[[-14,40.8,1,.62,.42],[-6,41,2,.6,.42],[3,40.8,1,.66,.42],[12,41,2,.58,.42],[-37,40.6,2,.64,.42],[-23,13,1,.6,.42],[-24,1,2,.66,.42],[-23.4,-10,1,.62,.42],
  ...[-30,-18,-6,6,18,32].map((z,i)=>[-42.8,z,i%2?1:2,.58+i%3*.08,.4]),...[-30,-18,-4,14,28].map((z,i)=>[42.8,z,i%2?2:1,.56+i%3*.08,.4]),...[-34,-20,-6,8,22,36].map((x,i)=>[x,-42.8,i%2?1:2,.66+i%3*.08,.3])]}
/** aiuole [X, Z, larghezza, profondità] e ciuffi di graminacee [X, Z, larghezza, profondità, quanti] */
export const AIUOLE=[[-2,41,36,4.4],[40.4,41,6,4.4],[-37.6,41,10,4.4],[-42.7,-2,2.8,70],[42.7,-4,2.8,66],[-23,0,5,28],[-12.6,8.6,8.4,1.5]]
export const CIUFFI=[[-2,40.2,34,1.2,28],[-37.6,40.2,8.6,1.2,7],[-23,4,3.6,10,16],[-23,-9,3.6,7,12],[-12.6,8.6,7.4,.6,12]]
export const PASSO=2.72,FILE={davanti:[-18,9.2,16.6],mezzo:[-18,19,37.2]}
const stalli=(x0,x1)=>[...Array(Math.floor((x1-x0)/PASSO+.01))].map((_,i)=>x0+(i+.5)*PASSO)
export const STALLI={davanti:stalli(-18,9.2),mezzo:stalli(-18,19)}
/** auto in sosta [modello, colore, X, Z, giro] e ambulanze [X, Z, giro] sotto al portico */
export const SOSTE=[['sc300',0x9da3a8,STALLI.davanti[7],19.4,0],['miata',0x2f4a6b,STALLI.davanti[2],19.3,180],['urus',0x2a2d31,STALLI.mezzo[1],34.2,180],['gtr',0xcfd0cc,STALLI.mezzo[5],34.2,0],['p930',0x7a1f1f,STALLI.mezzo[10],34.3,0]]
export const AMBULANZE=[[15.4,-1.6,PI],[20.6,-2.2,PI]]
/** ala sopra al portico delle ambulanze, colonne, pensilina, insegna sulla strada */
export const ALA={x0:11.5,x1:25,z0:-20.4,z1:3.4,muro:-9.6},COLONNE=[[12.9,2.4],[18,2.4],[24.2,2.4],[24.2,-4]],PENSILINA=[[-5.6,11.2],[5.6,11.2]],TOTEM=[16.6,42]
// ---- interni ----
/** box del pronto soccorso: centro Z e codice; ogni box è largo 4,8 m, si apre verso il corridoio */
export const BOX=[[.8,'rosso'],[-4,'giallo'],[-8.8,'verde'],[-13.6,'verde']],PILASTRI=[3.2,-1.6,-6.4,-11.2,-16]
/** letti [X, Z, giro]: 4 nei box con la testa a destra, 3 in degenza con la testa a sinistra */
export const LETTI=[...BOX.map(([z])=>[9.6,z,-H]),...[-10.1,-13.4,-16.8].map(z=>[-9.1,z,H])]
export const PANCHE=[[-16.5,3.7,H],[-16.5,1.3,H],[-13.8,5.3,PI],[-11.4,5.3,PI],[-9,5.3,PI],[-11.7,-7.5,0],[-9.4,-7.5,0],[-7.1,-7.5,0],[-4.8,-7.5,0],[6.3,5.3,PI],[8.7,5.3,PI]]
/** banco dell'accettazione: tratto dritto, curva, tratto lungo il corridoio. percorso(s) = [X, Z, normale X, normale Z] */
export const BANCO={x0:-13.2,x1:-6.6,z:1.6,r:3,fine:-4.3,lungo:6.6+3*H+2.9}
export function percorso(s){const a=BANCO.x1-BANCO.x0,b=BANCO.r*H;if(s<=a)return [BANCO.x0+s,BANCO.z,0,1];if(s<=a+b){const t=(s-a)/BANCO.r;return [BANCO.x1+BANCO.r*Math.sin(t),BANCO.z-BANCO.r+BANCO.r*Math.cos(t),Math.sin(t),Math.cos(t)]}return [BANCO.x1+BANCO.r,BANCO.z-BANCO.r-(s-a-b),1,0]}
/** strisce a terra: colore e percorso */
export const STRISCE=[['#c9302c',[[.78,5.2],[.78,2.6],[1.3,1.35],[2.6,1],[4,1]]],['#e8b92e',[[.46,5.2],[.46,-1.2],[.95,-2.65],[2.3,-3],[4,-3]]],['#2f9150',[[.14,5.2],[.14,-8.2],[.6,-9.7],[2,-10.1],[4,-10.1]]],['#2f9150',[[.14,-8.2],[.14,-13.2],[.6,-14.6],[2,-14.9],[4,-14.9]]],['#3576b5',[[-.18,5.2],[-.18,-10.4],[-.7,-11.6],[-1.8,-11.9],[-3.1,-11.9]]]]
/** medicinali che si possono portare via dall'armadio */
export const FARMACI=[['Antidolorifico',25],['Kit di medicazione',40],['Antidolorifico',25]],CURA=150,VISITA=60
const k=(X,Z,o)=>({d:O.fronte-Z,w:-X,...o}),q=(X,Z,f,m,s=0)=>[O.fronte-Z,-X,f,m,s],on=(X,Z,f)=>[O.fronte-Z,-X,f]
const g=(m,v,cosa,...p)=>({m,v,cosa,p:p.map(([X,Z,s,f])=>[O.fronte-Z,-X,s,f])})
/** piedi di chi è sdraiato sul letto n e verso del corpo */
const steso=n=>{const [X,Z]=LETTI[n];return n<4?[X-.8,Z,'+']:[X+.8,Z,'-']}
const cura=n=>{const [X,Z]=LETTI[n],d=n<4?-1:1;return k(X+d*.55,Z+(n<4?1:-1)*.98,{act:'cura',on:on(...steso(n)),label:'Fatti curare · '+CURA+' CR'})}
export const SALAO={luce:0xa2a9b1,lampada:2.1,face:62-O.fronte,depth:25.5,half:17,z:OSPEDALE.z,porta:-O.porta,sosta:8,counter:[O.fronte-1.6,8.6,4],cassiere:[O.fronte+.1,8.6,'P'],clerk:'medical_female_01',
 items:[{m:'distributore',d:O.fronte-4.75,w:-10.45,f:'+'},{m:'distributore',d:O.fronte-3.75,w:-10.45,f:'+'},{m:'potted_plant_04',d:O.fronte-5,w:-4.9,f:'P',k:4},{m:'potted_plant_04',d:O.fronte-5.1,w:16.2,f:'P',k:4},{m:'potted_plant_04',d:O.fronte+4.9,w:16.3,f:'P',k:4},{m:'wall_clock',d:O.fronte+7.86,w:8.2,f:'P',y:2.62,k:1.4},{m:'korean_fire_extinguisher_01',d:O.fronte+7.8,w:13.5,f:'P'}],
 people:[q(...steso(0),'male_adult_03',3),q(...steso(2),'female_adult_08',3),q(...steso(4),'male_adult_15',3),q(...steso(6),'female_adult_11',3),
  q(9,1.72,'F','medical_female_01',2),q(-13.2,-13.05,'P','medical_male_01',.5),q(-5.1,-2.6,'-','medical_male_01',2),
  q(-16.42,3.96,'-','male_adult_06',.47),q(-11.66,5.22,'F','female_adult_15',.47),q(-9.14,-7.42,'P','male_adult_19',.47),q(-7.36,-7.42,'P','female_adult_02',.47),q(8.96,5.22,'F','male_adult_13',.47),q(-6.1,-17.6,'+','business_female_01',0)],
 giri:[
  g('male_adult_18',.27,'deambulatore',[1.75,1.6],[1.75,-6,3],[1.75,-14.8,5],[2.2,-16.8],[2.75,-15.6],[2.75,-8,4],[2.75,.4]),
  g('female_adult_05',.36,'flebo',[-1.5,-1],[-1.5,-9],[-1.5,-17,6],[-2.3,-17.6],[-2.35,-9,3],[-2.35,-1.6]),
  g('medical_female_01',1.15,null,[3,-10.05],[6.4,-9.95,6,'-'],[3,-10.05],[.8,-11.4],[-2.6,-11.9],[-6.4,-11.8,6,'+'],[-2.6,-11.9],[.8,-7]),
  g('medical_male_01',.95,null,[-.8,-5],[-.8,-18,5,'F'],[1,-18],[1,-3],[6.4,-3,7,'-'],[1,-3])],
 spots:[k(-8.6,2.98,{act:'accetta',label:'Accettazione'}),k(-2.5,4.35,{act:'numero',label:'Prendi il numero'}),cura(1),cura(3),cura(5),
  k(-13.2,-11.2,{act:'visita',label:'Parla col medico · '+VISITA+' CR'}),k(-15.6,-12.9,{act:'farmaci',label:'Ruba i medicinali'}),k(9.4,4.25,{act:'store',desk:'vending',label:'Distributore automatico'}),
  ...[[-16.42,3.4,'-'],[-13.54,5.22,'F'],[-9.26,5.22,'F'],[-11.96,-7.42,'P'],[6.04,5.22,'F']].map(([X,Z,f])=>k(X+(f==='-'?.75:0),Z+(f==='F'?-.75:f==='P'?.75:0),{act:'relax',on:on(X,Z,f),label:'Siediti e aspetta'}))]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot') */
export function ospedaleSolids(add){
 const T='foot',a=O.porta-1.4,b=O.porta+1.4,muro=(x0,x1,z0,z1)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,T)
 add((-17.5+a)/2,6,(a+17.5)/2,.16);add((b+11.5)/2,6,(11.5-b)/2,.16);add(O.porta,6,1.4,.16,'car');for(const x of [-17.25,11.25])add(x,-7,.28,13.2,T);add(-3,-20.2,14.5,.3,T);add(-3,-7.2,14.5,13.1,'car')
 // ala delle ambulanze
 add((ALA.x0+ALA.x1)/2,(ALA.z0+ALA.muro)/2,(ALA.x1-ALA.x0)/2,(ALA.muro-ALA.z0)/2);for(const [x,z] of COLONNE)add(x,z,.34,.34);for(const [x,z] of PENSILINA)add(x,z,.26,.26);for(const [x,z] of AMBULANZE)add(x,z,1.02,2.95)
 // banco dell'accettazione e zona del personale
 for(let s=.35;s<BANCO.lungo;s+=.7){const [x,z]=percorso(s);add(x,z,.55,.5,T)}muro(-13.4,-5,-4.75,-4.15);muro(-13.35,-13.1,-4.2,1.4);muro(-5,-3.1,-4.75,-4.2)
 // muri interni e box
 muro(-17,-15.35,-8.16,-7.9);muro(-14.05,O.reparto,-8.16,-7.9);muro(-10.7,-10.5,-20,-8);muro(-17,-10.6,-14.4,-14.2);muro(O.reparto-.1,O.reparto+.1,-10.85,-8);muro(O.reparto-.1,O.reparto+.1,-20,-12.95)
 for(const z of PILASTRI){muro(4.15,5.05,z-.45,z+.45);muro(5,11,z-.09,z+.09)}for(const [z] of BOX.slice(0,2))muro(4.55,4.75,z-1.98,z+.02);for(const [z] of BOX.slice(2))muro(4.6,4.8,z-.62,z+2);muro(4.5,4.7,-20,-16)
 for(const [x,z] of LETTI)add(x,z,1.08,.5,T);for(const [x,z,r] of PANCHE){const v=Math.abs(Math.sin(r))>.7;add(x,z,v?.3:1.1,v?1.1:.3,T)}
 add(10.45,4.25,.45,.95,T);add(-2.5,3.75,.24,.24,T);add(-13.2,-12.3,.82,.4,T);add(-11.3,-10.4,.36,1.1,T);add(-15.6,-13.85,.5,.27,T);add(-16.7,-9.6,.27,.35,T)
 for(const [z] of BOX){add(6.3,z-1.95,.4,.3,T);add(10.3,z+1.35,.3,.3,T);add(10.4,z-1.2,.25,.25,T)}for(const [x,z] of [[3.72,-1.6],[3.72,-11.3]])add(x,z,.4,.4,T)
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2);add(...TOTEM,.3,1.3);for(const [x,z] of OSPEDALE.lamps)add(x,z,.22,.22)
 for(const [,,x,z] of SOSTE)for(const u of [-1.35,0,1.35])add(x,z+u,.9,.5)
}
