// La storia di Riva Nova: missioni con personaggi, dialoghi e obiettivi. Solo logica, niente grafica.
import {places,cr} from './town.js'
import {near} from './solid.js'
import {giveArm} from './arms.js'
const D=124
const VERA='business_female_01',NICO='male_adult_12',CONTI='business_male_02'
const GANG=['male_adult_01','male_adult_06','male_adult_14','male_adult_17','male_adult_08']
// passi: go = raggiungi, steal = ruba un'auto, bring = portala (hp minimo), foes = elimina, rob = rapina, lose = semina la polizia, race = a tempo, fate = scelta finale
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
 {title:'Il colpo alla Banca Riviera',who:'Vera',skin:VERA,at:[-136.8,-143],reward:9000,
  intro:[['Vera','È il momento. Il caveau della Banca Riviera, stasera.'],['Vera','Tieni il cassiere sotto tiro finché il borsone è pieno. Tre stelle garantite: preparati una seconda auto.']],
  steps:[{rob:5,text:'Rapina la Banca Riviera'},{lose:true,text:'Semina la polizia (cambia auto!)'},{go:[-6*D-5,153],text:'Vai al rifugio: Club Aurora'}],end:[['Vera','Ce l\'hai fatta. Ma Conti sapeva tutto in anticipo. Uno di noi parla.']]},
 {title:'Il traditore',who:'Vera',skin:VERA,at:[-136.8,-143],reward:12000,
  intro:[['Vera','È Nico. Ha venduto tutti e due a Conti.'],['Vera','Si vedono sul lungomare, a nord. Chiudi questa storia come credi giusto.']],
  steps:[{go:[4,-3*D-40],r:45,text:'Raggiungi il lungomare nord'},{foes:5,at:[12.8,-3*D-40],boss:true,say:[['Conti','Peccato, ragazzo. Avresti fatto carriera con me.']],text:'Elimina Conti e i suoi'},{fate:[12.8,-3*D-26],say:[['Nico','Aspetta! Mi avrebbe ammazzato! Ti prego…']],text:'Decidi tu: spara a Nico oppure vattene'},{lose:true,text:'Semina la polizia'}],
  end:[['Vera','È finita. Riva Nova adesso è nostra.']]}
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
const talk=(s,lines)=>{for(const [who,text] of lines||[])s.lines.push({who,text,t:1.6+text.length*.055})}
const actor=(s,o)=>{const a={x:0,z:0,a:0,walk:0,down:0,hp:3,fire:0,reload:1+s.actors.length*.35,...o};for(let k=0;k<20&&near(a.x,a.z,.45,'foot').length;k++)a.z+=1;s.actors.push(a);return a}
/** Missione fallita: si ricomincia parlando di nuovo con chi l'ha data */
export function failStory(s,why='MISSIONE FALLITA'){
 if(!s.story)return
 s.story=s.goal=null;s.task='';s.timer=0;s.lines=[];s.actors=[];s.wait=true;s.tell(why,3)
}
function next(s,data,store){
 const q=s.story,m=q.m,st=m.steps[++q.i];q.made=false;s.goal=null;s.timer=0
 if(st){talk(s,st.say);if(q.i)s.fx('lap');return}
 data.credits+=m.reward;if(m.gun)giveArm(data.arms,m.gun)
 data.story++;s.story=null;s.task='';s.wait=true;s.actors=s.actors.filter(a=>a.down>0);talk(s,m.end)
 s.done1={title:m.title,reward:m.reward,t:4};s.fx('finish');store?.()
}
/** Un passo della storia. data.story = missione a cui sei arrivato */
export function storyStep(s,data,dt,store){
 data.story??=0
 if(s.done1&&(s.done1.t-=dt)<=0)s.done1=null
 if(s.lines.length&&(s.lines[0].t-=dt)<=0)s.lines.shift()
 const q=s.story
 if(!q){
  const m=mission(data),d=Math.hypot(s.x-m.at[0],s.z-m.at[1])
  s.lead={x:m.at[0],z:m.at[1],name:m.who+' · '+m.title}
  let c=s.actors.find(a=>a.contact)
  if(c&&(d>90||c.skin!==m.skin)){s.actors=s.actors.filter(a=>a!==c);c=null}
  if(!c&&d<85)c=actor(s,{contact:true,safe:true,skin:m.skin,x:m.at[0],z:m.at[1]})
  if(d>9)s.wait=false
  if(d<3.4&&s.parked&&!s.wait&&!s.job&&!(s.armed>0)){
   if(s.stars)return void(s.ttl>0||s.tell('PRIMA SEMINA LA POLIZIA',2))
   s.story={m,i:-1};s.lines=[];talk(s,m.intro);s.tell(m.title.toUpperCase(),3.5);s.fx('go');next(s,data)
  }
  return
 }
 const st=q.m.steps[q.i];s.lead=null;s.task=st.text
 const at=([x,z],r=9)=>{s.goal={x,z,name:st.text};return Math.hypot(s.x-x,s.z-z)<r}
 if(st.go){if(at(st.go,st.r)&&(st.r>20||!s.lines.length||s.inside>=0||Math.abs(s.v)<9))next(s,data,store)}
 else if(st.steal){if(s.ride&&!s.parked)next(s,data,store)}
 else if(st.lose){if(!s.stars&&!s.report)next(s,data,store)}
 else if(st.bring){
  if(!s.ride)return failStory(s,'HAI ABBANDONATO L\'AUTO')
  if(s.carHp<st.hp)return failStory(s,'AUTO TROPPO DANNEGGIATA')
  if(at(st.bring)&&!s.parked&&Math.abs(s.v)<4)next(s,data,store)
 }else if(st.foes){
  if(!q.made){q.made=true;s.actors=s.actors.filter(a=>a.down>0);for(let i=0;i<st.foes;i++){const boss=st.boss&&!i;actor(s,{foe:true,skin:boss?CONTI:GANG[(i+q.i*2)%GANG.length],hp:boss?6:3,gun:boss?'pompa':i%3===2?'mp5':'nove',x:st.at[0]+(i%2?1.3:-.6),z:st.at[1]-6+i*3.4})}}
  const l=s.actors.filter(a=>a.foe&&!(a.down>0));if(!l.length)return next(s,data,store)
  s.goal={x:l[0].x,z:l[0].z,name:st.text};s.task=st.text+' · '+l.length
  if(Math.hypot(s.x-st.at[0],s.z-st.at[1])>190)failStory(s,'TI SEI ALLONTANATO TROPPO')
 }else if(st.rob!=null){
  const p=places[st.rob];if(!q.made){q.made=true;s.lastHeist=null;if(s.robbed)delete s.robbed[st.rob]}
  at([p.x,p.z]);if(s.lastHeist?.shop===st.rob){if(s.lastHeist.full)next(s,data,store);else failStory(s,'COLPO FALLITO · BORSONE MEZZO VUOTO')}
 }else if(st.race){
  if(!q.made){q.made=true;q.n=0;q.left=st.sec}
  q.left-=dt;s.timer=q.left;s.task=st.text+' · '+(q.n+1)+'/'+st.race.length
  if(q.left<=0)return failStory(s,'TEMPO SCADUTO')
  if(at(st.race[q.n],11)){if(++q.n===st.race.length)next(s,data,store);else s.fx('lap')}
 }else if(st.fate){
  if(!q.made){q.made=true;q.nico=actor(s,{skin:NICO,hands:true,hp:1,x:st.fate[0],z:st.fate[1]})}
  const d=Math.hypot(s.x-q.nico.x,s.z-q.nico.z);s.goal={x:q.nico.x,z:q.nico.z,name:'Nico'};if(d<14)q.met=true
  if(q.nico.down>0){data.ending='vendetta';s.lines=[];talk(s,[['Tu','Dovevi scegliere meglio, Nico.']]);next(s,data,store)}
  else if(q.met&&d>28){data.ending='perdono';s.lines=[];talk(s,[['Nico','…Grazie. Non mi rivedrai più, te lo giuro.']]);next(s,data,store)}
 }
}
