// Sexy Disco Club: palazzo Art Déco d'angolo con torre al neon, sala su due livelli con palco ad anello, bar, console del DJ e privé. Solo misure, ostacoli, posti, listino e azioni.
// Disegno: discoclub.js (fuori), discosala.js (dentro), arredodisco.js, neondisco.js. Balli: passidisco.js, ballo.js. X lungo la strada, Z verso la strada.
import {lotto,metro,quote} from './stanze.js'
import {muri} from './muri.js'
/** palazzo: fianchi XL..XR, facciata FR, retro RE, altezza ALTO; torre centrale [centro z, raggio, quota sotto, quota sopra] */
export const FR=22,RE=-21,XL=-23,XR=27.4,ALTO=11.6,TORRE=[FR-5,8,5.3,15.2],PORTA=3.2
/** sala: fianchi, davanti, fondo, soffitto; soppalco SOP con le sue tre ali; scala */
export const HA=-20,HB=12,ZF=21.4,ZB=-17,TOP=9.2,SOP=4.3,ALI={davanti:15.2,sinistra:-15,destra:7.6,fondo:-9},SCALA={x0:-15,x1:-7.6,z0:13.6,z1:15}
/** palco ad anello: centro, mezza larghezza, mezza profondità, raggio delle pedane e quanto sporgono, vasca centrale, altezza */
export const PALCO={x:-4,z:1,a:4.2,b:2.6,r:1.9,e:1,vx:2.5,vz:1.1,h:.8},PEDANE=[[0,PALCO.b+PALCO.e],[PALCO.a+PALCO.e,0],[0,-PALCO.b-PALCO.e],[-PALCO.a-PALCO.e,0]].map(([x,z])=>[PALCO.x+x,PALCO.z+z])
/** pedana del DJ, bar, privé con la passerella */
export const DJ={x0:-11,x1:3,z:-11.6,h:1.3,cx:-4,cz:-12.7},BAR={x:-17.2,z:-1,l:9.6},SGAB=[-4.6,-3.4,-2.2,1,2.2,3.2]
export const PA=12.4,PB=26.6,PF=14,PT=4.6,VARCO=[2,5.4],PASSERELLA={x:19.6,z0:-6.2,z1:4.2,r:1.75,w:.95,h:.55},BARP={x:19.6,z:-13.9,l:6}
/** divani [x,z,giro in quarti,lunghezza,piano]: il davanti guarda +Z girato di quarti */
export const DIVANI=[[11.05,-13.4,-1,3.6,0],[11.05,-8.9,-1,3.6,0],[11.05,-4.2,-1,3.6,0],[11.05,11,-1,3.6,0],[-17.6,20.5,2,3.6,0],[-13.2,20.5,2,3.6,0],[5.9,20.5,2,3.4,0],[9.9,20.5,2,3.2,0],[-19.05,-12.2,1,3.6,0],
 [-19.05,-5.8,1,3.4,1],[-19.05,-1.4,1,3.4,1],[-19.05,3,1,3.4,1],[-19.05,7.4,1,3.4,1],[-12,20.5,2,3.4,1],[-7.6,20.5,2,3.4,1],[-3.2,20.5,2,3.4,1],[1.2,20.5,2,3.4,1],[5.6,20.5,2,3.4,1],[11.1,-5.6,-1,3.4,1],[11.1,-1,-1,3.4,1],[11.1,8.6,-1,3.4,1]]
