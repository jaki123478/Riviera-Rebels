// Autoscuola Etruria, al piano terra di un palazzo già esistente (secondo palazzo del disegno 3 di isolati.js): misure, stanza, ostacoli, posti, frasi. Niente grafica.
// Disegno: salaautoscuola.js (facciata e interni), arredoscuola.js (arredi), lezione.js (persone). Corso ed esami: patente.js. X lungo la strada, Z verso la strada.
import {lotto,metro} from './stanze.js'
import {muri} from './muri.js'
import {lezione} from './lezione.js'
export const AUTOSCUOLA=lotto('autoscuola',-3,-1,-186)
/** interno: fianchi, fondo, faccia interna della facciata, faccia esterna, soffitto; tramezzo fra aula e segreteria e il suo varco lungo Z */
export const A={x0:28.6,x1:43.55,z0:33.7,z1:43.78,faccia:44.2,alto:3.55,tram:36.55,varco:[40.7,42.3]}
/** aperture nella facciata: vetrina dell'aula, porta, vetrina della segreteria [x centro, quota, larghezza, altezza] */
export const VANI=[[33.7,.3,4.6,2.55],[37.75,0,1.3,2.85],[41.2,.3,2.4,2.55]]
export const PORTA=VANI[1][0]
/** banchi: file da davanti a dietro e colonne dalla vetrina al muro; chi manca lascia il posto libero */
export const FILE=[31.85,33.07,34.29,35.51],COLONNE=[42.55,41.35,39.15,38.42,36.3]
const LOOK=['male_adult_18','male_adult_20','female_adult_08',null,'male_adult_17', 'female_adult_15','male_adult_02','female_adult_01',null,'male_adult_11', null,'male_adult_06','male_adult_12','female_adult_17',null, 'female_adult_14',null,null,null,'male_adult_08']
export const BANCHI=FILE.flatMap((x,i)=>COLONNE.map((z,j)=>({x,z,n:i*5+j,look:LOOK[i*5+j]})))
export const SEDUTA=.46,DIETRO=.56
/** postazioni dei quiz in segreteria: x del tavolo, z */
export const COMPUTER=[34.75,36.15,37.55].map(z=>({x:37.02,z}))
export const CATTEDRA={x:30.28,z:39.7,l:3.7},LAVAGNA={z:39.35,w:3.5,h:1.5,y:1.62},BANCONE={x:41.2,z:38.4,l:3.1}
const m=metro(AUTOSCUOLA,A.z1,(A.x0+A.x1)/2),{k,q,siedi}=m
// frasi: R1 e Claude
const FRASI={
 istruttore:['Guardi bene il disegno: chi ha la destra libera passa per primo.','Allo STOP ci si ferma sempre. Anche se non arriva nessuno, anche di notte.','Per la rotatoria si entra piano, si dà la precedenza e si esce con la freccia.','Prima di partire: sedile, specchietti, cintura. In quest’ordine, tutte le volte.','La patente non si regala: si studia il manuale e si fanno i quiz.'],
 segretaria:['Buongiorno! Per iscriversi al corso basta un documento. La patente B è la più richiesta.','I quiz si fanno ai computer qui dietro: può allenarsi quanto vuole.','Prima la teoria, poi la guida con l’istruttore. L’auto della scuola è la 500 bianca qui fuori.','Se ha perso dei punti, il corso di recupero è il martedì sera.'],
 allievi:['Spero di passare la teoria oggi!','Ho studiato tanto, ma sono nervoso lo stesso.','Facciamo una pausa prima dell’esame? Devo calmarmi un attimo.','Sono sicura di passare: so a memoria tutti i segnali!','Mi manca ancora qualcosa sulle precedenze… chi passa per primo?','Ieri ho saltato la lezione. Mi presti gli appunti?'],
 fuori:['Vedi la 500? Oggi la guidi tu: prima gli specchietti, poi la freccia, poi si parte.','Il parcheggio si fa con calma: chi ha fretta tocca il marciapiede.','L’esame di guida parte da qui: cinquanta all’ora al massimo e attenzione ai semafori.'],
 avvisi:['Calendario degli esami di teoria: lunedì e giovedì alle 9. Portare un documento.','Guide pratiche: si parte davanti alla scuola con la 500 bianca. Puntuali!','Corso di recupero punti: martedì alle 20, otto lezioni.','Cercasi compagno di studio per i quiz sulle precedenze. Offro il caffè. — Marta'],
 manuale:['MANUALE PATENTE B, capitolo 4: la distanza di sicurezza cresce con la velocità.','MANUALE PATENTE B, capitolo 7: a un incrocio senza segnali passa chi viene da destra.','MANUALE PATENTE B, capitolo 9: con la pioggia lo spazio di frenata si allunga molto.']}
