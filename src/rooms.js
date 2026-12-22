// Interni profondi scavati nei palazzi: arredi, persone, punti dove si fa qualcosa e regole dei giochi.
// Solo dati e logica (niente grafica): li usano town.js, solid.js, interiors.js e tools/prova_urti.mjs.
// Coordinate locali: d = metri dalla porta verso il fondo, w = metri di lato (asse z della città).
// `f` è dove guarda l'oggetto: 'P' porta, 'F' fondo, '+' e '-' i due lati.
export const DEPTH=12,HALF=9.3,FACE=17.3

// ingombro a terra [largo, profondo] con il davanti verso chi guarda; low = la vista ci passa sopra
export const SIZE={sofa_03:[2.7,.95,1],modern_arm_chair_01:[.8,.95,1],modern_coffee_table_01:[.6,1.2,1],gothicbed_01:[1.5,2.05,1],classicnightstand_01:[.57,.42,1],modern_wooden_cabinet:[2.44,.52,1],
 drawer_cabinet:[1.14,.5],steel_frame_shelves_03:[2.35,.72],electric_stove:[.5,.65,1],round_wooden_table_01:[1.4,1.4,1],dining_chair_02:[.43,.55,1],metal_office_desk:[2,.95,1],schoolchair_01:[.55,.65,1],wheelchair_01:[.8,1.05,1],
 slot:[.8,.8],blackjack:[1.95,1.3,1],tapis:[1.85,1,1],panca:[2.3,1.5,1],manubri:[1.7,1.2,1],letto_osp:[2.1,1.3,1],frigo:[1.36,.8],distributore:[1,.9],manichino:[.4,.35],stender:[1.7,.35],
 bar_chair_round_01:[.45,.45,1],cardboard_box_01:[.4,.5,1],plastic_crate_02:[.5,.4,1],wooden_display_shelves_01:[.4,1.1],sacco:[.5,.5],table:[1.5,.9,1],roul:[3,1.35,1],bars:[3.4,.12],oven:[2,1.2],block:[1,1]}
const row=(m,f,d,ws,o)=>ws.map(w=>({m,d,w,f,...o})),col=(m,f,ds,w,o)=>ds.map(d=>({m,d,w,f,...o}))
const seats=(d,w)=>[{m:'round_wooden_table_01',d,w,f:'P',k:.76},{m:'dining_chair_02',d,w:w-1,f:'+'},{m:'dining_chair_02',d,w:w+1,f:'-'}]
const food=(d,w,f)=>['long_life_food','russian_food_cans_01','all_purpose_cleaner'].map((g,i)=>({fill:g,d,w,f,i}))

