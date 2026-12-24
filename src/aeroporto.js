// Aeroporto di Riva Nova: piattaforma sul mare a sud della città, aerostazione a due livelli, piazzale, pista, aviazione generale. Solo misure, ostacoli, persone e azioni.
// La grafica è in piazzale.js (fuori) e salascalo.js (dentro), gli arredi in scalo.js, gli aerei di linea in voli.js, il volo da pilota in vola.js.
// Coordinate locali dell'aerostazione: Z verso la strada d'accesso (−x di città), X lungo la facciata (+z di città).
import {edificio} from './livelli.js'
const D=124,H=Math.PI/2
export const SCALO={kind:'scalo',road:-3,dir:1,z:750,sx:-3*D,u:-3*D+D/2,gates:[],
 lamps:[],palms:[[-30,38.6,1],[-18,38.6,.94],[18,38.6,1.02],[30,38.6,.96],[-40,38.6,.92],[40,38.6,.98]],
 plants:[-35,-24,-12,12,24,35].map((x,i)=>[x,38.8,i%2?1:2,.62+i%3*.05,.5])}
/** la piattaforma: [x0,x1,z0,z1] in metri di città; quota del piano */
export const PIATTA=[[-660,-30,636,940],[-878,372,880,1060]],QUOTA=.215
/** strada d'accesso (prolunga quella di x −372), varco nella balaustra */
export const VIA={x:-3*D,w:11.8,z0:630,z1:828}
/** pista 09/27, raccordo parallelo, corsia del piazzale */
export const PISTA={z:1000,w:45,x0:-862,x1:358},RACC={z:905,w:23,x0:-856,x1:350},CORSIA=-170,RACCORDI=[-845,-440,-100,340]
/** piazzole degli aerei di linea: z della mezzeria, x del muso, varco (null = lontana, con la scaletta) */
export const PIAZZOLE=[{z:716,muso:-281,varco:'A1'},{z:766,muso:-281,varco:'A2'},{z:830,muso:-277,varco:null}]
/** aviazione generale: piazzole di Piper, jet ed elicottero, hangar, torre, parcheggio */
export const AG={z:848,piper:[-470,848],jet:[-520,848],eli:[-425,848],secondo:[-560,848]},HANGAR={x:-600,z:800,w:44,d:30,h:11},TORRE={x:-480,z:796},SOSTA={x0:-520,x1:-398,z0:668,z1:778}
/** misure dell'aerostazione */
export const FR=26,FO=-22,LX=42,MEZZO=4,PIANO=3.3,SCALA={x:3.6,z:12.6},PORTE=[-22,0,22],VARCHI=[-21.4,28.6],USCITE=[-9,9]
export const COLONNE=[[-30,15],[-14,15],[14,15],[30,15]]
export const BANCHI=Array.from({length:7},(_,i)=>-37.5+i*3.1),BIGLIETTI=[19,22.4,25.8],TOTEM=[[-11.6,16],[-10,16],[10,16],[11.6,16]],NASTRI=[[-21,-10],[14,-10]]
/** sedili: [X, Z, giro, livello] file da cinque */
export const SEDUTE=[[18,19.4,0,0],[23,19.4,0,0],[28,19.4,0,0],[33,19.4,0,0],[18,20.6,Math.PI,0],[23,20.6,Math.PI,0],[28,20.6,Math.PI,0],[33,20.6,Math.PI,0],
 ...[-10.6,-14.6].flatMap(z=>[-33,-28.4,-14,-9.4,-4.8,8,12.6,17.2,35].flatMap(x=>[[x,z,0,1],[x,z-1.2,Math.PI,1]]))]
