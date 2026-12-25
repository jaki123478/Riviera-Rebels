// La storia di Riva Nova: missioni con personaggi, dialoghi e obiettivi. Solo logica, niente grafica.
import {places,cr,insideShop} from './town.js'
import {near} from './solid.js'
import {giveArm} from './arms.js'
import {at as inRoom} from './rooms.js'
import {EDIFICI} from './incarichi.js'
import {GIVERS,known,job,wanted} from './givers.js'
import {veicolo} from './bottino.js'
const D=124
const VERA='business_female_01',NICO='male_adult_12',CONTI='business_male_02',ALMA='business_female_02',FERRI='business_male_07'
const VERA_AT=[-136.8,-143],HOME_AT=[-12.8,180],FERRI_AT=[-3*D+12.8,-174],PIER=[12.8,108]
const GANG=['male_adult_01','male_adult_06','male_adult_14','male_adult_17','male_adult_08']
// passi: go = raggiungi, steal = ruba un'auto, bring = portala (hp minimo), foes = elimina, rob = rapina, lose = semina la polizia, race = a tempo, fate = scelta finale,
// auto = recupera quel veicolo parcheggiato, fuga = ferma chi scappa in auto e prendigliela, segui = pedina un'auto senza farti vedere,
// own = compra la casa, ride = sali su moto o barca, wanted = arriva la polizia con tante stelle, survive = resisti tot secondi
export const STORY=[
 {title:'Benvenuto a Riva Nova',who:'Vera',skin:VERA,at:[-136.8,-143],reward:900,
  intro:[['Vera','Tu devi essere il nuovo. Io sono Vera: in questa città le cose che contano passano da me.'],['Tu','Mi hanno detto che hai lavoro.'],['Vera','Porta questo pacco al Garage 73. Non aprirlo e non farti fermare.']],
  steps:[{go:[-3*D-5,43],text:'Porta il pacco al Garage 73'}],end:[['Vera','Puntuale. Mi piace. Tieni il telefono acceso.']]},
 {title:'Auto su ordinazione',who:'Nico',skin:NICO,at:[-384.8,55],reward:1700,
  intro:[['Nico','Ehi, Vera dice che sai guidare. Io sono Nico, il garage è mio.'],['Nico','Un cliente vuole un\'auto. Una qualsiasi, basta che non sia la tua… e che arrivi intera.']],
  steps:[{steal:true,text:'Ruba un\'auto dal traffico'},{lose:true,text:'Semina la polizia'},{bring:[-3*D-5,43],hp:45,text:'Porta l\'auto al Garage 73 senza sfasciarla'}],end:[['Nico','Guarda che gioiello! Tu e io faremo affari.']]},
 {title:'Debiti',who:'Vera',skin:VERA,at:[-136.8,-143],reward:2200,gun:'mp5',
  intro:[['Vera','Tre uomini di Conti mi devono dei soldi e hanno smesso di rispondere.'],['Vera','Sono alle Torri del Sole. Prova a parlarci… ma porta la pistola.']],
  steps:[{go:[-D,-2*D-50],r:42,text:'Raggiungi gli uomini di Conti'},{foes:3,at:[-D-12.8,-2*D-50],say:[['Uomo di Conti','Vera ha mandato un ragazzino? Fatelo fuori!']],text:'Elimina gli uomini di Conti'},{lose:true,text:'Semina la polizia'}],end:[['Vera','Ho sentito gli spari da qui. Prendi questo MP5, ti servirà.']]},
 {title:'Contro il tempo',who:'Nico',skin:NICO,at:[-384.8,55],reward:2600,
  intro:[['Nico','Tre consegne, un orologio solo. Se arrivi tardi salta tutto.'],['Nico','Taglia dove vuoi, ma muoviti!']],
  steps:[{race:[[-3*D,-D-4],[-D,-D+20],[-D,D+40]],sec:105,text:'Fai le tre consegne in tempo'}],end:[['Nico','Hai ancora due ruote attaccate? Incredibile.']]},
 {title:'Armeria Faro',who:'Vera',skin:VERA,at:[-136.8,-143],reward:3000,gun:'pompa',
  intro:[['Vera','L\'armeria sulla Seconda è di Conti. Voglio che capisca che non è più intoccabile.'],['Vera','Entra, svuota la cassa, sparisci.']],
  steps:[{rob:6,text:'Rapina l\'Armeria Faro'},{lose:true,text:'Semina la polizia'}],end:[['Vera','Conti è furioso. Ottimo. Questo fucile era suo: ora è tuo.']]},
 {title:'Agguato al Club Aurora',who:'Nico',skin:NICO,at:[-384.8,55],reward:3800,gun:'ak',
  intro:[['Nico','Brutte notizie: Conti ha mandato i suoi al club di Vera.'],['Nico','Vai, io ti raggiungo. Fidati.']],
  steps:[{go:[-6*D,130],r:45,text:'Corri al Club Aurora'},{foes:3,at:[-6*D-12.8,135],text:'Difendi il club'},{foes:4,at:[-6*D+12.8,150],say:[['Uomo di Conti','Ce n\'è un altro! Nico aveva ragione, è venuto da solo!']],text:'Respingi la seconda ondata'},{lose:true,text:'Semina la polizia'}],end:[['Vera','«Nico aveva ragione»? Hanno detto proprio così? …Lascia fare a me.']]},
 {title:'Il colpo alla Banca Nazionale',who:'Vera',skin:VERA,at:[-136.8,-143],reward:9000,
  intro:[['Vera','È il momento. Il caveau della Banca Nazionale, stasera.'],['Vera','Tieni il cassiere sotto tiro finché il borsone è pieno. Tre stelle garantite: preparati una seconda auto.']],
  steps:[{rob:5,text:'Rapina la Banca Nazionale'},{lose:true,text:'Semina la polizia (cambia auto!)'},{go:[-6*D-5,153],text:'Vai al rifugio: Club Aurora'}],end:[['Vera','Ce l\'hai fatta. Ma Conti sapeva tutto in anticipo. Uno di noi parla.']]},
 {title:'Il traditore',who:'Vera',skin:VERA,at:[-136.8,-143],reward:12000,
  intro:[['Vera','È Nico. Ha venduto tutti e due a Conti.'],['Vera','Si vedono sul lungomare, a nord. Chiudi questa storia come credi giusto.']],
  steps:[{go:[4,-3*D-40],r:45,text:'Raggiungi il lungomare nord'},{foes:5,at:[12.8,-3*D-40],boss:true,say:[['Conti','Peccato, ragazzo. Avresti fatto carriera con me.']],text:'Elimina Conti e i suoi'},{fate:[12.8,-3*D-26],say:[['Nico','Aspetta! Mi avrebbe ammazzato! Ti prego…']],text:'Decidi tu: spara a Nico oppure vattene'},{lose:true,text:'Semina la polizia'}],
  end:[['Vera','È finita. Riva Nova adesso è nostra.']]},

 // CAPITOLO 2 · Acque profonde
 {title:'Casa nuova',chapter:'Capitolo 2 · Acque profonde',who:'Vera',skin:VERA,at:VERA_AT,reward:2500,
  intro:d=>[['Vera',d.ending==='perdono'?'Hai lasciato andare Nico. Spero che non dovremo pentircene.':'Nico non parlerà più. Ma Conti aveva una famiglia, e la famiglia non dimentica.'],['Vera','Ti serve un posto sicuro. C\'è un attico sul lungomare, davanti al pontile: letto, armadio e garage.'],['Tu','E i vicini?'],['Vera','I vicini sono il mare.']],
  steps:[{own:'loft',text:'Compra l\'Attico Belvedere'}],end:[['Vera','Adesso hai un indirizzo. Attento a chi lo dai.']]},
 {title:'Due ruote',who:'Vera',skin:VERA,at:HOME_AT,reward:3200,
  intro:[['Vera','Bella vista. Senti qua: qualcuno sta svuotando i nostri depositi di notte.'],['Vera','Prendi una moto: in auto non arrivi in tempo. Tre posti, un giro solo.']],
  steps:[{ride:'moto',text:'Sali su una moto'},{lose:true,text:'Semina la polizia'},{race:[[-D,D+40],[-2*D,-D+20],[-4*D,D-30]],sec:120,text:'Controlla i depositi in tempo'}],end:[['Tu','Vuoti. Tutti e tre. E su ogni porta c\'è una C dipinta di rosso.'],['Vera','C come Conti. Ma Conti è morto…']]},
 {title:'La figlia di Conti',who:'Alma',skin:ALMA,at:PIER,reward:4200,
  intro:[['Alma','Non sparare. Sono Alma Conti. Sì, quella Conti.'],['Tu','Tuo padre ha provato ad ammazzarmi.'],['Alma','Mio padre obbediva a qualcuno. Le prove sono in tre boe, al largo. Se le vuoi, prendi una barca.']],
  steps:[{ride:'boat',text:'Sali su una barca al pontile'},{race:[[150,40],[250,190],[120,300]],sec:170,r:16,text:'Recupera le boe prima della guardia costiera'},{go:[38,122],r:26,text:'Torna al pontile'}],end:[['Alma','Bonifici, date, targhe. C\'è un nome su ogni foglio: Ferri. Il commissario.']]},
 {title:'Il commissario',who:'Ferri',skin:FERRI,at:FERRI_AT,reward:4800,gun:'ak',
  intro:[['Ferri','Commissario Ferri. So chi sei, so dove dormi, e so cosa hai pescato stamattina.'],['Ferri','Ridammi quei fogli e per la polizia di Riva Nova non esisti più.'],['Tu','E se dico di no?'],['Ferri','Allora esisti. Moltissimo.']],
  steps:[{wanted:3,text:'Scappa!'},{lose:true,text:'Semina la polizia: occhio ai posti di blocco'},{go:[-17.3-3,190.8],r:7,text:'Rifugiati nel tuo attico'}],end:[['Alma','Ti ha messo contro tutta la questura. Vuol dire che ha paura.']]},
 {title:'Testimone',who:'Alma',skin:ALMA,at:HOME_AT,reward:5600,
  intro:d=>[['Alma',d.ending==='perdono'?'C\'è un testimone. Lo conosci: Nico. Si nasconde a Borgo Pineta, e gli uomini di Ferri lo hanno trovato.':'C\'è un testimone: il contabile di mio padre. Si nasconde a Borgo Pineta, e gli uomini di Ferri lo hanno trovato.'],['Alma','Fuori città, oltre il passo. Corri.']],
  steps:[{go:[-1200,84],r:48,text:'Raggiungi Borgo Pineta'},{foes:4,at:[-1206,92],say:[['Uomo di Ferri','Il commissario non vuole testimoni!']],text:'Salva il testimone'},{steal:true,any:true,text:'Prendi un veicolo'},{go:[-3*D-5,43],text:'Portalo al sicuro al Garage 73'}],
  end:d=>[[d.ending==='perdono'?'Nico':'Contabile',d.ending==='perdono'?'Mi hai salvato due volte. Dirò tutto, stavolta sul serio.':'Trent\'anni di conti, tutti nella mia testa. Dirò tutto.']]},
 {title:'Cielo rosso',who:'Vera',skin:VERA,at:VERA_AT,reward:7000,gun:'pompa',
  intro:[['Vera','Ferri ha firmato un mandato a tuo nome. Elicottero, squadre speciali, tutto.'],['Vera','Tienili occupati per un minuto: intanto Alma entra nel suo ufficio.'],['Tu','Un minuto. Facile a dirsi.']],
  steps:[{wanted:5,text:'Attira la polizia'},{survive:60,text:'Resisti mentre Alma cerca le prove'},{lose:true,text:'Semina l\'elicottero'}],end:[['Alma','Presa. Una cassetta di sicurezza alla Banca Nazionale. Indovina di chi.']]},
 {title:'La cassetta 113',who:'Alma',skin:ALMA,at:HOME_AT,reward:12000,
  intro:[['Alma','Dentro la cassetta 113 c\'è il registro. Con quello Ferri è finito.'],['Tu','Ci sono già stato, in quella banca. Non mi hanno lasciato un bel ricordo.'],['Alma','Allora sai dov\'è il caveau.']],
  steps:[{rob:5,text:'Svuota la cassetta alla Banca Nazionale'},{lose:true,text:'Semina la polizia'},{go:[13,118],r:14,text:'Porta il registro al pontile'}],end:[['Alma','C\'è tutto. Stanotte Ferri scappa per mare. Noi arriviamo prima.']]},
 {title:'Alba su Riva Nova',who:'Alma',skin:ALMA,at:PIER,reward:20000,credits:true,
  intro:[['Alma','È sul lungomare sud, con quel che resta dei suoi uomini.'],['Vera','Sono in linea anch\'io. Finiamola, tutti e tre.'],['Tu','Dopo stanotte voglio dormire una settimana.']],
  steps:[{go:[6,4*D-30],r:48,text:'Raggiungi il lungomare sud'},{foes:4,at:[12.8,4*D-34],say:[['Ferri','Io SONO la legge in questa città!']],text:'Ferma la scorta di Ferri'},{foes:3,at:[-12.8,4*D-20],text:'Ferma gli ultimi uomini'},{fate:[12.8,4*D-16],who:'Ferri',skin:FERRI,key:'finale',bad:'vendetta',good:'giustizia',say:[['Ferri','Va bene… va bene! Ho dei soldi. Ho dei nomi!']],yes:[['Tu','I nomi li abbiamo già.']],no:[['Tu','Il registro è già in Procura. Buona fortuna, commissario.']],text:'Decidi tu: spara a Ferri oppure lascialo alla giustizia'},{lose:true,text:'Semina la polizia'},{go:[13,118],r:14,text:'Torna al pontile, all\'alba'}],
  end:d=>[['Alma',d.finale==='giustizia'?'Ferri ha confessato tutto. Per la prima volta in questa città ha vinto la legge.':'Nessuno piangerà Ferri. Ma d\'ora in poi ricordati chi volevi essere.'],['Vera','E adesso?'],['Tu','Adesso si guida.']]}
]
/** Finita la storia Vera offre contratti sempre nuovi */
export function contract(n){
 const c=-D*(1+n*3%5),r=D*((n*5)%8-4),b={title:'Contratto '+(n+1),who:'Vera',skin:VERA,at:STORY[0].at,reward:1500+Math.min(12,n)*250,intro:[['Vera',['Ho un altro lavoro per te.','Sempre in forma? Bene.','Mi serve una mano veloce.'][n%3]]],end:[['Vera','Come sempre, impeccabile.']]}
 b.steps=n%3===0?[{go:[c,r-40],r:42,text:'Raggiungi la banda rivale'},{foes:3+Math.min(3,n>>1),at:[c-12.8,r-40],text:'Elimina la banda'},{lose:true,text:'Semina la polizia'}]
  :n%3===1?[{steal:true,text:'Ruba un\'auto'},{lose:true,text:'Semina la polizia'},{bring:[-3*D-5,43],hp:45,text:'Portala al Garage 73'}]
  :[{race:[[c,r+40],[0,r-30],[-3*D,-40]],sec:125,text:'Fai le consegne in tempo'}]
 return b
}
export const mission=data=>STORY[data.story]||contract(data.story-STORY.length)
/** chi ha un incarico negli edifici: fermo al suo posto, ci parli tu quando vuoi */
const PALAZZI=EDIFICI.map(g=>({id:g.id,letter:'!',color:g.color,x:g.at[0],z:g.at[1],skin:g.skin,name:g.name+' · '+g.role,edificio:true,dove:insideShop(...g.at)}))
const posto=n=>places.findIndex(p=>p.name===n)
/** meta di un passo dentro un edificio: la porta finché sei fuori, il punto esatto quando sei dentro */
const meta=(s,pi,x,z,name)=>{const p=places[pi];if(p?.room&&s.inside!==pi)[x,z]=porta(s,p);s.goal={x,z,name}}
/** in auto la meta è davanti all'edificio, a piedi è la porta vera */
const porta=(s,p)=>s.parked&&Math.hypot(s.x-p.x,s.z-p.z)<90?inRoom(p,.8,p.room.porta||0):[p.x,p.z]
/** l'ospite che accompagni prende il posto del partner, che ti aspetta e poi torna */
function accogli(s,q,o,c){s.actors.splice(s.actors.indexOf(o),1);if(s.mate&&!s.mate.ospite)q.partner=s.mate;s.mate={name:c.who,skin:c.skin,x:o.x,z:o.z,a:o.a,walk:0,fire:0,reload:1,down:0,hp:3,stuck:0,far:0,mode:'follow',riding:false,ospite:true}}
function congeda(s,q,saluta){const m=s.mate;if(!m?.ospite)return;if(saluta)s.actors.push({x:m.x,z:m.z,a:m.a,walk:0,down:0,hp:3,fire:0,reload:1,skin:m.skin,safe:true,saluta:true});const p=q.partner;s.mate=p||null;q.partner=null;if(p){const d=places[s.inside];Object.assign(p,{x:d?d.x:s.x,z:d?d.z:s.z,riding:false,stuck:0,far:0,mode:'follow'})}}
/** giri che contano solo quando sono finiti */
const GIRI=['montagne','ruota','giostra','funivia']
const talk=(s,lines,data)=>{if(typeof lines==='function')lines=lines(data||{});for(const [who,text] of lines||[])s.lines.push({who,text,t:1.6+text.length*.055})}
const actor=(s,o)=>{const a={x:0,z:0,a:0,walk:0,down:0,hp:3,fire:0,reload:1+s.actors.length*.35,...o};if(!o.fermo)for(let k=0;k<20&&near(a.x,a.z,.45,'foot').length;k++)a.z+=1;s.actors.push(a);return a}
/** Missione fallita: si ricomincia parlando di nuovo con chi l'ha data */
export function failStory(s,why='MISSIONE FALLITA'){
 if(!s.story)return
 const q=s.story;libera(q);congeda(s,q)
 // si può riprovare subito, dall'ultimo punto in cui avevi il mezzo giusto
 if(q.i>=0&&q.punti){let i=q.i;const st=q.m.steps[i];if(st.bring||st.lose||st.porta||st.race&&st.car)while(i>0&&!(q.m.steps[i].vip&&q.m.steps[i].incontra||q.m.steps[i].auto||q.m.steps[i].want||q.m.steps[i].fuga||q.m.steps[i].steal))i--
  s.ripeti={m:q.m,i:Math.max(0,i),da:q.punti[Math.max(0,i)],t:16,why}}
 s.story=s.goal=s.items=null;s.task='';s.timer=0;s.lines=[];s.actors=[];s.wait=true;s.tell(why,3)
}
/** l'auto che scappava o che pedinavi torna una del traffico qualsiasi */
const libera=q=>{const t=q.car;if(t?.fugge||t?.fermo){t.v=t.passo;t.fugge=t.fermo=false}}
const punto=s=>({x:s.x,z:s.z,a:s.a,ride:s.ride||null,spec:s.spec,hp:s.carHp,fuel:s.fuel,parked:s.parked?{...s.parked}:null})
/** Riprova la missione appena fallita dall'ultimo passo utile, con salute piena e senza polizia */
export function riprova(s,data){
 const r=s.ripeti;s.ripeti=null;if(!r||s.story||s.jail)return false
 s.clearWanted?.('');s.actors=[];s.lines=[];s.hp=100;s.act=null;s.doorAnim=null;s.wait=false
 const d=r.da;Object.assign(s,{x:d.x,z:d.z,a:d.a,look:d.a,v:0,vx:0,turn:0,spin:0,ride:d.ride,spec:d.spec,carHp:Math.max(60,d.hp??100),fuel:Math.max(30,d.fuel??60),burn:0,bent:0,parked:d.parked?{...d.parked}:null,inside:-1,jump:0,up:0})
 s.story={m:r.m,i:r.i-1,punti:[]};s.tell(r.m.title.toUpperCase(),2.4);s.fx('go');next(s,data);return true
}
function next(s,data,store){
 s.did=s.usato=null;s.scattata=false;for(const o of s.actors)if(o.home){[o.x,o.z]=o.home;o.home=null;o.sit=o.glass=false}
 const q=s.story,m=q.m,st=m.steps[++q.i];q.made=false;q.mezzo=undefined;s.goal=null;s.timer=0;q.scade=st?.entro
 if(!st||!(st.want||st.fuga))libera(q)
 if(st){(q.punti??=[])[q.i]=punto(s);talk(s,st.say,data);if(q.i)s.fx('lap');return}
 const intatta=q.intatta?Math.round(m.reward*.15/10)*10:0;data.credits+=m.reward+intatta;if(m.gun)giveArm(data.arms,m.gun)
 if(m.giver){data.work??={};data.work[m.giver]=(data.work[m.giver]||0)+1;if(m.chiave)data.chiave=1;s.calling=35}else data.story++
 s.story=null;s.task='';s.wait=true;congeda(s,q,true);s.actors=s.actors.filter(a=>a.down>0||a.saluta);talk(s,m.end,data);if(m.credits)s.credits=true
 s.done1={title:m.title,reward:m.reward+intatta,t:5,sec:Math.round(q.sec||0),intatta};s.fx('finish');store?.()
}
/** Un passo della storia. data.story = missione a cui sei arrivato */
export function storyStep(s,data,dt,store){
 data.story??=0
 if(s.done1&&(s.done1.t-=dt)<=0)s.done1=null
 if(s.ripeti&&!(s.dead>0)&&(s.ripeti.t-=dt)<=0)s.ripeti=null
 if(s.story)s.story.sec=(s.story.sec||0)+dt
 if(s.lines.length&&(s.lines[0].t-=dt)<=0)s.lines.shift()
 const q=s.story
 if(!q){
  // la storia principale e tutti quelli che hanno lavoro per te: si parla con il più vicino
  const main=mission(data),off=l=>Math.hypot(s.x-l.x,s.z-l.z)
  s.leads=[{id:'main',letter:main.who[0],color:'#ffd23e',x:main.at[0],z:main.at[1],skin:main.skin,name:main.who+' · '+main.title},...GIVERS.filter(g=>known(data,g.id)).map(g=>({id:g.id,letter:g.letter,color:g.color,x:g.at[0],z:g.at[1],skin:g.skin,name:g.name+' · '+g.role})),...PALAZZI]
  s.lead=s.leads[0]
  const here=s.leads.reduce((b,l)=>off(l)<off(b)?l:b),d=off(here)
  s.offerta=null;s.actors=s.actors.filter(a=>!(a.saluta&&off(a)>38)&&(!a.contact||s.leads.some(l=>l.id===a.lead&&l.skin===a.skin&&off(l)<90)))
  for(const l of s.leads)if(off(l)<(l.edificio?48:85)&&!s.actors.some(a=>a.lead===l.id))actor(s,{contact:true,safe:true,lead:l.id,letter:l.letter,color:l.color,skin:l.skin,x:l.x,z:l.z,fermo:l.edificio})
  // chi ti dà lavoro ti chiama quando passi vicino
  if(d>60)s.hailed=null
  else if(d<(here.edificio?11:24)&&d>4&&here.id!=='main'&&(!here.edificio||here.dove===s.inside)&&s.hailed!==here.id&&!s.stars&&!s.lines.length&&!s.wait){s.hailed=here.id;const n=(data.work?.[here.id]||0);s.lines.push({who:here.name.split(' · ')[0],text:here.edificio?['Mi scusi! Proprio lei. Avrei bisogno di una mano.','Eccola di nuovo! Ho un altro problema.','Ha un minuto? È una cosa delicata.'][n%3]:['Ehi, tu! Vieni un attimo, ho un lavoro.','Guarda chi si vede! Ho qualcosa per te.','Ehi! Fermati, si guadagna bene oggi.'][n%3],t:3.2})}
  if(d>9)s.wait=false
  const parla=s.accetta;s.accetta=false
  if(here.edificio&&d<2.7&&s.parked&&!s.job&&!s.act&&!s.stars){const g=EDIFICI.find(g=>g.id===here.id);s.offerta={name:g.name,title:job(g,data).title}}
  if(d<3.4&&s.parked&&(here.edificio?parla:!s.wait)&&!s.job&&!(s.armed>0)){
   if(s.stars)return void(s.ttl>0||s.tell('PRIMA SEMINA LA POLIZIA',2))
   const m=here.id==='main'?main:job(GIVERS.find(g=>g.id===here.id)||EDIFICI.find(g=>g.id===here.id),data)
   s.ripeti=null;s.story={m,i:-1};s.lines=[];talk(s,m.intro,data);s.tell(m.chapter?m.chapter.toUpperCase():m.title.toUpperCase(),3.5);s.fx('go');next(s,data)
  }
  return
 }
 const st=q.m.steps[q.i];s.lead=s.leads=s.offerta=null;s.task=st.text
 if(st.entro){q.scade-=dt;s.timer=Math.max(.01,q.scade);if(q.scade<=0)return failStory(s,'TEMPO SCADUTO')}
 if(st.intatto&&!s.parked){
  // carico fragile: contano solo i danni presi da quando sei salito su questo mezzo
  const mezzo=s.ride||'mia';if(q.mezzo!==mezzo){q.mezzo=mezzo;q.hp0=s.carHp}
  const persi=Math.max(0,q.hp0-s.carHp);s.task=st.text+' · intatto al '+Math.max(0,100-Math.round(persi/st.intatto*100))+'%';if(persi>st.intatto)return failStory(s,'CARICO ROVINATO')
 }
 const at=([x,z],r=9)=>{s.goal={x,z,name:st.text};return Math.hypot(s.x-x,s.z-z)<r}
 if(st.go){if(at(st.go,st.r)&&(st.r>20||!s.lines.length||s.inside>=0||Math.abs(s.v)<9))next(s,data,store)}
 else if(st.back&&q.m.edificio){const [x,z]=q.m.at,pi=insideShop(x,z);meta(s,pi,x,z,st.text);if(s.parked&&s.inside===pi&&Math.hypot(s.x-x,s.z-z)<3.4&&!s.stars)next(s,data,store)}
 else if(st.entra){const pi=posto(st.entra),p=places[pi];meta(s,pi,...porta(s,p),st.text);if(s.inside===pi&&s.parked)next(s,data,store)}
 else if(st.incontra){
  const c=st.incontra,pi=insideShop(...c.at);if(!q.made){q.made=true;q.tizio=actor(s,{contact:true,safe:true,lead:'tizio',fermo:true,skin:c.skin,x:c.at[0],z:c.at[1]})}
  const o=q.tizio,d=Math.hypot(s.x-o.x,s.z-o.z);meta(s,pi,o.x,o.z,st.text);if(o.down>0)return failStory(s,'NON DOVEVI FARLO')
  if(d<7)o.a=Math.atan2(s.x-o.x,o.z-s.z)
  if(d<2.9&&s.parked){s.lines=[];talk(s,c.dice,data);if(st.vip)accogli(s,q,o,c);else{o.contact=false;o.saluta=true}next(s,data,store)}
 }else if(st.porta){
  const pi=posto(st.porta),p=places[pi],m=s.mate;if(!m?.ospite)return failStory(s,(st.vip||'').toUpperCase()+' NON È PIÙ CON TE')
  meta(s,pi,...porta(s,p),st.text)
  if(s.inside===pi&&s.parked&&!m.riding&&Math.hypot(m.x-s.x,m.z-s.z)<(insideShop(m.x,m.z)===pi?7:2.2)){congeda(s,q,true);next(s,data,store)}
 }else if(st.usa){
  // usa davvero quel servizio: il punto più vicino quando sei dentro
  const pi=st.room?posto(st.room):-1,p=places[pi]
  if(p){const g=p.room.spots.filter(o=>o.act===st.usa).map(o=>inRoom(p,o.d,o.w)).reduce((b,o)=>!b||Math.hypot(o[0]-s.x,o[1]-s.z)<Math.hypot(b[0]-s.x,b[1]-s.z)?o:b,null);meta(s,pi,...g,st.text)}else s.goal={x:st.dove[0],z:st.dove[1],name:st.text}
  const u=s.usato;if(u){if(u.act!==st.usa||p&&u.inside!==pi)s.usato=null;else if(!GIRI.includes(u.act)||!s.act)next(s,data,store)}
 }else if(st.resta){
  if(!q.made){q.made=true;q.left=st.sec;q.qui=st.resta==='qui'?[s.x,s.z]:st.resta}
  const [x,z]=q.qui;meta(s,insideShop(x,z),x,z,st.text);if(Math.hypot(s.x-x,s.z-z)<(st.r||8)&&s.parked){q.left-=dt;s.timer=Math.max(.01,q.left);if(q.left<=0)next(s,data,store)}else s.task=st.text+' · torna al tuo posto'
 }else if(st.foto){
  // la foto vale se sei abbastanza vicino e stai inquadrando la cosa giusta
  const p=typeof st.foto==='string'?places[posto(st.foto)]:null,[x,z]=p?[p.x,p.z]:st.foto,cx=p?(p.x0+p.x1)/2:x,cz=p?(p.z0+p.z1)/2:z,d=Math.hypot(s.x-x,s.z-z);s.goal={x,z,name:st.text};if(d<(st.r||34))s.task=st.text+' · telefono, Fotocamera, Scatta'
  if(s.scattata){s.scattata=false;const k=Math.atan2(cx-s.x,s.z-cz)-(s.parked?s.look??s.a:s.a);if(d>(st.r||34))s.tell('TROPPO LONTANO · AVVICINATI',2.4);else if(Math.cos(k)<.6)s.tell('NON È INQUADRATO · GIRATI VERSO L\'EDIFICIO',2.6);else next(s,data,store)}
 }else if(st.back){if(at([q.m.at[0],q.m.at[1]],s.parked?5:12)&&(s.parked||Math.abs(s.v)<5)&&!s.stars)next(s,data,store)}
 else if(st.do){
  // qualcosa da fare in un posto: allenarsi, sedersi, brindare, dormire
  const pi=places.findIndex(p=>p.name===st.room),p=places[pi],spots=p.room.spots.filter(o=>o.act===st.do&&(!st.move||o.move===st.move)).map(o=>inRoom(p,o.d,o.w)),g=spots.reduce((b,o)=>!b||Math.hypot(o[0]-s.x,o[1]-s.z)<Math.hypot(b[0]-s.x,b[1]-s.z)?o:b,null)
  s.goal=s.inside===pi?{x:g[0],z:g[1],name:st.text}:{x:p.x,z:p.z,name:st.text}
  // chi ti ospita si siede in poltrona con te e brinda al tuo fianco
  const host=s.actors.find(o=>o.lead===q.m.giver&&q.m.giver),k=s.act?.kind
  if(host&&p.type==='suite'){
   if(k==='relax'||k==='toast'){
    if(!host.home){host.home=[host.x,host.z];const i=p.room.items.find(i=>i.m==='modern_arm_chair_01'),bar=p.room.spots.find(o=>o.act==='toast'),[x,z]=k==='relax'?inRoom(p,i.d,i.w):inRoom(p,bar.on[0],bar.on[1]-Math.sign(bar.w)*1.15);Object.assign(host,{x,z,sit:k==='relax',glass:k==='toast'});if(host.sit)host.a=i.f==='+'?Math.PI:0}
   }else if(host.home){[host.x,host.z]=host.home;host.home=null;host.sit=host.glass=false}
  }
  if(s.did){const ok=s.did.act===st.do&&s.inside===pi&&(!st.move||s.did.kind===st.move),few=ok&&st.reps&&s.did.reps<st.reps,n=s.did.reps;s.did=null;if(few)s.tell('SOLO '+n+' SU '+st.reps+' · RIPROVA',2.6);else if(ok)next(s,data,store)}
 }else if(st.want){
  if(s.ride&&!s.parked&&st.want.includes(s.ride.kind))return next(s,data,store)
  q.car=wanted(s,st.want,q.car);if(q.car)s.goal={x:q.car.x,z:q.car.z,name:st.text};else s.task=st.text+' · aspetta che passi'
 }else if(st.auto){
  // un veicolo preciso, parcheggiato in un posto preciso
  const [k,x,z,a,c]=st.auto,look=k+'@'+(c|0).toString(16)+'#missione'
  if(!q.made){q.made=true;q.look=veicolo(k,look).look;s.fleet=s.fleet.filter(o=>o.ride.look!==q.look);s.fleet.push({ride:veicolo(k,look),x,z,a,hp:100})}
  if(!s.parked&&s.ride?.look===q.look){if(st.stelle)s.escalate(st.stelle,'AUTO SEGNALATA',true);return next(s,data,store)}
  const o=s.fleet.find(o=>o.ride.look===q.look);if(!o)return failStory(s,'IL VEICOLO È ANDATO PERSO')
  s.goal={x:o.x,z:o.z,name:st.text}
 }else if(st.fuga){
  // chi guida ti ha visto e scappa: speronalo, blocca la strada o spara alle gomme finché si ferma
  if(s.ride&&!s.parked&&s.ride.preda){s.ride.preda=false;return next(s,data,store)}
  const t=q.car=q.made?q.car:wanted(s,st.fuga,null);if(!t){s.task=st.text+' · aspetta che passi';return}
  if(!q.made){q.made=true;q.colpi=0;q.eta=null}
  const d=Math.hypot(t.x-s.x,t.z-s.z);s.goal={x:t.x,z:t.z,name:st.text}
  if(!q.eta&&d<38&&!t.free){q.eta=1;t.passo??=t.v;t.fugge=true;t.v=st.vel||24;s.lines=[];talk(s,[[st.who||'Uomo al volante','Chi ti manda?! Non mi prendi!']])}
  if(q.eta&&!t.fermo){
   const giu=!!t.free&&t.free.k==null;if(giu&&!q.urto)q.colpi++;q.urto=giu;q.chiusa=giu?(q.chiusa||0)+dt:0
   s.task=st.text+' · '+Math.max(0,100-Math.round(q.colpi/(st.colpi||3)*100))+'%'
   if(q.colpi>=(st.colpi||3)||q.chiusa>2.4||t.flat||t.ko){t.fermo=true;t.fugge=false;s.fx('lap');s.tell('SI È FERMATO · PRENDI L\'AUTO',2.6)}
   if(d>230||t.gone>0)return failStory(s,'TI È SCAPPATO')
  }else if(t.fermo)s.task='Scendi e prendi l\'auto'
 }else if(st.segui){
  // pedinamento: né troppo vicino né troppo lontano
  const t=q.car=q.made?q.car:wanted(s,st.segui,null);if(!t){s.task=st.text+' · aspetta che passi';return}
  if(!q.made){q.made=true;q.left=st.sec||40;q.visto=0}
  const d=Math.hypot(t.x-s.x,t.z-s.z),ok=d<85;s.goal={x:t.x,z:t.z,name:st.text}
  if(ok)q.preso=true;if(q.preso&&ok){q.left-=dt;s.timer=q.left}
  if(ok&&(d<10||t.free))q.visto+=dt;else q.visto=Math.max(0,q.visto-dt*.4)
  s.task=st.text+' · '+(d<10?'TROPPO VICINO!':d>85?q.preso?'LO STAI PERDENDO':'raggiungila':Math.round(d)+' m')
  if(q.visto>2.4)return failStory(s,'TI HA SCOPERTO')
  if(q.preso&&d>150)return failStory(s,'L\'HAI PERSO')
  if(q.left<=0)next(s,data,store)
 }else if(st.take){
  if(!q.made){q.made=true;q.items=st.take.map(([x,z])=>{if(insideShop(x,z)<0)for(let k=0;k<20&&near(x,z,.4,'foot').length;k++)z+=1;return {x,z}});q.hold=0;s.items=q.items}
  const it=q.items.reduce((b,o)=>!b||Math.hypot(o.x-s.x,o.z-s.z)<Math.hypot(b.x-s.x,b.z-s.z)?o:b,null)
  if(q.m.edificio)meta(s,insideShop(it.x,it.z),it.x,it.z,st.text);else s.goal={x:it.x,z:it.z,name:st.text};if(st.take.length>1)s.task=st.text+' · '+(st.take.length-q.items.length)+'/'+st.take.length
  if(s.parked&&Math.hypot(it.x-s.x,it.z-s.z)<1.9){
   q.hold+=dt;s.timer=0;s.task='Prendi… '+Math.min(99,Math.round(q.hold/1.4*100))+'%'
   if(q.hold>1.4){
    q.hold=0;q.items.splice(q.items.indexOf(it),1);s.fx('cash')
    if(st.alarm&&q.items.length===st.take.length-1)s.accuse?.(st.alarm,'FURTO',true)
    if(!q.items.length){s.items=null;next(s,data,store)}
   }
  }else q.hold=0
 }else if(st.snatch){
  if(!q.made){q.made=true;q.mark=actor(s,{prey:true,skin:st.skin,hp:2,x:st.snatch[0],z:st.snatch[1],bag:true})}
  const o=q.mark,d=Math.hypot(s.x-o.x,s.z-o.z);s.goal={x:o.x,z:o.z,name:st.text}
  if(!q.met&&d<22){q.met=true;s.lines=[];talk(s,[[st.who||'Uomo con la borsa','Ehi! Che vuoi?! Aiuto!']])}
  if(d<(o.down>0||o.hands?2.2:1.5)&&s.parked){o.prey=false;o.bag=false;o.hands=true;q.met=false;s.accuse?.(1,'SCIPPO');return next(s,data,store)}
  if(d>230&&q.met)failStory(s,'TI È SCAPPATO')
 }
 else if(st.steal){if((s.ride||st.any)&&!s.parked)next(s,data,store)}
 else if(st.own){const i=places.findIndex(p=>p.type===st.own);at([places[i].x,places[i].z]);if(data.shops?.includes(i))next(s,data,store)}
 else if(st.ride){
  if(!s.parked&&s.vtype===st.ride&&(!st.tipo||s.ride?.kind===st.tipo))return next(s,data,store)
  let b=null,bd=1e9;for(const f of s.fleet||[])if(f.ride.type===st.ride&&(!st.tipo||f.ride.kind===st.tipo)){const d=Math.hypot(f.x-s.x,f.z-s.z);if(d<bd){bd=d;b=f}}
  if(b)s.goal={x:b.x,z:b.z,name:st.text}
 }else if(st.wanted){s.stars=Math.max(s.stars,st.wanted-1);s.escalate(1,'MANDATO DI CATTURA',true);next(s,data,store)}
 else if(st.survive){
  if(!q.made){q.made=true;q.left=st.survive}
  q.left-=dt;s.timer=q.left;s.stars=Math.max(4,s.stars);s.cool=Math.max(s.cool||0,8);if(q.left<=0)next(s,data,store)
 }
 else if(st.lose){if(!s.stars&&!s.report)next(s,data,store)}
 else if(st.bring){
  if(!s.ride)return failStory(s,'HAI ABBANDONATO L\'AUTO')
  if(s.carHp<st.hp)return failStory(s,'AUTO TROPPO DANNEGGIATA')
  if(at(st.bring)&&!s.parked&&Math.abs(s.v)<4){q.intatta=s.carHp>=90;s.consegnata=s.ride.name||st.text;next(s,data,store)}
 }else if(st.foes){
  if(!q.made){q.made=true;s.actors=s.actors.filter(a=>a.down>0);for(let i=0;i<st.foes;i++){const boss=st.boss&&!i;actor(s,{foe:true,skin:boss?CONTI:GANG[(i+q.i*2)%GANG.length],hp:boss?6:3,gun:boss?'pompa':i%3===2?'mp5':'nove',x:st.at[0]+(i%2?1.3:-.6),z:st.at[1]-6+i*3.4})}}
  const l=s.actors.filter(a=>a.foe&&!(a.down>0));if(!l.length)return next(s,data,store)
  s.goal={x:l[0].x,z:l[0].z,name:st.text};s.task=st.text+' · '+l.length
  if(Math.hypot(s.x-st.at[0],s.z-st.at[1])>190)failStory(s,'TI SEI ALLONTANATO TROPPO')
 }else if(st.rob!=null){
  const p=places[st.rob];if(!q.made){q.made=true;s.lastHeist=null;if(s.robbed)delete s.robbed[st.rob]}
  at([p.x,p.z]);if(s.lastHeist?.shop===st.rob){if(s.lastHeist.full)next(s,data,store);else failStory(s,'COLPO FALLITO · BORSONE MEZZO VUOTO')}
 }else if(st.race){
  if(st.foot&&q.made&&!s.parked)return failStory(s,'A PIEDI, NON IN AUTO')
  if(st.car&&q.made&&!s.ride)return failStory(s,'HAI ABBANDONATO L\'AUTO')
  if(!q.made){q.made=true;q.n=0;q.left=st.sec}
  q.left-=dt;s.timer=q.left;s.task=st.text+' · '+(q.n+1)+'/'+st.race.length
  if(q.left<=0)return failStory(s,'TEMPO SCADUTO')
  if(at(st.race[q.n],st.r||11)){if(++q.n===st.race.length)next(s,data,store);else s.fx('lap')}
 }else if(st.fate){
  if(!q.made){q.made=true;q.nico=actor(s,{skin:st.skin||NICO,hands:true,hp:1,x:st.fate[0],z:st.fate[1]})}
  const d=Math.hypot(s.x-q.nico.x,s.z-q.nico.z);s.goal={x:q.nico.x,z:q.nico.z,name:st.who||'Nico'};if(d<14)q.met=true
  if(q.nico.down>0){data[st.key||'ending']=st.bad||'vendetta';s.lines=[];talk(s,st.yes||[['Tu','Dovevi scegliere meglio, Nico.']]);next(s,data,store)}
  else if(q.met&&d>28){data[st.key||'ending']=st.good||'perdono';s.lines=[];talk(s,st.no||[['Nico','…Grazie. Non mi rivedrai più, te lo giuro.']]);next(s,data,store)}
 }
}
