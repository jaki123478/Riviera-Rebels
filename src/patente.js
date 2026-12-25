// Documenti e patente: che cosa serve per essere in regola, prezzi e punti, cosa dicono le pattuglie a un controllo, guida di prova ed esame su strada con l'istruttore a bordo. Solo regole, niente grafica.
import {delta} from './race.js'
import {semaforo,tonda} from './incroci.js'
const D=124,PI=Math.PI
/** prezzi in crediti */
export const TARIFFE={ci:20,corso:120,teoria:30,prova:20,esame:60,punti:60}
/** punti della patente, multe in crediti, limiti in km/h */
export const REGOLE={punti:20,recupero:6,senzaCarta:40,senzaPatente:[0,150,300,450],velocita:[80,120,3],foglioRosa:[0,80,150],errori:3,limite:50,tolleranza:6}
/** documenti di chi gioca, salvati con la partita */
export const nuovi=()=>({ci:null,corso:0,teoria:0,patente:null,avviso:0,richiami:0,verbali:0})
/** la strada per mettersi in regola: [chiave, cosa, dove] */
export const PASSI=[['ci','Carta d’identità','comune'],['corso','Iscrizione al corso di guida','autoscuola'],['teoria','Esame di teoria','autoscuola'],['patente','Esame di guida','autoscuola']]
export const passi=D=>PASSI.map(([k,nome,dove])=>({k,nome,dove,fatto:!!D?.[k]}))
/** la prossima cosa da fare, o null se è tutto in regola */
export const prossimo=D=>passi(D).find(p=>!p.fatto)||null
export const inRegola=D=>!!D?.ci&&!!D?.patente&&D.patente.punti>0
/** numeri inventati e riconoscibili: niente che somigli a un documento vero */
const numero=(p,seme)=>p+' 0000 '+String(100+Math.abs(Math.floor(seme))%900)
export function faiCarta(D,seme,giorno=''){return D.ci={n:numero('RN',seme),giorno}}
export function faiPatente(D,seme,giorno=''){D.richiami=0;return D.patente={n:numero('B',seme),punti:REGOLE.punti,giorno}}
/** toglie punti; a zero la patente è sospesa e si rifà l'esame di guida */
export function togliPunti(D,n){if(!D.patente)return 0;D.patente.punti=Math.max(0,D.patente.punti-n);return D.patente.punti}
export function recupera(D){if(!D.patente||D.patente.punti>=REGOLE.punti||!D.patente.punti)return false;D.patente.punti=Math.min(REGOLE.punti,D.patente.punti+REGOLE.recupero);return true}
/**
 * Controllo dei documenti. aPiedi: basta la carta d'identità. kmh: velocità vista dalla pattuglia. Aggiorna richiami, verbali e punti.
 * Torna {testo, multa, perche, dove}: dove = il posto in cui mettersi in regola.
 */
export function verifica(D,{aPiedi=false,kmh=0}={}){
 if(!D)return null
 if(aPiedi){
  if(D.ci)return {testo:'Tutto a posto, grazie. Buona passeggiata.',multa:0}
  if(!D.avvisato){D.avvisato=1;return {testo:'Senza documento? Per stavolta è solo un richiamo. L’anagrafe è al municipio, in piazza: si fa in un minuto.',multa:0,dove:'comune'}}
  D.verbali++;return {testo:'Ancora senza documento. Le faccio il verbale. Vada all’anagrafe, è al municipio.',multa:REGOLE.senzaCarta,perche:'Senza documento',dove:'comune'}
 }
 const P=D.patente,scala=(L,n)=>L[Math.min(n,L.length-1)]
 if(P&&!P.punti){const m=scala(REGOLE.senzaPatente,1+D.richiami++);D.verbali++;return {testo:'La sua patente è sospesa: zero punti. Deve rifare l’esame di guida. Questo è il verbale.',multa:m,perche:'Patente sospesa',dove:'autoscuola'}}
 if(!P){
  const n=D.richiami++,rosa=!!D.teoria,m=scala(rosa?REGOLE.foglioRosa:REGOLE.senzaPatente,n),dove=D.ci?'autoscuola':'comune';if(m)D.verbali++
  const cosa=rosa?'Con il foglio rosa si guida solo con l’istruttore accanto. ':D.ci?'Lei non ha la patente. ':'Niente documento e niente patente. '
  return {testo:cosa+(m?'Questo è il verbale. ':'Per stavolta è solo un richiamo. ')+(D.ci?'L’Autoscuola Etruria la aspetta.':'Prima il municipio, poi l’autoscuola.'),multa:m,perche:rosa?'Guida senza istruttore':'Guida senza patente',dove}
 }
 if(!D.ci){D.verbali++;return {testo:'La patente c’è, il documento no. Passi all’anagrafe.',multa:REGOLE.senzaCarta,perche:'Senza documento',dove:'comune'}}
 const [lim,mul,pt]=REGOLE.velocita;if(kmh>lim){D.verbali++;const r=togliPunti(D,pt);return {testo:'Documenti a posto, ma lei andava a '+Math.round(kmh)+' all’ora. Verbale e '+pt+' punti in meno: gliene restano '+r+'.',multa:mul,perche:'Eccesso di velocità',punti:pt}}
 return {testo:'',multa:0}
}
// ---------------- guida con l'istruttore ----------------
/** stallo dell'auto della scuola: x, z, direzione */
export const STALLO=[-382.9,-220.5,PI]
const A=[-3*D,-D],B=[-2*D,-D],C=[-2*D,-2*D],E=[-3*D,-2*D],L=4.6
/** giro: dritto al semaforo, a sinistra; incrocio, a sinistra; rotatoria, terza uscita; di nuovo a sinistra e parcheggio. r = quanto vicino passare */
export const TAPPE=[
 {x:A[0]-L,z:A[1]-34,r:12,dice:'Freccia a sinistra, specchietto, e partiamo piano. Sempre dritto fino al semaforo.'},
 {x:A[0]+36,z:A[1]+L,r:12,dice:'Al semaforo giriamo a sinistra. Se è rosso, si aspetta dietro la linea.'},
 {x:B[0]+L,z:B[1]-36,r:12,dice:'In fondo c’è un incrocio senza semaforo: guardi bene e poi giri a sinistra.'},
 {x:C[0]+14.5,z:C[1],r:9,dice:'Adesso la rotatoria. Dia la precedenza a chi è dentro e tenga la destra.'},
 {x:C[0],z:C[1]-14.5,r:9,dice:'Continui a girare: usciamo alla terza, verso il mare.'},
 {x:C[0]-40,z:C[1]-L,r:12,dice:'Qui, fuori. Bene così.'},
 {x:E[0]+30,z:E[1]-L,r:12,dice:'In fondo giriamo ancora a sinistra e torniamo a scuola.'},
 {x:STALLO[0],z:STALLO[1],r:0,fine:true,dice:'Ecco la scuola. Parcheggi nello stallo blu, dritta e ferma.'}]
