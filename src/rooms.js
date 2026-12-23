// Interni profondi scavati nei palazzi: arredi, persone, punti dove si fa qualcosa e regole dei giochi.
// Solo dati e logica (niente grafica): li usano town.js, solid.js, interiors.js e tools/prova_urti.mjs.
// Coordinate locali: d = metri dalla porta verso il fondo, w = metri di lato (asse z della città).
// `f` è dove guarda l'oggetto: 'P' porta, 'F' fondo, '+' e '-' i due lati.
import {OFFICINA} from './officine.js'
import {PLAZAS,CAFE} from './distributori.js'
import {MONACO,SALONE,STANZA,ESPOSTE,GIOSTRA} from './concessionario.js'
import {CASINO,STANZA as SANREMO} from './casino.js'
import {RIVIERA,STANZA as MOTOSALA,MOTO_ESPOSTE} from './motosalone.js'
import {CHIESA,SANNICOLA} from './chiesa.js'
import {BANCA,SALA,GIREVOLE} from './banca.js'
import {KFC,SALAK} from './pollo.js'
import {GRIGLIA,SALAG,LISTINO} from './griglia.js'
import {FITNESS,SALAF} from './fitness.js'
import {MERCATO,SALAM} from './mercato.js'
import {OSPEDALE,SALAO} from './ospedale.js'
import {CASA,STANZA as APPARTAMENTO} from './casa.js'
import {SCALO,STANZA as TERMINAL} from './aeroporto.js'
import {piede} from './livelli.js'
import {STANZE,MENU_NUOVI} from './luoghinuovi.js'
const TAPIS=[1.6,3.15,4.7,6.25] // quattro tapis roulant affiancati, con la console verso lo specchio
const D2=62 // dal centro strada al centro dell'isolato
export const DEPTH=12,HALF=9.3,FACE=17.3

// ingombro a terra [largo, profondo] con il davanti verso chi guarda; low = la vista ci passa sopra
export const SIZE={sofa_03:[2.7,.95,1],modern_arm_chair_01:[.8,.95,1],modern_coffee_table_01:[.6,1.2,1],gothicbed_01:[1.5,2.05,1],classicnightstand_01:[.57,.42,1],modern_wooden_cabinet:[2.44,.52,1],
 drawer_cabinet:[1.14,.5],steel_frame_shelves_03:[2.35,.72],electric_stove:[.5,.65,1],round_wooden_table_01:[1.4,1.4,1],dining_chair_02:[.43,.55,1],metal_office_desk:[2,.95,1],schoolchair_01:[.55,.65,1],wheelchair_01:[.8,1.05,1],
 slot:[.8,.8],blackjack:[1.95,1.3,1],tapis:[1,1.85,1],panca:[2.3,1.5,1],manubri:[1.7,1.2,1],letto_osp:[2.1,1.3,1],frigo:[1.36,.8],distributore:[1,.9],manichino:[.4,.35],stender:[1.7,.35],
 bar_chair_round_01:[.45,.45,1],cardboard_box_01:[.4,.5,1],plastic_crate_02:[.5,.4,1],wooden_display_shelves_01:[.4,1.1],sacco:[.5,.5],table:[1.5,.9,1],roul:[3,1.35,1],bars:[3.4,.12],oven:[2,1.2],block:[1,1],
 car:[2.1,4.7,1],metal_stool_01:[.4,.4,1],metal_tool_chest:[.7,.45,1],rack:[1.5,.5,1]}
const row=(m,f,d,ws,o)=>ws.map(w=>({m,d,w,f,...o})),col=(m,f,ds,w,o)=>ds.map(d=>({m,d,w,f,...o}))
// tavolo tondo con la tovaglia a quadri e due sedie di paglia, lampada smaltata sopra (arredonino.js)
const daNino=(d,w)=>[{pz:'nino.tavolo',d,w,f:'P',ing:[.8,.8,1]},{pz:'nino.sedia',d,w:w-1,f:'+',ing:[.4,.4,1]},{pz:'nino.sedia',d,w:w+1,f:'-',ing:[.4,.4,1]},{pz:'nino.lampada',d,w,f:'P',y:4.12}]
const daGelato=(d,w)=>[{pz:'gelato.tavolino',d,w,f:'P',ing:[.6,.6,1]},{pz:'gelato.sedia',d,w:w-.8,f:'+',ing:[.4,.4,1]},{pz:'gelato.sedia',d,w:w+.8,f:'-',ing:[.4,.4,1]},{pz:'gelato.lampada',d,w,f:'P',y:4.12}]
const seats=(d,w)=>[{m:'round_wooden_table_01',d,w,f:'P',k:.76},{m:'dining_chair_02',d,w:w-1,f:'+'},{m:'dining_chair_02',d,w:w+1,f:'-'}]
const food=(d,w,f)=>['long_life_food','russian_food_cans_01','all_purpose_cleaner'].map((g,i)=>({fill:g,d,w,f,i}))

