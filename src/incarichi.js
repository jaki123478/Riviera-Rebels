// Incarichi degli edifici: in ogni palazzo grande c'è una persona che ha bisogno di te, con missioni fatte su misura per quel posto. Solo dati; i passi li esegue story.js.
// Passi in più: entra = vai dentro quell'edificio, incontra = parla con una persona (vip = poi viene con te), porta = accompagna il vip fin là, usa = fai quella cosa in quel posto,
// resta = sorveglia un punto per sec secondi, foto = scatta col telefono da vicino, entro = tempo massimo del passo, intatto = danni massimi al mezzo (carico fragile).
import {places,insideShop} from './town.js'
import {at} from './rooms.js'
import {near} from './solid.js'
import {riva} from './baia.js'
import {piede,trovaEdificio,superficie} from './livelli.js'
const D=124
export const luogo=n=>places.find(p=>p.name===n)
/** punto calpestabile dentro un edificio, il più vicino a quello chiesto */
export function dentro(n,d,w){
 const p=luogo(n),i=places.indexOf(p),lv=piede.lv;piede.lv=p.room.suolo?1:0;try{return cerca(p,i,d,w)}finally{piede.lv=lv}
}
function cerca(p,i,d,w){
 const ok=(x,z)=>insideShop(x,z)===i&&!near(x,z,.55,'foot').length
 for(let r=0;r<4;r+=.35)for(let k=0;k<(r?12:1);k++){const [x,z]=at(p,d+Math.cos(k*.5236)*r,w+Math.sin(k*.5236)*r);if(ok(x,z))return [x,z]}
 return at(p,d,w)
}
/** pavimento per chi sta fermo in un edificio col piano rialzato (municipio, galleria, ristorante): null altrove */
export const suoloIn=(x,z)=>{const e=trovaEdificio(x,z);if(!e)return null;const p=places[insideShop(x,z)];return p?.room?.suolo||p?.type==='ristoro'?superficie(e,x,z,(p.room.suolo||0)+.28):null}
/** dove si ferma l'auto davanti alla porta */
export const davanti=n=>{const p=luogo(n);return [Math.round(p.x/D)*D+p.dir*4,p.z]}
/** marciapiede davanti alla porta */
const fuori=(n,f=0)=>{const p=luogo(n);return [Math.round(p.x/D)*D+p.dir*12.6,p.z+f]}
const LOSE={lose:true,text:'Semina la polizia'},BACK=(text,entro)=>({back:true,text,entro})
const prendi=(n,l,text,x)=>({take:l.map(q=>dentro(n,...q)),text,...x})
const chi=(n,q,skin,who,dice,text,x)=>({incontra:{at:q?dentro(n,...q):fuori(n,3),skin,who,dice},text,...x})
const vip=(n,q,skin,who,dice,text,x)=>({...chi(n,q,skin,who,dice,text,x),vip:who})
const porta=(n,who,text,x)=>({porta:n,vip:who,text,...x})
const usa=(act,n,text,x)=>({usa:act,room:n,text,...x})
const mare=(l,x=0)=>l.map(([d,z])=>[riva(z)+d+x,z])
const COMUNE='Palazzo del Consiglio',VESPER='Maison Vesper',CROISETTE='Hotel de la Croisette',PRINCIPE='Principe di Piemonte',MUSEO='Galleria Civica',LIBRI='Antica Libreria',OSP='Ospedale San Nicola',CHIESA='San Nicola al Mare',SCALO='Aeroporto Riva Nova',CASINO='Casinò Sanremo',BANCA='Banca Nazionale',FIT='Fitness Center',SUPER='Supermercato Riva',QUESTURA='Commissariato',SPEED='Speedworks Performance',MOTO='Riviera Moto',PUB='Hop & Grain',BUD='Pizzeria Da Bud',DISCO='Sexy Disco Club',MASSAGGI='Centro Massaggi Cinese',KFC='KFC',ROAD='Roadhouse',RISTORO='Riviera · Forte dei Marmi',CAFFE='Caffè Imperiale',SETA='Seterie Doria'

