// Casa: Residenza Miramare. Sala comune, corridoio, scale e ascensore, due piani di vicini e l'attico con terrazza. Solo misure, ostacoli, persone e azioni.
// La grafica è in residenza.js (fuori) e salacasa.js (dentro), gli arredi in attico.js. Coordinate locali: X lungo la strada, Z verso la strada.
import {edificio} from './livelli.js'
const D=124,H=Math.PI/2
export const CASA={kind:'casa',road:-1,dir:-1,z:434,sx:-D,u:-D-D/2,gates:[[-33,-23],[23,33]],
 lamps:[[-20,30],[20,30],[-20,14],[20,14],[-40.6,-8],[40.6,-8]],
 palms:[[-15.6,37.4,.9],[15.6,37.4,.94],[-39.6,38,1],[39.8,37.6,.96],[-19.4,-24,.9],[19.6,-26,1.02]],
 plants:[[-8,38.6,1,.62,.36],[8,38.4,2,.6,.36],[-40.6,26,2,.62,.36],[-41,14,1,.66,.36],[40.8,27,1,.62,.36],[41,15,2,.66,.36],
  ...[-36,-24,-12,0,12,24,36].map((x,i)=>[x,-38.6+i%2*3,i%2?1:2,.6+i%3*.08,.3]),...[-26,-12,2].flatMap((z,i)=>[[-37,z,i%2?1:2,.58+i*.05,.3],[37,z,i%2?2:1,.6+i*.05,.3]])]}