/** Le stanze: door z del palazzo, banco `counter` [d,w,lunghezza], `items` arredi, `people` [d,w,verso,modello,seduto], `spots` azioni */
export const ROOMS=[
 {name:'Casa tua',type:'home',sign:'CASA',hue:'#ffd9a0',road:0,dir:-1,z:66.8,floor:'herringbone_parquet',wall:0xd9cfc0,
  items:[{m:'gothicbed_01',d:10.7,w:-6.4,f:'P'},{m:'classicnightstand_01',d:11.6,w:-5.1,f:'P'},{m:'classicnightstand_01',d:11.6,w:-7.7,f:'P'},{m:'drawer_cabinet',d:11.6,w:-2.6,f:'P'},{m:'ornate_mirror_01',d:11.88,w:-.9,f:'P',y:1.15,k:1.4},
   {m:'modern_wooden_cabinet',d:4.6,w:8.9,f:'-'},{tv:1,d:4.6,w:9.1,f:'-',y:1.45},{m:'sofa_03',d:4.6,w:4.9,f:'+'},{m:'modern_coffee_table_01',d:4.6,w:6.7,f:'P'},{m:'modern_arm_chair_01',d:2.4,w:6.4,f:'F'},{rug:[3.4,4.4],d:4.6,w:6.4,c:0x6d3b33},
   {m:'electric_stove',d:11.55,w:4.2,f:'P'},{m:'block',box:[3.2,.92,.66],d:11.6,w:6.1,f:'P',c:0xe9e6df},{m:'frigo',d:11.5,w:8.4,f:'P',k:.92},{m:'round_wooden_table_01',d:8.6,w:6.3,f:'P',k:.76},{m:'dining_chair_02',d:8.6,w:5.2,f:'+'},{m:'dining_chair_02',d:8.6,w:7.4,f:'-'},
   {m:'metal_office_desk',d:3.4,w:-8.7,f:'+'},{m:'classic_laptop',d:3.4,w:-8.75,f:'+',y:.8,k:.6},{m:'dining_chair_02',d:3.4,w:-7.6,f:'-'},{m:'potted_plant_04',d:.8,w:-8.6,f:'P',k:4},{m:'potted_plant_04',d:.8,w:8.6,f:'P',k:4},{m:'chandelier_01',d:4.6,w:6.4,f:'P',y:3.2},{m:'chandelier_01',d:7.5,w:-5,f:'P',y:3.2},
   {art:1,d:7.4,w:-9.22,f:'+',y:1.9},{art:2,d:8.8,w:9.22,f:'-',y:1.9},{m:'wall_clock',d:11.93,w:5.4,f:'P',y:2.1}],
  spots:[{d:9.2,w:-5.4,act:'sleep',label:'Dormi e salva'},{d:10.6,w:-2.4,act:'wardrobe',label:'Cambia vestiti'},{d:10.4,w:7.6,act:'snack',label:'Mangia qualcosa'}]},

 {name:'Ospedale Santa Marea',type:'hospital',sign:'OSPEDALE',hue:'#7fd8ff',road:-2,dir:-1,z:-57.2,floor:'interior_tiles',wall:0xe3ecec,counter:[9,-3,4],
  items:[...col('letto_osp','-',[2.4,5.6,8.8],7.9),{m:'medical_box',d:9,w:-1.7,f:'P',y:1.16},{m:'classic_laptop',d:9.1,w:-3.6,f:'F',y:1.16,k:.6},{m:'wheelchair_01',d:10.6,w:3.9,f:'P'},...col('schoolchair_01','+',[2,2.8,3.6,4.4,5.2],-8.7),
   {m:'drawer_cabinet',d:11.6,w:-6.2,f:'P'},{m:'drawer_cabinet',d:11.6,w:-7.5,f:'P'},{m:'korean_fire_extinguisher_01',d:.6,w:3.2,f:'F'},{m:'wall_clock',d:11.93,w:-3,f:'P',y:2.9,k:1.5},{m:'potted_plant_04',d:7,w:-8.6,f:'P',k:4},{cross:1,d:11.9,w:1.2,f:'P',y:2.4},{m:'distributore',d:11.3,w:-.2,f:'P'}],
  people:[[2.8,-8.6,'+','female_adult_08',1],[5.6,6.1,'+','business_female_01',0]],clerk:'female_adult_14',
  spots:[{d:7.6,w:-3,act:'heal',label:'Fatti curare · 150 CR'}]},

 {name:'Riva Market 24h',type:'market',sign:'MARKET 24H',hue:'#8dff9a',road:-1,dir:-1,z:57.2,floor:'interior_tiles',wall:0xe8e4d8,counter:[4.2,6.4,3],
  items:[...[3.6,6.2,8.8].flatMap(d=>[-3.2,-5.6].flatMap(w=>[{m:'steel_frame_shelves_03',d,w,f:'P'},...food(d,w,'P')])),...row('frigo','P',11.5,[-7.4,-6,-4.6,-3.2,-1.8]),{m:'cashregister_01',d:4.2,w:5.6,f:'F',y:1.16,k:.8},{m:'distributore',d:1,w:-8.6,f:'+'},
   {m:'plastic_crate_02',d:11.3,w:3,f:'P'},{m:'plastic_crate_02',d:11.3,w:3,f:'P',y:.25},{m:'cardboard_box_01',d:11.2,w:3.9,f:'P'},{m:'cardboard_box_01',d:11.3,w:4.6,f:'+'},{m:'cardboard_box_01',d:11.2,w:3.9,f:'+',y:.34},{m:'steel_frame_shelves_03',d:9.6,w:8.8,f:'-'},...food(9.6,8.8,'-'),{m:'security_camera_01',d:.5,w:8.8,f:'F',y:3.5}],
  people:[[7.5,-4,'F','female_adult_02',0]],clerk:'male_adult_04',
  spots:[{d:4.2,w:4.8,act:'store',label:'Compra alla cassa'},{d:3.1,w:6.4,act:'store',label:'Compra alla cassa'},{d:10.4,w:-4.6,act:'drink',label:'Bibita energetica · 40 CR'}]},

 {name:'Moda Levante',type:'fashion',sign:'MODA LEVANTE',hue:'#ffb6d5',road:-1,dir:1,z:-190.8,floor:'marble_01',wall:0xefe9e0,counter:[9,5.4,3.4],
  items:[...[2.6,5,7.4].map((d,i)=>({m:'stender',d,w:-7.9,f:'+',cloth:i})),...[4,7].map((d,i)=>({m:'stender',d,w:-3.6,f:'P',cloth:i+3})),...row('manichino','P',1.1,[-6.4,-4.6,4.6,6.4]),{m:'table',box:[1.8,.8,.9],d:4.4,w:3.6,f:'P',c:0x5b4030},{shirts:1,d:4.4,w:3.6,f:'P',y:.8},
   {m:'cashregister_01',d:9,w:6.3,f:'F',y:1.16,k:.8},{mirror:[1.6,2.4],d:11.88,w:-2.6,f:'P',y:1.35},{mirror:[1.6,2.4],d:11.88,w:-5,f:'P',y:1.35},{m:'modern_arm_chair_01',d:10.6,w:-7.6,f:'P'},{m:'chandelier_01',d:4.4,w:3.6,f:'P',y:3.2},{m:'chandelier_01',d:6,w:-5.6,f:'P',y:3.2},{m:'potted_plant_04',d:11.3,w:1,f:'P',k:4},...col('wooden_display_shelves_01','-',[4,5.4],9)],
  people:[[5.8,-5.6,'+','female_adult_17',0]],clerk:'business_female_01',
  spots:[{d:7.8,w:5.4,act:'store',label:'Scegli un completo'},{d:10.2,w:-3.8,act:'store',label:'Provati un completo'}]},

 {name:'Pizzeria da Nino',type:'pizza',sign:'PIZZERIA DA NINO',hue:'#ff9d5c',road:0,dir:-1,z:-66.8,floor:'floor_tiles_06',brick:1,wall:0xffffff,counter:[8.6,-3.4,5],
  items:[...seats(3,-6.2),...seats(3,3.8),...seats(6.2,3.8),...seats(3,7.4),...seats(6.2,7.4),...seats(9.4,7.4),...[[3,3.8],[6.2,7.4],[3,-6.2]].map(([d,w])=>({m:'pizza',d,w,f:'P',y:.78})),{m:'pizza',d:8.6,w:-2.4,f:'P',y:1.16},{m:'pizza',d:8.6,w:-3.2,f:'P',y:1.16},
   {m:'oven',oven:1,d:11.3,w:-6.2,f:'P'},{m:'electric_stove',d:11.5,w:-1.4,f:'P'},{m:'cashregister_01',d:8.6,w:-5.2,f:'F',y:1.16,k:.8},{m:'wine_bottles_01',d:11.8,w:-3.4,f:'P',y:2.02},{m:'wine_bottles_01',d:11.8,w:-2.6,f:'P',y:2.02},{box:[2.2,.05,.3],d:11.8,w:-3,f:'P',y:1.97,c:0x5b4030},
   ...[[3,3.8],[6.2,3.8],[3,7.4],[6.2,7.4],[3,-6.2],[9.4,7.4]].map(([d,w])=>({m:'hanging_industrial_lamp',d,w,f:'P',y:2.8})),{art:3,d:4.6,w:-9.2,f:'+',y:1.9},{art:4,d:4.6,w:9.2,f:'-',y:1.9},{m:'potted_plant_04',d:.8,w:-8.7,f:'P',k:4}],
  people:[[3,2.8,'+','male_adult_12',1],[3,4.8,'-','female_adult_03',1],[6.2,8.4,'-','male_adult_06',1]],clerk:'male_adult_17',
  spots:[{d:7.4,w:-3.4,act:'store',label:'Ordina da mangiare'},{d:7.4,w:-5,act:'store',label:'Ordina da mangiare'}]},

 {name:'Casinò Stella',type:'casino',sign:'CASINÒ STELLA',hue:'#ffd23e',road:-4,dir:1,z:-57.2,carpet:0x6a1420,wall:0x4a2430,counter:[10,5.6,4.4],
  items:[...col('slot','+',[2,3.2,4.4,5.6,6.8,8],-8.7),...col('slot','-',[2,3.2,4.4,5.6],8.7),{roul:1,m:'roul',d:5.2,w:0,f:'P'},{m:'blackjack',d:9.6,w:-3.6,f:'P'},{m:'blackjack',d:5,w:4.4,f:'P'},...row('bar_chair_round_01','P',8.9,[4.2,5.2,6.2,7.2]),
   {m:'wine_bottles_01',d:11.8,w:5,f:'P',y:1.6},{m:'wine_bottles_01',d:11.8,w:6.2,f:'P',y:1.6},{m:'wine_bottles_01',d:11.8,w:5.6,f:'P',y:2.2},{box:[3,.05,.3],d:11.8,w:5.6,f:'P',y:1.55,c:0x3a2418},{box:[3,.05,.3],d:11.8,w:5.6,f:'P',y:2.15,c:0x3a2418},...[[5.2,0],[5,-6],[5,6],[9.6,-3.6]].map(([d,w])=>({m:'chandelier_01',d,w,f:'P',y:3,k:1.3})),{m:'security_camera_01',d:.5,w:-8.6,f:'F',y:3.5}],
  people:[[4.4,-7.7,'-','male_adult_08',0],[6.4,.6,'P','business_male_02',0],[10.7,-3.6,'P','female_adult_05',0],[3.9,-1,'F','female_adult_01',0]],clerk:'business_male_02',
  spots:[...[2,3.2,5.6,6.8,8].map(d=>({d,w:-7.7,act:'slot',label:'Slot machine'})),...[2,3.2,4.4,5.6].map(d=>({d,w:7.7,act:'slot',label:'Slot machine'})),{d:4,w:.6,act:'roulette',label:'Roulette'},{d:8.4,w:-3.6,act:'blackjack',label:'Blackjack'},{d:8.3,w:5.6,act:'cage',label:'Bar e cassa'}]},

 {name:'Commissariato',type:'police',sign:'COMMISSARIATO',hue:'#6fa8ff',road:-3,dir:1,z:-190.8,floor:'laminate_floor_02',wall:0xc9d2dc,counter:[4.6,-3.6,4],
  items:[{m:'metal_office_desk',d:6.2,w:4.2,f:'P'},{m:'classic_laptop',d:6.3,w:4.2,f:'P',y:.8,k:.6},{m:'metal_office_desk',d:9.4,w:4.2,f:'P'},{m:'classic_laptop',d:9.5,w:4.2,f:'P',y:.8,k:.6},{m:'metal_office_desk',d:6.2,w:7.6,f:'P'},{m:'classic_laptop',d:6.3,w:7.6,f:'P',y:.8,k:.6},...row('drawer_cabinet','P',11.6,[3,4.3,5.6,6.9]),...row('schoolchair_01','F',.9,[5,5.8,6.6,7.4]),
   ...[-7.4,-3.9].flatMap(w=>[{m:'bars',bars:1,d:8.4,w,f:'P'},{bench:1,box:[2.2,.42,.6],d:11.5,w,f:'P',c:0x8a8f94}]),{m:'block',box:[.14,4.1,3.6],d:10.2,w:-5.65,f:'P',c:0xaeb6bd},{m:'block',box:[.14,4.1,3.6],d:10.2,w:-2.1,f:'P',c:0xaeb6bd},{m:'wall_clock',d:11.93,w:.6,f:'P',y:2.7,k:1.5},{m:'security_camera_01',d:.5,w:-8.6,f:'F',y:3.5},{m:'korean_fire_extinguisher_01',d:11.4,w:1.6,f:'P'}],
  people:[[7.2,4.2,'P','police_male_03',0],[10.4,4.2,'P','police_female_01',0],[10.6,-7.4,'P','male_adult_14',0],[2.4,3.2,'-','police_male_06',0]],clerk:'police_male_01',
  spots:[{d:3.4,w:-3.6,act:'surrender',label:'Parla con l’agente'}]},

 {name:'Palestra Ferro',type:'gym',sign:'PALESTRA FERRO',hue:'#ff6b5e',road:-2,dir:1,z:190.8,floor:'rubber_tiles',wall:0xb9bcc0,counter:[3,6.4,2.8],
  items:[...col('tapis','-',[2.4,4,5.6],-7.9),{m:'panca',d:9.6,w:-6.6,f:'P'},{m:'panca',d:9.6,w:-3.2,f:'P'},{m:'manubri',d:11,w:.6,f:'P'},...row('sacco','P',7.6,[3.6,5.6,7.6],{y:1.3}),...row('chain','P',7.6,[3.6,5.6,7.6]),{mirror:[7,2.2],d:11.9,w:-5,f:'P',y:1.5},{mirror:[4,2.2],d:4,w:-9.24,f:'+',y:1.5},{m:'distributore',d:11.3,w:8.4,f:'P'},{m:'wall_clock',d:11.93,w:3.4,f:'P',y:2.7,k:1.5},{m:'plastic_crate_02',d:.8,w:-4.4,f:'P'}],
  people:[[9.6,-1.2,'-','male_adult_01',0]],clerk:'male_adult_08',
  spots:[...[3.6,5.6,7.6].map(w=>({d:6.5,w,act:'punch',label:'Colpisci il sacco'})),...[2.4,4,5.6].map(d=>({d,w:-6.5,act:'train',label:'Corri sul tapis roulant'})),{d:8.2,w:-6.6,act:'train',label:'Solleva pesi'},{d:8.2,w:-3.2,act:'train',label:'Solleva pesi'},{d:9.6,w:.6,act:'train',label:'Usa i manubri'}]}
]
// i ganci dei sacchi sono solo grafica
for(const r of ROOMS)for(const i of r.items)if(i.m==='chain'){delete i.m;i.chain=1}