/** Le stanze: door z del palazzo, banco `counter` [d,w,lunghezza], `items` arredi, `people` [d,w,verso,modello,seduto], `spots` azioni */
export const ROOMS=[
 // casa: residenza con sala comune, corridoio, scale e attico (misure in casa.js, grafica in residenza.js e salacasa.js); resta la stanza numero 0
 {name:'Casa tua',type:'home',sign:'CASA',hue:'#ffd9a0',road:CASA.road,dir:CASA.dir,...APPARTAMENTO,hall:1,items:[]},

 {name:'Ospedale Santa Marea',type:'hospital',sign:'OSPEDALE',hue:'#7fd8ff',road:-2,dir:-1,z:-57.2,floor:'interior_tiles',wall:0xe3ecec,counter:[9,-3,4],
  items:[...col('letto_osp','-',[2.4,5.6,8.8],7.9),{m:'medical_box',d:9,w:-1.7,f:'P',y:1.16},{m:'classic_laptop',d:9.1,w:-3.6,f:'F',y:1.16,k:.6},{m:'wheelchair_01',d:10.6,w:3.9,f:'P'},...col('schoolchair_01','+',[2,2.8,3.6,4.4,5.2],-8.7),
   {m:'drawer_cabinet',d:11.6,w:-6.2,f:'P'},{m:'drawer_cabinet',d:11.6,w:-7.5,f:'P'},{m:'korean_fire_extinguisher_01',d:.6,w:3.2,f:'F'},{m:'wall_clock',d:11.93,w:-3,f:'P',y:2.9,k:1.5},{m:'potted_plant_04',d:7,w:-8.6,f:'P',k:4},{cross:1,d:11.9,w:1.2,f:'P',y:2.4},{m:'distributore',d:11.3,w:-.2,f:'P'}],
  people:[[2.8,-8.6,'+','female_adult_08',1],[5.6,6.1,'+','business_female_01',0]],clerk:'female_adult_14',
  spots:[{d:7.6,w:-3,act:'heal',label:'Fatti curare · 150 CR'}]},

 {name:'Riva Market 24h',type:'market',sign:'MARKET 24H',hue:'#8dff9a',road:-1,dir:-1,z:57.2,floor:'interior_tiles',wall:0xe8e4d8,counter:[4.2,6.4,3],
  items:[...[3.6,6.2,8.8].flatMap(d=>[-3.2,-5.45].map((w,i)=>({pz:'tabacchi.gondola',cosa:[Math.round(d)+i],d,w,f:'P',ing:[2.2,.8]}))),...Array.from({length:9},(_,i)=>({pz:'tabacchi.frigo',cosa:[i],d:11.6,w:-7.6+i*.72,f:'P',ing:[.7,.7]})),{pz:'tabacchi.giornali',d:6,w:9.05,f:'-',ing:[1.4,.4]},{m:'cashregister_01',d:4.2,w:5.6,f:'F',y:1.16,k:.8},{m:'distributore',d:1,w:-8.6,f:'+'},
   {m:'plastic_crate_02',d:11.3,w:3,f:'P'},{m:'plastic_crate_02',d:11.3,w:3,f:'P',y:.25},{m:'cardboard_box_01',d:11.2,w:3.9,f:'P'},{m:'cardboard_box_01',d:11.3,w:4.6,f:'+'},{m:'cardboard_box_01',d:11.2,w:3.9,f:'+',y:.34},{m:'steel_frame_shelves_03',d:9.6,w:8.8,f:'-'},...food(9.6,8.8,'-'),{m:'security_camera_01',d:.5,w:8.8,f:'F',y:3.5}],
  people:[[7.5,-4,'F','female_adult_02',0]],clerk:'male_adult_04',
  spots:[{d:4.2,w:4.8,act:'store',label:'Compra alla cassa'},{d:3.1,w:6.4,act:'store',label:'Compra alla cassa'},{d:10.4,w:-4.6,act:'drink',label:'Bibita energetica · 40 CR'}]},

 {name:'Moda Levante',type:'fashion',sign:'MODA LEVANTE',hue:'#ffb6d5',road:-1,dir:1,z:-190.8,floor:'marble_01',wall:0xefe9e0,counter:[9,5.4,3.4],
  senzabanco:1,specchi:1,items:[...[2.6,5,7.4].map((d,i)=>({pz:'moda.stender',cosa:[i],d,w:-7.9,f:'+',ing:[1.6,.5]})),...[4,7].map((d,i)=>({pz:'moda.stender',cosa:[i+3],d,w:-3.6,f:'P',ing:[1.6,.5]})),{pz:'moda.banco',d:9,w:5.4,f:'P'},{pz:'moda.parete',cosa:[0],d:3.2,w:9.05,f:'-',ing:[2.4,.45]},{pz:'moda.parete',cosa:[1],d:5.8,w:9.05,f:'-',ing:[2.4,.45]},{pz:'moda.camerino',d:11.3,w:1.4,f:'P',ing:[1.3,1.2]},{pz:'moda.camerino',d:11.3,w:2.9,f:'P',ing:[1.3,1.2]},...row('manichino','P',1.1,[-6.4,-4.6,4.6,6.4]),{pz:'moda.isola',d:4.4,w:3.6,f:'P',ing:[1.8,.9,1]},
   {m:'cashregister_01',d:9,w:6.3,f:'F',y:1.16,k:.8},{pz:'moda.specchio',riflette:1,d:11.65,w:-3.2,f:'P',ing:[1,.4]},{pz:'moda.specchio',riflette:1,d:11.65,w:-4.7,f:'P',ing:[1,.4]},{pz:'moda.poltrona',d:10.7,w:-7.7,f:'P',ing:[.8,.8,1]},{pz:'moda.poltrona',d:10.7,w:-6.6,f:'P',ing:[.8,.8,1]},{pz:'moda.lampadario',d:4.4,w:3.6,f:'P',y:4.12},{pz:'moda.lampadario',d:6,w:-5.6,f:'P',y:4.12},{m:'potted_plant_04',d:11.3,w:-.4,f:'P',k:4}],
  people:[[5.8,-5.6,'+','female_adult_17',0]],clerk:'business_female_01',
  spots:[{d:7.8,w:5.4,act:'store',label:'Scegli un completo'},{d:10.2,w:-3.8,act:'store',label:'Provati un completo'}]},

 {name:'Pizzeria da Nino',type:'pizza',sign:'PIZZERIA DA NINO',hue:'#ff9d5c',road:0,dir:-1,z:-66.8,floor:'floor_tiles_06',brick:1,wall:0xffffff,counter:[8.6,-3.4,5],
  senzabanco:1,items:[...[[3,-6.2],[3,3.8],[6.2,3.8],[3,7.4],[6.2,7.4],[9.4,7.4]].flatMap(q=>daNino(...q)),...[[3,3.8],[6.2,7.4],[3,-6.2]].map(([d,w])=>({m:'pizza',d,w,f:'P',y:.78})),{pz:'nino.bancone',d:8.6,w:-3.4,f:'P'},
   {pz:'forno.forno',d:10.85,w:-7,f:'P',k:.9,ing:[2.6,2.1]},{pz:'forno.catasta',d:11.6,w:-4.65,f:'P',ing:[1.6,.5]},{pz:'nino.scansia',d:11.8,w:-2.4,f:'P',ing:[2.6,.35]},{pz:'nino.salumi',d:9.7,w:-3.3,f:'P',y:4.12},{pz:'nino.credenza',d:11.7,w:2.6,f:'P',ing:[1.7,.5]},{pz:'nino.credenza',d:2.5,w:-9,f:'+',ing:[1.7,.5]},{m:'electric_stove',d:11.5,w:-.5,f:'P'},{m:'cashregister_01',d:8.6,w:-1.3,f:'F',y:1.135,k:.8},
   {art:3,d:4.6,w:-9.2,f:'+',y:1.9},{art:4,d:4.6,w:9.2,f:'-',y:1.9},{m:'potted_plant_04',d:.8,w:-8.7,f:'P',k:4}],
  people:[[3,2.8,'+','male_adult_12',1],[3,4.8,'-','female_adult_03',1],[6.2,8.4,'-','male_adult_06',1]],clerk:'male_adult_17',
  spots:[{d:7.4,w:-3.4,act:'store',label:'Ordina da mangiare'},{d:7.4,w:-5,act:'store',label:'Ordina da mangiare'}]},

 {name:'Casinò Stella',type:'casino',sign:'CASINÒ STELLA',hue:'#ffd23e',road:-4,dir:1,z:-57.2,carpet:0x6a1420,wall:0x4a2430,counter:[10,5.6,4.4],
  items:[...col('slot','+',[2,3.2,4.4,5.6,6.8,8],-8.7),...col('slot','-',[2,3.2,4.4,5.6],8.7),{roul:1,m:'roul',d:5.2,w:0,f:'P'},{m:'blackjack',d:9.6,w:-3.6,f:'P'},{m:'blackjack',d:5,w:4.4,f:'P'},...row('bar_chair_round_01','P',8.9,[4.2,5.2,6.2,7.2]),
   {m:'wine_bottles_01',d:11.8,w:5,f:'P',y:1.6},{m:'wine_bottles_01',d:11.8,w:6.2,f:'P',y:1.6},{m:'wine_bottles_01',d:11.8,w:5.6,f:'P',y:2.2},{box:[3,.05,.3],d:11.8,w:5.6,f:'P',y:1.55,c:0x3a2418},{box:[3,.05,.3],d:11.8,w:5.6,f:'P',y:2.15,c:0x3a2418},...[[5.2,0],[5,-6],[5,6],[9.6,-3.6]].map(([d,w])=>({m:'chandelier_01',d,w,f:'P',y:3,k:1.3})),{m:'security_camera_01',d:.5,w:-8.6,f:'F',y:3.5}],
  people:[[4.4,-7.7,'-','male_adult_08',0],[6.4,.6,'P','business_male_02',0],[10.7,-3.6,'P','female_adult_05',0],[3.9,-1,'F','female_adult_01',0]],clerk:'business_male_02',
  spots:[...[2,3.2,5.6,6.8,8].map(d=>({d,w:-7.7,act:'slot',label:'Slot machine'})),...[2,3.2,4.4,5.6].map(d=>({d,w:7.7,act:'slot',label:'Slot machine'})),{d:4,w:.6,act:'roulette',label:'Roulette'},{d:8.4,w:-3.6,act:'blackjack',label:'Blackjack'},{d:8.3,w:5.6,act:'cage',label:'Bar e cassa'}]},

 {name:'Commissariato',type:'police',sign:'COMMISSARIATO',hue:'#6fa8ff',road:-3,dir:1,z:-190.8,floor:'laminate_floor_02',wall:0xc9d2dc,counter:[4.6,-3.6,4],
  senzabanco:1,items:[...[[6.2,4.2],[9.2,4.2],[6.2,7.4],[9.2,7.4]].map(([d,w],i)=>({pz:'questura.scrivania',cosa:[i],d,w,f:'P',ing:[1.5,.8]})),{pz:'questura.banco',d:4.6,w:-3.6,f:'P'},{pz:'questura.archivio',d:11.62,w:3.6,f:'P',ing:[2,.6]},{pz:'questura.archivio',d:11.62,w:5.7,f:'P',ing:[2,.6]},{pz:'questura.armadio',d:11.7,w:8,f:'P',ing:[1.2,.45]},{pz:'questura.panca',d:1,w:6.2,f:'F',ing:[2.3,.5]},{pz:'questura.bacheca',d:4,w:9.24,f:'-',y:1.85},{pz:'questura.bandiere',d:11.4,w:.5,f:'P',ing:[.6,.6]},{pz:'questura.sanitari',d:9.7,w:-8.95,f:'+',ing:[.5,.6]},{pz:'questura.sanitari',d:9.7,w:-5.25,f:'+',ing:[.5,.6]},
   ...[-7.4,-3.9].flatMap(w=>[{pz:'questura.grata',d:8.4,w,f:'P',ing:[3.4,.15]},{pz:'questura.branda',d:11.5,w,f:'P',ing:[2,.8]}]),{m:'block',box:[.14,4.1,3.6],d:10.2,w:-5.65,f:'P',c:0xaeb6bd},{m:'block',box:[.14,4.1,3.6],d:10.2,w:-2.1,f:'P',c:0xaeb6bd},{m:'wall_clock',d:11.93,w:.6,f:'P',y:2.7,k:1.5},{m:'security_camera_01',d:.5,w:-8.6,f:'F',y:3.5},{m:'korean_fire_extinguisher_01',d:11.4,w:1.6,f:'P'}],
  people:[[7.1,5.75,'P','police_male_03',0],[10.3,5.8,'P','police_female_01',0],[10.6,-7.4,'P','male_adult_14',0],[2.4,3.2,'-','police_male_06',0],[7.3,-3.4,'F','police_male_07',0]],clerk:'police_male_01',
  spots:[{d:3.4,w:-3.6,act:'surrender',label:'Parla con l’agente'},{d:9.2,w:-3.9,act:'cella',cella:1,label:'Parla con la guardia'},{d:10.9,w:-3.9,act:'branda',cella:1,label:'Dormi e sconta la pena'}]},

 {name:'Palestra Ferro',type:'gym',sign:'PALESTRA FERRO',hue:'#ff6b5e',road:-2,dir:1,z:190.8,floor:'rubber_tiles',wall:0xb9bcc0,counter:[3,6.4,2.8],
  items:[...col('tapis','-',TAPIS,-8.2),{m:'panca',d:9.6,w:-6.6,f:'P'},{m:'panca',d:9.6,w:-3.2,f:'P'},{m:'manubri',d:11,w:.6,f:'P'},...row('sacco','P',7.6,[3.6,5.6,7.6],{y:1.3}),...row('chain','P',7.6,[3.6,5.6,7.6]),{mirror:[7,2.2],d:11.9,w:-5,f:'P',y:1.5},{mirror:[4,2.2],d:4,w:-9.24,f:'+',y:1.5},{m:'distributore',d:11.3,w:8.4,f:'P'},{m:'wall_clock',d:11.93,w:3.4,f:'P',y:2.7,k:1.5},{m:'plastic_crate_02',d:.8,w:-4.4,f:'P'},{rack:1,d:4.2,w:-1.2,f:'P'}],
  people:[[9.6,-1.2,'-','male_adult_01',0]],clerk:'male_adult_08',
  spots:[...[3.6,5.6,7.6].map(w=>({d:6.5,w,act:'punch',label:'Colpisci il sacco'})),...TAPIS.map(d=>({d,w:-6.7,act:'train',move:'tapis',on:[d,-8,'-'],label:'Corri sul tapis roulant'})),...[-6.6,-3.2].map(w=>({d:8.2,w,act:'train',move:'bench',on:[9.6,w,'P'],label:'Panca piana'})),{d:9.6,w:.6,act:'train',move:'curl',on:[9.7,.6,'F'],label:'Usa i manubri'},{d:5.4,w:-1.2,act:'train',move:'squat',on:[5.1,-1.2,'F'],label:'Squat col bilanciere'}]},

]
// Negozi che prima erano chioschi sul marciapiede: slot = il loro vecchio numero (lo usano salvataggi e missioni)
const stools=(d,ws)=>row('metal_stool_01','P',d,ws,{k:.86}),lamps=(d,ws,y=2.7)=>row('hanging_industrial_lamp','P',d,ws,{y}),shelf=(d,w,f)=>[{m:'steel_frame_shelves_03',d,w,f},...food(d,w,f)]
const bottles=(w0,w1,d=11.8)=>[1.55,2.1].flatMap(y=>[{box:[w1-w0+.6,.05,.3],d,w:(w0+w1)/2,f:'P',y,c:0x3a2418},...[0,.5,1].map(k=>({m:'wine_bottles_01',d,w:w0+(w1-w0)*k,f:'P',y:y+.05}))])
ROOMS.push(
 {slot:0,name:'Riva Motors',type:'showroom',sign:'RIVA MOTORS',hue:'#e9eef2',road:0,dir:-1,z:37.8,floor:'marble_01',wall:0xf1f1ef,counter:[9,6,2.6],drive:1,
  items:[{m:'car',car:'testarossa',c:0xc01818,d:3.5,w:-5.4,f:'+'},{m:'car',car:'xj220',c:0x9aa6b2,d:8.7,w:-5.4,f:'+'},{m:'car',car:'aventador',c:0xe8a100,d:3.5,w:5.4,f:'-'},...[[3.5,-5.4],[8.7,-5.4],[3.5,5.4]].map(([d,w])=>({rug:[2.9,5.6],d,w,c:0x2b2d30})),
   {m:'classic_laptop',d:9,w:5.6,f:'F',y:1.16,k:.6},{m:'modern_arm_chair_01',d:7.6,w:1.4,f:'+'},{m:'modern_coffee_table_01',d:8.9,w:1.6,f:'P'},{m:'modern_arm_chair_01',d:10.2,w:1.4,f:'+'},{m:'potted_plant_04',d:11.3,w:8.6,f:'P',k:4.4},{m:'potted_plant_04',d:11.3,w:-.4,f:'P',k:4.4},{poster:'RIVA MOTORS',sub:'Dal 1974 · usato garantito e supercar',d:11.93,w:-5.4,f:'P',y:2.5,s:[5.4,1.5]},{poster:'PROVA SU STRADA',sub:'chiedi al venditore',d:11.93,w:5.8,f:'P',y:2.6,s:[3.2,1]}],
  people:[[6.2,-6.4,'P','business_male_02',0]],clerk:'business_male_02',
  spots:[{d:5.4,w:-4.4,act:'legacy',item:11,label:'Corallo T · guarda e compra'},{d:6.5,w:-5.4,act:'legacy',item:14,label:'Flusso X · guarda e compra'},{d:5.4,w:5,act:'legacy',item:1,label:'Fulmine RS 07 · guarda e compra'},{d:7.8,w:6,act:'legacy',label:'Parla col venditore · auto e moto'}]},

 {slot:2,name:'Bar Corallo',type:'property',sign:'BAR CORALLO',hue:'#ffd6a8',road:-1,dir:-1,z:-152.2,cost:1400,rent:160,floor:'floor_tiles_06',wall:0xeadfca,counter:[8.8,-3.2,7],
  items:[...bottles(-5.6,-1),{m:'block',box:[6.4,.92,.55],d:11.6,w:-3.2,f:'P',c:0x4a3224},{espresso:1,d:11.5,w:-3.4,f:'P',y:.92},{glass:[1.5,.42,.5],d:8.75,w:-1.2,f:'P',y:1.14},...[-1.7,-1.4,-1.1,-.8].map(w=>({m:'croissant',d:8.75,w,f:'P',y:1.17,k:1.05})),{m:'carrot_cake',d:8.75,w:-5.4,f:'P',y:1.14,k:1.2},{m:'cashregister_01',d:8.8,w:-6.2,f:'F',y:1.14,k:.8},
   ...stools(7.7,[-5.4,-4.4,-3.4]),...seats(3,-6),...seats(3,5),...seats(6.4,6.4),...seats(9.8,6),{m:'tea_set_01',d:3,w:5,f:'P',y:.78,k:.7},...lamps(8.6,[-5.6,-3.2,-.8]),...lamps(3,[-6,5]),{menu:'bar',d:11.93,w:3.4,f:'P',y:2.4},{art:2,d:4.6,w:-9.2,f:'+',y:1.9},{art:3,d:6.4,w:9.2,f:'-',y:1.9},{m:'potted_plant_04',d:.8,w:8.6,f:'P',k:4}],
  people:[[3,4,'+','female_adult_05',1],[3,6,'-','male_adult_06',1],[7.3,-.9,'F','male_adult_12',0]],clerk:'female_adult_03',
  spots:[{d:7.5,w:-2.2,act:'store',desk:'bar',label:'Ordina al banco'},{d:7.6,w:-6.2,act:'legacy',label:'Parla del locale · attività'}]},

 {slot:3,name:'Garage 73',type:'property',sign:'GARAGE 73',hue:'#ffb03a',road:-3,dir:-1,z:47.5,cost:2900,rent:340,drive:1,floor:'interior_tiles',tone:0x8f8d88,brick:1,wall:0xffffff,counter:[9.4,6.6,3],
  items:[{lift:1,m:'car',car:'delta',c:0xe9e6dd,d:5.6,w:-4.6,f:'P',y:1.35},{m:'metal_tool_chest',d:11.4,w:-1.4,f:'P',k:1.4},{m:'metal_tool_chest',d:11.4,w:-7.6,f:'P',k:1.4},{m:'block',box:[3.4,.9,.7],d:11.55,w:-4.4,f:'P',c:0x4d3a28},{m:'crowbar_01',d:11.93,w:-3.6,f:'P',y:1.5},{m:'crowbar_01',d:11.93,w:-4,f:'P',y:1.5},{tires:1,d:10.8,w:1.2,f:'P'},{tires:1,d:10.8,w:2.1,f:'P'},{tires:1,d:10,w:1.6,f:'P'},...shelf(6,8.8,'-'),{m:'cardboard_box_01',d:3.4,w:8.7,f:'-'},{m:'plastic_crate_02',d:2.8,w:8.7,f:'-'},{m:'korean_fire_extinguisher_01',d:.6,w:3.2,f:'F'},{m:'cashregister_01',d:9.4,w:7.6,f:'F',y:1.14,k:.8},...lamps(5.6,[-4.6,4],3),{poster:'GARAGE 73',sub:'meccanica · carrozzeria · verniciatura',d:11.93,w:6.4,f:'P',y:2.6,s:[4,1.2]}],
  people:[[9.6,-5,'F','male_adult_01',0]],clerk:'male_adult_12',
  spots:[{d:8.2,w:6.6,act:'legacy',label:'Parla con il meccanico'}]},

 {slot:4,name:'Club Aurora',type:'property',sign:'CLUB AURORA',hue:'#ff7ad9',road:-6,dir:-1,z:152.2,cost:4800,rent:620,carpet:0x1c1a2a,wall:0x2a2436,dark:1,counter:[8.8,5.4,5.4],
  items:[{dance:[5.4,5.4],d:5.2,w:-3.6,f:'P'},{dj:1,d:10.6,w:-3.6,f:'P'},...bottles(4,7),...stools(7.7,[3.8,4.8,5.8,6.8]),{m:'sofa_03',d:3,w:8.6,f:'-'},{m:'modern_coffee_table_01',d:3,w:7,f:'P'},{m:'modern_arm_chair_01',d:3,w:5.4,f:'+'},...[[5.2,-3.6]].map(([d,w])=>({ball:1,d,w,f:'P',y:3.3})),{m:'potted_plant_04',d:.8,w:8.6,f:'P',k:4}],
  people:[[4.2,-4.6,'+','female_adult_08',0],[5.4,-2.6,'-','male_adult_06',0],[6.6,-4.4,'P','female_adult_14',0],[11.2,-3.6,'P','male_adult_17',0]],clerk:'female_adult_17',
  spots:[{d:7.5,w:5.4,act:'store',desk:'club',label:'Bevi qualcosa'},{d:7.6,w:7.6,act:'legacy',label:'Parla del locale · attività'}]},

 // la Banca Nazionale: palazzo intero, pianta in banca.js
 {slot:5,name:'Banca Nazionale',type:'bank',sign:'BANCA NAZIONALE',hue:'#e8c98a',road:BANCA.road,dir:BANCA.dir,...SALA,hall:1,porta:-GIREVOLE.x,items:[]},

 {slot:6,name:'Armeria Faro',type:'gear',sign:'ARMERIA FARO',hue:'#ffb27a',road:-2,dir:1,z:57.2,floor:'laminate_floor_02',wall:0xcfc6b6,counter:[8.6,0,9],
  items:[{board:[9.4,2],d:11.9,w:0,f:'P',y:2.05},...[-3.4,-1.1,1.2,3.5].map(w=>({m:'gun_ak',d:11.8,w,f:'P',y:2.62,side:1})),...[-3.4,-1.1,1.2,3.5].map(w=>({m:'gun_pompa',d:11.8,w,f:'P',y:2.12,side:1})),...[-3.6,-2.4,-1.2,0,1.2,2.4,3.6].map(w=>({m:'gun_mp5',d:11.8,w,f:'P',y:1.6,side:1})),
   {m:'block',box:[9.4,.9,.5],d:11.6,w:0,f:'P',c:0x4a3524},...[-4,-3.6,-3.2,3.2,3.6,4].map(w=>({m:'ammo_box',d:11.6,w,f:'P',y:.9})),
   {glass:[8.6,.26,.62],d:8.6,w:0,f:'P',y:1.14},...[-3.8,-3,-2.2,-1.4].map(w=>({m:'gun_beretta',d:8.6,w,f:'P',y:1.17,flat:1})),...[1.4,2.2,3,3.8].map(w=>({m:'gun_nove',d:8.6,w,f:'P',y:1.17,flat:1})),{m:'binoculars',d:8.6,w:0,f:'P',y:1.17},
   {board:[4.6,2],d:3.6,w:-9.2,f:'+',y:1.9},...[2.9,2.3,1.7].map(y=>({m:'bolt_action_rifle_7_62',d:3.6,w:-9.08,f:'+',y,k:1.15})),{m:'manichino',d:7,w:-8.4,f:'+'},{vest:1,d:7,w:-8.4,f:'+',c:0x2d3328},{m:'manichino',d:5.8,w:8.4,f:'-'},{vest:1,d:5.8,w:8.4,f:'-',c:0x1c1e20},{m:'manichino',d:7.2,w:8.4,f:'-'},{vest:1,d:7.2,w:8.4,f:'-',c:0x6d6248},
   ...shelf(2.6,8.8,'-'),{m:'ammo_box',d:10.8,w:8.4,f:'-',k:1.6},{m:'ammo_box',d:10.8,w:7.8,f:'-',k:1.6},{m:'baseball_bat',d:1,w:-8.9,f:'+'},{m:'baseball_bat',d:1.25,w:-8.9,f:'+'},{m:'old_gas_mask',d:9.9,w:-9,f:'+',y:.4},{target:1,d:9.4,w:9.2,f:'-',y:1.9},{target:1,d:10.7,w:9.2,f:'-',y:1.9},{m:'security_camera_01',d:.5,w:8.6,f:'F',y:3.5},{m:'cashregister_01',d:8.6,w:4.4,f:'F',y:1.14,k:.8},{poster:'PORTO D’ARMI OBBLIGATORIO',sub:'vietato provare le armi nel negozio',d:4.4,w:9.2,f:'-',y:3,s:[2.6,.7]}],
  people:[[4,-7.6,'-','male_adult_14',0]],clerk:'male_adult_08',
  spots:[...[-3,0,3].map(w=>({d:7.4,w,act:'legacy',label:'Scegli un’arma o un giubbotto'})),{d:7,w:-7.4,act:'legacy',label:'Giubbotti antiproiettile'}]},

 // negozi di cibo nuovi
 {name:'Burger Riviera',type:'burger',sign:'BURGER RIVIERA',hue:'#ffcf4a',road:-4,dir:-1,z:57.2,floor:'interior_tiles',wall:0xf3ead6,counter:[8.4,0,8],
  items:[{pz:'cucina.schermo',d:11.84,w:.4,f:'P',y:2.5,k:1.55},{pz:'sala.parete',cosa:[18.6,2.3],d:11.97,w:0,f:'P'},{pz:'sala.parete',cosa:[12],d:6,w:-9.27,f:'+'},{pz:'sala.parete',cosa:[12],d:6,w:9.27,f:'-'},{pz:'sala.fronte',cosa:[8],d:8.045,w:0,f:'P'},{pz:'cucina.piastra',d:11.5,w:-2.9,f:'P',ing:[1.6,.85]},{pz:'cucina.friggitrice',d:11.5,w:-1.62,f:'P',ing:[.86,.85]},{pz:'cucina.friggitrice',d:11.5,w:-.72,f:'P',ing:[.86,.85]},{pz:'cucina.assemblaggio',d:11.5,w:.63,f:'P',ing:[1.75,.85]},{pz:'cucina.bibite',d:11.5,w:2.1,f:'P',ing:[1.05,.75]},{m:'frigo',d:11.5,w:3.8,f:'P'},...[-2.6,2.6].map(w=>({m:'cashregister_01',d:8.4,w,f:'F',y:1.14,k:.8})),{pz:'cucina.vassoio',d:8.35,w:-.9,f:'P',y:1.137},{pz:'cucina.vassoio',d:8.35,w:.9,f:'P',y:1.137},{pz:'cucina.cassa',d:6.2,w:2.2,f:'P',ing:[.57,.48]},{pz:'cucina.cassa',d:6.2,w:-2.2,f:'P',ing:[.57,.48]},{pz:'cucina.pattumiera',d:7.4,w:-8.9,f:'+',ing:[.7,.6]},{pz:'cucina.pattumiera',d:7.4,w:8.9,f:'-',ing:[.7,.6]},{m:'distributore',d:10,w:-8.7,f:'+'},{m:'distributore',d:11.2,w:-8.7,f:'+'},
   ...[[2.6,-6.4],[5.4,-6.4],[2.6,6.4],[5.4,6.4]].flatMap(([d,w])=>[{pz:'sala.tavolo',d,w,f:'P',ing:[1.32,.8,1]},{pz:'cucina.divano',d:d-.9,w,f:'F',ing:[1.25,.6,1]},{pz:'cucina.divano',d:d+.9,w,f:'P',ing:[1.25,.6,1]}]),{pz:'cucina.vassoio',d:2.4,w:-6.4,f:'F',y:.763},{pz:'cucina.vassoio',d:5.6,w:6.4,f:'P',y:.763},...lamps(2.6,[-6.4,6.4]),...lamps(5.4,[-6.4,6.4]),{poster:'DOPPIO RIVIERA',sub:'manzo, cheddar, cipolla croccante',d:4,w:-9.23,f:'+',y:2.2,s:[3.4,1.6]}],
  people:[[1.75,-6.4,'F','female_adult_02',1],[6.25,6.4,'P','male_adult_06',1],[5.5,3.4,'F','female_adult_05',0]],clerk:'female_adult_14',
  spots:[...[-2.6,0,2.6].map(w=>({d:7.2,w,act:'store',label:'Ordina alla cassa'}))]},

 {name:'Gelateria Azzurra',type:'gelato',sign:'GELATERIA AZZURRA',hue:'#9fe0ff',road:0,dir:-1,z:-190.8,floor:'floor_tiles_06',wall:0xe2f0f2,counter:[8.4,3.2,3],
  items:[{pz:'gelato.vetrina',d:8.4,w:-2,f:'P',ing:[5.4,.95,1]},{menu:'gelato',d:11.93,w:2.2,f:'P',y:2.85},{m:'cashregister_01',d:8.4,w:3.6,f:'F',y:1.14,k:.8},{glass:[1.4,.4,.5],d:8.35,w:2.5,f:'P',y:1.14},{m:'strawberry_chocolate_cake',d:8.35,w:2.2,f:'P',y:1.16},{m:'carrot_cake',d:8.35,w:2.8,f:'P',y:1.16},{pz:'gelato.mensola',d:11.66,w:-2,f:'P',ing:[6,.6]},{espresso:1,d:11.55,w:-2,f:'P',y:.92},{pz:'gelato.granite',d:11.6,w:2.2,f:'P',y:.92},{m:'block',box:[1.6,.92,.6],d:11.6,w:2.2,f:'P',c:0xbfd8cc},{pz:'gelato.coni',d:8.4,w:4.35,f:'P',y:1.137},{m:'frigo',d:11.5,w:4.2,f:'P'},...[[3,-6],[3,6],[6.2,7.2],[5.4,-6.6]].flatMap(q=>daGelato(...q)),{pz:'gelato.lampada',d:7.9,w:-3.6,f:'P',y:4.12},{pz:'gelato.lampada',d:7.9,w:-.4,f:'P',y:4.12},{pz:'gelato.lampada',d:7.9,w:3.2,f:'P',y:4.12},{art:2,d:5,w:-9.2,f:'+',y:1.9},{m:'potted_plant_04',d:.8,w:8.6,f:'P',k:4}],
  people:[[3,-6.8,'+','female_adult_01',1],[3,-5.2,'-','female_adult_08',1]],clerk:'female_adult_02',
  spots:[{d:7.2,w:-3,act:'store',label:'Scegli il gelato'},{d:7.2,w:-.6,act:'store',label:'Scegli il gelato'},{d:7.2,w:3.2,act:'store',label:'Paga alla cassa'}]},

 {name:'Snack & Tabacchi',type:'snack',sign:'T  SNACK & TABACCHI',hue:'#cfe6ff',road:-3,dir:1,z:-57.2,floor:'laminate_floor_02',wall:0xe6e0d2,counter:[8.6,-3,5],
  senzabanco:1,items:[...[2.8,5.4].flatMap((d,j)=>[2.8,6].map((w,i)=>({pz:'tabacchi.gondola',cosa:[j*2+i],d,w,f:'P',ing:[2.2,.8]}))),...[3,3.72,4.44,5.16,5.88,6.6].map((w,i)=>({pz:'tabacchi.frigo',cosa:[i],d:11.6,w,f:'P',ing:[.7,.7]})),{pz:'tabacchi.tabacchi',d:11.78,w:-3,f:'P',ing:[4.8,.4]},{pz:'tabacchi.banco',d:8.6,w:-3,f:'P'},{m:'block',box:[1.5,.92,.6],d:11.6,w:.5,f:'P',c:0x2f4a3a},{pz:'tabacchi.macchina',d:11.6,w:.5,f:'P',y:.92},{pz:'tabacchi.giornali',d:4.1,w:9.05,f:'-',ing:[1.4,.4]},{m:'cashregister_01',d:8.6,w:-2.6,f:'F',y:1.125,k:.8},...col('distributore','+',[2,3.2,4.4],-8.7),{m:'plastic_crate_02',d:7.2,w:8.6,f:'-'},{m:'cardboard_box_01',d:8,w:8.6,f:'-'},{m:'security_camera_01',d:.5,w:8.6,f:'F',y:3.5},{poster:'GRATTA E SPERA',sub:'gioca responsabilmente',d:6.4,w:-9.23,f:'+',y:2.1,s:[2.2,1.2]}],
  people:[[4.1,4.4,'F','male_adult_06',0]],clerk:'male_adult_04',
  spots:[{d:7.4,w:-3,act:'store',label:'Compra snack'},{d:7.4,w:-4.8,act:'store',label:'Compra snack'},...[2,3.2,4.4].map(d=>({d,w:-7.5,act:'store',desk:'vending',label:'Distributore'})),{d:10.2,w:5,act:'store',desk:'vending',label:'Prendi dal frigo'}]}
)
ROOMS.push(
 {name:'Attico Belvedere',type:'loft',sign:'ATTICO BELVEDERE',hue:'#ffe2b0',road:0,dir:-1,z:190.8,cost:12000,rent:0,floor:'herringbone_parquet',wall:0xe4ddd0,
  items:[...[-7.7,-5,-2.3].flatMap((w,i)=>[{m:'car',bay:i,d:8.6,w,f:'P'}]),{m:'metal_tool_chest',d:4.6,w:-8.8,f:'+',k:1.4},{tires:1,d:3.2,w:-8.7,f:'P'},
   {m:'gothicbed_01',d:10.7,w:7,f:'P'},{m:'classicnightstand_01',d:11.6,w:5.7,f:'P'},{m:'classicnightstand_01',d:11.6,w:8.3,f:'P'},{m:'drawer_cabinet',d:11.6,w:2,f:'P'},{m:'drawer_cabinet',d:11.6,w:3.2,f:'P'},{m:'ornate_mirror_01',d:11.88,w:2.6,f:'P',y:1.15,k:1.4},
   {m:'modern_wooden_cabinet',d:4,w:8.9,f:'-'},{tv:1,d:4,w:9.1,f:'-',y:1.45},{m:'sofa_03',d:4,w:4.7,f:'+'},{m:'modern_coffee_table_01',d:4,w:6.6,f:'P'},{m:'modern_arm_chair_01',d:1.7,w:6.4,f:'F'},{rug:[3.6,4.6],d:4,w:6.3,c:0x2f4a4f},
   {m:'frigo',d:7.4,w:8.75,f:'-',k:.92},{m:'round_wooden_table_01',d:7.6,w:5.4,f:'P',k:.76},{m:'dining_chair_02',d:7.6,w:4.4,f:'+'},{m:'dining_chair_02',d:7.6,w:6.4,f:'-'},{m:'potted_plant_04',d:.8,w:8.6,f:'P',k:4},{m:'potted_plant_04',d:11.2,w:.1,f:'P',k:4},
   {m:'chandelier_01',d:4,w:6.4,f:'P',y:3.2},{art:3,d:11.93,w:4.55,f:'P',y:2},{art:4,d:9.6,w:9.22,f:'-',y:1.9},{art:1,d:2,w:-9.22,f:'+',y:1.9},{poster:'GARAGE',sub:'i tuoi mezzi, sempre pronti',d:11.93,w:-5,f:'P',y:3,s:[4.6,1.1]}],
  spots:[...[-7.7,-5,-2.3].map((w,i)=>({d:5.5,w,act:'bay',bay:i,label:'Prendi questo mezzo'})),{d:4.6,w:-7.4,act:'shuffle',label:'Fai girare i mezzi'},{d:9.4,w:5.6,act:'sleep',label:'Dormi e salva'},{d:10.6,w:2.6,act:'wardrobe',label:'Cambia vestiti'},{d:7.4,w:7.6,act:'snack',label:'Mangia qualcosa'}]}
)
// attici di chi ti ospita: salotto, vista, letto, cucina e palestra di casa. Le due piante sono speculari
const suite=(name,hue,road,dir,z,s,floor,wall,view)=>({name,type:'suite',sign:name.toUpperCase(),hue,road,dir,z,floor,wall,
 items:[{view,d:11.92,w:0,f:'P',y:1.95,s:[7.6,2.7]},{m:'sofa_03',d:8.2,w:0,f:'F'},{m:'modern_coffee_table_01',d:9.9,w:0,f:'P'},{m:'modern_arm_chair_01',d:9.6,w:-2.3*s,f:s>0?'+':'-'},{rug:[4.6,3.6],d:9.3,w:0,c:0x3d3a46},
  {m:'gothicbed_01',d:10.6,w:7*s,f:'P'},{m:'classicnightstand_01',d:11.6,w:5.7*s,f:'P'},{m:'classicnightstand_01',d:11.6,w:8.4*s,f:'P'},{m:'drawer_cabinet',d:7.2,w:8.9*s,f:s>0?'-':'+'},{art:2,d:7.2,w:9.22*s,f:s>0?'-':'+',y:2},
  {m:'block',box:[3.4,1.06,.7],d:3.4,w:6.2*s,f:'P',c:0x2a2c30},{m:'wine_bottles_01',d:3.4,w:5.2*s,f:'P',y:1.06},{m:'wine_bottles_01',d:3.4,w:7*s,f:'P',y:1.06},...row('metal_stool_01','P',4.4,[5.2*s,6.2*s,7.2*s],{k:.86}),{m:'frigo',d:1.4,w:8.7*s,f:s>0?'-':'+',k:.92},{m:'electric_stove',d:2.6,w:8.9*s,f:s>0?'-':'+'},...row('hanging_industrial_lamp','P',3.4,[5.4*s,7*s],{y:2.8}),
  {rug:[5,4.6],d:4.4,w:-6.6*s,c:0x1f2226},{m:'tapis',d:2,w:-8.2*s,f:s>0?'-':'+'},{m:'panca',d:6.4,w:-7*s,f:'P'},{m:'manubri',d:4,w:-8.5*s,f:s>0?'+':'-'},{rack:1,d:9.8,w:-7*s,f:'P'},{mirror:[4,2.2],d:5,w:-9.24*s,f:s>0?'+':'-',y:1.6},
  {m:'potted_plant_04',d:11.3,w:4.4*s,f:'P',k:4},{m:'potted_plant_04',d:.8,w:3.4*s,f:'P',k:4},{m:'potted_plant_04',d:11.3,w:-4.4*s,f:'P',k:4},{m:'chandelier_01',d:9.4,w:0,f:'P',y:3.2},{art:3,d:9.4,w:-9.22*s,f:s>0?'+':'-',y:2}],
 spots:[{d:7.1,w:0,act:'relax',on:[8.35,0,'F'],label:'Siediti sul divano'},{d:5.3,w:6.2*s,act:'toast',on:[5,6.2*s,'P'],label:'Brinda al bancone'},{d:9.2,w:5.4*s,act:'sleep',label:'Dormi e salva'},{d:7.2,w:7.7*s,act:'wardrobe',label:'Cambia vestiti'},{d:1.6,w:7.4*s,act:'snack',label:'Mangia qualcosa'},
  {d:2,w:-6.4*s,act:'train',move:'tapis',on:[2,-8*s,s>0?'-':'+'],label:'Corri sul tapis roulant'},{d:5,w:-7*s,act:'train',move:'bench',on:[6.4,-7*s,'P'],label:'Panca piana'},{d:3.6,w:-7.1*s,act:'train',move:'curl',on:[4,-7.1*s,s>0?'-':'+'],label:'Usa i manubri'},{d:10.9,w:-6.2*s,act:'train',move:'squat',on:[10.7,-7*s,'P'],label:'Squat col bilanciere'}]})
