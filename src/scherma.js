// Sala d'Armi Riva Nova: palestra di scherma 45 per 24 metri dal disegno dell'utente. Misure, stanza, ostacoli, posti e regole degli assalti (fioretto, spada, sciabola). Niente grafica.
// Disegno: salascherma.js (edificio e arredi), assalti.js (schermidori, apparecchi, arbitri). X lungo la strada, Z verso la strada.
import {lotto,metro} from './stanze.js'
import {muri} from './muri.js'
import {affondo} from './movimenti/affondo.js'
export const SCHERMA=lotto('scherma',-4,-1,434,{gates:[[-40,-30],[26,36]],lamps:[[-24,24],[-8,30],[8,30],[24,24],[-41,2],[41,2]],
 plants:[[-28,38.6,2,.6,.3],[-12,39,1,.6,.3],[12,39,1,.62,.3],[41.5,20,2,.6,.3],[41.5,-12,1,.62,.3],[-41.6,-12,1,.6,.3],[-20,-34,1,.7,.3],[2,-36,2,.7,.3],[22,-34,1,.66,.3],[-26,17.5,4,.5,.3],[26,17.5,4,.5,.3],[-14,17.2,4,.42,.3],[10,17.2,4,.42,.3]]})
/** sala: fianchi, fondo, facciata, soffitto; centro e larghezza della porta */
export const S={x0:-22.5,x1:22.5,z0:-10,z1:14,alto:6.6,tetto:8.3,porta:-2.1,pw:2.5,muro:3}
/** pedane: 4 da gara (14 metri più 2 di fuga ai capi), 6 da allenamento, 2 da lezione; x, z del centro e lunghezza */
export const PEDANE=[...[-7,-2.8,1.4,5.6].map((z,i)=>({n:i+1,x:-12.6,z,l:14,gara:1})),...[-7.6,-5,-2.4,.2,2.8,5.4].map((z,i)=>({n:i+5,x:5.8,z,l:12}))],LEZIONI=[-6.9,-5.1].map(z=>({x:18.2,z,l:6.4}))
/** la pedana 3 è quella di chi gioca */
export const MIA=2
export const TRIBUNA={x:[-17.2,-12.2,-7.2],w:4.6,z:10.55,passo:.8,alza:.36,file:4},BERSAGLI=[15,16.6,18.2,19.8,21.4],ALTOB=1.42
/** muri interni [x0,x1,z0,z1] e porte con l'architrave [x o z centro, larghezza, muro] */
export const TRAMEZZI=[[13.84,13.96,-10,-7.4],[13.84,13.96,-5.8,-3.4],[13.84,13.96,-1,2.6],[13.84,13.96,3.9,6.6],[13.96,22.5,1.14,1.26],[13.96,22.5,6.54,6.66],
 [.2,2.6,8.34,8.46],[3.7,9.9,8.34,8.46],[11,15.2,8.34,8.46],[16.3,19.6,8.34,8.46],[20.7,22.5,8.34,8.46],[.14,.26,8.34,14],[6.74,6.86,8.46,14],[13.34,13.46,8.46,14],[17.94,18.06,8.46,14],
 [1.94,2.06,11.2,14],[.26,1.2,12.54,12.66],[11.54,11.66,11.2,14],[12.4,13.34,12.54,12.66]]