/** Posto in città di una stanza: il rettangolo interno, il punto dove si ferma l'auto e il banco */
export function placeOf(r,D){
 const sx=r.road*D,a=sx+r.dir*FACE,b=a+r.dir*DEPTH,c=r.counter||[6,0]
 return {name:r.name,type:r.type,sign:r.sign,hue:r.hue,room:r,sx,dir:r.dir,depth:DEPTH,x:sx+r.dir*8,z:r.z,x0:Math.min(a,b),x1:Math.max(a,b),z0:r.z-HALF,z1:r.z+HALF,cx:a+r.dir*c[0],cz:r.z+c[1]}
}
/** coordinate locali -> città */
export const at=(p,d,w)=>[p.sx+p.dir*(FACE+d),p.z+w]
/** angolo del personaggio (a=0 guarda verso -z) per un verso locale */
export const heading=(p,f)=>f==='+'?Math.PI:f==='-'?0:(f==='F')===(p.dir>0)?Math.PI/2:-Math.PI/2
/** posizione e verso del commesso */
export function clerkSpot(p){const [d,w]=p.room.counter||[11,0],[x,z]=at(p,d+1,w);return {x,z,a:heading(p,'P')}}
/** ostacoli per chi va a piedi: muri, vetrina con porta aperta larga 2,8 m, banco e arredi {x,z,hw,hl,low} */
export function roomSolids(p){
 const o=[],add=(d,w,sd,sw,low)=>{const [x,z]=at(p,d,w);o.push({x,z,hw:sd/2,hl:sw/2,low})}
 add(DEPTH+.1,0,.2,HALF*2);for(const s of [-1,1]){add(DEPTH/2,s*(HALF+.1),DEPTH,.2);add(-.1,s*(1.4+(HALF-1.4)/2),.2,HALF-1.4)}
 const c=p.room.counter;if(c)add(c[0],c[1],.8,c[2],true)
 for(const i of p.room.items){
  const b=i.box&&i.m?[i.box[0],i.box[2],i.box[1]<1.2]:SIZE[i.m];if(!b||(i.y>.3&&i.m!=='sacco'))continue
  const k=i.m==='frigo'||i.m==='round_wooden_table_01'?i.k||1:1,turn=i.f==='+'||i.f==='-';add(i.d,i.w,(turn?b[0]:b[1])*k,(turn?b[1]:b[0])*k,!!b[2])
 }
 return o
}
/** punto d'azione a portata di mano dentro una stanza, o null */
export function spotNear(p,s){
 let best=null,bd=1.55
 for(const q of p?.room?.spots||[]){const [x,z]=at(p,q.d,q.w),d=Math.hypot(x-s.x,z-s.z);if(d<bd){bd=d;best=q}}
 return best
}