ROOMS.push(suite('Attico Vela','#bfe6ff',-4,-1,-190.8,1,'herringbone_parquet',0xdfe3e6,'tramonto'),suite('Attico Miramonti','#ffd0a0',-5,1,190.8,-1,'marble_01',0xe6ded2,'lungomare_notte'))
// gioielleria degli orologi: due file di banchi in vetro, pareti attrezzate, cassa in fondo
const seatsBy=(d,w,f)=>({m:'dining_chair_02',d,w,f})
ROOMS.push({name:'Gioielleria Aurelia',type:'watches',sign:'AURELIA · OROLOGI E GIOIELLI',hue:'#ffdc9a',road:-1,dir:-1,z:-57.2,floor:'herringbone_parquet',tone:0xb07a48,wall:0x8f8272,luxe:1,counter:[9,0,3.6],
 items:[{soffitto:[11.4,5.4],d:5.8,w:0,f:'P'},{fascia:[1.3,11.9],d:5.9,w:-2.95},{fascia:[1.2,11.9],d:5.9,w:5.2},{fascia:[1.2,11.9],d:5.9,w:-7.6},
  {muro:10.6,d:6.3,w:9.28,f:'-',brand:['Rolex','','Bulova','','Omega'],mods:[['teca',14],['foto',[15,14]],['teca',0],['foto',[0,1]],['teca',10]]},
  {muro:10.6,d:6.3,w:-9.28,f:'+',brand:['Aurelia','','Cartier','','Gioielli'],gioielli:1,mods:[['teca',0],['foto',[12]],['teca',0],['foto',[7,8]],['teca',0]]},
  {muro:17.4,d:11.96,w:0,f:'P',brand:['Tissot','TAG Heuer','','Patek Philippe','','Hublot','Casio'],mods:[['teca',4],['teca',6],['foto',[17]],['teca',16],['foto',[13,9]],['teca',12],['teca',2]]},
  {banco:3.6,d:3.6,w:4.1,f:'-',n:0},{banco:3.6,d:7.5,w:4.1,f:'-',n:7},{banco:3.6,d:3.6,w:-4.1,f:'+',n:0,gioielli:1},{banco:3.6,d:7.5,w:-4.1,f:'+',n:3,gioielli:1},{banco:3.6,d:9,w:0,f:'P',n:12},
  {vaso:1,d:1,w:-4,f:'P'},{vaso:1,d:1,w:4,f:'P'},{tablet:1,d:9,w:1.3,f:'P'},
  seatsBy(3,-3.15,'-'),seatsBy(4.3,-3.15,'-'),seatsBy(3,3.15,'+'),seatsBy(7.4,3.15,'+')],
 people:[[6,-2.6,'-','female_adult_05',0],[5.6,2.6,'+','male_adult_14',0]],clerk:'female_adult_14',
 spots:[{d:3.4,w:3.2,act:'store',item:0,label:'Esamina vetrina Bulova'},{d:5.6,w:5.4,act:'store',item:0,label:'Esamina vetrina Bulova'},{d:7.6,w:3.1,act:'store',item:6,label:'Esamina gli orologi'},{d:2.6,w:7.9,act:'store',item:14,label:'Esamina vetrina Rolex'},{d:10,w:7.6,act:'store',item:10,label:'Esamina vetrina Omega'},
  {d:7.7,w:0,act:'store',item:16,label:'Parla con la gioielliera'},{d:10.6,w:-6.4,act:'store',item:5,label:'Esamina vetrina Tissot'},
  {d:3.6,w:-3.1,act:'store',desk:'jewels',item:0,label:'Esamina i gioielli'},{d:7.5,w:-3.1,act:'store',desk:'jewels',item:2,label:'Esamina gli anelli'},{d:4,w:-7.8,act:'store',desk:'jewels',item:4,label:'Esamina la vetrina Cartier'}]})