export const NEGOZIO={x0:-42,x1:-14,z0:-6.4,z1:4},BAR={x0:14,x1:42,z0:-6.4,z1:4},CONTROLLI=[-5.2,5.2],ARCHI=[-3.2,3.2],LINEA=0
/** destinazioni: nome, sigla, compagnia, piazzola, ore di volo, economy, business, cosa si trova all'arrivo */
export const VOLI=[
 {k:'roma',n:'Roma Fiumicino',s:'FCO',v:'RV 104',ore:1,eco:90,bus:260,testo:'Un giorno a Roma: cena in centro, passeggiata e ritorno in serata.'},
 {k:'parigi',n:'Parigi Orly',s:'ORY',v:'RV 218',ore:2,eco:160,bus:480,testo:'Due giorni a Parigi. Nessuno ti cerca più, almeno per ora.'},
 {k:'londra',n:'Londra Gatwick',s:'LGW',v:'RV 331',ore:2,eco:190,bus:560,testo:'Weekend a Londra, pioggia compresa. Torni riposato.'},
 {k:'barcellona',n:'Barcellona',s:'BCN',v:'RV 452',ore:2,eco:140,bus:420,testo:'Mare, tapas e una lunga dormita. Come nuovo.'},
 {k:'istanbul',n:'Istanbul',s:'IST',v:'RV 607',ore:3,eco:240,bus:780,testo:'Tre giorni sul Bosforo. I giornali parlano già d’altro.'},
 {k:'newyork',n:'New York JFK',s:'JFK',v:'RV 900',ore:8,eco:620,bus:2400,testo:'Una settimana a Manhattan. A Riva Nova si sono scordati di te.'}]