export const PORTE=[[3.15,8.4],[10.45,8.4],[15.75,8.4],[20.15,8.4]]
export const SOSTES=[['miata',0x2456a8,-20,34,90],['golf',0x8c1f24,-13.6,34,90],['giulietta',0xd9dcdd,17,34,-90],['sc300',0x23282c,23.4,34,-90]]
const m=metro(SCHERMA,S.z1),{k,q,siedi}=m,D=SCHERMA.dir
const FRASI={
 maestro:['Bassa la guardia, così la difesa è più forte!','L’affondo deve essere fluido: prima la mano, poi il piede!','Parata, e subito la risposta: non dargli tempo.','La sciabola si guida con il polso, non con la spalla.','Piega le gambe! Chi sta alto arriva sempre tardi.'],
 tecnico:['Controllo la punta del fioretto: deve accendersi con mezzo chilo di pressione, non di meno.','Pulisco la lama della sciabola: è importante mantenerla lucida e senza tacche.','I cavi si rompono sempre dentro la coccia. Li provo uno per uno.','Maschera da 1600 newton: se il rivestimento cede, si butta.'],
 segreteria:['Benvenuto alla Sala d’Armi Riva Nova! Le lezioni ci sono tutti i giorni, tranne la domenica.','La maschera è obbligatoria: la prestiamo noi, insieme a giubbetto e guanto.','Per iniziare consiglio il fioretto. Poi, se le piace il rischio, la spada.'],
 allieva:['Oggi ho imparato a fare un affondo molto più fluido!','Mi sono esercitata tanto sulla parata bassa: è stata dura, ma ce l’ho fatta!','Domani provo tutte le risposte che abbiamo studiato, voglio diventare brava!'],
 tribuna:['La maschera è alta, non si capisce mai chi c’è sotto!','Guarda che movimento: una risposta fulminea!','Quando si accendono tutte e due le luci, decide l’arbitro.']}
const fila=j=>TRIBUNA.z+TRIBUNA.passo*(j+.5),sopra=(X,j,a)=>q(X,fila(j)+.12,'F',a,.43,TRIBUNA.alza*j)
/** persone ferme: tecnico, segretaria, infermiere, chi si scalda, pubblico in tribuna */
export const GENTE=[q(17.6,2.55,'F','construction_male_03'),q(16.2,12.35,'F','business_female_01',.46),q(20.7,12.6,'F','male_adult_08'),q(19.4,-2.4,'+','male_adult_18'),
 sopra(-18.6,1,'male_adult_10'),sopra(-17.7,1,'female_adult_06'),sopra(-15.8,2,'business_male_04'),sopra(-13.4,0,'female_adult_11'),sopra(-12.2,2,'male_adult_15'),sopra(-10.9,1,'female_adult_14'),sopra(-8.4,2,'male_adult_03'),sopra(-7.4,0,'female_adult_08'),sopra(-6,3,'male_adult_13')]
const iscrivi={act:'store',desk:'scherma',label:'Lezioni, assalti e tornei'}
export const SALASC=m.stanza({depth:S.z1-S.z0,half:22.2,porta:D*S.porta,sosta:12,lampada:5.6,luce:0xf4f7ff,forza:13,luci:[[-12,2,5.6],[6,0,5.6],[18,2,5.2]],clerk:'business_female_01',counter:m.banco(16.2,11.6,1.7),cassiere:q(16.2,12.35,'F').slice(0,3),people:GENTE,
 spots:[k(16.2,10.7,iscrivi),k(-3.7,-.7,{...iscrivi,label:'Tavolo dell’arbitro · assalti e tornei'}),
  k(17.6,-8.6,{act:'bersagli',label:'Allenati ai bersagli · 5 CR',costo:5}),k(15.2,-6,{act:'parla',label:'Parla con il maestro',chi:'Maestro d’armi',testi:FRASI.maestro}),k(21.6,-6,{act:'parla',label:'Parla con l’allieva',chi:'Allieva',testi:FRASI.allieva}),
  k(17.6,3.6,{act:'parla',label:'Parla con il tecnico delle armi',chi:'Armaiolo',testi:FRASI.tecnico}),k(20.4,4.6,{act:'armascherma',label:'Scegli la tua arma'}),k(15.1,10.9,{act:'parla',label:'Chiedi informazioni',chi:'Segreteria',testi:FRASI.segreteria}),
  k(20.7,11.6,{act:'fonte',label:'Fatti controllare dall’infermiere',dice:'TUTTO A POSTO, PUOI TORNARE IN PEDANA · SALUTE +5'}),
  ...[-16.6,-9.6,-5.4].map(x=>siedi(x,fila(0)+.12,'F',{dz:-.85,alto:.43})),...[-15.6,-9.4].map(x=>siedi(x,-9.45,'P',{dz:.75,alto:.46})),siedi(4.3,13.45,'F',{dz:-.8,alto:.46}),siedi(9.2,13.45,'F',{dz:-.8,alto:.46}),
  k(-12.2,9.7,{act:'parla',label:'Ascolta la tribuna',chi:'Tifoso',testi:FRASI.tribuna})]})