// bar delle stazioni di servizio: scaffali e frighi da un lato, banco del caffè dall'altro (l'involucro è in stazione.js)
ROOMS.push(...PLAZAS.map((p,i)=>({name:'Eni Café '+['Lungomare','Centro','Ponente'][i],type:'cafe',sign:'eni café',hue:'#38d6f5',road:p.road,dir:p.dir,z:p.z+p.dir*CAFE.x,face:D2-CAFE.z,facade:'cafe',floor:'interior_tiles',tone:0xb9b2a6,wall:0xd9cdb8,counter:[8.6,-3.4,7],
 items:[{menu:'cafe',d:11.93,w:-3.4,f:'P',y:2.95,s:[4.6,1.35]},{m:'block',box:[6.6,.92,.62],d:11.55,w:-3.4,f:'P',c:0x4d3626},{espresso:1,d:11.5,w:-5.2,f:'P',y:.92},{m:'tea_set_01',d:11.5,w:-3.8,f:'P',y:.92},{m:'croissant',d:11.5,w:-2.4,f:'P',y:.92,k:1.1},
  {glass:[2.6,.42,.6],d:8.6,w:-4.6,f:'P',y:1.14},...[-5.5,-4.9,-4.3,-3.7].map((w,n)=>({m:n%2?'carrot_cake':'croissant',d:8.6,w,f:'P',y:1.17,k:n%2?.6:.9})),{m:'cashregister_01',d:8.6,w:-1.2,f:'F',y:1.14,k:.8},{packs:[2.6,1.7],d:11.86,w:1.4,f:'P',y:1.95},
  ...row('frigo','-',9,[8.75],{}),...[3.2,4.8,6.4,8].map(d=>({m:'frigo',d,w:8.75,f:'-'})),...shelf(3,3.4,'P'),...shelf(5.8,3.4,'P'),...shelf(3,6.1,'P'),...shelf(5.8,6.1,'P'),
  {m:'round_wooden_table_01',d:3,w:-6.6,f:'P',k:.76},{m:'dining_chair_02',d:3,w:-7.6,f:'+'},{m:'dining_chair_02',d:3,w:-5.6,f:'-'},{m:'round_wooden_table_01',d:5.6,w:-6.6,f:'P',k:.76},{m:'dining_chair_02',d:5.6,w:-7.6,f:'+'},{m:'dining_chair_02',d:5.6,w:-5.6,f:'-'},...lamps(8.4,[-5.6,-3.4,-1.2],2.6),{m:'wall_clock',d:4.4,w:-9.2,f:'+',y:2.7},{m:'korean_fire_extinguisher_01',d:.6,w:2.6,f:'F'}],
 people:[[3,-7.6,'+','male_adult_06',1],[6.9,4.6,'F','female_adult_08',0]],clerk:['female_adult_02','male_adult_04','female_adult_05'][i],
 spots:[...[-5.4,-3.4,-1.4].map(w=>({d:7.4,w,act:'store',label:'Ordina al banco'})),...[3.2,5.6,8].map(d=>({d,w:7.5,act:'store',desk:'vending',label:'Prendi dal frigo'}))]})))
