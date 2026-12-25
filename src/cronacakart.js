// Cronaca del Kartodromo del Lago: cosa scrivere sullo schermo e cosa dice lo speaker a ogni avvenimento della gara. "Bravo a mantenere…" è una battuta di DeepSeek R1.
import {tempo,TAGLIO} from './garakart.js'
const SPEAKER='Speaker'
export const FRASI={
 via:['Verde! Si parte sul lago, tutti stretti verso la prima curva!','Semaforo verde! Scattano dalla griglia, che partenza!','Via! Gomme fredde, attenzione alla prima staccata!'],
 sorpasso:['Che sorpasso! Infilata pulita, da manuale.','Lo passa in staccata! Il pubblico è in piedi.','Bravo a mantenere la velocità anche in uscita.','Ci ha provato e ce l’ha fatta: una posizione guadagnata!'],
 perso:['Attenzione, si fa infilare all’interno!','Perde una posizione, ma la gara è ancora lunga.','Troppo largo in uscita, e quello dietro ringrazia.'],
 ultimo:['Campana! Ultimo giro al Kartodromo del Lago!','Ultimo giro: adesso o mai più!'],
 record:['Giro record! Guardate che tempo sul tabellone!','Nessuno aveva mai girato così forte, qui sul lago!'],
 vinto:['Bandiera a scacchi! Vince una gara splendida!','Primo sotto la bandiera! Il lago ha un nuovo campione!'],
 podio:['È podio! Che rimonta, applausi per tutti.','Sul podio! Una gara tutta cuore.'],
 fine:['Bandiera a scacchi. Oggi niente podio, ma il passo c’è.','Taglia il traguardo fuori dal podio: ci vediamo alla prossima.'],
 ritiro:['Kart abbandonato, i commissari sono già lì. Peccato!']}
const giro={};const frase=k=>FRASI[k][giro[k]=((giro[k]??-1)+1)%FRASI[k].length]
/** traduce gli avvenimenti di garakart.js: {suono, scritta, dice, premio, risultato} */
export function cronaca(e){
 switch(e.t){
  case 'rosso':return {suono:'tick'}
  case 'via':return {suono:'lap',scritta:['VIA!',1.4],dice:frase('via')}
  case 'giro':return {suono:'lap',scritta:[(e.rec?'GIRO RECORD · ':e.ok===false?'GIRO NON VALIDO · ':'GIRO · ')+tempo(e.tempo),2.6],dice:e.ultimo?frase('ultimo'):e.rec?frase('record'):null}
  case 'sorpasso':return {scritta:[e.pos+'° POSTO',1.4],dice:frase('sorpasso'),raro:true}
  case 'perso':return {scritta:[e.pos+'° POSTO',1.4],dice:frase('perso'),raro:true}
  case 'taglio':return {scritta:['PISTA TAGLIATA · GIRO NON VALIDO',2.2]}
  case 'penalita':return {suono:'alarm',scritta:['TAGLIO DI PISTA · +'+TAGLIO+' SECONDI',2.4]}
  case 'contromano':return {scritta:['CONTROMANO · GIRA IL KART',2.4]}
  case 'ripresa':return {scritta:['I COMMISSARI TI RIMETTONO IN PISTA',2]}
  case 'ritiro':return {scritta:['RITIRATO',2.2],dice:frase('ritiro')}
  case 'arrivo':return {suono:'lap',premio:e.premio,scritta:[e.pos+'° POSTO · '+tempo(e.tempo)+(e.penalita?' (+'+e.penalita+' s)':'')+(e.premio?' · +'+e.premio+' CR':''),5],dice:frase(e.pos===1?'vinto':e.pos<4?'podio':'fine')}
 }
 return {}
}
