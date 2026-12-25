// Chi ti dà lavoro in giro per la città: ognuno ha la sua lettera sulla mappa, il suo mestiere e quattro missioni. Solo dati e logica.
// Chi ha `room` ti riceve nel suo attico: dopo la prima missione la casa resta aperta per te.
// Passi in più rispetto alla storia: want = ruba quel modello d'auto, take = prendi degli oggetti a piedi, snatch = togli la borsa a chi scappa, back = torna da chi ti ha mandato,
// auto = riprendi un veicolo parcheggiato in un posto preciso ([modello,x,z,direzione,colore], stelle = polizia subito), fuga = ferma chi scappa, segui = pedina per sec secondi,
// do = fai una cosa in quel posto (train con move e ripetizioni minime, relax, toast, sleep).
import {FLEET} from './crash.js'
import {ROOMS,placeOf,at} from './rooms.js'
import {EDIFICI,finale} from './incarichi.js'
const D=124
/** davanti a Monaco Prestige Motors: qui Aurelio riprende le auto recuperate */
const DEPOSITO=[-5,286]
/** punto dentro la casa di chi ti ospita */
const home=(name,d,w)=>at(placeOf(ROOMS.find(r=>r.name===name),D),d,w)
export const GIVERS=[
 {id:'rocco',name:'Rocco',letter:'R',color:'#ff7a2e',skin:'male_adult_20',at:[-12.8,14],role:'Auto rubate',
  call:'Sono Rocco. Ho un cliente che vuole un\'auto precisa, e tu hai le mani giuste. Vieni davanti a Riva Motors.',
  jobs:[
   {title:'Una Porsche per Rocco',reward:2200,intro:[['Rocco','Ehi, tu! Sì, tu. Mi dicono che sai aprire una portiera senza chiavi.'],['Rocco','Mi serve una Porsche. Ne gira qualcuna in città: te la segno sulla mappa.']],
    steps:[{want:['porsche'],text:'Ruba una Porsche'},{lose:true,text:'Semina la polizia'},{bring:[-D-4,-330],hp:50,text:'Consegna la Porsche intera, vicino alla banca'}],end:[['Rocco','Senti come canta. Ottimo lavoro.']]},
   {title:'Muscoli americani',reward:2600,intro:[['Rocco','Il prossimo è un nostalgico: vuole una Mustang.'],['Rocco','Se me la porti ammaccata non la paga. Occhio agli angoli.']],
    steps:[{fuga:['mustang','dodge'],vel:22,text:'Ferma l\'auto americana'},{lose:true,text:'Semina la polizia'},{bring:[-3*D-5,43],hp:65,text:'Portala al Garage 73 senza sfasciarla'}],end:[['Rocco','Nemmeno un graffio. Quasi.']]},
   {title:'Contro l\'orologio',reward:3000,intro:[['Rocco','Una BMW, e in fretta: la bisarca parte tra poco.'],['Tu','E se la perdo?'],['Rocco','Allora parte senza di te. E senza i soldi.']],
    steps:[{want:['m3e30','e36'],text:'Ruba una BMW'},{race:[[-2*D+4,-D+30],[-4*D+4,-2*D+40]],sec:140,car:true,text:'Raggiungi la bisarca in tempo'},{lose:true,text:'Semina la polizia'}],end:[['Rocco','Caricata e partita. Sei un orologio svizzero.']]},
   {title:'Il pezzo raro',reward:4500,intro:[['Rocco','Ultimo della lista: un\'Audi R8. Il padrone è uno che chiama subito la polizia, e la polizia risponde.'],['Rocco','Tre stelle, minimo. Ma guarda quanto paga.']],
    steps:[{want:['audir8'],text:'Ruba l\'Audi R8'},{wanted:3,text:'Scappa!'},{lose:true,text:'Semina la polizia'},{bring:[-D+4,60],hp:35,text:'Consegna l\'R8'}],end:[['Rocco','Lista finita. Per ora.']]}]},
 {id:'lina',name:'Lina',letter:'L',color:'#e0559a',skin:'female_adult_15',at:[-111.2,100],role:'Furti e borseggi',
  call:'Ciao, sono Lina. C\'è della roba che sta nel posto sbagliato, e io so dov\'è quello giusto. Passa dal market.',
  jobs:[
   {title:'Mani leggere',reward:1500,intro:[['Lina','Vieni, vieni. Hai la faccia di uno che cammina piano.'],['Lina','Dietro l\'angolo c\'è uno scatolone appena scaricato, e nessuno lo guarda. Prendilo e torna.']],
    steps:[{take:[[-D+12.8,150]],text:'Prendi lo scatolone'},{lose:true,text:'Semina la polizia'},{back:true,text:'Torna da Lina'}],end:[['Lina','Visto? Neanche un rumore.']]},
   {title:'Scippo sul lungomare',reward:2100,intro:[['Lina','Un tipo gira sul lungomare con una valigetta piena di contanti non suoi.'],['Lina','Appena ti vede scappa: rincorrilo, oppure fagli vedere la pistola.']],
    steps:[{snatch:[12.8,-70],skin:'business_male_03',text:'Prendi la valigetta'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta la valigetta a Lina'}],end:[['Lina','Contanti. Il mio profumo preferito.']]},
   {title:'Il camion caduto',reward:3000,intro:[['Lina','Un camion ha perso tre casse di telefoni. Diciamo che le ha perse.'],['Lina','Ci sono due guardiani, e non sono simpatici.']],
    steps:[{go:[-4*D+4,150],r:45,text:'Raggiungi le casse'},{foes:2,at:[-4*D+12.8,150],say:[['Guardiano','Ehi! Quella roba è nostra!']],text:'Togli di mezzo i guardiani'},{take:[[-4*D+12.8,146],[-4*D+12.8,154],[-4*D-12.8,150]],alarm:1,text:'Prendi le casse'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta le casse a Lina'}],end:[['Lina','Tre su tre. Un telefono tienilo tu.']]},
   {title:'La collezione',reward:4200,intro:[['Lina','Moda Levante ha in cassa l\'incasso della collezione nuova.'],['Lina','Io distraggo la commessa. Scherzo: la commessa è tutta tua.']],
    steps:[{rob:10,text:'Rapina Moda Levante'},{lose:true,text:'Semina la polizia'},{back:true,text:'Torna da Lina'}],end:[['Lina','Con questi mi compro il negozio.']]}]},
 {id:'aurelio',name:'Aurelio',letter:'A',color:'#d9b35a',skin:'male_adult_04',at:[-12.8,268],role:'Recupero auto di lusso',
  call:'Aurelio, recupero crediti su quattro ruote. Chi non paga le rate incontra me. Anzi, incontra te. Passa da Monaco Prestige.',
  jobs:[
   {title:'La Ferrari del notaio',reward:2600,intro:[['Aurelio','Buongiorno. Io recupero auto che nessuno ha finito di pagare.'],['Aurelio','Un notaio ha smesso di pagare la sua Ferrari. È davanti al Casinò Sanremo. Il notaio è dentro, a perdere il resto.']],
    steps:[{auto:['pista',-10.9,480,Math.PI,0x12327e],text:'Riprendi la Ferrari 488 Pista'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:55,text:'Riporta la Ferrari ad Aurelio'}],end:[['Aurelio','Ferrari rientrata. Il notaio è ancora al tavolo verde.']]},
   {title:'Toro scatenato',reward:3600,intro:[['Aurelio','Una Lamborghini Aventador, tre rate pagate su sessanta.'],['Aurelio','La tengono davanti al Club Aurora con due buttafuori accanto. Gente che non legge le raccomandate.']],
    steps:[{go:[-6*D-4,120],r:42,text:'Vai al Club Aurora'},{foes:2,at:[-6*D-12.8,142],say:[['Buttafuori','Quella macchina non si tocca!']],text:'Togli di mezzo i buttafuori'},{auto:['aventador',-6*D-10.9,152,Math.PI,0xf0b400],text:'Prendi la Lamborghini Aventador'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:50,text:'Riporta la Lamborghini'}],end:[['Aurelio','Che voce. Quasi mi dispiace rivenderla.']]},
   {title:'Chi scappa, paga',reward:3800,intro:[['Aurelio','Questo debitore non parcheggia mai. Vive in macchina, così nessuno gliela porta via.'],['Aurelio','Appena ti vede scappa. Tu fallo fermare.']],
    steps:[{fuga:['porsche','audir8'],text:'Ferma il debitore in fuga'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:20,text:'Porta l\'auto ad Aurelio'}],end:[['Aurelio','Un po\' ammaccata. Lo metto sul conto suo, non sul tuo.']]},
   {title:'La Delta del nonno',reward:4200,intro:[['Aurelio','Lancia Delta Integrale, quella delle corse. È del nonno di un mio cliente: gliel\'hanno rubata.'],['Aurelio','Sta a Borgo Pineta. Il nonno compie novant\'anni oggi, quindi corri.']],
    steps:[{auto:['delta',-1226,154.6,Math.PI/2,0xf2f2ee],text:'Prendi la Lancia Delta a Borgo Pineta'},{race:[[-1000,4],[-7*D,4],[-5*D,4],[-3*D,4]],sec:85,r:16,car:true,text:'Torna in città prima della torta'},{bring:DEPOSITO,hp:50,text:'Riporta la Delta'}],end:[['Aurelio','Ha pianto. Poi ha chiesto le chiavi. A novant\'anni.']]},
   {title:'Rosso Ducati',reward:4600,intro:[['Aurelio','Oggi due ruote. Una Panigale, lasciata sul lungomare da uno che crede di essere furbo.'],['Tu','E non lo è?'],['Aurelio','Ha messo un localizzatore. Appena la muovi arriva la polizia.']],
    steps:[{auto:['panigale',10.9,-330,0,0],stelle:2,text:'Prendi la Ducati Panigale'},{lose:true,text:'Semina la polizia in moto'},{bring:DEPOSITO,hp:35,text:'Riporta la Ducati'}],end:[['Aurelio','In piedi, tu e lei. Ottimo.']]},
   {title:'Pedinamento',reward:5800,intro:[['Aurelio','C\'è una Porsche da corsa sparita da un mese. So chi l\'ha presa, non so dove la nasconde.'],['Aurelio','Gira in Mercedes. Seguilo, non troppo vicino: prima o poi parla al telefono.']],
    steps:[{segui:['mercedes_e','classeg'],sec:45,text:'Segui la Mercedes senza farti vedere'},{go:[-5*D-4,-70],r:42,say:[['Aurelio','L\'ho sentito al telefono: è a Borgo Alto, vicino all\'Eni Ponente. Vai!']],text:'Raggiungi il nascondiglio'},{foes:3,at:[-5*D-12.8,-84],say:[['Guardiano','Chi vi ha detto di questo posto?!']],text:'Elimina i guardiani'},{auto:['gt3rs',-5*D-10.9,-90,Math.PI,0xe8531c],text:'Prendi la Porsche GT3 RS'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:50,text:'Riporta la Porsche'}],end:[['Aurelio','Un mese che la cercavo. A te sono bastati dieci minuti.']]},
   {title:'Cavalli americani',reward:6800,intro:[['Aurelio','Mustang Shelby, più di settecento cavalli. Il proprietario è un ex pilota e ha amici in questura.'],['Aurelio','Quindi: tre stelle, subito. Portamela lo stesso.']],
    steps:[{auto:['gt500',-D-10.9,-200,Math.PI,0x1b2a6b],stelle:3,text:'Prendi la Mustang Shelby GT500'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:40,text:'Riporta la Mustang'}],end:[['Aurelio','Gli amici in questura hanno già smesso di rispondergli.']]},
   {title:'L\'ultima rata',reward:15000,intro:[['Aurelio','L\'ultima della lista. Bugatti Chiron. Vale più di questo quartiere.'],['Aurelio','La stanno per caricare su un aereo, all\'aeroporto. Se decolla, addio.'],['Tu','Quanta gente c\'è?'],['Aurelio','Tutta quella che si è potuto permettere.']],
    steps:[{go:[-3*D+4,600],r:44,text:'Corri all\'aeroporto'},{foes:4,at:[-3*D-12.8,632],boss:true,say:[['Guardiano','Nessuno tocca la Bugatti!']],text:'Elimina la scorta'},{auto:['chiron',-3*D+6,640,0,0x0c0d10],stelle:4,text:'Prendi la Bugatti Chiron'},{lose:true,text:'Semina la polizia'},{bring:DEPOSITO,hp:55,text:'Riporta la Bugatti ad Aurelio'}],end:[['Aurelio','Lista chiusa. Vent\'anni di mestiere, e la più bella me l\'hai portata tu.']]}]},
 {id:'dario',name:'Dario',letter:'D',color:'#3aa0ff',skin:'delivery_male_01',at:[-111.2,-100],role:'Contrabbando',
  call:'Dario, corriere. Ho più pacchi che gambe e certi pacchi non hanno la bolla. Mi trovi ai Corrieri, verso l\'interno.',
  jobs:[
   {title:'Consegna senza ricevuta',reward:1900,intro:[['Dario','Finalmente uno sveglio. Tre indirizzi, nessuna domanda.'],['Dario','I clienti hanno poca pazienza, e io meno di loro.']],
    steps:[{race:[[-D+4,30],[-3*D+4,150],[-5*D+4,30]],sec:135,text:'Fai le tre consegne'}],end:[['Dario','Tutti contenti. Io più di loro.']]},
   {title:'Pacchi in moto',reward:2500,intro:[['Dario','Il centro è bloccato: con l\'auto non passi. Prendi una moto.']],
    steps:[{ride:'moto',text:'Sali su una moto'},{lose:true,text:'Semina la polizia'},{race:[[-2*D+4,-150],[-4*D+4,-30],[-5*D+4,150],[-2*D+4,100]],sec:170,text:'Consegna in moto'}],end:[['Dario','Quattro su quattro. Vuoi una divisa?']]},
   {title:'Roba dal mare',reward:3600,intro:[['Dario','Stanotte una nave ha lasciato due casse attaccate alle boe.'],['Dario','Barca dal pontile, le recuperi, torni. Facile, se non soffri il mare.']],
    steps:[{ride:'boat',text:'Sali su una barca al pontile'},{race:[[180,60],[220,230]],sec:170,r:16,text:'Recupera le casse in mare'},{go:[38,122],r:26,text:'Torna al pontile'}],end:[['Dario','Asciutte! Più o meno.']]},
   {title:'Oltre il passo',reward:5200,intro:[['Dario','Questo pacco scotta: deve arrivare a Borgo Pineta e qualcuno ha già parlato.'],['Tu','Quanto scotta?'],['Dario','Come tre volanti.']],
    steps:[{take:[[-D-12.8,-100]],text:'Prendi il pacco'},{wanted:3,text:'Scappa!'},{lose:true,text:'Semina la polizia'},{go:[-1215,150],r:14,text:'Porta il pacco a Borgo Pineta'}],end:[['Dario','Arrivato. Da oggi hai lo sconto.']]}]},
 {id:'sofia',name:'Sofia',letter:'S',color:'#a06bff',skin:'business_female_03',at:[-235.2,-104],role:'Segreti e ricatti',
  call:'Mi chiamo Sofia. Non compro oggetti: compro segreti. Ci vediamo vicino all\'ospedale, da soli.',
  jobs:[
   {title:'Il telefono dell\'assessore',reward:2300,intro:[['Sofia','Il telefono di un assessore vale più della sua auto.'],['Sofia','Passeggia in centro convinto che nessuno lo riconosca. Io l\'ho riconosciuto.']],
    steps:[{snatch:[-2*D-12.8,30],skin:'business_male_04',text:'Prendi il telefono all\'assessore'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta il telefono a Sofia'}],end:[['Sofia','Quattromila messaggi. Che serata.']]},
   {title:'Tre centraline',reward:2900,intro:[['Sofia','Tre scatole grigie controllano le telecamere della zona. Le voglio qui.'],['Sofia','Appena ne stacchi una, qualcuno se ne accorge.']],
    steps:[{take:[[-3*D+12.8,-60],[-3*D-12.8,-130],[-2*D-12.8,-170]],alarm:2,text:'Stacca le centraline'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta le centraline a Sofia'}],end:[['Sofia','Adesso sono io che guardo loro.']]},
   {title:'Auto blindata',reward:3800,intro:[['Sofia','Un imprenditore registra tutto quello che dice in macchina. Una Mercedes.'],['Sofia','Non mi serve lui. Mi serve la macchina.']],
    steps:[{segui:['mercedes_e','classeg'],sec:35,say:[['Sofia','Prima seguilo. Voglio sapere con chi parla.']],text:'Segui la Mercedes senza farti vedere'},{want:['mercedes_e','classeg'],say:[['Sofia','Basta così. Adesso prendila.']],text:'Ruba la Mercedes'},{lose:true,text:'Semina la polizia'},{bring:[-2*D+4,-104],hp:50,text:'Porta la Mercedes da Sofia'}],end:[['Sofia','Trecento ore di registrazioni. Non dormirò per un mese.']]},
   {title:'L\'ultimo dossier',reward:5600,intro:[['Sofia','L\'uomo che ha il dossier su di me è arrivato in città. Con la scorta.'],['Tu','Un dossier su di te?'],['Sofia','Anche i segreti hanno un segreto.']],
    steps:[{go:[-5*D+4,-150],r:45,text:'Raggiungi l\'uomo del dossier'},{foes:3,at:[-5*D+12.8,-150],say:[['Scorta','Fermo lì! Mani dove le vedo!']],text:'Elimina la scorta'},{snatch:[-5*D+12.8,-120],skin:'business_male_05',text:'Prendi il dossier'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta il dossier a Sofia'}],end:[['Sofia','Bruciato. Adesso siamo pari.']]}]},
 {id:'greco',name:'Il Greco',letter:'G',color:'#35c46a',skin:'business_male_06',at:[-483.2,-100],role:'Colpi grossi',
  call:'Mi chiamano il Greco. Io non rubo: organizzo. Se vuoi fare sul serio, sono dietro al Casinò.',
  jobs:[
   {title:'Prova d\'ingresso',reward:2000,intro:[['Il Greco','Prima di sederti al mio tavolo devo vedere come lavori.'],['Il Greco','Snack e Tabacchi. Entri, prendi l\'incasso, esci. Niente eroi.']],
    steps:[{rob:17,text:'Rapina lo Snack & Tabacchi'},{lose:true,text:'Semina la polizia'},{back:true,text:'Torna dal Greco'}],end:[['Il Greco','Pulito. Siediti.']]},
   {title:'Concorrenza',reward:3400,gun:'mp5',intro:[['Il Greco','Una banda ha adocchiato lo stesso colpo che ho in mente io.'],['Il Greco','Falle cambiare idea.']],
    steps:[{go:[-4*D+4,240],r:45,text:'Raggiungi la banda'},{foes:4,at:[-4*D-12.8,240],say:[['Bandito','Il Greco manda i ragazzini, adesso?']],text:'Elimina la banda'},{lose:true,text:'Semina la polizia'}],end:[['Il Greco','Hanno cambiato idea. Tutti e quattro.']]},
   {title:'Il furgone',reward:3900,intro:[['Il Greco','Per il colpo serve un furgone. Bianco, anonimo, uno Sprinter.'],['Il Greco','Dopo passa a prendere l\'attrezzatura.']],
    steps:[{want:['sprinter'],text:'Ruba un furgone'},{lose:true,text:'Semina la polizia'},{take:[[-5*D+12.8,100],[-5*D+12.8,108]],text:'Carica l\'attrezzatura'},{back:true,text:'Torna dal Greco'}],end:[['Il Greco','Furgone, trapano, borsoni. Ci siamo quasi.']]},
   {title:'Colpo al Casinò',reward:15000,intro:[['Il Greco','Il Casinò Stella. Il tavolo più grande della città.'],['Il Greco','Tieni sotto tiro il cassiere finché il borsone è pieno. Poi sparisci: arriverà mezza questura.'],['Tu','E la tua parte?'],['Il Greco','L\'ho già tolta.']],
    steps:[{rob:12,text:'Rapina il Casinò Stella'},{lose:true,text:'Semina la polizia (cambia auto!)'},{go:[-6*D-5,153],text:'Vai al rifugio: Club Aurora'}],end:[['Il Greco','Vent\'anni che aspetto questa telefonata. Bravo.']]}]},
 {id:'max',name:'Max',letter:'M',color:'#ff5a5a',skin:'sports_male_03',at:[-235.2,181],role:'Allenatore · Palestra Ferro',
  call:'Sono Max, della Palestra Ferro. Ti ho visto correre: sembravi un frigorifero in discesa. Passa, ci lavoriamo.',
  jobs:[
   {title:'Prima scheda',reward:800,intro:[['Max','Ehi, tu! Con quelle braccia apri al massimo una lattina.'],['Max','Entra. Panca e manubri, dieci ripetizioni ciascuno. Tempo, non fretta.']],
    steps:[{do:'train',move:'bench',room:'Palestra Ferro',reps:6,text:'Fai una serie di panca (almeno 6)'},{do:'train',move:'curl',room:'Palestra Ferro',reps:6,text:'Fai una serie coi manubri (almeno 6)'}],end:[['Max','Domani ti fa male tutto. Vuol dire che funziona.']]},
   {title:'Giorno di gambe',reward:1300,intro:[['Max','Oggi gambe. Tutti trovano una scusa, oggi. Tu no.'],['Max','Squat, tapis roulant, poi un giro dell\'isolato di corsa.']],
    steps:[{do:'train',move:'squat',room:'Palestra Ferro',reps:6,text:'Fai una serie di squat (almeno 6)'},{do:'train',move:'tapis',room:'Palestra Ferro',reps:6,text:'Corri sul tapis roulant (almeno 6)'},{race:[[-235.2,235],[-140,235],[-111.2,180]],sec:60,foot:true,r:6,text:'Fai il giro di corsa, a piedi'}],end:[['Max','Se domani scendi le scale all\'indietro, tranquillo: è normale.']]},
   {title:'Il ladro di spogliatoi',reward:2100,intro:[['Max','Uno svuota gli armadietti dei miei ragazzi. Oggi si è preso la borsa con gli incassi.'],['Max','È ancora qui in giro. Vediamo se le gambe servono a qualcosa.']],
    steps:[{snatch:[-235.2,250],skin:'male_adult_13',who:'Ladro',text:'Riprendi la borsa della palestra'},{lose:true,text:'Semina la polizia'},{back:true,text:'Riporta la borsa a Max'}],end:[['Max','Ripreso di corsa. Un mese gratis, te lo sei guadagnato.']]},
   {title:'La gara di forza',reward:4000,intro:[['Max','Sabato c\'è la gara. Il campione in carica fa nove su dieci in tutto.'],['Max','Tu devi fare almeno nove. In tutto.']],
    steps:[{do:'train',move:'bench',room:'Palestra Ferro',reps:9,text:'Panca: almeno 9 ripetizioni'},{do:'train',move:'squat',room:'Palestra Ferro',reps:9,text:'Squat: almeno 9 ripetizioni'},{do:'train',move:'curl',room:'Palestra Ferro',reps:9,text:'Manubri: almeno 9 ripetizioni'}],end:[['Max','Nuovo campione della Palestra Ferro. E chi l\'avrebbe detto, quel giorno.']]}]},
 {id:'elena',name:'Elena',letter:'E',color:'#5fd0e0',skin:'female_party_02',room:'Attico Vela',at:home('Attico Vela',6.2,1.6),role:'Attico Vela · ti ospita',
  call:'Sono Elena. Do una serata tranquilla nel mio attico e mi serve qualcuno di fidato. Sali: Attico Vela.',
  jobs:[
   {title:'Invito all\'Attico Vela',reward:1500,intro:[['Elena','Eccoti! Fai come a casa tua: divano, vista, palestra.'],['Elena','Prima ci sediamo un momento. Poi brindiamo. Poi, forse, ti chiedo un favore.']],
    steps:[{do:'relax',room:'Attico Vela',text:'Siediti sul divano con Elena',say:[['Elena','Mettiti comodo. Da qui i guai sembrano piccoli.']]},{do:'toast',room:'Attico Vela',text:'Brinda al bancone'},{take:[[-4*D-12.8,-168],[-4*D-12.8,-163]],text:'Porta su le due casse lasciate in strada'},{back:true,text:'Torna da Elena'}],end:[['Elena','Sei gentile. La porta è aperta quando vuoi: letto, frigo e pesi compresi.']]},
   {title:'Ospite per la notte',reward:2800,intro:[['Elena','C\'è gente sotto casa che non mi piace. Non guardare subito.'],['Elena','Mandali via, e stanotte resta qui: la camera è tua.']],
    steps:[{foes:3,at:[-4*D-12.8,-215],say:[['Sconosciuto','L\'attico è al buio? Aspettiamo che esca.']],text:'Manda via gli uomini sotto casa'},{lose:true,text:'Semina la polizia'},{do:'sleep',room:'Attico Vela',text:'Dormi nell\'attico di Elena'}],end:[['Elena','Buongiorno. Caffè? Ho dormito benissimo, per la prima volta da un mese.']]},
   {title:'Personal trainer',reward:1600,intro:[['Elena','Ho una palestra intera in salotto e la uso per appendere le borse.'],['Elena','Fammi vedere come si fa. Io guardo. È già faticoso.']],
    steps:[{do:'train',move:'curl',room:'Attico Vela',reps:7,text:'Manubri: almeno 7 ripetizioni'},{do:'train',move:'squat',room:'Attico Vela',reps:7,text:'Squat: almeno 7 ripetizioni'},{do:'toast',room:'Attico Vela',text:'Brinda alla salute'}],end:[['Elena','Domani comincio. Lo dico ogni volta, ma domani comincio.']]},
   {title:'La collana di famiglia',reward:4200,intro:[['Elena','Alla festa di ieri mi hanno preso la collana di mia nonna. So chi è stato.'],['Elena','Cammina in centro con la valigetta, convinto che io non me ne sia accorta.']],
    steps:[{snatch:[-3*D-12.8,-20],skin:'business_male_04',text:'Riprendi la collana'},{lose:true,text:'Semina la polizia'},{back:true,text:'Riporta la collana a Elena'},{do:'relax',room:'Attico Vela',text:'Riposati sul divano'}],end:[['Elena','Mia nonna ti avrebbe adorato. E ti avrebbe fatto mangiare.']]}]},
 {id:'tommaso',name:'Tommaso',letter:'T',color:'#e6b04a',skin:'male_adult_19',room:'Attico Miramonti',at:home('Attico Miramonti',6.2,-1.6),role:'Attico Miramonti · ti ospita',
  call:'Tommaso, piacere. Organizzo feste che il giorno dopo nessuno ricorda. Vieni all\'Attico Miramonti, ho bisogno di te.',
  jobs:[
   {title:'Festa privata',reward:1700,intro:[['Tommaso','Benvenuto al Miramonti! Stasera festa, e il bar è vuoto. Una tragedia.'],['Tommaso','Al Club Aurora hanno messo da parte tre casse per me. Con o senza scontrino.']],
    steps:[{take:[[-6*D+12.8,136],[-6*D+12.8,141],[-6*D+12.8,146]],text:'Prendi le casse al Club Aurora'},{lose:true,text:'Semina la polizia'},{back:true,text:'Torna all\'attico'},{do:'toast',room:'Attico Miramonti',text:'Apri la prima bottiglia'}],end:[['Tommaso','Alla salute! Da oggi sei di casa: entra quando ti pare.']]},
   {title:'La scommessa',reward:2400,intro:[['Tommaso','Ho scommesso con un amico che tu alzi più di lui.'],['Tu','E lui chi è?'],['Tommaso','Un ex pugile. Non pensarci. Otto ripetizioni e siamo ricchi.']],
    steps:[{do:'train',move:'bench',room:'Attico Miramonti',reps:8,text:'Panca: almeno 8 ripetizioni'},{do:'train',move:'tapis',room:'Attico Miramonti',reps:8,text:'Tapis roulant: almeno 8'}],end:[['Tommaso','Dovevi vedere la sua faccia! Ecco la tua parte.']]},
   {title:'Il paparazzo',reward:3100,intro:[['Tommaso','Un fotografo ha scatti della festa. E alla festa c\'era mezza giunta comunale.'],['Tommaso','Mi serve la sua borsa. Le foto, intendo. Ma sono nella borsa.']],
    steps:[{snatch:[-4*D-12.8,100],skin:'male_adult_10',who:'Fotografo',text:'Prendi la borsa al fotografo'},{lose:true,text:'Semina la polizia'},{back:true,text:'Porta le foto a Tommaso'},{do:'relax',room:'Attico Miramonti',text:'Guardatele sul divano'}],end:[['Tommaso','In questa sono venuto benissimo. Questa la tengo.']]},
   {title:'Sfratto',reward:6200,intro:[['Tommaso','Il vecchio proprietario rivuole l\'attico. E non manda l\'avvocato.'],['Tommaso','Arrivano adesso. Resti? Ti prego, resti.']],
    steps:[{foes:4,at:[-5*D+12.8,215],say:[['Picchiatore','Fuori tutti! Si cambia inquilino!']],text:'Difendi l\'attico'},{foes:3,at:[-5*D+12.8,165],text:'Ferma la seconda ondata'},{lose:true,text:'Semina la polizia'},{do:'sleep',room:'Attico Miramonti',text:'Dormi all\'attico, sei al sicuro'}],end:[['Tommaso','Ho cambiato la serratura. E questa è la tua chiave.']]}]}
]
export const giver=id=>GIVERS.find(g=>g.id===id)||EDIFICI.find(g=>g.id===id)
/** Rocco, Aurelio e Lina sono già in giro; gli altri compaiono quando ti telefonano */
export const known=(data,id)=>id.startsWith('e_')||id==='rocco'||id==='aurelio'||id==='lina'||id==='max'||!!data.met?.includes(id)
export const meet=(data,id)=>{if(!known(data,id))(data.met??=[]).push(id)}
/** Sei il benvenuto in questa casa? Sì dopo la prima missione, o mentre lavori per chi ci abita */
export const welcome=(data,s,name)=>{const g=GIVERS.find(g=>g.room===name);return !g||(data.work?.[g.id]||0)>0||s.story?.m.giver===g.id}
/** Missione che ha da darti adesso. Finite le quattro ricomincia, pagando un po' meno */
export function job(g,data){
 const f=finale(g,data),n=data.work?.[g.id]||0,m=f?g.finale:g.jobs[n%g.jobs.length],again=!f&&n>=g.jobs.length
 return {...m,who:g.name,skin:g.skin,at:g.at,giver:g.id,edificio:g.edificio,reward:again?Math.round(m.reward*.6/50)*50:m.reward,intro:again?[[g.name,'C\'è di nuovo quel lavoro. Stesse regole, paga da amico.'],m.intro.at(-1)]:m.intro}
}
/** Telefonata di chi ti cerca: prima chi non conosci ancora, poi a turno chi ha lavoro */
export function giverCall(data){
 const g=GIVERS.find(g=>!known(data,g.id))
 if(g)return {id:g.id,giver:g.id,lines:[g.call]}
 const n=data.rings||0,left=GIVERS.filter(g=>(data.work?.[g.id]||0)<g.jobs.length),l=left.length?left:GIVERS,q=l[n%l.length];data.rings=n+1
 return {id:q.id,giver:q.id,lines:[(data.work?.[q.id]||0)?'Ho un altro lavoro per te: «'+job(q,data).title+'». Passa da me.':q.call]}
}
/** L'auto da rubare più vicina tra i modelli chiesti; se ne hai già scelta una resta quella finché è in giro */
export function wanted(s,kinds,now){
 const ok=t=>kinds.includes(FLEET[t.kind][0])&&!(t.gone>0)
 if(now&&ok(now)&&Math.hypot(now.x-s.x,now.z-s.z)<260)return now
 let b=null,bd=1e9;for(const t of s.traffic)if(ok(t)){const d=Math.hypot(t.x-s.x,t.z-s.z);if(d<bd){bd=d;b=t}}
 return b
}