/** arredi solidi [x0,x1,z0,z1] */
export const ARREDI=[...TRIBUNA.x.map(x=>[x-TRIBUNA.w/2,x+TRIBUNA.w/2,TRIBUNA.z,S.z1]),[-17,-14.2,-9.75,-9.3],[-10.8,-8,-9.75,-9.3],[-22.3,-21.75,-1.5,.1],[-3.1,-2.5,-1.5,.1],
 ...[-7,-2.8,1.4,5.6].flatMap(z=>[[-12.9,-12.3,z-1.45,z-1.05],[-3.75,-3.35,z-.2,z+.2]]),...[-7.6,-2.4,2.8].map(z=>[5.6,6,z-1.4,z-1.1]),[13.1,13.6,-9.4,-8.9],
 [20.9,21.4,-7.1,-6.7],[21.5,21.9,-5.3,-4.9],[14.4,15.6,-4.2,-2.6],[17.6,18.4,-3.7,-2.2],[21.7,22.3,-3.6,-.2],[14.3,15.7,.1,.95],[19.6,20.2,-.6,.8],
 [15.2,17,1.3,2.05],[17.4,19.8,1.3,2.05],[14.1,14.75,4.4,6.2],[18.2,20.4,5.05,5.6],[21.95,22.4,2,5.6],
 [4.45,6.65,8.5,9],[6.2,6.7,9.65,11.85],[3.2,5.4,13.2,13.7],[6.95,9.15,8.5,9],[6.9,7.4,9.65,11.85],[8.1,10.3,13.2,13.7],[.3,1,13.2,13.95],[12.6,13.3,13.2,13.95],[15.4,17,11.3,12],[13.5,14,9,11],[18.2,18.8,12.8,13.7],[21.4,22.35,9,11],[19.6,21.4,13.05,13.85]]
