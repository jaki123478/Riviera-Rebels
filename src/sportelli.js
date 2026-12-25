// Schermate di anagrafe e autoscuola e dei documenti sul telefono: testo e pulsanti. Le regole stanno in patente.js, le domande in quizpatente.js, i disegni in figurequiz.js.
import {TARIFFE,REGOLE,passi,prossimo,inRegola} from './patente.js'
import {QUANTE,ESAME,ALLENAMENTO,promosso} from './quizpatente.js'
import {figura} from './figurequiz.js'
const viste=new Map(),disegno=d=>{if(!d.segno&&!d.incrocio)return '';if(!viste.has(d))viste.set(d,figura(d));return viste.get(d)}
/** elenco dei passi con le spunte */
export const spunte=D=>'<div class="list spunte">'+passi(D).map(p=>'<p><span>'+(p.fatto?'✅':'⬜')+' '+p.nome+'</span><em>'+(p.dove==='comune'?'Municipio':'Autoscuola')+'</em></p>').join('')+'</div>'
/** i due tesserini come si vedono sul telefono e allo sportello */
export function tesserini(D,nome){
 const v=s=>s.replace(/[<>&"]/g,''),n=v(String(nome).toUpperCase())
 return (D.ci?'<div class="tessera ci"><small>Comune di Riva Nova · Carta d’identità</small><b>'+n+'</b><span>N. '+D.ci.n+'</span></div>':'')+(D.patente?'<div class="tessera pat'+(D.patente.punti?'':' no')+'"><small>Patente di guida · categoria B</small><b>'+n+'</b><span>N. '+D.patente.n+' · '+(D.patente.punti?'punti '+D.patente.punti+'/'+REGOLE.punti:'SOSPESA')+'</span></div>':'')
}
/** sportello dell'anagrafe, in municipio */
export function anagrafe(D,nome,U){
 return U.panel(U.head('Anagrafe')+(D.ci?tesserini({ci:D.ci},nome)+'<p class="info">Documento in regola. '+(D.patente?'Anche la patente risulta registrata.':'Adesso manca la patente: Autoscuola Etruria, viale del centro.')+'</p>':'<p class="info">«Buongiorno. Per lei non risulta nessun documento: servono una foto e una firma, due minuti ed è pronta.»</p>')
  +U.stack(D.ci?'':U.pick('faici','Fai la carta d’identità · '+TARIFFE.ci+' CR','go'),D.ci&&!inRegola(D)?U.pick('vaiscuola','Segna l’autoscuola sul navigatore','go'):'',U.pick('resume','Torna in sala','left')))
}
/** segreteria e computer dell'autoscuola; Q = questionario aperto */
export function autoscuola(D,Q,nome,U){
 const T=TARIFFE,go=(id,t)=>U.pick(id,t,'go')
 if(Q&&!Q.fine){
  const d=Q.domande[Q.i],f=disegno(d),r=Q.detta
  return U.panel(U.head(Q.esame?'Esame di teoria':'Quiz di prova')+'<p class="info">Domanda '+(Q.i+1)+' di '+Q.domande.length+(Q.esame?' · errori ammessi '+ESAME.errori:'')+' · '+Q.fatte.map(v=>Q.esame?'●':v?'✅':'❌').join('')+'</p>'+(f?'<img class="figura" alt="" src="'+f+'">':'')+'<p class="domanda">'+d.t+'.</p>'
   +(r&&!Q.esame?'<p class="info risposta '+(r.giusto?'si':'no')+'">'+(r.giusto?'Giusto! ':'Sbagliato: era '+(d.v?'VERO':'FALSO')+'. ')+d.e+'</p>'+U.stack(go('qavanti','Avanti')):'<div class="stack vf">'+go('qvero','Vero')+go('qfalso','Falso')+'</div>'+U.stack(U.pick('qbasta',Q.esame?'Consegna e rinuncia':'Smetti','left'))),'quiz')
 }
 if(Q){
  const ok=promosso(Q),sb=Q.domande.filter((d,i)=>!Q.fatte[i])
  return U.panel(U.head(Q.esame?ok?'Promosso alla teoria!':'Non superato':'Quiz finito')+'<p class="info">Risposte giuste: <b>'+(Q.domande.length-Q.errori)+' su '+Q.domande.length+'</b>'+(Q.esame?ok?'. Hai il foglio rosa: adesso puoi guidare con l’istruttore.':'. Si passa con '+ESAME.errori+' errori al massimo: ripassa e riprova.':'')+'</p>'+(sb.length?'<div class="list ripasso">'+sb.slice(0,5).map(d=>'<p><span><b>'+(d.v?'VERO':'FALSO')+'</b> · '+d.t+'. <i>'+d.e+'</i></span></p>').join('')+'</div>':'')+U.stack(go('qfine','Torna in segreteria')),'quiz')
 }
 const P=D.patente,sosp=P&&!P.punti
 return U.panel(U.head('Autoscuola Etruria')+(P?tesserini({patente:P},nome):spunte(D))+'<p class="info">'+(!D.ci?'«Per iscriverla mi serve la carta d’identità. Si fa all’anagrafe, in municipio.»':sosp?'«Zero punti: la patente è sospesa. Si rifà l’esame di guida.»':P?'«Complimenti, è tutto in regola.»':!D.corso?'«Il corso comprende manuale, quiz e lezioni in aula.»':!D.teoria?'«Si alleni ai computer: '+QUANTE+' domande. Quando è pronto, l’esame è di '+ESAME.n+'.»':'«Ha il foglio rosa. La 500 bianca è qui fuori, nello stallo blu.»')+'</p>'
  +U.stack(!D.ci?U.pick('vaicomune','Segna il municipio sul navigatore','go'):'',D.ci&&!D.corso?go('faicorso','Iscriviti al corso · '+T.corso+' CR'):'',D.corso&&!D.teoria?go('qesame','Esame di teoria · '+T.teoria+' CR'):'',D.corso||P?go('qprova','Quiz di prova · '+ALLENAMENTO.n+' domande · gratis'):'',D.teoria&&(!P||sosp)?go('guidaesame','Esame di guida · '+T.esame+' CR'):'',D.teoria?go('guidaprova','Guida di prova con l’istruttore · '+T.prova+' CR'):'',P&&!sosp&&P.punti<REGOLE.punti?go('faipunti','Recupera '+REGOLE.recupero+' punti · '+T.punti+' CR'):'',U.pick('resume','Torna in sala','left')))
}
/** pagina Documenti del telefono */
export const paginaDoc=(D,nome)=>'<b>Documenti</b>'+tesserini(D,nome)+(inRegola(D)?'<div class="info">✅ Sei in regola'+(D.verbali?' · verbali presi: '+D.verbali:'')+'</div>':'<div class="info">'+(D.patente?'Patente sospesa: rifai l’esame di guida':'Per girare in regola ti manca:')+'</div>'+spunte(D))
export const vociDoc=D=>{const p=prossimo(D),d=p?.dove||(inRegola(D)?null:'autoscuola');return [...(d?['📍 Portami '+(d==='comune'?'al municipio':'all’autoscuola')]:[]),'◀ Indietro']}