// Monaco Prestige Motors: salone a due piani (l'involucro e gli arredi sono in monaco.js)
ROOMS.push({name:'Monaco Prestige Motors',type:'prestige',sign:'MONACO PRESTIGE',hue:'#e8cfa0',road:MONACO.road,dir:MONACO.dir,z:MONACO.z-SALONE.x,...STANZA,hall:1,tondo:8,uscita:[-24,26],porta:-11,counter:[22.9,.9,5.6],clerk:'business_female_01',items:[],
 people:[[12.2,-7.6,'+','business_male_02',0],[21.6,-14.4,'F','male_adult_14',0],[5.4,9.2,'-','female_adult_14',0],[14.6,4.2,'F','business_male_02',0]],
 spots:[...ESPOSTE.flatMap(([kind,,X,Z,,w])=>{if(w==='fuori')return [];const r=w==='giostra'?GIOSTRA+.7:2.3,n=w==='giostra'?6:4;return [...Array(n)].map((_,i)=>{const a=i/n*Math.PI*2+.4;return {d:12-Z-Math.cos(a)*r,w:-(X+2)-Math.sin(a)*r,act:'legacy',car:kind,label:'Guarda l’auto e compra'}})}),
  {d:21.4,w:.9,act:'legacy',label:'Parla con la consulente · hypercar e supercar'},{d:23.6,w:-15.4,act:'legacy',label:'Configuratore · scegli la tua auto'}]})