export function schermaSolids(add){
 const w=muri(add),T=.36,{x0,x1,z0,z1,porta,pw}=S
 for(const c of ['foot','car']){w(x0-T,porta-pw/2,z1,z1+T,c);w(porta+pw/2,x1+T,z1,z1+T,c);w(x0-T,x1+T,z0-T,z0,c);w(x0-T,x0,z0,z1,c);w(x1,x1+T,z0,z1,c)}w(porta-pw/2,porta+pw/2,z1,z1+T,'car')
 for(const [a,b,c,d] of [...TRAMEZZI,...ARREDI])w(a,b,c,d,'foot');for(const [,,x,z] of SOSTES)add(x,z,2.3,1)
 for(const s of [-1,1])add(porta+s*3.1,17.4,.2,.2);for(const [x,z] of SCHERMA.lamps)add(x,z,.18,.18);for(const x of [-17.5,14])add(x,16.6,1.6,.35)
}
// ---------------------------------------------------------------- assalti
export const ARMI=[{nome:'Fioretto',breve:'si colpisce di punta il tronco',bersaglio:'tronco'},{nome:'Spada',breve:'si colpisce di punta tutto il corpo, valgono i colpi doppi',bersaglio:'corpo'},{nome:'Sciabola',breve:'punta e taglio: busto, braccia e maschera',bersaglio:'busto'}]
export const TORNEI=[{nome:'Lezione col maestro',costo:15,premio:0,st:3,liv:0,chi:'Maestro'},{nome:'Assalto amichevole',costo:10,premio:35,st:3,liv:1,chi:'Allievo'},{nome:'Torneo sociale',costo:30,premio:110,st:5,liv:2,chi:'Campione sociale'},{nome:'Coppa Riva Nova',costo:60,premio:240,st:5,liv:3,chi:'Finalista'},{nome:'Finale internazionale',costo:120,premio:560,st:8,liv:4,chi:'Campionessa'}]
/** passo, allungo dell'affondo (dal bacino in guardia al petto dell'altro), distanza di partenza dal centro */
export const PASSO=.32,ALLUNGO=2.36,VIA=2
const DUR={passo:.36,affondo:.95,parata:.44,finta:.55},soft=(k,a,b)=>{const t=Math.min(1,Math.max(0,(k-a)/(b-a)));return t*t*(3-2*t)}
const nuovo=(v)=>({v,p:-v*VIA,az:'guardia',t:0,dur:0,pausa:.4,risposta:-9,linea:1,lato:1,verso:1,inizio:0,fatto:0,visto:-1})
export const nuovoAssalto=({arma=0,st=5,liv=2,seme=7,l=14,io=false}={})=>({arma,st,liv,io,l,seme,t:0,tf:0,fase:'saluto',A:nuovo(1),B:nuovo(-1),punti:[0,0],tocchi:[],luci:[-1,-1],prima:0,gesto:null,tg:0,eventi:[],tempo:180,vince:null,parate:0})
const caso=K=>{K.seme=(K.seme*16807+11)%2147483647;return K.seme/2147483647}
/** dove sta il bacino lungo la pedana, azione in corso compresa */
export const dove=f=>f.p+f.v*(f.az==='passo'?f.verso*PASSO*soft(f.t/f.dur,.08,.88):f.az==='affondo'?affondo(Math.min(1,f.t/f.dur)).bacino:0)
export const distanza=K=>Math.abs(dove(K.B)-dove(K.A))
const avvia=(K,f,az,o={})=>{Object.assign(f,{az,t:0,dur:DUR[az]*(az==='affondo'&&f.risposta>K.t?.8:1),fatto:0,inizio:K.t},o);return true}
const libero=f=>f.az==='guardia'
/** comandi: passo(±1), affondo, parata(±1), finta; valgono solo quando non si sta già facendo altro */
export function comanda(K,f,az,x=1){if(K.fase!=='via'||!libero(f)&&!(az==='affondo'&&f.az==='passo'&&f.t/f.dur>.6))return false
 if(f.az==='passo'){f.p=dove(f);f.az='guardia'}
 return avvia(K,f,az,az==='passo'?{verso:x}:az==='parata'?{lato:x}:az==='affondo'?{linea:caso(K)<.5?-1:1}:{})}