export const DIVANIP=[[25.6,8.6,-1,3.8],[25.6,3.8,-1,3.8],[25.6,-1,-1,3.8],[25.6,-5.8,-1,3.8],[25.6,-10.6,-1,3.6],[13.4,-2.2,1,3.8],[13.4,-7,1,3.8],[13.4,-11.8,1,3.6],[13.4,10.4,1,3.8]]
/** tavolino davanti a un divano */
export const tavolo=([x,z,g])=>[x+[0,1,0,-1][(g+4)%4]*1.55,z+[1,0,-1,0][(g+4)%4]*1.55]
/** fuori: colonne del portico, tappeto, paletti, leggio, parcheggio */
export const COLONNE=[[-5.6,FR+1.9],[5.6,FR+1.9]],TAPPETO=[-1.5,1.5,FR+.1,35.4],PALETTI=[...[24.6,27.2,29.8,32.4].flatMap(z=>[[-2.2,z],[2.2,z]]),[4.8,29.9],[7.4,29.9],[10,29.9],[12.6,29.9]],LEGGIO=[3.5,27.6]
export const DISCO=lotto('disco',-2,-1,558,{gates:[[-42,-31]],lamps:[[-42,38.6],[-20,39.6],[20,39.6],[41,38.6],[-42,4],[41,2],[-42,-30],[41,-30]],
 plants:[[-28,38.4,2,.6,.3],[-12,39,2,.62,.3],[12,39,2,.6,.3],[30,38.6,2,.62,.3],[41,20,1,.6,.3],[41,-14,1,.62,.3],[-41.6,-14,1,.6,.3],[-20,-40,1,.62,.3],[2,-40,2,.62,.3],[24,-40,1,.6,.3],
  [-7.6,24.4,4,.5,.3],[7.6,24.4,4,.5,.3],[-14,23.6,4,.4,.3],[20,23.6,4,.4,.3],[26,23.6,4,.42,.3]]})
/** auto: modello, colore, X, Z, giro */
export const SOSTED=[['p930',0x0b0b0d,11.5,36.6,90],['ghost',0x0a0a0c,18.6,36.6,90],['aventador',0x4c1a78,-35.6,16,180],['m4cs',0x14161a,-35.6,5.4,180],['gtr',0x7c1420,-35.6,-5.2,180]]
export const LISTINO_DISCO=[['Spritz Riviera',38,12],['Cocktail Notte Viola',55,16],['Cocktail Palla a specchi',60,18],['Bibita analcolica al pompelmo',22,12],['Birra piccola',26,12],['Acqua frizzante',10,8,1],['Club sandwich',58,48,1],['Olive ascolane',34,28,1],['Patatine al tartufo',36,30,1],['Caffè doppio',14,12]]
/** tavolo VIP: si paga all'ingresso del privé e vale finché resti nel locale */
export const COSTO_VIP=350
const S=.47,B=.78,XC=(HA+PB)/2,m=metro(DISCO,FR,XC),{k,q,siedi}=m,W=x=>DISCO.dir*(x-XC),SU=SOP
/** chi balla: passo, dove, verso in gradi (0 il fondo), modello, quota */
const balla=(passo,X,Z,g,mod,y=0,seme)=>{const p=q(X,Z,g,mod,0,y);p[6]={ballo:passo,seme:seme??Math.abs(X*.37+Z*.61)%1};return p}
/** seduto su un divano: numero, posto lungo il divano, modello */
const DV=['P','+','F','-'],verso=g=>DV[(g+4)%4],lungo=([x,z,g],u,d=.12)=>{const f=(g+4)%4;return f%2?[x+(f===1?d:-d),z+u]:[x+u,z+(f===0?d:-d)]}
const sul=(D,u,mod)=>q(...lungo(D,u),verso(D[2]),mod,S,D[4]?SU:0),posto=(D,u)=>siedi(...lungo(D,u),verso(D[2]),{alto:S,...(D[4]?{lv:1}:{}),...(o=>({dx:o[0],dz:o[1]}))([[0,.75],[.75,0],[0,-.75],[-.75,0]][(D[2]+4)%4])})
/** gruppi: chi sta fuori, nel privé, sul soppalco (gli altri in sala); si anima solo chi si può vedere */
const FUORI=[q(-2.7,FR+1.5,'P','business_male_05'),q(2.7,FR+1.5,'P','business_male_03'),q(LEGGIO[0]+.1,LEGGIO[1]-.75,'P','business_female_01'),
 ...[['female_adult_05','-'],['male_adult_10','F'],['female_adult_17','+'],['female_adult_03','-'],['male_adult_03','P'],['female_adult_11','-'],['male_adult_14','-'],['female_adult_02','+']].map(([a,f],i)=>q(4.9+i*.98,28.7+(i%2)*.42,f,a))]