export const EDIFICI=[
 {id:'e_comune',luogo:COMUNE,name:'Sindaco Marini',color:'#d9c08a',skin:'business_male_03',at:dentro(COMUNE,4.5,-3),role:'Palazzo del Consiglio',jobs:[
  {title:'La fascia tricolore',reward:2000,intro:[['Sindaco Marini','Una tragedia. Tra poco taglio un nastro e la mia fascia è rimasta all\'Hotel de la Croisette.'],['Tu','E cosa ci faceva lì?'],['Sindaco Marini','Una cena di lavoro. Molto lunga. Corra!']],
   steps:[{entra:CROISETTE,text:'Entra all\'Hotel de la Croisette'},prendi(CROISETTE,[[14,8]],'Prendi la fascia dimenticata in sala'),BACK('Riporta la fascia al sindaco',190)],end:[['Sindaco Marini','Nastro salvo, elezioni salve. La città le deve un favore.']]},
  {title:'Voti in vendita',reward:3400,intro:[['Sindaco Marini','Un mio consigliere incontra qualcuno in auto e poi vota sempre il contrario di quello che dice.'],['Sindaco Marini','Lo segua. E poi voglio una foto del posto dove si vedono.']],
   steps:[{segui:['mercedes_e','classeg'],sec:35,text:'Segui il consigliere senza farti vedere'},{foto:CAFFE,say:[['Sindaco Marini','Si vedono in piazza, al Caffè Imperiale. Me lo fotografi.']],text:'Fotografa il Caffè Imperiale col telefono'},BACK('Porta la foto al sindaco')],end:[['Sindaco Marini','Con questa foto domani vota come si deve. O non vota più.']]},
  {title:'Il microfono nascosto',reward:2800,intro:[['Sindaco Marini','Parlo in Consiglio e un\'ora dopo la radio sa tutto. C\'è un microfono, qui dentro.'],['Sindaco Marini','Guardi tra le poltrone. Con discrezione.']],
   steps:[prendi(COMUNE,[[22,8],[24,-6],[14,-9]],'Cerca i microfoni nel palazzo'),{snatch:fuori(COMUNE,46),skin:'male_adult_10',who:'Tecnico della radio',text:'Prendi il registratore al tecnico'},LOSE,BACK('Torna dal sindaco')],end:[['Sindaco Marini','Tre microfoni. E io che davo la colpa all\'usciere.']]}],
  finale:{title:'La chiave della città',reward:25000,chiave:true,intro:[['Sindaco Marini','Ha aiutato ogni palazzo di questa città. Hotel, ospedale, chiesa, perfino la questura.'],['Sindaco Marini','Il Consiglio ha votato. All\'unanimità: non succedeva dal 1974.'],['Tu','Cosa avete votato?'],['Sindaco Marini','Si sieda in aula e lo scoprirà.']],
   steps:[usa('relax',COMUNE,'Siediti in aula per la cerimonia'),{resta:'qui',r:12,sec:8,text:'Ascolta il discorso del sindaco',say:[['Sindaco Marini','Cittadini! Oggi consegniamo la chiave di Riva Nova a chi ha bussato a tutte le sue porte.']]}],end:[['Sindaco Marini','Ecco la chiave della città. Non apre niente, ma chiude molte discussioni.']]}},

 {id:'e_vesper',luogo:VESPER,name:'Ginevra',color:'#e9b872',skin:'female_adult_14',at:dentro(VESPER,6,3),role:'Direttrice · Maison Vesper',jobs:[
  {title:'Ospite di riguardo',reward:3000,intro:[['Ginevra','Un\'attrice atterra adesso e il nostro autista ha la febbre.'],['Ginevra','Sorrida, guidi piano e non le chieda del suo ultimo film.']],
   steps:[vip(SCALO,[10,8],'female_party_01','Dalia Ferro',[['Dalia Ferro','Lei è l\'autista? Bene. Niente domande sul mio ultimo film.']],'Trova l\'attrice nella hall dell\'aeroporto'),porta(VESPER,'Dalia Ferro','Accompagna Dalia alla Maison Vesper')],end:[['Ginevra','Ha detto che guida come un uomo del cinema. È un complimento, credo.']]},
  {title:'Lo chef scappato',reward:2600,intro:[['Ginevra','Il mio chef ha lasciato il grembiule sul bancone ed è sparito.'],['Ginevra','Dicono che sia alla Pizzeria Da Bud, a mangiare fagioli. Lo riporti qui prima di cena.']],
   steps:[vip(BUD,[4,-6],'male_adult_11','Chef Aurelio',[['Chef Aurelio','Vent\'anni di schiume e gelatine… qui ti danno una padella intera. Va bene, torno. Ma porto la padella.']],'Trova lo chef alla Pizzeria Da Bud'),porta(VESPER,'Chef Aurelio','Riporta lo chef alla Maison Vesper',{entro:300})],end:[['Ginevra','Stasera nel menù ci sono fagioli. Li chiamiamo «perle di terra».']]},
  {title:'Bottiglie da collezione',reward:3200,intro:[['Ginevra','Tre bottiglie del 1961 dovevano arrivare stamattina. Il corriere giura di averle consegnate.'],['Ginevra','A chi, non lo dice. Ma il pub qui dietro stasera offre «vino della casa» a tutti.']],
   steps:[{entra:PUB,text:'Entra da Hop & Grain'},prendi(PUB,[[13,4],[12,-7],[4,8]],'Riprendi le tre bottiglie'),BACK('Riporta le bottiglie a Ginevra')],end:[['Ginevra','Una è già aperta. Allora beviamola noi due.']]}]},

 {id:'e_croisette',luogo:CROISETTE,name:'Armand',color:'#f3dcae',skin:'business_male_05',at:dentro(CROISETTE,10,5),role:'Concierge · Hotel de la Croisette',jobs:[
  {title:'Valigie scambiate',reward:2300,intro:[['Armand','Monsieur, un disastro. Il conte ha la valigia di un clown, e il clown ha quella del conte.'],['Armand','Quella giusta è ancora al ritiro bagagli. E il conte ha una cena tra poco.']],
   steps:[{entra:SCALO,text:'Entra in aeroporto'},prendi(SCALO,[[33,-19]],'Prendi la valigia del conte al ritiro bagagli'),BACK('Riporta la valigia in hotel',260)],end:[['Armand','Parfait. Il conte ha già le scarpe lunghe ai piedi, ma pazienza.']]},
  {title:'Il fantasma dello scalone',reward:3000,intro:[['Armand','I clienti sentono dei lamenti nella hall. Ogni notte. Due sono già partiti.'],['Armand','Io non credo ai fantasmi. Però lei guardi bene negli angoli.']],
   steps:[prendi(CROISETTE,[[9,-8],[17,-9],[24,8]],'Cerca da dove vengono i lamenti'),{snatch:fuori(CROISETTE,50),skin:'male_adult_18',who:'Finto fantasma',say:[['Tu','Altoparlanti. Tre. E là fuori c\'è uno col telecomando.']],text:'Prendi il finto fantasma'},LOSE,BACK('Torna da Armand')],end:[['Armand','Lavorava per l\'albergo di fronte. Un fantasma in affitto. Che classe.']]},
  {title:'Colazione in ritardo',reward:2100,intro:[['Armand','Finiti i cornetti. FINITI. Sono le otto e ho sessanta ospiti che guardano il cestino vuoto.'],['Armand','Il Caffè Imperiale me ne presta due casse. Non le schiacci.']],
   steps:[{entra:CAFFE,text:'Entra al Caffè Imperiale'},prendi(CAFFE,[[3,2],[4,-2]],'Prendi le due casse di cornetti'),{go:davanti(CROISETTE),r:12,intatto:12,entro:150,text:'Porta i cornetti in hotel senza urti'},BACK('Consegna ad Armand')],end:[['Armand','Ancora caldi. Lei ha salvato la Francia, monsieur.']]}]},

 {id:'e_principe',luogo:PRINCIPE,name:'Ottavio',color:'#efcf9a',skin:'business_male_04',at:dentro(PRINCIPE,6,-3),role:'Direttore · Principe di Piemonte',jobs:[
  {title:'Lo sposo al casinò',reward:3300,intro:[['Ottavio','La sposa è in chiesa. Il pranzo è pronto. Manca un dettaglio: lo sposo.'],['Ottavio','L\'ultima volta l\'hanno visto alla roulette. Lo porti all\'altare, vivo.']],
   steps:[vip(CASINO,[14,-7],'business_male_06','Lo sposo',[['Lo sposo','Ancora un giro… Che ore sono? COSA?! Andiamo, andiamo!']],'Trova lo sposo al Casinò Sanremo'),porta(CHIESA,'Lo sposo','Porta lo sposo a San Nicola al Mare',{entro:220})],end:[['Ottavio','Ha detto sì. E ha vinto pure trecento crediti. Certi nascono fortunati.']]},
  {title:'La torta a tre piani',reward:2700,intro:[['Ottavio','Tre piani, zucchero filato, due sposini in cima. Pesa quanto me.'],['Ottavio','È pronta alla Gelateria Azzurra. Guidi come se avesse un neonato in braccio.']],
   steps:[{entra:'Gelateria Azzurra',text:'Entra alla Gelateria Azzurra'},prendi('Gelateria Azzurra',[[4,0]],'Prendi la torta'),{go:davanti(PRINCIPE),r:12,intatto:5,text:'Porta la torta in hotel senza neanche un urto'},BACK('Consegna la torta a Ottavio')],end:[['Ottavio','In piedi! Tutti e tre i piani! Mi scusi, mi commuovo.']]},
  {title:'Bagnino per un giorno',reward:2200,intro:[['Ottavio','La signora della suite ha lasciato la borsa in spiaggia. Dentro c\'è un collier.'],['Ottavio','La marea sale, e la signora anche. Di tono.']],
   steps:[{take:mare([[-4,-628],[-6,-596],[-5,-560]]),text:'Cerca la borsa sulla spiaggia'},BACK('Riporta la borsa in hotel')],end:[['Ottavio','C\'è tutto. Anche un panino. Il panino può tenerlo.']]}]},

 {id:'e_museo',luogo:MUSEO,name:'Bianca',color:'#9fc7d9',skin:'female_adult_09',at:dentro(MUSEO,4,4),role:'Curatrice · Galleria Civica',jobs:[
  {title:'Il quadro falso',reward:4200,intro:[['Bianca','Vede quel paesaggio? Bellissimo. Ed è falso. L\'originale è uscito di qui in un tubo da disegno.'],['Bianca','Il libraio sa chi compra certe cose. Parla poco, ma con me parlerà.']],
   steps:[chi(LIBRI,[4,2],'male_adult_03','Ettore il libraio',[['Ettore il libraio','Bianca, eh? Un container al porto, vicino alla gru. Io non ti ho detto niente.']],'Parla col libraio nella piazza'),{go:[4,-330],r:40,text:'Raggiungi il porto'},{foes:3,at:[12.8,-322],say:[['Ricettatore','Il museo è chiuso, amico!']],text:'Ferma i ricettatori'},{take:[[14,-316]],text:'Prendi il quadro vero'},LOSE,BACK('Riporta il quadro a Bianca')],end:[['Bianca','Eccolo. Guardi la luce sull\'acqua. Un falsario non la capirà mai.']]},
  {title:'L\'ambasciatore ha fretta',reward:2400,intro:[['Bianca','Un ambasciatore vuole vedere la galleria prima di partire. Ha venti minuti e nessuna pazienza.'],['Bianca','È in municipio. Lo porti qui, magari raccontandogli qualcosa.']],
   steps:[vip(COMUNE,[8,6],'business_male_07','L\'ambasciatore',[['L\'ambasciatore','Arte? Purché ci siano delle sedie.']],'Prendi l\'ambasciatore in municipio'),porta(MUSEO,'L\'ambasciatore','Accompagnalo alla Galleria Civica',{entro:200}),usa('relax',MUSEO,'Siediti ad ammirare un quadro')],end:[['Bianca','Si è addormentato davanti al trittico. Dice che è il più bel museo del mondo.']]},
  {title:'Foto da catalogo',reward:1900,intro:[['Bianca','Il catalogo va in stampa e mancano due foto: la chiesa e la ruota panoramica.'],['Bianca','Luce bella, orizzonte dritto, niente dita davanti. Si fidi di sé.']],
   steps:[{foto:CHIESA,text:'Fotografa San Nicola al Mare'},{foto:[32,-184],r:30,text:'Fotografa la ruota panoramica'},BACK('Porta le foto a Bianca')],end:[['Bianca','La seconda la mettiamo in copertina. Con il suo nome, piccolo piccolo.']]}]},

 {id:'e_libri',luogo:LIBRI,name:'Ettore',color:'#c9a27a',skin:'male_adult_03',at:dentro(LIBRI,2.5,-3),role:'Libraio · Antica Libreria',jobs:[
  {title:'Libri mai tornati',reward:2300,intro:[['Ettore','Ho prestato tre libri nel duemilaundici. Ho aspettato. Sono una persona paziente.'],['Ettore','Adesso basta. Questi sono i palazzi. Sia gentile, ma torni con i libri.']],
   steps:[chi('Palazzo Spinola',[3,-1],'female_adult_08','Signora Lucia',[['Signora Lucia','Il libro! Lo usavo per tenere ferma la finestra. Ecco, è solo un po\' gonfio.']],'Palazzo Spinola: fatti dare il primo libro'),chi('Palazzo Fieschi',[3,-1],'male_adult_02','Ragionier Pesce',[['Ragionier Pesce','Mi manca l\'ultimo capitolo… Mi dica almeno chi è l\'assassino!']],'Palazzo Fieschi: il secondo libro'),chi('Palazzo Rosazza',[3,-1],'female_adult_13','Studentessa',[['Studentessa','È tutto sottolineato. Diciamo che adesso vale di più.']],'Palazzo Rosazza: il terzo libro'),BACK('Riporta i libri a Ettore')],end:[['Ettore','Tutti e tre! Stasera chiudo prima e li rileggo.']]},
  {title:'Il manoscritto',reward:2500,intro:[['Ettore','Uno scrittore ha dimenticato il suo romanzo al ristorante. Trecento pagine, unica copia.'],['Ettore','Lui scrive a mano. Lo so, lo so. Ma è bravo.']],
   steps:[{entra:RISTORO,text:'Entra al ristorante Riviera'},prendi(RISTORO,[[8,4]],'Prendi il manoscritto dimenticato'),BACK('Riporta il manoscritto in libreria',210)],end:[['Ettore','C\'è una macchia di sugo a pagina venti. Migliora la scena.']]}]},

 {id:'e_ospedale',luogo:OSP,name:'Dottoressa Serra',color:'#ff8f8f',skin:'medical_female_01',at:dentro(OSP,4,5),role:'Primario · Ospedale San Nicola',jobs:[
  {title:'Zero negativo',reward:2800,intro:[['Dottoressa Serra','Ho un paziente in sala e il sangue giusto è dall\'altra parte della città.'],['Dottoressa Serra','Santa Marea ce lo tiene pronto. L\'ambulanza è fuori. Resta lei.']],
   steps:[{entra:'Ospedale Santa Marea',text:'Corri all\'Ospedale Santa Marea',entro:150},prendi('Ospedale Santa Marea',[[5,0]],'Prendi il contenitore del sangue'),BACK('Riporta il sangue al San Nicola',170)],end:[['Dottoressa Serra','In tempo. Non saprà mai chi è lei. Ma domani fa colazione.']]},
  {title:'Il paziente in pigiama',reward:2300,intro:[['Dottoressa Serra','Il signor Bruno, letto dodici, è uscito in pigiama. Dopo un\'operazione.'],['Dottoressa Serra','Se lo conosco è in un pub. Lo riporti prima che ordini il secondo giro.']],
   steps:[vip(PUB,[6,2],'male_adult_15','Signor Bruno',[['Signor Bruno','La dottoressa? Accidenti. Va bene, ma guida piano: ho i punti.']],'Trova il signor Bruno da Hop & Grain'),porta(OSP,'Signor Bruno','Riportalo in ospedale senza scossoni',{intatto:14})],end:[['Dottoressa Serra','Pressione perfetta. Quasi quasi prescrivo il pub.']]},
  {title:'Donatore volontario',reward:1500,intro:[['Dottoressa Serra','Prima di mandare in giro gli altri, un controllo se lo fa anche lei.'],['Dottoressa Serra','Prenda il numero, si sieda, e poi riempia l\'armadietto delle medicine.']],
   steps:[usa('numero',OSP,'Prendi il numero allo sportello'),usa('relax',OSP,'Aspetta il tuo turno seduto'),BACK('Torna dalla dottoressa')],end:[['Dottoressa Serra','Sano come un pesce. Un pesce che guida troppo veloce.']]}]},

 {id:'e_chiesa',luogo:CHIESA,name:'Gino il sagrestano',color:'#f4ead0',skin:'gardener_male_01',at:dentro(CHIESA,6,4),role:'San Nicola al Mare',jobs:[
  {title:'Candele per i pescatori',reward:1500,intro:[['Gino il sagrestano','Stasera si accendono le candele per chi è in mare, e la cassa è vuota.'],['Gino il sagrestano','Al Supermercato Riva le tengono da parte. Poi ne accenda una anche lei.']],
   steps:[{entra:SUPER,text:'Entra al Supermercato Riva'},prendi(SUPER,[[14,6]],'Prendi la scatola delle candele'),{entra:CHIESA,text:'Torna in chiesa'},usa('candela',CHIESA,'Accendi una candela')],end:[['Gino il sagrestano','Quante luci. Stanotte dal mare ci vedono tutti.']]},
  {title:'La campana muta',reward:2900,intro:[['Gino il sagrestano','Hanno rubato il battaglio. Il battaglio! Venti chili di bronzo.'],['Gino il sagrestano','Il ladro va piano, poveretto, con quel peso. È ancora qui vicino.']],
   steps:[{snatch:fuori(CHIESA,-44),skin:'male_adult_13',who:'Ladro di bronzo',text:'Riprendi il battaglio'},LOSE,{entra:CHIESA,text:'Riporta il battaglio in chiesa'},usa('campane',CHIESA,'Suona le campane')],end:[['Gino il sagrestano','Sente? La stessa nota di quando ero bambino.']]},
  {title:'Un organo da svegliare',reward:1800,intro:[['Gino il sagrestano','L\'organista è malato e domani c\'è la festa. Qualcuno deve scaldare le canne.'],['Tu','Io non so suonare.'],['Gino il sagrestano','Nemmeno l\'organista. Vada tranquillo.']],
   steps:[usa('organo',CHIESA,'Suona l\'organo'),usa('fonte',CHIESA,'Passa dall\'acquasantiera'),{foto:CHIESA,text:'Fotografa la facciata per il manifesto'},BACK('Torna da Gino')],end:[['Gino il sagrestano','I piccioni non si sono mossi. Per loro è un applauso.']]}]},

 {id:'e_scalo',luogo:SCALO,name:'Irene',color:'#8fd0ff',skin:'security_female_01',at:dentro(SCALO,8,-6),role:'Caposcalo · Aeroporto',jobs:[
  {title:'Ultima chiamata',reward:3500,intro:[['Irene','Il volo chiude tra poco e il passeggero del posto 1A è ancora in hotel.'],['Irene','Se decolliamo senza di lui mi telefona. Per anni. Lo vada a prendere!']],
   steps:[vip(PRINCIPE,[8,4],'business_male_06','Passeggero 1A',[['Passeggero 1A','L\'aereo aspetta me, no? …No? Allora corriamo!']],'Trova il passeggero al Principe di Piemonte'),porta(SCALO,'Passeggero 1A','Portalo in aeroporto prima del decollo',{entro:260})],end:[['Irene','Porte chiuse un secondo dopo. Si è già lamentato del finestrino.']]},
  {title:'Bagaglio sospetto',reward:3800,intro:[['Irene','Tre valigie abbandonate nella hall. Due sono di chi si è distratto.'],['Tu','E la terza?'],['Irene','La terza fa tic tac. La porti lontano da qui, per favore. Subito.']],
   steps:[prendi(SCALO,[[14,-14],[20,10],[9,20]],'Raccogli le valigie nella hall'),{go:[-590,690],r:22,entro:95,say:[['Irene','Ticchetta più forte! All\'autoporto, c\'è spazio! Corra!']],text:'Porta via la valigia: autoporto'},BACK('Torna da Irene')],end:[['Irene','Era una sveglia. Cento sveglie. Un rappresentante di sveglie. Mi siedo un attimo.']]}]},

 {id:'e_casino',luogo:CASINO,name:'Corrado',color:'#d8b04a',skin:'male_adult_17',at:dentro(CASINO,10,3),role:'Direttore di sala · Casinò Sanremo',jobs:[
  {title:'L\'uomo che vince sempre',reward:3400,intro:[['Corrado','C\'è uno che vince da tre giorni. Nessuno vince da tre giorni.'],['Corrado','Si sieda al tavolo, guardi le sue mani. Poi lo aspetti fuori.']],
   steps:[usa('blackjack',CASINO,'Siediti al tavolo del blackjack'),{snatch:fuori(CASINO,-42),skin:'business_male_07',who:'Il baro',say:[['Tu','Ha un asso nella manica. Letteralmente. Ed è appena uscito.']],text:'Raggiungi il baro e riprendi le vincite'},LOSE,BACK('Riporta le vincite a Corrado')],end:[['Corrado','Quattro assi, due orologi e un coniglio. Quell\'uomo era un mago.']]},
  {title:'Portavalori',reward:4600,intro:[['Corrado','L\'incasso di stasera deve dormire in banca, non qui.'],['Corrado','Il furgone blindato ha una gomma a terra. Strano, vero? Occhi aperti.']],
   steps:[prendi(CASINO,[[24,2]],'Prendi la borsa dell\'incasso alla cassa'),{go:davanti(BANCA),r:36,text:'Vai alla Banca Nazionale'},{foes:3,at:fuori(BANCA,-24),say:[['Rapinatore','Eccolo, quello con la borsa! Prendetelo!']],text:'Difendi l\'incasso'},LOSE,{entra:BANCA,text:'Consegna l\'incasso in banca'}],end:[['Corrado','Ogni moneta al suo posto. Stasera offre la casa. Una volta sola.']]},
  {title:'La pallina fortunata',reward:2000,intro:[['Corrado','Un cliente giura che la nostra roulette è storta. Io giuro di no.'],['Corrado','Faccia una prova lei, davanti a tutti. Poi una foto alla facciata: ci serve buona pubblicità.']],
   steps:[usa('roulette',CASINO,'Gioca alla roulette'),{foto:CASINO,text:'Fotografa il casinò'},BACK('Torna da Corrado')],end:[['Corrado','Dritta come un fuso. Era storto il cliente.']]}]},

 {id:'e_banca',luogo:BANCA,name:'Dottoressa Valenti',color:'#61ffbe',skin:'female_adult_11',at:dentro(BANCA,6,-4),role:'Direttrice · Banca Nazionale',jobs:[
  {title:'Il bancomat che regala',reward:2500,intro:[['Dottoressa Valenti','Il bancomat dà banconote doppie. Fuori c\'è la fila più educata che abbia mai visto.'],['Dottoressa Valenti','L\'unico tecnico bravo sta alle Speedworks. Lo porti qui, in fretta!']],
   steps:[vip(SPEED,[8,2],'construction_male_01','Il tecnico',[['Il tecnico','Doppie? Arrivo. Passiamo un attimo da casa mia? …No. Peccato.']],'Trova il tecnico da Speedworks'),porta(BANCA,'Il tecnico','Portalo in banca',{entro:240}),usa('atm',BANCA,'Prova il bancomat')],end:[['Dottoressa Valenti','Riparato. In fila c\'erano due consiglieri comunali. Non dica niente.']]},
  {title:'Allarme vero',reward:5000,intro:[['Dottoressa Valenti','Ci hanno avvisato: oggi qualcuno prova a entrare nel caveau.'],['Dottoressa Valenti','La polizia dice che «valuterà». Io preferisco lei.']],
   steps:[{resta:dentro(BANCA,10,0),r:9,sec:18,text:'Fai la guardia nel salone'},{foes:4,at:fuori(BANCA,20),say:[['Capobanda','Niente pensionati oggi? Meglio. Dentro!']],text:'Ferma la banda davanti alla banca'},LOSE,BACK('Torna dalla direttrice')],end:[['Dottoressa Valenti','La polizia ha finito di valutare. Concorda con lei.']]}]},

 {id:'e_fitness',luogo:FIT,name:'Nadia',color:'#ffa04a',skin:'female_adult_05',at:dentro(FIT,5,1),role:'Coach · Fitness Center',jobs:[
  {title:'Il testimonial',reward:2100,intro:[['Nadia','Inauguriamo la sala nuova e il nostro campione si allena ancora dalla concorrenza.'],['Nadia','Lo convinca. È grosso ma ragiona.']],
   steps:[vip('Palestra Ferro',[4,-4],'male_adult_08','Il campione',[['Il campione','Sala nuova? Con l\'aria condizionata? Prendo la borsa.']],'Trova il campione alla Palestra Ferro'),porta(FIT,'Il campione','Accompagnalo al Fitness Center')],end:[['Nadia','Ha già rotto una macchina. Quella vecchia, per fortuna.']]},
  {title:'Circuito completo',reward:1900,intro:[['Nadia','Tapis roulant, manubri, crunch. Un giro solo, fatto bene.'],['Nadia','Se vomiti, il secchio è blu. Quello rosso è della proteina.']],
   steps:[{do:'train',move:'tapis',room:FIT,reps:5,text:'Tapis roulant (almeno 5)'},{do:'train',move:'curl',room:FIT,reps:5,text:'Manubri (almeno 5)'},{do:'train',move:'crunch',room:FIT,reps:5,text:'Crunch (almeno 5)'}],end:[['Nadia','Pulito. Domani non riderai, letteralmente: gli addominali.']]}]},

 {id:'e_super',luogo:SUPER,name:'Ugo',color:'#8fe08a',skin:'male_adult_10',at:dentro(SUPER,6,4),role:'Direttore · Supermercato Riva',jobs:[
  {title:'La spesa della signora Pina',reward:1800,intro:[['Ugo','La signora Pina ha novantadue anni e telefona ogni mattina alle sei. Sempre con la stessa lista.'],['Ugo','Tre cose dagli scaffali e poi a casa sua, a Palazzo Cambiaso. Non la faccia aspettare.']],
   steps:[prendi(SUPER,[[10,9],[16,-5],[20,4]],'Prendi la spesa tra gli scaffali'),chi('Palazzo Cambiaso',[3,-1],'female_adult_17','Signora Pina',[['Signora Pina','Che bel giovane! Hai mangiato? Sei pallido. Aspetta che ti do un biscotto.']],'Porta la spesa a Palazzo Cambiaso',{entro:260})],end:[['Ugo','Ha richiamato. Dice che lei è pallido e che deve mangiare.']]},
  {title:'Pacchi sul viale',reward:1700,intro:[['Ugo','Il furgone ha preso il dosso troppo forte. Quattro pacchi in mezzo al viale!'],['Ugo','Li recuperi prima che ci passi sopra un autobus.']],
   steps:[{take:[[-3*D-12.8,216],[-3*D+12.8,232],[-3*D-12.8,252],[-3*D+12.8,268]],entro:130,text:'Recupera i pacchi caduti'},BACK('Riporta i pacchi a Ugo')],end:[['Ugo','Erano uova. Diciamo che oggi c\'è l\'offerta sulla frittata.']]}]},

 {id:'e_questura',luogo:QUESTURA,name:'Ispettrice Colombo',color:'#6f9bff',skin:'police_female_01',at:dentro(QUESTURA,3.5,2),role:'Commissariato',jobs:[
  {title:'Testimone protetto',reward:4600,intro:[['Ispettrice Colombo','Lo so chi è lei. Oggi mi serve proprio uno che i criminali credono dei loro.'],['Ispettrice Colombo','Una testimone è chiusa a Palazzo Embriaco. L\'hanno trovata. La porti qui.']],
   steps:[{go:davanti('Palazzo Embriaco'),r:34,text:'Raggiungi Palazzo Embriaco'},{foes:3,at:fuori('Palazzo Embriaco',-22),say:[['Sicario','Quella donna non arriva in questura!']],text:'Ferma i sicari'},vip('Palazzo Embriaco',[3,1],'female_adult_06','La testimone',[['La testimone','È la polizia che la manda? Lei?! …Va bene. Andiamo.']],'Entra e trova la testimone'),porta(QUESTURA,'La testimone','Portala al Commissariato')],end:[['Ispettrice Colombo','Ha firmato tutto. Per oggi non ho visto la sua auto in divieto.']]},
  {title:'Auto civetta',reward:4800,intro:[['Ispettrice Colombo','Un corriere della banda gira tutto il giorno. Se lo seguono i miei, li riconosce.'],['Ispettrice Colombo','Lei no. Lo segua, poi lo fermi. E mi porti l\'auto.']],
   steps:[{segui:['mercedes_e','classeg','porsche'],sec:30,text:'Segui il corriere della banda'},{fuga:['mercedes_e','classeg','porsche'],vel:21,text:'Fermalo'},LOSE,{bring:davanti(QUESTURA),hp:20,text:'Porta l\'auto al Commissariato'}],end:[['Ispettrice Colombo','Nel bagagliaio c\'era il registro di tutta la banda. Ottimo. Adesso sparisca.']]}]},

 {id:'e_speed',luogo:SPEED,name:'Berto',color:'#ff5a3c',skin:'construction_male_03',at:dentro(SPEED,8,-4),role:'Capofficina · Speedworks',jobs:[
  {title:'Collaudo a tavoletta',reward:3600,intro:[['Berto','Ho rifatto il motore a questa Delta. Sul banco canta. Ma il banco non ha le curve.'],['Berto','Giro completo, forte, e me la riporti intera. Intera, ho detto.']],
   steps:[{auto:['delta',-3*D-10.9,352,Math.PI,0xc21f1f],text:'Prendi la Delta davanti all\'officina'},{race:[[-3*D-4,434],[-5*D+4,434],[-5*D+4,186],[-3*D-4,186]],sec:120,r:15,car:true,text:'Fai il giro di collaudo'},{bring:davanti(SPEED),hp:60,text:'Riporta la Delta a Berto'}],end:[['Berto','Senti che odore. Gomme, olio e felicità.']]},
  {title:'Il pezzo introvabile',reward:2600,intro:[['Berto','Una turbina, originale, ultima al mondo. È su un camion all\'autoporto, e il camion riparte.'],['Berto','Trovala tra le casse. Se il camionista chiede, sei mio cugino.']],
   steps:[{go:[-590,690],r:20,entro:150,text:'Corri all\'autoporto'},{take:[[-556,676],[-548,684]],text:'Cerca la turbina tra le casse'},BACK('Riporta la turbina a Berto')],end:[['Berto','Guarda che palette! No, tu non toccare. Io tocco.']]}]},

 {id:'e_moto',luogo:MOTO,name:'Lucia',color:'#ff4a4a',skin:'female_adult_01',at:dentro(MOTO,6,3),role:'Riviera Moto',jobs:[
  {title:'Prova su strada',reward:3400,intro:[['Lucia','Un cliente compra solo se vede la Panigale fare il lungomare sotto il minuto e mezzo.'],['Lucia','Casco ce l\'hai. Coraggio?']],
   steps:[{auto:['panigale',-10.9,526,Math.PI,0],text:'Sali sulla Panigale'},{race:[[4,434],[4,250],[-4,434]],sec:88,r:14,car:true,text:'Lungomare, andata e ritorno'},{bring:davanti(MOTO),hp:50,text:'Riporta la Panigale'}],end:[['Lucia','Venduta! Ha firmato con la mano che tremava.']]},
  {title:'Monster rapita',reward:3700,intro:[['Lucia','Mi hanno portato via una Monster dalla vetrina. Dalla VETRINA. Con me dentro.'],['Lucia','È a Palazzo Orseolo, con due guardie. Me la riprendo io o ci vai tu?']],
   steps:[{go:davanti('Palazzo Orseolo'),r:36,text:'Vai a Palazzo Orseolo'},{foes:2,at:fuori('Palazzo Orseolo',18),say:[['Guardia','Moto? Quale moto?']],text:'Togli di mezzo le guardie'},{auto:['monster',-5*D-10.9,600,Math.PI,0],text:'Riprendi la Monster'},LOSE,{bring:davanti(MOTO),hp:40,text:'Riportala da Riviera Moto'}],end:[['Lucia','Neanche un graffio. Da oggi hai il caffè pagato. Il mio caffè è orribile, ma è pagato.']]}]},

 {id:'e_pub',luogo:PUB,name:'Brian',color:'#ffb95e',skin:'male_adult_05',at:dentro(PUB,3,3),role:'Oste · Hop & Grain',jobs:[
  {title:'Fusti finiti',reward:2200,intro:[['Brian','La finale comincia tra poco e la spina fa solo schiuma. Capisci la gravità?'],['Brian','I fusti sono al porto, appena scesi dalla nave. Corri come se tifassi.']],
   steps:[{take:[[14,-316],[14,-312]],entro:170,text:'Prendi i due fusti al porto'},BACK('Riporta i fusti prima della partita',170)],end:[['Brian','Birra! BIRRA! Sentili come cantano. Non per te, per i fusti.']]},
  {title:'Il conto non pagato',reward:2400,intro:[['Brian','Sei bistecche, undici birre e un «torno subito». È uscito adesso.'],['Brian','Dopo sei bistecche non può correre tanto.']],
   steps:[{snatch:fuori(PUB,-46),skin:'male_adult_18',who:'Cliente sazio',text:'Fatti pagare il conto'},LOSE,BACK('Porta i soldi a Brian')],end:[['Brian','C\'è anche la mancia. Quello scappa, ma ha educazione.']]}]},

 {id:'e_bud',luogo:BUD,name:'Bulldozer',color:'#ff8a3c',skin:'male_adult_02',at:dentro(BUD,3,2),role:'Pizzaiolo · Pizzeria Da Bud',jobs:[
  {title:'Quattro pizze, quattro minuti',reward:2700,intro:[['Bulldozer','Quattro pizze giganti, quattro palazzi. Se arrivano fredde, arrabbiato divento io.'],['Bulldozer','E tu non mi vuoi vedere arrabbiato.']],
   steps:[{race:[davanti('Palazzo Miramare'),davanti('Palazzo Rosazza'),davanti('Palazzo Marchesa'),davanti('Palazzo Zoagli')],sec:215,r:14,text:'Consegna le pizze ancora calde'}],end:[['Bulldozer','Quattro telefonate, quattro complimenti. Siediti, mangia.']]},
  {title:'Fagioli per tutti',reward:1900,intro:[['Bulldozer','Finiti i fagioli. Hai idea di cosa succede qui dentro senza fagioli?'],['Bulldozer','Volano le sedie. Supermercato Riva, tre casse. Svelto.']],
   steps:[{entra:SUPER,text:'Entra al Supermercato Riva'},prendi(SUPER,[[12,3],[13,-8],[18,9]],'Prendi le tre casse di fagioli'),BACK('Riporta i fagioli da Bud',200),usa('relax',BUD,'Siediti e mangiane un piatto')],end:[['Bulldozer','Pulisci il piatto col pane. Così. Adesso sei dei nostri.']]}]},

 {id:'e_disco',luogo:DISCO,name:'Ivan',color:'#ff4fa0',skin:'security_male_01',at:dentro(DISCO,6,3),role:'Buttafuori · Disco Club',jobs:[
  {title:'La DJ è bloccata',reward:3100,intro:[['Ivan','Pista piena, consolle vuota. La DJ è all\'Hotel de la Croisette, senza taxi.'],['Ivan','Io metto un disco di mia madre. Ha tre canzoni. Muoviti.']],
   steps:[vip(CROISETTE,[12,-5],'female_adult_15','DJ Nova',[['DJ Nova','Finalmente! Prendi la borsa dei dischi. Piano, piano!']],'Trova DJ Nova in hotel'),porta(DISCO,'DJ Nova','Portala al Disco Club',{entro:240}),usa('ballo',DISCO,'Scalda la pista: balla')],end:[['Ivan','Sentito che boato? Ti ho visto ballare. Non lo dico a nessuno.']]},
  {title:'Foto rubate',reward:2600,intro:[['Ivan','Un tizio fotografa i clienti e poi chiede soldi per cancellare le foto.'],['Ivan','È appena uscito di corsa. Io con queste scarpe non corro.']],
   steps:[{snatch:fuori(DISCO,-48),skin:'male_adult_12',who:'Fotografo',text:'Prendi la macchina fotografica'},LOSE,BACK('Riporta tutto a Ivan')],end:[['Ivan','Cancellate. Tranne una: ci sono io, di profilo. Ottimo profilo.']]}]},

 {id:'e_massaggi',luogo:MASSAGGI,name:'Signora Lin',color:'#ff8a6a',skin:'female_adult_13',at:dentro(MASSAGGI,2.4,-1),role:'Centro Massaggi',jobs:[
  {title:'Olio di tè verde',reward:1900,intro:[['Signora Lin','L\'olio buono arriva con la nave. La nave è arrivata, l\'olio no.'],['Signora Lin','Una cassa piccola, al porto. Profuma: la trovi anche a occhi chiusi.']],
   steps:[{take:[[14,-320]],text:'Trova la cassa al porto'},BACK('Riporta l\'olio alla signora Lin')],end:[['Signora Lin','Questo è quello vero. Le sue spalle sono di pietra, lo sa?']]},
  {title:'La schiena del sindaco',reward:2100,intro:[['Signora Lin','Il sindaco ha prenotato per le cinque. Alle cinque. Mai arrivato una volta in orario.'],['Signora Lin','Oggi lo vai a prendere tu.']],
   steps:[vip(COMUNE,[6,3],'business_male_03','Sindaco Marini',[['Sindaco Marini','La signora Lin? Oddio, è oggi! Andiamo, quella donna mi fa paura.']],'Prendi il sindaco in municipio'),porta(MASSAGGI,'Sindaco Marini','Portalo al centro massaggi',{entro:210})],end:[['Signora Lin','Dorme già. Ha detto la parola «bilancio» due volte nel sonno.']]}]},

 {id:'e_kfc',luogo:KFC,name:'Kevin',color:'#ff5a5a',skin:'delivery_male_01',at:dentro(KFC,3,-2),role:'KFC',jobs:[
  {title:'Il secchiello volante',reward:2000,intro:[['Kevin','Tre secchielli formato famiglia. Tre famiglie. Un solo motorino, rotto.'],['Kevin','Se arrivano croccanti ci mettono cinque stelle. Quelle buone, non quelle della polizia.']],
   steps:[{race:[davanti('Palazzo Squarciafico'),davanti('Palazzo Raggio'),davanti('Palazzo Sauli')],sec:170,r:14,text:'Consegna i tre secchielli'}],end:[['Kevin','Quindici stelle in tutto! Il capo mi ha sorriso. Credo.']]}]},

 {id:'e_road',luogo:ROAD,name:'Tex',color:'#e0a060',skin:'male_adult_13',at:dentro(ROAD,4,-3),role:'Grigliatore · Roadhouse',jobs:[
  {title:'La salsa segreta',reward:2700,intro:[['Tex','La ricetta della mia salsa è sparita dalla cucina. Tre generazioni di segreto!'],['Tex','Il lavapiatti si è licenziato stamattina. Coincidenza? In questo mestiere non esistono.']],
   steps:[{snatch:fuori(ROAD,44),skin:'male_adult_18',who:'Ex lavapiatti',text:'Riprendi la ricetta'},LOSE,BACK('Riporta la ricetta a Tex')],end:[['Tex','L\'ha letta? No? Bravo. Due sanno la ricetta: io e il nonno. E il nonno è sordo.']]},
  {title:'La griglia non aspetta',reward:2400,intro:[['Tex','Stasera arriva una squadra di rugby. Quindici persone. Ognuna mangia per tre.'],['Tex','La carne è al supermercato, la carbonella pure. Le bistecche devono arrivare fredde, tu no: corri.']],
   steps:[{entra:SUPER,text:'Entra al Supermercato Riva'},prendi(SUPER,[[11,6],[15,-3],[19,5]],'Prendi carne e carbonella'),{go:davanti(ROAD),r:12,intatto:15,entro:170,text:'Porta tutto al Roadhouse senza urti'},BACK('Consegna la spesa a Tex'),usa('store',ROAD,'Ordina la tua bistecca al banco')],end:[['Tex','Al sangue, come si deve. I rugbisti hanno già chiesto chi sei.']]}]},

 {id:'e_ristoro',luogo:RISTORO,name:'Amalia',color:'#8fc4ff',skin:'female_adult_03',at:dentro(RISTORO,3,3),role:'Chef · Ristorante Riviera',jobs:[
  {title:'Pesce freschissimo',reward:3100,intro:[['Amalia','Il peschereccio è al largo e io ho quaranta coperti. Il pesce lo voglio che nuota ancora.'],['Amalia','Prendi una barca, carica le reti e torna. Niente surgelati, io sento la differenza.']],
   steps:[{ride:'boat',text:'Sali su una barca al pontile'},{race:[[190,20],[260,-90],[170,-180]],sec:190,r:18,text:'Recupera le reti al largo'},{go:[38,122],r:26,text:'Torna al pontile'},BACK('Porta il pesce ad Amalia')],end:[['Amalia','Questo orata mi ha guardato male. Perfetta.']]},
  {title:'Il critico',reward:2600,intro:[['Amalia','Atterra oggi un critico famoso. Sorriso di ghiaccio, forchetta d\'oro.'],['Amalia','Portalo qui di buon umore. Non parlare di cucina, non parlare di niente.']],
   steps:[vip(SCALO,[12,-3],'business_male_04','Il critico',[['Il critico','La sua auto profuma di pino. Due stelle. Su dieci.']],'Trova il critico in aeroporto'),porta(RISTORO,'Il critico','Accompagnalo al ristorante senza urti',{intatto:14})],end:[['Amalia','Ha chiesto il bis! E ha pianto sul risotto. Domani siamo sul giornale.']]}]},

 {id:'e_lido',luogo:'Bagno Riviera',name:'Marina',color:'#7fe3e0',skin:'female_adult_02',at:[38,-580],role:'Bagnina · Spiaggia',jobs:[
  {title:'Giro delle boe',reward:2300,intro:[['Marina','I turisti legano di tutto alle boe. Salvagenti, asciugamani, una volta una zia.'],['Marina','Prendi un pedalò e facci un giro. Allena anche le gambe.']],
   steps:[{ride:'boat',tipo:'pedalo',text:'Prendi un pedalò a noleggio'},{race:[[88,-690],[98,-664],[96,-636]],sec:150,r:9,text:'Pulisci le boe pedalando'}],end:[['Marina','Boe pulite e fiato corto. Benvenuto in spiaggia.']]},
  {title:'Vento sulla spiaggia',reward:1600,intro:[['Marina','Una raffica e quattro borse frigo sono partite da sole.'],['Marina','Recuperale prima che i gabbiani imparino ad aprirle.']],
   steps:[{take:mare([[-5,-640],[-8,-612],[-7,-585],[-7,-548]]),entro:120,text:'Recupera le borse sulla spiaggia'},BACK('Torna da Marina')],end:[['Marina','Un gabbiano ha già un gelato in bocca. Uno su quattro, accettabile.']]}]},

 {id:'e_luna',luogo:null,name:'Zoe',color:'#ff9ec4',skin:'female_party_01',at:[13.2,-146],role:'La Mareggiata · Molo',jobs:[
  {title:'Collaudo ufficiale',reward:2200,intro:[['Zoe','Prima dell\'apertura qualcuno deve provare le montagne russe. È la legge.'],['Tu','E se qualcosa non va?'],['Zoe','Per questo mandiamo te e non me.']],
   steps:[{usa:'montagne',dove:[24,-151],text:'Fai un giro su La Mareggiata'},{usa:'ruota',dove:[24.6,-183],text:'Sali anche sulla ruota panoramica'},BACK('Racconta tutto a Zoe')],end:[['Zoe','Hai i capelli dritti. Vuol dire che funziona tutto.']]},
  {title:'Persi in curva',reward:1700,intro:[['Zoe','Ogni sera sotto il giro della morte troviamo un cellulare, un cappello e una scarpa.'],['Zoe','Una. Mai due. Vai a raccogliere, dai.']],
   steps:[{take:[[13,-122],[13,-104],[13,-86]],text:'Raccogli gli oggetti caduti'},BACK('Riporta gli oggetti a Zoe')],end:[['Zoe','Scarpa sinistra, numero quarantatré. Collezione completa.']]}]},

 {id:'e_portieri',luogo:'Palazzo Aurelia',name:'Gaspare',color:'#b9c6d8',skin:'male_adult_19',at:dentro('Palazzo Aurelia',3,0),role:'Portiere · Palazzo Aurelia',jobs:[
  {title:'Posta sbagliata',reward:2000,intro:[['Gaspare','Il postino nuovo ha messo tutto nelle cassette sbagliate. Tutto.'],['Gaspare','Controlla in questi palazzi. Nella mia ho trovato una multa: quella può restare dov\'è.']],
   steps:[{entra:'Palazzo Grimaldi',text:'Controlla Palazzo Grimaldi'},prendi('Palazzo Grimaldi',[[2,-1]],'Prendi le lettere sbagliate'),{entra:'Palazzo Pallavicini',text:'Controlla Palazzo Pallavicini'},prendi('Palazzo Pallavicini',[[2,-1]],'Prendi le lettere sbagliate'),BACK('Riporta la posta a Gaspare')],end:[['Gaspare','Sette cartoline, due bollette e una lettera d\'amore. Quella la consegno io.']]},
  {title:'Trasloco lampo',reward:2500,intro:[['Gaspare','L\'inquilino del quarto si trasferisce a Palazzo Miramare. Oggi. Adesso.'],['Gaspare','Ha un acquario. Con dentro un pesce. Il pesce si chiama Ermanno. Vai piano.']],
   steps:[prendi('Palazzo Aurelia',[[5,1]],'Prendi l\'acquario di Ermanno'),{go:davanti('Palazzo Miramare'),r:12,intatto:6,entro:260,text:'Porta Ermanno a Palazzo Miramare senza urti'},{entra:'Palazzo Miramare',text:'Lascia l\'acquario nell\'androne'}],end:[['Gaspare','Ermanno sta bene. Dicono che nuota al contrario, ma lo faceva anche prima.']]}]}
]
EDIFICI.forEach(g=>g.edificio=true)
/** mini-riepilogo: quanti edifici hanno già avuto il tuo aiuto */
export const aiutati=data=>EDIFICI.filter(g=>(data.work?.[g.id]||0)>0).length
/** la cerimonia si sblocca quando hai aiutato tutti almeno una volta */
export const finale=(g,data)=>!!g.finale&&!data.chiave&&aiutati(data)===EDIFICI.length