function pensa(K,f,g,dt){
 const L=K.liv,para=[.12,.26,.42,.55,.68][L],d=distanza(K)
 if(g.az==='affondo'&&g.t/g.dur>.06&&g.t/g.dur<.3&&f.visto!==g.inizio&&libero(f)){f.visto=g.inizio;const r=caso(K);if(r<para)return comanda(K,f,'parata',caso(K)<.88?g.linea:-g.linea);if(r<para+.2)return comanda(K,f,'passo',-1);if(r<para+.3&&d<2.7)return comanda(K,f,'affondo')}
 if((f.pausa-=dt)>0||!libero(f))return
 const r=caso(K),orlo=-f.v*f.p>K.l/2-1.3;f.pausa=.1+caso(K)*(.75-L*.11)
 if(f.risposta>K.t&&d<2.75&&r<.8)return comanda(K,f,'affondo')
 if(d>3.5)return comanda(K,f,'passo',1)
 if(d>2.7)return r<.4?comanda(K,f,'passo',1):r<.56&&!orlo?comanda(K,f,'passo',-1):r<.72?comanda(K,f,'finta'):r<.76+L*.03&&d<2.95?comanda(K,f,'affondo'):0
 return r<.34+L*.06?comanda(K,f,'affondo'):r<.66&&!orlo?comanda(K,f,'passo',-1):r<.78?comanda(K,f,'finta'):0
}
const fase=(K,n)=>{K.fase=n;K.tf=0},gesto=(K,g)=>{K.gesto=g;K.tg=0}
function punto(K,chi,come){K.punti[chi]++;K.come=come;gesto(K,chi?'verde':'rosso');K.eventi.push({che:'punto',chi,come})}
/** un passo dell'assalto: dt secondi, I = comandi di chi gioca {avanti,affondo,parata} (è sempre A) */
export function passoAssalto(K,dt,I){
 K.t+=dt;K.tf+=dt;K.tg+=dt;K.eventi.length=0;const {A,B}=K
 for(const f of [A,B])if(f.az!=='guardia'){f.t+=dt;if(f.t>=f.dur){if(f.az==='passo')f.p+=f.v*f.verso*PASSO;f.az='guardia';f.t=0}}
 if(K.fase==='saluto'){if(K.tf>2.6){fase(K,'guardia');gesto(K,'guardia')}}
 else if(K.fase==='guardia'){if(K.tf>1.2){fase(K,'via');gesto(K,'via');K.eventi.push({che:'via'});K.tocchi=[];K.luci=[-1,-1]}}
 else if(K.fase==='via'){
  K.tempo-=dt
  if(I){if(I.affondo)comanda(K,A,'affondo');else if(I.parata)comanda(K,A,'parata',I.parata);else if(I.avanti)comanda(K,A,'passo',I.avanti)}else pensa(K,A,B,dt)
  pensa(K,B,A,dt)
  // i corpi non si attraversano, dal fondo pedana non si esce
  if(distanza(K)<1.15)for(const f of [A,B]){f.p-=f.v*dt*1.4}
  for(const [i,f,g] of [[0,A,B],[1,B,A]]){
   if(f.az==='affondo'&&!f.fatto&&f.t/f.dur>=.4){f.fatto=1;const d=(dove(g)-f.p)*f.v,k=g.t/g.dur
    if(g.az==='parata'&&k<.75&&d<ALLUNGO+.4&&(g.lato===f.linea||caso(K)<.45)){K.eventi.push({che:'lama'});g.risposta=K.t+.7;g.az='guardia';g.pausa=.02;K.parate++}
    else if(d<ALLUNGO){K.tocchi.push({i,t:K.t,inizio:f.inizio});K.luci[i]=K.t;if(K.tocchi.length===1)K.prima=K.t;K.eventi.push({che:'tocco',chi:i})}
    else K.eventi.push({che:'vuoto'})}
   if(-f.v*f.p>K.l/2&&!K.tocchi.length){punto(K,1-i,'fondo pedana');fase(K,'colpo')}
  }
  if(K.tocchi.length&&K.t-K.prima>.3&&K.fase==='via'){const [a,b]=K.tocchi
   if(!b)punto(K,a.i,'stoccata');else if(K.arma===1){punto(K,a.i,'colpo doppio');K.punti[b.i]++}else punto(K,(a.inizio<=b.inizio?a:b).i,'attacco in tempo')
   K.eventi.push({che:'alt'});fase(K,'colpo')}
  if(K.tempo<=0&&K.fase==='via'){if(K.punti[0]===K.punti[1])K.tempo=30;else{K.vince=K.punti[0]>K.punti[1]?0:1;fase(K,'fine')}}
 }else if(K.fase==='colpo'){if(K.tf>2.2){const [a,b]=K.punti;if((a>=K.st||b>=K.st)&&a!==b){K.vince=a>b?0:1;fase(K,'fine');K.eventi.push({che:'fine'})}else fase(K,'ritorno');for(const f of [A,B]){f.p=dove(f);f.az='guardia';f.da=f.p}}}
 else if(K.fase==='ritorno'){const k=soft(K.tf,0,1.7);for(const f of [A,B]){f.p=f.da+(-f.v*VIA-f.da)*k}if(K.tf>1.8){for(const f of [A,B]){f.p=-f.v*VIA;f.pausa=.3+caso(K)*.5;f.risposta=-9}fase(K,'guardia');gesto(K,'guardia')}}
 else if(K.fase==='fine'&&K.tf>5.5&&!K.io)Object.assign(K,nuovoAssalto({arma:K.arma,st:K.st,liv:K.liv,l:K.l,seme:K.seme}))
 return K
}
/** quello che si ricorda di chi gioca */
export const statoScherma=s=>s.schermaData??={arma:0,vinte:[0,0,0,0,0],perse:0,bersagli:0}
export const aperto=(s,i)=>i<2||statoScherma(s).vinte[i-1]>0
