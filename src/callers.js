// Il telefono del protagonista: rubrica, chiamate in arrivo, messaggi e consegne. Solo dati e logica, niente grafica.
import {cr} from './town.js'
import {GIVERS} from './givers.js'
const D=124
/** Rubrica: chi è, che faccia ha (emoji) e di che colore è il cerchio */
export const CONTACTS=[
 {id:'vera',name:'Vera',icon:'V',color:'#8e3b5c',role:'Lavori e contatti'},
 {id:'nico',name:'Nico',icon:'N',color:'#2f6b8a',role:'Garage 73'},
 {id:'taxi',name:'Radio Taxi Riviera',icon:'T',color:'#d9a514',role:'Ti porta dove vuoi'},
 {id:'cibo',name:'Pizza a domicilio',icon:'P',color:'#c0492b',role:'Da Nino'},
 {id:'auto',name:'Soccorso stradale',icon:'S',color:'#3d7a4c',role:'Riporta la tua auto'},
 {id:'mamma',name:'Mamma',icon:'M',color:'#a0567f',role:'Famiglia'},
 {id:'banca',name:'Banca Nazionale',icon:'B',color:'#33806b',role:'Saldo e movimenti'},
 {id:'polizia',name:'Emergenze 112',icon:'!',color:'#2d57a8',role:'Polizia, ambulanza e pompieri'},
 ...GIVERS.map(g=>({id:g.id,name:g.name,icon:g.letter,color:g.color,role:g.role,giver:true}))
]
export const contact=id=>CONTACTS.find(c=>c.id===id)
/** Incarichi che arrivano per telefono: dove andare (coordinate in strada), secondi e compenso */
const ERRANDS=[
 {who:'vera',text:'Ho un cliente al Casinò che aspetta una busta. Ce la fai in due minuti?',to:[-4*D+4,-57],name:'BUSTA AL CASINÒ',sec:120,pay:900},
 {who:'nico',text:'Mi è rimasto a piedi un amico vicino alla Palestra. Passa tu a dargli i cavi?',to:[-2*D+4,190],name:'CAVI ALLA PALESTRA',sec:130,pay:850},
 {who:'mamma',text:'Tesoro, sono all’ospedale per una visita. Mi porti la giacca? Fa freddo.',to:[-2*D-4,-57],name:'GIACCA ALL’OSPEDALE',sec:140,pay:600},
 {who:'vera',text:'Un pacco leggero, un viaggio lungo: Borgo Pineta, su in collina. Paga bene.',to:[-1215,150],name:'PACCO A BORGO PINETA',sec:190,pay:2100},
 {who:'nico',text:'Al Burger Riviera c’è una borsa con il mio nome. Prendila prima che chiudano.',to:[-4*D-4,57],name:'BORSA AL BURGER',sec:120,pay:800}
]
/** Telefonate senza incarico: battute alternate {io:true} e chi chiama */
const CHATS=[
 {who:'mamma',lines:['Hai mangiato? Ti sento magro anche al telefono.','C’è la Pizzeria da Nino vicino a casa tua, almeno mangia qualcosa di caldo.','Va bene, va bene. Guida piano.'],gift:120},
 {who:'nico',lines:['Ehi! Ho visto passare la tua macchina, come va il motore?','Se la rompi, il soccorso stradale è in rubrica. Costa poco.','Ci si vede in garage.']},
 {who:'banca',lines:['Buongiorno, Banca Nazionale. La chiamo per il suo conto protetto.','I soldi in banca non li perde mai, nemmeno se finisce in ospedale.','Trova i bancomat sulla mappa e il saldo nell’app. Buona giornata.']},
 {who:'vera',lines:['Occhio: stasera ci sono più pattuglie del solito sul lungomare.','Se ti prendono le stelle, cambia auto o sparisci in un locale.','Tieni il telefono acceso.']}
]
/** Prossima chiamata in arrivo. n = quante ne ha già ricevute; a turno un incarico e una chiacchierata */
export function nextCall(n){
 if(n%2===0){const e=ERRANDS[(n/2)%ERRANDS.length];return {id:e.who,errand:e,lines:[e.text]}}
 const c=CHATS[(n-1)/2%CHATS.length];return {id:c.who,lines:c.lines,gift:c.gift}
}
/** Si può disturbare adesso? Mai durante missioni, rapine, inseguimenti o al volante a tavoletta */
export const canRing=s=>!!s&&!s.stars&&!s.story&&!s.job&&!s.errand&&!s.heist&&!(s.dead>0)&&!s.lines?.length&&Math.abs(s.v||0)<45&&!(s.armed>0)
/** Accetta l'incarico: segna la meta e fa partire il tempo */
export function takeErrand(s,e){s.errand={...e,left:e.sec};s.goal=null;s.pin={x:e.to[0],z:e.to[1],name:e.name,errand:true}}
/** Un passo dell'incarico: restituisce 'fatto', 'perso' o null */
export function errandStep(s,dt,data){
 const e=s.errand;if(!e)return null
 e.left-=dt;if(s.pin?.name!==e.name&&!s.goal)s.pin={x:e.to[0],z:e.to[1],name:e.name,errand:true}
 if(Math.hypot(s.x-e.to[0],s.z-e.to[1])<13){data.credits+=e.pay;s.errand=s.pin=null;(data.log??=[]).unshift(['Bonifico da '+contact(e.who).name,e.pay]);data.log.length=Math.min(8,data.log.length);return 'fatto'}
 if(e.left<=0||s.dead>0){s.errand=s.pin=null;return 'perso'}
 return null
}
/** Sposta soldi tra tasca e conto protetto. Restituisce il testo da mostrare */
export function move(data,n){
 if(n>0){n=Math.min(n,data.credits);if(n<=0)return 'NIENTE DA VERSARE';data.credits-=n;data.bank=(data.bank||0)+n}
 else{n=Math.min(-n,data.bank||0);if(n<=0)return 'IL CONTO È VUOTO';data.bank-=n;data.credits+=n;n=-n}
 ;(data.log??=[]).unshift([n>0?'Versamento':'Prelievo',n>0?-n:-n]);data.log.length=Math.min(8,data.log.length)
 return (n>0?'VERSATI ':'PRELEVATI ')+cr(Math.abs(n))
}
/** Corsa in taxi: tariffa in base alla distanza */
export const fare=(s,x,z)=>Math.round((25+Math.hypot(x-s.x,z-s.z)*.09)/5)*5
/** Mete del taxi: nomi dei luoghi */
export const RIDES=['Casa tua','Bar Corallo','Riva Motors','Armeria Faro','Banca Nazionale','Burger Riviera','Casinò Stella','Club Aurora']
