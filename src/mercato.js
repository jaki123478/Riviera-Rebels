// RIVA MARKET: supermercato con parcheggio. Solo misure, ostacoli, reparti, persone e azioni.
// La grafica è in rivamarket.js (fuori) e salamercato.js (dentro), gli arredi in scaffali.js. Coordinate locali: X lungo la strada, Z verso la strada.
const D=124,H=Math.PI/2,PI=Math.PI
/** sala: vetrata a Z 4, fondo a Z −22, X da −17 a 17, controsoffitto a 4,5 m */
export const M={fronte:3.7,vetro:4,fondo:-22,x0:-17,x1:17,porta:-9,alto:4.5}
export const MERCATO={kind:'mercato',road:-3,dir:-1,z:186,sx:-3*D,u:-3*D-D/2,gates:[[-32,-22],[20,30]],
 lamps:[[-21,27],[1,27],[21,27],[-40.6,8],[40.6,2]],palms:[],
 plants:[[-19.6,40.8,1,.62,.42],[-8,41,2,.6,.42],[4,40.8,1,.66,.42],[14,41,2,.58,.42],[33.5,40.6,1,.62,.42],[-36,40.6,2,.64,.42],
  ...[-30,-18,-6,6,18,32].map((z,i)=>[-42.8,z,i%2?1:2,.58+i%3*.08,.4]),...[-30,-18,-4,12,28].map((z,i)=>[42.8,z,i%2?2:1,.56+i%3*.08,.4]),...[-34,-20,-6,8,22,36].map((x,i)=>[x,-42.8,i%2?1:2,.66+i%3*.08,.3])]}