/** quote dei piani sopra il pavimento (terra, primo, secondo, attico) e del tetto; ribasso del salotto; davanti dell'edificio, vetrata dell'attico, fondo */
export const PIANI=[0,4.2,7.6,11],TETTO=14.7,GIU=.36,FR=6,VETRI=2,FO=-16,LX=15
/** scala a due rampe (la destra sale, la sinistra arriva), ascensore, corridoi */
export const SC={x0:-1.75,x1:1.75,z0:-15.8,mezzo:-14.5,z1:-10.4,anima:.15},ASC={x0:2,x1:4.4,z:-10.4,porta:3.2},ATRIO={x:8.4,fondo:-3},CORR={x:1.4,fondo:-8},GIRO={x0:-2,x1:4.4}
/** salotto ribassato con due gradini di legno sui lati del passaggio e della terrazza */
export const SAL={x0:3.2,x1:14.7,z0:-5.8,z1:1,g:.42}
/** varchi dell'attico: porta d'ingresso, armadio, camera, bagno (sul muro X −8,5), terrazza */
export const VARCHI={casa:[-.62,.62],cabina:[-4.4,-3.2],camera:[5.3,6.5],bagno:[-10.4,-9.2],terrazza:[-1.1,1.1]}
/** stato della casa: televisore, camino */
export const vita={tv:0,fuoco:1}
/** aiuole [X, Z, larghezza, profondità], ciuffi, posti auto, auto dei vicini */
export const AIUOLE=[[-11.4,37.8,17.6,11],[11.4,37.8,17.6,11],[-38.9,25.6,11,36],[38.9,25.6,11,36]],SIEPI=[[-9.4,8.4,9.4,1.1],[9.4,8.4,9.4,1.1]]
export const CIUFFI=[[-11.4,42.2,15,1,14],[11.4,42.2,15,1,14],[-3.6,37,1,10,9],[3.6,37,1,10,9],[-9.4,8.4,8.8,.6,13],[9.4,8.4,8.8,.6,13]]
export const PASSO=2.8,STALLI=[...[0,1,2,3,4].map(i=>[-17.6+i*PASSO,18.4]),...[0,1,2,3,4].map(i=>[6.4+i*PASSO,18.4])]
export const SOSTE=[['p911turbos',0x20242a,STALLI[1][0],18.6,180],['urus',0x8a8d90,STALLI[4][0],18.6,0],['e46',0x26406a,STALLI[7][0],18.6,180],['miata',0x9a1f1f,STALLI[9][0],18.6,0]]
/** arredi con un ingombro in attico: nome, X, Z, giro */
export const ARREDI={verde:[8.4,-4.1,0],scuro:[9.2,-.35,Math.PI],tavolino:[8.8,-2.05],tondo:[5.9,-2.5],tv:[11.3,-6.55,-.32],camino:[14.42,-2.55,-H],pranzo:[-6.6,-1.1,0],isola:[-11,-5.2,H],cucina:[-14.32,-5.2,H],letto:[10.4,-9.5,Math.PI],vasca:[-12.3,-14.6,0],consolle:[5.02,-12.6,H]}
export const SGABELLI=[-6.1,-5.2,-4.3]
const F=5.7,k=(X,Z,lv,o)=>({d:F-Z,w:-X,lv,...o}),on=(X,Z,f)=>[F-Z,-X,f],q=(X,Z,f,m,s=0)=>[F-Z,-X,f,m,s]
const g=(m,v,...p)=>({m,v,cosa:null,p:p.map(([X,Z,s,f])=>[F-Z,-X,s,f])}),siedi=(X,Z,f,lv,dx=0,dz=0)=>k(X+dx,Z+dz,lv,{act:'relax',on:on(X,Z,f),label:'Siediti'})
export const STANZA={fronte:F,face:D/2-F,depth:21.4,half:14.7,z:CASA.z,sosta:8,luce:0xffe6c4,forza:8,luci:[[0,1.5,2.6],[0,-9,PIANI[1]+2.1],[0,-9,PIANI[2]+2.1],[1.5,-3.4,PIANI[3]+2.1]],
 people:[q(7.35,.5,'+','business_male_01',0),q(-6.3,3.12,'F','female_adult_14',.47)],
 giri:[g('male_adult_11',1,[.2,4.4],[.2,-1.2],[3.4,-1.9,6,'F'],[.2,-1.2],[0,-6.2,5,'F'],[.2,-1.2])],
 spots:[k(5.4,.5,0,{act:'portiere',label:'Parla con il portiere'}),k(3.6,-2,0,{act:'posta',label:'Ritira la posta'}),siedi(-4.5,-1.5,'P',0,0,.8),siedi(-4.5,3.1,'F',0,0,-.8),
  ...[0,1,2,3].map(n=>k(ASC.porta,-9.5,n,{act:'ascensore',va:n<3?3:0,label:n<3?'Ascensore · attico':'Ascensore · piano terra'})),
  k(8.7,-10,3,{act:'letto',on:on(9.74,-10.35,'F'),label:'Dormi e salva'}),k(-5.4,-14.2,3,{act:'wardrobe',label:'Cambia vestiti'}),k(-12.9,-6.9,3,{act:'snack',label:'Mangia qualcosa'}),k(-12.9,-4.2,3,{act:'snack',label:'Fatti un caffè'}),
  siedi(8.4,-4.2,'P',3,0,.9),siedi(6.75,-3.65,'P',3,.3,.8),siedi(9.9,-.22,'F',3,0,-.85),siedi(12.86,4.2,'+',3,-.8),siedi(8.6,5,'F',3,0,-.8),
  k(10.6,-5.3,3,{act:'tv',label:'Accendi o spegni la TV'}),k(12.9,-2.4,3,{act:'fuoco',label:'Accendi o spegni il camino'})]}
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello) */
export function casaSolids(add){
 const T='foot',m=(x0,x1,z0,z1,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,T,lv),S=SC,A=ATRIO,C=CORR,G=GIRO,V=VARCHI
 add(0,-5,15.2,11,'car');for(const s of [-1,1]){add(s*15.05,-5,.2,11.2,T);add(s*8.15,6,6.85,.16)}m(-15.2,15.2,FO-.3,FO)
 // vano scala, ascensore
 m(G.x0-.2,G.x0+.1,FO,S.z1);m(S.x1+.05,S.x1+.25,FO,S.z1);m(S.x1+.05,G.x1+.2,S.z1-.2,S.z1);m(-S.anima,S.anima,S.mezzo+.05,S.z1);m(.1,S.x1,S.z1-.08,S.z1+.04,3);m(S.x0,-.1,S.z1-.1,S.z1,0)
 // piano terra: sala comune, corridoio, disimpegno
 for(const s of [-1,1]){m(s<0?-A.x-.25:A.x,s<0?-A.x:A.x+.25,A.fondo,FR,0);m(s<0?-A.x:C.x,s<0?-C.x:A.x,A.fondo-.2,A.fondo,0);m(s<0?-C.x-.2:C.x,s<0?-C.x:C.x+.2,C.fondo,A.fondo,0)}
 m(G.x0,-C.x,C.fondo,C.fondo+.2,0);m(C.x,G.x1,C.fondo,C.fondo+.2,0);m(G.x0-.2,G.x0,S.z1,C.fondo,0);m(G.x1,G.x1+.2,S.z1,C.fondo,0)
 m(5.95,6.75,-1.2,2.2,0);m(8,8.4,-1.4,2.4,0);m(-7.1,-3.7,-2.45,-1.45,0);m(-7.1,-3.7,3.05,4.1,0);add(-5.4,.85,.8,.55,T,0);m(2.2,5.6,-3,-2.75,0);for(const [x,z] of [[-7.7,5.2],[7.7,5.2],[-7.6,-2.3]])add(x,z,.36,.36,T,0)
 // corridoi dei vicini
 for(const n of [1,2]){m(-12.2,12.2,C.fondo-.1,C.fondo+.2,n);m(-12.2,G.x0,S.z1-.2,S.z1,n);m(G.x1,12.2,S.z1-.2,S.z1,n);for(const s of [-1,1])m(s*12.2-.12,s*12.2+.12,S.z1,C.fondo,n)}
 // attico: muri, vetrata, parapetto
 m(-LX,V.cabina[0],C.fondo-.1,C.fondo+.12,3);m(V.cabina[1],V.casa[0],C.fondo-.1,C.fondo+.12,3);m(V.casa[1],V.camera[0],C.fondo-.1,C.fondo+.12,3);m(V.camera[1],LX,C.fondo-.1,C.fondo+.12,3)
 m(G.x0-.2,G.x0,FO,C.fondo,3);m(G.x1,G.x1+.2,FO,C.fondo,3);m(-8.6,-8.4,FO,V.bagno[0],3);m(-8.6,-8.4,V.bagno[1],C.fondo,3)
 m(-LX,V.terrazza[0],VETRI-.1,VETRI+.1,3);m(V.terrazza[1],LX,VETRI-.1,VETRI+.1,3);m(-LX,LX,FR-.3,FR,3)
 // arredi dell'attico
 const R=ARREDI,a=([x,z],hx,hz,dx=0,dz=0)=>add(x+dx,z+dz,hx,hz,T,3)
 a(R.verde,.95,.42,0,-.3);for(const s of [-1,1]){a(R.verde,.62,.5,s*1.42,.12);a(R.scuro,.55,.5,s*1.25,-.12)}a(R.scuro,.85,.42,0,.28);a(R.tavolino,.82,.55);a(R.tondo,.28,.28);a(R.tv,1.42,.55);a(R.camino,.42,3,.05)
 a(R.pranzo,1.75,1.02);a(R.isola,.58,1.6);for(const z of SGABELLI)a([-10.12,z],.24,.24);m(-14.7,-13.9,-7.55,-2.3,3);a(R.letto,1.08,1.12);for(const s of [-1,1])a(R.letto,.27,.27,s*1.36,.69);a(R.consolle,.26,.8);a(R.vasca,.9,.55)
 m(-8.4,-2.3,FO,-15.05,3);add(-5.4,-12.2,.6,.4,T,3);m(-14.7,-11.2,-8.75,-8.1,3);m(-9.9,-8.6,-15.7,-14.2,3);add(-13.9,-10.6,.4,.35,T,3);add(13,-14.2,.5,.5,T,3);m(13.9,14.7,-9.2,-8.2,3)
 for(const [x,z] of [[14.1,1.5],[2.4,1.45],[-13.9,1.35],[-2.2,1.4],[14.1,-7.4]])add(x,z,.3,.3,T,3)
 // terrazza
 m(12.4,13.5,3.2,5.2,3);m(7.6,9.6,4.55,5.65,3);add(10.9,4,.55,.4,T,3);m(-7,-2.4,5.2,5.7,3);m(2.4,6.6,5.2,5.7,3);for(const x of [-9,-11.6])add(x,3.9,.4,1,T,3)
 // fuori
 for(const [x,z,w,d] of AIUOLE)add(x,z,w/2,d/2);for(const [x,z,w,d] of SIEPI)add(x,z,w/2,d/2);for(const [x,z] of CASA.lamps)add(x,z,.2,.2);for(const [x,z] of CASA.palms)add(x,z,.3,.3);for(const s of [-1,1])add(s*2.7,8.6,.16,.16);add(-7.4,43.6,2.2,.3)
 for(const [,,x,z] of SOSTE)for(const u of [-1.35,0,1.35])add(x,z+u,.9,.5)
}
// ---- piani, scale e gradini in metri di città ----
{const cx=Z=>CASA.u+Z,cz=X=>CASA.z-X,Q=y=>y+.28,P=(X0,X1,Z0,Z1,y,sp=.45)=>[cx(Z0),cx(Z1),cz(X1),cz(X0),Q(y),sp],R=(X0,X1,Z0,Z1,ya,yb,asse)=>[cx(Z0),cx(Z1),cz(X1),cz(X0),Q(ya),Q(yb),asse],piani=[],rampe=[],S=SC,W=LX-.1
 for(let n=1;n<3;n++)piani.push(...n>1?[P(-W,W,S.z1,FR,PIANI[n])]:[P(-W,W,S.z1,CORR.fondo,PIANI[1],.95),P(-W,W,CORR.fondo,ATRIO.fondo-.2,PIANI[1],1.35),P(-W,W,ATRIO.fondo-.2,FR,PIANI[1])],P(-W,G0(),FO,S.z1,PIANI[n]),P(S.x1+.05,W,FO,S.z1,PIANI[n]))
 {const y=PIANI[3],L=SAL;piani.push(P(-W,L.x0,S.z1,FR,y),P(L.x0,W,S.z1,L.z0,y),P(L.x0,W,L.z1,FR,y),P(-W,G0(),FO,S.z1,y),P(S.x1+.05,W,FO,S.z1,y),P(L.x0,W,L.z0,L.z1,y-GIU));piani.push(P(-W,W,FO,VETRI,TETTO,.75))
  rampe.push([cx(L.z0),cx(L.z1),cz(L.x0+L.g),cz(L.x0),Q(y-GIU),Q(y),'z'],[cx(L.z1-L.g),cx(L.z1),cz(W),cz(L.x0),Q(y-GIU),Q(y),'x'])}
 for(let n=0;n<3;n++){const m=(PIANI[n]+PIANI[n+1])/2;piani.push(P(S.x0,S.x1,S.z0,S.mezzo,m,.3));rampe.push(R(S.anima,S.x1,S.mezzo,S.z1,m,PIANI[n],'x'),R(S.x0,-S.anima,S.mezzo,S.z1,m,PIANI[n+1],'x'))}
 function G0(){return S.x0-.05}
 edificio({x0:cx(FO),x1:cx(FR+.1),z0:cz(LX),z1:cz(-LX),piani,rampe,soglia:[PIANI[1]-.8,PIANI[2]-.8,PIANI[3]-.8].map(Q)})}
/** finestre dell'attico sui fianchi e sul fondo: [da, a, soglia, architrave] */
export const LUMI={destra:[[-7.7,-5.8,.08,2.95],[.55,1.92,.08,2.95]],sinistra:[[-1.9,1.92,.08,2.95]],dietro:[[-13.7,-10.9,1.05,2.6],[5.6,14,.08,2.95]]}
