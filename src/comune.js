// Palazzo del Consiglio Comunale, sul lato di fronte alla piazza grande: atrio con gli sportelli e sala del consiglio, piazzale con la fontana dei cavalli. Solo misure, ostacoli, persone e azioni.
// La grafica è in luoghipiazza.js (esterno comunefuori.js, interno comunedentro.js). X lungo la strada, Z verso la strada.
import {lotto,metro,quote,arredata,tondo} from './stanze.js'
import {comune} from './piante.js'
/** podio, bordo del podio, piede della scalinata, muro interno del portico, fontana [z, raggio] */
export const PODIO=1.6,BORDO=12,PIEDE=17,MURO=3.1,CAVALLI=[31,6]
export const COMUNE=lotto('comune',-2,-1,-558,{gates:[[-7,7]],lamps:[-1,1].flatMap(s=>[[s*11.18,16.9],[s*14,21],[s*14,40.4],[s*32,20.4],[s*32,40.4],[s*40.6,30.8]])})
const m=metro(COMUNE,MURO),{k}=m,A={act:'parla'},LV={lv:1}
const R=arredata(m,comune,{y:PODIO,lv:1,ruoli:{portiere:'business_male_03',impiegato:['business_female_01','business_male_05'],agente:'police_male_03',cittadino:['male_adult_10','male_adult_14'],cittadina:'female_adult_08',consigliere:'business_male_06'},
 senza:[26,39],
 // presidente, consiglieri, pubblico e chi aspetta il suo turno
 seduti:[[24,'female_adult_14'],[27,'male_adult_17'],[29,'business_male_04'],[31,'business_female_02'],[34,'business_male_02'],[38,'male_adult_19'],[43,'business_female_03'],[2,'female_adult_05'],[13,'male_adult_06']].filter(([i])=>comune.SEDUTE[i])})
export const ostacoliComune=R.ostacoli
export const SALAC=m.stanza({suolo:PODIO,depth:MURO+33.6,half:14,porta:0,sosta:8,lampada:7,luce:0xffe2b4,forza:40,luci:[[0,-6,6.6],[0,-6,6.6]],clerk:'business_male_03',
 people:R.people,giri:[{...m.giro('business_female_04',1.1,[0,1.4],[0,-14,2,'F'],[0,-20,4,'F'],[0,-14],[6.6,-10,3,'+'],[0,1.4,2,'P']),y:PODIO}],
 spots:[k(-7.6,-4,{...A,...LV,label:'Chiedi informazioni',chi:'Informazioni',testi:['Buongiorno. Anagrafe, tributi e polizia locale sono qui a destra.','La sala del consiglio è in fondo: oggi la seduta è pubblica, può sedersi.','Il palazzo è del 1908. La campana della torre suona ancora a mano.']}),
  k(10.4,-3.6,{...A,...LV,label:'Anagrafe',chi:'Anagrafe',testi:['Documento in regola. Risulta residente al Residenza Miramare.','Per cambiare indirizzo serve il contratto di casa.']}),
  k(10.4,-8.2,{...A,...LV,label:'Tributi',chi:'Tributi',testi:['Le tasse sui negozi sono già pagate. Buona giornata.','Nessun arretrato a suo nome.']}),
  k(10.4,-12.8,{act:'multa',...LV,label:'Polizia locale · paga la multa'}),...R.posti]})
quote(COMUNE,{box:[-44,44,-34.4,PIEDE+.4],soglia:.8,piani:[[-40,40,-34.2,BORDO,PODIO]],rampe:[[-9,9,BORDO,PIEDE,PODIO,0,'z',10]]})
/** ostacoli: add(X,Z,mezza larghezza,mezza profondità,'car'|'foot',livello,giro) */
export function comuneSolids(add){
 const F='foot',b=(x0,x1,z0,z1,c=F,lv)=>add((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,c,lv),due=(x0,x1,...a)=>{b(x0,x1,...a);b(-x1,-x0,...a)}
 b(-40,40,-34.4,BORDO,'car');b(-9.9,9.9,BORDO,PIEDE,'car');b(-40,40,-34.4,BORDO,F,0);due(9,9.95,BORDO,PIEDE+.35)
 // portico: balaustra, pilastri delle arcate, muro con la porta, corpo del palazzo
 due(9.9,40,BORDO-.5,BORDO+.1,F,1);due(38.4,40,8,BORDO,F,1);for(let i=0;i<=13;i++){const x=(i-6.5)*76/13;add(Math.max(-37.5,Math.min(37.5,x)),7.8,1.15,.5,F,1)}due(37.6,38.4,-34.4,8,F,1)
 due(1.7,38,MURO-.25,MURO+.45,F,1);due(14,38,-34.4,MURO,F,1);b(-14,14,-34.4,-33.4,F,1);R.ostacoli(add)
 // piazzale: fontana, cancellata, panchine, vasi
 tondo(add,0,CAVALLI[0],CAVALLI[1]);due(7,43.9,43.1,44)
 for(const s of [-1,1]){for(const [x,z] of [[19,23.1],[27,23.1],[19,38.9],[27,38.9]])add(s*x,z,.85,.35);for(const z of [28,34])add(s*36.8,z,.35,.85)
  for(const [x,z] of [[12.1,17.8],[16.5,23.1],[23,23.1],[29.5,23.1],[16.5,38.9],[23,38.9],[29.5,38.9],[36.8,31],[8.65,41.65]])add(s*x,z,.4,.4);for(const x of [15.2,26.8,35.6])add(s*x,10.22,.4,.4,F,1)}
 for(const [x,z] of COMUNE.lamps)add(x,z,.25,.25)
}