/** carta d'imbarco in tasca e stato dei controlli */
export const imbarco={passato:false}
// ---- dove si può stare ----
const dentro=(x,z,m=0)=>PIATTA.some(([a,b,c,d])=>x>a+m&&x<b-m&&z>c+m&&z<d-m)
/** vero sulla piattaforma dell'aeroporto o sul tratto di strada che ci porta */
export const suScalo=(x,z,m=0)=>z>VIA.z0&&(dentro(x,z,m)||Math.abs(x-VIA.x)<VIA.w-m&&z<660)
/** vero sulla pista e sui raccordi: lì si decolla e si atterra */
export const suPista=(x,z)=>z>880&&z<1056&&x>PISTA.x0-10&&x<PISTA.x1+10
// ---- stanza ----
const k=(X,Z,lv,o)=>({d:FR-Z,w:X,lv,...o}),on=(X,Z,f)=>[FR-Z,X,f],q=(X,Z,f,m,s=0,y=0)=>[FR-Z,X,f,m,s,null,null,y]
const g=(m,v,y,...p)=>({m,v,y,cosa:null,p:p.map(([X,Z,s,f])=>[FR-Z,X,s,f])}),siedi=(X,Z,f,lv,dz)=>k(X,Z+dz,lv,{act:'relax',on:on(X,Z,f),label:'Siediti'})
export const STANZA={fronte:FR,face:D/2-FR,depth:FR-FO,half:LX,z:SCALO.z,sosta:8,luce:0xfff2e0,forza:70,luci:[[0,16,8.4],[0,-10,PIANO+4.4]],
 people:[q(BANCHI[1]-.5,8.2,'P','female_adult_13',0),q(BANCHI[3]-.5,8.2,'P','male_adult_12',0),q(BANCHI[5]-.5,8.2,'P','female_adult_05',0),q(BIGLIETTI[0],8.1,'P','business_female_01',0),q(BIGLIETTI[2],8.1,'P','male_adult_18',0),
  q(BANCHI[3]-.4,10.4,'F','male_adult_03',0),q(BANCHI[3]-.5,11.8,'F','female_adult_09',0),q(BANCHI[5]-.4,10.4,'F','female_adult_11',0),q(BIGLIETTI[2]+.1,10.1,'F','male_adult_06',0),q(18.6,19.5,'P','female_adult_02',.45),q(29,20.5,'F','male_adult_14',.45),q(23.4,20.5,'F','female_adult_15',.45),
  q(-1.6,-5.2,'P','security_male_01',0,PIANO),q(1.7,-5.2,'P','security_female_01',0,PIANO),q(VARCHI[0]+2.6,-20.6,'P','female_adult_06',0,PIANO),q(VARCHI[1]+2.6,-20.6,'P','business_male_01',0,PIANO),
  q(-33.6,-10.5,'P','male_adult_10',.45,PIANO),q(-28.4,-11.7,'F','female_adult_08',.45,PIANO),q(-13.4,-10.5,'P','male_adult_19',.45,PIANO),q(-9.4,-15.7,'F','female_adult_17',.45,PIANO),q(8.6,-10.5,'P','male_adult_02',.45,PIANO),q(12.6,-11.7,'F','female_adult_03',.45,PIANO),q(17.8,-14.5,'P','male_adult_15',.45,PIANO),q(35,-15.7,'F','female_adult_14',.45,PIANO),
  q(26,-3.9,'P','female_adult_01',0,PIANO),q(-30.4,1.3,'-','female_adult_13',0,PIANO)],
 giri:[g('business_male_01',1.25,0,[0,24],[-2,17],[-18,13,4,'F'],[-8,18],[-2,22]),g('female_adult_03',1.1,0,[22,24],[14,22],[22,12.4,5,'F'],[14,22]),g('male_adult_08',1.05,0,[-9,2],[-9,9],[-7,20,3,'P'],[-16,20],[-9,9]),
  g('female_adult_14',1.05,PIANO,[-24,-8.4],[-2,-8.4],[20,-8.4],[24,-18.6,6,'F'],[4,-18.6],[-20,-18.6,5,'F']),g('male_adult_20',1.2,PIANO,[30,-8.4],[2,-8.2,3,'F'],[-38,-8.4],[-38,-18.4,7,'F'],[-10,-18.4],[30,-18.4])],
 spots:[...BIGLIETTI.map(x=>k(x,10,0,{act:'biglietti',label:'Compra un biglietto'})),...[1,3,5].map(i=>k(BANCHI[i]+.55,10.3,0,{act:'accettazione',label:'Check-in e bagaglio'})),...TOTEM.map(([x,z])=>k(x,z+.75,0,{act:'totem',label:'Stampa la carta d’imbarco'})),
  siedi(16.8,19.5,'P',0,.9),siedi(33,20.5,'F',0,-.9),
  k(ARCHI[1],-2.4,1,{act:'controlli',label:'Passa ai controlli'}),k(VARCHI[0]+2.6,-19,1,{act:'gate',varco:0,label:'Imbarco · varco A1'}),k(VARCHI[1]+2.6,-19,1,{act:'gate',varco:1,label:'Imbarco · varco A2'}),
  k(26,-5.8,1,{act:'store',desk:'bar',label:'Bar · caffè e panino'}),k(-28.6,1.3,1,{act:'store',desk:'dutyfree',label:'Duty free'}),siedi(-4.8,-14.5,'P',1,.9),siedi(-4.8,-15.7,'F',1,-.9),siedi(12.6,-14.5,'P',1,.9),siedi(-33,-15.7,'F',1,-.9),
  k(NASTRI[0][0],-7.6,0,{act:'bagagli',label:'Guarda il nastro bagagli'})]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
export function scaloSolids(add){
 const T='foot',m=(x0,x1,z0,z1,lv,w=T)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,w,lv)
 add(0,2,LX+.3,24,'car');for(const s of [-1,1])add(s*(LX+.1),2,.2,24.2,T);m(-LX,LX,FO-.3,FO)
 {let x=-LX;for(const p of [...PORTE,null]){const e=p==null?LX:p-2;m(x,e,FR-.15,FR+.15);x=p+2}}
 // atrio
 for(const [x,z] of COLONNE)add(x,z,.45,.45,T,0);for(const x of BANCHI)m(x-1.35,x+1.35,7.4,9.45,0);m(-40.6,-17,5.4,6.2,0);m(16.6,28.2,8.6,9.5,0);m(16.6,28.2,5.4,6.2,0);m(31,39.4,8.6,9.5,0);m(31,39.4,5.4,6.2,0)
 for(const [x,z] of TOTEM)add(x,z,.27,.22,T,0);for(const [x,z,,lv] of SEDUTE)add(x,z,1.62,.36,T,lv)
 // scala e scale mobili: sponde su tutti e due i livelli
 for(const s of [-1,1]){add(s*(SCALA.x+.12),(MEZZO+SCALA.z)/2,.14,(SCALA.z-MEZZO)/2+.3);add(s*1.35,(MEZZO+SCALA.z)/2,.09,(SCALA.z-MEZZO)/2)}
 {let x=-LX;for(const u of [...USCITE,null]){const e=u==null?LX:u-1.6;if(u===USCITE[1]){m(x,-SCALA.x,MEZZO-.15,MEZZO+.1,0);m(-SCALA.x,SCALA.x,MEZZO-.15,MEZZO+.1,0);m(SCALA.x,e,MEZZO-.15,MEZZO+.1,0)}else m(x,e,MEZZO-.15,MEZZO+.1,0);x=u+1.6}}
 // davanti: pilastri a V, spalle delle porte, panchine, cestini, dissuasori
 for(let x=-36;x<=36;x+=12)add(x,29.9,.4,.4);for(const p of PORTE)for(const s of [-1,1])add(p+s*2.3,27.4,.14,.82,T)
 for(const x of [-30,-11,11,30]){add(x,35,1.2,.27);add(x+2.2,35,.24,.24)}for(let x=-40;x<=40;x+=2.5)add(x,48.6,.1,.1)
 // arrivi: nastri, carrelli, dogana
 for(const [x,z] of NASTRI)add(x,z,4.55,1.6,T,0);m(-4,0,-3,-2,0);m(30,38,-20.6,-19.4,0);for(const x of [-34,0,34])for(const z of [-14,-4])add(x,z,.35,.35,T,0)
 // piano di sopra: balaustra, tornelli, controlli, negozio, bar, varchi
 m(-LX,-SCALA.x,MEZZO-.1,MEZZO+.1,1);m(SCALA.x,LX,MEZZO-.1,MEZZO+.1,1);for(const s of [-1,1])m(s*12-.1,s*12+.1,-7,MEZZO,1)
 for(const [a,b] of [[-12,-3.1],[-1.9,-.6],[.6,1.9],[3.1,12]])m(a,b,LINEA-.12,LINEA+.12,1)
 for(const x of CONTROLLI)m(x-.65,x+.65,-6.2,-1.8,1);for(const [a,b] of [[-12,-5.85],[-4.55,-3.7],[-2.7,2.7],[3.7,4.55],[5.85,12]])m(a,b,-4.1,-3.9,1);for(const x of ARCHI)for(const s of [-1,1])add(x+s*.54,-4,.06,.35,T,1)
 {const N=NEGOZIO;m(N.x0,-31.6,N.z0-.1,N.z0+.1,1);m(-25,N.x1,N.z0-.1,N.z0+.1,1);m(N.x1-.1,N.x1+.1,N.z0,N.z1,1);for(const x of [-39,-35.6,-21,-17.6])m(x-.5,x+.5,-4,2,1);m(-31.6,-29.6,.6,2.4,1);m(-41.9,-41.3,-5.6,3.4,1)}
 m(BAR.x0,40,-5.2,-4.5,1);m(BAR.x0-.1,BAR.x0+.1,-6.4,4,1);for(const v of VARCHI)m(v+1.75,v+3.45,-20.45,-19.7,1);for(const x of [-34,-14,14,34])add(x,-7.4,.35,.35,T,1)
}
/** ostacoli fuori dall'aerostazione, in metri di città: box(x,z,mezza x,mezza z,chi) → aggiunge alla lista */
export function campoSolids(box,agg){
 const R=(x0,x1,z0,z1,mat='ringhiera')=>agg(mat,box((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2)),A=PIATTA[0],B=PIATTA[1],s=3
 // bordo sul mare
 R(A[0]-6,A[0],636,880);R(B[0]-6,A[0],874,880);R(B[0]-6,B[0],880,1066);R(B[0],B[1],1060,1066);R(B[1],B[1]+6,874,1066);R(A[1],B[1],874,880);R(A[1],A[1]+6,630,880)
 for(const [a,b,c,d] of RECINTO)R(Math.min(a,c)-.12,Math.max(a,c)+.12,Math.min(b,d)-.12,Math.max(b,d)+.12)
 {const h=HANGAR,w=h.w/2,d=h.d/2;R(h.x-w-.2,h.x-w+.2,h.z-d,h.z+d,'muro');R(h.x+w-.2,h.x+w+.2,h.z-d,h.z+d,'muro');R(h.x-w,h.x+w,h.z-d-.2,h.z-d+.2,'muro')}
 R(TORRE.x-7,TORRE.x+7,TORRE.z-5,TORRE.z+5,'muro');agg('muro',box(VIA.x+14.4,820,1.2,1.2))
 // mezzi di rampa col giro del modello, sostegni dei pontili, ante dell'hangar, pilastri dei cancelli
 for(const [x,z,g,l,w] of RAMPA){const b=box(x,z,l/2,w/2),c=Math.abs(Math.cos(g)),s=Math.abs(Math.sin(g));b.a=-g;b.ex=b.hw*c+b.hl*s;b.ez=b.hw*s+b.hl*c;agg('metallo',b)}
 for(const p of PIAZZOLE)if(p.varco)for(const [x,z] of [[-287,10.5],[-285.8,12],[-279.85,4.45],[-278.65,5.85]])agg('metallo',box(x,p.z+z,.36,.36))
 for(const s of [-1,1])R(HANGAR.x+s*18.8-3,HANGAR.x+s*18.8+3,815.05,815.65,'metallo');for(const x of [-360.8,-383.2])agg('metallo',box(x,820.05,.28,.28))
 for(const [k,,x,z] of AUTO)agg('muro',box(x,z,1.02,k==='urus'?2.55:2.25))
 for(const [x,z] of LAMPIONI)agg('palo',box(x,z,.16,.16));for(const [x,z] of FARI)agg('palo',box(x,z,.4,.4))
 for(const p of PIAZZOLE)if(p.varco){const x=-286.3,z=p.z+12.6;agg('muro',box(x,z,1,1,'car'))}
}
/** trattorini coi carrelli e scalette fermi sul piazzale: [x, z, giro, lunghezza, larghezza] in metri di città; li usa anche il disegno */
export const RAMPA=[[-287,822,.4,7.8,1.9],[-262,742,-Math.PI*.45,7.8,1.9],[-222,688,Math.PI*.3,7.8,1.9],[-300,812,Math.PI/2,5.4,1.8],[-262,866,Math.PI,5.4,1.8]]
/** recinzione: tratti [x,z,x,z] */
export const RECINTO=[[-656,820,-622.4,820],[-577.6,820,-384.4,820],[-359.6,820,-337.4,820],[-337.4,792.6,-337.4,820],[-337.4,660,-337.4,707.4],[-337.4,660,-33,660]]
export const LAMPIONI=[...[660,690,720,750,780,806].flatMap(z=>[[VIA.x-13.4,z],[VIA.x+13.4,z]]),...[-500,-460,-420].flatMap(x=>[684,722,760].map(z=>[x,z]))]
/** torri faro del piazzale */
export const FARI=[[-292,691],[-292,741.4],[-292,797],[-120,664],[-60,664],[-640,836],[-396,836]]
// ---- piano di sopra e scala, in metri di città ----
{const cx=Z=>SCALO.u-Z,cz=X=>SCALO.z+X,Q=y=>y+.28
 edificio({x0:cx(FR),x1:cx(FO),z0:cz(-LX),z1:cz(LX),piani:[[cx(MEZZO),cx(FO),cz(-LX),cz(LX),Q(PIANO),.6]],rampe:[[cx(SCALA.z),cx(MEZZO),cz(-SCALA.x),cz(SCALA.x),Q(0),Q(PIANO),'x',20]]})}
/** auto nel parcheggio: modello, colore, x, z, giro */
export const AUTO=[['delta',0x8a1f22,-505.3,679,0],['nsx',0x26406a,-496.9,679,180],['miata',0x9a1f1f,-480.1,679,0],['urus',0x20242a,-463.3,700,180],['p930',0xd8d8d4,-446.5,700,0],['sc300',0x1d3557,-429.7,679,180],['nsx',0x7a1f22,-501.1,731,0],['urus',0xb9b6ae,-484.3,752,180],['miata',0x20242a,-467.5,731,0],['p930',0x2b4a3a,-442.3,752,180],['gtr',0xd9d6cf,-425.5,731,180]]
