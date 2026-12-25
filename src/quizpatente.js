// Quiz della patente B: domande vero o falso scritte sul Codice della strada e domande sulle precedenze agli incroci calcolate con le regole vere. Solo regole, niente grafica (le figure le disegna figurequiz.js).
/** figura di un segnale: [forma, disegno]. Forme: tri (pericolo), dare (precedenza), stop, rombo, tondo (divieto), blu (obbligo), quadro (indicazione) */
const S={curva:['tri','curvadx'],bambini:['tri','bambini'],semaforo:['tri','semaforo'],lavori:['tri','lavori'],scivolosa:['tri','scivolosa'],strettoia:['tri','strettoia'],doppio:['tri','doppio'],dosso:['tri','dosso'],rotatoria:['tri','rotatoria'],pedoni:['tri','pedoni'],
 dare:['dare',''],stop:['stop',''],rombo:['rombo',''],accesso:['tondo','accesso'],transito:['tondo','transito'],sorpasso:['tondo','sorpasso'],v50:['tondo','50'],sosta:['tondo','sosta'],fermata:['tondo','fermata'],clacson:['tondo','clacson'],camion:['tondo','camion'],
 diritto:['blu','diritto'],destra:['blu','destra'],giro:['blu','rotatoria'],bici:['blu','bici'],parcheggio:['quadro','parcheggio'],ospedale:['quadro','ospedale'],strisce:['quadro','strisce'],cieca:['quadro','cieca']}