// Casinò Sanremo: palazzo sul lungomare (grafica in sanremo.js e sala.js)
ROOMS.push({name:'Casinò Sanremo',type:'casino',sign:'CASINO SANREMO',hue:'#ff5a4c',road:CASINO.road,dir:CASINO.dir,z:CASINO.z,...SANREMO,hall:1,clerk:'business_female_01',items:[]})
// Riviera Moto: concessionaria di moto vere (grafica in riviera.js); ogni moto in pedana si accende e si compra
ROOMS.push({name:'Riviera Moto',type:'moto',sign:'RIVIERA MOTO',hue:'#ff4a3c',road:RIVIERA.road,dir:RIVIERA.dir,z:RIVIERA.z,...MOTOSALA,hall:1,uscita:[-6,21],porta:6,counter:[24.4,-3.5,6],clerk:'business_female_01',items:[],
 people:[[25.6,-15.8,'P','male_adult_06',1],[16.4,16,'-','male_adult_14',0],[6.6,-2.2,'F','male_adult_04',0],[14.6,-12.2,'F','female_adult_14',0]],
 spots:[...MOTO_ESPOSTE.flatMap(([kind,X,Z,g],n)=>{const a=g*Math.PI/180,r=n?1.02:2.05;return (n?[[-1,-.35],[1,-.35],[-1,.6],[1,.6]]:[[-1,0],[1,0],[0,-1],[0,1],[.7,.7],[-.7,.7]]).map(([u,v])=>{const x=n?u*r:u*r,z=n?v:v*r;return {d:12-Z-(-x*Math.sin(a)+z*Math.cos(a)),w:-X-(x*Math.cos(a)+z*Math.sin(a)),act:'moto',n,car:kind,label:'Avvia il motore, guarda e compra'}})}),
  {d:23.2,w:-3.5,act:'legacy',label:'Parla con la consulente · tutte le moto'}]})
