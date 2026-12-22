// Chi ti dà lavoro in giro per la città: ognuno ha la sua lettera sulla mappa, il suo mestiere e quattro missioni. Solo dati e logica.
// Passi in più rispetto alla storia: want = ruba quel modello d'auto, take = prendi degli oggetti a piedi, snatch = togli la borsa a chi scappa, back = torna da chi ti ha mandato.
import {FLEET} from './crash.js'
const D=124
export const GIVERS=[
 {id:'rocco',name:'Rocco',letter:'R',color:'#ff7a2e',skin:'male_adult_20',at:[-12.8,14],role:'Auto rubate',
  call:'Sono Rocco. Ho un cliente che vuole un\'auto precisa, e tu hai le mani giuste. Vieni davanti a Riva Motors.',
  jobs:[
   {title:'Una Porsche per Rocco',reward:2200,intro:[['Rocco','Ehi, tu! Sì, tu. Mi dicono che sai aprire una portiera senza chiavi.'],['Rocco','Mi serve una Porsche. Ne gira qualcuna in città: te la segno sulla mappa.']],
    steps:[{want:['porsche'],text:'Ruba una Porsche'},{lose:true,text:'Semina la polizia'},{bring:[-D+4,60],hp:50,text:'Consegna la Porsche intera, vicino alla banca'}],end:[['Rocco','Senti come canta. Ottimo lavoro.']]},
   {title:'Muscoli americani',reward:2600,intro:[['Rocco','Il prossimo è un nostalgico: vuole una Mustang.'],['Rocco','Se me la porti ammaccata non la paga. Occhio agli angoli.']],
    steps:[{want:['mustang','dodge'],text:'Ruba un\'auto americana'},{lose:true,text:'Semina la polizia'},{bring:[-3*D-5,43],hp:65,text:'Portala al Garage 73 senza sfasciarla'}],end:[['Rocco','Nemmeno un graffio. Quasi.']]},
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
    steps:[{want:['mercedes_e','classeg'],text:'Ruba la Mercedes'},{lose:true,text:'Semina la polizia'},{bring:[-2*D+4,-104],hp:50,text:'Porta la Mercedes da Sofia'}],end:[['Sofia','Trecento ore di registrazioni. Non dormirò per un mese.']]},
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
    steps:[{rob:12,text:'Rapina il Casinò Stella'},{lose:true,text:'Semina la polizia (cambia auto!)'},{go:[-6*D-5,153],text:'Vai al rifugio: Club Aurora'}],end:[['Il Greco','Vent\'anni che aspetto questa telefonata. Bravo.']]}]}
]
export const giver=id=>GIVERS.find(g=>g.id===id)
/** Rocco e Lina sono già in giro; gli altri compaiono quando ti telefonano */
export const known=(data,id)=>id==='rocco'||id==='lina'||!!data.met?.includes(id)
export const meet=(data,id)=>{if(!known(data,id))(data.met??=[]).push(id)}
/** Missione che ha da darti adesso. Finite le quattro ricomincia, pagando un po' meno */
export function job(g,data){
 const n=data.work?.[g.id]||0,m=g.jobs[n%g.jobs.length],again=n>=g.jobs.length
 return {...m,who:g.name,skin:g.skin,at:g.at,giver:g.id,reward:again?Math.round(m.reward*.6/50)*50:m.reward,intro:again?[[g.name,'C\'è di nuovo quel lavoro. Stesse regole, paga da amico.'],m.intro.at(-1)]:m.intro}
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