/** i cartelli delle tavole appese in aula: quattro file */
export const TAVOLA=[['curva','dosso','semaforo','bambini','lavori','scivolosa'],['stop','dare','rombo','accesso','transito','sorpasso'],['v50','sosta','fermata','clacson','camion','rotatoria'],['diritto','destra','giro','bici','parcheggio','ospedale']].map(r=>r.map(k=>S[k]))
/** [testo, vero, segnale, spiegazione] */
export const DOMANDE=[
 ['Il segnale raffigurato preannuncia una curva pericolosa a destra',1,'curva','Il triangolo con il bordo rosso segnala un pericolo: qui una curva a destra.'],
 ['Il segnale raffigurato obbliga a svoltare a destra',0,'curva','È un segnale di pericolo. L’obbligo di svolta è un cerchio blu con la freccia bianca.'],
 ['Il segnale raffigurato impone di fermarsi anche se non arriva nessuno',1,'stop','Allo STOP ci si ferma sempre, poi si dà la precedenza.'],
 ['Il segnale raffigurato consente di passare senza fermarsi se la strada è libera',0,'stop','Allo STOP ci si ferma sempre, anche con la strada libera.'],
 ['Il segnale raffigurato obbliga a dare la precedenza ai veicoli che circolano sulla strada su cui ci si immette',1,'dare','È il segnale di dare precedenza: si rallenta e ci si ferma solo se serve.'],
 ['Il segnale raffigurato impone di fermarsi sempre all’incrocio',0,'dare','A fermarsi sempre obbliga lo STOP. Qui ci si ferma solo se arriva qualcuno.'],
 ['Il segnale raffigurato indica una strada dove si ha la precedenza agli incroci',1,'rombo','Il rombo giallo indica l’inizio del diritto di precedenza.'],
 ['Il segnale raffigurato vieta di entrare in una strada accessibile invece dalla parte opposta',1,'accesso','È il senso vietato: di lì possono arrivare veicoli in senso contrario.'],
 ['Il segnale raffigurato permette l’ingresso alle sole automobili',0,'accesso','Il senso vietato vale per tutti i veicoli.'],
 ['Il segnale raffigurato vieta la circolazione dei veicoli nei due sensi',1,'transito','Cerchio bianco col bordo rosso: divieto di transito, da una parte e dall’altra.'],
 ['Il segnale raffigurato vieta di sorpassare le automobili',1,'sorpasso','È il divieto di sorpasso fra veicoli a motore.'],
 ['Il segnale raffigurato consente di sorpassare gli autocarri',0,'sorpasso','Il divieto vale anche per superare un autocarro.'],
 ['Il segnale raffigurato vieta di superare la velocità di 50 km/h',1,'v50','È il limite massimo di velocità.'],
 ['Il segnale raffigurato consiglia una velocità di 50 km/h',0,'v50','È un divieto, non un consiglio: 50 km/h è il massimo permesso.'],
 ['Il segnale raffigurato vieta anche la fermata',0,'sosta','Una sola barra: è vietata la sosta, la fermata breve è permessa.'],
 ['Il segnale raffigurato, fuori dai centri abitati, vale 24 ore su 24',1,'sosta','Fuori città vale sempre; nei centri abitati, di norma, dalle 8 alle 20.'],
 ['Il segnale raffigurato vieta sia la sosta sia la fermata',1,'fermata','Due barre a croce: non ci si può fermare nemmeno per poco.'],
 ['Il segnale raffigurato vieta di usare il clacson, salvo pericolo immediato',1,'clacson','È il divieto di segnalazioni acustiche.'],
 ['Il segnale raffigurato vieta il transito a tutte le automobili',0,'camion','Riguarda gli autocarri di massa superiore a 3,5 tonnellate.'],
 ['Il segnale raffigurato consente di svoltare a destra',0,'diritto','La freccia indica l’unica direzione permessa: diritto.'],
 ['Il segnale raffigurato obbliga a svoltare a destra',1,'destra','Il cerchio blu con la freccia è un obbligo.'],
 ['Il segnale raffigurato impone di girare nel verso indicato dalle frecce',1,'giro','È la rotatoria: si circola in senso antiorario.'],
 ['Il segnale raffigurato vieta il passaggio alle biciclette',0,'bici','Al contrario: indica una pista riservata alle biciclette.'],
 ['Il segnale raffigurato indica un’area dove si può parcheggiare',1,'parcheggio','La P bianca su fondo blu indica il parcheggio.'],
 ['Il segnale raffigurato invita a evitare rumori inutili',1,'ospedale','Vicino a un ospedale si usa il clacson solo in caso di pericolo.'],
 ['Il segnale raffigurato indica un attraversamento pedonale',1,'strisce','Vicino alle strisce si rallenta e si dà la precedenza ai pedoni.'],
 ['Il segnale raffigurato indica una strada senza uscita',1,'cieca','La strada finisce: di lì non si prosegue.'],
 ['Il segnale raffigurato preannuncia un semaforo',1,'semaforo','Meglio rallentare: il semaforo può essere rosso.'],
 ['Il segnale raffigurato richiede prudenza vicino a scuole e giardini',1,'bambini','I bambini possono correre in strada all’improvviso.'],
 ['Il segnale raffigurato consiglia di frenare bruscamente',0,'scivolosa','Sulla strada sdrucciolevole si frena con dolcezza.'],
 ['Il segnale raffigurato preannuncia un cantiere',1,'lavori','Possono esserci mezzi al lavoro, corsie chiuse e materiale a terra.'],
 ['Il segnale raffigurato preannuncia un restringimento della carreggiata',1,'strettoia','La strada si stringe: può essere difficile incrociare altri veicoli.'],
 ['Il segnale raffigurato preannuncia il doppio senso di circolazione',1,'doppio','Dopo un tratto a senso unico, tornano veicoli in senso contrario.'],
 ['Sul tratto indicato dal segnale il sorpasso è sempre sicuro',0,'dosso','Oltre il dosso non si vede chi arriva.'],
 ['Nei centri abitati il limite massimo è di norma 50 km/h',1,'','È il limite generale in città, salvo segnali diversi.'],
 ['In autostrada il limite massimo per le automobili è di norma 130 km/h',1,'','130 km/h, che scendono a 110 con pioggia o neve.'],
 ['Sulle strade extraurbane secondarie il limite massimo è 110 km/h',0,'','È 90 km/h. I 110 valgono sulle extraurbane principali.'],
 ['Con la pioggia, in autostrada il limite scende a 110 km/h',1,'','Con pioggia o neve: 110 km/h in autostrada, 90 sulle extraurbane principali.'],
 ['Nei primi tre anni di patente non si può guidare dopo aver bevuto alcolici',1,'','Per i neopatentati il tasso permesso è zero.'],
 ['Chi ha la patente da più di tre anni può guidare con un tasso di 0,8 grammi per litro',0,'','Il limite è sotto 0,5 grammi per litro.'],
 ['Con la luce gialla fissa ci si deve fermare, se si può farlo in sicurezza',1,'semaforo','Il giallo annuncia il rosso: si passa solo se fermarsi è pericoloso.'],
 ['Con la luce rossa si può svoltare a destra se non arriva nessuno',0,'semaforo','Con il rosso non si passa, nemmeno per svoltare a destra.'],
 ['La luce gialla lampeggiante obbliga a fermarsi',0,'semaforo','Invita a rallentare e a rispettare i segnali e le precedenze.'],
 ['La distanza di sicurezza aumenta con la velocità',1,'','Più si va forte, più strada serve per fermarsi.'],
 ['Se la velocità raddoppia, raddoppia anche lo spazio di frenatura',0,'','Diventa circa quattro volte tanto.'],
 ['Con la nebbia fitta si usano gli abbaglianti',0,'','Abbagliano chi guida: servono anabbaglianti e fendinebbia.'],
 ['Le cinture sul sedile posteriore sono obbligatorie solo in autostrada',0,'','Sono obbligatorie sempre, davanti e dietro.'],
 ['Alla guida si può telefonare con il viva voce',1,'','Vietato invece tenere il telefono in mano.'],
 ['In rotatoria si gira in senso antiorario',1,'giro','Si tiene l’isola centrale alla propria sinistra.'],
 ['A un incrocio senza segnali si dà la precedenza a chi viene da destra',1,'','È la regola generale della precedenza a destra.'],
 ['Il sorpasso è vietato vicino alle curve senza visibilità',1,'','Non si può sapere se arriva qualcuno.'],
 ['Si può sorpassare a destra chi ha segnalato di voler svoltare a sinistra',1,'','È uno dei casi in cui il sorpasso a destra è permesso.'],
 ['Per cambiare corsia basta guardare lo specchietto interno',0,'','Servono anche lo specchietto esterno, uno sguardo di lato e la freccia.'],
 ['Contro l’aquaplaning bisogna ridurre la velocità',1,'','Andando piano le ruote riescono a scacciare l’acqua.'],
 ['Il battistrada delle gomme deve essere di almeno 1,6 millimetri',1,'','Sotto questa misura la gomma va cambiata.'],
 ['Dopo un incidente con feriti bisogna fermarsi e prestare soccorso',1,'','Si mette in sicurezza il luogo e si chiama il 112.'],
 ['Un ferito grave va sempre tirato subito fuori dall’auto',0,'','Si sposta solo se c’è un pericolo immediato, come un incendio.'],
 ['Il casco è obbligatorio anche per il passeggero della moto',1,'','Omologato e ben allacciato, per tutti e due.'],
 ['A un’ambulanza con sirena e lampeggiante si lascia libero il passo',1,'','Ci si sposta e, se serve, ci si ferma.'],
 ['Si può parcheggiare sul marciapiede se si resta per poco',0,'','Il marciapiede è dei pedoni.'],
 ['Fuori città il triangolo va messo ad almeno 50 metri dal veicolo fermo',1,'','Così chi arriva ha il tempo di vederlo e frenare.'],
 ['Con la spia rossa dell’olio accesa si può proseguire fino al primo distributore',0,'','Ci si ferma subito e si spegne il motore.'],
 ['Di notte, se arriva un’auto di fronte, si passa agli anabbaglianti',1,'','Gli abbaglianti accecano chi arriva.'],
 ['La striscia bianca continua si può oltrepassare per sorpassare',0,'','La striscia continua non si supera mai.'],
 ['La patente B permette di guidare autoveicoli fino a 3,5 tonnellate',1,'','Fino a 3,5 tonnellate e nove posti, conducente compreso.']
]
// ---------------------------------------------------------------- precedenze agli incroci
const LATI=['S','E','N','O'] // da dove si arriva; chi arriva da S guarda verso N e ha E a destra
export const COLORI={rosso:'#d3242b',giallo:'#f0b51c',blu:'#1f56b3',verde:'#2f8f4a',celeste:'#8fbfe0'}
/** incroci disegnati: auto {da, va: 'dritto'|'destra'|'sinistra', col}; segni: cartello per chi arriva da quel lato */
export const INCROCI=[
 {auto:[{da:'S',va:'dritto',col:'rosso'},{da:'E',va:'dritto',col:'blu'}]},
 {auto:[{da:'S',va:'dritto',col:'rosso'},{da:'O',va:'dritto',col:'giallo'}]},
 {auto:[{da:'S',va:'dritto',col:'rosso'},{da:'E',va:'dritto',col:'blu'}],segni:{E:'stop'}},
 {auto:[{da:'S',va:'sinistra',col:'verde'},{da:'N',va:'dritto',col:'rosso'}]},
 {auto:[{da:'S',va:'dritto',col:'giallo'},{da:'E',va:'dritto',col:'rosso'},{da:'N',va:'dritto',col:'blu'}]},
 {auto:[{da:'S',va:'dritto',col:'rosso'},{da:'O',va:'dritto',col:'verde'},{da:'E',va:'sinistra',col:'giallo'}],segni:{O:'dare',E:'dare'}},
 {auto:[{da:'O',va:'dritto',col:'blu'},{da:'S',va:'destra',col:'giallo'}]},
 {auto:[{da:'N',va:'sinistra',col:'blu'},{da:'S',va:'dritto',col:'giallo'},{da:'O',va:'dritto',col:'rosso'}],segni:{O:'stop'}},
 {auto:[{da:'S',va:'destra',col:'verde'},{da:'O',va:'dritto',col:'rosso'}],segni:{S:'dare'}},
 {T:'N',auto:[{da:'S',va:'sinistra',col:'rosso'},{da:'E',va:'dritto',col:'blu'}]},
 {T:'N',auto:[{da:'O',va:'destra',col:'giallo'},{da:'S',va:'destra',col:'blu'}],segni:{S:'stop'}}
]
/** punto di uscita di un'auto */
export const uscita=a=>LATI[(LATI.indexOf(a.da)+{destra:1,dritto:2,sinistra:3}[a.va])%4]
/** traiettoria (corsia di destra, incrocio di lato 2): n punti [x, y] con y verso nord */
export function percorso(a,n=24,fuori=1.6){
 const k=LATI.indexOf(a.da),c=.45,P=[];for(let i=0;i<=n;i++){const t=i/n;let x,y
  if(a.va==='dritto'){x=c;y=-1-fuori+t*(2+2*fuori)}
  else{const s=a.va==='destra'?1:-1,r=s>0?1-c:1+c,L=fuori,A=Math.PI/2*r,tot=2*L+A,d=t*tot;if(d<L){x=c;y=-1-L+d}else if(d<L+A){const g=(d-L)/r;x=c+s*r*(1-Math.cos(g));y=-1+r*Math.sin(g)}else{x=c+s*(r+d-L-A);y=-1+r}}
  // gira il disegno secondo il lato d'arrivo
  for(let j=0;j<k;j++)[x,y]=[-y,x];P.push([x,y])}
 return P
}
const siToccano=(a,b)=>{const A=percorso(a,40),B=percorso(b,40);return A.some(p=>B.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.42))}
/** a deve lasciar passare b? */
export function cede(q,a,b){
 if(!siToccano(a,b))return false
 const f=o=>q.segni?.[o.da]?1:0;if(f(a)!==f(b))return f(a)>f(b)
 const i=LATI.indexOf(a.da),j=LATI.indexOf(b.da),d=(j-i+4)%4
 if(d===1)return true
 if(d===3)return false
 return a.va==='sinistra'&&b.va!=='sinistra'
}
/** ordine di passaggio: [[colori che passano insieme], …]; null se si bloccano a vicenda */
export function ordine(q){let L=[...q.auto];const O=[];while(L.length){const v=L.filter(a=>!L.some(b=>b!==a&&cede(q,a,b)));if(!v.length)return null;O.push(v.map(a=>a.col));L=L.filter(a=>!v.includes(a))}return O}
const nome={rosso:'rosso',giallo:'giallo',blu:'blu',verde:'verde'}
/** domande sulle precedenze ricavate dall'ordine calcolato */
export function domandeIncroci(){
 return INCROCI.flatMap((q,i)=>{const O=ordine(q),pos=c=>O.findIndex(v=>v.includes(c)),cs=q.auto.map(a=>a.col),come=O.map(v=>v.map(c=>nome[c]).join(' e ')).join(', poi '),R=[]
  const [a,b]=cs,uno=pos(a)<pos(b),insieme=pos(a)===pos(b)
  if(!insieme){R.push(['Secondo le norme di precedenza il veicolo '+nome[a]+' passa prima del veicolo '+nome[b],uno?1:0,q,'Ordine di passaggio: '+come+'.']);R.push(['Il veicolo '+nome[a]+' deve dare la precedenza al veicolo '+nome[b],uno?0:1,q,'Ordine di passaggio: '+come+'.'])}
  if(cs.length>2){const u=cs.find(c=>pos(c)===O.length-1&&O[O.length-1].length===1);if(u)R.push(['Il veicolo '+nome[u]+' passa per ultimo',1,q,'Ordine di passaggio: '+come+'.'])}
  return R})
}
export const SEGNALE=S
const TUTTE=[...DOMANDE.map(([t,v,s,e])=>({t,v:!!v,segno:s?S[s]:null,incrocio:null,e})),...domandeIncroci().map(([t,v,q,e])=>({t,v:!!v,segno:null,incrocio:q,e}))]
export const QUANTE=TUTTE.length
/** esame: 12 domande, passano fino a 2 errori; allenamento: 8 domande con la spiegazione subito */
export const ESAME={n:12,errori:2},ALLENAMENTO={n:8}
const caso=q=>{q.seme=(q.seme*16807+11)%2147483647;return q.seme/2147483647}
/** prepara un questionario; un terzo delle domande è sugli incroci */
export function nuovoQuiz(esame,seme=7){
 const Q={esame:!!esame,seme:1+Math.abs(Math.floor(seme))%2147483000,i:0,errori:0,fatte:[],detta:null,fine:false},n=esame?ESAME.n:ALLENAMENTO.n,pesca=(L,k)=>{const o=[],l=[...L];while(o.length<k&&l.length){const d=l.splice(Math.floor(caso(Q)*l.length),1)[0];o.push(d)}return o}
 const a=TUTTE.filter(d=>d.incrocio),b=TUTTE.filter(d=>!d.incrocio),k=Math.round(n/3);Q.domande=pesca([...pesca(b,n-k),...pesca(a,k)],n);return Q
}
/** risposta vero/falso alla domanda corrente: torna {giusto, d} */
export function rispondi(Q,vero){if(Q.fine||Q.detta)return null;const d=Q.domande[Q.i],giusto=d.v===!!vero;if(!giusto)Q.errori++;Q.fatte.push(giusto);Q.detta={giusto,d};return Q.detta}
/** passa alla domanda dopo */
export function avanti(Q){if(!Q.detta)return;Q.detta=null;Q.i++;if(Q.i>=Q.domande.length)Q.fine=true}
export const promosso=Q=>Q.fine&&Q.errori<=ESAME.errori