// San Nicola al Mare: chiesa in centro (grafica in navata.js)
ROOMS.push({name:'San Nicola al Mare',type:'chiesa',sign:'SAN NICOLA',hue:'#e8c46a',road:CHIESA.road,dir:CHIESA.dir,...SANNICOLA,hall:1,items:[]})
// KFC all'angolo del palazzo d'epoca (grafica in kfc.js e salakfc.js)
ROOMS.push({name:'KFC',type:'pollo',sign:'KFC',hue:'#ff5648',road:KFC.road,dir:KFC.dir,...SALAK,hall:1,items:[]})
// Roadhouse, steak house con parcheggio (grafica in roadhouse.js e salaroad.js)
ROOMS.push({name:'Roadhouse',type:'griglia',sign:'ROADHOUSE',hue:'#ff8a4a',road:GRIGLIA.road,dir:GRIGLIA.dir,...SALAG,hall:1,items:[]})
// Fitness Center, palestra a due piani (grafica in fitcenter.js e salafit.js)
ROOMS.push({name:'Fitness Center',type:'fitness',sign:'FITNESS CENTER',hue:'#ffb27a',road:FITNESS.road,dir:FITNESS.dir,...SALAF,hall:1,items:[]})
// RIVA MARKET, supermercato con parcheggio (grafica in rivamarket.js e salamercato.js)
ROOMS.push({name:'Supermercato Riva',type:'super',sign:'RIVA MARKET',hue:'#9fdc7a',road:MERCATO.road,dir:MERCATO.dir,...SALAM,hall:1,items:[]})
// Ospedale San Nicola: pronto soccorso, degenza, ambulatorio (grafica in sannicola.js e salaospedale.js)
ROOMS.push({name:'Ospedale San Nicola',type:'osp',sign:'OSPEDALE SAN NICOLA',hue:'#7fd8ff',road:OSPEDALE.road,dir:OSPEDALE.dir,...SALAO,hall:1,items:[]})
// officina Speedworks: capannone 32 x 28 con le porte grandi, si entra in macchina (grafica in speedworks.js)
ROOMS.push({name:'Speedworks Performance',type:'tuning',sosta:8,sign:'SPEEDWORKS',hue:'#ff4b3a',road:OFFICINA.road,dir:-1,z:OFFICINA.z+8,face:70,depth:28,half:16,hall:1,counter:[21,-11.4,3],clerk:'construction_male_03',
  items:[{m:'security_camera_01',d:.7,w:15.4,f:'F',y:5.6,k:1.6},{m:'classic_laptop',d:21,w:-11.9,f:'F',y:1.05,k:.6},{m:'cardboard_box_01',d:26.6,w:8.4,f:'P',y:.34},{m:'cardboard_box_01',d:26.7,w:9.3,f:'+',y:.34},{m:'cardboard_box_01',d:1.2,w:-11.2,f:'P',y:.34},{m:'cardboard_box_01',d:5.4,w:-14.8,f:'P'},{m:'cardboard_box_01',d:6.1,w:-14.7,f:'+'},{m:'metal_stool_01',d:25.6,w:7.6,f:'P'},{m:'plastic_crate_02',d:23,w:-14.6,f:'P'},{m:'plastic_crate_02',d:23,w:-14.6,f:'P',y:.25},{m:'wall_clock',d:27.75,w:-3.4,f:'P',y:3.9,k:1.6}],
  people:[[17.6,-4.2,'+','construction_male_01',0],[9.6,-4.6,'-','gardener_male_01',0]],
  spots:[{d:19.6,w:-11.4,act:'store',label:'Parla con il meccanico'},{d:7.6,w:6.4,act:'store',label:'Elabora l’auto'},{d:7.6,w:12.4,act:'store',label:'Elabora l’auto'}]})
// aeroporto: aerostazione su due livelli (misure in aeroporto.js, grafica in salascalo.js)
ROOMS.push({name:'Aeroporto Riva Nova',type:'scalo',sign:'RIVA NOVA',hue:'#8fd0ff',road:SCALO.road,dir:SCALO.dir,...TERMINAL,hall:1,items:[]})
/** gioielli: nome, prezzo; chi li compra li può rivendere all'80% */
export const JEWELS=[['Collana di perle',1200],['Collana d’oro con rubino',3400],['Anello solitario',5200],['Fede in platino',900],['Bracciale Cartier Love',6900],['Anello con smeraldo',8800]]
// i ganci dei sacchi sono solo grafica
// i luoghi nuovi sempre in fondo: i salvataggi ricordano il numero del locale
ROOMS.push(...STANZE)
for(const r of ROOMS)for(const i of r.items)if(i.m==='chain'){delete i.m;i.chain=1}

/** Posto in città di una stanza: il rettangolo interno, il punto dove si ferma l'auto e il banco */
export function placeOf(r,D){
 const sx=r.road*D,a=sx+r.dir*(r.face||FACE),b=a+r.dir*(r.depth||DEPTH),c=r.counter||[6,0],half=r.half||HALF
 return {name:r.name,type:r.type,sign:r.sign,hue:r.hue,room:r,sx,dir:r.dir,depth:r.depth||DEPTH,x:sx+r.dir*(r.sosta??(r.face||FACE)-9.3),z:r.z,cost:r.cost,rent:r.rent,drive:r.drive,x0:Math.min(a,b),x1:Math.max(a,b),z0:r.z-half,z1:r.z+half,cx:a+r.dir*c[0],cz:r.z+c[1]}
}
/** coordinate locali -> città */
export const at=(p,d,w)=>[p.sx+p.dir*((p.room?.face||FACE)+d),p.z+w]
/** angolo del personaggio (a=0 guarda verso -z) per un verso locale */
export const heading=(p,f)=>typeof f==='number'?f:f==='+'?Math.PI:f==='-'?0:(f==='F')===(p.dir>0)?Math.PI/2:-Math.PI/2
/** posizione e verso del commesso */
export function clerkSpot(p){const q=p.room.cassiere;if(q){const [x,z]=at(p,q[0],q[1]);return {x,z,a:heading(p,q[2])}}
 const [d,w]=p.room.counter||[11,0],[x,z]=at(p,d+1,w);return {x,z,a:heading(p,'P')}}
