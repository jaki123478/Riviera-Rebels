// Università di Riva Nova: corsi, lezioni ed esami (regole e domande, niente grafica).
export const CORSI = [
  { k: 'ingegneria', nome: 'Ingegneria', costo: 180, premio: 350 },
  { k: 'economia', nome: 'Economia', costo: 180, premio: 350 },
  { k: 'giurisprudenza', nome: 'Giurisprudenza', costo: 180, premio: 350 }
]

/** [testo, vero, spiegazione] */
export const DOMANDE = {
  ingegneria: [
    ['HTML è un linguaggio di programmazione completo', 0, 'HTML è un linguaggio di markup, non di programmazione.'],
    ['In JavaScript gli oggetti possono ereditare proprietà tramite prototipi', 1, 'JavaScript usa l’ereditarietà prototipale.'],
    ['La funzione Math.random() genera numeri casuali tra 0 e 100', 0, 'Genera numeri compresi tra 0 (incluso) e 1 (escluso).'],
    ['Il CSS descrive lo stile e il layout di una pagina web', 1, 'CSS controlla presentazione, colori e impaginazione.'],
    ['La parola chiave let dichiara una variabile costante non riassegnabile', 0, 'Per le costanti si usa const; let è riassegnabile.'],
    ['La legge di Ohm lega tensione, corrente e resistenza (V = R · I)', 1, 'È la relazione fondamentale dei circuiti elettrici.']
  ],
  economia: [
    ['Il PIL misura il valore dei beni e servizi prodotti all’interno di un Paese', 1, 'Include tutto ciò che è prodotto sul territorio nazionale.'],
    ['La curva di Phillips mette in relazione inflazione e disoccupazione', 1, 'Mostra il legame inverso tra inflazione e disoccupazione nel breve periodo.'],
    ['La Banca Centrale Europea ha sede a Francoforte', 1, 'La sede della BCE è a Francoforte sul Meno.'],
    ['L’elasticità della domanda misura quanto la quantità reagisce al prezzo', 1, 'Indica la sensibilità della domanda alle variazioni di prezzo.'],
    ['La teoria keynesiana esclude qualsiasi intervento dello Stato nell’economia', 0, 'Keynes sostiene l’intervento pubblico per stabilizzare il ciclo economico.'],
    ['L’inflazione indica una diminuzione generalizzata e continua dei prezzi', 0, 'L’inflazione è l’aumento dei prezzi; la diminuzione è deflazione.']
  ],
  giurisprudenza: [
    ['La Costituzione italiana è entrata in vigore il 1° gennaio 1948', 1, 'Fu promulgata nel dicembre 1947 ed entrò in vigore il 1° gennaio 1948.'],
    ['Il diritto amministrativo regola i rapporti tra cittadini e Pubblica Amministrazione', 1, 'Disciplina l’organizzazione e l’attività della PA.'],
    ['La Corte Costituzionale verifica la conformità delle leggi alla Costituzione', 1, 'È l’organo di garanzia costituzionale.'],
    ['Nel processo penale l’imputato è considerato colpevole finché non prova la sua innocenza', 0, 'Vale la presunzione di non colpevolezza fino a condanna definitiva.'],
    ['Il Parlamento italiano è composto da Camera dei deputati e Senato della Repubblica', 1, 'È un sistema bicamerale paritario.'],
    ['Un decreto legge non ha mai bisogno di essere convertito dal Parlamento', 0, 'Deve essere convertito in legge entro 60 giorni, altrimenti decade.']
  ]
}

export const nuovaCarriera = () => ({ iscritto: null, lezioni: {}, esami: {}, laurea: 0 })

export function seguiLezione(U, corso) {
  if (!DOMANDE[corso]) return false
  U.lezioni[corso] = (U.lezioni[corso] || 0) + 1
  return U.lezioni[corso]
}

export function nuovoEsame(corso) {
  const L = DOMANDE[corso]
  if (!L) return null
  return { corso, i: 0, errori: 0, fatte: [], detta: null, fine: false, domande: L.map(([t, v, e]) => ({ t, v: !!v, e })) }
}

export function rispondiEsame(Q, vero) {
  if (!Q || Q.fine || Q.detta) return null
  const d = Q.domande[Q.i], giusto = d.v === !!vero
  if (!giusto) Q.errori++
  Q.fatte.push(giusto)
  Q.detta = { giusto, d }
  return Q.detta
}

export function avantiEsame(Q) {
  if (!Q?.detta) return
  Q.detta = null
  Q.i++
  if (Q.i >= Q.domande.length) Q.fine = true
}

export const promossoEsame = Q => !!Q?.fine && Q.errori <= 1
