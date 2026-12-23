// Finestra "Online": lobby aperte, creazione, giocatori nella lobby, voce, gare e conto del giocatore.
import {key as tasto} from './tasti.js'
import {conto} from './conto.js'
import {lastServer,address} from './online.js'
import {KINDS,roomCode,showTel} from '../server/src/row.js'
import {COURSES} from './share.js'
import {VOICE,VOICE_LABEL} from './voip.js'
export const TIPO={libera:'Città libera',gare:'Gare',ritrovo:'Ritrovo · si parla tutti insieme'}
const add=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.flat().filter(k=>k!=null&&k!==false));return e}
const btn=(text,fn,cls='')=>add('button',{type:'button',textContent:text,className:cls,onclick:fn})
/** `o`: {sim,voip,nick(),link(),enter(opt),leave(),direct(),ask(n),challenge(c),cloud:{on(),set(v),restore()}} */
export function lobby(root,o){
 let page='home',note='',busy=false,key='',timer=0,form={nome:'',tipo:'libera',max:16,privata:false},code='',server=lastServer(),ready=false,mine=false
 const say=t=>{note=t||'';draw(true)}
 const run=f=>async()=>{if(busy)return;busy=true;note='Un momento…';draw(true);try{note=await f()||''}catch(e){note=e.message==='Failed to fetch'||e.name==='TimeoutError'?'Server non raggiungibile. Avvia "Avvia server online.cmd" oppure scrivi l’indirizzo di chi ospita.':e.message}busy=false;draw(true)}
 const connect=run(async()=>{ready=false;await conto.open(address(server),o.nick());ready=true})
 const enter=opt=>run(async()=>{await o.enter({server,...opt});page='home'})
 const quick=()=>{const l=conto.lobby.find(l=>l.tipo==='libera'&&l.dentro<l.max);return enter(l?{code:l.code,tipo:l.tipo}:{code:'R'+Math.random().toString(36).slice(2,7),nome:'Riva Nova',tipo:'libera',max:32})()}
 function google(){
  if(!ready)return null
  if(conto.me?.google)return add('div',{className:'line'},add('span',{textContent:'Accesso con Google attivo · progressi salvati online'}),btn('Riprendi dal server',run(()=>o.cloud.restore())))
  if(!conto.google)return add('div',{className:'line'},add('span',{textContent:'Giochi come ospite: numero e contatti restano legati a questo computer.'}))
  const slot=add('div',{className:'gsi'});conto.button(slot,o.nick,r=>{o.cloud.set(true);say(r.ritrovato?'Bentornato! Ho ritrovato il tuo conto: puoi riprendere i progressi dal server.':'Accesso riuscito: numero e progressi ora sono tuoi ovunque.')},e=>say(e.message));return slot
 }
 function home(){
  if(!ready)return [add('p',{textContent:'Collegati a un server per vedere le lobby aperte. Chi ospita avvia "Avvia server online.cmd" e dà il suo indirizzo agli amici.'}),serverLine(),add('div',{className:'row'},btn('Invito diretto, senza server',o.direct))]
  return [
   add('div',{className:'me'},add('b',{textContent:o.nick()}),add('span',{textContent:'il tuo numero '+showTel(conto.me.tel)})),google(),
   add('div',{className:'row'},btn('Entra subito',quick,'hot'),btn('Crea lobby',()=>{page='crea';draw(true)}),btn('Ho un codice',()=>{page='codice';draw(true)})),
   add('div',{className:'lobbies'},conto.lobby.length?conto.lobby.map(l=>add('div',{className:'lob'},add('div',{},add('b',{textContent:l.nome}),add('small',{textContent:(TIPO[l.tipo]||'').split(' · ')[0]+' · '+l.dentro+'/'+l.max})),btn(l.dentro<l.max?'Entra':'Piena',l.dentro<l.max?enter({code:l.code,tipo:l.tipo}):()=>{}))):add('p',{textContent:'Nessuna lobby pubblica aperta adesso: creane una tu.'})),
   serverLine(),add('div',{className:'row'},btn('Invito diretto, senza server',o.direct))]
 }
 const serverLine=()=>add('div',{className:'line srv'},add('label',{},'Server ',add('input',{type:'text',value:server,maxLength:120,spellcheck:false,oninput:e=>server=e.target.value,onkeydown:e=>{if(e.key==='Enter'){e.preventDefault();connect()}}})),btn(ready?'Aggiorna':'Collega',connect,ready?'':'hot'))
 function crea(){
  return [add('label',{},'Nome della lobby ',add('input',{type:'text',value:form.nome,maxLength:24,placeholder:'Notte a Riva Nova',oninput:e=>form.nome=e.target.value})),
   add('div',{className:'seg'},KINDS.map(k=>btn(TIPO[k].split(' · ')[0],()=>{form.tipo=k;draw(true)},form.tipo===k?'on':''))),
   add('p',{textContent:{libera:'Tutta la città insieme: si gira, si parla con chi è vicino, si fa quello che si vuole.',gare:'Stessa città, ma ci si trova per correre: le gare si lanciano dal telefono o da qui.',ritrovo:'Si parte davanti al Club Aurora e tutti sentono tutti, a qualsiasi distanza (fino a 8 voci).'}[form.tipo]}),
   add('div',{className:'seg'},[4,8,16,32].map(n=>btn(n+' posti',()=>{form.max=n;draw(true)},form.max===n?'on':''))),
   add('div',{className:'seg'},btn('Pubblica',()=>{form.privata=false;draw(true)},form.privata?'':'on'),btn('Privata, solo con il codice',()=>{form.privata=true;draw(true)},form.privata?'on':'')),
   add('div',{className:'row'},btn('Crea ed entra',()=>enter({...form,nome:form.nome||'Lobby di '+o.nick(),code:'L'+Math.random().toString(36).slice(2,7)})(),'hot'),back())]
 }
 const back=()=>btn('Indietro',()=>{page='home';note='';draw(true)})
 const codice=()=>[add('label',{},'Codice o nome della stanza ',add('input',{type:'text',value:code,maxLength:16,oninput:e=>code=e.target.value})),add('p',{textContent:'Se la stanza non esiste ancora, la apro io privata: gli altri entrano con lo stesso codice.'}),add('div',{className:'row'},btn('Entra',()=>{if(!code.trim())return say('Scrivi il codice.');enter({code:roomCode(code),privata:true,nome:roomCode(code)})()},'hot'),back())]
 /** dentro una lobby */
 function inside(l){
  const v=o.voip,s=o.sim(),q=s.share
  return [add('div',{className:'me'},add('b',{textContent:l.nome}),add('span',{textContent:(TIPO[l.tipo]||'').split(' · ')[0]+' · codice '+l.code}),btn('Copia codice',async()=>{try{await navigator.clipboard.writeText(l.code);say('Codice copiato.')}catch{say('Codice: '+l.code)}})),
   add('div',{className:'line'},add('span',{textContent:'Voce'}),add('div',{className:'seg'},VOICE.map(m=>btn(VOICE_LABEL[m],run(async()=>{await o.voice(m);return v.error}),v.mode===m?'on':'')))),
   add('p',{textContent:v.on?(l.tipo==='ritrovo'?'Vi sentite tutti, ovunque siate.':'Ti sente chi è entro 45 metri; in gara, tutta la griglia.')+(v.mode==='premi'?' Tieni premuto '+tasto(10,'B')+' per parlare.':''):'Con la voce accesa l’audio viaggia diretto tra i giocatori, che possono vedere il tuo indirizzo IP. Accendila solo se ti va bene.'}),
   add('div',{className:'lobbies'},q.players.length?q.players.map(p=>add('div',{className:'lob'},add('div',{},add('b',{textContent:p.nick||q.guest(p.n).nick}),add('small',{textContent:Math.round(Math.hypot(p.px-s.x,p.pz-s.z))+' m'+(p.mic===2?' · parla':p.mic?' · voce accesa':'')})),btn('Chiedi il numero',()=>{o.ask(p.n);say('Richiesta inviata a '+(p.nick||q.guest(p.n).nick)+'.')}),v.on&&btn(v.muted.has(p.n)?'Riattiva':'Silenzia',()=>{v.muted.has(p.n)?v.muted.delete(p.n):v.muted.add(p.n);draw(true)}))):add('p',{textContent:'Per ora ci sei solo tu. Dai il codice agli amici.'})),
   q.players.length>0&&!q.race&&add('div',{className:'line'},add('span',{textContent:'Gara'}),add('div',{className:'seg'},COURSES.map((c,i)=>btn(c.name,()=>o.challenge(i))))),
   add('div',{className:'row'},btn('Esci dalla lobby',()=>{o.leave();page='home';connect()}))]
 }
 function draw(force){
  if(!mine||root.hidden)return
  const l=o.link(),k=JSON.stringify([page,ready,busy,note,l?.code,l&&o.voip.mode,l?o.sim().share?.players.map(p=>[p.n,p.nick,p.mic,Math.round(Math.hypot(p.px-o.sim().x,p.pz-o.sim().z)/5)]):conto.lobby,!!o.sim().share?.race])
  if(!force&&(k===key||root.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'))return
  key=k;root.replaceChildren(...(l?inside(l):page==='crea'?crea():page==='codice'?codice():home()).filter(Boolean),add('div',{className:'note',role:'status',textContent:note}));root.classList.toggle('busy',busy)
 }
 return {
  show(){mine=true;root.hidden=false;clearInterval(timer);let n=0;timer=setInterval(()=>{if(++n%5===0&&ready&&!o.link()&&page==='home'&&!busy)conto.refresh().then(()=>draw(),()=>{});draw()},1000);if(!ready&&!o.link())connect();else draw(true)},
  hide(){mine=false;root.hidden=true;clearInterval(timer)},say,
  get ready(){return ready},async connect(){if(!ready)await connect()}
 }
}