/** ostacoli per chi va a piedi: muri, vetrina con porta aperta larga 2,8 m, banco e arredi {x,z,hw,hl,low} */
export function roomSolids(p){
 const o=[],add=(d,w,sd,sw,low)=>{const [x,z]=at(p,d,w);o.push({x,z,hw:sd/2,hl:sw/2,low})}
 if(!p.room.hall){add(DEPTH+.1,0,.2,HALF*2);for(const s of [-1,1]){add(DEPTH/2,s*(HALF+.1),DEPTH,.2);add(-.1,s*(1.4+(HALF-1.4)/2),.2,HALF-1.4)}}
 const c=p.room.counter;if(c&&!p.room.hall)add(c[0],c[1],.8,c[2],true)
 for(const i of p.room.items){
  if(i.lift){for(const s of [-1.45,1.45])add(i.d,i.w+s,.4,.4);continue}
  if(i.muro){add(i.d,i.w,i.f==='P'?1:i.muro,i.f==='P'?i.muro:1);continue}
  const b=i.pz?i.ing:i.banco?[i.banco,.78,1]:i.vaso?[1.75,.6,1]:i.steel?[i.steel[0],i.steel[2],1]:i.tires?[.75,.75,1]:i.dj?[2.6,.9,1]:i.rack?SIZE.rack:i.box&&i.m?[i.box[0],i.box[2],i.box[1]<1.2]:SIZE[i.m];if(!b||(i.y>.3&&i.m!=='sacco'))continue
  const k=i.m==='frigo'||i.m==='round_wooden_table_01'?i.k||1:1,turn=i.f==='+'||i.f==='-';add(i.d,i.w,(turn?b[0]:b[1])*k,(turn?b[1]:b[0])*k,!!b[2])
 }
 return o
}
/** punto d'azione a portata di mano dentro una stanza, o null */
export function spotNear(p,s){
 let best=null,bd=1.55
 for(const q of p?.room?.spots||[]){if(!q.cella!==!s.jail||q.lv!=null&&q.lv!==piede.lv)continue;const [x,z]=at(p,q.d,q.w),d=Math.hypot(x-s.x,z-s.z);if(d<bd){bd=d;best=q}}
 return best
}

/** Cose da mangiare e bere: nome, prezzo, salute e, se si può mettere nello zaino, 1 */
export const MENU={...MENU_NUOVI,
 market:[['Panino',60,35,1],['Barretta',25,15,1],['Frutta fresca',30,20,1],['Acqua',10,8,1],['Kit pronto soccorso',180,100,1]],
 pizza:[['Margherita',70,60],['Diavola e bibita',110,100],['Trancio da asporto',40,30,1],['Tiramisù',45,30],['Caffè',15,10]],
 cafe:[['Espresso',10,8],['Cappuccino e cornetto',30,25],['Panino caldo',45,35,1],['Pizzetta',35,28,1],['Bibita energetica',40,25,1],['Snack da viaggio',20,14,1]],
 dutyfree:[['Cioccolato svizzero',45,30,1],['Torrone della Riviera',35,24,1],['Biscotti da viaggio',25,18,1],['Acqua',10,8,1],['Kit da viaggio con cerotti',160,90,1]],
 bar:[['Caffè',10,8],['Cornetto',18,15,1],['Cappuccino e cornetto',30,25],['Tramezzino',35,28,1],['Spritz',45,20],['Torta di carote',40,30]],
 burger:[['Hamburger',55,45,1],['Doppio Riviera',90,75,1],['Patatine',30,20,1],['Menu completo',130,100],['Bibita grande',20,12,1]],
 pollo:[['Bucket da 8 pezzi',190,100],['Croccante',85,70,1],['Doppio Croccante',110,90,1],['Tenders 5 pezzi',75,55,1],['Alette piccanti',70,50,1],['Menu completo',140,100],['Patatine',30,20,1],['Bibita grande',20,12,1]],
 griglia:LISTINO,
 fitness:[['Energy drink',40,25,1],['Frullato proteico',55,40],['Barretta proteica',30,20,1],['Acqua',10,8,1],['Banana',12,12,1],['Snack salato',20,14,1],['Caffè',15,10]],
 gelato:[['Cono due gusti',25,18],['Coppa grande',45,32],['Granita al limone',30,20],['Torta fragole e cioccolato',50,40],['Caffè affogato',30,18]],
 snack:[['Patatine in busta',15,12,1],['Barretta',25,15,1],['Biscotti',20,14,1],['Cornetto',18,15,1],['Banana',12,12,1],['Gomme da masticare',6,2,1]],
 vending:[['Bibita fresca',20,12,1],['Acqua',10,8,1],['Merendina',18,14,1],['Bibita energetica',40,25,1]],
 cart:[['Espresso',10,8],['Panino con porchetta',50,40,1],['Hot dog',40,32,1],['Limonata',20,15,1]],
 club:[['Cocktail Aurora',60,20],['Analcolico alla frutta',40,22],['Stuzzichini',35,25]],
 cage:[['Bibita al banco',30,20],['Tramezzino',55,40]]
}
/** quanti pezzi stanno nello zaino */
export const BAG=12
/** Compra una cosa del menu: si mangia subito; se stai già bene va nello zaino, o si consuma lo stesso quando non si può portare via. Restituisce {ok,text} */
export function buyFood(data,m,hp){
 if(!m)return {ok:false,text:''}
 const [name,price,heal,carry]=m,bag=data.food??=[],full=hp>=100&&!!carry
 if(full&&bag.length>=BAG)return {ok:false,text:'ZAINO PIENO'}
 if(data.credits<price)return {ok:false,text:'FONDI INSUFFICIENTI'}
 data.credits-=price
 if(full){bag.push([name,heal]);return {ok:true,hp,text:name.toUpperCase()+' · -'+price+' CR · NELLO ZAINO '+bag.length+'/'+BAG}}
 return {ok:true,hp:Math.min(100,hp+heal),eat:name,text:name.toUpperCase()+' · -'+price+' CR'+(hp<100?' · SALUTE +'+heal:'')}
}
/** Mangia la cosa numero i dello zaino */
export function eatFood(data,i,hp){
 const q=data.food?.[i];if(!q)return {ok:false,text:'ZAINO VUOTO · COMPRA QUALCOSA DA MANGIARE'}
 if(hp>=100)return {ok:false,text:'STAI GIÀ BENE'}
 data.food.splice(i,1);return {ok:true,hp:Math.min(100,hp+q[1]),eat:q[0],text:q[0].toUpperCase()+' · SALUTE +'+q[1]}
}
/** Completi: nome, colore della stoffa, prezzo. Il primo è quello di partenza */
export const OUTFITS=[['Antracite',null,0],['Blu notte',0x1d3557,350],['Bordeaux',0x6b1a2b,420],['Sabbia',0xb79f78,420],['Verde bosco',0x2f4a36,480],['Bianco Riviera',0xd8d4cb,900],['Nero opaco',0x101114,1200]]

const REEL=['🍒','🍋','🔔','⭐','7️⃣']
/** Slot: tre rulli. Restituisce {reels,win} con la vincita in crediti; ritorno medio circa 87% */
export function spinSlot(bet,rnd=Math.random){
 const w=[.36,.28,.2,.11,.05],pick=()=>{let r=rnd(),i=0;while(i<4&&(r-=w[i])>=0)i++;return i}
 const r=[pick(),pick(),pick()],pays=[4,8,18,50,250]
 const k=r[0]===r[1]&&r[1]===r[2]?pays[r[0]]:r.filter(i=>!i).length===2?1.05:0
 return {idx:r,reels:r.map(i=>REEL[i]),win:Math.round(bet*k)}
}
const RED=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36])
/** Roulette europea: on = 'rosso' | 'nero' | 'pari' | 'dispari' | 'zero' */
export function spinRoulette(bet,on,rnd=Math.random){
 const n=Math.floor(rnd()*37),color=!n?'verde':RED.has(n)?'rosso':'nero'
 const ok=on==='zero'?!n:n>0&&(on===color||on==='pari'&&n%2===0||on==='dispari'&&n%2===1)
 return {n,color,win:ok?bet*(on==='zero'?36:2):0}
}
const NAMES=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
/** valore di una mano di blackjack, con l'asso 1 o 11 */
export function handValue(h){let t=0,a=0;for(const c of h){t+=Math.min(10,c+1);if(!c)a++}return a&&t+10<=21?t+10:t}
export const cards=h=>h.map(c=>NAMES[c]).join(' ')
/** Nuova mano: due carte al giocatore, una scoperta al banco */
export function deal(bet,rnd=Math.random){const c=()=>Math.floor(rnd()*13);return {bet,me:[c(),c()],bank:[c()],over:false,win:0}}
/** hit = pesca, altrimenti stai: il banco tira fino a 17 */
export function playHand(g,hit,rnd=Math.random){
 if(g.over)return g
 const c=()=>Math.floor(rnd()*13)
 if(hit){g.me.push(c());if(handValue(g.me)>21){g.over=true;g.text='Hai sballato'}if(handValue(g.me)!==21)return g}
 while(handValue(g.bank)<17)g.bank.push(c())
 const m=handValue(g.me),b=handValue(g.bank);g.over=true
 g.win=b>21||m>b?m===21&&g.me.length===2?Math.round(g.bet*2.5):g.bet*2:m===b?g.bet:0
 g.text=g.win>g.bet?'Hai vinto':g.win?'Pareggio':'Vince il banco';return g
}
/** velocità di corsa in più guadagnata in palestra: fino al 20% */