/** Cose da mangiare e bere: prezzo e salute */
export const MENU={
 market:[['Panino',60,35],['Barretta',25,15],['Kit pronto soccorso',180,100]],
 pizza:[['Margherita',70,60],['Diavola e bibita',110,100],['Caffè',15,10]],
 cage:[['Bibita al banco',30,20],['Tramezzino',55,40]]
}
/** Completi: nome, colore della stoffa, prezzo. Il primo è quello di partenza */
export const OUTFITS=[['Antracite',null,0],['Blu notte',0x1d3557,350],['Bordeaux',0x6b1a2b,420],['Sabbia',0xb79f78,420],['Verde bosco',0x2f4a36,480],['Bianco Riviera',0xd8d4cb,900],['Nero opaco',0x101114,1200]]

const REEL=['🍒','🍋','🔔','⭐','7️⃣']
/** Slot: tre rulli. Restituisce {reels,win} con la vincita in crediti; ritorno medio circa 87% */
export function spinSlot(bet,rnd=Math.random){
 const w=[.36,.28,.2,.11,.05],pick=()=>{let r=rnd(),i=0;while(i<4&&(r-=w[i])>=0)i++;return i}
 const r=[pick(),pick(),pick()],pays=[4,8,18,50,250]
 const k=r[0]===r[1]&&r[1]===r[2]?pays[r[0]]:r.filter(i=>!i).length===2?1.05:0
 return {reels:r.map(i=>REEL[i]),win:Math.round(bet*k)}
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
export const fitness=data=>1+Math.min(5,data?.fit||0)*.04