const VOCI={
 velocita:['Piano! Qui si va a cinquanta.','Il piede, il piede! C’è il limite.','Guardi il contachilometri, non il panorama.'],
 rosso:['Era rosso! Questo è un errore grave.','Il semaforo! Col rosso ci si ferma.'],
 mano:['Siamo contromano! Torni a destra.','La nostra corsia è quella di destra.'],
 urto:['Attenzione! L’abbiamo toccato.','Il paraurti lo paga la scuola, ma l’errore è suo.'],
 bravo:['Molto bene, continui così.','Buona questa curva.','Vede? Con calma viene tutto.']}
const NOMI={velocita:'velocità',rosso:'semaforo rosso',mano:'contromano',urto:'urto'}
/** peso di ogni errore; il rosso vale doppio */
const PESO={velocita:1,rosso:2,mano:1,urto:1}
const dice=(s,text)=>{s.lines=(s.lines||[]).filter(l=>l.who!=='Istruttore');s.lines.push({who:'Istruttore',text,t:1.8+text.length*.055})}
const istruttore=()=>({name:'Istruttore',skin:'male_adult_03',x:STALLO[0],z:STALLO[1],a:PI,walk:0,fire:0,reload:1,down:0,hp:3,stuck:0,far:0,mode:'follow',riding:true,ospite:true})
/** comincia: chi guida è già al volante dell'auto della scuola */
export function parti(s,esame){
 const partner=s.mate&&!s.mate.ospite?s.mate:null;if(partner)partner.mode='wait';s.mate=istruttore();s.controllo||(s.attesaControllo=Math.max(s.attesaControllo||0,120))
 s.guida={esame:!!esame,i:-1,t:0,errori:0,note:[],pausa:{},hp:s.carHp??100,forte:0,contro:0,rosso:0,fermo:0,via:0,semaforo:null,partner,saluto:0};s.pin=null
 dice(s,esame?'Buongiorno, oggi l’esaminatore sono io. Cintura, specchietti, e quando è pronto si parte.':'Oggi si fa pratica: niente voti. Cintura, sedile, specchietti.');s.lines.push({who:'Istruttore',text:TAPPE[0].dice,t:5});prossima(s,true);return s.guida
}
function prossima(s,zitto){const g=s.guida;g.i++;const t=TAPPE[g.i];s.goal={x:t.x,z:t.z,name:t.fine?'PARCHEGGIA NELLO STALLO BLU':'SEGUI L’ISTRUTTORE',scuola:true};if(!zitto)dice(s,t.dice)}
/** chiude la guida e rimette a posto partner e navigatore */
export function finisci(s){const g=s.guida;s.guida=null;if(s.goal?.scuola)s.goal=null;if(s.mate?.name==='Istruttore')s.mate=null;if(g?.partner)s.mate=g.partner;s.task='';return g}
/** quanto manca al centro dell'incrocio davanti, lungo l'asse di marcia, e di che incrocio si tratta; null se non si va dritti */
export function davanti(s){
 const sn=Math.sin(s.a),cs=-Math.cos(s.a),asse=Math.abs(sn)>.94?1:Math.abs(cs)>.94?0:-1;if(asse<0)return null
 const p=asse?s.x:s.z,dir=Math.sign(asse?sn:cs),k=dir>0?Math.ceil(p/D):Math.floor(p/D),c=k*D,q=asse?[c,Math.round(s.z/D)*D]:[Math.round(s.x/D)*D,c]
 // di lato rispetto al centro della strada: positivo = a destra
 const lato=asse?(s.z-q[1])*dir:-(s.x-q[0])*dir;return {asse,resta:(c-p)*dir,x:q[0],z:q[1],lato}
}
function sbaglia(s,k){
 const g=s.guida;if(g.pausa[k]>g.t)return;g.pausa[k]=g.t+(k==='velocita'?7:k==='mano'?6:4);g.errori+=PESO[k];g.note.push(NOMI[k]);const V=VOCI[k];dice(s,V[g.note.length%V.length]);s.fx?.('click')
}
/** un passo della guida: torna {fatto:'promosso'|'bocciato'|'finita', perche} quando finisce, altrimenti null */
export function guida(s,dt){
 const g=s.guida;if(!g)return null
 g.t+=dt;const kmh=Math.abs(s.v)*3.6,t=TAPPE[g.i],d=Math.hypot(s.x-t.x,s.z-t.z)
 const male=perche=>({fatto:g.esame?'bocciato':'finita',perche})
 if(s.dead>0||s.jail)return male('La guida è finita')
 if(s.stars)return male('Durante la guida è intervenuta la polizia')
 if(s.ride?.kind!=='scuola500')return male('Ha lasciato l’auto della scuola')
 if(s.parked){g.fermo+=dt;if(g.fermo>25)return male('È sceso dall’auto e non è tornato');return null}g.fermo=0
 // velocità
 g.forte=kmh>REGOLE.limite+REGOLE.tolleranza?g.forte+dt:0;if(g.forte>1){g.forte=0;sbaglia(s,'velocita')}
 // urti: li dice lo stato dell'auto
 const perso=g.hp-(s.carHp??100);if(perso>1.2){g.via+=perso;sbaglia(s,'urto');g.hp=s.carHp;if(g.via>34)return male('L’auto è troppo rovinata')}else if(perso<0)g.hp=s.carHp
 // contromano e semaforo
 const q=davanti(s)
 if(q){
  const lontano=q.resta>24&&q.resta<D-24;g.contro=lontano&&q.lato<-1.4&&kmh>9&&Math.abs(q.lato)<9?g.contro+dt:0;if(g.contro>1.8){g.contro=0;sbaglia(s,'mano')}
  const k=q.asse+':'+q.x+':'+q.z,col=semaforo(q.x,q.z)?(s.cycle===q.asse?0:1):-1;g.rosso=col===1?g.rosso+dt:0
  if(g.semaforo?.k===k&&g.semaforo.resta>15&&q.resta<=15&&col===1&&g.rosso>1.1)sbaglia(s,'rosso');g.semaforo={k,resta:q.resta}
 }else g.semaforo=null
 if(g.esame&&g.errori>REGOLE.errori)return male('Troppi errori: '+[...new Set(g.note)].join(', '))
 if(g.t>540)return male('Tempo scaduto')
 if(!t.fine){if(d<t.r){if(g.i%3===2&&!g.errori)s.lines.push({who:'Istruttore',text:VOCI.bravo[g.i%VOCI.bravo.length],t:2.6});prossima(s)}}
 else{
  const dritto=Math.abs(delta(s.a,STALLO[2]))<.2||Math.abs(delta(s.a,STALLO[2]+PI))<.2,dentro=Math.abs(s.x-STALLO[0])<.75&&Math.abs(s.z-STALLO[1])<1.7
  g.ok=dentro&&dritto&&kmh<1.2?(g.ok||0)+dt:0;if(!g.detto&&d<9&&kmh<4&&!dentro){g.detto=1;dice(s,'Ancora un po’: tutta dentro le righe blu.')}
  if(g.ok>1.3)return {fatto:g.esame?'promosso':'finita',perche:g.errori?'Errori: '+[...new Set(g.note)].join(', '):'Nemmeno un errore'}
 }
 s.task=(g.esame?'Esame di guida':'Guida di prova')+' · errori '+g.errori+(g.esame?'/'+REGOLE.errori:'')
 return null
}
/** riquadro in alto a destra durante la guida */
export function pannelloGuida(s){const g=s?.guida;if(!g)return null;const kmh=Math.round(Math.abs(s.v)*3.6);return {titolo:g.esame?'ESAME DI GUIDA':'GUIDA DI PROVA',righe:[['Tappa',(g.i+1)+' / '+TAPPE.length],['Errori',g.errori+(g.esame?' / '+REGOLE.errori:'')],['Limite','50 km/h'+(kmh>REGOLE.limite+REGOLE.tolleranza?' ⚠':'')]]}}