/** persone ferme, nell'ordine usato da lezione.js: istruttore in aula, istruttore e allieva sul marciapiede, chi aspetta, chi fa i quiz, poi gli allievi ai banchi */
export const GENTE=[q(29.42,41.45,'F','male_adult_13'),q(39.75,46.35,'-','male_adult_14'),q(38.62,46.1,'+','female_adult_08'),q(43.08,40.4,'-','female_adult_02',.46),q(37.72,34.75,'-','male_adult_01',SEDUTA),
 ...BANCHI.filter(b=>b.look).map(b=>q(b.x+DIETRO,b.z,'-',b.look,SEDUTA))]
const parla=(X,Z,label,chi,testi)=>k(X,Z,{act:'parla',label,chi,testi}),scuola=(X,Z,o)=>k(X,Z,{act:'store',desk:'autoscuola',...o})
/** posti liberi: dal corridoio più vicino ci si siede al banco */
const LIBERI=BANCHI.filter(b=>!b.look).map(b=>[b,b.z>40?-.75:b.z>39?.75:b.z>37?-.75:.75])
export const SALAA=m.stanza({depth:A.z1-A.z0,half:(A.x1-A.x0)/2,porta:AUTOSCUOLA.dir*(PORTA-(A.x0+A.x1)/2),sosta:6,lampada:3.2,luce:0xfff0d8,forza:12,luci:[[32.4,39.4,3.2],[40,40.6,3.2],[40,36,3.2]],clerk:'business_female_02',counter:m.banco(BANCONE.x,BANCONE.z,BANCONE.l),cassiere:q(BANCONE.x,BANCONE.z-1,'P').slice(0,3),people:GENTE,
 spots:[scuola(BANCONE.x,BANCONE.z+1,{label:'Segreteria · corso, esami e patente'}),...COMPUTER.slice(1).map(c=>scuola(c.x+1.2,c.z,{label:'Siediti al computer · quiz della patente',on:[c.x+.7,c.z,'-'],siede:1})),
  parla(30.9,42.55,'Parla con l’istruttore','Istruttore',FRASI.istruttore),parla(39.2,38.9,'Chiedi informazioni','Segretaria',FRASI.segretaria),parla(33.9,40.2,'Parla con gli allievi','Allievo',FRASI.allievi),parla(29.9,36.4,'Leggi il calendario degli esami','Bacheca',FRASI.avvisi),parla(35.3,37.35,'Sfoglia il manuale','Manuale',FRASI.manuale),
  ...LIBERI.map(([b,d])=>siedi(b.x+DIETRO,b.z,'-',{dz:d,alto:SEDUTA,label:'Siediti al banco'})),...[41.1,41.8].map(z=>siedi(43.08,z,'-',{dx:-.8,alto:SEDUTA}))],
 aperto:[parla(39.2,47.2,'Parla con l’istruttore','Istruttore',FRASI.fuori)]})
SALAA.vita=lezione(AUTOSCUOLA)
/** arredi solidi [x0,x1,z0,z1] */
export const ARREDI=[[CATTEDRA.x-.36,CATTEDRA.x+.36,CATTEDRA.z-CATTEDRA.l/2,CATTEDRA.z+CATTEDRA.l/2],[28.62,28.9,42.1,43.4],...BANCHI.map(b=>[b.x-.26,b.x+.8,b.z-.36,b.z+.36]),
 [BANCONE.x-BANCONE.l/2,BANCONE.x+BANCONE.l/2,BANCONE.z-.38,BANCONE.z+.38],[39.4,43.5,33.72,34.2],...COMPUTER.map(c=>[36.62,37.42,c.z-.6,c.z+.6]),[37.5,37.95,34.5,35],[42.82,43.5,39.9,42.1],[36.62,37.02,39.35,39.75],[28.65,29.15,33.75,35.2],[42.9,43.5,42.75,43.35]]
export function autoscuolaSolids(add){
 const w=muri(add),{x0,x1,z0,z1,faccia,tram,varco}=A,[,,pw]=VANI[1],F='foot'
 // il resto del palazzo è pieno; davanti c'è il muro con la porta aperta
 w(.15,x0-.02,24.15,44.25,F);w(x0-.02,44.05,24.15,z0,F);w(x1,44.05,z0,44.25,F)
 w(x0,PORTA-pw/2,z1,44.25,F);w(PORTA+pw/2,x1,z1,44.25,F)
 w(tram-.06,tram+.06,z0,varco[0],F);w(tram-.06,tram+.06,varco[1],z1,F);for(const r of ARREDI)w(...r,F)
 for(const [x,z] of [[39.75,46.35],[38.62,46.1],[29.42,41.45]])add(x,z,.2,.2,F);add(46.1,45.6,.1,.1)
}
/** stalli blu davanti alla scuola: auto della scuola (centro) e misure */
export const STALLI={x:[28.9,34.5,40.1],z0:50.12,z1:52.25,l:5.6},CARTELLO=[46.1,45.6]