const PRIVE=[q(BARP.x,BARP.z-.85,'P','male_adult_12'),sul(DIVANIP[0],-.7,'male_adult_08'),sul(DIVANIP[0],.5,'female_adult_13'),sul(DIVANIP[3],.2,'female_adult_08'),sul(DIVANIP[5],.6,'male_adult_20'),balla('onda',PASSERELLA.x,PASSERELLA.z0+.75,180,'female_adult_15',PASSERELLA.h,.2)]
const SOPRA=[sul(DIVANI[10],.3,'female_adult_06'),sul(DIVANI[13],-.4,'male_adult_02'),sul(DIVANI[15],.5,'female_adult_01'),balla('spalle',9,5.4,60,'male_adult_18',SU)]
const DENTRO=[balla('console',DJ.cx,DJ.cz-.55,180,'male_adult_11',DJ.h,.4),balla('dito',PEDANE[1][0]+.8,PEDANE[1][1],180,'female_party_02',PALCO.h,.7),balla('charleston',PEDANE[3][0]-.8,PEDANE[3][1],180,'male_adult_15',PALCO.h,.1),balla('giro',PEDANE[2][0]+.8,PEDANE[2][1],0,'female_adult_09',PALCO.h,.5),
 balla('passo',-7.4,-6.6,20,'female_party_02'),balla('rullo',-5.6,-7.8,-30,'male_adult_06'),balla('salto',-2.8,-6.9,10,'male_adult_02'),balla('spalle',-.7,-8.4,-160,'female_adult_14'),balla('twist',1.4,-6.6,-40,'male_adult_13'),balla('onda',-9.6,-8.4,60,'female_adult_13'),
 balla('passo',-9.4,8.6,-20,'male_adult_01'),balla('dito',1.2,8.4,30,'female_party_01'),
 q(BAR.x+.95,SGAB[0]+BAR.z*0,'-','male_adult_04',B),q(BAR.x+.95,SGAB[3],'-','female_party_01',B),sul(DIVANI[1],-.5,'female_adult_05'),sul(DIVANI[1],.6,'male_adult_18'),sul(DIVANI[4],0,'male_adult_20'),
 q(10.6,1.1,'-','security_male_01')]
export const GRUPPI={fuori:FUORI.length,prive:PRIVE.length,sopra:SOPRA.length}
const BALLA=[[-6.6,-9.6],[-4,-9.2],[-1.4,-10],[2.4,-8.8],[-6.6,10.4],[-1,10.6]]
export const SALAD=m.stanza({depth:FR-ZB,half:(PB-HA)/2,porta:W(0),tavola:0,sosta:8,lampada:7.4,luce:0xb070ff,forza:16,luci:[[-4,3,7.6],[-4,8,8.6]],
 counter:m.banco(BAR.x,BAR.z,1.2),/** banco di fianco: chi serve guarda la sala; oltre 'vicino' metri (il privé) si beve sul posto */
 banco:{d:FR-BAR.z,w:W(BAR.x),l:2.4,verso:'-',vicino:6},cassiere:[FR-BAR.z,W(BAR.x-1.05),'-'],clerk:'male_adult_17',
 people:[...FUORI,...PRIVE,...SOPRA,...DENTRO],
 giri:[m.giro('business_female_03',1.05,[-13.4,2,2.6,'-'],[-13.4,-6],[-12.6,-10.4],[-13.4,-6],[-13.4,9.4],[4.6,9.6],[6.4,8.4],[7,-3.8,2.4,'+'],[6.4,8.4],[4.6,9.6],[-13.4,9.4])],
 spots:[...[-.6,.4].map(z=>k(BAR.x+1,z-.9,{act:'store',desk:'disco',label:'Ordina al bar'})),...BALLA.map(([X,Z])=>k(X,Z,{act:'ballo',label:'Balla'})),
  k(10.7,3.7,{act:'vip',costo:COSTO_VIP,label:'Tavolo VIP nel privé · '+COSTO_VIP+' CR'}),k(DJ.cx+2.2,DJ.z+1,{act:'parla',label:'Parla con il DJ',chi:'DJ Marea',testi:['La prossima è per chi non si è ancora mosso dal divano.','Metto solo dischi miei: niente canzoni famose, niente telefonate degli avvocati.','Se balli tu, balla anche la palla a specchi.']}),
  posto(DIVANI[0],.2),posto(DIVANI[2],-.3),posto(DIVANI[5],.2),posto(DIVANI[6],0),posto(DIVANI[11],.2),posto(DIVANI[14],0),posto(DIVANI[19],.2),
  k(BARP.x-1.2,BARP.z+1,{act:'store',desk:'disco',label:'Ordina al bar del privé'}),{...posto(DIVANIP[1],0),label:'Siediti al tuo tavolo'},posto(DIVANIP[4],0),posto(DIVANIP[6],.2),posto(DIVANIP[8],0),k(PASSERELLA.x-2.6,-1,{act:'ballo',label:'Balla'})],
 aperto:[k(LEGGIO[0]-.3,LEGGIO[1]+1,{act:'parla',label:'Chiedi della serata',chi:'Accoglienza',testi:['Stasera DJ Marea, poi il varietà di ballo sul palco. L’ingresso è libero.','Il privé si prenota dentro, accanto alla tenda rossa: bottiglia compresa.','La fila? Lei passi pure, è in lista.']}),
  k(-2.7,FR+2.6,{act:'parla',label:'Parla con il buttafuori',chi:'Sergio',testi:['Buonasera. Le armi restano in macchina.','Qui si entra per ballare. Chi fa rumore fuori, resta fuori.','Bella serata. Mi raccomando.']})]})