/** aiuole [X, Z, larghezza, profondità] e ciuffi di graminacee [X, Z, larghezza, profondità, quanti] */
export const AIUOLE=[[-6,41,28,4.4],[13.6,41,8,4.4],[37,41,10,4.4],[-37.6,41,8,4.4],[-42.7,-2,2.8,70],[42.7,-4,2.8,66]]
export const CIUFFI=[[-6,40.2,26,1.2,22],[13.6,40.2,7,1.2,7],[37,40.2,8.6,1.2,8],[-37.6,40.2,6.6,1.2,6]]
export const PASSO=2.72,FILE={davanti:[-18,19,16.4],mezzo:[-18,19,37.2]}
const stalli=(x0,x1)=>[...Array(Math.floor((x1-x0)/PASSO+.01))].map((_,i)=>x0+(i+.5)*PASSO)
export const STALLI={davanti:stalli(-18,19),mezzo:stalli(-18,19)}
/** auto in sosta [modello, colore, X, Z, giro] */
export const SOSTE=[['urus',0xd8d9d6,STALLI.davanti[9],19.3,0],['m3gtr',0x3a5a8c,STALLI.davanti[4],19.2,180],['miata',0x8c1f1c,STALLI.mezzo[2],34.2,0],['sc300',0x2b2f34,STALLI.mezzo[7],34.2,180],['rx7',0xc9c7bf,STALLI.mezzo[11],34.3,0]]
/** ricovero dei carrelli nel parcheggio e colonne della pensilina */
export const RICOVERO={x:22.6,z:18.6,w:2.6,d:6.4},COLONNE=[-16.6,-12.4,-5.6,.2,6,11.6,16.6],TOTEM=[-17.6,42.4]
// ---- arredi [X, Z, giro, variante] ----
const fila=(n,z,p)=>[...Array(n)].map((_,k)=>z-k*p)
export const ISOLE=[[-10.4,-5.6],[-10.4,-10.4]]
export const ORTO=ISOLE.flatMap(([x,z],i)=>[[x-.86,z+.49,0,i],[x+.86,z+.49,0,i+1],[x-.86,z-.49,PI,i+2],[x+.86,z-.49,PI,i+3],[x-2.22,z,-H,i+1],[x+2.22,z,H,i+2]])
export const CORSIE=[-4.4,-1.2,2,5.2],GONDOLE=CORSIE.flatMap((x,i)=>fila(5,-7.4,1.3).map(z=>[x,z,H,[0,1,2,3][i]])),TESTATE=CORSIE.flatMap((x,i)=>[[x,-6.49,0,[1,0,3,2][i]],[x,-13.51,PI,[4,2,1,0][i]]])
export const LATTE=[...fila(4,-7.6,1.48).flatMap(z=>[[8.5,z,-H,0],[9.32,z,H,1]]),[8.91,-6.45,0,1]]
export const FREEZER=fila(3,-7.2,2.16).map(z=>[12.5,z,H])
export const PARETE=[...fila(9,-4.4,1.5).map(z=>[16.5,z,-H,2]),...fila(8,-3.6,1.5).map(z=>[-16.5,z,H,0])]
export const BANCHI={panetteria:[-15.1,-13.24,-11.38],macelleria:[-7.4,-5.54,-3.68],pescheria:[-.2,1.66],gastronomia:[5.2,7.06,8.92,10.78]},ZB=-19.2
export const CASSE=[-3.2,0,3.2,6.4],ZC=-.6,AUTO=[10,11.6,13.2,14.8],ZA=1
export const COLONNINE=[[-6.6,-15.6],[3.6,-15.6],[11,-15.6],[-6.6,-3.6],[3.6,-3.9],[11,-3.9]]
export const CARRELLI=[...[...Array(7)].map((_,k)=>[-15.7,2.4-k*.3,0]),...[...Array(7)].map((_,k)=>[-14.6,2.4-k*.3,0])],CESTINI=[[-12.9,2.2],[-12.9,1.5],[-5.7,1.2]]
/** reparti: titolo e [prodotto, prezzo, salute] */
export const REPARTI={
 frutta:['Frutta e verdura',[['Mele del Trentino',12,12],['Banane',12,12],['Arance di Sicilia',14,14],['Pomodorini',16,12],['Insalata pronta',24,22]]],
 pane:['Pane e pasticceria',[['Panino al latte',12,12],['Focaccia calda',24,22],['Cornetto alla crema',18,16],['Pizzetta del forno',28,26]]],
 carne:['Macelleria',[['Pollo arrosto',68,55],['Polpette al sugo',48,40],['Panino con porchetta',42,38]]],
 pesce:['Pescheria',[['Insalata di mare',55,42],['Salmone affumicato',72,46],['Frittura mista',60,48]]],
 gastronomia:['Gastronomia',[['Lasagne al forno',65,55],['Arancino al ragù',25,24],['Parmigiana',58,48],['Panino con prosciutto',38,34]]],
 latticini:['Latticini e formaggi',[['Yogurt alla frutta',14,12],['Mozzarella fresca',28,22],['Formaggio stagionato',46,32],['Bibita al latte e cacao',16,14]]],
 pasta:['Pasta e riso',[['Insalata di pasta',34,28],['Insalata di riso',34,28],['Crackers salati',14,10]]],
 sughi:['Sughi e conserve',[['Olive in vasetto',18,12],['Tonno sott’olio',26,20],['Snack di legumi',16,12]]],
 dolci:['Biscotti e merende',[['Frollini',20,14],['Cioccolato fondente',25,16],['Merendina',18,14],['Barretta ai cereali',22,15]]],
 bevande:['Bevande',[['Acqua naturale',8,8],['Bibita all’arancia',18,12],['Limonata',16,12],['Bibita energetica',40,25],['Birra artigianale',30,12]]],
 surgelati:['Surgelati',[['Gelato in vaschetta',34,26],['Ghiaccioli',18,12],['Pizza pronta',36,32]]],
 cura:['Parafarmacia',[['Kit pronto soccorso',180,100],['Vitamine',60,35],['Cerotti',24,12]]]
}
/** quanti pezzi stanno nel cestino */
export const CESTINO=8
/** mette nel cestino il prodotto n del reparto; restituisce {ok,text} */
export function metti(cesto,reparto,n,liberi=CESTINO){const m=REPARTI[reparto]?.[1][n];if(!m)return {ok:false,text:''};if(cesto.length>=Math.min(CESTINO,liberi))return {ok:false,text:liberi<=cesto.length?'NELLO ZAINO NON CI STA ALTRO':'CESTINO PIENO'};cesto.push(m);return {ok:true,nome:m[0],text:m[0].toUpperCase()+' NEL CESTINO · '+cesto.length+' PEZZI · '+totale(cesto)+' CR'}}
export const totale=cesto=>cesto.reduce((a,m)=>a+m[1],0)
/** porta la spesa pagata (o rubata) nello zaino, fino a max pezzi */
export function insacca(cesto,zaino,max){let n=0;while(cesto.length&&zaino.length<max){const m=cesto.shift();zaino.push([m[0],m[2]]);n++}cesto.length=0;return n}
const k=(X,Z,o)=>({d:M.fronte-Z,w:-X,...o}),q=(X,Z,f,m,s=0)=>[M.fronte-Z,-X,f,m,s],R=(X,Z,reparto)=>k(X,Z,{act:'spesa',reparto,label:'Prendi · '+REPARTI[reparto][0]})
const g=(m,v,cosa,...p)=>({m,v,cosa,p:p.map(([X,Z,s,f])=>[M.fronte-Z,-X,s,f])})
export const SALAM={luce:0xfff6ea,face:62-M.fronte,depth:25.5,half:17,z:MERCATO.z,porta:-M.porta,sosta:8,counter:[M.fronte-ZC,-CASSE[1]-.95,2],cassiere:[M.fronte-ZC-.35,-CASSE[1]-1,'+'],clerk:'female_adult_06',
 people:[q(CASSE[2]+1,ZC+.35,'+','male_adult_14',2),q(-13.2,-20.5,'P','female_adult_05',2),q(-5.6,-20.5,'P','male_adult_10',2),q(.7,-20.5,'P','male_adult_18',2),q(8,-20.5,'P','female_adult_17',2),
  q(CASSE[2]-1,ZC+.2,'-','female_adult_15'),q(CASSE[2]-1.02,ZC-1.5,'P','male_adult_05'),q(11.6,.15,'P','male_adult_08',2),q(-8.2,-18,'F','female_adult_09')],
 giri:[
  g('female_adult_02',.75,'carrello',[-8.6,.2],[-5.75,-2.6],[-5.75,-5.2],[-6,-7.6,5],[-6,-14.7],[-2.8,-14.9],[-2.8,-11,5],[-2.8,-4.7],[-5.6,-4.7],[-5.75,-2.4]),
  g('male_adult_17',.7,'carrello',[7,-5],[6.9,-9.4,6],[6.9,-15],[3.6,-17.2,4],[.5,-15],[.4,-9,5],[.4,-4.7]),
  g('female_adult_11',.85,null,[14.6,-3.6],[14.6,-8.6,5,'+'],[14.6,-14.6],[13.6,-17.1],[9,-17.3,6,'F'],[-8.8,-16.9],[-14.2,-15.8],[-14.2,-8,5,'-'],[-14,-3],[-8.2,-2.75],[7.6,-2.75],[8.2,-4.75],[14.4,-4.75]),
  g('male_adult_02',.8,null,[-10.4,-8,5,'F'],[-13.9,-8.2],[-13.8,-15.6],[-13.2,-17.8,6,'F'],[-7,-14.4],[-7,-8])],
 spots:[...ISOLE.flatMap(([x,z])=>[R(x-.9,z+1.7,'frutta'),R(x+.9,z+1.7,'frutta'),R(x-.9,z-1.7,'frutta'),R(x+.9,z-1.7,'frutta'),R(x-3.5,z,'frutta'),R(x+3.4,z,'frutta')]),
  ...CORSIE.flatMap((x,i)=>[-7.8,-10,-12.2].flatMap(z=>[-1,1].map(s=>R(x+s*1.1,z,['pasta','sughi','dolci','bevande'][i])))),...CORSIE.map((x,i)=>R(x,-5.5,['sughi','pasta','bevande','dolci'][i])),
  ...[-8,-10.2,-12.2].flatMap(z=>[R(7.4,z,'latticini'),R(10.55,z,'surgelati')]),R(8.9,-5.3,'latticini'),...[-7.2,-9.4,-11.6].map(z=>R(13.7,z,'surgelati')),
  ...[-4.4,-6.6,-8.8].map(z=>R(15.4,z,'bevande')),...[-11,-13.4,-15.6].map(z=>R(15.4,z,'latticini')),...[-4,-6.4].map(z=>R(-15.4,z,'cura')),...[-8.8,-11.2,-13.6].map(z=>R(-15.4,z,'bevande')),
  ...BANCHI.panetteria.map(x=>R(x,ZB+1.25,'pane')),...BANCHI.macelleria.map(x=>R(x,ZB+1.3,'carne')),...BANCHI.pescheria.map(x=>R(x,ZB+1.3,'pesce')),...BANCHI.gastronomia.map(x=>R(x,ZB+1.3,'gastronomia')),
  ...[1].map(n=>k(CASSE[n]-1,ZC-.35,{act:'cassa',label:'Paga alla cassa',meta:[.34,1,-.62],f:Math.PI/2})),...AUTO.map(x=>k(x,ZA-.95,{act:'cassa',fai:1,label:'Cassa automatica'}))]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot') */
export function mercatoSolids(add){
 const T='foot',a=M.porta-1.35,b=M.porta+1.35
 add((-17.4+a)/2,4,(a+17.4)/2,.16);add((b+17.4)/2,4,(17.4-b)/2,.16);add(M.porta,4,1.35,.16,'car');for(const s of [-1,1])add(s*17.25,-9,.28,13.2,T);add(0,-22.2,17.5,.3,T);add(0,-9.5,17.5,13.3,'car')
 const box=(L,w,d)=>{for(const [x,z,g] of L){const t=Math.abs(Math.sin(g))>.7;add(x,z,(t?d:w)/2,(t?w:d)/2,T)}}
 for(const [x,z] of ISOLE)add(x,z,2.72,.98,T);for(const x of CORSIE)add(x,-10,.46,3.8,T);add(8.91,-9.4,.84,3.4,T);add(12.5,-9.36,.5,3.3,T);box(PARETE,1.5,.86)
 for(const [n,L] of Object.entries(BANCHI))for(const x of L)add(x,ZB,.95,n==='panetteria'?.46:.5,T);add(0,ZB-.4,16.9,.12,T)
 for(const x of CASSE)add(x,ZC,.5,1.32,T);for(const x of AUTO)add(x,ZA,.64,.32,T);for(const [x,z] of COLONNINE)add(x,z,.3,.3,T)
 add(-15.15,1.5,1.05,1.5,T);add(-5.1,.6,.05,1.85,T);add(8.7,-1,.05,1.86,T);add(12.4,ZA+.42,3.3,.05,T);for(const [x,z] of CESTINI)add(x,z,.3,.25,T);for(const s of [-1,1])add(M.porta+s*1.35,2.6,.07,.36,T)
 for(const x of COLONNE)add(x,6.9,.13,.13);add(RICOVERO.x-1.3,RICOVERO.z,.06,RICOVERO.d/2);add(RICOVERO.x+1.3,RICOVERO.z,.06,RICOVERO.d/2);add(RICOVERO.x,RICOVERO.z+1,.8,2)
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2);add(...TOTEM,1.2,.25);for(const [x,z] of MERCATO.lamps)add(x,z,.22,.22);for(const x of [-1.5,1,3.5])add(x,8.3,.1,.42)
 for(const [,,x,z] of SOSTE)for(const u of [-1.35,0,1.35])add(x,z+u,.9,.5)
}
