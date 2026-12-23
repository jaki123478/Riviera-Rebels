// Hotel de la Croisette e Grand Hotel Principe di Piemonte, sul lungomare: hall, suite al primo piano con l'ascensore, terrazza con piscina sul tetto del Principe, ristorante all'aperto. Solo misure, ostacoli, persone e azioni.
// La grafica è in luoghihotel.js (croisettefuori/dentro.js, principefuori/dentro.js). X lungo la strada, Z verso il mare.
import {lotto,metro,quote,arredata,girato,tondo} from './stanze.js'
import {croisette,principe} from './piante.js'
/** quote: suite della Croisette, suite del Principe, tetto del Principe, pedana del ristorante */
/** piscina sul tetto del Principe: vasca [x0,x1,z0,z1], gradini, pelo dell'acqua e fondo rispetto al lastrico */
export const PISCINAP={vasca:[18.4,35.6,-13.6,-4.4],scala:[18.4,21.2,-10.2,-7.8],sup:-.1,fondo:-1.6}
export const SUITEC=5.8,SUITEP=5.4,TETTO=21.3,DEHORS=.115
/** solo quello che sta davanti (hall) o dietro (suite) alla riga Z=-17 */
const parte=(d,su)=>({INGOMBRI:d.INGOMBRI.filter(q=>q[1]<-17===su),SEDUTE:d.SEDUTE.filter(q=>q[1]<-17===su),GENTE:d.GENTE.filter(q=>q[1]<-17===su)})
const muri=add=>{const b=(x0,x1,z0,z1,c='foot',lv)=>add((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2,Math.abs(z1-z0)/2,c,lv);return {b,due:(x0,x1,...a)=>{b(x0,x1,...a);b(-x1,-x0,...a)}}}

// ---- Hotel de la Croisette ----
export const FC=13.7
/** auto in sosta sull'anello d'ingresso: modello, colore, angolo sull'ellisse */
const anello=t=>[30*Math.cos(t),44-22*Math.sin(t),Math.atan2(30*Math.sin(t),22*Math.cos(t))*180/Math.PI-90]
export const SOSTEC=[['ghost',0x15161a,1.12],['granturismo',0x6d1420,1.86],['sl300',0xc9c4b8,.52],['chiron',0x14315e,2.62]].map(([k,c,t])=>[k,c,...anello(t)])
export const CROISETTE=lotto('croisette',0,-1,-434,{gates:[[-34,-26],[26,34]],lamps:[-1,1].flatMap(s=>[[5.3,41.9],[25,40.9],[35.3,32.4]].map(([x,z])=>[s*x,z])),
 palms:[[-41,40.6,1.05],[41,40.6,1.05],[-31.4,36.6,.95],[31.4,36.6,.95],[-41.5,20.5,1],[41.5,20.5,1]]})
const c=metro(CROISETTE,FC),game=d=>girato(d,a=>-a),C0=game(parte(croisette,false)),C1=game(parte(croisette,true)),{GENTE:[capoC,...restoC]}=C0
const HC=arredata(c,{...C0,GENTE:restoC},{lv:0,via:[0,11],ruoli:{concierge:'business_female_01',portiere:'business_male_01',cameriere:'male_adult_13',ospite:['female_adult_12','business_male_06','female_adult_05','male_adult_15']},seduti:[[0,'female_adult_08'],[1,'male_adult_04'],[5,'female_adult_14'],[8,'business_female_04'],[11,'male_adult_17']]}),SC=arredata(c,C1,{y:SUITEC,lv:1,via:[0,-25.4],ruoli:{}})
const arrivo=(m,X,Z)=>{const q=m.k(X,Z);return [q.d,q.w]},NOTTE={act:'letto',camera:1,label:'Dormi nella suite',lv:1}
export const SALACR=c.stanza({depth:FC+40,half:15,porta:0,sosta:8,lampada:5,luce:0xffe0ac,forza:44,luci:[[0,2,4.6],[-2,-32,SUITEC+4.6]],counter:c.banco(-11,-4,5),cassiere:c.q(capoC[0],capoC[1],capoC[2]).slice(0,3),clerk:'business_male_02',
 people:[...HC.people,c.q(2.3,15.2,180,'business_male_05'),c.q(-2.3,15.2,180,'male_adult_20')],giri:[c.giro('female_adult_11',1.05,[1.5,11.5],[1.8,-7.4,4,'F'],[1.8,4.4],[-2.4,4.4],[-2.4,-3.6,5,'-'],[-2.4,6.6])],
 spots:[...[-5,-3].map(z=>c.k(-9.8,z,{act:'store',desk:'hotel',label:'Reception',lv:0})),c.k(-4,-8.7,{act:'ascensore',quota:SUITEC,arrivo:arrivo(c,0,-25.4),verso:0,camera:1,nome:'SUITE BELLE ÉPOQUE',label:'Ascensore · suite',lv:0}),c.k(0,-25.1,{act:'ascensore',quota:0,arrivo:arrivo(c,-4,-8.5),nome:'HALL',label:'Ascensore · hall',lv:1}),
  c.k(-7.6,-36.2,{...NOTTE,on:[-10,-36.65,'P']}),c.k(11.6,-28.4,{act:'doccia',label:'Rinfrescati',lv:1}),...HC.posti,...SC.posti]})
quote(CROISETTE,{box:[-15.6,15.6,-40.4,-23.6],soglia:3,piani:[[-15,15,-40,-24,SUITEC]]})
export function croisetteSolids(add){
 const F='foot',{b,due}=muri(add)
 b(-40,40,-40,14.2,'car');due(28,40,14,16.6,'car')
 due(15.1,40,-40.4,14.1);due(28,40,14,16.6);b(-15.1,15.1,-23.8,-10.1);b(-15.1,15.1,-41,-40);due(1.9,15.1,13.45,14.15);HC.ostacoli(add);SC.ostacoli(add)
 // davanti: pensilina, fontane, aiuole, vasi, balaustra con i varchi
 for(const s of [-1,1]){add(s*5.18,18.66,.2,.2);add(s*4.11,17.48,.42,.42);add(s*2.3,15.2,.24,.24,F);tondo(add,s*19,30,2.8);b(s*12.5-6.9,s*12.5+6.9,36.2,39.5);b(s*36.8-2.3,s*36.8+2.3,22.3,31.1);b(s*9.3-2.95,s*9.3+2.95,29.4,31.7);for(const z of [34.3,40.8])add(s*22,z,.85,.85)}
 due(34,44,43.1,43.9);due(4,26,43.1,43.9);for(const [x,z] of CROISETTE.lamps)add(x,z,.25,.25);for(const [,,x,z,a] of SOSTEC){const r=a*Math.PI/180,w=Math.abs(Math.sin(r))*2.4+Math.abs(Math.cos(r))*1,h=Math.abs(Math.cos(r))*2.4+Math.abs(Math.sin(r))*1;add(x,z,w*.94,h*.94)}
}

// ---- Grand Hotel Principe di Piemonte ----
export const FP=14.2
/** tavoli del ristorante all'aperto, lettini sul tetto [x,z,0 testa al fondo | 180] */
export const TAVOLIP=[0,1,2,3,4].flatMap(i=>[18.4,25.55].map(z=>[-37+i*5.08,z])),LETTINIP=[...[0,1,2,3,4,5].flatMap(i=>[[19.2+i*3.03,-16.6,0],[19.2+i*3.03,-1.65,180],[-35+i*2.4,4.55,0]]),...[-30,-26,-22,-18].map(x=>[x,-23.7,0]),...[23,26,29,32].map(x=>[x,5.5,0])]
export const SOSTEP=[['urus',0x17181a,6,33.6,90],['ghost',0xdad6cc,-6.6,33.2,90],['f812',0xa3121b,17.4,20.2,64],['countach',0xd8d4ca,24.4,20.2,64]]
export const PRINCIPE=lotto('principe',0,-1,-558,{gates:[[-30,-22],[22,30]],lamps:[...[-39,-20,-4.6,4.6,20,39].map(x=>[x,41.45]),[-12.5,19.6],[12.5,19.6]],palms:[[-34,40.6,1],[34,40.6,1],[-16,33.8,.95],[40.5,32.6,1.02],[-41,33.4,1.02]]})
const p=metro(PRINCIPE,FP)
const P0=girato(parte(principe,false),(a,i)=>i<8?a+180:-a,a=>-a),P1=game(parte(principe,true)),{GENTE:[capoP,...restoP]}=P0
const HP=arredata(p,{...P0,GENTE:restoP},{lv:0,via:[0,11],ruoli:{barista:'male_adult_12',portiere:'business_male_07',ospite:['male_adult_19','female_adult_15','business_male_04','female_adult_06']},seduti:[[0,'female_adult_17'],[3,'male_adult_06'],[5,'business_female_02'],[8,'male_adult_11'],[9,'female_adult_09']]}),SP=arredata(p,P1,{y:SUITEP,lv:1,via:[0,-23.6],ruoli:{}})
const sedia=(i,n)=>{const [x,z]=TAVOLIP[i],a=n*90+45,s=Math.sin(a*Math.PI/180),k=Math.cos(a*Math.PI/180);return [x+1.13*s,z+1.13*k,a]},cena=(i,n,m)=>{const [x,z,a]=sedia(i,n);return p.q(x,z,a,m,.5,DEHORS)}
export const LISTINO_PRINCIPE=[['Spaghetti alle vongole',32,34],['Risotto agli scampi',38,38],['Branzino al forno',46,44],['Insalata caprese',24,24],['Tiramisù della casa',18,20,1],['Acqua minerale',6,8],['Caffè e piccola pasticceria',14,14]]
export const SALAPR=p.stanza({depth:FP+36,half:12.6,porta:0,sosta:8,lampada:4.8,luce:0xffdca6,forza:42,luci:[[0,2,4.4],[0,-29,SUITEP+4],[0,-4,TETTO+3.4]],counter:p.banco(9.8,-3,6),cassiere:p.q(capoP[0],capoP[1],capoP[2]).slice(0,3),clerk:'business_male_03',
 people:[...HP.people,p.q(2.2,15.4,180,'male_adult_16'),cena(0,0,'female_adult_01'),cena(0,2,'male_adult_03'),cena(3,1,'business_male_02'),cena(3,3,'female_adult_13'),cena(4,0,'male_adult_14'),cena(7,2,'female_adult_03'),cena(7,0,'male_adult_08'),
  p.q(19.2,-16.4,180,'female_party_01',.44,TETTO),p.q(28.29,-1.85,0,'male_adult_01',.44,TETTO),p.q(-30.2,4.75,180,'female_party_02',.44,TETTO),p.q(2.4,3.4,150,'female_adult_02',0,TETTO),p.q(1.7,4.6,-20,'male_adult_09',0,TETTO)],
 giri:[{...p.giro('male_adult_13',1.05,[-31.9,21.4,3,0],[-19.4,21.4,3,180],[-24.4,21.4],[-34.4,21.4,3,180]),y:DEHORS}],
 spots:[...[-4.2,-1.8].map(z=>p.k(8.7,z,{act:'store',desk:'hotel',label:'Reception',lv:0})),p.k(-8.3,1.2,{act:'store',desk:'vesperbar',label:'Ordina al bar',lv:0}),
  p.k(-3.8,-8.5,{act:'ascensore',quota:SUITEP,arrivo:arrivo(p,0,-23.6),verso:0,camera:1,nome:'SUITE LIBERTY',label:'Ascensore · suite',lv:0}),p.k(-1.6,-8.5,{act:'ascensore',quota:TETTO,arrivo:arrivo(p,0,-6.6),nome:'TERRAZZA PANORAMICA',label:'Ascensore · terrazza con piscina',lv:0}),
  p.k(0,-23.2,{act:'ascensore',quota:0,arrivo:arrivo(p,-2.8,-8.3),nome:'HALL',label:'Ascensore · hall',lv:1}),p.k(0,-6.9,{act:'ascensore',quota:0,arrivo:arrivo(p,-2.8,-8.3),nome:'HALL',label:'Ascensore · hall',lv:2}),
  p.k(-4.7,-31.4,{...NOTTE,on:[-7.2,-32.4,'P']}),p.k(9,-31.4,{act:'doccia',label:'Rinfrescati',lv:1}),...HP.posti,...SP.posti],
 aperto:[p.k(-19.2,22,{act:'store',desk:'principe',label:'Ordina al ristorante',lv:0}),...[[1,0],[2,2],[5,1],[8,3]].map(([i,n])=>{const [x,z,a]=sedia(i,n);return p.k(x+.75*Math.sin(a*Math.PI/180),z+.75*Math.cos(a*Math.PI/180),{act:'relax',label:'Siediti a tavola',on:[x,z,a],alto:.5,lv:0})}),
  ...LETTINIP.filter((q,i)=>[3,6,8,12,15,19,23].includes(i)).map(([x,z,g])=>p.k(x+.95,z,{act:'lettino',label:'Sdraiati al sole',on:[x,g?z-.85:z+.85,g?'F':'P'],alto:.44,lv:2}))]})
quote(PRINCIPE,{box:[-42.2,42.2,-38.2,14.7],soglia:[3,12],piani:[[-12.6,12.6,-36,-22,SUITEP],[-41.9,PISCINAP.vasca[0],-37.9,11.95,TETTO],[PISCINAP.vasca[1],41.9,-37.9,11.95,TETTO],[PISCINAP.vasca[0],PISCINAP.vasca[1],-37.9,PISCINAP.vasca[2],TETTO],[PISCINAP.vasca[0],PISCINAP.vasca[1],PISCINAP.vasca[3],11.95,TETTO],[...PISCINAP.vasca,TETTO+PISCINAP.fondo],[-12.9,12.9,11.95,14.4,TETTO]],rampe:[[...PISCINAP.scala,TETTO,TETTO+PISCINAP.fondo,'x',9]]})
export function principeSolids(add){
 const F='foot',{b,due}=muri(add)
 b(-42,42,-38,12.2,'car');b(-13,13,12,14.7,'car')
 // piano terra e primo piano: corpo pieno, tranne hall e suite
 for(const l of [0,1]){due(12.7,42,-38.4,12.1,F,l);due(12.7,13.2,12,14.6,F,l);b(-12.7,12.7,-21.9,-12.1,F,l);b(-12.7,12.7,-39,-36.1,F,l)}due(1.8,13,13.9,14.6,F,0);HP.ostacoli(add);SP.ostacoli(add)
 // tetto: parapetti, volume dell'ascensore, piscina, pergole, lettini, fioriere
 const T=(x0,x1,z0,z1)=>b(x0,x1,z0,z1,F,2);T(-42,42,-38.2,-37.6);for(const s of [-1,1]){T(s*41.6,s*42.2,-38,12.2);T(s*13,s*42,11.6,12.2);T(s*12.6,s*13.1,11.6,14.6)}T(-13,13,14.1,14.7);T(-4.1,4.1,-16.1,-7.8);T(PISCINAP.scala[0]+.3,PISCINAP.scala[1],PISCINAP.scala[3]+.02,PISCINAP.scala[3]+.08)
 for(const [x,z] of LETTINIP)T(x-.45,x+.45,z-1.05,z+1.05);for(const x of [-37,-19,-9,9,18,38])T(x-1.5,x+1.5,9.2,10.1);for(const x of [-38,-12,12,38])T(x-2,x+2,-32.5,-31.5);for(const [x,z,w,d] of [[-29,4.6,17,7.4],[28,5.3,15,6.4],[-25,-24,18,8]])for(const i of [-1,1])for(const j of [-1,1])add(x+i*(w/2-.12),z+j*(d/2-.12),.14,.14,F,2)
 for(let i=0;i<3;i++)add(20.7+6.05*i,-17.35,.3,.3,F,2);for(const x of [-39,39])for(const z of [-22,-4,5])add(x,z,.4,.4,F,2)
 // ristorante all'aperto e giardino
 b(-40,-39.2,14,30);b(-39.6,-14,29.2,30);b(-39.6,-14,14,14.8);for(const [x,z] of TAVOLIP)add(x,z,.78,.78);for(let i=0;i<5;i++)add(-37+i*5.08,21.97,.3,.3)
 for(const [x,z,w,d] of [[10.2,25.8,10.6,3.6],[35.6,25.8,10.8,3.6],[-8.4,26.6,7.2,3.1],[12.4,38.2,14.6,3.4],[-12.4,38.2,14.6,3.4],[41.55,21.5,.79,15.6]])add(x,z,w/2,d/2)
 for(const [a,c] of [[-43.8,-30],[-22,-3],[3,22],[30,43.8]])b(a,c,43.2,43.8);for(const [x,z] of PRINCIPE.lamps)add(x,z,.25,.25);for(const s of [-1,1]){add(s*36,35.6,.85,.35);add(s*3.38,16.03,.42,.42)}
 for(const [,,x,z,a] of SOSTEP)add(x,z,a===90?2.35:2.2,a===90?1:1.45)
}