/** dentro il privé si entra solo con il tavolo prenotato: chi non l'ha viene fermato alla tenda */
export const nelPrive=(x,z)=>{const X=DISCO.dir*(z-DISCO.z),Z=(DISCO.u-x)*DISCO.dir;return X>PA-.35&&X<PB&&Z>ZB&&Z<PF?X:0}
quote(DISCO,{box:[HA,HB,ZB,ZF],piani:[[HA,HB,ALI.davanti,ZF,SOP,.45],[HA,ALI.sinistra,ALI.fondo,ALI.davanti,SOP,.45],[ALI.destra,HB,ALI.fondo,ALI.davanti,SOP,.45]],rampe:[[SCALA.x0,SCALA.x1,SCALA.z0,SCALA.z1,SOP,0,'x',24]],soglia:1.7})
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
export function discoSolids(add){
 const F='foot',b=muri(add),P=PORTA/2
 b(XL,XR,RE,FR,'car');b(XL,-P,ZF,FR);b(P,XR,ZF,FR);b(XL,HA,RE,FR);b(PB,XR,RE,FR);b(XL,XR,RE,ZB)
 // muro fra sala e privé con il varco, fondo del privé
 b(HB,PA,ZB,VARCO[0],F,0);b(HB,PA,VARCO[1],ZF,F,0);b(PA,PB,PF,ZF);b(HB,PA,ZB,ZF,F,1)
 // palco: anello e pedane; pedana del DJ
 b(PALCO.x-PALCO.a,PALCO.x+PALCO.a,PALCO.z-PALCO.b,PALCO.z+PALCO.b,F,0);for(const [x,z] of PEDANE){add(x,z,PALCO.r*.93,PALCO.r*.52,F,0);add(x,z,PALCO.r*.52,PALCO.r*.93,F,0)}b(-8,-5.7,3.4,5.2,F,0)
 b(DJ.x0-1.5,DJ.x1+1.5,ZB,DJ.z,F,0);b(DJ.x0,DJ.x1,DJ.z,DJ.z+.12,F,0)
 // bar
 b(BAR.x-.38,BAR.x+.38,BAR.z-BAR.l/2,BAR.z+BAR.l/2,F,0);b(HA,HA+.6,BAR.z-BAR.l/2,BAR.z+BAR.l/2,F,0);for(const s of [-1,1])b(HA,BAR.x+.38,BAR.z+s*BAR.l/2-.06,BAR.z+s*BAR.l/2+.06,F,0);for(const z of SGAB)add(BAR.x+.95,z,.2,.2,F,0)
 // divani e tavolini
 const divano=([x,z,g,l,su],lv)=>{const f=(g+4)%4,h=l/2+.05;f%2?add(x,z,.55,h,F,lv):add(x,z,h,.55,F,lv);const [u,v]=tavolo([x,z,g]);f%2?add(u,v,.3,.52,F,lv):add(u,v,.52,.3,F,lv)}
 for(const D of DIVANI)divano(D,D[4]);for(const D of DIVANIP)divano(D,0)
 // soppalco: ringhiere e scala
 const s=SCALA,e=.06;b(ALI.sinistra-e,ALI.sinistra+e,ALI.fondo,s.z0,F,1);b(ALI.destra-e,ALI.destra+e,ALI.fondo,ALI.davanti,F,1);b(s.x0,ALI.destra,ALI.davanti-e,ALI.davanti+e,F,1);b(HA,ALI.sinistra,ALI.fondo-e,ALI.fondo+e,F,1);b(ALI.destra,HB,ALI.fondo-e,ALI.fondo+e,F,1)
 b(s.x0,s.x1,s.z0-e,s.z0+e,F);b(s.x0,s.x1,s.z1-e,s.z1+e,F);b(s.x0-.1,s.x0+.1,s.z0,s.z1,F,0);b(s.x0,s.x0+3.6,s.z0,s.z1,F,0)
 // privé: passerella, bar
 {const p=PASSERELLA;b(p.x-p.w,p.x+p.w,p.z0,p.z1);for(const z of [p.z0,p.z1]){add(p.x,z,p.r*.93,p.r*.5,F);add(p.x,z,p.r*.5,p.r*.93,F)}}
 b(BARP.x-BARP.l/2,BARP.x+BARP.l/2,BARP.z-.38,BARP.z+.38);b(BARP.x-BARP.l/2,BARP.x+BARP.l/2,ZB,ZB+.6);for(const [u,v] of [[PA,BARP.x-BARP.l/2],[BARP.x+BARP.l/2,PB]])b(u,v,BARP.z-.06,BARP.z+.06)
 // portico, paletti, leggio, vasi, recinto del cortile
 for(const [x,z] of COLONNE)add(x,z,.85,1.1,'car');for(const [x,z] of PALETTI)add(x,z,.12,.12);for(const s of [-1,1])b(s*2.2-.04,s*2.2+.04,24.6,32.4,F);b(4.8,12.6,29.86,29.94,F);add(LEGGIO[0],LEGGIO[1],.34,.26)
 for(const s of [-1,1])add(s*43.4,-2,.1,41.5);add(0,-43.4,43.4,.1)
 for(const [x,z] of DISCO.lamps)add(x,z,.2,.2);for(const [x,z,t] of DISCO.plants)add(x,z,t<3?.28:.36,t<3?.28:.36)
}
/** gruppi che non si possono vedere da dove si sta: non si disegnano e non si muovono */
SALAD.salta=(i,s)=>{
 const X=DISCO.dir*(s.z-DISCO.z),Z=(DISCO.u-s.x)*DISCO.dir,fuori=Z>FR-.5||X<XL||X>XR||Z<RE,{fuori:a,prive:b,sopra:c}=GRUPPI
 if(i<a)return !fuori;if(fuori)return Z>FR+16||Math.abs(X)>14||i<a+b+c
 return i<a+b?X<6:i<a+b+c?X>PA:X>PA+3
}
/** ferma alla tenda del privé chi non ha prenotato; uscendo dal locale la prenotazione finisce */
SALAD.vita=(P,t,s)=>{
 if(!s?.parked)return;const X=nelPrive(s.x,s.z),Z=(DISCO.u-s.x)*DISCO.dir
 if(X&&!s.prive){s.z=DISCO.z+DISCO.dir*(PA-.36);if(!(s.priveDetto>t)){s.priveDetto=t+4;s.tell?.('PRIVÉ RISERVATO · PRENOTA IL TAVOLO VIP QUI ACCANTO',2.6)}}
 if(s.prive&&Z>FR+4)s.prive=0
}
