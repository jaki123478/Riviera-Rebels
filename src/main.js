import {PC,adatta} from './qualita.js'
import './tele.js'
import {tocca,RITMI} from './ritmo.js'
import {nomeDi} from './strada.js'
import {FLEET} from './crash.js'
import {engine} from './render.js'
import {sirena} from './brandcar.js'
import {skinUrl} from './pilot.js'
import {ROTONDE} from './incroci.js'
import {roads,along,roadAt,inCountry,LAKE,EXITS,ROTATORIE,contorno,sulPonte,WEST,TOP,BOTTOM,VILLAGE} from './hills.js'
import {Drive,stops,XL,N,S,D} from './free.js'
import {tracks,paints,names,Race,clamp,clock,gear,mod,pointsFor} from './race.js'
import {audio,stations} from './audio.js'
import {dialogue} from './talk.js'
import {key,pad as padInfo} from './tasti.js'
import {ARMS,armList,buyArm} from './arms.js'
import {spread} from './mira.js'
import {route,length,turn} from './gps.js'
import {storyStep,failStory,riprova,mission,STORY} from './story.js'
import {daVendere,rendi} from './bottino.js'
import {puntoFurgone,usaFurgone,daChiudere} from './furgone.js'
import {speakLine,hush,voices} from './voice.js'
import {luoghi,segno} from './luoghi.js'
import {Mappa} from './mappagrande.js'
import {GENERI,strada} from './atlante.js'
import {conCarta,numeroCarta,sposta,sportello,TAGLI} from './banca.js'
import {esegui,boccone,verso} from './gesti.js'
import {rifornisci,pompaVicina} from './rifornimento.js'
import {pranzo} from './pasto.js'
import {ammanetta,incarcera,custodia,consegna,tratta,libera} from './arresto.js'
import {canRob,clerkAt,goHome,stealable} from './crime.js'
import {boardable,board} from './rides.js'
import {tuffabile,tuffo,appiglio,esciDallAcqua} from './nuoto.js'
import {davanti,scavalca} from './scavalco.js'
import {season,SEASONS} from './season.js'
import {feste} from './vita.js'
import {neon} from './insegne.js'
import {colombi} from './piccioni.js'
import {Share,COURSES} from './share.js'
import {Voip,VOICE,VOICE_LABEL} from './voip.js'
import {conto} from './conto.js'
import {Registro,accedi,accessoAperto,serverConti} from './accesso.js'
import {showTel} from '../server/src/row.js'
import {weather,soaked} from './light.js'
import {TIPI as TEMPI,forza as ventoOra} from './meteo.js'
import {prato} from './solid.js'
import {STREET,HEROES,isWoman} from './people.js'
import {fresh,places,jobs,models,LUSSO,MOTORI,cr,nearest,tinta,nearestPed,interact,transaction,navpoint,progress,stations as fuelStops,nearStation,spotHere,sguardo,occhi} from './town.js'
import {EDIFICI,aiutati,finale} from './incarichi.js'
import {GIVERS,welcome,giver,known,meet,giverCall,job} from './givers.js'
import {CONTACTS,contact,nextCall,canRing,takeErrand,errandStep,move,fare,RIDES} from './callers.js'
import {inWash,LOTS,place} from './distributori.js'
import {WATCHES,alive as aliveWatch,run as runWatches,crono,hasCrono} from './orologi.js'
import {giocata} from './casino.js'
import * as officina from './bancone.js'
import {mostra,SCHEDA} from './motosalone.js'
import {JEWELS,MENU,OUTFITS,buyFood,eatFood,BAG,at as inPlace,heading as versoDi,spinSlot,spinRoulette,deal,playHand,handValue,cards} from './rooms.js'
import {partnerOf,listPartner,callPartner,sendHome,partnerStep} from './partner.js'
import {segui,piede as suolo} from './livelli.js'
import {PIANI,vita as casa} from './casa.js'
import {suBaia,spiaggia} from './baia.js'
import {PARCHI} from './isolati.js'
import {sporca} from './sporco.js'
import {SCALO,PIATTA,VIA,PISTA,RACC,RACCORDI,CORSIA,HANGAR,suScalo,FR as FRONTE,VOLI,imbarco} from './aeroporto.js'
import {volo,pilota,accanto,parti,TIPI,suolo as sottoAereo} from './vola.js'
import {sali} from './lungomare.js'
import {monta as montaGiostra} from './giostra.js'
import {sali as saliFunivia,STAZIONI as FERMATE,funivia,TRATTA} from './funivia.js'
import {posti as cavalliGiostra,libero as cavalloLibero} from './lunapark.js'
import {romba} from './rombo.js'
import {sirene} from './sirene.js'
import {suonoTreno} from './suonotreno.js'
import {suonoTraghetto} from './suonotraghetto.js'
import {suonoArena,suonoSkate} from './suonoarena.js'
import {saliSkate,guarda,GUIDA} from './arena.js'
import {sali as saliNave,nave as traghetto,postoNave} from './traghetto.js'
import {PORTI,ROTTA,corsia} from './porti.js'
import {attaccato as rimorchiato} from './camion.js'
import {suonoCamion} from './suonocamion.js'
import {suonoPedalo} from './suonopedalo.js'
import {suonoKart} from './suonokart.js'
import {suonoRotaia} from './suonorotaia.js'
import {sali as saliMetro,FERMATE as STAZIONI,LINEA} from './trenino.js'
import {cronaca} from './cronacakart.js'
import {COPPE,aperta,stato as statoKart,iscrivi,kartLibero,pannelloKart,tempo as tempoKart} from './garakart.js'
import {ASSE as PISTAKART} from './kartodromo.js'
import {sfida,partita} from './assalti.js'
import {suonoScherma} from './suonoscherma.js'
import {ARMI,TORNEI,statoScherma,aperto as torneoAperto} from './scherma.js'
import {fai as faiCamion} from './camion.js'
import {sali as saliTreno} from './ottovolante.js'
import {chiama as chiamaSoccorsi} from './soccorsi.js'
import {TESSERA} from './fitness.js'
import {REPARTI,CESTINO,metti,totale,insacca} from './mercato.js'
import {FARMACI,CURA,VISITA} from './ospedale.js'
import {nuovi as nuoviDoc,faiCarta,faiPatente,recupera,TARIFFE as TARIFFE_DOC,STALLO as STALLO_SCUOLA,parti as partiGuida,guida as passoGuida,finisci as finisciGuida,pannelloGuida,inRegola} from './patente.js'
import {nuovoQuiz,rispondi as rispondiQuiz,avanti as avantiQuiz,promosso as promossoQuiz} from './quizpatente.js'
import {anagrafe as pannelloAnagrafe,autoscuola as pannelloAutoscuola,paginaDoc,vociDoc} from './sportelli.js'
import {ricovera,sdraiaSubito} from './cura.js'
import {siediti,sdraiati} from './riposo.js'
import {HOTEL,ospite,prenota,lascia} from './alberghi.js'
import {inGiro} from './giro.js'
import {MOVES,ZONES,REPS,bodyOf,effects,grow,start as liftStart,beat as liftBeat,end as liftEnd,trainStep,zone as liftZone} from './train.js'
import {dayClock} from './light.js'
import {musicaDisco} from './musicadisco.js'
import {balla} from './ballo.js'
import {passoSacro,suonaOrgano,suonaCampane} from './sacra.js'
import {rito as funzione} from './chiesa.js'
import {connect,lan} from './lan.js'
import {friends} from './friends.js'
let crew
const portrait=k=>{const m=require('./assets/people/hero/'+k+'.png');return m.default||m}
const inRoom=()=>accessoAperto()||document.getElementById('room').open||document.activeElement?.matches('input,textarea')

const $=s=>document.querySelector(s)
const menu=$('#menu'),actions=$('#actions'),canvas=$('#game'),hud=$('#hud')

const isMobile=matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
const defaultPrefs=()=>({
 nick:'Pilota 07',paint:5,level:1,fx:.74,music:.65,engineVol:.9,mute:false,
 quality:isMobile?.82:1,shadows:!isMobile,reflect:!isMobile,helmet:false,station:0,
 spotifyUrl:'https://open.spotify.com/embed/playlist/37i9dQZF1DX6GJXiuZRisr?utm_source=generator&theme=0',
 calm:matchMedia('(prefers-reduced-motion: reduce)').matches,best:{},cam:0,town:fresh(),model:0
})

// Local Multi-Profile System with separate saves & full backward compatibility with localStorage['riva-1']
const completa=p=>({...defaultPrefs(),...p,town:{...fresh(),...(p.town||{})}})
/** la partita trovata su questo PC da prima degli account */
function partitaVecchia(){
 const leggi=k=>JSON.parse(localStorage.getItem(k)||'null'),savedProfiles=leggi('riva-profiles'),legacy=leggi('riva-1');let s=null
 if(Array.isArray(savedProfiles?.list)&&savedProfiles.list.length){
  s={active:clamp(savedProfiles.active|0,0,savedProfiles.list.length-1),list:savedProfiles.list.map(completa)}
  if(legacy?.town)Object.assign(s.list[s.active],legacy,{town:{...fresh(),...legacy.town}})
 }else if(legacy)s={active:0,list:[completa({paint:0,...legacy})]}
 return s
}
/** gli account di questo PC; chi = account in uso, null = si gioca senza salvare */
const registro=(()=>{try{return new Registro(localStorage,sessionStorage)}catch{const finta=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};return new Registro(finta(),finta())}})()
let chi=registro.attivo,salvata=0
/** la partita di un account; il primo account creato qui eredita quella vecchia. Senza account si parte da zero */
function partitaDi(id){
 try{if(id){const s=JSON.parse(localStorage.getItem(registro.chiave(id))||'null');if(Array.isArray(s?.list)&&s.list.length){salvata=+s.quando||0;return {active:clamp(s.active|0,0,s.list.length-1),list:s.list.map(completa)}}
  if(registro.eredita(id)){const v=partitaVecchia();if(v)return v}}}catch{}
 salvata=0;return {active:0,list:[defaultPrefs()]}
}
let store=partitaDi(chi)

const prefs=adatta(store.list[store.active])
let data=prefs.town
prefs.model=data.chosen
// la radio parte sempre spenta: la accendi tu
prefs.radioOn=false;if(prefs.radioOff){prefs.music=prefs.radioOff;delete prefs.radioOff}
names[0]=prefs.nick||'Pilota 07'

const save=()=>{
 // benzina, gomme e danni della tua auto restano tra una partita e l'altra
 try{if(sim&&!run&&!sim.ride&&sim.fuel!=null)data.usura={fuel:Math.round(sim.fuel*10)/10,tyres:Math.round(sim.tyres),hp:Math.round(sim.carHp),sporco:Math.round((sim.sporco||0)*100)/100}}catch{}
 try{
  store.list[store.active]={...prefs,town:data}
  // senza account non si salva niente
  if(!chi)return
  localStorage.setItem(registro.chiave(chi),JSON.stringify({...store,quando:salvata=Date.now()}));cloudSave()
  window.chrome?.webview?.postMessage?.(JSON.stringify({type:'profiles',profiles:store,legacy:prefs}))
 }catch{}
}
/** riprende una partita salvata su file: per passare a un altro browser o a un altro computer */
function partitaApri(){
 if(!chi)return accesso('Per riprendere una partita serve un account.')
 const i=document.createElement('input');i.type='file';i.accept='.json,application/json'
 i.onchange=async()=>{try{
  const v=tidy(JSON.parse(await i.files[0].text())),L=Array.isArray(v?.list)?v.list.filter(p=>Number.isFinite(p?.town?.credits)).slice(0,8):[]
  if(!L.length)throw 0
  store.active=clamp(v.active|0,0,L.length-1);store.list=L.map(p=>({...defaultPrefs(),...p,town:{...fresh(),...p.town}}))
  for(const k of Object.keys(prefs))delete prefs[k];Object.assign(prefs,store.list[store.active]);data=prefs.town;sim=null;save();location.reload()
 }catch{alert('Questo file non contiene una partita di Riviera Rebels.')}}
 i.click()
}
/** copia dei progressi sul server, al massimo una al minuto e solo se l'hai attivata */
let cloudAt=0,cloudWait=0
function cloudSave(now){
 if(!chi||!prefs.cloud||!conto.me?.conto&&!conto.me?.google)return
 const left=cloudAt+60000-Date.now();if(!now&&left>0){cloudWait||=setTimeout(()=>{cloudWait=0;cloudSave(true)},left);return}
 cloudAt=Date.now();conto.upload({town:data,sex:prefs.sex,look:prefs.look,nick:prefs.nick,best:prefs.best}).catch(()=>{})
}
const tidy=v=>typeof v==='string'?v.replace(/[<>&"]/g,''):Array.isArray(v)?v.map(tidy):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[tidy(k),tidy(x)])):v
const cloud={set(v){prefs.cloud=!!v;save()},async restore(){
 const p=tidy(await conto.download());if(!p?.town||!Number.isFinite(p.town.credits))return 'Sul server non ci sono ancora progressi: li salvo da adesso.'
 prefs.cloud=false;for(const k of ['sex','look','nick','best'])if(p[k]!=null)prefs[k]=p[k]
 data={...fresh(),...p.town};prefs.town=data;prefs.cloud=true;cloudAt=Date.now();save();setTimeout(()=>location.reload(),900);return 'Progressi ripresi: riavvio il gioco…'
}}
/** apre la finestra dell'account; all'avvio è obbligatorio scegliere, dal menu si può tornare indietro */
async function accesso(motivo,chiudibile=true){
 const r=await accedi({registro,motivo,chiudibile,vecchia:(()=>{try{return !!partitaVecchia()}catch{return false}})(),server:serverConti(),scarica:()=>conto.download().then(tidy)});if(!r)return
 // chi giocava senza account e se ne crea uno si tiene la partita di adesso
 const porta=r.nuovo&&!chi&&chiudibile&&!registro.eredita(r.id)?store:null;chi=r.id;if(!porta){const s=partitaDi(chi);store.active=s.active;store.list=s.list}
 if(r.online?.town&&Number.isFinite(r.online.town.credits)){store.active=0;store.list=[completa({...store.list[0],...r.online})]}
 const c=registro.conto(chi);if(r.nuovo&&c&&(!registro.eredita(chi)||/^Pilota 0\d$/.test(store.list[store.active].nick)))store.list[store.active].nick=c.nome;if(c?.server)store.list[store.active].cloud=true
 sim=null;loadProfile(store.active);if(app&&!lan)show(r.nuovo?'hero':'title')
}
/** account del server già collegato: se là c'è una partita più recente (hai giocato altrove) si riprende quella */
async function riallinea(){
 if(!registro.conto(chi)?.server||!await serverConti())return
 try{const m=await conto.riprendi(location.origin);if(!m?.conto&&!m?.google){registro.esci();chi=null;return accesso('Accesso scaduto: rientra.',false)}
  if(m.quando>salvata+5000){const p=tidy(await conto.download());if(p?.town&&Number.isFinite(p.town.credits)&&!sim){store.active=0;store.list=[completa({...store.list[0],...p,cloud:true})];loadProfile(0);if(app)show('title')}}
 }catch{}
}
function loadProfile(idx){
 store.active=clamp(idx,0,store.list.length-1)
 const next=store.list[store.active]
 for(const k of Object.keys(prefs))delete prefs[k]
 Object.assign(prefs,defaultPrefs(),next,{town:{...fresh(),...(next.town||{})}})
 adatta(prefs);data=prefs.town;prefs.model=data.chosen;names[0]=prefs.nick||'Pilota 07'
 prefs.radioOn=false;sound.sync()
 if(app)app.resize(prefs.quality,prefs.shadows,prefs.reflect)
 save()
}

const sound=audio(prefs);voices(sound.duck)
sound.radio=t=>{if(screen==="drive")sim?.tell(t,2.4)}
/** accende o spegne la radio e, se serve, cambia stazione. Spenta vuol dire tutto spento: stazioni, dirette e lettore Spotify */
function setRadio(on,st=prefs.station||0){
 prefs.station=st;prefs.radioOn=!!on;if(on&&!(prefs.music>.04))prefs.music=.65
 sound.sync();const dock=$('#spotifyDock');if(on&&st===3)openSpotifyDock(true);else if(!dock.hidden)openSpotifyDock(false)
 if(screen==='drive'){bar();sim?.tell(on?'RADIO · '+stations[st]:'RADIO SPENTA',1.8)}
}
/** voce tra giocatori: resta spenta finché non la accendi tu */
const voip=new Voip({signal:(k,d)=>crew?.signal(k,d),me:()=>window.phoneNet.me(),context:()=>{sound.begin();return sound.context||new AudioContext()}})
let heroNext='title',quitLAN,shop=0,item=0,desk='',stall='',bet=50,hand=null,luck='',quiz=null
const doc=()=>data.doc??=nuoviDoc()
const vaiLuogo=tipo=>{const p=places.find(q=>q.type===tipo);if(p&&sim){sim.pin={x:p.x,z:p.z,name:p.name.toUpperCase()};sim.tell('SEGUI IL NAVIGATORE · '+p.name.toUpperCase(),2.6);sound.effect('lap')}}
const BETS=[50,100,250,500,1000],ONS=['rosso','nero','pari','dispari','zero'];let betOn=0
window.addEventListener('pagehide',()=>{quitLAN?.();save()})
let app,screen='title',origin='title',selected=0,mode='race',sim,run,wait=0,film=0,time=0,prev=0
let scores,standing,record,lapBest,roundDone,gamepad,previousPad=[]
let padActive=false,touchActive=isMobile,looking=false,detto=false,hintUntil=0
const menuHint=()=>padActive?'<span><kbd>✚</kbd> Scegli</span><span><kbd>'+key(0)+'</kbd> Conferma</span><span><kbd>'+key(1)+'</kbd> Indietro</span>':touchActive?'':'<span><kbd>↑</kbd><kbd>↓</kbd> Scegli</span><span><kbd>INVIO</kbd> Conferma</span>'
function setInputMode(mode){
 // a schermo ci sono sempre i tasti del controller; quelli della tastiera solo quando la usi davvero (tasto premuto o clic)
 padActive=padInfo.on=mode==='pad'
 touchActive=mode==='touch'
 if(document.body.dataset.input!==mode){
  document.body.dataset.input=mode
  const hint=$('.hintbar')
  if(hint)hint.innerHTML=menuHint()
  if(screen==='drive'&&sim)bar()
 }
}
setInputMode(isMobile?'touch':'pad')
window.addEventListener('gamepadconnected',e=>{padInfo.id=e.gamepad.id;document.body.dataset.input='';setInputMode('pad');if(screen!=='drive')show(screen);else{bar();hintUntil=(sim?.time||0)+14}padToast('CONTROLLER COLLEGATO · '+e.gamepad.id.slice(0,38)+(e.gamepad.mapping==='standard'?'':' · mappatura non standard'))})
// Avviso visibile anche nei menu, per capire subito se il browser vede il controller
function padToast(t){let d=document.getElementById('padToast');if(!d){d=document.createElement('div');d.id='padToast';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0b0f1ee6;color:#5ef2e2;font:700 14px Base,sans-serif;padding:9px 16px;border-radius:8px;z-index:99;pointer-events:none';document.body.append(d)}d.textContent=t;d.style.opacity=1;clearTimeout(d.t);d.t=setTimeout(()=>d.style.opacity=0,5000)}
window.addEventListener('gamepaddisconnected',()=>{if(![...(navigator.getGamepads?.()||[])].some(g=>g&&g.connected))setInputMode(isMobile?'touch':'pad')})
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')setInputMode('touch');else if(e.pointerType==='mouse'&&padActive)setInputMode('kb')},{passive:true})
const keys=new Set(),held=new Map()
const colorNames=['Avorio','Corallo','Laguna','Arancio 07','Viola','Blu 07']
const qualityLevels=[['Leggera',.65],['Media',.82],['Alta',1],['Ultra',1.25]]
const qualityLabel=q=>(qualityLevels.find(x=>Math.abs(x[1]-q)<.08)||qualityLevels[2])[0]
const labels={race:'Gara veloce',cup:'Campionato',time:'Cronometro'}
const levels=['Facile','Normale','Esperto']
const icons={
 friends:'M2 21V18Q2 14 8 14T14 18V21M12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7M16 4Q22 7 16 11M17 14Q22 14 22 20',
 user:'M4 21V18Q4 13 12 13T20 18V21M16 7A4 4 0 1 1 8 7A4 4 0 1 1 16 7',
 radio:'M4 9H20V20H4ZM7 9L17 4M8 14.5A2 2 0 1 1 8 14.49M13 13H17M13 16.5H17',
 map:'M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21',
 city:'M2 21V10L8 7V21M8 21V3H16V21M16 21V12L22 9V21M1 21H23M12 7V9M12 13V15',
 race:'M5 22V3M5 4Q9 1 14 4T22 4V15Q18 17 14 15T5 15M9 4V14M17.5 5V15M5 9Q9 7 14 10T22 10',
 car:'M3 17V12L6 6Q6 5 8 5H16Q18 5 18 6L21 12V17ZM3 12H21M6 15H8M16 15H18M5 17V20M19 17V20M2 10H4M20 10H22',
 settings:'M3 6H13M17 6H21M3 12H6M10 12H21M3 18H15M19 18H21M13 4V8H17V4ZM6 10V14H10V10ZM15 16V20H19V16Z',
 go:'M8 4L16 12L8 20',left:'M16 4L8 12L16 20',play:'M6 3L21 12L6 21Z',
 sound:'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L13 4V20L7 15H3ZM17 9L22 15M17 15L22 9',
 fullscreen:'M9 3H3V9M15 3H21V9M21 15V21H15M9 21H3V15',
 pause:'M6 4H9V20H6ZM15 4H18V20H15Z',retry:'M3 4V11H10M3 11A9 9 0 1 1 5 18',
 sun:'M2 16H22M5 19H19M9 22H15M5 16A7 7 0 0 1 19 16M12 2V5M2 7L4 9M22 7L20 9',
 cam:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 close:'M5 5L19 19M19 5L5 19',trophy:'M6 4H18V9C18 18 6 18 6 9ZM6 6H2Q2 12 7 12M18 6H22Q22 12 17 12M12 16V20M8 21H16'
}
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'
const pick=(id,label,i)=>'<button class="pick" data-act="'+id+'">'+(i?icon(i):'')+label+'<span class="go">'+icon('go')+'</span></button>'
function choice(id,label,value){
 return '<button class="choice" data-act="'+id+'"><label>'+label+'</label><strong>'+icon('left')+value+icon('go')+'</strong></button>'
}
const title=(small,big)=>'<div class="kicker">'+small+'</div><h2>'+big+'</h2>'
const stack=(...rows)=>'<div class="stack">'+rows.join('')+'</div>'
const buttons=(go,txt,back='back',label='Indietro')=>'<div class="buttons">'+pick(go,txt)+pick(back,label)+'</div>'
const panel=(html,cls='')=>'<div class="panel '+cls+'">'+html+'</div>'
const nav=(id,i,label,show=false)=>'<button class="'+(show?'film':'icon')+'" aria-label="'+label+'" title="'+label+'" data-act="'+id+'">'+icon(i)+(show?label:'')+'</button>'

function toSpotifyEmbed(raw){
 const s=String(raw||'').trim()
 const m=s.match(/spotify\.com\/(?:intl-[a-z]+\/)?(?:embed\/)?(playlist|track|album|artist)\/([A-Za-z0-9]+)/)||s.match(/^spotify:(playlist|track|album|artist):([A-Za-z0-9]+)/)
 return m?'https://open.spotify.com/embed/'+m[1]+'/'+m[2]+'?utm_source=generator&theme=0':''
}
function openSpotifyDock(showIt=true){
 const dock=$('#spotifyDock'),frame=$('#spFrame'),inp=$('#spInput')
 if(!dock)return
 dock.hidden=!showIt
 // chiuso = fermo: il lettore di Spotify non deve suonare sopra la radio
 if(!showIt&&frame.src&&frame.src!=='about:blank')frame.src='about:blank'
 if(showIt){
  const url=toSpotifyEmbed(prefs.spotifyUrl)||'https://open.spotify.com/embed/playlist/37i9dQZF1DX6GJXiuZRisr?utm_source=generator&theme=0'
  if(frame.src!==url)frame.src=url
  inp.value=url.replace('/embed/','/')
 }
}

function bar(){
 let s=screen==='title'?nav('film','play','Intro',true)+nav('trailer','play','Trailer',true)+nav('profiles','user',prefs.nick||'Profilo',true)+nav('full','fullscreen','Schermo intero'):''
 if(screen==='drive')s+=(sim?.friends?nav('invite','friends','Invita amici'):'')+nav('radioOnOff','radio',prefs.radioOn?'Spegni radio ('+stations[prefs.station||0]+')':'Accendi radio')+(!run?nav('map','map',padActive?'Mappa ('+key(8)+')':'Mappa'):'')+nav('camera','cam','Visuale')+nav('full','fullscreen','Schermo intero')+nav('pause','pause','Pausa')
 else if(screen==='film')s+=nav('title','close','Salta',true)+nav('full','fullscreen','Schermo intero')
 else if(screen!=='title')s+=nav('spotifyToggle','radio','Spotify')+nav('mute',prefs.mute?'mute':'sound',prefs.mute?'Attiva audio':'Silenzia')+nav('full','fullscreen','Schermo intero')
 actions.innerHTML=s
}
/** negozi dove si comprano auto: Riva Motors (0) e il salone di lusso, ognuno con il suo listino */
const salone=()=>shop===0||places[shop]?.type==='prestige'||places[shop]?.type==='moto'&&desk!=='moto',listino=()=>shop===0?models.map((_,i)=>i).filter(i=>!models[i].lusso&&!models[i].moto):places[shop]?.type==='moto'?MOTORI:LUSSO
function show(next,focus){
 const prima=screen!=='map'
 if(looking&&screen==='garage'){app.center();looking=false}
 if(screen==='store'&&salone()&&next!=='store')app.load(null,prefs.paint,data.chosen)
 document.body.classList.toggle('showroom',next==='store'&&(salone()||desk==='moto'||desk==='tuning'))
 if(next!=='store'){if(officina.banco.chi>=0)officina.esci();giocata.vista=null;mostra.idx=-1;mostra.on=false}
 if(next==='store'&&sim?.parked)sim.walk=sim.mx=sim.mz=0
 screen=next;document.body.dataset.view=next;hud.hidden=next!=='drive'
 keys.clear();held.clear();document.querySelectorAll('.down').forEach(el=>el.classList.remove('down'))
 bar();let html=''
 if(next==='title'){
  quitLAN?.();quitLAN=null
  app.load(null,prefs.paint,data.chosen)
  html=panel('<div class="badge07"><i>07</i> '+(prefs.nick||'Pilota 07')+' · '+cr(data.credits)+(chi?'':' · senza account, non salva')+'</div><h1>Midnight<em>Rebels</em></h1>'+
   stack(pick('free',lan?'Entra in stanza':'Guida libera','city'),lan?'':pick('friends','Gioca con amici','friends'),pick('races','Gare','race'),pick('garage','Garage','car'),pick('hero','Personaggio','user'),pick('profiles','Account','user'),pick('options','Opzioni','settings')),'home')+
   '<div class="hintbar">'+menuHint()+'</div>'+
   '<div class="footer"><div><small>Riviera italiana</small><b>Riva Nova</b></div>'+icon('sun')+'</div>'
 }else if(next==='hero'){
  const s=prefs.sex==='f'?'f':'m'
  html=panel(title('Chi vuoi essere','Il tuo <em>personaggio</em>')+'<div class="sexes">'+[['m','Maschio'],['f','Femmina']].map(([k,n])=>'<button data-act="sex-'+k+'" class="'+(s===k?'on':'')+'">'+n+'</button>').join('')+'</div><div class="heroes">'+
   HEROES[s].map(([n,k],i)=>'<button data-act="look-'+i+'" class="'+((prefs.outfit?0:prefs.look||0)===i?'on':'')+'"><img src="'+portrait(k)+'" alt="">'+n+'</button>').join('')+'</div>'+stack(pick('heroOk','Conferma','go')),'heropick')
 }else if(next==='garage'){
  app.load(null,prefs.paint,data.chosen)
  const ownedIdx=data.owned.indexOf(data.chosen)
  html=panel(title('Garage · '+cr(data.credits),models[data.chosen].name)+
   (data.owned.length>1?choice('ownedCar','Vettura',(ownedIdx+1)+'/'+data.owned.length+' · '+models[data.chosen].name):'')+
   choice('paint','Livrea','<span class="paint" style="background:'+paints[prefs.paint]+'"></span>'+colorNames[prefs.paint])+
   choice('helmet','Pilota 07',prefs.helmet?'Casco 07 attivo':'Volto e occhiali')+
   '<p class="info">'+(padActive?'Levetta destra per ruotare l’auto':touchActive?'Trascina col dito per ruotare l’auto':'Trascina per ruotare l’auto')+' · '+Math.round(models[data.chosen].max*3.6)+' km/h.</p>'+stack(pick('title','Conferma','go')),'garage')
 }else if(next==='profiles'){
  const mio=registro.conto(chi)
  html=panel(title(mio?'Progressi e crediti si salvano da soli':'Senza account non si salva niente',mio?'Account <em>'+tidy(mio.nome)+'</em>':'Il tuo <em>account</em>')+
   choice('switchProfile','Partita',(store.active+1)+'/'+store.list.length+' · '+(prefs.nick||'Pilota 07'))+
   '<input id="nickBox" class="profInput" maxlength="18" value="'+(prefs.nick||'Pilota 07').replace(/"/g,'')+'" aria-label="Nickname pilota">'+
   '<p class="info">Crediti: <b>'+cr(data.credits)+'</b> · Auto in garage: <b>'+data.owned.length+'</b> · Gettoni: <b>'+(data.coins?.length||0)+'/'+stops.length+'</b>.<br>'+(!mio?'Crea un account per tenere questa partita: se chiudi adesso si perde.':mio.server?'La partita si salva sul server: la ritrovi su ogni computer.':'La partita si salva su questo PC. Ogni persona ha il suo account e la sua partita.')+'</p>'+
   stack(pick(mio?'esciConto':'entraConto',mio?'Cambia account':'Accedi o crea un account','user'),pick('saveNick','Salva nickname','go'),mio?pick('newProfile','Nuova partita da zero','city'):'',store.list.length>1?pick('delProfile','Elimina questa partita','close'):'',pick('exportSave','Esporta backup JSON','go'),pick('title','Torna al menu','left')))
 }else if(next==='races'){
  const t=tracks[mode==='cup'?0:selected]
  html=panel(title('Riva Nova','Scegli la <em>gara</em>')+
   choice('mode','Modalità',labels[mode])+
   (mode==='cup'?'':choice('track','Circuito',t.name))+
   (mode!=='time'?choice('level','Difficoltà',levels[prefs.level]):'')+
   '<div class="mapline"><canvas width="270" height="210" id="route"></canvas><p><b>'+t.name+' · '+t.km+' km</b>'+
   (mode==='cup'?'3 circuiti · 2 giri ciascuno':mode==='time'?'1 giro · Senza avversari':'2 giri · 6 piloti')+
   '<br>Record sul giro &nbsp; '+clock(prefs.best[t.id])+'</p></div>'+
   buttons('start','Parti'))
  focus=focus||'start'
 }else if(next==='options'){
  html=panel(title('Impostazioni Audio, Radio e 3D','<em>Opzioni</em>')+
   choice('radioOnOff','Radio',prefs.radioOn?'Accesa':'Spenta')+choice('station','Stazione Radio',stations[prefs.station||0])+
   choice('music','Volume Radio',Math.round(prefs.music*100)+'%')+
   choice('engineVol','Volume Motore',Math.round((prefs.engineVol??.9)*100)+'%')+
   choice('fx','Effetti e Sirene',Math.round(prefs.fx*100)+'%')+
   choice('autoq','Qualità in base al PC',prefs.autoq?'Automatica · '+PC.nome:'Scelta da te')+
   choice('quality','Qualità 3D',qualityLabel(prefs.quality))+
   choice('ritmo','Fluidità',RITMI[prefs.ritmo]||RITMI.auto)+
   choice('reflect','Riflessi Asfalto',prefs.reflect?'Attivi':'Spenti')+
   choice('shadows','Ombre Dinamiche',prefs.shadows?'Attive':'Spente')+
   choice('helmet','Casco Pilota 07',prefs.helmet?'Indossato':'Senza casco')+
   choice('season','Stagione',prefs.season==null||prefs.season==='auto'?'Automatica':SEASONS[prefs.season])+
   choice('tempo','Meteo',TEMPI[prefs.tempo]?.nome||'Automatico')+
   choice('calm','Movimento ridotto',prefs.calm?'Sì':'No')+
   stack(pick('exportSave','Salva la partita su file','save'),pick('partitaApri','Riprendi la partita da un file','folder'),pick('spotifyToggle','Apri lettore Radio Spotify','radio'),pick('back','Indietro','left')))
 }else if(next==='store'){
  if(salone()){if(!listino().includes(item))item=listino()[0];app.load(null,tinta(item),item)}
  const p=places[shop]||{name:stall,room:1},owned=data.shops.includes(shop),car=models[item],has=data.owned.includes(item),job=jobs[item]
  const looks={aventador:'Hypercar V12',agera:'Hypercar',miata:'Spider',p930:'Coupé classica',m3gtr:'Coupé da corsa',sc300:'Gran turismo',delta:'Rally',r34:'Coupé sportiva',rx7:'Coupé rotativa',nsx:'Sportiva a motore centrale',testarossa:'Berlinetta anni 80',s14:'Coupé da drift',urus:'Super SUV',xj220:'Supercar anni 90',gallardo:'Supercar V10',gtr:'Coupé elaborata',sian:'Hypercar ibrida',mt09:'Stradale tre cilindri',m1000:'Superbike da pista',gt3rs:'Porsche da pista',gt500:'Muscle car moderna',fastback:'Muscle car del ’67',laferrari:'Hypercar ibrida V12 · 963 CV',huayra:'Hypercar V12 biturbo · 760 CV',jesko:'Hypercar V8 biturbo · 1600 CV',f812:'Gran turismo V12 · 800 CV',pista:'V8 biturbo da pista · 720 CV',chiron:'Hypercar W16 · 1500 CV',p1:'Hypercar ibrida V8 · 916 CV',xdiavel:'Cruiser sportiva · 152 CV',roadking:'Touring bicilindrica',hdfxt:'Custom anni 70',fatboy:'Custom bicilindrica',cb750:'Quattro cilindri del 1970',supersport:'Sportiva bicilindrica · 110 CV',gsxr:'Supersportiva · 150 CV',panigale:'Superbike V4 · 214 CV',r3:'Sportiva leggera · 42 CV',desmo:'Prototipo MotoGP V4',monster:'Bicilindrica stradale · 95 CV',africa:'Avventura · 95 CV',h2r:'Quattro cilindri con compressore · 310 CV'}
  const text=salone()?choice('item','Auto',car.name)+'<p class="info">'+(looks[car.kind]||(car.body===6?'GT3 da corsa':'Berlinetta V8'))+' · '+Math.round(car.max*3.6)+' km/h · Accel. '+Math.round(car.accel*100)+'% · '+(has?'Nel garage':cr(car.price))+'</p>':
   shop===1?choice('item','Consegna',job.name)+'<p class="info">'+job.seconds+' secondi · Segui gli anelli verdi per guadagnare '+cr(job.reward)+'.</p>':
   '<p class="info">'+(owned?'Attività acquistata':'Costo '+cr(p.cost))+' · Rendita '+cr(p.rent)+' ogni 90 secondi di guida libera.</p>'
  const accept=salone()?has?'Usa':fondi()>=car.price?'Compra':'Fondi insufficienti':shop===1?'Accetta':owned?'Di proprietà':fondi()>=p.cost?'Compra':'Fondi insufficienti'
   const respray=(shop===3&&sim?.tyres<90?pick('tyres','Gomme nuove · 120 CR','car'):'')+(shop===3&&sim?.carHp<95?pick('repair','Ripara l’auto · 250 CR','car'):'')+(shop===3&&sim?.stars?pick('respray','Rivernicia e semina Polizia · 400 CR','car'):'')
   const heist=shop>=2&&shop!==3&&!salone()?pick('robShop',shop===5?'Rapina caveau (a mano armata · 3★)':'Rapina cassa (a mano armata · 2★)','close'):''
   html=panel(title(cr(data.credits),p.name)+text+(owned||accept==='Fondi insufficienti'?'<p>'+accept+'</p>'+stack(respray,heist,pick('resume','Esci','left')):stack(respray,heist)+buttons('buy',accept,'resume','Esci')))
  if(!desk&&shop===5)html=contoPanel(p.name)
  if(shop===6){const k=armList[item%armList.length],w=ARMS[k],has=data.arms.own.includes(k)
   html=panel(title(cr(data.credits),p.name)+choice('item','Arma',w.name)+'<p class="info">'+(has?'Possiedi '+(data.arms.mag[k]||0)+' + '+(data.arms.ammo[k]||0)+' colpi':'Caricatore '+w.mag+' · '+(w.auto?'Automatica':w.pellets>1?'Devastante da vicino':'Semiautomatica'))+' · Portata '+w.range+' m</p>'+stack(pick('buygun',has?w.ammo+' munizioni · '+w.box+' CR':'Compra · '+cr(w.price),'go'))+(data.armor?stack(pick('robShop','Rapina armeria (a mano armata · 2★)','close'),pick('resume','Protezione attiva','left')):stack(pick('robShop','Rapina armeria (a mano armata · 2★)','close'))+buttons('protect','Giubbotto antifermo · 650 CR','resume','Esci')))}
 if(p.room&&desk)html=deskPanel(p)
 if(shop>1||desk)html=html.replace('class="panel ','class="panel desk ')
 }else if(next==='map'){
  html=panel('<div class="lato">'+title('Riva Nova · '+sim.collected.size+' / '+stops.length+' gettoni','<em>Mappa</em>')+choice('genere','Mostra',GENERI[atlante.genere][0])+buttons('travel',sim.job?'Annulla missione':'<em>'+(atlante.scelto?'Portami qui':'Scegli un luogo')+'</em>','resume','Riprendi')+'<div class="luoghi">'+atlante.righe()+'</div></div>'+atlante.carta(),'atlas')
 }else if(next==='pause'){
  html=panel(title(run?labels[sim.mode]+' / '+run.name:'Riva Nova · '+(prefs.nick||'Pilota 07'),'In <em>pausa</em>')+stack(
   pick('resume','Riprendi','play'),pick('full',document.fullscreenElement?'Esci da schermo intero':'Schermo intero','fullscreen'),run?'':pick('map','Mappa','map'),pick('spotifyToggle','Radio Spotify','radio'),pick('restart',run?'Ricomincia':'Torna al porto','retry'),
   run?'':pick('hero','Personaggio','user'),pick('options','Opzioni','settings'),pick('title','Menu principale','left')))
 }else if(next==='result'){
  const cup=sim.mode==='cup',last=cup&&run.id===2,solo=sim.mode==='time'
  const metric=(label,v)=>'<div><small>'+label+'</small><b>'+v+'</b></div>'
  html=panel(title(run.name+' / '+labels[sim.mode],solo?(record?'Nuovo <em>record</em>':'Giro <em>completato</em>'):last?((standing.indexOf(0)+1)+'° in <em>campionato</em>'):sim.pos===1?'Hai <em>vinto!</em>':sim.pos+'° <em>posto</em>')+
   '<div class="tally">'+metric('Tempo',clock(sim.time))+metric('Giro veloce',clock(lapBest))+metric('Record',clock(prefs.best[run.id]))+'</div>'+
   (solo?'':standing.map((id,i)=>'<div class="row '+(id===0?'you':'')+'"><b>'+(i+1)+'°</b>'+names[id]+'<b>'+(cup?scores[id]+' pt':id===0?clock(sim.time):'')+'</b></div>').join(''))+
   buttons(cup&&!last?'next':'again',cup&&!last?'Prossima':'Riprova','title','Menu'))
 }else if(next==='trailer'){window.__rec=1;return show('film')}else if(next==='film'){film=0;app.load(null,prefs.paint,data.chosen)}
 menu.innerHTML=html
 if($('#atlas'))atlante.aggancia(prima)
 if($('#vetrina'))watchLive()
 if($('#route'))map($('#route'),tracks[mode==='cup'?0:selected])
 const el=menu.querySelector('[data-act="'+focus+'"]')||menu.querySelector('button')
 if(el)el.focus({preventScroll:true})
 else if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
}
/** disegna l'orologio vivo nella vetrina e fa camminare tutti gli altri; il braccio torna giù appena fai altro */
function watchLive(){
 if(sim?.polso&&(data.watch==null||sim.act||sim.dead>0||phoneOpen()||sim.armed>0||(sim.parked?Math.hypot(sim.vx||0,sim.vz||0)>.6||Math.abs(sim.walk||0)>.6:!sim.cabin)))sim.polso=false
 runWatches(dayClock.t*24)
 for(const [id,i,r] of [['#vetrina',mod(item,WATCHES.length),124]]){
  const e=document.querySelector(id);if(!e||i<0)continue
  const c=e.getContext('2d'),W=e.width,H=e.height,g=c.createLinearGradient(0,0,W,H),q=c.createRadialGradient(W/2,H*.4,20,W/2,H/2,W/2);g.addColorStop(0,'#3a2418');g.addColorStop(.5,'#17100c');g.addColorStop(1,'#2b1b12');c.fillStyle=g;c.fillRect(0,0,W,H);q.addColorStop(0,'#ffe2ad55');q.addColorStop(1,'#0000');c.fillStyle=q;c.fillRect(0,0,W,H);aliveWatch(c,W/2,H/2,r,i)
 }
}
let taglio=2,inMano=0,pagato='contanti'
const contoLibero=()=>data.metodo!=='contanti'
/** soldi che si possono spendere adesso: con la carta valgono conto e tasche, altrimenti solo le tasche */
const fondi=()=>Math.floor(data.credits)+(contoLibero()?Math.floor(data.bank||0):0)
/** fa pagare n: con la carta esce dal conto (il resto dalle tasche), altrimenti dai contanti; falso se non bastano */
const paga=(n,voce)=>{let ok=false;const f=()=>{ok=data.credits>=n;if(ok)data.credits-=n};contoLibero()&&!cassa?conCarta(data,f,voce||'Pagamento',dayClock.t):f();return ok}
const nonBasta=n=>sim.tell(!contoLibero()&&(data.bank||0)+data.credits>=n?'CONTANTI FINITI · PRELEVA O PAGA CON LA CARTA':'SERVONO '+cr(n),2.4)
/** conto corrente: saldo, versamenti, prelievi, movimenti; lo stesso menu allo sportello e al bancomat */
function contoPanel(nome){
 const M=(data.estratto||[]).slice(0,4).map(([v,n,h])=>'<p><span>'+h+' · '+plain(v)+'</span><em>'+(n>0?'+':'')+cr(n)+'</em></p>').join('')
 return panel(title('Contanti '+cr(data.credits),nome)+'<p class="info">Saldo del conto</p><p class="saldo">'+cr(data.bank||0)+'</p><p class="info">Carta '+numeroCarta(data)+'</p>'+choice('taglio','Importo',cr(TAGLI[taglio]))+
  stack(pick('preleva','Preleva '+cr(TAGLI[taglio]),'go'),pick('versa','Versa '+cr(TAGLI[taglio]),'go'),pick('versatutto','Versa tutti i contanti','go'),desk==='atm'?'':pick('robShop','Rapina caveau (a mano armata · 3★)','close'),pick('resume',desk==='atm'?'Ritira la carta':'Esci','left'))+(M?'<div class="list log mov">'+M+'</div>':''))
}
/** davanti allo sportello automatico: carta dentro, poi il menu */
function usaBancomat(q){
 const p=places[sim.inside];let x,z,a
 if(q.stand){a=q.stand.a+Math.PI;x=q.stand.x-Math.sin(a)*.62;z=q.stand.z+Math.cos(a)*.62}else{[x,z]=inPlace(p,q.d,q.w);a=q.f??(p.dir>0?Math.PI:0);x+=Math.sin(a)*.56;z-=Math.cos(a)*.56}
 inMano=0;sportello.mostra(['Benvenuto','Inserisci la carta','',''])
 esegui(sim,[{cammina:[x,z]},{dur:.25,a},{tipo:'inserisce',dur:1.5,meta:[.16,1.32,-.55],fai:()=>{sound.effect('bip');sportello.mostra(['Buongiorno','Saldo disponibile',cr(data.bank||0),'Scegli l’operazione'])}}],()=>{desk='atm';stall=q.stand?.name||p?.name||'Bancomat';show('store','preleva')})
}
/** via dallo sportello: banconote, poi carta in tasca */
function lasciaBancomat(){
 const n=inMano;inMano=0;desk='';sportello.mostra(n<0?['Ritira le banconote','',cr(-n),'']:['Ritira la carta','','','Arrivederci'])
 esegui(sim,[...(n<0?[{tipo:'banconote',dur:1.3,meta:[.02,1,-.52],fai:()=>sportello.mostra(['Ritira la carta','','','Arrivederci'])}]:[]),{tipo:'ritira',dur:1,meta:[.16,1.32,-.55]}],()=>sportello.mostra(null),{libero:true})
}
/** a piedi, fuori, con un veicolo a portata di mano: solo allora si può salire */
/** i tasti di chi è in acqua */
const acquaTasti=()=>{const q=boardable(sim),barca=q?.ride.type==='boat'||sim.vtype==='boat'&&Math.hypot(sim.x-sim.parked.x,sim.z-sim.parked.z)<4.6;return sim.nuoto.fase==='esce'?'':(barca?'<button data-act="exitcar">'+key(3,'E')+' · Sali in barca</button>':'')+(appiglio(sim)?'<button data-act="open">'+key(4,'F')+' · Esci dall’acqua</button>':'')+(sim.nuoto.stile==='crawl'?'':'<button class="muto">'+key(0,'MAIUSC')+' · Stile libero</button>')}
const vicinoAlMezzo=()=>!sim.jail&&sim.inside<0&&(Math.hypot(sim.x-sim.parked.x,sim.z-sim.parked.z)<5.2||!!stealable(sim)||!!boardable(sim)||!!sim.spare&&Math.hypot(sim.x-sim.spare.x,sim.z-sim.spare.z)<5.2)
/** quello che si compra da mangiare o da bere si paga e si consuma davvero */
/** vero se si ordina a un secondo banco, lontano da quello dove serve il commesso */
const lontano=p=>{const B=p.room.banco;if(!B?.vicino)return false;const [x,z]=inPlace(p,B.d,B.w);return Math.hypot(sim.x-x,sim.z-z)>B.vicino}
function consuma(nome,paga=true,banco=''){
 const locale=places[sim.inside],servito=paga&&banco&&banco!=='vending'&&banco!=='cart'&&locale?.room?.counter&&(!locale.room.hall||locale.room.banco||locale.room.tavola)&&!lontano(locale)
 const g=boccone(nome),passi=[];if(!sim.parked||sim.act){sim.eating=3;sound.effect('eat');return}
 if(paga)passi.push({tipo:pagato==='carta'?'carta':'contanti',dur:1.5,meta:[.08,1.12,-.5],fai:()=>sound.effect(pagato==='carta'?'bip':'cash')})
 if(servito)passi.push(...pranzo(sim,locale,sim.inside,locale.type,nome,sim.z-locale.z,n=>sound.effect(n)))
 else passi.push({tipo:g,dur:/caffe|bibita|boccale/.test(g)?4.4:4.8,inizio:()=>{if(!/caffe|bibita|boccale/.test(g))sound.effect('eat')}});esegui(sim,passi,null,{libero:true})
}
/** dissolvenza a nero con un titolo; fai() gira mentre lo schermo è scuro */
function buio(titolo,sotto,fai,dura=1900){
 let e=$('#buio');if(!e){e=document.createElement('div');e.id='buio';document.body.append(e)}
 e.innerHTML='<h2>'+titolo+'</h2><p>'+sotto+'</p>';requestAnimationFrame(()=>e.classList.add('on'));setTimeout(()=>{fai();setTimeout(()=>e.classList.remove('on'),dura)},650)
}
/** in cella: cauzione, refurtiva, trattativa */
function cellaPanel(){
 const J=sim.jail;if(!J)return panel(title('Commissariato','Cella')+stack(pick('resume','Esci','left')))
 return panel(title('Contanti '+cr(data.credits)+' · Conto '+cr(data.bank||0),'In cella')+'<p class="info">«'+J.detto+'»</p><p class="info">Cauzione</p><p class="saldo">'+cr(J.cauzione)+'</p>'+
  stack(pick('cauzione','Paga la cauzione','go'),J.refurtiva?pick('consegna','Consegna la refurtiva · vale '+cr(J.refurtiva),'go'):'',...(J.pazienza>0?[pick('tratta0','Tratta: «Ti do la metà, subito»','go'),pick('tratta1','Tratta: «So chi compra la roba rubata»','go'),pick('tratta2','Tratta: «Mi dispiace, non succederà più»','go')]:[]),pick('resume','Torna in branda','left')))
}
const fuoriDiCella=(testo,sotto='Sei libero')=>buio(sotto,testo,()=>{libera(sim);app.center?.();show('drive');save();sim.tell('SEI LIBERO · L’AUTO È QUI DAVANTI',3)},1300)
/** menu dei banconi negli edifici: negozi, casinò, commissariato */
function deskPanel(p){
 if(desk==='tuning')return officina.pannello({title,choice,pick,stack,panel,cr},sim,...(contoLibero()&&(data.bank||0)>=1?[Math.floor(data.bank),1]:[data.credits,0]))
 if(desk==='cella')return cellaPanel()
 if(desk==='atm')return contoPanel(stall)
 if(desk==='caveau')return panel(title(cr(data.credits),'Caveau')+'<p class="info">Porta d’acciaio con apertura a tempo: la può aprire solo il cassiere.</p>'+stack(pick('robShop','Rapina caveau (a mano armata · 3★)','close'),pick('resume','Lascia stare','left')))
 const head=t=>title(places[shop]?.name===t?'Salute '+Math.ceil(sim.hp)+'%':(places[shop]?.name||'')+' · Salute '+Math.ceil(sim.hp)+'%',t),out=pick('resume','Esci','left'),rob=t=>pick('robShop','Rapina '+t,'close')
 if(desk==='anagrafe')return pannelloAnagrafe(doc(),prefs.nick||'Pilota 07',{head,pick,stack,panel})
 if(desk==='autoscuola')return pannelloAutoscuola(doc(),quiz,prefs.nick||'Pilota 07',{head,pick,stack,panel})
 if(desk==='spesa'){const [t,L]=REPARTI[reparto],C=sim.cesto??=[];return panel(head(t)+stack(...L.map((m,i)=>pick('metti'+i,m[0]+' · '+m[1]+' CR · salute +'+m[2],'go')),'<p class="info">Nel cestino '+C.length+'/'+CESTINO+(C.length?' · '+cr(totale(C)):'')+' · nello zaino '+(data.food?.length||0)+'/'+BAG+'. Si paga alle casse prima di uscire.</p>',out))}
 if(desk==='cassa'){const C=sim.cesto??=[],n=totale(C);return panel(head('Cassa')+(C.length?'<div class="list log mov">'+C.map(m=>'<p><span>'+m[0]+'</span><em>'+cr(m[1])+'</em></p>').join('')+'</div>':'<p class="info">Il cestino è vuoto: prendi qualcosa dagli scaffali.</p>')+stack(C.length?pick('pagaspesa','Paga '+cr(n)+(contoLibero()&&(data.bank||0)>=1?' con la carta':' in contanti'),'go'):'',C.length?pick('svuota','Rimetti tutto a posto','left'):'',fai?'':rob('la cassa (a mano armata · 2★)'),out))}
 if(desk==='accetta')return panel(head('Accettazione')+'<p class="info">'+(sim.hp>=100?'«Lei sta benissimo. Può andare a trovare i pazienti in degenza.»':sim.hp<45?'«Codice giallo: si sdrai subito in un letto libero, arriva il medico.»':'«Codice verde: medicazione veloce qui, oppure un letto libero nei box.»')+'</p>'+stack(pick('medica','Medicazione veloce · '+VISITA+' CR · salute +40','go'),'<p class="info">Letti liberi: box 2, box 4 e degenza. Avvicinati al letto per sdraiarti ('+CURA+' CR, salute al massimo).</p>',rob('la cassa (a mano armata · 2★)'),out))
 if(desk==='biglietti'){const b=data.biglietto,v=b&&VOLI.find(q=>q.k===b.k);return panel(head('Riviera Airways')+(b?'<p class="info">Hai già un biglietto per '+v.n+' (varco A'+(b.varco+1)+'). Se ne compri un altro, quello vecchio non vale più.</p>':'')+stack(pick('classe','Classe · '+(classe==='eco'?'Economy':'Business'),'settings'),...VOLI.map((v,i)=>pick('vola'+i,v.n+' · '+v.v+' · '+cr(v[classe]),'go')),'<p class="info">Poi: carta d’imbarco al totem, controlli al piano di sopra, varco.</p>',out))}
 if(MENU[desk])return panel(head(p.name)+stack(...MENU[desk].map((m,i)=>pick('eat'+i,m[0]+' · '+m[1]+' CR · salute +'+m[2]+(m[3]?' · 🎒':''),'go')),'<p class="info">Zaino '+(data.food?.length||0)+'/'+BAG+' · se stai bene, le cose con 🎒 le porti via e le mangi dal telefono.</p>',['vending','cart','club','bar'].includes(desk)?'':rob(desk==='cage'?'il casinò (a mano armata · 3★)':'la cassa (a mano armata · 2★)'),out))
 if(desk==='fashion'||desk==='wardrobe'){
  const L=desk==='wardrobe'?OUTFITS.map((o,i)=>i).filter(i=>data.outfits.includes(i)):OUTFITS.map((o,i)=>i),i=L[mod(item,L.length)],[n,,c]=OUTFITS[i],has=data.outfits.includes(i)
  return panel(head(desk==='wardrobe'?'Armadio':p.name)+choice('item','Completo',n)+stack(pick('wear',(prefs.outfit||0)===i?'Lo indossi già':has?'Indossa':'Compra e indossa · '+cr(c),'go'),desk==='fashion'?rob('la cassa (a mano armata · 2★)'):'',out))
 }
 if(desk==='watches'){
  const i=mod(item,WATCHES.length),w=WATCHES[i],has=data.watches?.includes(i),on=data.watch===i
  return panel(head(p.name)+'<canvas id="vetrina" width="760" height="420" style="display:block;width:100%;height:34vh;object-fit:cover;border-radius:6px"></canvas>'+choice('item',w.b,w.n)+stack(pick('buywatch',on?'Lo hai al polso':has?'Mettilo al polso':'Compra · '+cr(w.p),'go'),hasCrono(w)?pick('crono',crono.on?'Ferma il cronografo':'Avvia il cronografo','play'):'',hasCrono(w)&&crono.t&&!crono.on?pick('cronozero','Azzera il cronografo','left'):'',has?pick('sellwatch','Rivendi · '+cr(w.p*.8),'left'):'',rob('la gioielleria (a mano armata · 3★)'),out))
 }
 if(desk==='jewels'){
  const i=mod(item,JEWELS.length),[n,c]=JEWELS[i],has=data.jewels?.includes(i)
  return panel(head(p.name)+choice('item','Gioiello',n)+'<p class="info">'+(has?'È tuo: puoi rivenderlo quando vuoi.':'Pezzo unico in vetrina.')+'</p>'+stack(has?pick('selljewel','Rivendi · '+cr(c*.8),'left'):pick('buyjewel','Compra · '+cr(c),'go'),rob('la gioielleria (a mano armata · 3★)'),out))
 }
 if(desk==='hotel'){const h=HOTEL[p.type],mia=ospite(data,p.type);return panel(head(h.nome)+(mia?'<p class="info">La tua camera è pronta: ti aspetta finché non ci dormi.</p>':h.camere.map(c=>'<p class="info"><b>'+c[0]+'</b> · '+c[2]+' · '+cr(c[1])+' a notte</p>').join(''))+stack(...(mia?[]:h.camere.map((c,i)=>fondi()>=c[1]?pick('camera'+i,'Prenota '+c[0],'go'):'<p>Fondi insufficienti</p>')),out)+rob('la cassa (a mano armata · 3★)'))}
 if(desk==='deed')return panel(head(p.name)+'<p class="info">Vista mare, letto, armadio e garage per i tuoi mezzi. Costo '+cr(p.cost)+'.</p>'+stack(fondi()>=p.cost?pick('buyhome','Compra casa','go'):'<p>Fondi insufficienti</p>',out))
 if(desk==='scherma'){const D=statoScherma(sim);return panel(head('Sala d’Armi Riva Nova')+'<p class="info">Arma: <b>'+ARMI[D.arma].nome+'</b> · '+ARMI[D.arma].breve+'. Assalti vinti: <b>'+D.vinte.reduce((a,b)=>a+b,0)+'</b></p>'+stack(...ARMI.map((a,i)=>pick('armasc'+i,(D.arma===i?'✔ ':'')+a.nome,'go')),...TORNEI.map((c,i)=>torneoAperto(sim,i)?pick('assalto'+i,(D.vinte[i]?'🏆 ':'')+c.nome+' · alle '+c.st+' stoccate · '+c.costo+' CR'+(c.premio?' · premio '+cr(c.premio):''),'go'):'<p class="info">🔒 '+c.nome+' · vinci prima: '+TORNEI[i-1].nome+'</p>'))+stack(pick('resume','Torna in sala')))}
 if(desk==='kart'){const D=statoKart(sim),k=kartLibero(sim);return panel(head('Kartodromo del Lago')+'<p class="info">Il tuo giro migliore: <b>'+tempoKart(D.giro)+'</b> · pista di 1.248 metri, 14 curve. Partenza da fermi, col semaforo.</p>'+stack(...COPPE.map((c,i)=>aperta(sim,i)?pick('gara'+i,(D.vinte[i]?'🏆 ':'')+c.nome+' · '+(c.rivali+1)+' kart · '+c.giri+' giri · iscrizione '+c.costo+' CR','go'):'<p class="info">🔒 '+c.nome+' · vinci prima: '+COPPE[i-1].nome+'</p>'))+'<p class="info">'+(k?'Premi per i primi tre: '+COPPE.map(c=>cr(c.premi[0])).join(' · ')+' a chi vince. Per i giri liberi sali su un kart ai box (30 CR).':'I kart sono tutti fuori: riportane uno ai box.')+'</p>'+stack(pick('resume','Torna in pista')))}
 if(desk==='surrender')return panel(head(p.name)+'<p class="info">'+(sim.stars?'«Sei ricercato. Paghi la multa e chiudiamo qui, oppure ti sbatto dentro.»':'«Tutto in regola, circolare. E niente armi qui dentro.»')+'</p>'+stack(sim.stars?pick('payfine','Paga la multa · '+cr(400*sim.stars),'go'):'',out))
 const info='<p class="info">'+(luck||'Crediti del gioco, niente soldi veri.')+'</p>',B=choice('bet','Puntata',cr(bet))
 if(desk==='moto'){const m=models[item],has=data.owned.includes(item);return panel(title(cr(m.price),m.name)+'<p class="info">'+(SCHEDA[m.kind]||'')+' · '+Math.round(m.max*3.6)+' km/h · '+(has?'Nel garage':cr(m.price))+'</p>'+stack(pick('motoOn',mostra.on?'Spegni il motore':'Avvia il motore','play'),mostra.on?pick('motoGas','Dai gas','go'):'',pick('motoCam','Cambia inquadratura','cam'),has||fondi()>=m.price?pick('motoCompra',has?'Usa questa':'Compra · '+cr(m.price),'car'):'<p>Fondi insufficienti</p>',out))}
 if(desk==='slot')return panel(head('Slot machine')+'<p class="reels">'+(luck.reels||['🍒','🔔','7️⃣']).join(' ')+'</p>'+info+B+stack(pick('spin','Gira','play'),out))
 if(desk==='roulette')return panel(head('Roulette')+info+B+choice('beton','Punta su',ONS[betOn])+stack(pick('spin','Fai girare','play'),out))
 if(desk==='blackjack')return panel(head('Blackjack')+(hand?'<p class="info">Banco: '+cards(hand.bank)+' ('+handValue(hand.bank)+')<br>Tu: '+cards(hand.me)+' ('+handValue(hand.me)+')</p>':'')+info+(hand&&!hand.over?stack(pick('hit','Carta','go'),pick('stand','Sto','play')):B+stack(pick('spin','Dai le carte','play'),out)))
 return panel(head(p.name)+stack(out))
}
let reparto='frutta',fai=0
/** la merce non pagata: chi esce dal supermercato col cestino pieno fa suonare l'allarme; le persone che girano nel locale non si attraversano */
function spesa(){
 if(!sim||run)return;const p=places[sim.inside],C=sim.cesto
 if(p&&sim.parked&&!sim.act)for(const q of inGiro[p.type]||[])for(const [x,z,r] of q.cosa==='carrello'?[[q.x,q.z,.5],[q.x+Math.sin(q.a)*.95,q.z-Math.cos(q.a)*.95,.62]]:q.cosa?[[q.x,q.z,.5],[q.x+Math.sin(q.a)*.42,q.z-Math.cos(q.a)*.42,.48]]:[[q.x,q.z,.5]]){const dx=sim.x-x,dz=sim.z-z,d=Math.hypot(dx,dz);if(d<r&&d>.01){sim.x+=dx/d*(r-d);sim.z+=dz/d*(r-d)}}
 if(!C?.length||p?.type==='super')return
 if(sim.jail||!sim.parked&&sim.hp<=0){C.length=0;return}
 const n=insacca(C,data.food??=[],BAG);sound.effect('alarm');sim.escalate(1,'FURTO AL SUPERMERCATO',true);sim.tell('ALLARME · SEI USCITO SENZA PAGARE '+n+' PEZZI',3.4);save()
}
let classe='eco',bayShift=0,creditsOff=0
/** mezzi esposti nel garage dell'attico: tutti i tuoi tranne quello che stai usando */
const bays=()=>{const l=data.owned.filter(i=>i!==data.chosen);return [0,1,2].map(i=>l.length>3?l[(i+bayShift)%l.length]:l[i])}
const nap=()=>{document.body.classList.remove('nap');void document.body.offsetWidth;document.body.classList.add('nap')}
function pass(h){dayClock.t=(dayClock.t+h/24)%1}
/** apre il banco di Speedworks: il mezzo sale nel box e la telecamera gli gira attorno */
function lavora(){
 officina.garage.tune=data.tune??={};const no=officina.entra(sim,data.chosen);if(no){sim.tell(no,2.6);return}
 desk='tuning';giocata.vista=officina.inquadra(sim,0);show('store','item')
}
/** si sale sul traghetto, a piedi o con l'auto */
function imbarca(q,pay=n=>{const ok=paga(n,'Traghetto');if(!ok)nonBasta(n);return ok}){
 if(q.aspetta){sim.tell(q.label.toUpperCase(),2.4);return}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);return}
 if(q.auto&&(Math.abs(sim.v)>3||rimorchiato(sim)||sim.vtype==='boat')){sim.tell(Math.abs(sim.v)>3?'FERMATI ALLA SBARRA':'COL RIMORCHIO NON SI SALE',2.2);return}
 if(!pay(q.costo))return;closePhone();save();sound.effect('click')
 saliNave(sim,q.i,{auto:q.auto,nap,rete:!!sim.share,dillo:(t,d=2.6)=>sim.tell(t,d),dopo:(k,da)=>{app.center?.();sim.tell(k===da?'SEI SCESO DAL TRAGHETTO':'SEI ARRIVATO · '+PORTI[k].nome.toUpperCase(),3)}});sim.tell('A BORDO · PASSEGGIA SUL PONTE E GODITI IL MARE',3.6)
}
/** usa il punto d'azione davanti al giocatore dentro un edificio */
function useSpot(q){
 const pay=n=>{const ok=paga(n,places[sim.inside]?.name);if(!ok)nonBasta(n);return ok}
 if(q.act==='incarico'){sim.accetta=true;sound.effect('click');return}
 if(q.act==='pompa'){faiBenzina(q.g);return}
 if(q.act==='camion'){faiCamion(sim,q);sound.effect('click');return}
 reparto=q.reparto||reparto;fai=q.fai||0;shop=sim.inside>=0?sim.inside:q.casa??-1;item=q.car?models.findIndex(m=>m.kind===q.car):q.item||0;luck='';hand=null;stall=q.stand?.name||''
 const place=places[shop]
 if(place?.type==='tuning'&&q.act==='store'){lavora();return}
 // l'attico si usa solo dopo averlo comprato
 if(place?.type==='loft'&&!data.shops.includes(shop)){desk='deed';show('store');return}
 if(place?.type==='suite'&&!welcome(data,sim,place.name)){sim.tell('SEI OSPITE · PRIMA PARLA CON IL PADRONE DI CASA',2.6);return}
 const pose=()=>{const [d,w,f]=q.on,[x,z]=inPlace(place,d,w);return {x,z,a:versoDi(place,f)}}
 switch(q.act){
 case 'relax':siediti(sim,pose(),{alto:q.alto,seduto:()=>{sim.hp=Math.min(100,sim.hp+20);sim.tell('TI RIPOSI · MUOVITI PER ALZARTI',2)}});break
 case 'ballo':if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}sim.armed=0;balla(sim,{x:sim.x,z:sim.z,a:sim.a},{detto:n=>sim.tell(n.toUpperCase()+' · '+key(4,'F')+' CAMBIA PASSO, MUOVITI PER SMETTERE',2.6),premio:()=>{sim.hp=Math.min(100,sim.hp+4);const b=bodyOf(data);b.energia=Math.min(100,(b.energia??100)+4)}});break
 case 'vip':if(sim.prive){sim.tell('IL TUO TAVOLO È PRONTO · ENTRA PURE',2.4);break}if(!pay(q.costo))break;sim.prive=1;save();sound.effect('lap');sim.tell('TAVOLO VIP PRENOTATO · BOTTIGLIA COMPRESA',3);break
 case 'toast':sim.act={kind:'toast',...pose(),t:0,dur:4.5};sound.effect('eat');break
 // alberghi: lettini, sauna, idromassaggio, doccia
 case 'lettino':sdraiati(sim,pose(),{alto:q.alto,posa:q.piano?undefined:'sole'});sim.tell('RILASSATI · MUOVITI PER ALZARTI',2.4);break
 case 'sauna':{sim.vapore=1;siediti(sim,pose(),{alto:q.alto,secondi:6,seduto:()=>{sim.hp=100;bodyOf(data).energia=100;save();sim.tell('SAUNA FATTA · SALUTE ED ENERGIA PIENE',2.6)},alzato:()=>{sim.vapore=0}});break}
 // massaggi: sul lettino o in poltrona, con il terapista accanto; vale solo se si resta abbastanza
 case 'massaggio':{if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break;sim.armed=0;let fatto=0;const fine=()=>{if(fatto)return;fatto=1;sim.hp=100;bodyOf(data).energia=100;save();sim.tell(q.nome.toUpperCase()+' · SALUTE ED ENERGIA PIENE',3)}
  sim.tell(q.nome.toUpperCase()+' · -'+q.costo+' CR',2.4);if(q.seduto)siediti(sim,pose(),{alto:q.alto,secondi:8,seduto:fine});else ricovera(sim,pose(),{misure:{alto:.86,bordo:.8,durata:26,alSecondo:4,minimo:12},mentre:t=>{if(t>9)fine()}});break}
 case 'idro':siediti(sim,pose(),{alto:q.alto??.42,secondi:6,salta:nap,seduto:()=>{sim.hp=100;save();sim.tell('IDROMASSAGGIO · SALUTE PIENA',2.6)}});break
 case 'doccia':nap();sim.hp=Math.min(100,sim.hp+15);sim.tell('DOCCIA CALDA · SALUTE +15',2.2);break
 case 'bay':{
  const i=sim.bays[q.bay];if(i==null){sim.tell('POSTO VUOTO · I MEZZI SI COMPRANO DA RIVA MOTORS',2.6);break}
  if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}
  goHome(sim);data.chosen=prefs.model=i;sim.spec=officina.specOf(i);app.load(null,prefs.paint,i)
  Object.assign(sim,{parked:null,x:place.sx+place.dir*5.4,z:place.z,a:Math.PI,v:0,vx:0,turn:0,inside:-1,tumble:0});app.center();sound.effect('lap');save();sim.tell(models[i].name.toUpperCase()+' FUORI DAL GARAGE',2.4);break
 }
 case 'shuffle':if(data.owned.length<5)sim.tell('I TUOI MEZZI SONO GIÀ TUTTI QUI',2);else{bayShift+=3;sound.effect('click')}break
 case 'sleep':
  if(sim.stars){sim.tell('NON PUOI DORMIRE CON LA POLIZIA ADDOSSO',2.4);break}
  nap();pass(8);sim.hp=100;bodyOf(data).energia=100;sim.did={act:'sleep'};save();sim.tell('HAI DORMITO 8 ORE · PARTITA SALVATA',3);break
 case 'letto':{ // letto di casa o della camera d'albergo: ci si siede sul bordo, ci si sdraia, otto ore passano al buio
  if(q.camera&&!ospite(data,place.type)){sim.tell('PRIMA PRENOTA LA CAMERA ALLA RECEPTION',2.6);break}
  if(sim.stars){sim.tell('NON PUOI DORMIRE CON LA POLIZIA ADDOSSO',2.4);break}
  sim.armed=0;let buio=0;ricovera(sim,pose(),{misure:{alto:.78,bordo:.7,durata:5.2,alSecondo:0,minimo:99},mentre:t=>{if(t>2.4&&!buio){buio=1;nap();pass(8);sim.hp=100;bodyOf(data).energia=100;sim.did={act:'sleep'};save()}},dopo:()=>{if(q.camera)lascia(data,place.type);save();sim.tell('HAI DORMITO 8 ORE · PARTITA SALVATA',3)}});break}
 case 'ascensore':{if(q.camera&&!ospite(data,place.type)){sim.tell('SERVE LA CHIAVE · PRENOTA ALLA RECEPTION',2.6);break}nap();sound.effect('bip');const [x,z]=inPlace(place,...(q.arrivo||[q.d,q.w]));Object.assign(sim,{x,z,a:Math.PI,look:Math.PI});Object.assign(suolo,{x,z,y:(q.quota??PIANI[q.va])+.28});if(q.verso!=null)sim.a=sim.look=q.verso;sim.tell(q.nome||(q.va?'ATTICO':'PIANO TERRA'),1.6);break}
 case 'portiere':sim.lines.push({who:'Ettore, portiere',text:['Bentornato a casa. L’attico è pronto, ascensore in fondo al corridoio.','Tutto tranquillo oggi. Le ho fatto annaffiare le piante in terrazza.','Se sente musica dal secondo piano, è la signora dell’interno 9. Suona bene, però.','Ho visto passare una volante. Io, naturalmente, non ho visto nessun altro.'][(sim.saluti=(sim.saluti??-1)+1)%4],t:4});break
 case 'posta':{const g=Math.floor((data.tempo??sim.time)/600);if(sim.posta===g){sim.tell('LA CASSETTA È VUOTA',2);break}sim.posta=g;esegui(sim,[{tipo:'prende',dur:1,meta:[.05,1.35,-.5],fai:()=>sound.effect('click')}],()=>{sim.tell('SOLO PUBBLICITÀ E UNA CARTOLINA DELLA RIVIERA',2.6)},{libero:true});break}
 case 'tv':casa.tv=casa.tv?0:1;sound.effect('click');sim.tell(casa.tv?'TV ACCESA':'TV SPENTA',1.4);break
 case 'fuoco':casa.fuoco=casa.fuoco?0:1;sound.effect('click');sim.tell(casa.fuoco?'CAMINO ACCESO':'CAMINO SPENTO',1.4);break
 case 'snack':sim.hp=100;bodyOf(data).energia=Math.min(100,bodyOf(data).energia+50);sim.tell('SALUTE AL MASSIMO',2);sound.effect('lap');break
 case 'heal':
  if(sim.hp>=100){sim.tell('STAI GIÀ BENE',2);break}
  if(pay(150)){sim.hp=100;sim.tell('CURATO · -150 CR',2.4);sound.effect('lap');save()}break
 case 'cura':{if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(sim.hp>=100){sim.tell('STAI GIÀ BENE',2);break}if(!pay(CURA))break
  save();sim.armed=0;ricovera(sim,pose(),{suona:sound.effect,dopo:n=>{save();sim.tell(sim.hp>=100?'DIMESSO · SEI COME NUOVO':'TI SEI ALZATO PRIMA · SALUTE +'+Math.round(n),2.8)}});sim.tell('SDRAIATI E RESPIRA · E PER ALZARTI PRIMA',3);break}
 case 'accettazione':case 'totem':{const b=data.biglietto,banco=q.act==='accettazione';if(!b){sim.tell('PRIMA COMPRA UN BIGLIETTO ALLA BIGLIETTERIA',2.6);break}if(b.carta&&(!banco||b.bagaglio)){sim.tell('TUTTO PRONTO · CONTROLLI AL PIANO DI SOPRA',2.6);break}
  esegui(sim,[{tipo:'prende',dur:1.1,meta:[.05,banco?1.1:1.3,-.5],fai:()=>sound.effect('bip')}],()=>{b.carta=1;if(banco)b.bagaglio=1;save();if(banco)sim.lines.push({who:'Check-in',text:'Bagaglio imbarcato. Varco A'+(b.varco+1)+', buon viaggio!',t:4});sim.tell('CARTA D’IMBARCO · VARCO A'+(b.varco+1)+' · SALI AI CONTROLLI',3)},{libero:true});break}
 case 'controlli':{const b=data.biglietto;if(imbarco.passato){sim.tell('CONTROLLI GIÀ PASSATI'+(b?' · VARCO A'+(b.varco+1):''),2);break}if(!b?.carta){sim.tell(b?'STAMPA PRIMA LA CARTA D’IMBARCO':'SERVE UN BIGLIETTO · BIGLIETTERIA AL PIANO TERRA',2.8);break}if(sim.stars){sound.effect('alarm');sim.tell('TI HANNO RICONOSCIUTO · VIA DI QUI!',2.4);break}
  const w=q.w;sim.armed=0;esegui(sim,[{a:Math.PI/2,dur:.3},{tipo:'prende',dur:1.1,meta:[.35,.95,-.4],fai:()=>sound.effect('click')},{cammina:inPlace(place,FRONTE+3.9,w),v:1.2},{dur:.7,inizio:()=>sound.effect('bip')},{cammina:inPlace(place,FRONTE+7.2,w),v:1.3},{tipo:'prende',dur:.9,meta:[.35,.95,-.4]}],()=>{imbarco.passato=true;sim.tell('CONTROLLI PASSATI · VARCO A'+(b.varco+1)+(b.varco?' A DESTRA':' A SINISTRA'),3);sim.lines.push({who:'Sicurezza',text:'A posto. Se aveva armi le ritrova qui al ritorno.',t:3.4})});break}
 case 'gate':{const b=data.biglietto,v=b&&VOLI.find(o=>o.k===b.k);if(!b?.carta){sim.tell('SERVE LA CARTA D’IMBARCO',2.2);break}if(!imbarco.passato){sim.tell('PRIMA PASSA DAI CONTROLLI DI SICUREZZA',2.4);break}if(b.varco!==q.varco){sim.tell('IL TUO VOLO PARTE DAL VARCO A'+(b.varco+1),2.4);break}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}
  closePhone();esegui(sim,[{tipo:'prende',dur:1.1,meta:[.1,1.15,-.5],fai:()=>sound.effect('bip')}],()=>{hintUntil=0;parti(sim,b,{nap:lungo=>lungo?buio(v.n,v.testo,()=>{},5500):nap(),detta:(who,text,t)=>sim.lines.push({who,text,t}),ore:pass,fine:()=>{data.biglietto=null;data.voli=(data.voli||0)+1;data.souvenir=b.bagaglio?v.n.split(' ')[0]:null;bodyOf(data).energia=100;save();app.center();sim.tell('BENTORNATO A RIVA NOVA'+(b.bagaglio?' · RITIRA IL BAGAGLIO AL NASTRO':''),3.6)}});app.center()});break}
 case 'bagagli':if(data.souvenir){const c=data.souvenir;esegui(sim,[{tipo:'prende',dur:1.4,meta:[.1,.55,-.6],fai:()=>sound.effect('click')}],()=>{data.souvenir=null;const z=data.food??=[];if(z.length<BAG)z.push(['Dolci di '+c,0,35,1]);save();sim.tell('BAGAGLIO RITIRATO · DOLCI DI '+c.toUpperCase()+' NELLO ZAINO',3)})}else sim.tell('QUI NON C’È NIENTE DI TUO',1.8);break
 case 'visita':{if(sim.hp>=100){sim.lines.push({who:'Dottor Serra',text:'Cuore, pressione, riflessi: tutto perfetto. Non mi serve vederla prima di un anno.',t:4});break}if(!pay(VISITA))break;sim.hp=Math.min(100,sim.hp+50);bodyOf(data).energia=Math.min(100,bodyOf(data).energia+40);sound.effect('lap');save();sim.lines.push({who:'Dottor Serra',text:'Le ho sistemato la ferita. Riposo, acqua e per oggi niente inseguimenti.',t:4});sim.tell('VISITA · SALUTE +50 · -'+VISITA+' CR',2.6);break}
 case 'numero':esegui(sim,[{tipo:'prende',dur:1,meta:[.05,1.1,-.5],fai:()=>sound.effect('bip')}],()=>sim.tell('NUMERO B'+(sim.turno=(sim.turno||46)+1)+' · CODICE '+(sim.hp<45?'GIALLO':sim.hp<100?'VERDE':'BIANCO')+' · VAI ALL’ACCETTAZIONE',3),{libero:true});break
 case 'farmaci':{if(sim.time<(sim.farmaci||0)){sim.tell('L’ARMADIO È VUOTO · TORNA PIÙ TARDI',2.4);break}if((data.food?.length||0)>=BAG){sim.tell('ZAINO PIENO',2);break}
  esegui(sim,FARMACI.map(()=>({tipo:'prende',dur:.75,meta:[.1,1.35,-.6],fai:()=>sound.effect('click')})),()=>{const b=data.food??=[];let n=0;for(const m of FARMACI)if(b.length<BAG){b.push([...m]);n++}sim.farmaci=sim.time+240;sound.effect('alarm');sim.escalate(1,'FURTO DI MEDICINALI',true);sim.tell('PRESI '+n+' MEDICINALI · SONO NELLO ZAINO',3);save()});break}
 case 'drink':if(pay(40)){sim.hp=Math.min(100,sim.hp+25);sim.nitro=1;sim.tell('ENERGIA! · SALUTE +25 · NITRO PIENO',2.4);sound.effect('lap');save()}break
 case 'punch':action('hitPed');break
 case 'train':
  {const pays=(place?.type==='gym'||(!place||place.type==='fitness')&&!data.tessera)&&!sim.story;if(pays&&fondi()<20){nonBasta(20);break}
  const no=liftStart(sim,data,q.move,q.on?pose():{x:sim.x,z:sim.z,a:sim.a,mac:q.mac,tappeto:q.tappeto});if(no){sim.tell(no,2.4);break}if(pays){paga(20,place?.name||'Palestra');save();sim.tell('ALLENAMENTO · -20 CR',2)}sim.armed=0;sound.effect('click')}break
 case 'tessera':if(data.tessera)sim.tell('ABBONAMENTO ATTIVO · ALLENATI QUANTO VUOI',2.4);else if(pay(TESSERA)){data.tessera=1;sound.effect('lap');save();sim.tell('ABBONAMENTO FATTO · -'+TESSERA+' CR · TUTTI GLI ATTREZZI SONO GRATIS',3)}break
 case 'candela':if(pay(5)){data.candele=(data.candele||0)+1;sim.hp=Math.min(100,sim.hp+5);sound.effect('click');save();sim.tell('CANDELA ACCESA · -5 CR',2.2)}break
 // chi risponde a voce: ogni volta la frase dopo
 case 'parla':{const n=(sim.detti??=new Map()),i=(n.get(q)??-1)+1;n.set(q,i);sim.lines.push({who:q.chi,text:q.testi[i%q.testi.length],t:4});break}
 case 'compra':if(pay(q.costo)){(data.ricordi??={})[q.cosa]=(data.ricordi?.[q.cosa]||0)+1;bodyOf(data).energia=Math.min(100,bodyOf(data).energia+(q.energia||0));sound.effect('lap');save();sim.tell(q.cosa.toUpperCase()+' · -'+q.costo+' CR',2.6)}break
 case 'multa':{if(!sim.stars){sim.lines.push({who:'Polizia Locale',text:'Nessuna multa a suo nome. Continui così.',t:3.6});break}if(sim.stars>2){sim.lines.push({who:'Polizia Locale',text:'Qui non bastano i soldi. Deve andare in questura.',t:4});break}const c=300*sim.stars;if(pay(c)){sim.stars=0;sim.cool=0;sim.report=null;sim.crime='';sound.effect('lap');save();sim.tell('MULTA PAGATA · -'+c+' CR · NON SEI PIÙ RICERCATO',3)}break}
 case 'ruota':if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break
  closePhone();save();sound.effect('click');sali(sim,{nap,dopo:intero=>sim.tell(intero?'GIRO FINITO · CHE VISTA!':'SEI SCESO DALLA RUOTA',2.4)});sim.tell('GUARDATI INTORNO · '+key(1,'E')+' PER SCENDERE',4);break
 case 'giostra':if(q.aspetta){sim.tell(q.label.toUpperCase(),2);break}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break
  closePhone();save();sound.effect('click');montaGiostra(sim,cavalliGiostra,{nap,liberi:cavalloLibero,dopo:intero=>sim.tell(intero?'GIRO FINITO · BRAVO CAVALLERIZZO!':'SEI SCESO DALLA GIOSTRA',2.4)});sim.tell('SI PARTE! · '+key(1,'E')+' PER SCENDERE',4);break
 case 'montagne':{if(q.aspetta){sim.tell(q.label.toUpperCase(),2);break}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break
  closePhone();save();sound.effect('click');saliTreno(sim,{nap,dillo:t=>sim.tell(t,1.8),dopo:giro=>sim.tell(giro?'CHE DISCESA! · SETTANTA ALL’ORA SUL MARE':'SEI SCESO PRIMA DI PARTIRE',2.6)});sim.tell('BARRA CHIUSA, SI PARTE · GUARDA DOVE VUOI',3.4);break}
 case 'funivia':{if(q.aspetta){sim.tell(q.label.toUpperCase(),2);break}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break
  closePhone();save();sound.effect('click');saliFunivia(sim,q.i,{nap,insieme:!!sim.share,dillo:t=>sim.tell(t,2.4),dopo:(k,arrivato)=>sim.tell(arrivato?'SEI ARRIVATO · '+FERMATE[k].nome.toUpperCase():'SEI SCESO DALLA CABINA',3)});sim.tell('SI PARTE PER '+FERMATE[1-q.i].nome.toUpperCase()+' · GUARDATI INTORNO',4);break}
 case 'nave':imbarca(q,pay);break
 case 'skate':if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break;closePhone();save();sound.effect('click')
  saliSkate(sim,{nap,dati:data.skate??={record:0},dillo:(t,d=1.6)=>sim.tell(t,d),suona:(k,p)=>suonoSkate(sound,k,p),dopo:({punti,record,premio})=>{app.center?.();if(premio){data.credits+=premio;sound.effect('finish')}save();sim.tell((record?'NUOVO RECORD · ':'FINE GIRO · ')+punti.toLocaleString('it-IT')+' PUNTI'+(premio?' · PREMIO '+cr(premio):''),4)}});sim.tell(key(0,'')?'LEVETTA PER SPINGERE · '+key(0,'')+' SALTA · '+key(2,'')+' KICKFLIP · '+key(3,'')+' GRAB':'SPINGI CON W · SPAZIO SALTA · F KICKFLIP · R GRAB',4);break
 case 'teatro':if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break;closePhone();save();sound.effect('click');guarda(sim,{nap,rete:!!sim.share,dillo:(t,d)=>sim.tell(t,d),dopo:v=>{app.center?.();if(v)sim.tell('CHE SPETTACOLO!',2.4)}});break
 case 'guidaarena':sim.battutaGuida=((sim.battutaGuida??-1)+1)%GUIDA.length;sound.effect('click');sim.tell(GUIDA[sim.battutaGuida],6);break
 case 'metro':{if(q.aspetta){sim.tell(q.label.toUpperCase(),2);break}if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!pay(q.costo))break
  closePhone();save();sound.effect('click');saliMetro(sim,q.i,{nap,insieme:!!sim.share,dillo:(t,d=2.4)=>sim.tell(t,d),dopo:(k,da)=>sim.tell(k===da?'SEI SCESO DAL TRENO':'SEI ARRIVATO · '+STAZIONI[k].nome.toUpperCase(),3)});sim.tell('IN CARROZZA · GUARDATI INTORNO',3.4);break}
 case 'bersagli':if(sim.stars||!pay(q.costo))break;save();inPedana(-1);break
  case 'armascherma':{const D=statoScherma(sim);D.arma=(D.arma+1)%3;save();sound.effect('click');sim.tell('ARMA: '+ARMI[D.arma].nome.toUpperCase()+' · '+ARMI[D.arma].breve.toUpperCase(),3);break}
  case 'fonte':sim.hp=Math.min(100,sim.hp+5);sim.tell(q.dice||'TI SEGNI CON L’ACQUA SANTA',2);break
 case 'organo':{const t=suonaOrgano(sound);sim.tell(t?'ORGANO · '+t.toUpperCase():'ACCENDI L’AUDIO PER SENTIRE L’ORGANO',3.2);break}
 case 'campane':sim.tell(suonaCampane(sound)?'SUONANO LE CAMPANE DI SAN NICOLA':'LE CAMPANE STANNO GIÀ SUONANDO',2.6);break
 case 'prete':{const v=['LA PORTA È SEMPRE APERTA, ANCHE PER CHI CORRE TROPPO','VAI PIANO, FIGLIOLO: LA RIVIERA È BELLA ANCHE LENTA','SE HAI PESI SUL CUORE, LASCIALI QUI','GRAZIE DELLA VISITA. PORTA PACE LÀ FUORI'];if(sim.stars)sim.tell('DON LUCA: QUI NIENTE ARMI. COSTITUISCITI, TI ACCOMPAGNO IO',3.4);else{sim.hp=100;bodyOf(data).energia=100;sim.tell('DON LUCA: '+v[Math.floor(Math.random()*v.length)],3.6);save()}break}
 case 'store':desk=q.desk||places[shop].type;show('store');break
 case 'atm':usaBancomat(q);break
 case 'cella':desk='cella';show('store');break
 case 'branda':{const h=4+sim.jail.stelle*2;sim.jail.refurtiva=0;dayClock.t=(dayClock.t+h/24)%1;fuoriDiCella('Hai scontato la pena: '+h+' ore','Pena scontata');break}
 case 'legacy':desk='';show('store');break
 case 'moto':desk='moto';Object.assign(mostra,{idx:q.n,on:false,gas:0,inq:0});giocata.vista=mostra.inquadra?.()||null;show('store');break
 default:desk=q.act;giocata.vista=place?.room?.hall&&(desk==='slot'||desk==='roulette')?giocata.inquadra?.(desk,sim.x,sim.z):null;show('store')
 }
}
/** una ripetizione: il tempo giusto fa crescere i muscoli */
/** porta chi gioca in pedana (i = torneo, −1 = bersagli al muro) e alla fine dà il premio */
function inPedana(i){const C=TORNEI[i];sfida(sim,i,{nap,dillo:(t,n)=>sim.tell(t,n),dopo:r=>{const D=statoScherma(sim);if(r.ritiro)sim.tell('TI SEI RITIRATO',2);else if(r.b){const n=r.b.presi;D.bersagli=Math.max(D.bersagli,n);sim.tell('BERSAGLI: '+n+' SU '+r.b.resta+' · RECORD '+D.bersagli,3.5);if(n>=12)data.credits+=20}else if(r.vinto){D.vinte[i]++;data.credits+=C.premio;sound.effect('cash');sim.tell('ASSALTO VINTO '+r.K.punti.join(' – ')+(C.premio?' · +'+cr(C.premio):''),4)}else{D.perse++;sim.tell('ASSALTO PERSO '+r.K.punti.join(' – ')+' · RIPROVA',3.5)}save()}});sim.tell(i<0?'COLPISCI QUANDO TOCCA A TE':C.nome.toUpperCase()+' CONTRO '+C.chi.toUpperCase(),2.4)}
function liftHit(){if(sim.act.skate){sim.act.salta();return}if(sim.act.scherma){sim.act.colpo();return}if(sim.act.ferma){sim.act.ferma();return}const kind=sim.act.kind,r=liftBeat(sim,data);if(!r)return;sound.effect(r==='no'?'crash':'click');if(r==='fine')liftDone(kind)}
function liftDone(kind){
 Object.assign(sim,effects(data));const b=bodyOf(data),n=sim.did?.reps||0,z=ZONES.filter(([k])=>MOVES[kind].gain[k]).map(([k,l])=>l.toUpperCase()+' '+Math.round(b[k])).join(' · ')
 sim.tell(n+' RIPETIZIONI · '+z,3.2);sound.effect(n>=REPS?'finish':'lap');save()
}
function liftStop(){if(sim.act.scherma){sim.act.smetti();return}if(sim.act.ferma){sim.act.ferma();return}const kind=sim.act.kind;if(!MOVES[kind]){if(kind!=='gesto'||sim.act.libero)sim.act=null;return}if(liftEnd(sim,data))liftDone(kind)}
const bodyHtml=()=>{const b=bodyOf(data);return ZONES.map(([k,l])=>'<div class="stat"><span>'+l+'</span><i style="--v:'+b[k]+'%"></i><em>'+Math.round(b[k])+'</em></div>').join('')+'<div class="stat en"><span>Energia</span><i style="--v:'+b.energia+'%"></i><em>'+Math.round(b.energia)+'</em></div>'}
/** al Casinò Sanremo slot e roulette girano davvero nella sala: il risultato arriva quando si fermano */
let gira=0
function attesa(cosa,secondi,fine){
 const s=sim,dove=shop,q={x:s.x,z:s.z,t:performance.now()/1000,...cosa};if('n' in cosa)giocata.roul=q;else giocata.slot=q
 luck=new String('n' in cosa?'La pallina gira…':'I rulli girano…');luck.reels=['❔','❔','❔'];sound.effect('click');const d=desk
 gira=setTimeout(()=>{gira=0;fine();if(sim!==s)return;if(screen==='store'&&desk===d&&shop===dove)show('store','spin');else s.tell(String(luck).toUpperCase(),2.6)},secondi*1000)
}
/** una giocata al tavolo aperto */
function gamble(){
 if(gira)return
 if(!paga(bet,'Fiches '+(places[shop]?.name||'casinò'))){luck='Crediti insufficienti.';return}
 let win=0
 if(desk==='slot'){const r=spinSlot(bet);win=r.win;const fine=()=>{luck=new String(win?'Hai vinto '+cr(win)+'!':'Niente da fare. Riprova.');luck.reels=r.reels};if(places[shop]?.room?.hall){attesa({idx:r.idx},2.5,()=>{fine();data.credits+=win;sound.effect(win>bet?'cash':'click');save()});save();return}fine()}
 else if(desk==='roulette'){const r=spinRoulette(bet,ONS[betOn]);win=r.win;const fine=()=>{luck='Esce il '+r.n+' '+r.color+'. '+(win?'Hai vinto '+cr(win)+'!':'Vince il banco.')};if(places[shop]?.room?.hall){attesa({n:r.n},4.2,()=>{fine();data.credits+=win;sound.effect(win>bet?'cash':'click');save()});save();return}fine()}
 else{hand=deal(bet);luck='';if(handValue(hand.me)===21)settle(false);return}
 data.credits+=win;sound.effect(win>bet?'cash':'click');save()
}
function settle(hit){playHand(hand,hit);if(hand.over){data.credits+=hand.win;luck=hand.text+(hand.win?' · '+cr(hand.win):'');sound.effect(hand.win>hand.bet?'cash':'click');save()}}
function start(track){
 quitLAN?.();quitLAN=null
 run=track
 sim=track?new Race(track,mode,prefs.level,sound.effect):new Drive(sound.effect)
 sim.spendi=(n,voce)=>{const ok=paga(n,voce);if(!ok)nonBasta(n);else{sound.effect('cash');save()}return ok}
 sim.paga=n=>{data.credits+=n;sound.effect('cash');save()}
 officina.garage.tune=data.tune??={};sim.spec=officina.specOf(data.chosen)
 if(!track){const u=data.usura;if(u){sim.fuel=u.fuel??100;sim.tyres=Math.max(8,u.tyres??100);sim.carHp=Math.max(30,u.hp??100);sim.sporco=u.sporco||0}sim.kartData=data.kart??={giro:null,vinte:[0,0,0]};sim.schermaData=data.scherma??={arma:0,vinte:[0,0,0,0,0],perse:0,bersagli:0};sim.arms=data.arms;Object.assign(sim,effects(data));sim.collected=new Set(data.coins);if(lan)quitLAN=connect(sim,prefs)}
 app.load(run,prefs.paint,data.chosen);wait=track?3:0;roundDone=false
 show('drive');if(app.riscalda())copri()
 if(!track){
  interact(sim);sim.doorAnim=null;if(sim.parked){sim.parked.nascosta=true}
  sim.tell(!inRegola(doc())?'PRIMA FAI DOCUMENTI E PATENTE · MUNICIPIO E AUTOSCUOLA':'RIVA NOVA · CHIAMA L’AUTO DAL TELEFONO QUANDO TI SERVE',3.6)
 }
 else sound.effect('tick')
 hintUntil=5.5
}
function end(){
 if(roundDone)return
 roundDone=true
 data.credits+=sim.mode==='time'?450:Math.max(350,1700-220*sim.pos)
 lapBest=Math.min(...sim.splits);record=!prefs.best[run.id]||lapBest<prefs.best[run.id]
 if(record){prefs.best[run.id]=lapBest;save()}
 standing=sim.order()
 if(mode==='cup'){
  standing.forEach((id,i)=>scores[id]+=pointsFor[i])
  standing.sort((i,j)=>scores[j]-scores[i])
 }
 show('result')
}
/** acquisti che si pagano con la carta, se è il metodo scelto e c'è del saldo */
let clacsonAlle=0
/** il clacson montato sul mezzo di chi gioca; uno lungo non si accavalla */
function clacson(){
 if(sim)sim.clacson=.45
 if(sim?.ride?.kind==='giulia'){sim.sirena=!sim.sirena;return}
 const n=sim&&!sim.ride&&officina.montaggio(data.chosen).cl||0,t=performance.now()/1000;if(n&&t<clacsonAlle)return
 clacsonAlle=t+officina.durata(n);sound.effect('horn'+(n||''))
}
const SPESE=/^(eat\d|vola\d|pagaspesa|medica|monta|aggiusta|wear|buy\w*|tyres|repair|respray|payfine|protect|camera\d)$/;let cassa=false
/** benzina a piedi, accanto alla pompa */
function faiBenzina(g){
 const conto=Math.floor(data.bank||0),need=(100-(sim.fuel??100))*1.6,carta=contoLibero()&&conto>=Math.min(need,8),modo=carta?'carta':'contanti'
 const no=rifornisci(sim,g,{bocca:(x,z)=>app.bocca(x,z,sim.body),soldi:carta?conto:data.credits,modo,suona:sound.effect,di:(t,s)=>sim.tell(t,s),paga:l=>{const n=Math.ceil(l*1.6);if(carta)conCarta(data,()=>{data.credits-=n},'Distributore Eni',dayClock.t);else data.credits=Math.max(0,data.credits-n);save();sim.tell('PIENO FATTO · -'+cr(n)+(carta?' CON LA CARTA':''),2.6)}})
 if(no)sim.tell(no,2.4)
}
function action(id,dir=1){
 if(!cassa&&SPESE.test(id)&&sim&&!run&&contoLibero()&&(data.bank||0)>=1){
  cassa=true;pagato='carta';try{conCarta(data,()=>action(id,dir),()=>/^eat/.test(id)?MENU[desk]?.[id[3]]?.[0]||'Bar':stall||places[shop]?.name||'Pagamento',dayClock.t)}finally{cassa=false;pagato='contanti'}
  save();if(screen==='store')show('store',id);return
 }
 sound.begin();sound.effect('click')
 switch(id){
 case 'friends':if(!prefs.sex){prefs.sex='m';heroNext='friends';show('hero');break}
  start(null);crew=friends(sim,prefs,{voip,voice:setVoice,nick,tel:onTel,num:onNum,challenge:c=>sim.share?.challenge(c),cloud});quitLAN=crew.close;bar()
  new Share(sim,{send:m=>window.phoneNet.send(m),me:()=>window.phoneNet.me(),nick:()=>conto.me&&window.phoneNet.lobby?.()?nick():prefs.nick&&prefs.nick!=='Pilota 07'?prefs.nick:'Pilota '+(window.phoneNet.me()+1),env:{get:()=>[Math.round(dayClock.t*1e4)/1e4,Math.round(weather.rain*100)/100,Object.keys(TEMPI).indexOf(weather.tipo),Math.round(weather.left),season.now],set([t,rain,tipo,left,se]){if(Math.abs(dayClock.t-t)>.002)dayClock.t=t;weather.rain=rain;weather.tipo=Object.keys(TEMPI)[tipo]||weather.tipo;weather.left=left+3;sim.sharedSeason=se}}})
  crew.open();break
 case 'invite':keys.clear();held.clear();crew.open();break
 case 'exitcar':if(sim.act){liftStop();break}{const m=!run&&accanto(sim);if(m){const n=TIPI[m.k].costo;if(sim.stars){sim.tell('LA TORRE NON TI FA DECOLLARE · TI STANNO CERCANDO',2.6);break}if(data.credits+(contoLibero()?data.bank||0:0)<n){sim.tell('NOLEGGIO '+cr(n)+' · NON BASTANO',2.4);break}const f=()=>{data.credits-=n};contoLibero()?conCarta(data,f,'Noleggio '+TIPI[m.k].nome,dayClock.t):f();save();closePhone();pilota(sim,m);app.center();hintUntil=sim.time+14;sim.tell(TIPI[m.k].nome.toUpperCase()+' · NOLEGGIO -'+cr(n),2.6);break}}if(sim.jail){sim.tell('SEI IN CELLA · PARLA CON LA GUARDIA',1.8);break}interact(sim);app.center();hintUntil=sim.time+5;break
 case 'talkPed':{
  const ped=nearestPed(sim)
  if(ped)chat.open(ped)
  break
 }
 case 'hitPed':{
  if(!sim?.parked||sim.act?.kind==='gesto'||sim.nuoto||sim.scavalca)break
  sim.punchHand=(sim.punchHand||1)*-1;sim.punch=.45
  if(spotHere(sim)?.act==='punch'){
   // al sacco: ogni 20 colpi si migliora
   sim.bagHit=1;sound.effect('crash');data.bag=(data.bag||0)+1;{const b=bodyOf(data);if(b.energia<2){sim.tell('SEI SFINITO · MANGIA O DORMI',2);break}b.energia-=.6;grow(b,{braccia:.22,fiato:.22});if(data.bag%20)sim.tell('COLPI '+data.bag%20+' / 20',1.2);else{Object.assign(sim,effects(data));sim.tell('BRACCIA '+Math.round(b.braccia)+' · FIATO '+Math.round(b.fiato),2.4);sound.effect('lap');save()}}
   break
  }
  const ped=nearestPed(sim)
  if(ped){
   ped.scared=4.5
   const dx=ped.x-sim.x,dz=ped.z-sim.z,l=Math.hypot(dx,dz)||1
   sim.a=Math.atan2(dx,-dz);ped.a=Math.atan2(dx,-dz);if(!ped.down){const pw=1+(sim.power||0)*.9;ped.down=3.2*pw;ped.kx=dx/l*3.4*pw;ped.kz=dz/l*3.4*pw;ped.up=1.3;ped.y=.02}
   sound.effect('crash')
   // una spinta non basta: chi guarda chiama la polizia solo se il pestaggio continua
   sim.insiste(3,24,'PESTAGGIO')
  }else sound.effect('focus')
  break
 }
 case 'robShop':
  // la rapina si fa davvero: dentro il negozio, con l'arma puntata sul cassiere
  show('drive')
  if(sim.robbed?.[shop]){sim.tell('LA CASSA È VUOTA · RIPASSA PIÙ TARDI',2.6);break}
  if(sim.parked&&sim.inside===shop){const c=clerkAt(shop);sim.look=Math.atan2(c.x-sim.x,sim.z-c.z);sim.tilt=0;app.center();if(!(sim.armed>0))sim.draw();sim.tell('PUNTA L’ARMA SUL CASSIERE',2.6)}
  else sim.tell('SCENDI, ENTRA E PUNTA L’ARMA SUL CASSIERE',3)
  break
 case 'tyres':
  if(data.credits<120)sim.tell('CREDITI INSUFFICIENTI',2.4)
  else{data.credits-=120;sim.tyres=100;sim.tell('GOMME NUOVE',2);sound.effect('lap');save();show('store','tyres')}
  break
 case 'refuel':{
  // dal benzinaio c'è anche il gommista; per la benzina si scende e si usa la pompa
  if(Math.abs(sim.v)>3){sim.tell('FERMATI ALLA POMPA');break}
  if(sim.tyres<50&&data.credits+(contoLibero()?data.bank||0:0)>=120){const f=()=>{data.credits-=120};contoLibero()?conCarta(data,f,'Gomme nuove',dayClock.t):f();sim.tyres=100;sim.tell('GOMME NUOVE · -120 CR',2.4);sound.effect('lap');save();if((sim.fuel??100)>99)break}
  if((sim.fuel??100)>99){sim.tell('SERBATOIO GIÀ PIENO');break}
  sim.v=0;interact(sim);app.center();if(sim.parked)sim.rifornisce=true;break}
 case 'liftHit':if(sim?.act)liftHit();break
 case 'liftStop':if(sim?.act)liftStop();break
 case 'open':
  if(sim?.act?.ballo){sim.act.cambia();break}
  if(sim?.act){liftHit();break}
  if(sim?.nuoto){if(!esciDallAcqua(sim))sim.tell('NUOTA FINO AL BORDO',1.4);break}
  {const q=!run&&sim?.parked?puntoFurgone(sim):null;if(q){usaFurgone(sim,q);app.center?.();break}}
  if(!run&&sim?.parked&&sim.inside<0&&!nearestPed(sim)&&!spotHere(sim)&&tuffo(sim))break
  if(!run&&sim?.parked&&!spotHere(sim)&&tuffabile(sim)?.tipo==='piscina'&&tuffo(sim))break
  if(sim?.scavalca||sim?.parked&&!spotHere(sim)&&!nearestPed(sim)&&scavalca(sim))break
  if(!run&&sim.ripeti&&!sim.jail&&!(sim.dead>0)){const r=sim.ripeti;buio('Riprova',r.m.title,()=>{if(riprova(sim,data))app.center?.()},500);break}
  if(!run&&daVendere(sim)){if(sim.stars||sim.report){sim.tell('PRIMA SEMINA LA POLIZIA',2);break}const n=daVendere(sim),nome=sim.ride.name||'Auto rubata';data.credits+=n;buio('Venduta a Rocco',nome+' · +'+cr(n),()=>{rendi(sim);app.center?.();sound.effect('cash');save()},900);break}
  {const p=nearPeer();if(p){askNumber(p.n);break}}
  if(!run&&!sim.parked&&!sim.act){const n=postoNave(sim);if(n){imbarca(n);break}}
  if(!run&&nearStation(sim)>=0){action('refuel');break}
  // chi hai davanti viene prima del negozio, se non sei già dentro
  if(sim.parked&&sim.inside<0&&nearestPed(sim)&&!spotHere(sim)){action('talkPed');break}
  if(sim.parked&&(places[sim.inside]?.room||spotHere(sim))){const q=spotHere(sim);if(!q)break;if(sim.job){sim.tell('CONSEGNA IN CORSO');break}const prima=fondi(),fermo=sim.act;useSpot(q)
   // le missioni degli edifici vogliono sapere cosa hai usato davvero: niente se non hai pagato o se il giro non è partito
   if(sim.story&&!(q.act==='candela'&&fondi()===prima)&&!(['relax','ballo','montagne','ruota','giostra','funivia','metro','nave'].includes(q.act)&&(!sim.act||sim.act===fermo)))sim.usato={act:q.act,inside:sim.inside};break}
  if(!sim.parked&&Math.abs(sim.v)<4&&officina.vicina(sim.x,sim.z)){shop=places.findIndex(p=>p.type==='tuning');lavora();break}
  shop=nearest(sim);item=0;desk=''
  if(shop<0){
   if(nearestPed(sim)){action('talkPed');break}
   break
  }
  if(Math.abs(sim.v)>4){sim.tell('FERMATI PER ENTRARE');break}
  if(sim.job){sim.tell('CONSEGNA IN CORSO');break}
  show('store');break
 case 'item':if(desk==='tuning'){officina.giraReparto(dir);show('store','item');break}if(desk){item+=dir;show('store','item');break}
  if(salone()){const l=listino();item=l[mod(l.indexOf(item)+dir,l.length)];show('store','item');break}
  item=mod(item+dir,shop===6?armList.length:shop===1?jobs.length:3);show('store','item');break
 case 'eat0':case 'eat1':case 'eat2':case 'eat3':case 'eat4':case 'eat5':case 'eat6':case 'eat7':case 'eat8':case 'eat9':{
  const r=buyFood(data,MENU[desk]?.[id[3]],sim.hp);if(!r.text)break
  sim.tell(r.text,2);if(r.ok){sim.hp=r.hp;bodyOf(data).energia=Math.min(100,bodyOf(data).energia+25);if(!r.eat)sound.effect('cash');save();if(r.eat&&sim.parked){const banco=desk;show('drive');consuma(r.eat,true,banco);break}}
  show('store',id);break}
 case 'metti0':case 'metti1':case 'metti2':case 'metti3':case 'metti4':{
  const r=metti(sim.cesto??=[],reparto,+id[5],BAG-(data.food?.length||0));if(!r.ok){sim.tell(r.text,2);break}
  show('drive');esegui(sim,[{tipo:'prende',dur:.9,meta:[.08,1.15,-.72],fai:()=>sound.effect('click')}],()=>sim.tell(r.text,2.4),{libero:true});break}
 case 'armasc0':case 'armasc1':case 'armasc2':statoScherma(sim).arma=+id[6];save();sound.effect('click');show('drive');sim.tell('ARMA: '+ARMI[+id[6]].nome.toUpperCase(),2);break
 case 'assalto0':case 'assalto1':case 'assalto2':case 'assalto3':case 'assalto4':{const i=+id[7],C=TORNEI[i];if(!torneoAperto(sim,i)||sim.act)break;if(sim.stars){sim.tell('NON ORA · TI STANNO CERCANDO',2);break}if(!paga(C.costo,C.nome)){nonBasta(C.costo);break}sound.effect('cash');save();show('drive');closePhone();inPedana(i);break}
 case 'skflip':sim.act?.flip?.();break
 case 'skpresa':sim.act?.presa?.();break
 case 'parasx':sim.act?.para?.(-1);break
 case 'paradx':sim.act?.para?.(1);break
 case 'gara0':case 'gara1':case 'gara2':{const i=+id[4],C=COPPE[i],k=kartLibero(sim);if(!aperta(sim,i))break;if(!k){sim.tell('NESSUN KART LIBERO AI BOX',2.4);break}if(!paga(C.costo,C.nome)){nonBasta(C.costo);break}
  sound.effect('cash');save();show('drive');closePhone();nap();k.ride.preso=true;board(sim,k);iscrivi(sim,i,true);app.center?.();sound.effect('click');sim.tell(C.nome.toUpperCase()+' · PARTI '+sim.kart.mio.pos+'° SU '+(C.rivali+1),3.4);break}
 case 'medica':if(sim.hp>=100){sim.tell('STAI GIÀ BENE',2);break}if(data.credits<VISITA){sim.tell('SERVONO '+cr(VISITA),2);break}data.credits-=VISITA;sim.hp=Math.min(100,sim.hp+40);sound.effect('lap');save();sim.tell('MEDICATO · SALUTE +40 · -'+VISITA+' CR',2.6);show('store','resume');break
 case 'svuota':(sim.cesto??=[]).length=0;sound.effect('click');show('store','resume');break
 case 'classe':classe=classe==='eco'?'bus':'eco';show('store',id);break
 case 'vola0':case 'vola1':case 'vola2':case 'vola3':case 'vola4':case 'vola5':{const i=+id[4],v=VOLI[i],n=v[classe];if(data.credits<n){sim.tell('SERVONO '+cr(n),2);break}data.credits-=n;data.biglietto={k:v.k,cls:classe,varco:i%2,carta:0};imbarco.passato=false;sound.effect('lap');save();sim.lines.push({who:'Biglietteria',text:'Ecco il biglietto per '+v.n+', volo '+v.v+', varco A'+(i%2+1)+'. Stampi la carta d’imbarco al totem o al check-in, poi scale mobili e controlli.',t:6});sim.tell('BIGLIETTO PER '+v.n.toUpperCase()+' · -'+cr(n),3);show('drive');break}
 case 'pagaspesa':{const C=sim.cesto??=[],n=totale(C),carta=pagato==='carta';if(!C.length)break;if(data.credits<n){sim.tell('SERVONO '+cr(n),2);break}
  data.credits-=n;const L=C.slice();show('drive');esegui(sim,[...L.map(()=>({tipo:fai?'tocca':null,dur:fai?.55:.4,inizio:()=>sound.effect('bip')})),{tipo:carta?'carta':'contanti',dur:1.5,meta:[.16,1.12,-.55],fai:()=>sound.effect(carta?'bip':'cash')}],()=>{const k=insacca(C,data.food??=[],BAG);save();sim.tell('SPESA PAGATA · -'+cr(n)+' · '+k+' PEZZI NELLO ZAINO',3)});break}
 case 'cauzione':{const J=sim.jail;if(!J)break;const n=J.cauzione;let ok=false;const f=()=>{ok=data.credits>=n;if(ok)data.credits-=n};if(data.credits>=n)f();else conCarta(data,f,'Cauzione',dayClock.t)
  if(!ok){J.detto='Con quello che hai non basta. Tratta, consegna la roba o aspetta.';show('store','tratta0');break}
  sound.effect('cash');fuoriDiCella('Cauzione pagata · -'+cr(n));break}
 case 'consegna':if(sim.jail){if(consegna(sim.jail))fuoriDiCella('Refurtiva riconsegnata');else show('store','cauzione')}break
 case 'tratta0':case 'tratta1':case 'tratta2':if(sim.jail){tratta(sim.jail,+id[6]);sim.lines.push({who:'Guardia',text:sim.jail.detto,t:3});show('store',sim.jail.pazienza>0?id:'cauzione')}break
 case 'taglio':taglio=mod(taglio+dir,TAGLI.length);show('store','taglio');break
 case 'versa':case 'versatutto':case 'preleva':{
  const r=sposta(data,id==='preleva'?-TAGLI[taglio]:id==='versa'?Math.min(TAGLI[taglio],data.credits):1e12,dayClock.t);sim.tell(r.text,2.2);if(r.ok){inMano+=r.n;sound.effect('cash');save();sportello.mostra(['Operazione riuscita','Saldo disponibile',cr(data.bank||0),r.text])}
  show('store',id);break}
 case 'wear':{
  const L=OUTFITS.map((o,i)=>i).filter(i=>desk==='fashion'||data.outfits.includes(i)),i=L[mod(item,L.length)]
  if(!data.outfits.includes(i)){if(data.credits<OUTFITS[i][2]){sim.tell('FONDI INSUFFICIENTI');break}data.credits-=OUTFITS[i][2];data.outfits.push(i)}
  prefs.outfit=data.outfit=i;sim.tell('COMPLETO '+OUTFITS[i][0].toUpperCase(),2);sound.effect('lap');save();show('drive');break}
 case 'buywatch':case 'sellwatch':{
  const i=mod(item,WATCHES.length),w=WATCHES[i];data.watches??=[]
  if(id==='sellwatch'){if(!data.watches.includes(i))break;data.watches=data.watches.filter(n=>n!==i);if(data.watch===i)data.watch=data.watches.at(-1)??null;data.credits+=Math.round(w.p*.8);sound.effect('cash')}
  else{if(!data.watches.includes(i)){if(data.credits<w.p){sim.tell('FONDI INSUFFICIENTI');break}data.credits-=w.p;data.watches.push(i);sound.effect('cash')}else sound.effect('click');data.watch=i;sim.tell((w.b+' '+w.n).toUpperCase()+' AL POLSO',2.4)}
  prefs.watch=data.watch;save();show('store','item');break}
 case 'crono':case 'cronozero':if(id==='crono')crono.flip();else crono.zero();sound.effect('click');if(screen==='store')show('store','crono');break
 case 'polso':
  if(!sim||run)break
  if(sim.polso){sim.polso=false;break}
  if(data.watch==null){sim.tell('NIENTE OROLOGIO AL POLSO · LI TROVI IN GIOIELLERIA',2.6);break}
  if(sim.parked?sim.armed>0||sim.act||sim.dead>0:!sim.cabin){if(!sim.parked)sim.tell('PASSA ALLA VISTA DALL’INTERNO',2);break}
  sim.polso=true;sound.effect('click');break
 case 'buyjewel':case 'selljewel':{
  const i=mod(item,JEWELS.length),[n,c]=JEWELS[i];data.jewels??=[]
  if(id==='selljewel'){if(!data.jewels.includes(i))break;data.jewels=data.jewels.filter(k=>k!==i);data.credits+=Math.round(c*.8)}
  else{if(data.jewels.includes(i))break;if(data.credits<c){sim.tell('FONDI INSUFFICIENTI');break}data.credits-=c;data.jewels.push(i);sim.tell(n.toUpperCase()+' · NELLA TUA CASSETTA',2.4)}
  sound.effect('cash');save();show('store','item');break}
 case 'payfine':{
  const n=400*sim.stars;if(data.credits<n){sim.tell('FONDI INSUFFICIENTI');break}
  data.credits-=n;sim.clearWanted('MULTA PAGATA · -'+cr(n));save();show('drive');break}
 case 'bet':bet=BETS[mod(BETS.indexOf(bet)+dir,BETS.length)];show('store','bet');break
 case 'beton':betOn=mod(betOn+dir,ONS.length);show('store','beton');break
 case 'motoOn':mostra.on=!mostra.on;sound.effect('click');show('store','motoOn');break
 case 'motoGas':mostra.gas=.75;break
 case 'motoCam':mostra.inq=(mostra.inq+1)%4;break
 case 'motoCompra':desk='';action('buy');break
 case 'spin':gamble();show('store',hand&&!hand.over?'hit':'spin');break
 case 'hit':case 'stand':if(hand&&!hand.over)settle(id==='hit');show('store',hand?.over?'spin':id);break
 case 'respray':
  if(data.credits<400)sim.tell('FONDI INSUFFICIENTI')
  else{
   goHome(sim);data.credits-=400;prefs.paint=(prefs.paint+1)%paints.length;if(data.tune?.[data.chosen])delete data.tune[data.chosen].v
   app.load(null,prefs.paint,data.chosen)
   sim.clearWanted('AUTO RIVERNICIATA · POLIZIA SEMINATA!')
   sound.effect('lap');save()
  }
  show('drive');break
 case 'scelta':{const s=officina.giraScelta(dir);if(s)sound.effect(s);show('store','scelta');break}
 case 'suonalo':sound.effect('horn'+(officina.banco.n||''));break
 case 'monta':{const n=officina.conto();if(n==null)break;if(data.credits<n){sim.tell('FONDI INSUFFICIENTI');break}
  data.credits-=n;const t=officina.monta();sim.spec=officina.specOf(data.chosen);sound.effect('avvita');sim.tell(t.toUpperCase(),2);save();show('store','scelta');break}
 case 'aggiusta':{const n=officina.contoRiparazione(sim.carHp??100,sim.tyres??100);if(data.credits<n){sim.tell('FONDI INSUFFICIENTI');break}
  data.credits-=n;sim.carHp=100;sim.tyres=100;sim.burn=sim.bent=0;sound.effect('avvita');sim.tell('COME NUOVA · CARROZZERIA E GOMME',2.2);save();show('store','scelta');break}
 case 'buygun':{const k=armList[item%armList.length],had=data.arms.own.includes(k);if(buyArm(data,k)){sim.tell(ARMS[k].name.toUpperCase()+(had?' · MUNIZIONI +'+ARMS[k].ammo:' ACQUISTATA'),2);sound.effect('draw');save()}else sim.tell('FONDI INSUFFICIENTI');show('store','buygun');break}
 case 'repair':
  if(data.credits<250)sim.tell('FONDI INSUFFICIENTI')
  else{data.credits-=250;sim.carHp=100;sim.burn=0;sim.tell('AUTO RIPARATA',2);sound.effect('lap');save()}
  show('drive');break
 case 'camera0':case 'camera1':{const t=prenota(data,places[shop].type,+id[6]);if(t){save();sound.effect('cash');sim.tell(t+' · PRENDI L’ASCENSORE O LE SCALE',3.2)}else sim.tell('CREDITI INSUFFICIENTI',2);show(t?'drive':'store');break}
 case 'faici':{const ok=paga(TARIFFE_DOC.ci,'Anagrafe');if(ok){faiCarta(doc(),Date.now());save();sound.effect('cash');sim.tell('CARTA D’IDENTITÀ PRONTA',2.6)}else nonBasta(TARIFFE_DOC.ci);show('store');break}
 case 'vaicomune':vaiLuogo('comune');show('drive');break
 case 'vaiscuola':vaiLuogo('autoscuola');show('drive');break
 case 'faicorso':{const ok=paga(TARIFFE_DOC.corso,'Autoscuola');if(ok){doc().corso=1;save();sound.effect('cash');sim.tell('ISCRITTO AL CORSO DI GUIDA',2.6)}else nonBasta(TARIFFE_DOC.corso);show('store');break}
 case 'qprova':quiz=nuovoQuiz(false,Date.now());sound.effect('click');show('store');break
 case 'qesame':{const ok=paga(TARIFFE_DOC.teoria,'Esame teoria');if(ok){quiz=nuovoQuiz(true,Date.now());sound.effect('click')}else nonBasta(TARIFFE_DOC.teoria);show('store');break}
 case 'qvero':case 'qfalso':if(quiz){rispondiQuiz(quiz,id==='qvero');sound.effect('click');if(quiz.esame){avantiQuiz(quiz);if(quiz.fine&&promossoQuiz(quiz)){doc().teoria=1;save();sound.effect('finish')}}}show('store');break
 case 'qavanti':if(quiz){avantiQuiz(quiz);sound.effect('click')}show('store');break
 case 'qbasta':case 'qfine':quiz=null;sound.effect('click');show('store');break
 case 'faipunti':{const ok=paga(TARIFFE_DOC.punti,'Recupero punti');if(ok&&recupera(doc())){save();sound.effect('cash');sim.tell('PUNTI RECUPERATI',2.6)}else if(!ok)nonBasta(TARIFFE_DOC.punti);show('store');break}
 case 'guidaprova':case 'guidaesame':{const es=id==='guidaesame',c=es?TARIFFE_DOC.esame:TARIFFE_DOC.prova,ok=paga(c,'Autoscuola');if(!ok){nonBasta(c);show('store');break}quiz=null;sim.inside=-1;sim.parked=null;sim.ride={kind:'scuola500'};sim.x=STALLO_SCUOLA[0];sim.z=STALLO_SCUOLA[1];sim.a=STALLO_SCUOLA[2];sim.v=0;sim.carHp=100;partiGuida(sim,es);save();sound.effect('lap');show('drive');break}
 case 'buyhome':if(transaction(data,'property',shop)){save();sound.effect('cash');sim.tell('L’ATTICO È TUO · BENVENUTO A CASA',3.4)}show('drive');break
 case 'buy':
  if(shop>=5&&!salone())break
  if(salone()&&!inRegola(doc())){sim.tell('SERVONO CARTA D’IDENTITÀ E PATENTE PER COMPRARE UN VEICOLO',3.4);sound.effect('crash');show('store');break}
  if(shop===1){sim.job={id:item,node:0,time:jobs[item].seconds};sim.tell('SEGUI GLI ANELLI')}
  else if(transaction(data,salone()?'car':'property',salone()?item:shop)){
   if(salone()){
    // l'auto ti aspetta fuori, col muso verso la strada
    const p=places[shop];if(p.room&&sim.parked){const u=p.room.uscita;[sim.x,sim.z]=u?place(LOTS.find(l=>l.kind===(p.type==='moto'?'riviera':'monaco')),...u):[p.x,p.z];sim.a=u?-p.dir*Math.PI/2:Math.PI;sim.vx=sim.vz=sim.turn=0;sim.inside=-1;app.center()}
    prefs.model=item;sim.spec=officina.specOf(item);prefs.paint=tinta(item)
    goHome(sim);sim.spec=officina.specOf(item);app.load(null,prefs.paint,item);sim.parked=null;sim.v=0
   }
   sim.tell(salone()?models[item].name:'ATTIVITÀ ACQUISTATA');sound.effect('lap')
  }
  show('drive');break
 case 'ownedCar':{
  const idx=mod(data.owned.indexOf(data.chosen)+dir,data.owned.length)
  data.chosen=prefs.model=data.owned[idx]
  show('garage','ownedCar');break
 }
 case 'helmet':
  prefs.helmet=!prefs.helmet
  if(screen==='drive')sim?.tell(prefs.helmet?'CASCO 07 INDOSSATO':'SENZA CASCO · VOLTO 07')
  else show(screen,'helmet')
  break
 case 'radioNext':
 case 'station':
  // se è spenta il primo tocco la riaccende sulla stessa stazione
  setRadio(true,prefs.radioOn?mod((prefs.station||0)+dir,stations.length):prefs.station||0)
  if(screen!=='drive')show(screen,'station')
  break
 case 'radioOnOff':setRadio(!prefs.radioOn);if(screen!=='drive')show(screen,'radioOnOff');break
 case 'spotifyToggle':
  openSpotifyDock($('#spotifyDock').hidden);break
 case 'closeSpotify':
  openSpotifyDock(false);break
 case 'loadSpotify':{
  const u=toSpotifyEmbed($('#spInput')?.value)
  if(u){prefs.spotifyUrl=u;prefs.station=3;sound.sync();openSpotifyDock(true);save()}
  break
 }
 case 'entraConto':save();accesso('');break
 case 'esciConto':save();registro.esci();chi=null;{const s=partitaDi(null);store.active=0;store.list=s.list}loadProfile(0);show('title');accesso('',false);break
 case 'switchProfile':
  loadProfile(mod(store.active+dir,store.list.length))
  show('profiles','switchProfile');break
 case 'saveNick':{
  const v=($('#nickBox')?.value||'').trim().replace(/[<>]/g,'').slice(0,18)||'Pilota 07'
  prefs.nick=v;names[0]=v;save();show('profiles','saveNick');break
 }
 case 'newProfile':{
  const n=store.list.length+1
  store.list.push({...defaultPrefs(),nick:'Pilota 0'+n})
  loadProfile(store.list.length-1)
  show('profiles','switchProfile');break
 }
 case 'delProfile':
  if(store.list.length>1){
   store.list.splice(store.active,1)
   loadProfile(Math.max(0,store.active-1))
   show('profiles')
  }
  break
 case 'exportSave':{
  const blob=new Blob([JSON.stringify(store,null,2)],{type:'application/json'})
  const a=document.createElement('a');a.href=URL.createObjectURL(blob)
  a.download='midnight-rebels-'+(prefs.nick||'pilota07').toLowerCase().replace(/\s+/g,'-')+'.json'
  a.click();URL.revokeObjectURL(a.href);break
 }
 case 'full':
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.().catch(()=>{})
  break
 case 'mute':prefs.mute=!prefs.mute;sound.sync();bar();break
 case 'free':if(!prefs.sex){prefs.sex='m';heroNext='free';show('hero');break}start(null);break
 case 'hero':heroNext=screen==='pause'?'pause':'title';show('hero');break
 case 'heroOk':prefs.sex||='m';save();if(heroNext==='free')start(null);else if(heroNext==='friends')action('friends');else show(heroNext);break
 case 'sex-m':case 'sex-f':prefs.sex=id[4];prefs.look=0;listPartner(prefs.sex);if(sim)sim.mate=null;save();sound.effect('click');show('hero',id);break
 case 'look-0':case 'look-1':case 'look-2':case 'look-3':prefs.look=+id[5];prefs.outfit=data.outfit=0;save();sound.effect('click');show('hero',id);break
 case 'genere':atlante.cambia(dir||1);show('map','genere');break
 case 'travel':{
  if(sim.jail||sim.presa){sim.tell('SEI IN CELLA',1.6);show('drive');break}
  if(sim.job){sim.job=null;sim.tell('MISSIONE ANNULLATA');show('drive');break}
  const q=atlante.scelto;if(!q){atlante.info('Scegli prima un luogo dall’elenco o dalla mappa');break}
  failStory(sim);goHome(sim);sim.parked=null;sim.inside=-1
  const label=q.nome.toUpperCase(),p=suScalo(q.x,q.z)?q:strada(q.x,q.z),{x,z}=p
  sim.reset();sim.x=x;sim.z=z;sim.a=p.a||0;if(inCountry(x)){const r=roadAt(x,z),q=along(roads[r.road],r.s);sim.a=q.a;sim.x=q.x+Math.cos(q.a)*2.9;sim.z=q.z+Math.sin(q.a)*2.9}sim.tell(label);app.center();show('drive');break
 }
 case 'protect':if(data.credits<650)sim.tell('FONDI INSUFFICIENTI');else{data.credits-=650;data.armor=true;sim.tell('OPERAZIONE COMPLETATA');save()}show('drive');break
 case 'resume':{const via=screen==='store'&&desk==='atm';show('drive');if(via)lasciaBancomat();break}
 case 'pause':show('pause');break
 case 'restart':
  if(run)start(run)
  else{failStory(sim);goHome(sim);sim.parked=null;sim.inside=-1;sim.reset();show('drive')}
  break
 case 'again':
 case 'start':scores=Array(6).fill(0);start(tracks[mode==='cup'?0:selected]);break
 case 'next':start(tracks[run.id+1]);break
 case 'back':show(screen==='options'?origin:screen==='hero'&&heroNext==='pause'?'pause':'title');break
 case 'options':origin=screen;show('options');break
 case 'mode':mode=Object.keys(labels)[mod(Object.keys(labels).indexOf(mode)+dir,3)];show('races',id);break
 case 'track':selected=mod(selected+dir,tracks.length);show('races',id);break
 case 'level':prefs.level=mod(prefs.level+dir,3);show('races',id);break
 case 'paint':prefs.paint=mod(prefs.paint+dir,paints.length);if(data.tune?.[data.chosen])delete data.tune[data.chosen].v;show('garage',id);break
 case 'fx':case 'music':case 'engineVol':
  prefs[id]=mod(Math.round((prefs[id]??.8)*10)+dir,11)/10
  prefs.mute=false;sound.sync();show('options',id);break
 case 'quality':{
  const cur=qualityLevels.findIndex(x=>Math.abs(x[1]-prefs.quality)<.08)
  prefs.quality=qualityLevels[mod((cur<0?2:cur)+dir,qualityLevels.length)][1];prefs.autoq=false
  app.resize(prefs.quality,prefs.shadows,prefs.reflect);show('options',id);break
 }
 case 'ritmo':{const L=Object.keys(RITMI);prefs.ritmo=L[mod(Math.max(0,L.indexOf(prefs.ritmo))+(dir||1),L.length)];save();show('options',id);break}
 case 'partitaApri':partitaApri();break
 case 'autoq':prefs.autoq=!prefs.autoq;adatta(prefs);app.resize(prefs.quality,prefs.shadows,prefs.reflect);save();show('options',id);break
 case 'reflect':prefs.autoq=false;prefs.reflect=!prefs.reflect;app.resize(prefs.quality,prefs.shadows,prefs.reflect);show('options',id);break
 case 'shadows':prefs.autoq=false;prefs.shadows=!prefs.shadows;app.resize(prefs.quality,prefs.shadows,prefs.reflect);show('options',id);break
 case 'tempo':{const L=['auto',...Object.keys(TEMPI)];prefs.tempo=L[mod(Math.max(0,L.indexOf(prefs.tempo))+(dir||1),L.length)];if(TEMPI[prefs.tempo])weather.tipo=prefs.tempo;else weather.left=20;save();show('options',id);break}
  case 'season':{const L=['auto',0,1,2,3];prefs.season=L[mod(L.indexOf(prefs.season??'auto')+(dir||1),5)];save();show('options',id);break}
 case 'calm':prefs.calm=!prefs.calm;show('options',id);break
 case 'camera':
  if(sim.act?.vola){volo.vista=volo.vista?0:1;sim.look=sim.a;sim.tilt=0;app.center();break}
  if(sim.parked){sim.look=sim.a;sim.tilt=0}
  else prefs.cam=(prefs.cam+1)%3
  app.center();break
 default:show(id)
 }
 save()
}
function back(){
 if(!$('#spotifyDock').hidden){openSpotifyDock(false);return}
 if(screen==='drive')action('pause')
 else if(screen==='pause'||screen==='map'||screen==='store')action('resume')
 else if(screen!=='title')action('back')
}
function navigate(dir){
 const list=[...document.querySelectorAll('#menu button:not(.salta),#actions button')]
 const i=list.indexOf(document.activeElement)
 list[mod(i+dir,list.length)]?.focus();sound.effect('focus')
}
function change(dir){
 const el=document.activeElement
 if(el?.matches('.choice'))action(el.dataset.act,dir)
 else if(screen==='map')action('genere',dir)
 else navigate(dir)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-act]')
 if(!button)return
 const left=e.target.closest('.choice strong svg:first-child')
 action(button.dataset.act,left?-1:1)
})
// un menu che si apre sotto il mouse fermo non cambia il pulsante scelto: conta solo il mouse che si muove
let topoX=-1,topoY=-1
const topo=e=>{topoX=e.clientX;topoY=e.clientY}
for(const k of ['pointermove','pointerdown'])document.addEventListener(k,topo,{passive:true})
menu.addEventListener('pointerover',e=>{
 const b=e.target.closest('button'),fermo=e.clientX===topoX&&e.clientY===topoY
 topo(e)
 if(b&&!fermo&&document.activeElement!==b&&e.pointerType==='mouse'){b.focus({preventScroll:true});sound.effect('focus')}
})
let padRadio=0,mouseAim=false
document.addEventListener('keydown',e=>{
 if(inRoom()){if(e.code==='Escape')document.activeElement?.blur();return}
 if(!app||e.altKey||e.ctrlKey||e.metaKey)return
 sound.begin()
 setInputMode('kb')
 const k=e.code
 if(k==='F11'){e.preventDefault();action('full');return}
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Escape'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(screen==='drive'&&sim?.act?.scherma&&!run&&/^(Key[WASD]|Arrow\w+)$/.test(k)){if(['KeyA','ArrowLeft'].includes(k))sim.act.para(-1);else if(['KeyD','ArrowRight'].includes(k))sim.act.para(1);else keys.add(k);return}
 if(screen==='drive'&&(sim?.act?.nave||sim?.act?.skate)&&!run){if(k==='KeyE')action('liftStop');else if(k==='Space'||k==='Enter')sim.act.salta?.();else if(k==='KeyF')sim.act.flip?.();else if(k==='KeyR')sim.act.presa?.();else if(/^(Key[WASD]|Arrow\w+|Shift\w+)$/.test(k))keys.add(k);if(!['Escape','Tab','KeyM'].includes(k))return}
 else if(screen==='drive'&&sim?.act&&!run){if(sim.act.vola){if(k==='KeyC')action('camera');else if(sim.act.vola==='viaggio'){if(['Space','Enter','KeyF'].includes(k))action('liftHit')}else if(k==='KeyE')action('liftStop');else if(/^(Key[WASD]|Arrow\w+)$/.test(k))keys.add(k);if(!['Escape','Tab','KeyM'].includes(k))return}else{if(['Space','Enter','KeyF'].includes(k))action('liftHit');else if(['KeyE','Escape','KeyW','KeyA','KeyS','KeyD'].includes(k))action('liftStop');return}}
 keys.add(k)
 if(k==='Tab'&&(!run&&screen==='drive'||screen==='map')){
  e.preventDefault();action(screen==='map'?'resume':'map')
 }
 else if(k==='Escape'||k==='KeyP'&&(screen==='drive'||screen==='pause'))back()
 else if(k==='KeyM')action('mute')
 else if(k==='KeyN'){if(!e.repeat){nDown=performance.now();clearTimeout(nTimer);nTimer=setTimeout(()=>openWheel('kb'),220)}}
 else if(k==='KeyO'&&screen==='drive'&&!run)action('polso')
 else if(k==='KeyK'&&sim?.polso){if(hasCrono(WATCHES[data.watch]))action('crono')}
 else if(k==='KeyL'&&sim?.polso)action('cronozero')
 else if(k==='KeyK')action('helmet')
 else if(k==='KeyH'&&screen==='drive'){prefs.lights=!prefs.lights;sim.tell(prefs.lights?'FARI ACCESI':'FARI SPENTI',1.2);sound.effect('click')}
 else if(screen==='film')action('title')
 else if(screen==='drive'){
  if(k==='KeyC')action('camera')
  if(k==='KeyB'&&!sim?.parked&&!voip.on)clacson()
  if(!run&&k==='KeyG')action('hitPed')
  if(!run&&k==='KeyQ'&&sim?.parked)sim.fire()
  if(!run&&k==='KeyE')action('exitcar')
  if(!run&&sim?.parked&&/^Digit[1-4]$/.test(k)){const g=armList[+k[5]-1];data.arms.own.includes(g)?sim.swap(g):sim.tell(ARMS[g].name.toUpperCase()+' · SI COMPRA ALL’ARMERIA',1.8)}
  if(!run&&k==='KeyF')action('open')
  if(k==='KeyR'&&!run&&sim?.parked)sim.reload()
  else if(k==='KeyR'){
   if(!run&&nearStation(sim)>=0)action('refuel')
   else{
    if(!run){failStory(sim);goHome(sim);sim.parked=null;sim.inside=-1;sim.reset()}
    else{sim.x=sim.vx=0;sim.v=0}
    app.center()
   }
  }
 }else{
  if(screen==='map'&&['Equal','NumpadAdd','BracketRight','Minus','NumpadSubtract','Slash'].includes(k)){atlante.lente(['Equal','NumpadAdd','BracketRight'].includes(k)?1.4:1/1.4);return}
  if(k==='ArrowDown'||k==='KeyS')navigate(1)
  if(k==='ArrowUp'||k==='KeyW')navigate(-1)
  if(k==='ArrowLeft'||k==='KeyA')change(-1)
  if(k==='ArrowRight'||k==='KeyD')change(1)
  if(k==='Enter'||k==='Space')document.activeElement?.click()
 }
})
document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyN'&&screen==='drive'){clearTimeout(nTimer);if(wheelOn())closeWheel(true);else action('radioOnOff')}})
function pause(){
 keys.clear();held.clear()
 if(inRoom()||!$('#spotifyDock').hidden)return
 if(screen==='drive')show('pause')
}
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){pause();sound.suspend()}else if(sound.context)sound.begin()
})
let drag
/** Gira la visuale a piedi; mirando il movimento è più fine */
function lookBy(dx,dy,k){const q=k*(sim.aiming?.5:1);sim.look=(sim.look??sim.a)+dx*q;sim.tilt=Math.max(-.61,Math.min(1.3,(sim.tilt||0)+dy*q*1.15))}
// il mouse lasciato per un menu, il telefono o l'auto torna da solo a guidare lo sguardo quando si è di nuovo a piedi
let riprendi=false
const riaggancia=()=>{if(!riprendi||screen!=='drive'||!sim?.parked||run||phoneOpen()||chat.on())return;riprendi=false;if(document.pointerLockElement!==canvas)try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas)return;if(screen!=='drive'||!sim?.parked||run||phoneOpen()||chat.on()){riprendi=true;document.exitPointerLock();return}if(Math.abs(e.movementX)<400)lookBy(e.movementX,e.movementY,.0024)})
canvas.onpointerdown=e=>{
 sound.begin()
 if(screen!=='drive'&&screen!=='garage'&&screen!=='store')return
 // a piedi il mouse comanda la visuale direttamente, come nei giochi d'azione: Esc lo libera
 if(e.pointerType==='mouse'&&screen==='drive'&&sim?.parked&&!run&&document.pointerLockElement!==canvas){try{canvas.requestPointerLock?.()?.catch?.(()=>{})}catch{}}
 drag=[e.clientX,e.clientY];if(document.pointerLockElement!==canvas)try{canvas.setPointerCapture(e.pointerId)}catch{}
}
canvas.onpointermove=e=>{
 if(!drag||document.pointerLockElement===canvas)return
 if((screen==='drive'||screen==='store'&&!giocata.vista&&!salone())&&sim?.parked&&!run){lookBy(e.clientX-drag[0],e.clientY-drag[1],.0042);drag=[e.clientX,e.clientY];return}
 app.rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]
}
canvas.onlostpointercapture=()=>{drag=null}
 for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{e.preventDefault();if(e.pointerType==='touch')setInputMode('touch');el.setPointerCapture(e.pointerId);held.set(e.pointerId,el.dataset.key);el.classList.add('down')}
 el.onlostpointercapture=e=>{held.delete(e.pointerId);el.classList.remove('down')}
}
/** dove sta ferma ogni levetta quando la lasci: quelle usate non tornano mai a zero esatto. Si impara da sola quando il valore non si muove più */
const riposo=[0,1,2,3].map(()=>({c:0,v:9,t:0}))
function tara(dt){for(let i=0;i<4;i++){const a=gamepad?.axes[i]||0,r=riposo[i];if(Math.abs(a-r.v)>.006){r.v=a;r.t=0}else if((r.t+=dt)>.7&&Math.abs(a)<.3)r.c=a}}
function axis(i){
 const c=riposo[i]?.c||0,a=(gamepad?.axes[i]||0)-c,m=.13
 return Math.sign(a)*Math.min(1,Math.max(0,Math.abs(a)-m)/(1-m-Math.abs(c)))
}
/** levetta dello sterzo: dolce vicino al centro, piena in fondo */
const volante=()=>{const a=axis(0);return Math.sign(a)*Math.abs(a)**1.3}
function pad(dt){
 const pads=navigator.getGamepads?.()||[]
 gamepad=null
 // Sceglie il controller giusto: prima quelli con mappatura standard, poi il più recente usato
 let pick=null
 for(const g of pads){
  if(!g||g.connected===false)continue
  if(!pick||(g.mapping==='standard')>(pick.mapping==='standard')||((g.mapping==='standard')===(pick.mapping==='standard')&&g.timestamp>pick.timestamp))pick=g
 }
 if(pick){
  // Normalizza: grilletti premuti valgono 1 anche se il valore analogico è 0;
  // i controller Sony senza mappatura standard (Firefox) hanno ✕○□△ in ordine diverso
  const raw=[...pick.buttons].map(b=>({pressed:!!b?.pressed,value:Math.max(b?.value||0,b?.pressed?1:0)}))
  const sony=pick.mapping!=='standard'&&/054c|sony|playstation|wireless controller/i.test(pick.id)
  const buttons=sony?raw.map((b,i)=>raw[[1,2,0,3][i]??i]??b):raw
  gamepad={axes:pick.axes,buttons,id:pick.id}
  tara(dt||.016)
  if(padInfo.id!==pick.id){padInfo.id=pick.id;for(const r of riposo)r.c=0;document.body.dataset.input='';setInputMode('pad')}
 }
 const btn=gamepad?.buttons.map(b=>b.pressed||(b.value||0)>.5)||[]
 btn[16]=axis(1)<-.55;btn[17]=axis(1)>.55
 btn[18]=axis(0)<-.55;btn[19]=axis(0)>.55
 const pressed=i=>btn[i]&&!previousPad[i]
 if(btn.some(Boolean)||axis(0)||axis(1)||axis(2)||axis(3)){
  setInputMode('pad')
  if(!sound.context)sound.begin()
 }
 const up=pressed(12)||pressed(16),down=pressed(13)||pressed(17)
 const left=pressed(14)||pressed(18),right=pressed(15)||pressed(19)
 if(document.getElementById('room').open){
  const options=[...document.querySelectorAll('#room button:enabled,#room input,#room textarea:not([hidden])')]
  const i=options.indexOf(document.activeElement)
  if(pressed(1)||pressed(9))$('#room').close()
  else if(pressed(0))options[Math.max(0,i)]?.click()
  else if(up||down||left||right)options[mod(i+(up||left?-1:1),options.length)]?.focus()
 }else if(pressed(9)||pressed(1)&&(screen!=='drive'))back()
 else if(screen==='drive'){
  // Y sali/scendi, RB visuale, freccia su telefono, freccia sinistra radio, a piedi LT mira e RT spara
  if(sim.act?.scherma&&!run){if(pressed(0)||pressed(7))sim.act.colpo();if(pressed(4))sim.act.para(-1);if(pressed(5))sim.act.para(1);if(pressed(1))sim.act.smetti();previousPad=btn;return}
  if((sim.act?.nave||sim.act?.skate)&&!run){if(pressed(1)||sim.act.nave&&pressed(3))action('liftStop');else if(pressed(0))sim.act.salta?.();else if(pressed(2))sim.act.flip?.();else if(pressed(3))sim.act.presa?.();else if(pressed(8))action('map');previousPad=btn;return}
  if(sim.act?.vola&&!run){if(pressed(5))action('camera');else if(pressed(8))action('map');else if(pressed(11)){sim.look=sim.a;sim.tilt=0;app.center()}else if(sim.act.vola==='viaggio'){if(pressed(0)||pressed(4))action('liftHit')}else if(pressed(3))action('liftStop');previousPad=btn;return}
  if(sim.act&&!run){if(pressed(12)||pressed(0))action('liftHit');else if(pressed(5)||pressed(1))action('liftStop');previousPad=btn;return}
  if(sim.share?.invite&&!phoneOpen()&&pressed(12)){sim.share.join();previousPad=btn;return}
  if((ringing||asking)&&!phoneOpen()){if(pressed(12)){answer();previousPad=btn;return}if(pressed(1)){refuse();previousPad=btn;return}}
  if(phoneOpen()){phonePad(pressed);previousPad=btn;return}
  if(chat.on()){chat.pad(pressed);previousPad=btn;return}
  if(sim.polso&&!run&&(pressed(5)||pressed(1))){action('polso');previousPad=btn;return}
  if(sim.polso&&!run&&pressed(2)){if(hasCrono(WATCHES[data.watch]))action('crono');previousPad=btn;return}
  if(sim.polso&&!run&&pressed(3)){action('cronozero');previousPad=btn;return}
  if(pressed(5)&&sim.parked&&!run&&data.watch!=null){action('polso');previousPad=btn;return}
  if(pressed(5))action('camera')
  if(!run&&pressed(3))action('exitcar')
  // a piedi: freccia giù cambia arma, freccia destra ricarica
  if(!run&&sim.parked&&pressed(13))sim.swap(1)
  if(!run&&sim.parked&&pressed(15))sim.reload()
  if(!run&&pressed(12)){openPhone();previousPad=btn;return}
  // Radio: un colpo di freccia sinistra la accende o la spegne; tenendola premuta si apre la ruota (levetta destra, rilascia per confermare)
  const holdL=!!gamepad?.buttons[14]?.pressed
  if(holdL&&!wheelOn()){if(!padRadio)padRadio=performance.now();else if(performance.now()-padRadio>260)openWheel()}
  if(!holdL&&padRadio){if(!wheelOn())action('radioOnOff');padRadio=0}
  if(wheelOn()&&wheelBy==='pad'){const ax=gamepad.axes[2]||0,ay=gamepad.axes[3]||0;if(Math.hypot(ax,ay)>.45)wheelAim(Math.atan2(ay,ax));if(!holdL)closeWheel(true);previousPad=btn;return}
  if(!run&&sim.parked&&(gamepad?.buttons[7]?.value||0)>.5)sim.fire()
  if(!run&&pressed(4))action('open')
  if(pressed(15)&&!sim.parked){prefs.lights=!prefs.lights;sim.tell(prefs.lights?'FARI ACCESI':'FARI SPENTI',1.2);sound.effect('click')}
  if(!run&&sim.parked&&pressed(1))action('hitPed')
  if(!run&&pressed(8))action('map')
  if(!run&&sim.friends&&pressed(10)&&!voip.on)action('invite')
  else if(pressed(10)&&!sim.parked)clacson()
  if(pressed(11)){
   if(sim.parked){sim.look=sim.a;sim.tilt=0}
   else if(run)sim.x=sim.vx=sim.v=0
   else sim.reset()
   app.center()
  }
 }else if(screen==='map'&&(pressed(8)||pressed(2)||pressed(3)||pressed(11))){if(pressed(8))action('resume');else if(pressed(2))atlante.mirino();else if(pressed(3))action('travel');else atlante.tutto()
 }else if(pressed(0)){
  if(screen==='film')action('title')
  // se nessun pulsante ha il fuoco (es. appena aperto), A preme la voce selezionata del menu
  else (document.activeElement?.matches?.('button,[data-act]')?document.activeElement:document.querySelector('main button'))?.click()
 }else if(up)navigate(-1)
 else if(down)navigate(1)
 else if(left)change(-1)
 else if(right)change(1)
 if(!drag&&!inRoom()&&(screen==='garage'||(screen==='drive'&&!sim.parked))&&(axis(2)||axis(3))){
  app.rotate(axis(2)*dt*465,axis(3)*dt*195)
  // la visuale resta dove la lasci: R3 la rimette dietro al veicolo
  if(!looking&&screen==='drive'&&!detto){detto=true;sim?.tell(key(11,'C')+' · RIMETTI LA VISUALE AL CENTRO',2.6)}
  looking=true
 }else if(!drag&&!inRoom()&&screen==='store'&&sim?.parked&&!run&&(axis(2)||axis(3))){if(giocata.vista||salone())app.rotate(axis(2)*dt*465,axis(3)*dt*195);else sguardo(sim,dt,{pan:axis(2),pitch:axis(3)})
 }else if(!drag)looking=screen==='garage'&&looking
 previousPad=btn
}
function input(){
 const down=(...codes)=>codes.some(c=>keys.has(c)||[...held.values()].includes(c))
 const b=i=>!!gamepad?.buttons[i]?.pressed
 const trigger=i=>{const v=Math.max(gamepad?.buttons[i]?.value||0,Number(b(i)));return v>.04?v:0}
 const foot=!!sim?.parked
 // le frecce del pad sono telefono, radio e fari: si guida con levetta e grilletti. A piedi i grilletti mirano e sparano, non camminano
 const side=Number(down('ArrowRight','KeyD'))-Number(down('ArrowLeft','KeyA'))
 return {steer:side||(foot?0:volante()),side:foot?axis(0):0,forward:foot?-axis(1):0,pan:axis(2),pitch:axis(3),
  aim:foot&&!wheelOn()&&(trigger(6)>.3||mouseAim),
  gas:down('ArrowUp','KeyW')?1:foot?0:trigger(7),brake:down('ArrowDown','KeyS')?1:foot?0:trigger(6),
  drift:down('Space')||b(2),boost:down('ShiftLeft','ShiftRight')||b(0),back:down('KeyV')||(!!run&&b(4)),
  // moto: levetta sinistra tirata giù (o X) alza la ruota davanti
  lift:foot?0:Math.max(axis(1),down('KeyX')?1:0),stick:!!gamepad&&!mouseAim,
  horn:!voip.on&&down('KeyB')||(!sim?.friends&&b(10))}
}
function map(el,track,driver){
 const c=el.getContext('2d'),w=el.width,h=el.height
 c.clearRect(0,0,w,h);c.save();c.translate(w/2,h/2)
 function path(color,width){
  c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round';c.lineCap='round';c.stroke()
 }
 function dot(x,y,size,color){
  c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fillStyle=color;c.fill();path('#121326',2)
 }
 if(track){
  const pts=track.points.filter((p,i)=>i%16===0)
  const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  const ratio=Math.min((w-48)/(r-l),(h-48)/(b-t))
  const xy=p=>[(p.x-(l+r)/2)*ratio,(p.z-(t+b)/2)*ratio]
  c.beginPath();for(const p of pts)c.lineTo(...xy(p));c.closePath()
  path('#100d22ce',driver?22:14);path('#ffedda',driver?9:6)
  if(driver){
   for(const f of driver.foes)dot(...xy(track.sample(f.s)),8,'#ff5538')
   dot(...xy(track.sample(driver.s)),13,'#5affeb')
  }else dot(...xy(pts[0]),8,'#ff5538')
 }else{
  const {x,z,a}=driver,r=.765
  const flash=driver.stars?(Math.sin(time*14)>0?'#ff2e3b':'#2e8cff'):'#ffffff75'
  c.beginPath();c.arc(0,0,w*.486,0,Math.PI*2);c.fillStyle='#0d1124de';c.fill();path(flash,driver.stars?5.5:4);c.clip()
  c.rotate(-a);c.scale(r,r);c.translate(-x,-z)

  // Detailed coastline, sea promenade & urban building footprints
  c.fillStyle='#1b5878';c.fillRect(15,N-320,420,S-N+640)
  c.fillStyle='#2a7496';c.fillRect(15,N-320,10,S-N+640);if(z<-150)spiaggia(c)
  if(x<XL+260)rough(c,14,'#2c3042')
  if(z>S-330)scalo(c,'#2c3042')
  // si disegna solo quello che entra nel cerchio
  const G=242,b0=Math.max(XL,XL+Math.floor((x-G-XL)/D)*D),b1=Math.min(0,x+G),k0=Math.max(N,N+Math.floor((z-G-N)/D)*D),k1=Math.min(S,z+G)
  for(let bx=b0;bx<b1;bx+=D)for(let bz=k0;bz<k1;bz+=D){
   const isPark=PARCHI.some(q=>q[0]===bx+D/2&&q[1]===bz+D/2)
   c.fillStyle=isPark?'#1c3d38':'#1b1e34'
   c.beginPath();c.roundRect(bx+12,bz+12,D-24,D-24,7);c.fill()
   c.strokeStyle='#2f3554';c.lineWidth=1.5;c.beginPath();c.roundRect(bx+17,bz+17,D-34,D-34,4);c.stroke()
  }
  // Explorable shop interior footprints on minimap
  for(const p of places){
   if(p.x0>x+G||p.x1<x-G||p.z0>z+G||p.z1<z-G)continue
   c.fillStyle=p.hue+'55'
   c.fillRect(p.x0,p.z0,p.x1-p.x0,p.z1-p.z0)
  }
  for(const s of fuelStops){c.fillStyle='#ffd23e';c.fillRect(s.x-4,s.z-7,8,14)}
  // Roads & center dashed markings
  c.beginPath()
  if(b1>=b0&&k1>=k0){const u0=Math.max(XL,x-G),u1=Math.min(0,x+G),v0=Math.max(N,z-G),v1=Math.min(S,z+G)
   for(let j=b0;j<=u1;j+=D){c.moveTo(j,v0);c.lineTo(j,v1)}
   for(let j=k0;j<=v1;j+=D){c.moveTo(u0,j);c.lineTo(u1,j)}}
  path('#2c3042',30);path('#9da3b4',21)
  c.setLineDash([6,8]);path('#f7eee2',1.6);c.setLineDash([])
  isole(c,x,z,G)

  // Active GPS street route line to target
  const nav=navpoint(driver)
  if(nav){
   c.beginPath();for(const q of route(x,z,nav.x,nav.z))c.lineTo(...q)
   path(driver.goal?'#ffd23ed0':'#46ffe0bb',7)
  }

  for(const t of driver.traffic)if(Math.hypot(t.x-x,t.z-z)<215)dot(t.x,t.z,3.8,'#dce7ff')
  if(driver.peds)for(const p of driver.peds)if(Math.hypot(p.x-x,p.z-z)<130)dot(p.x,p.z,2.7,'#ffd29d')

  // Police patrols, vision cones & helicopters
  if(driver.cops){
   for(const cop of driver.cops){
    if(!cop.active)continue
    if(cop.ferma){dot(cop.x,cop.z,6,'#2e6bff');continue}
    c.save();c.translate(cop.x,cop.z);c.rotate(cop.a)
    c.beginPath();c.moveTo(0,0);c.arc(0,0,54,-Math.PI*.72,-Math.PI*.28);c.closePath()
    c.fillStyle=Math.sin(time*14+cop.id)>0?'rgba(45,140,255,.22)':'rgba(255,48,64,.22)';c.fill()
    c.restore()
    dot(cop.x,cop.z,7,Math.sin(time*16+cop.id)>0?'#2e94ff':'#ff2e44')
   }
  }
  if(driver.helis){
   for(const hl of driver.helis){
    if(!hl.active)continue
    c.beginPath();c.arc(hl.tx,hl.tz,18,0,Math.PI*2);c.fillStyle='rgba(215,242,255,.18)';c.fill()
    dot(hl.x,hl.z,8.5,'#ffffff')
   }
  }

  const north=-a
  stops.forEach(([u,v],i)=>{if(!driver.collected.has(i))dot(u,v,10.5,'#ffb047')})
  c.translate(x,z);c.scale(1/r,1/r);c.rotate(a)
  c.fillStyle='#fff';c.font='bold 21px sans-serif';c.textAlign='center'
  c.fillText('N',Math.sin(north)*143,7-Math.cos(north)*143)
  const dest=nav||driver.next()
  const mark=(px,pz,color,size)=>{
   const ang=Math.atan2(px-x,z-pz)-driver.a,dist=Math.min(156,Math.hypot(px-x,z-pz)*r)
   dot(Math.sin(ang)*dist,-Math.cos(ang)*dist,size,color)
  }
  // luoghi utili con il loro segno; la casa resta sempre sul bordo, come una bussola
  for(const q of luoghi()){const d=Math.hypot(q.x-x,q.z-z),casa=q.t==='casa';if(d>215&&!casa)continue;const ang=Math.atan2(q.x-x,z-q.z)-driver.a,m=Math.min(casa?154:166,d*r);segno(c,q.t,Math.sin(ang)*m,-Math.cos(ang)*m,casa&&d>215?11:14.5)}
  if(driver.parked)mark(driver.parked.x,driver.parked.z,'#ffffff',9)
  if(driver.people)for(const peer of driver.people.values())mark(peer.px,peer.pz,'#80a1ff',6.5)
  if(nav)mark(dest.x,dest.z,driver.goal?'#ffd23e':'#55ffe1',14)
  for(const l of driver.leads||[]){
   if(l.edificio){if(Math.hypot(l.x-x,l.z-z)<120)mark(l.x,l.z,'#ffd23e',7);continue}
   // lettera di chi ti dà lavoro: sempre sul bordo, come una bussola
   const ang=Math.atan2(l.x-x,z-l.z)-driver.a,dist=Math.min(150,Math.hypot(l.x-x,l.z-z)*r),lx=Math.sin(ang)*dist,ly=-Math.cos(ang)*dist
   dot(lx,ly,14,l.color);c.fillStyle='#14141f';c.font='900 21px Cond';c.textAlign='center';c.fillText(l.letter,lx,ly+7)
  }
  for(const o of driver.actors||[])if(o.foe&&!(o.down>0)&&Math.hypot(o.x-x,o.z-z)<200)mark(o.x,o.z,'#ff3b30',7)
  if(dest&&dest.dist>216&&!nav){
   const dir=Math.atan2(dest.x-x,z-dest.z)-a
   dot(158*Math.sin(dir),-158*Math.cos(dir),9.5,'#ffb047')
  }
  c.beginPath();c.moveTo(0,-20);c.lineTo(15,16);c.lineTo(0,9);c.lineTo(-15,16);c.closePath()
  c.fillStyle='#65fff5';c.fill();path('#181727',3)
 }
 c.restore()
}

/** strade, lago e colline fuori città su una mappa */
let ways,costa,kartVia
const rough=(c,w,edge)=>{
 if(!ways){costa=new Path2D();for(const [i,[x,z]] of contorno(52,20).entries())i?costa.lineTo(x,z):(costa.moveTo(XL-18,z),costa.lineTo(x,z));costa.lineTo(XL-18,BOTTOM);costa.closePath();ways=new Path2D();for(const r of roads)r.p.forEach((p,i)=>i?ways.lineTo(p[0],p[1]):ways.moveTo(p[0],p[1]))}
 c.fillStyle='#22402f';c.fill(costa)
 c.fillStyle='#2f6d8c';c.beginPath();c.arc(LAKE.x,LAKE.z,LAKE.r,0,7);c.fill()
 c.fillStyle='#4a4038';c.fillRect(VILLAGE.x0,VILLAGE.z-26,VILLAGE.x1-VILLAGE.x0,52)
 if(!kartVia){kartVia=new Path2D();PISTAKART.forEach((p,i)=>i?kartVia.lineTo(p.x,p.z):kartVia.moveTo(p.x,p.z));kartVia.closePath()}
 c.save();c.lineJoin=c.lineCap='round';c.strokeStyle='#d8432f';c.lineWidth=13;c.stroke(kartVia);c.strokeStyle='#c9ccd6';c.lineWidth=8;c.stroke(kartVia);c.strokeStyle='#e9edf5';c.lineWidth=7;c.beginPath();c.moveTo(LINEA.x,LINEA.z0);c.lineTo(LINEA.x,LINEA.z1);c.stroke();{c.save();c.beginPath();for(let z=ROTTA.n;z<=ROTTA.s;z+=8)c.lineTo(corsia(z),z);c.strokeStyle='#dff1ff';c.lineWidth=3.5;c.setLineDash([10,11]);c.stroke();c.setLineDash([]);c.lineWidth=11;c.strokeStyle='#cfd3da';for(const p of PORTI){c.beginPath();c.moveTo(15,p.asse);c.lineTo(66,p.asse);c.stroke();c.fillStyle='#cfd3da';c.fillRect(61,p.z0,26,p.z1-p.z0)}c.restore()}c.beginPath();c.moveTo(LINEA.x,LINEA.z0);c.lineTo(LINEA.x,LINEA.z1);c.strokeStyle='#2f78c8';c.lineWidth=4;c.setLineDash([14,8]);c.stroke();c.setLineDash([]);c.strokeStyle=edge;c.lineWidth=w+8;c.stroke(ways);c.strokeStyle='#9da3b4';c.lineWidth=w;c.stroke(ways);for(const o of ROTATORIE){c.beginPath();c.arc(o.x,o.z,o.R+4,0,7);c.fillStyle='#9da3b4';c.fill();c.beginPath();c.arc(o.x,o.z,o.r+2,0,7);c.fillStyle='#3f7a4c';c.fill()}c.restore()
}
/** aeroporto sulle mappe: piattaforma, strada d'accesso, pista, raccordi, aerostazione */
const scalo=(c,bordo)=>{
 c.fillStyle='#1d2433';for(const [a,b,e,f] of PIATTA)c.fillRect(a,e,b-a,f-e);c.fillStyle='#22402f';c.fillRect(PIATTA[1][0]+8,918,PIATTA[1][1]-PIATTA[1][0]-16,54)
 c.fillStyle='#3b4254';c.fillRect(-276,664,240,210);c.fillRect(-640,832,300,40);c.fillStyle='#4a5166';c.fillRect(RACC.x0,RACC.z-RACC.w/2,RACC.x1-RACC.x0,RACC.w);for(const x of RACCORDI)c.fillRect(x-11,RACC.z,22,PISTA.z-RACC.z)
 c.fillStyle='#6d748c';c.fillRect(PISTA.x0,PISTA.z-PISTA.w/2,PISTA.x1-PISTA.x0,PISTA.w);c.fillStyle='#fff4dd';for(let x=PISTA.x0+60;x<PISTA.x1-60;x+=60)c.fillRect(x,PISTA.z-1.2,30,2.4)
 c.fillStyle='#8fd0ff';c.fillRect(SCALO.u-26,SCALO.z-42,48,84);c.fillStyle='#7b8296';c.fillRect(HANGAR.x-22,HANGAR.z-15,44,30)
 c.fillStyle=bordo;c.fillRect(VIA.x-15,618,30,VIA.z1-618);c.fillStyle='#9da3b4';c.fillRect(VIA.x-10.5,618,21,VIA.z1-618)
}
/** rotatorie di città sulle mappe; solo quelle entro G metri da (x,z) */
function isole(c,x=0,z=0,G=1e9){for(const o of ROTONDE)if(Math.abs(o.x-x)<G&&Math.abs(o.z-z)<G){c.beginPath();c.arc(o.x,o.z,18,0,7);c.fillStyle='#9da3b4';c.fill();c.beginPath();c.arc(o.x,o.z,7.5,0,7);c.fillStyle='#3f7a4c';c.fill()}}
/** strumenti di volo: velocità, quota, salita, motore, stallo; nuvole davanti al finestrino nel volo di linea */
function quadro(city){
 let e=$('#volo'),n=$('#nuvole');if(!e){e=document.createElement('div');e.id='volo';$('#dial').parentNode.append(e);n=document.createElement('div');n.id='nuvole';document.body.prepend(n)}
 const m=city&&volo.m,V=city&&volo.viaggio;e.hidden=!m;document.body.classList.toggle('invola',!!m);document.body.classList.toggle('aereo',!!V);n.style.opacity=V?V.nuvole:0;if(!m)return
 const g=sottoAereo(m.x,m.z),q=(a,b,c)=>'<div><small>'+a+'</small><b>'+b+'</b><i>'+c+'</i></div>',T=TIPI[m.k];setHtml('#volo',q('Velocità',Math.round(Math.hypot(m.v,m.terra?0:m.vy)*3.6),'km/h')+q('Quota',Math.max(0,Math.round(m.y-g)),'m')+q('Salita',(m.vy>=0?'+':'')+m.vy.toFixed(1),'m/s')+'<div class="gas"><small>'+(T.eli?'Rotore':'Motore')+'</small><s><u style="width:'+Math.round((T.eli?m.giri:m.thr)*100)+'%"></u></s></div>'+(volo.stallo?'<strong>STALLO · ABBASSA IL MUSO</strong>':T.eli||!m.terra?'':m.v>T.vs*1.06?'<strong class="ok">ALZA IL MUSO</strong>':''))
}
/** contanti e conto sempre visibili in alto; a ogni spesa o incasso il numero dice di quanto è cambiato */
let visti=null
// la salute sta subito a destra dei soldi: la distanza si rimisura quando cambiano cifre, caratteri o finestra
new ResizeObserver(([q])=>{const l=q.target.offsetWidth;if(l)document.body.style.setProperty('--soldi',l+'px')}).observe($('#soldi'))
function soldi(){
 const e=$('#soldi'),on=!!sim&&/^(drive|store|pause|map|result|options)$/.test(screen);if(e.hidden===on)e.hidden=!on;if(!on||cassa)return
 const v=[Math.floor(data.credits),Math.floor(data.bank||0)];if(visti&&visti.chi===data&&visti[0]===v[0]&&visti[1]===v[1])return
 for(const i of [0,1]){const q=e.children[i],d=visti?.chi===data?v[i]-visti[i]:0;q.querySelector('b').textContent=cr(v[i]);if(d){const t=document.createElement('i');t.className=d<0?'meno':'piu';t.textContent=(d<0?'−':'+')+Math.abs(d).toLocaleString('it-IT');q.querySelector('i')?.remove();q.append(t);t.onanimationend=()=>t.remove()}}
 visti=v;visti.chi=data
}
/** mappa grande: elenco, zoom e segnalino */
const atlante=new Mappa({sim:()=>sim,aperta:()=>screen==='map',meta:navpoint,percorso:route,fatto:id=>(data.work?.[id]||0)>0,suono:n=>sound.effect(n),tasto:n=>key(n,''),modo:()=>padActive?'pad':touchActive?'touch':'kb',pad:()=>padActive&&gamepad?{x:axis(2),y:axis(3),zoom:(gamepad.buttons[7]?.value||0)-(gamepad.buttons[6]?.value||0)}:null})
let mappaT=0
function dashboard(){
 const m=(n,v)=>'<div><small>'+n+'</small><b>'+v+'</b></div>'
 const city=!run,dest=city&&sim.next()
 const labels=city?m('Gettoni',sim.collected.size+'<span> / '+stops.length+'</span>')+m('Più vicino',dest?Math.round(dest.dist)+' <span>m</span>':'Fatto'):
  (sim.mode==='time'?'':m('Posizione',sim.pos+'<span> / 6</span>'))+m('Giro',sim.lap+'<span> / '+sim.laps+'</span>')+m('Tempo',clock(sim.time))
 $('#stats').innerHTML=city?m('Salute',Math.ceil(sim.hp??100)+'%')+(sim.carHp<95?m(sim.vtype==='boat'?'Barca':sim.vtype==='moto'?'Moto':'Auto',Math.ceil(sim.carHp)+'%'):'')+(sim.dirty?m('Refurtiva',cr(sim.dirty)):'')+(sim.cesto?.length?m('Cestino',sim.cesto.length+' · '+cr(totale(sim.cesto))):'')+m(sim.job?'Consegna':'Gettoni',sim.job?Math.ceil(sim.job.time)+' s':sim.collected.size+'/'+stops.length)+(sim.net?m(sim.friends?'Amici':'LAN',sim.net):'')+(sim.job?m('Tappa',Math.round(navpoint(sim).dist)+' m'):''):labels
 const i=city&&!sim.act?.vola?nearest(sim):-1,ped=city&&sim.inside<0&&!sim.act?.vola?nearestPed(sim):null
 const peer=city?nearPeer():null,spot=city&&!sim.act?spotHere(sim):null,hall=city&&sim.parked&&places[sim.inside]?.room
 const btn=sim.nuoto?acquaTasti():sim.polso?'<button data-act="polso">'+key(5,'O')+' · Abbassa il polso</button>'+(hasCrono(WATCHES[data.watch])?'<button data-act="crono">'+key(2,'K')+' · '+(crono.on?'Ferma':'Avvia')+' il cronografo</button>'+(crono.t&&!crono.on?'<button data-act="cronozero">'+key(3,'L')+' · Azzera</button>':''):''):city?(sim.act?.kind==='letto'?'<button data-act="liftStop">'+key(1,'E')+' · Alzati dal lettino</button>':sim.act?.scherma?'<button data-act="liftHit">'+key(0,'SPAZIO')+' · Affondo</button>'+(sim.act.muro?'':'<button data-act="parasx">'+key(4,'A')+' · Para a sinistra</button><button data-act="paradx">'+key(5,'D')+' · Para a destra</button>')+'<button data-act="liftStop">'+key(1,'E')+' · Ritirati</button>':sim.act?.skate?'<button data-act="liftHit">'+key(0,'SPAZIO')+' · Salta</button><button data-act="skflip">'+key(2,'F')+' · Kickflip</button><button data-act="skpresa">'+key(3,'R')+' · Grab</button><button data-act="liftStop">'+key(1,'E')+' · Scendi dallo skate</button>':sim.act?.nave?'<button data-act="liftStop">'+key(1,'E')+' · '+(traghetto.ferma>=0&&traghetto.rampa>.6?'Scendi al '+PORTI[traghetto.ferma].nome:'In navigazione per il '+PORTI[traghetto.prossimo].nome)+'</button>':sim.act?.vola==='viaggio'?'<button data-act="liftHit">'+key(0,'F')+' · Avanti</button><button data-act="camera">'+key(5,'C')+' · Cambia vista</button>':sim.parked&&!vicinoAlMezzo()&&!accanto(sim)&&!sim.act?.vola?'':'<button data-act="exitcar">'+key(3,'E')+' · '+(!sim.parked||sim.act?.vola?'Scendi':daChiudere(sim)?'Chiudi il cassone':accanto(sim)?'Pilota '+TIPI[accanto(sim).k].nome+' · '+cr(TIPI[accanto(sim).k].costo):boardable(sim)&&Math.hypot(sim.x-sim.parked.x,sim.z-sim.parked.z)>1.6?boardable(sim).ride.type==='boat'?boardable(sim).ride.kind==='pedalo'?boardable(sim).ride.preso?'Sali sul pedalò':'Noleggia il pedalò · 15 CR':'Sali in barca':boardable(sim).ride.type==='moto'?'Prendi la moto':boardable(sim).ride.preso?'Sali':(boardable(sim).ride.famosa?'Scassina ':'Ruba ')+(boardable(sim).ride.name||'auto'):stealable(sim)&&Math.hypot(sim.x-sim.parked.x,sim.z-sim.parked.z)>3.4?'Ruba '+(nomeDi(FLEET[stealable(sim).kind]?.[0])||'auto'):'Sali')+'</button>')+(sim.ripeti&&!sim.jail&&!(sim.dead>0)?'<button data-act="open">'+key(4,'F')+' · Riprova la missione</button>':daVendere(sim)?'<button data-act="open">'+key(4,'F')+' · Vendi a Rocco · '+cr(daVendere(sim))+'</button>':!sim.parked&&postoNave(sim)?'<button data-act="open">'+key(4,'F')+' · '+postoNave(sim).label+'</button>':nearStation(sim)>=0?'<button data-act="refuel">'+key(4,'R')+' · Fai il pieno</button>':'')+(sim.ripeti||daVendere(sim)?'':sim.parked&&!spot&&tuffabile(sim)&&(!ped||tuffabile(sim).tipo==='piscina')?'<button data-act="open">'+key(4,'F')+' · Tuffati</button>':sim.parked&&!spot&&!ped&&davanti(sim)?'<button data-act="open">'+key(4,'F')+' · Scavalca</button>':peer?'<button data-act="open">'+key(4,'F')+' · Numero di '+plain(peer.nick||sim.share.guest(peer.n).nick)+'</button>':hall||spot?spot&&spot.fai!=='chiudi'?'<button data-act="open">'+key(4,'F')+' · '+spot.label+'</button>':'':!sim.parked&&!sim.ride&&officina.vicina(sim.x,sim.z)?'<button data-act="open">'+key(4,'F')+' · Entra in officina</button>':i>=0&&!ped?'<button data-act="open">'+key(4,'F')+' · '+places[i].name+'</button>':ped?'<button data-act="talkPed">'+key(4,'F')+' · Parla</button><button data-act="hitPed">'+key(1,'G')+' · Attacca</button>':''):''
 if($('#events').innerHTML!==btn)$('#events').innerHTML=btn
 document.body.classList.toggle('cabina',!!sim.cabin&&!sim.parked)
 $('#dial').hidden=!!sim.parked
 quadro(city)
 {const Q=city&&sim.act?.scherma?sim.act:null,P=Q?(Q.muro?{titolo:'BERSAGLI',righe:[['Presi',partita.bersagli?.presi+' / '+partita.bersagli?.resta],['Adesso',partita.bersagli?.acceso?'COLPISCI!':'aspetta…']]}:{titolo:ARMI[Q.K.arma].nome.toUpperCase()+' · ALLE '+Q.K.st,righe:[['Tu',Q.K.punti[0]],['Avversario',Q.K.punti[1]],['Tempo',Math.max(0,Math.ceil(Q.K.tempo))+' s'],['W / S','avanti e indietro']]}):city&&sim.act?.skate?{titolo:'SKATEPARK',righe:[['Punti',sim.act.punti.toLocaleString('it-IT')],['Combo',sim.act.combo.n?Math.round(sim.act.combo.somma)+' × '+sim.act.combo.n:'—'],['Record',(data.skate?.record||0).toLocaleString('it-IT')],['Tempo',Math.max(0,Math.ceil(sim.act.resta))+' s']]}:city?(pannelloGuida(sim)||pannelloKart(sim)):null,e=$('#gara');e.hidden=!P;e.style.marginTop=Q||sim?.act?.skate?'172px':'';if(P){const h='<b>'+P.titolo+(P.pos?'<em>'+P.pos+'°<i>/'+P.su+'</i></em>':'')+'</b>'+(P.semaforo?'<div class="luci'+(P.semaforo.verde?' verde':'')+'">'+[1,2,3,4,5].map(n=>'<i'+(n<=P.semaforo.rosse?' class="su"':'')+'></i>').join('')+'</div>':'')+P.righe.map(([a,b])=>'<p><span>'+a+'</span><strong>'+b+'</strong></p>').join('');if(e.innerHTML!==h)e.innerHTML=h}}
 {const h=city&&sim.heist,e=$('#heist');e.hidden=!h;if(h){e.classList.toggle('off',!h.held);e.style.setProperty('--k',Math.min(100,h.t/h.need*100)+'%');const t=(h.held?'Riempie il borsone · ':'Tienilo sotto tiro! · ')+cr(h.took);if(e.firstChild?.data!==t)e.innerHTML=t+'<i></i>'}}
 $('#center').textContent=wait>0?Math.ceil(wait):run&&sim.time<.72?'VIA!':''
 const wantedTxt=sim.stars?('★'.repeat(sim.stars)+(sim.spotted?' INSEGUIMENTO · ':' IN FUGA '+Math.ceil(sim.cool)+'s · ')+(sim.ttl>0?'':sim.crime)):''
 $('#notice').textContent=wantedTxt+(sim.ttl>0?sim.notice:sim.drift?'DRIFT  + NITRO':'')
 $('#speed').textContent=Math.round(Math.abs(sim.v)*3.6)
 const [g,k]=gear(Math.abs(sim.v))
 $('#gear').textContent=sim.v<0?'R':g
 $('#rpm i').style.transform='scaleX('+k+')'
 $('#tank i').style.transform='scaleX('+sim.nitro+')'
 const fuel=(sim.fuel??100)/100,fb=$('#fuel'),pedali=!!sim.spec?.muscoli||!!sim.spec?.kart;fb.hidden=!!run||pedali;$('#tank').style.visibility=pedali?'hidden':'';fb.classList.toggle('low',fuel<.15);$('#fuel i').style.transform='scaleX('+fuel+')'
 {const e=$('#tyre'),k=(sim.tyres??100)/100;e.hidden=!!run||sim.vtype==='boat'||!!sim.spec?.kart;e.classList.toggle('low',k<.3);e.querySelector('i').style.transform='scaleX('+k+')';const d=$('#body'),h=(sim.carHp??100)/100,n=sim.vtype==='boat'?'BARCA':sim.vtype==='moto'?'MOTO':sim.spec?.kart?'KART':'AUTO';if(d.firstChild.textContent!==n)d.firstChild.textContent=n;d.hidden=!!run;d.classList.toggle('low',h<.35);d.querySelector('i').style.transform='scaleX('+h+')'}
 const mins=Math.floor(dayClock.t*1440),hour=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0')
 $('#district').textContent=(run?run.name:sim.inside>=0?places[sim.inside].name:suScalo(sim.x,sim.z)?'Aeroporto Riva Nova':inCountry(sim.x)?(Math.hypot(sim.x-LAKE.x,sim.z-LAKE.z)<190?'Lago Smeraldo':Math.abs(sim.z-VILLAGE.z)<60&&sim.x>VILLAGE.x0-20&&sim.x<VILLAGE.x1+20?'Borgo Pineta':sulPonte(sim.x,sim.z)?.road===7?'Ponte del Golfo':(roadAt(sim.x,sim.z)?.road===4?'Passo del Falco':'Colline')):sim.z<-756&&sulPonte(sim.x,sim.z)?'Ponte del Golfo':sim.x>14&&suBaia(sim.x,sim.z)?'Baia Bouganville':sim.x>-96?'Lungomare':sim.z<-300?'Torri del Sole':sim.x<-590?'Borgo Alto':'Centro')+' · '+hour
 sim.zone=$('#district').textContent.split(' · ')[0]
 const hint=$('#hint')
 hint.hidden=sim.time>hintUntil
 if(!hint.hidden){
  const text=sim.act?.vola==='pilota'?(volo.m&&TIPI[volo.m.k].eli?(padActive?key(7)+' Sali|'+key(6)+' Scendi di quota|L↑ Avanti|L← Gira|'+key(5)+' Visuale|'+key(3)+' Scendi':'W Sali di quota|S Scendi di quota|↑ Avanti|↓ Indietro|A/D Gira|C Visuale|E Scendi'):(padActive?key(7)+' Più motore|'+key(6)+' Meno motore e freni|L↓ Alza il muso|L← Vira|'+key(5)+' Visuale|'+key(3)+' Scendi':'W Più motore|S Meno motore e freni|↓ Alza il muso|↑ Abbassa il muso|A/D Vira|C Visuale|E Scendi')):sim.parked?(padActive?key(6)+' Mira|'+key(7)+' Spara|'+key(13)+' Arma|'+key(15)+' Ricarica|'+key(0)+' Corri|'+key(3)+' Sali|'+key(14)+' Radio|'+key(12)+' Telefono':'WASD Muovi|DESTRO Mira|Q Spara|1-4 Arma|R Ricarica|E Sali|SHIFT Corri')+(data.watch!=null?'|'+(padActive?key(5):'O')+' Orologio':'')
   :padActive?(city?key(7)+' Gas|'+key(6)+' Freno|'+(sim.vtype==='moto'?'L↓ Impenna':key(2)+' Freno a mano')+'|'+key(3)+' Scendi|'+key(5)+' Visuale|'+key(14)+' Radio|'+(sim.ride?.kind==='giulia'?key(10)+' Sirena|':'')+key(15)+' Fari|'+key(12)+' Telefono':key(7)+' Gas|'+key(6)+' Freno|'+key(2)+' Drift|'+key(0)+' Nitro|'+key(5)+' Visuale|'+key(14)+' Radio')
   :city?'WASD Guida|E Scendi|'+(sim.vtype==='moto'?'X Impenna':sim.ride?.kind==='giulia'?'B Sirena':'B Clacson')+(sim.spec?.muscoli?'':'|H Fari')+'|N Radio|P Telefono':'↑ Gas|←→ Sterza|SPAZIO Drift|SHIFT Nitro'
  if(hint.dataset.tip!==text){
   hint.dataset.tip=text
   hint.innerHTML=text.split('|').map(v=>'<span>'+v.replace(/^(\S+)/,'<kbd>$1</kbd>')+'</span>').join('')
  }
 }
 // la mappa tonda si ridisegna 25 volte al secondo: basta all'occhio e costa meno della metà
 {const o=performance.now();if(o-mappaT>38){mappaT=o;map($('#radar'),run,sim)}}
 if(city)cityHud()
 else for(const id of ['#task','#sub','#ammo','#passed'])$(id).hidden=true
}
const setHtml=(id,html)=>{const e=$(id);e.hidden=!html;if(html&&e.now!==html){e.now=html;e.innerHTML=html}}
let turnAt=0,spoke=false
/** nome breve di chi è al telefono */
const caller=c=>c.giver?c.name:c.name.split(' ')[0]
/** Obiettivo, sottotitoli, munizioni e prossima svolta */
function cityHud(){
 setHtml('#task',sim.task?(sim.story?'<small>'+sim.story.m.title+'</small> ':'')+'<div>'+sim.task+'</div>'+(sim.timer>0?'<em>'+Math.ceil(sim.timer)+' s</em>':''):'')
 const l=!chat.on()&&sim.lines[0];setHtml('#sub',l?'<b>'+l.who+'</b>'+l.text:'');if(l&&!l.said){l.said=true;const sec=speakLine(l.who==='Tu'&&prefs.sex==='f'?'Lei':l.who,l.text,voiceVolume(),{phone:onPhone(l.who)});spoke=true;if(sec)l.t=sec+.3}else if(!l&&spoke){spoke=false;hush()}
 const g=sim.arms.gun;setHtml('#ammo',sim.parked&&sim.armed>0?'<small>'+ARMS[g].name+'</small>'+(sim.reloading>0?'RICARICA…':(sim.arms.mag[g]||0)+' <span>/ '+(sim.arms.ammo[g]||0)+'</span>'):'')
 // titoli di coda alla fine della storia: scorrono mentre la partita va avanti, INVIO li chiude
 if(sim.credits&&!sim.lines.length&&$('#credits').hidden){
  const c=$('#credits');c.innerHTML='<div><h1>Midnight<em>Rebels</em></h1><p>'+(data.finale==='giustizia'?'Ferri è stato processato. Il registro 113 ha svuotato mezza questura.':'Di Ferri non si è più saputo niente. A Riva Nova nessuno ha chiesto.')+'</p><p>'+(data.ending==='perdono'?'Nico ha riaperto il Garage 73. Stavolta paga le tasse.':'Il Garage 73 ha un nuovo proprietario.')+'</p><h3>Personaggi</h3><p>'+(prefs.nick||'Pilota 07').replace(/[<>&]/g,'')+'<br>Vera<br>Alma Conti<br>Nico<br>Commissario Ferri</p><h3>Modelli e musica</h3><p>Autori e licenze in CREDITI.md</p><h3>Grazie per aver giocato</h3><p>Riva Nova resta aperta: contratti, gare e segreti ti aspettano.</p></div>'
  c.hidden=false;creditsOff=sim.time+30
 }
 if(!$('#credits').hidden&&(sim.time>creditsOff||keys.has('Enter')||keys.has('Escape'))){$('#credits').hidden=true;sim.credits=false}
 {const a=sim.act,m=a&&MOVES[a.kind],e=$('#lift');e.hidden=!m
  if(m){const [l,h]=liftZone(a),now=a.kind+a.reps+a.miss+padActive;if(e.now!==now){e.now=now;e.innerHTML='<b>'+m.name+'</b><span>'+a.reps+' / '+REPS+(a.miss?' <u>'+'✕'.repeat(a.miss)+'</u>':'')+'</span><div class="bar"><i style="left:'+l*100+'%;width:'+(h-l)*100+'%"></i><s></s></div><div class="stats">'+bodyHtml()+'</div><small>'+(padActive?key(0)+' nella zona verde · '+key(1)+' smetti':'SPAZIO nella zona verde · E smetti')+'</small><button data-act="liftHit">Spingi</button><button data-act="liftStop">Basta</button>'}
   const s=e.querySelector('s');s.style.left=a.cur*100+'%';e.classList.toggle('good',a.flash>.3);e.classList.toggle('bad',a.flash<-.3)}else e.now=''}
 {const q=sim.share,safe=t=>String(t).replace(/[<>&]/g,'')
  setHtml('#netchat',q?.players.length?q.chat.map(c=>'<p style="opacity:'+Math.min(1,c.t/2).toFixed(1)+'"><b>'+safe(c.who)+'</b> '+safe(c.text)+'</p>').join('')+(q.invite?'<p class="ask"><b>'+safe(q.invite.nick)+'</b> lancia una gara: '+COURSES[q.invite.c].name+' · <kbd>'+key(12,'Y')+'</kbd> partecipa ('+Math.ceil(q.invite.t)+')</p>':''):'')
  setHtml('#standing',q?.race?(q.race.count>0?'<em>'+Math.ceil(q.race.count)+'</em>':'')+q.rank().map((n,i)=>'<p'+(n===q.me()?' class="you"':'')+'><b>'+(i+1)+'°</b> '+safe(n===q.me()?q.nick():q.guest(n).nick)+(q.race.done[n]!=null?' · '+q.race.done[n].toFixed(1)+' s':'')+'</p>').join(''):'')}
 setHtml('#passed',sim.dead>0?'Abbattuto<small>Ti portano in ospedale…</small>':sim.done1?'Missione compiuta<small>'+sim.done1.title+' · +'+cr(sim.done1.reward)+(sim.done1.sec?' · '+clock(sim.done1.sec).replace(/\.\d+$/,''):'')+(sim.done1.intatta?' · Premio auto intatta +'+cr(sim.done1.intatta):'')+'</small>':sim.ripeti&&!sim.jail&&sim.ripeti.t>11?'Missione fallita<small>'+(sim.ripeti.why||sim.ripeti.m.title)+'</small>':'');$('#passed').classList.toggle('bad',sim.dead>0||!sim.done1&&!!sim.ripeti)
 document.body.classList.toggle('dead',sim.dead>0)
 if(sim.time>turnAt||sim.time<turnAt-1){turnAt=sim.time+.2;const nav=navpoint(sim);let t='';if(nav){const r=route(sim.x,sim.z,nav.x,nav.z),q=turn(r);t=(q&&q.dist<260?(q.side==='destra'?'↱ ':'↰ ')+Math.round(q.dist/10)*10+' m · ':'↑ ')+Math.round(nav.dist<40?nav.dist:length(r))+' m'}$('#turn').textContent=t}
}
const voiceVolume=()=>prefs.mute?0:prefs.fx
/** Chi parla è lontano? Allora la sua voce arriva dal telefono */
function onPhone(who){
 if(who==='Tu')return false
 if(call?.npc)return true
 const near=o=>o&&Math.hypot(o.x-sim.x,o.z-sim.z)<26,m=sim.story?.m
 if(sim.mate?.name===who||sim.actors.some(near))return false
 return !(m?.at&&Math.hypot(m.at[0]-sim.x,m.at[1]-sim.z)<26)&&!sim.act&&!(sim.inside>=0)
}
/** Un passante ha ripreso tutto: il video finisce su Rivagram */
function viral(){
 const why=sim.viral;sim.viral=null;if(window.__grab||phoneOpen())return
 window.__grab=img=>{const by=['marti_rn','luca.lungomare','rivanova_live','ape.regina','nottambulo07','faro_news'][Math.floor(Math.random()*6)],n=120+Math.floor(Math.random()*900);data.fans=(data.fans||0)+n;feed.unshift({by,img,likes:n*3,at:Date.now(),txt:{'PASSANTE COLPITO':'Ma siamo impazziti?! Sparano in strada!','RAPINA A UN PASSANTE':'L\'hanno rapinato davanti a me!!','OMICIDIO':'Ho ripreso tutto. Sono sotto shock.'}[why]||'Guardate cosa succede a Riva Nova!'});saveFeed();toastMsg('Rivagram','@'+by+' ti ha ripreso: '+cr(n*3).replace(' CR','')+' mi piace',img)}
}
function step(dt){
 time+=dt
 if(screen==='film'){film+=dt;introTick(film);if(film>=INTRO_LEN){show('title')}}else if(introOn)introStop()
 const drive=screen==='drive'&&!document.getElementById('room').open
 if(document.getElementById('room').open)return
 const cmd=input();if(sim&&!run&&sim.act?.vola){const d=(...c)=>Number(c.some(k=>keys.has(k)||[...held.values()].includes(k))),t=i=>{const v=gamepad?.buttons[i]?.value||0;return v>.04?v:0};Object.assign(volo.cmd,{gas:d('KeyW')||t(7),freno:d('KeyS')||t(6),rollio:d('KeyD','ArrowRight')-d('KeyA','ArrowLeft')||axis(0),becco:d('ArrowDown')-d('ArrowUp')||axis(1),pan:axis(2),occhio:axis(3)})}if(sim)sim.gas=(cmd.gas||cmd.throttle||0)>.1
 if(sim&&!run){sim.phone=phoneOpen()&&!!sim.parked?(phoneView==='call'?2:1):0;const on=drive&&sim.armed>0&&!!sim.parked&&(sim.raise||0)>.55;if(on){const r=(9+Math.min(42,spread(sim,ARMS[sim.arms.gun])*430)).toFixed(0);if($('#cross').dataset.r!==r){$('#cross').dataset.r=r;$('#cross').style.setProperty('--r',r+'px')}}if(drive&&sim.parked&&ARMS[sim.arms.gun].auto&&sim.armed>0&&(trigger||keys.has('KeyQ')))sim.fire();if($('#cross').hidden===on)$('#cross').hidden=!on}else $('#cross').hidden=true
 {const c=$('#cross'),m=!run&&sim?sim.killMark>0?'2':sim.hitMark>0?'1':'':'';if(c.dataset.hit!==m)c.dataset.hit=m;const o=!run&&sim?.over||'';if(c.dataset.over!==o)c.dataset.over=o}
  chat.tick()
 if(drive){
  // passi da circa 1/120 di secondo che riempiono esattamente il fotogramma: nessun resto, nessuno scattino
  const giri=dt>0?Math.max(1,Math.round(dt*120)):0,frame=dt/(giri||1)
  for(let g=0;g<giri&&!sim.done;g++){
   if(wait>0){
    const n=Math.ceil(wait);wait=Math.max(0,wait-frame)
    if(n!==Math.ceil(wait))sound.effect(wait?'tick':'go')
   }else{
    if(sim.act?.libero&&Math.hypot(cmd.side||0,cmd.forward||0)+(cmd.gas||0)+(cmd.brake||0)+Math.abs(cmd.steer||0)>.4){if(sim.act.ferma)sim.act.ferma();else sim.act=null}
    if(sim.rifornisce&&!(sim.doorAnim&&!sim.doorAnim.done)){sim.rifornisce=false;const g=pompaVicina(sim);if(g)faiBenzina(g)}
    sim.share?.step(frame);if(sim.act&&!sim.act.vola&&!run)sguardo(sim,frame,sim.act.libero||sim.act.nave||sim.act.skate?occhi(cmd):cmd);if(sim.act?.nave||sim.act?.skate)sim.act.cmd={forward:(cmd.forward||0)+(cmd.gas||0)-(cmd.brake||0),side:(cmd.side||0)+(cmd.steer||0),boost:cmd.boost};if(sim.act?.scherma){const v=(cmd.gas||0)-(cmd.brake||0)+(cmd.forward||0);sim.act.cmd.avanti=v>.35?1:v<-.35?-1:0}sim.step(frame,sim.share?.race?.count>0||sim.act?{}:cmd);sim.ora=dayClock.t;if(sim.verbale){const q=sim.verbale,n=Math.min(q.n,fondi());sim.verbale=null;if(n>0&&paga(n,q.perche)){save();sim.tell('VERBALE · −'+cr(n),2.6)}}giocata.chi=sim;segui(sim.x,sim.z);partnerStep(sim,frame);if(!sim.act||sim.parked)trainStep(sim,data,frame);else sim.act=null
    sim.doc=doc();if(sim.pinDove){vaiLuogo(sim.pinDove);sim.pinDove=null}
    if(sim.guida){const rg=passoGuida(sim,frame);if(rg){finisciGuida(sim);if(rg.fatto==='promosso'){faiPatente(doc(),Date.now());save();sound.effect('finish');sim.tell('PROMOSSO! PATENTE B CONSEGUITA · '+rg.perche,4)}else{sound.effect(rg.fatto==='bocciato'?'crash':'lap');sim.tell((rg.fatto==='bocciato'?'ESAME NON SUPERATO · ':'GUIDA FINITA · ')+rg.perche,4)}}}
    if(sim.share?.prize){data.credits+=sim.share.prize;sim.share.prize=0;save()}
    if(!run){
     progress(sim,frame,data,save)
     storyStep(sim,data,frame,save)
     if(sim.kartEventi?.length){for(const e of sim.kartEventi){const q=cronaca(e);if(q.suono)sound.effect(q.suono);if(q.scritta)sim.tell(...q.scritta);if(q.dice&&(!q.raro||sim.time-(sim.kartVoce??-99)>9)){sim.kartVoce=sim.time;sim.lines=sim.lines.filter(l=>l.who!=='Speaker');sim.lines.push({who:'Speaker',text:q.dice,t:3.6})}if(q.premio)sim.paga(q.premio);if(e.rec||e.t==='arrivo')save()}sim.kartEventi=[]}
     if(sim.consegnata){const n=sim.consegnata;sim.consegnata=null;buio('Consegnata',n,()=>{rendi(sim);app.center?.()},900)}
     if(sim.viral)viral()
     if(sim.eating>0)sim.eating-=frame
     if(sim.clacson>0)sim.clacson-=frame
     if(suScalo(sim.x,sim.z)){sim.aeroT=(sim.aeroT??4)-frame;if(sim.aeroT<=0){sim.aeroT=28;const A=['Attenzione: il volo Riviera Airways per Milano Linate è in imbarco al Gate 1.','I passeggeri del volo per Roma Fiumicino sono pregati di recarsi al Gate 2.','Ultimo avviso: volo per Parigi Orly in partenza dal Gate 3.','Volo per Londra Gatwick in imbarco al Gate 4.','Si ricorda ai passeggeri di preparare carta d’identità e carta d’imbarco ai controlli di sicurezza.'];const m=A[Math.floor(Math.random()*A.length)];sound.effect('lap');sim.tell('📢 '+m.toUpperCase(),4.5);if(typeof speechSynthesis!=='undefined')try{const u=new SpeechSynthesisUtterance(m);u.lang='it-IT';u.rate=.98;speechSynthesis.speak(u)}catch{}}}
     phoneTick(frame);voiceStep(frame)
     // il bottino diventa tuo solo quando nessuno ti cerca più
     // l'auto si sporca coi chilometri, di più in campagna e sul bagnato; ogni auto presa in giro ha il suo
     if(!sim.parked&&!run){const chi=sim.ride||0;if(sim.sporcoDi!==chi){if(sim.sporcoDi!==undefined)sim.sporco=sim.ride?Math.random()*.4:data.usura?.sporco||0;sim.sporcoDi=chi}if(sim.vtype!=='boat')sim.sporco=sporca(sim.sporco,sim.v,sim.offroad&&sim.x<-880,soaked.value,frame)}
     // autolavaggio: si attraversa piano, 15 CR
     if(!sim.parked&&inWash(sim.x,sim.z)>=0){sim.wash=(sim.wash||0)+frame;if(sim.wash>1.5&&!sim.clean){sim.clean=true;if(paga(15,'Autolavaggio')){sim.sporco=0;sim.carHp=Math.min(100,(sim.carHp??100)+8);sim.tell('AUTO LAVATA · -15 CR',2.4);sound.effect('lap');save()}}}else{sim.wash=0;sim.clean=false}
     if(sim.recupero){
      const rec=sim.recupero;sim.recupero=null
      if(rec.propria){
       const costo=Math.min(fondi(),rec.valore)
       if(costo>0)paga(costo,'Carro attrezzi e meccanico')
       sim.carHp=100;sim.tyres=100;sim.burn=0;sim.bent=0;sim.rottame=false
       if(sim.parked)sim.parked.nascosta=true
       save();sound.effect('lap')
       sim.tell('CARRO ATTREZZI · AUTO RIPARATA DAL MECCANICO E IN GARAGE'+(costo?' · -'+cr(costo):''),3.8)
      }else{
       const pagato=Math.min(fondi(),rec.valore)
       if(pagato>0)paga(pagato,'Risarcimento danni veicolo')
       goHome(sim);sim.carHp=100;sim.tyres=100;sim.burn=0;sim.bent=0;sim.rottame=false
       if(sim.parked)sim.parked.nascosta=true
       save();sound.effect('cash')
       sim.tell('VEICOLO NON TUO RIMOSSO · DANNI ADDEBITATI'+(pagato?' -'+cr(pagato):''),3.8)
      }
     }
     if(sim.dirty>0&&!sim.stars&&!sim.report&&!sim.heist&&!sim.peds.some(p=>p.hands>0)){data.credits+=sim.dirty;sim.tell('BOTTINO AL SICURO  +'+cr(sim.dirty),2.6);sim.dirty=0;sound.effect('lap');save()}
     if(sim.hp<=0&&!(sim.dead>0)&&!sim.reviving){sim.dead=3.2;sim.armed=0;sim.burn=0;closePhone();chat.close();sound.effect('crash')}
     if(sim.dead>0&&(sim.dead-=frame)<=0){
      failStory(sim,'');sim.dead=0;sim.reviving=true;sim.hp=1;sim.actors=sim.actors.filter(a=>!a.foe)
      const bill=Math.min(data.credits,400+120*sim.stars)
      data.credits-=bill;sim.clearWanted('ABBATTUTO · RICOVERO -'+cr(bill))
      buio('Ricoverato','Ospedale San Nicola'+(bill?' · -'+cr(bill):''),()=>{
       sim.reviving=false;goHome(sim,false);sim.fall=0;sim.tumble=0;sim.ride=null;sim.v=0;sim.act=null
       sim.parked={x:0,z:0,a:0,v:0,turn:0,vx:0,boost:false,drift:false,nascosta:true}
       const ospIdx=places.findIndex(q=>q.type==='osp'),o=places[ospIdx]||places[8]
       const letti=(o?.room?.spots||[]).filter(q=>q.act==='cura'),q=letti[Math.floor(Math.random()*letti.length)]||letti[0]
       if(ospIdx>=0&&q?.on){
        const [sx,sz]=inPlace(o,q.d,q.w),[lx,lz]=inPlace(o,q.on[0],q.on[1]),la=versoDi(o,q.on[2])
        sim.inside=ospIdx;sim.x=sx;sim.z=sz;sim.a=la;sim.look=la;sim.tilt=0;sim.hp=60
        sdraiaSubito(sim,{x:lx,z:lz,a:la},{suona:sound.effect,misure:{alSecondo:12,minimo:4,durata:9},dopo:()=>{sim.hp=100;save();sim.tell('DIMESSO DAL PRONTO SOCCORSO',2.4)}})
        app.center?.()
        sim.tell('RICOVERATO SUL LETTINO · E PER ALZARTI',3.4)
       }else{sim.inside=ospIdx;sim.hp=100;sim.x=o.x;sim.z=o.z;sim.a=Math.PI}
       save()
      },1400)
     }
     if(sim.arrest>.7&&!sim.presa&&!(sim.dead>0))sim.tell(sim.parked?'TI STANNO PRENDENDO · CORRI!':'SEI BLOCCATO · RIPARTI!',.35)
     if(sim.arrest>4.5&&!(sim.dead>0)&&!sim.presa){
      if(data.armor){data.armor=false;sim.clearWanted('PROTEZIONE TATTICA USATA · FUGA!');save()}
      else{failStory(sim,'');closePhone();chat.close();ammanetta(sim,()=>buio('Arrestato','Commissariato di Riva Nova',()=>{const J=incarcera(sim,data);app.center?.();save();sim.lines.push({who:'Guardia',text:J.detto,t:4})}))}
     }
     if(sim.jail)custodia(sim)
    }
   }
  }
  if(sim.done){end();return}
  spesa();dashboard()
 }
 soldi()
 const preview=screen==='store'&&salone()
 officina.garage.tune=data.tune??={};if(screen==='store'&&desk==='tuning'&&sim)giocata.vista=officina.inquadra(sim,dt)
 const still=screen==='pause'||screen==='map'||screen==='store'&&!preview&&!giocata.vista&&!(sim?.parked&&!run)||screen==='result'||screen==='options'&&origin==='pause'
 if(sim)sim.fermo=screen==='store';riaggancia()
 const hasHeli=drive&&!run&&sim?.helis?.some(h=>h.active)
 if(!still){funzione.candele=3+(data.candele||0)%30;passoSacro(sound,drive&&!run?sim:null,dayClock.t,dt);const qui=musicaDisco(sound,drive&&!run?sim:null,dt)>.2;if(qui!==sound.locale){sound.locale=qui;sound.sync()}}
 romba(sound,run?null:sim,dt,still||!drive||!!run);sirene(sound,run?null:sim,dt,still||!drive||!!run);suonoTreno(sound,run?null:sim,dt,still||!drive||!!run);suonoTraghetto(sound,run?null:sim,dt,still||!drive||!!run);suonoArena(sound,run?null:sim,dt,still||!drive||!!run);suonoCamion(sound,run?null:sim,dt,still||!drive||!!run);suonoPedalo(sound,run?null:sim,dt,still||!drive||!!run);suonoKart(sound,run?null:sim,dt,cmd.gas,still||!drive||!!run);suonoRotaia(sound,run?null:sim,dt,still||!drive||!!run);suonoScherma(sound,run?null:sim,dt,still||!drive||!!run)
 sound.update(still?'pause':drive&&!sim.parked&&!(sim.doorAnim&&!sim.doorAnim.done)&&!sim.spec?.muscoli&&!sim.spec?.kart||screen==='film'?'drive':'menu',drive?sim.v:screen==='film'?14:0,drive&&cmd.gas,drive&&(sim.drift||cmd.brake&&sim.v>21),drive&&sim.boost,drive&&!run?(sirena.on=!!sim.sirena&&sim.ride?.kind==='giulia'&&!sim.parked)?Math.min(22,sim.sirenDist??999):sim.sirenDist:999,hasHeli,drive&&!run?weather.rain*(season.now===3?.12:1)*(sim.inside>=0?.3:1):0)
 natura(drive&&!run)
 if(still)return
 const view=preview?'garage':giocata.vista?'drive':screen==='title'||screen==='options'||screen==='races'||screen==='profiles'?'title':screen
 if(sim&&!run)sim.bays=data.shops.some(i=>places[i]?.type==='loft')?bays():[]
 {const want=sim?.share&&sim.share.players.length&&!sim.share.leads&&sim.sharedSeason!=null?sim.sharedSeason:prefs.season??'auto';if(season.choice!==want){season.choice=want;season.ready=false}}
 app.render(view==='hero'&&heroNext!=='pause'?'title':view,sim,preview?{...prefs,model:item,paint:tinta(item)}:prefs,prefs.calm&&view!=='drive'?1:time,dt,prefs.cam,cmd.back,drive&&cmd.brake,film)
}
/** simbolo e nome del tempo di adesso: col sereno di notte c'è la luna */
function cielo(){return (weather.tipo==='sereno'&&(dayClock.t<.25||dayClock.t>.8)?'🌙':weather.icona())+' '+weather.nome()}
let sentito=0
feste.natanti=()=>[...(sim?.golfo||[]),...(sim?[{x:sim.x,z:sim.z,v:sim.v,hl:0}]:[])]
neon.suono=k=>sound.natura?.ronzio(screen==='drive'?k:0)
colombi.frullo=(d,tanti)=>{if(screen==='drive')sound.natura?.frullo(d,tanti)}
colombi.tuba=d=>{if(screen==='drive')sound.natura?.tuba(d)}
// chi spaventa i piccioni: tu, le auto, i passanti, gli spari e le esplosioni
colombi.mondo=()=>{const s=sim,P=[];if(!s||screen==='title')return {pericoli:P,botti:[]}
 if(s.inside<0||s.inside==null)P.push({x:s.x,z:s.z,v:Math.abs(s.parked?s.walk||0:s.v||0)})
 for(const o of [...(s.traffic||[]),...(s.cops||[]).filter(c=>c.active!==false)])P.push({x:o.x,z:o.z,v:Math.abs(o.v||0)})
 for(const o of [...(s.peds||[]),...(s.officers||[])])if(!o.down)P.push({x:o.x,z:o.z,v:o.scared>0?4:1.3})
 for(const o of s.share?.players||[])P.push({x:o.px,z:o.pz,v:Math.abs(o.v||1.3)})
 return {pericoli:P,botti:[...(s.shots||[]).map(q=>({x:q.x,z:q.z})),...(s.booms||[]).filter(q=>q.t<1)]}}
feste.botto=metri=>{if(screen==='drive')sound.natura?.botto(metri)}
weather.tuono=(metri,forte)=>{if(screen==='drive')sound.natura?.tuono(metri,forte)}
/** suoni del posto: mare, città, verde, gente, ora, stagione e tempo decidono che cosa si sente */
function natura(on){
 weather.calmo=!!prefs.calm
 if(TEMPI[prefs.tempo]&&!(sim?.share?.players.length&&!sim.share.leads)){weather.tipo=prefs.tempo;weather.left=60}
 const a=sound.natura,t=performance.now();if(!a||t-sentito<50)return;sentito=t
 if(!on||!sim)return a.aggiorna({ora:12,dentro:true})
 const x=sim.x,z=sim.z,k=v=>Math.max(0,Math.min(1,v)),camp=inCountry(x),tetto=sim.inside>=0||sim.dead>0
 a.aggiorna({mare:z>-790&&z<760?k(1-(14-x)/95):0,citta:camp||x>30?.12:.8,verde:camp?1:prato(x,z)?.75:.14,
  folla:k((sim.peds||[]).filter(p=>!(p.down>0)&&Math.hypot(p.x-x,p.z-z)<24).length/7),ora:dayClock.t*24,stagione:season.now,pioggia:season.now===3?0:weather.rain,neve:season.now===3?weather.rain:0,
  vento:ventoOra.value,dentro:tetto,auto:!tetto&&!sim.parked&&sim.vtype!=='moto'&&sim.vtype!=='boat'})
}
/** schermata di caricamento finché il disegno non è pronto; intanto il tempo di gioco è fermo */
function copri(){$('#loading').hidden=false;const via=()=>app.pronta?$('#loading').hidden=true:setTimeout(via,60);via()}
function loop(t){
 const modal=document.activeElement?.tagName==='INPUT'
 if(modal&&t-prev<120)return
 if(!tocca(t,prefs.ritmo,!document.hasFocus()))return
 const dt=prev&&$('#loading').hidden?Math.min(.12,(t-prev)/1000):0
 prev=t;pad(dt)
 if(!document.hidden&&!modal){step(dt);watchLive()}
}
async function boot(){
 try{
  await Promise.all([document.fonts.load('italic 900 60px Cond'),document.fonts.load('700 24px Cond'),document.fonts.load('600 18px Base')])

  app=engine(canvas);app.resize(prefs.quality,prefs.shadows,prefs.reflect)
  if(lan){await scelto;start(null)}
  else show(prefs.sex==null&&chi&&nuovoArrivo?'hero':'title')
  step(0)
  copri()
  app.renderer.setAnimationLoop(loop)
 }catch(err){
  console.error(err);$('#loading span').textContent='Avvio 3D non riuscito. Usa Chrome o Edge con WebGL 2 e accelerazione grafica attiva.'
 }
}
let trigger=false,wheelWait=0
const chat=dialogue({volume:()=>voiceVolume(),sim:()=>sim,data:()=>data,save,sound:n=>sound.effect(n),woman:p=>isWoman(STREET[p.look])})
// prima di tutto chi gioca: la finestra si apre subito, mentre il gioco si carica sotto
let nuovoArrivo=false
const scelto=chi?riallinea():accesso('',false).then(()=>{nuovoArrivo=true})
boot()

// Sparo col tasto sinistro del mouse quando sei a piedi (solo sul canvas di gioco, non sui menu)
window.addEventListener('mousedown',e=>{if(e.button===0&&e.target.tagName==='CANVAS'&&sim?.parked&&!run&&screen==='drive'){trigger=true;sim.fire()}})
window.addEventListener('mousedown',e=>{if(e.button===2&&sim?.parked&&!run&&screen==='drive')mouseAim=true})
window.addEventListener('contextmenu',e=>{if(e.target.tagName==='CANVAS')e.preventDefault()})
window.addEventListener('mouseup',e=>{if(e.button===2)mouseAim=false;else trigger=false});window.addEventListener('blur',()=>trigger=mouseAim=false)
window.addEventListener('wheel',e=>{if(screen==='drive'&&!run&&sim?.parked&&!chat.on()&&!phoneOpen()&&performance.now()>wheelWait){wheelWait=performance.now()+180;sim.swap(e.deltaY>0?1:-1)}},{passive:true})
// se il driver video si riavvia la partita riparte da sola: i progressi sono salvati
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();save();$('#loading').hidden=false;$('#loading span').textContent='La scheda video si è riavviata: ricarico…';setTimeout(()=>location.reload(),1500)})


// ===== Telefono (freccia su del pad o tasto P): avatar, chiamate tra giocatori, fotocamera e social "Rivagram" =====
const phoneApps=[['Telefono','contacts','📞','#2fa866'],['Messaggi','msgs','💬','#36b34a'],['Documenti','doc','🪪','#2b6cb0'],['Garage','garage','🚗','#d97706'],['Zaino','bag','🎒','#a9713a'],['Banca','bank','🏦','#2f7f6b'],['Taxi','taxi','🚕','#e0a91b'],['Mappa','map','🗺️','#3d7fc4'],['Lavoro','job','💼','#6d5a48'],['Rivagram','social','🖼️','#b83f7c'],['Camera','cam','📷','#555b63'],['Meteo','sky','⛅','#4b8fd0'],['Notizie','news','📰','#b5392f'],['Radio','radio','📻','#7a4fb0'],['Gare','races','🏁','#c2541f'],['Online','online','🌐','#22808c'],['Fisico','body','💪','#c2453d']]
/** compare 'Riceve' nella schermata bloccata finché non rispondi: {id,plan,left} */
listPartner(prefs.sex)
let asking=null,ringing=null,ringIn=25,ringSound=0,delivery=0
const plain=s=>String(s??'').replace(/[<>&"]/g,'')
/** amici con cui hai scambiato il numero: {tel,nick} */
const pals=()=>data.amici??=[]
const pal=t=>pals().find(a=>a.tel===t)
const rubric=()=>[CONTACTS[0],...pals(),...CONTACTS.slice(1)]
const person=id=>{const t=String(id).startsWith('tel:')&&id.slice(4),a=t&&pal(t);return contact(id)||{name:plain(a?.nick||showTel(t)||'Sconosciuto'),icon:plain(a?.nick||'?')[0].toUpperCase(),color:'#22808c',role:t?showTel(t):''}}
const badge=()=>(data.msgs||[]).filter(m=>!m.seen).length
function message(id,text,quiet){(data.msgs??=[]).unshift({id,text,seen:0});data.msgs.length=Math.min(14,data.msgs.length);if(!quiet)toastMsg(person(id).name,text);save()}
/** Elenco dei lavori disponibili: la storia e chi hai conosciuto */
const jobList=()=>{if(sim.story)return [];const m=mission(data);return [{id:'main',label:m.who[0]+' · '+m.who+': '+m.title},...GIVERS.filter(g=>known(data,g.id)).map(g=>({id:g.id,label:g.letter+' · '+g.name+': '+job(g,data).title}))]}
/** i palazzi con un incarico, dal più vicino */
const palazzi=()=>EDIFICI.map(g=>({g,d:Math.hypot(g.at[0]-sim.x,g.at[1]-sim.z)})).sort((a,b)=>(finale(b.g,data)?1:0)-(finale(a.g,data)?1:0)||a.d-b.d).map(({g,d})=>({id:g.id,label:((data.work?.[g.id]||0)>=g.jobs.length?'✅ ':(data.work?.[g.id]||0)?'☑️ ':'❗ ')+(g.luogo||g.role)+' · '+job(g,data).title+' · '+(d>950?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m')}))
function pinGiver(id){const g=giver(id);sim.pin={x:g.at[0],z:g.at[1],name:g.name.toUpperCase()+' TI ASPETTA'};sim.tell('SEGUI IL NAVIGATORE',2.4)}
function ringCard(){
 let e=document.getElementById('ring');if(!e){e=document.createElement('div');e.id='ring';document.body.append(e);e.addEventListener('click',x=>{const b=x.target.closest('[data-r]');if(b)b.dataset.r==='1'?answer():refuse()})}
 e.classList.toggle('on',!!(ringing||asking));if(!ringing&&asking){const q=asking;e.innerHTML='<i style="background:#22808c">'+plain(q.nick)[0].toUpperCase()+'</i><div><small>'+q.title+'</small><b>'+plain(q.nick)+'</b></div><button data-r="1" class="yes">'+key(12,'P')+' · '+q.yes+'</button><button data-r="0" class="no">'+key(1,'⌫')+' · No</button>'}
 if(ringing){const c=contact(ringing.id);e.innerHTML='<i style="background:'+c.color+'">'+c.icon+'</i><div><small>Chiamata in arrivo</small><b>'+c.name+'</b></div><button data-r="1" class="yes">'+key(12,'P')+' · Rispondi</button><button data-r="0" class="no">'+key(1,'⌫')+' · Rifiuta</button>'}
}
function answer(){
 if(!ringing&&asking){const q=asking;asking=null;ringCard();return q.run()}
 const {id,plan}=ringing;ringing=null;ringCard();call={id,who:contact(id).name,state:'live',t0:Date.now(),npc:true,errand:plan.errand,giver:plan.giver};if(plan.giver)meet(data,plan.giver)
 phoneView='call';phoneSel=0;openPhone();for(const text of plan.lines)sim.lines.push({who:caller(contact(id)),text,t:1.8+text.length*.055})
 if(plan.gift){data.credits+=plan.gift;(data.log??=[]).unshift(['Bonifico da '+contact(id).name,plan.gift]);sim.tell('BONIFICO  +'+cr(plan.gift),3);sound.effect('cash')}
 save()
}
function refuse(){if(!ringing&&asking){asking=null;ringCard();return}
 const {id,plan}=ringing;if(plan.giver){meet(data,plan.giver);ringing=null;ringCard();message(id,plan.lines[0]+' Mi trovi sulla mappa, lettera '+giver(plan.giver).letter+'.');save();return}
 ringing=null;ringCard();message(id,'Chiamata persa. '+(plan.errand?'Avevo un lavoro da '+cr(plan.errand.pay)+', richiamami.':'Ti richiamo dopo.'),true)}
/** chiama un personaggio della rubrica: risponde con frasi sue e, se può, fa qualcosa */
function dial(id){
 const c=contact(id),say=(...l)=>{for(const text of l)sim.lines.push({who:caller(c),text,t:1.8+text.length*.055})},pay=n=>paga(n,c.name)||(say('Mi risulta che non hai abbastanza soldi. Servono '+cr(n)+'.'),false)
 call={id,who:c.name,state:'live',t0:Date.now(),npc:true};phoneView='call';phoneSel=0;sound.effect('click')
 if(id==='partner'){
  const m=sim.mate,f=partnerOf(prefs.sex).f;call.partner=true
  if(run||sim.share)say('Adesso no, sei in gara. Dopo ti raggiungo.')
  else if(m?.ospite)say('Hai già un passeggero: ci vediamo appena hai finito.')
  else if(m)say(m.mode==='wait'?'Sono ancora qui che ti aspetto. Che facciamo?':'Sono qui con te! Dimmi.')
  else say(sim.stars?'Sento le sirene… dimmi dove sei e arrivo lo stesso.':sim.story?'Ti serve una mano? Dimmi una parola e arrivo.':'Ehi! Ti raggiungo? Sono '+(f?'pronta':'pronto')+' in un attimo.')
 }
 else if(sim.stars&&id!=='mamma'&&id!=='polizia'){say('Hai la polizia alle calcagna! Richiamami quando si calmano le acque.')}
 else if(id==='vera'||id==='nico'){
  if(sim.errand||sim.job||sim.story)say('Finisci quello che stai facendo, poi ne parliamo.')
  else{let n=data.calls||0;for(let k=0;k<12&&!(nextCall(n).id===id&&nextCall(n).errand);k++)n++;const p=nextCall(n);call.errand=p.errand;data.calls=n+1;say(...p.lines)}
 }
 else if(giver(id)){
  if(!known(data,id))say('Chi parla? Non ti conosco. Se mi servi, ti chiamo io.')
  else if(sim.story)say('Prima finisci quello che stai facendo.')
  else{const m=job(giver(id),data);say('Ho questo per te: «'+m.title+'», '+cr(m.reward)+'. Vieni qui e ne parliamo.');call.giver=id}
 }
 else if(id==='taxi'){say('Radio Taxi Riviera, buongiorno. Dove la porto?');phoneView='taxi';call=null}
 else if(id==='cibo'){if(delivery>0)say('È già in viaggio, un po’ di pazienza!');else if((data.food?.length||0)>=BAG)say('Hai lo zaino pieno, dove la metti la pizza?');else if(paga(90,'Consegna cibo')){delivery=25;say('Una margherita e una bibita, perfetto. Venticinque secondi e siamo da te.');save()}else nonBasta(90)}
 else if(id==='auto'){
  if(!sim.parked){if(sim.carHp>95&&sim.tyres>50)say('Mi sembra che vada benissimo.');else if(paga(300,'Soccorso stradale')){sim.carHp=sim.tyres=100;sim.burn=0;sim.rottame=false;say('Arrivo con il furgone. Ecco fatto, come nuova.');sound.effect('lap');save()}else nonBasta(300)}
  else if((sim.carHp??100)<=0){
   const no=chiamaSoccorsi(sim,'carro')
   if(!no)say('Carro attrezzi partito! Rimuoviamo il mezzo e lo portiamo dal meccanico.')
   else if(no==='occupati')say('Il carro attrezzi è già in arrivo.')
   else if(sim.x<-7*D-12)say('Fin lassù in collina il carro attrezzi non sale. Torna in città.')
   else if(paga(80,'Carro attrezzi')){const gx=Math.round(sim.x/D)*D,gz=Math.round(sim.z/D)*D,v=Math.abs(sim.x-gx)<=Math.abs(sim.z-gz);sim.carHp=Math.max(60,sim.carHp??100);sim.burn=0;sim.rottame=false;Object.assign(sim.parked,v?{x:gx+(sim.x>gx?8.6:-8.6),z:sim.z+4,a:sim.x>gx?0:Math.PI,nascosta:false}:{x:sim.x+4,z:gz+(sim.z>gz?8.6:-8.6),a:sim.z>gz?Math.PI/2:-Math.PI/2,nascosta:false});say('Carico la tua auto e te la porto lì, un attimo. Eccola.');sound.effect('lap');save()}else nonBasta(80)
  }
  else if(sim.x<-7*D-12)say('Fin lassù in collina il carro attrezzi non sale. Torna in città.')
  else if(paga(80,'Carro attrezzi')){const gx=Math.round(sim.x/D)*D,gz=Math.round(sim.z/D)*D,v=Math.abs(sim.x-gx)<=Math.abs(sim.z-gz);sim.carHp=Math.max(60,sim.carHp??100);sim.burn=0;sim.rottame=false;Object.assign(sim.parked,v?{x:gx+(sim.x>gx?8.6:-8.6),z:sim.z+4,a:sim.x>gx?0:Math.PI,nascosta:false}:{x:sim.x+4,z:gz+(sim.z>gz?8.6:-8.6),a:sim.z>gz?Math.PI/2:-Math.PI/2,nascosta:false});say('Carico la tua auto e te la porto lì, un attimo. Eccola.');sound.effect('lap');save()}else nonBasta(80)
 }
 else if(id==='mamma')say(sim.stars?'Ma sono sirene quelle che sento? Cosa hai combinato?!':sim.hp<50?'Hai una voce… vai subito all’ospedale o mangia qualcosa!':'Che bello sentirti! Tutto bene? Mangi abbastanza?','Quando passi a trovarmi?')
 else if(id==='banca')say('Ecco il suo saldo: '+Math.floor(data.bank||0)+' crediti.','Può versare e prelevare in filiale e a tutti i bancomat.')
 else if(id==='polizia'){if(sim.stars)say('Sappiamo benissimo dove sei. Costituisciti!');else{
  // il centralino manda davvero un mezzo: l'autopompa se brucia qualcosa, l'ambulanza se stai male
  const fuoco=run||sim.inside>=0?'niente':chiamaSoccorsi(sim,'pompieri'),male=sim.hp<85
  if(!fuoco)say('Vigili del Fuoco, abbiamo la sua posizione. Si allontani dalle fiamme, arriviamo.')
  else if(!male)say(fuoco==='occupati'?'La squadra è già in viaggio, resti a distanza.':'Questo numero è solo per le emergenze. Non lo chiami per scherzo.')
  else if(run||sim.inside>=0)say('Deve uscire in strada, altrimenti l’ambulanza non la trova.')
  else if(sim.soccorsi.some(u=>u.tipo==='ambulanza'&&u.fase!=='libera'))say('L’ambulanza è già in viaggio, resti dov’è.')
  else if(paga(60,'Ambulanza 118')){const no=chiamaSoccorsi(sim,'ambulanza');if(no){data.credits+=60;say('Lì l’ambulanza non arriva. Si avvicini a una strada e richiami.')}else say('118, ho localizzato la chiamata. L’ambulanza è partita: resti vicino alla strada.');save()}else nonBasta(60)
 }}
}
/** ogni passo: suoneria, chiamate, consegna della pizza, incarichi in corso */
function phoneTick(dt){
 if(!doc().avviso&&!inRegola(doc())&&sim?.time>1){doc().avviso=1;const t='Benvenuto nella città, nuovo cittadino! Per poter usufruire dei veicoli devi essere in regola con la patente e i documenti. Apri Documenti sul telefono.';message('mamma',t);toastMsg('Comune di Riva Nova',t);save()}
 if(asking&&(asking.left-=dt)<=0){asking=null;ringCard()}
 // telefonate tra giocatori: squillano al massimo venticinque secondi
 if(call?.tel&&call.state==='ringing'){call.left-=dt;ringSound-=dt;if(ringSound<=0){ringSound=1.7;sound.effect('ring')}if(call.left<=0){tellPeer('chiudi');hangUp('NESSUNA RISPOSTA')}}
 const done=errandStep(sim,dt,data);if(done==='fatto'){sim.tell('INCARICO FATTO · BONIFICO RICEVUTO',3);sound.effect('finish');save()}else if(done==='perso'){sim.tell('INCARICO FALLITO · TROPPO TARDI',3);sound.effect('crash')}
 if(sim.errand&&!sim.story)sim.task='Incarico · '+sim.errand.name.toLowerCase()+' · '+Math.ceil(sim.errand.left)+' s';else if(done)sim.task=''
 if(delivery>0&&(delivery-=dt)<=0){const b=data.food??=[];if(b.length<BAG)b.push(['Margherita',60]);if(b.length<BAG)b.push(['Bibita',12]);message('cibo','Consegnato! Trovi tutto nello zaino. Buon appetito.');save()}
 if(sim.calling){ringIn=Math.min(ringIn,sim.calling);data.turn=0;sim.calling=0}
 if(ringing){ringing.left-=dt;ringSound-=dt;if(ringSound<=0){ringSound=1.7;sound.effect('ring')}if(ringing.left<=0||!canRing(sim))refuse();return}
 if(call||!canRing(sim)||!inRegola(doc()))return
 if((ringIn-=dt)<=0){
  // una telefonata su due è di qualcuno che ha un lavoro per te
  const n=data.calls||0,odd=(data.turn=(data.turn||0)+1)%2===1,plan=odd?giverCall(data):nextCall(n);if(!odd)data.calls=n+1;ringIn=(odd?260:200)+Math.random()*120;ringing={id:plan.id,plan,left:14};ringSound=0;ringCard();save()}
}
let palSel='',peerSel=-1,phoneSel=0,phoneView='home',call=null,feedSel=0
const feed=JSON.parse(localStorage.getItem('rivagram')||'[]')
if(!feed.length)feed.push(...[[hfNight,'rivanova_city',128],[hfCentro,'centro_rn',64],[hfFuel,'benzina_faro',21],[hfCover,'riviera_rebels',507]].map(([img,by,likes],i)=>({by,img,likes,at:Date.now()-i*36e5})))
const saveFeed=()=>{try{localStorage.setItem('rivagram',JSON.stringify(feed.slice(0,30)))}catch{}}
const nick=()=>prefs.nick||'Pilota 07'
window.phoneNet=window.phoneNet||{}
window.phoneNet.on=ph=>{
 if(sim?.share?.receive(ph))return
 ph={...ph,from:plain(ph.from).slice(0,18)||'Amico',text:plain(ph.text).slice(0,160)};if(ph.t==='post'&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(ph.img||''))return
 if(window.phoneNet.lobby?.()&&ph.t!=='post'&&ph.t!=='like')return
 if(ph.t==='call'){toastMsg(ph.from,'📞 ti sta chiamando…');call={who:ph.from,state:'ringing',in:true};openPhone();phoneView='call';sound.effect('click');phoneDraw()}
 else if(ph.t==='accept'&&call){call.state='live';call.t0=Date.now();phoneDraw()}
 else if(ph.t==='end'){call=null;sim.tell('CHIAMATA TERMINATA',1.5);if(phoneView==='call')phoneView='home';phoneDraw()}
 else if(ph.t==='msg'){toastMsg(ph.from,ph.text);if(call)call.last=ph.from+': '+ph.text;phoneDraw()}
 else if(ph.t==='post'){feed.unshift({by:ph.from,img:ph.img,likes:0,at:Date.now()});saveFeed();toastMsg(ph.from,'📷 ha pubblicato una foto su Rivagram',ph.img);phoneDraw()}
 else if(ph.t==='like'){const p=feed.find(f=>f.at===ph.at);if(p){p.likes++;saveFeed();phoneDraw()}}
}
const net=x=>window.phoneNet.send?.(x)
// ===== Numeri, chiamate e inviti tra giocatori =====
const tellPeer=(t,more={})=>call?.tel&&window.phoneNet.tel?.({to:call.tel,t,...more})
function hangUp(why){voip.hang();call=null;if(why)sim.tell(why,1.8);if(phoneView==='call'){phoneView='home';phoneSel=0}phoneDraw()}
/** accende o spegne la voce e avvisa se il microfono non c'è */
async function setVoice(m){prefs.voce=m;const e=await voip.set(m);if(e){prefs.voce=voip.mode;sim?.tell(e.toUpperCase(),3)}save();phoneDraw()}
/** giocatore della lobby a due passi da te, con cui non hai ancora scambiato il numero */
function nearPeer(){if(!sim?.parked||sim.inside>=0||!window.phoneNet.lobby?.()||!sim.share)return null;return sim.share.players.find(p=>p.foot&&!swapped.has(p.n)&&Math.hypot(p.px-sim.x,p.pz-sim.z)<3.2)||null}
const swapped=new Set()
function askNumber(n){window.phoneNet.num({t:'chiedi',to:n});swapped.add(n);setTimeout(()=>swapped.delete(n),20000);sim.tell('RICHIESTA INVIATA',2)}
function onNum(m){
 if(!m||!sim)return
 if(m.t==='no')sim.tell('SERVE UN NUMERO: ENTRA DALLA FINESTRA ONLINE',2.6)
 else if(m.t==='chiede'&&Number.isInteger(m.n)&&!asking){asking={nick:plain(m.nick)||'Pilota',title:'Vuole scambiare il numero',yes:'Va bene',left:18,run:()=>window.phoneNet.num({t:'ok',to:m.n})};ringCard();sound.effect('ring')}
 else if(m.t==='preso'&&/^07\d{5}$/.test(m.tel)){const a=pal(m.tel),nick=plain(m.nick).slice(0,16)||'Pilota';if(a)a.nick=nick;else if(pals().length<40)pals().push({tel:m.tel,nick});save();toastMsg(nick,'Numero salvato in rubrica: '+showTel(m.tel));phoneDraw()}
}
function startCall(a){
 if(!window.phoneNet.lobby?.())return sim.tell('ENTRA IN UNA LOBBY PER CHIAMARE',2.4)
 call={tel:a.tel,who:plain(a.nick),state:'ringing',in:false,left:25};ringSound=0;phoneView='call';phoneSel=0;tellPeer('chiama')
}
/** messaggi del centralino: il numero di chi scrive lo mette il server, non si può falsificare */
function onTel(m){
 const a=pal(m?.from);if(!m||!sim)return
 if(m.t==='spento'){if(call?.tel===m.from)hangUp('TELEFONO SPENTO');else sim.tell('NON È COLLEGATO ADESSO',2);return}
 // chi non è in rubrica non può disturbare
 if(!a){if(m.t==='chiama')window.phoneNet.tel?.({to:m.from,t:'occupato'});return}
 const mine=call?.tel===m.from
 if(m.t==='chiama'){if(call||ringing)return window.phoneNet.tel?.({to:m.from,t:'occupato'});call={tel:m.from,who:plain(a.nick),state:'ringing',in:true,left:25};ringSound=0;openPhone();phoneView='call';phoneSel=0;phoneDraw()}
 else if(m.t==='rispondi'&&mine&&!call.in){call.state='live';call.t0=Date.now();voip.call(m.from,true);phoneDraw()}
 else if(m.t==='chiudi'&&mine)hangUp('CHIAMATA TERMINATA')
 else if(m.t==='occupato'&&mine)hangUp('OCCUPATO')
 else if(m.t==='rtc'&&mine&&call.state==='live')voip.receive('t'+m.from,m.d)
 else if(m.t==='sms'){const text=plain(m.text).slice(0,160);if(!text)return;message('tel:'+m.from,text);if(mine)call.last=plain(a.nick)+': '+text;phoneDraw()}
 else if(m.t==='invito'&&/^[A-Z0-9]{1,16}$/.test(m.code||'')&&!asking){asking={nick:plain(a.nick),title:'Ti invita in '+plain(m.nome).slice(0,24),yes:'Entra',left:20,run:()=>window.phoneNet.enter({server:conto.url,code:m.code,tipo:m.tipo}).catch(e=>sim.tell(plain(e.message).toUpperCase(),3))};ringCard();sound.effect('ring')}
}
/** voce, distanza e lato da cui si sente ogni giocatore */
function voiceStep(dt){
 const l=window.phoneNet.lobby?.(),q=sim?.share;if(!l||!q)return
 const a=sim.parked?sim.look??sim.a:sim.a,cs=Math.cos(a),sn=Math.sin(a)
 voip.talk=(keys.has('KeyB')||!!gamepad?.buttons[10]?.pressed)&&!chat.on()
 voip.step(dt,q.players.map(p=>{const x=(p.foot?p.px:p.X)-sim.x,z=(p.foot?p.pz:p.Z)-sim.z,d=Math.hypot(x,z);return {n:p.n,d,side:d>1.5?(x*cs+z*sn)/d*.8:0,full:l.tipo==='ritrovo'||!!q.race?.list.includes(p.n)}}))
 const who=q.players.filter(p=>voip.speaking(p.n)).map(p=>plain(p.nick||q.guest(p.n).nick))
 setHtml('#vox',voip.on?'<i class="'+(voip.state===2?'on':voip.live?'open':voip.mic?'':'off')+'"></i>'+(voip.mic?voip.mode==='premi'?'<kbd>'+key(10,'B')+'</kbd> parla':'Microfono aperto':'Solo ascolto')+(who.length?' · <b>'+who.join(', ')+'</b>':''):'')
}
const online=()=>!!window.phoneNet.online?.()
const quick=['Vieni da me!','Arriva la polizia!','Gara?','Ci vediamo al porto']
// chat della stanza: T per scrivere, INVIO manda, ESC chiude
const say=$('#say'),sayIn=$('#sayIn'),sayClose=()=>{sayIn.value='';sayIn.blur();say.hidden=true}
let sayTo=null
const sayOpen=to=>{sayTo=to?.tel?to:null;sayIn.placeholder=sayTo?'Messaggio a '+plain(sayTo.nick)+'…':'Scrivi agli amici…';$('#sayRace').hidden=!!sayTo;if(!sim?.share)return;if(!sayTo&&!sim.share.players.length)return sim.tell('NESSUN AMICO NELLA STANZA',2);keys.clear();held.clear();say.hidden=false;sayIn.focus()}
say.addEventListener('submit',e=>{e.preventDefault();const t=sayIn.value;if(sayTo){if(t.trim())window.phoneNet.tel({to:sayTo.tel,t:'sms',text:t.trim()});return sayClose()}if(/^\/gara\b/i.test(t))sim.share.challenge();else sim.share.say(t);sayClose()})
sayIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')sayClose()})
$('#sayRace').addEventListener('click',()=>{sim.share?.challenge();sayClose()})
function phoneOpen(){return !!document.getElementById('phone')?.classList.contains('on')}
function openPhone(){
 if(sim?.nuoto){sim.tell('PRIMA ESCI DALL’ACQUA',1.6);return}
 if(sim?.jail||sim?.presa){sim.tell('TELEFONO SEQUESTRATO',1.6);return}
 let ph=document.getElementById('phone')
 if(!ph){
  ph=document.createElement('div');ph.id='phone'
  ph.innerHTML='<div class="notch"></div><div class="scr"><div class="top"><span id="phClock"></span><span>5G ▮▮▮</span></div><div id="phBody"></div><small id="phHelp"></small></div>'
  ph.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){phoneSel=+b.dataset.i;phoneDo()}})
  document.body.append(ph)
 }
 if(!phoneOpen()&&!call?.npc){phoneView=call?'call':'home';phoneSel=0}
 ph.classList.add('on');document.body.classList.add('phone');phoneDraw();sound.effect('click')
}
function closePhone(){if(call?.npc)call=null;document.getElementById('phone')?.classList.remove('on');document.body.classList.remove('phone')}
function items(){
 if(phoneView==='home')return phoneApps.map(a=>a[0])
 if(phoneView==='contacts')return [...rubric().map(c=>c.tel?'👤 '+plain(c.nick):c.name),...(online()&&!window.phoneNet.lobby?.()?['📡 Amico online']:[]),'◀ Indietro']
 if(phoneView==='pal')return ['📞 Chiama','✏️ Scrivi un messaggio','🌐 Invita nella mia lobby','🗑️ Elimina numero','◀ Indietro']
 if(phoneView==='races'){const q=sim.share;return [...(q?.invite?['✅ Partecipa · '+COURSES[q.invite.c].name]:[]),...(q&&window.phoneNet.online?.()&&!q.race&&!q.host?COURSES.map(c=>'🏁 '+c.name):[]),...(window.phoneNet.lobby?.()?[]:conto.lobby.filter(l=>l.tipo==='gare'&&l.dentro<l.max).slice(0,3).map(l=>'➡ '+plain(l.nome)+' · '+l.dentro+'/'+l.max)),'🌐 Apri le lobby','◀ Indietro']}
 if(phoneView==='online')return [...(window.phoneNet.lobby?.()?['🎙️ Voce: '+VOICE_LABEL[voip.mode],...sim.share.players.slice(0,6).map(p=>'👤 '+plain(p.nick||sim.share.guest(p.n).nick)+' · '+Math.round(Math.hypot(p.px-sim.x,p.pz-sim.z))+' m')]:[]),'🌐 Apri le lobby','◀ Indietro']
 if(phoneView==='peer')return ['📇 Chiedi il numero',voip.muted.has(peerSel)?'🔊 Riattiva la voce':'🔇 Silenzia','◀ Indietro']
 if(phoneView==='body')return ['◀ Indietro']
 if(phoneView==='doc')return vociDoc(doc())
 if(phoneView==='garage')return [...(data.owned||[]).map(i=>(i===data.chosen?'★ ':'🚗 ')+models[i].name),'◀ Indietro']
 if(phoneView==='jobs')return [...(sim.story?['✖ Rinuncia alla missione']:['🏛️ Incarichi nei palazzi · '+aiutati(data)+'/'+EDIFICI.length]),...jobList().map(j=>j.label),'◀ Indietro']
 if(phoneView==='palazzi')return [...palazzi().map(j=>j.label),'◀ Indietro']
 if(phoneView==='call'&&call?.partner)return [...(run||sim.share?[]:sim.mate?[sim.mate.mode==='wait'?'🚶 Seguimi':'✋ Aspettami qui','👋 Vai pure a casa']:['📍 Raggiungimi']).slice(sim.mate?.ospite?9:0),'❌ Riaggancia']
 if(phoneView==='call'&&call?.npc)return call.giver?['✅ Sto arrivando','❌ Più tardi']:call.errand?['✅ Accetto · '+cr(call.errand.pay),'❌ Non posso']:['❌ Riaggancia']
 if(phoneView==='bag')return [...(data.food||[]).map(q=>q[0]+' · salute +'+q[1]),'◀ Indietro']
 if(phoneView==='bank')return ['💳 Paghi con: '+(contoLibero()?'carta':'contanti'),'📍 Bancomat più vicino','◀ Indietro']
 if(phoneView==='taxi')return [...RIDES.map(n=>{const p=places.find(p=>p.name===n);return n+' · '+cr(fare(sim,p.x,p.z))}),'◀ Indietro']
 if(phoneView==='call')return call?(call.state==='ringing'&&call.in?['✅ Rispondi','❌ Rifiuta']:call.tel&&call.state==='ringing'?['❌ Riaggancia']:[...(call.tel?[voip.mic?'🎙️ Voce: '+VOICE_LABEL[voip.mode]:'🎙️ Accendi il microfono']:[]),...quick.map(q=>'💬 '+q),'❌ Riaggancia']):['📞 Chiama amico','◀ Indietro']
 if(phoneView==='social')return [...(feed[feedSel]?['❤️ Mi piace','▶ Prossima']:[]),'◀ Indietro']
 if(phoneView==='cam')return ['📸 Scatta e pubblica','◀ Indietro']
 return ['◀ Indietro']
}
/** porta la voce scelta dentro l'elenco muovendo solo l'elenco: scrollIntoView spostava tutta la pagina, gioco compreso */
function tieniVista(list,b){if(!b)return;const a=b.offsetTop-list.offsetTop,z=a+b.offsetHeight;if(a<list.scrollTop)list.scrollTop=a;else if(z>list.scrollTop+list.clientHeight)list.scrollTop=z-list.clientHeight}
function phoneDraw(){
 const ph=document.getElementById('phone');if(!ph)return
 ph.querySelector('#phClock').textContent=String(Math.floor(dayClock.t*24)).padStart(2,'0')+':'+String(Math.floor(dayClock.t*1440)%60).padStart(2,'0')
 const body=ph.querySelector('#phBody');let html=''
 if(phoneView==='home'){
  html='<div class="hi"><b>'+String(Math.floor(dayClock.t*24)).padStart(2,'0')+':'+String(Math.floor(dayClock.t*1440)%60).padStart(2,'0')+'</b><span>'+cielo()+' · Riva Nova</span><em>'+cr(data.credits)+' · Salute '+Math.ceil(sim?.hp??100)+'%'+(sim?.stars?' · '+'★'.repeat(sim.stars):'')+'</em></div>'
 }else if(phoneView==='contacts')html='<b>Rubrica</b>'+(conto.me?'<div class="info">Il tuo numero '+showTel(conto.me.tel)+'</div>':'')
 else if(phoneView==='pal'){const a=pal(palSel);html='<div class="face" style="background:#22808c">'+person('tel:'+palSel).icon+'</div><b>'+plain(a?.nick)+'</b><div class="info">'+showTel(palSel)+'</div>'}
 else if(phoneView==='races')html='<b>Gare</b><div class="info">'+(sim.share?.race?'Sei in gara: '+COURSES[sim.share.race.c].name:sim.share?.host?'Si parte tra '+Math.ceil(sim.share.host.t)+' s · iscritti '+sim.share.host.list.length:sim.share&&window.phoneNet.online?.()?'Scegli il percorso: gli altri della lobby ricevono l’invito e hanno 12 secondi per iscriversi.':'Le gare si corrono con altri giocatori: entra in una lobby.')+'</div>'
 else if(phoneView==='online'){const l=window.phoneNet.lobby?.();html='<b>'+(l?plain(l.nome):'Online')+'</b><div class="info">'+(l?'Codice '+l.code+' · '+(sim.share.players.length+1)+' giocatori':'Non sei in una lobby')+(conto.me?'<br>Il tuo numero '+showTel(conto.me.tel):'')+'</div>'}
 else if(phoneView==='peer')html='<b>'+plain(sim.share?.guest(peerSel).nick)+'</b><div class="info">Giocatore nella tua lobby</div>'
 else if(phoneView==='body')html='<b>Fisico</b><div class="stats">'+bodyHtml()+'</div><div class="info">Gambe e fiato: corri più veloce. Petto: incassi meglio. Braccia: pugni più forti.</div>'
 else if(phoneView==='doc')html=paginaDoc(doc(),prefs.nick||'Pilota 07')
 else if(phoneView==='garage')html='<b>Garage</b><div class="info">'+(inRegola(doc())?'Scegli un’auto dal tuo garage: te la portiamo qui vicino.':'Serve la patente in regola per richiamare i tuoi veicoli.')+'</div>'
 else if(phoneView==='jobs')html='<b>Lavori</b><div class="info">'+(sim.story?'In corso: '+sim.story.m.title:'Chi ti cerca adesso. Scegli e segui il navigatore.')+'</div>'
 else if(phoneView==='palazzi')html='<b>Incarichi nei palazzi</b><div class="info">'+(data.chiave?'Hai la chiave della città: '+aiutati(data)+' palazzi su '+EDIFICI.length+'.':'In ogni palazzo grande qualcuno ha bisogno di te. Aiutali tutti: il sindaco prepara una sorpresa.')+'</div>'
 else if(phoneView==='call'&&call?.npc){
  const c=contact(call.id);html='<div class="face" style="background:'+c.color+'">'+c.icon+'</div><b>'+c.name+'</b><div class="info">'+c.role+' · <span class="durata">00:00</span></div><div class="dice">'+(sim.lines[0]?'<div class="bubble">'+sim.lines[0].text+'</div>':'')+'</div>'
 }else if(phoneView==='msgs')html='<b>Messaggi</b><div class="list">'+((data.msgs||[]).slice(0,6).map(m=>{const c=person(m.id);return '<p><i style="background:'+c.color+'">'+c.icon+'</i><span><strong>'+c.name+'</strong>'+m.text+'</span></p>'}).join('')||'<div class="info">Nessun messaggio</div>')+'</div>'
 else if(phoneView==='bag')html='<b>Zaino</b><div class="info">'+(data.food?.length?'Scegli cosa mangiare · '+data.food.length+'/'+BAG:'Vuoto. Compra snack nei negozi, nei bar o ai chioschi.')+'</div>'
 else if(phoneView==='bank')html='<div class="carta"><small>Banca Nazionale</small><i></i><b>'+numeroCarta(data)+'</b><span>'+plain((prefs.nick||'Pilota 07').toUpperCase())+'</span></div><div class="info">Saldo del conto</div><div class="big">'+cr(data.bank||0)+'</div><div class="info">Contanti '+cr(data.credits)+'</div><div class="list log">'+(data.estratto||[]).slice(0,4).map(([v,n,h])=>'<p><span>'+plain(v)+'</span><em>'+(n>0?'+':'')+cr(n)+'</em></p>').join('')+'</div>'
 else if(phoneView==='taxi')html='<b>Radio Taxi</b><div class="info">'+(sim.stars?'Nessun tassista viene con la polizia in giro':sim.parked?'Dove andiamo?':'Scendi dall’auto per prendere il taxi')+'</div>'
 else if(phoneView==='sky')html='<b>Meteo</b><div class="glyph">'+cielo().split(' ')[0]+'</div><div class="big">'+Math.round([14,25,13,0][season.now]+7*Math.sin((dayClock.t-.29)*Math.PI*2)-weather.rain*4-ventoOra.value*3)+'°</div><div class="info">'+weather.nome()+' · vento '+Math.round(4+ventoOra.value*64)+' km/h<br>'+(weather.rain>.3?season.now===3?'Nevica: strada scivolosa, vai piano.':'Asfalto bagnato, frena prima.':weather.nebbia>.5?'Si vede poco: rallenta e tieni i fari accesi.':weather.vento>.7?'Mare mosso: attenzione in barca.':'Strade asciutte.')+'<br>'+(TEMPI[prefs.tempo]?'':'Più tardi: '+weather.nome(weather.poi).toLowerCase()+'.')+'</div>'
 else if(phoneView==='news')html='<b>Gazzetta di Riva</b><div class="list">'+headlines().map(h=>'<p><span>'+h+'</span></p>').join('')+'</div>'
 else if(phoneView==='old'){
  html='<div class="ava" style="background-image:url(&quot;'+skinUrl+'&quot;)"></div><b>'+nick()+'</b><div class="info">'+cr(data.credits)+' · '+(sim?.stars?'★'.repeat(sim.stars)+' RICERCATO':'Nessun mandato')+' · Salute '+Math.ceil(sim?.hp??100)+'%</div>'
 }else if(phoneView==='call'){
  html='<div class="ava ring'+(call?.state==='ringing'?' on':'')+'">📞</div><b>'+(call?plain(call.who)||'Amico':'Chiamate')+'</b><div class="info">'+(!call?(online()?'Amico online in partita':'Nessun amico collegato · usa "Gioca con amici"'):call.state==='ringing'?(call.in?'Chiamata in arrivo…':'Sto chiamando…'):'In chiamata · <span class="durata">00:00</span>')+'</div>'+(call?'<div class="dice">'+(call.last?'<div class="bubble">'+call.last+'</div>':'')+'</div>':'')
 }else if(phoneView==='cam'){
  html='<div class="shot">'+(window.__lastShot?'<img src="'+window.__lastShot+'">':'<span>Inquadra e scatta</span>')+'</div><b>Fotocamera</b>'
 }else if(phoneView==='social'){
  const p=feed[feedSel]
  html='<b class="logo">Rivagram</b>'+(p?'<div class="post"><div class="by">@'+p.by+'</div><img src="'+p.img+'">'+(p.txt?'<div class="by">'+p.txt+'</div>':'')+'<div class="by">❤️ '+p.likes+' · '+(feedSel+1)+'/'+feed.length+'</div></div>':'<div class="info">Nessuna foto. Scatta con la Fotocamera!</div>')
 }
 // ridisegna solo se cambia qualcosa: altrimenti l'animazione dei tasti ripartiva a ogni fotogramma e restavano invisibili
 const all=phoneView==='home'?html+'<div class="grid">'+phoneApps.map((a,i)=>'<button data-i="'+i+'" class="'+(i===phoneSel?'sel':'')+'"><i style="background:'+a[3]+'">'+a[2]+(a[1]==='msgs'&&badge()?'<u>'+badge()+'</u>':'')+'</i>'+a[0]+'</button>').join('')+'</div>':html+'<div class="apps '+phoneView+'">'+items().map((n,i)=>'<button data-i="'+i+'" class="'+(i===phoneSel?'sel':'')+'">'+n+'</button>').join('')+'</div>'
 if(body.now!==all){const y=body.querySelector('.apps')?.scrollTop||0;body.now=all;body.innerHTML=all;const list=body.querySelector('.apps');if(list){list.scrollTop=y;tieniVista(list,list.querySelector('.sel'))}if(body.view!==phoneView){body.view=phoneView;body.classList.remove('new');void body.offsetWidth;body.classList.add('new')}}
 // la durata cambia da sola ogni secondo, senza ridisegnare la schermata
 const du=body.querySelector('.durata');if(du){const s=call?.t0?Math.max(0,Math.floor((Date.now()-call.t0)/1000)):0;du.textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
 ph.querySelector('#phHelp').textContent=padActive?'✚ scegli · '+key(0)+' apri · '+key(1)+' indietro':''+(phoneView==='home'?'Frecce':'↑↓')+' scegli · INVIO apri · ESC indietro'
}
/** titoli del giornale: raccontano quello che hai combinato davvero */
function headlines(){
 const h=[];if(sim.stars)h.push('Caccia all’uomo in corso: '+(sim.crime||'ricercato').toLowerCase()+', la polizia invita alla prudenza');if(sim.lastHeist&&places[sim.lastHeist.shop])h.push('Colpo a mano armata: '+places[sim.lastHeist.shop].name+', indagini in corso')
 if(data.shops.length)h.push('Nuova proprietà per '+places[data.shops.at(-1)].name+': «Porteremo lavoro»');if((data.fans||0)>500)h.push('Rivagram, il pilota misterioso supera '+data.fans+' seguaci')
 h.push('Apre la Gelateria Azzurra: coda fino al lungomare','Burger Riviera, il Doppio diventa il panino dell’estate','Riva Motors: in vetrina tre supercar mai viste in città');return h.slice(0,4)
}
function phoneBack(){if(phoneView==='call'&&call?.npc)call=null;if(phoneView==='home')closePhone();else{phoneView='home';phoneSel=0;phoneDraw()}}
function phoneDo(){
 const it=items(),label=it[phoneSel]||''
 if(label.startsWith('◀'))return phoneBack()
 if(phoneView==='home'){
  const a=phoneApps[phoneSel][1];phoneSel=0
  if(a==='msgs')(data.msgs||[]).forEach(m=>m.seen=1)
  if(a==='body'||a==='doc'||a==='garage'){phoneView=a;return phoneDraw()}
  if(a==='races'||a==='online'){phoneView=a;return phoneDraw()}
  if(a==='job'&&sim.story){phoneView='jobs';return phoneDraw()}
  if(a==='job'){phoneView='jobs';return phoneDraw()}
  if(['contacts','msgs','bag','bank','taxi','sky','news','cam','social'].includes(a)){phoneView=a;feedSel=0;return phoneDraw()}
  closePhone()
  if(a==='map')action('map')
  else if(a==='radio')action('radioOnOff')
  return
 }
 if(phoneView==='body')return phoneBack()
 if(phoneView==='doc'){if(label.includes('municipio'))vaiLuogo('comune');else if(label.includes('autoscuola'))vaiLuogo('autoscuola');return closePhone()}
 if(phoneView==='garage'){const idx=data.owned?.[phoneSel];if(idx==null)return phoneBack();if(!inRegola(doc())){sim.tell('SERVE LA PATENTE IN REGOLA',2.4);return closePhone()}if(!sim.parked){sim.tell('SCENDI PRIMA DAL VEICOLO',2.2);return closePhone()}data.chosen=idx;app.load(null,prefs.paint,idx);const gx=Math.round(sim.x/D)*D,gz=Math.round(sim.z/D)*D,v=Math.abs(sim.x-gx)<=Math.abs(sim.z-gz);sim.carHp=100;sim.tyres=100;sim.burn=0;Object.assign(sim.parked,v?{x:gx+(sim.x>gx?8.6:-8.6),z:sim.z+4,a:sim.x>gx?0:Math.PI,nascosta:false}:{x:sim.x+4,z:gz+(sim.z>gz?8.6:-8.6),a:sim.z>gz?Math.PI/2:-Math.PI/2,nascosta:false});save();sound.effect('lap');sim.tell(models[idx].name.toUpperCase()+' CONSEGNATA QUI VICINO',2.8);return closePhone()}
 if(phoneView==='palazzi'){const j=palazzi()[phoneSel];if(!j)return phoneBack();pinGiver(j.id);sound.effect('lap');return closePhone()}
 if(phoneView==='jobs'){
  if(label.startsWith('✖')){closePhone();failStory(sim,'HAI RINUNCIATO');sim.ripeti=null;return}
  if(label.startsWith('🏛️')){phoneView='palazzi';phoneSel=0;return phoneDraw()}
  const j=jobList()[phoneSel-1];if(!j)return phoneBack();sim.goal=null;sim.pin=null;if(j.id==='main'){const m=mission(data);sim.pin={x:m.at[0],z:m.at[1],name:m.who.toUpperCase()+' TI ASPETTA'};sim.tell('SEGUI IL NAVIGATORE',2.4)}else pinGiver(j.id);sound.effect('lap');return closePhone()}
 if(phoneView==='contacts'){if(label.startsWith('📡')){phoneView='call';phoneSel=0;return phoneDraw()}const c=rubric()[phoneSel];if(c.tel){palSel=c.tel;phoneView='pal';phoneSel=0}else dial(c.id);return phoneDraw()}
 if(phoneView==='pal'){
  const a=pal(palSel);if(!a)return phoneBack()
  if(phoneSel===0)startCall(a)
  else if(phoneSel===1){if(!window.phoneNet.lobby?.())sim.tell('ENTRA IN UNA LOBBY PER SCRIVERE',2.4);else{closePhone();return sayOpen(a)}}
  else if(phoneSel===2){const l=window.phoneNet.lobby?.();if(!l)sim.tell('PRIMA ENTRA IN UNA LOBBY',2.4);else{window.phoneNet.tel({to:a.tel,t:'invito',code:l.code,nome:l.nome,tipo:l.tipo});sim.tell('INVITO MANDATO A '+plain(a.nick).toUpperCase(),2)}}
  else{data.amici=pals().filter(p=>p!==a);save();phoneView='contacts';phoneSel=0}
  return phoneDraw()
 }
 if(label.startsWith('🌐')){closePhone();return action(sim.friends?'invite':'friends')}
 if(phoneView==='races'){
  if(label.startsWith('✅'))sim.share.join()
  else if(label.startsWith('🏁'))sim.share.challenge(COURSES.findIndex(c=>label.endsWith(c.name)))
  else if(label.startsWith('➡')){const l=conto.lobby.filter(l=>l.tipo==='gare'&&l.dentro<l.max)[phoneSel];if(l&&crew)window.phoneNet.enter({server:conto.url,code:l.code,tipo:l.tipo}).catch(e=>sim.tell(plain(e.message).toUpperCase(),3))}
  phoneSel=0;return closePhone()
 }
 if(phoneView==='online'){
  if(label.startsWith('🎙️'))return setVoice(VOICE[(VOICE.indexOf(voip.mode)+1)%VOICE.length])
  const p=sim.share?.players[phoneSel-1];if(p){peerSel=p.n;phoneView='peer';phoneSel=0}return phoneDraw()
 }
 if(phoneView==='peer'){if(phoneSel===0){askNumber(peerSel);return closePhone()}voip.muted.has(peerSel)?voip.muted.delete(peerSel):voip.muted.add(peerSel);return phoneDraw()}
 if(phoneView==='bag'){const r=eatFood(data,phoneSel,sim.hp);sim.tell(r.text,2);if(r.ok){sim.hp=r.hp;save();closePhone();consuma(r.eat,false);return}return phoneDraw()}
 if(phoneView==='bank'){
  if(phoneSel===0){data.metodo=contoLibero()?'contanti':'carta';sim.tell(contoLibero()?'PAGHI CON LA CARTA':'PAGHI IN CONTANTI',2);save();return phoneDraw()}
  const q=[...luoghi()].filter(q=>q.t==='bancomat'||q.t==='banca').sort((a,b)=>Math.hypot(a.x-sim.x,a.z-sim.z)-Math.hypot(b.x-sim.x,b.z-sim.z))[0];sim.pin={x:q.x,z:q.z,name:q.nome.toUpperCase()};sim.tell('SEGUI IL NAVIGATORE',2.2);return closePhone()
 }
 if(phoneView==='taxi'){
  const p=places.find(p=>p.name===RIDES[phoneSel]),n=fare(sim,p.x,p.z)
  if(sim.stars)return sim.tell('IL TAXI NON VIENE CON LA POLIZIA IN GIRO',2.4)
  if(!sim.parked||sim.inside>=0)return sim.tell(sim.parked?'ESCI IN STRADA PER IL TAXI':'SCENDI DALL’AUTO',2)
  if(!paga(n,'Taxi'))return nonBasta(n)
  closePhone();nap();pass(.35);const [x,z]=inPlace(p,-3.4,0);Object.assign(sim,{x,z,a:p.dir*Math.PI/2,look:p.dir*Math.PI/2,jump:0,up:0,walk:0,inside:-1});app.center();sim.tell('ARRIVATO · '+p.name.toUpperCase()+'  -'+cr(n),2.6);save();return
 }
 if(phoneView==='call'&&call?.npc){
  if(call.partner){
   const f=partnerOf(prefs.sex).f,line=t=>{sim.lines=[{who:partnerOf(prefs.sex).name,text:t,t:1.8+t.length*.055}]}
   if(label.includes('Raggiungimi')){callPartner(sim,prefs.sex);line('Arrivo, sono dietro l’angolo!');sound.effect('lap')}
   else if(label.includes('Aspettami')){sim.mate.mode='wait';line('Va bene, ti aspetto qui.')}
   else if(label.includes('Seguimi')){sim.mate.mode='follow';line('Eccomi, andiamo.')}
   else if(label.includes('casa')){sendHome(sim);line('Ok, ci sentiamo. Chiamami quando vuoi!')}
  }
  if(call.giver&&label.startsWith('✅'))pinGiver(call.giver)
  if(call.errand&&label.startsWith('✅')){takeErrand(sim,call.errand);sim.tell('SEGUI IL NAVIGATORE',2.4);sound.effect('lap')}
  call=null;return closePhone()
 }
 if(phoneView==='call'&&call?.tel){
  if(label.startsWith('✅')){call.state='live';call.t0=Date.now();tellPeer('rispondi');voip.call(call.tel,false)}
  else if(label.startsWith('❌')){tellPeer('chiudi');return hangUp()}
  else if(label.startsWith('🎙️'))return setVoice(voip.mic?VOICE[(VOICE.indexOf(voip.mode)+1)%VOICE.length]:'aperta')
  else if(label.startsWith('💬')){const text=label.slice(3);tellPeer('sms',{text});call.last='Tu: '+text}
  phoneSel=0;return phoneDraw()
 }
 if(phoneView==='call'){
  if(!call){if(!online())return sim.tell('NESSUN AMICO COLLEGATO',2);call={who:'Amico',state:'ringing',in:false};net({t:'call',from:nick()})}
  else if(label.startsWith('✅')){call.state='live';call.t0=Date.now();net({t:'accept',from:nick()})}
  else if(label.startsWith('❌')){net({t:'end'});call=null}
  else if(label.startsWith('💬')){const text=label.slice(3);net({t:'msg',from:nick(),text});call.last='Tu: '+text}
  phoneSel=0;return phoneDraw()
 }
 if(phoneView==='cam'){
  // nasconde il telefono per un attimo, scatta il fotogramma del gioco e pubblica su Rivagram
  const ph=document.getElementById('phone');ph.style.visibility='hidden'
  window.__grab=img=>{ph.style.visibility='';sim.scattata=true;window.__lastShot=img;const post={by:nick(),img,likes:0,at:Date.now()};feed.unshift(post);saveFeed();net({t:'post',from:nick(),img});sim.tell('📸 FOTO PUBBLICATA SU RIVAGRAM',2);sound.effect('click');phoneDraw()}
  return
 }
 if(phoneView==='social'){
  const p=feed[feedSel]
  if(label.startsWith('❤️')&&p){p.likes++;saveFeed();net({t:'like',at:p.at})}
  else if(label.startsWith('▶'))feedSel=(feedSel+1)%feed.length
  return phoneDraw()
 }
}
function phonePad(pressed){
 const n=items().length,g=phoneView==='home'?4:1
 if(pressed(1))return phoneBack()
 if(pressed(13))phoneSel=(phoneSel+g)%n
 if(pressed(12))phoneSel=(phoneSel+n-g)%n
 if(pressed(15))phoneSel=(phoneSel+1)%n
 if(pressed(14))phoneSel=(phoneSel+n-1)%n
 if(pressed(0))return phoneDo()
 phoneDraw()
}
setInterval(()=>{if(phoneOpen()&&phoneView==='call')phoneDraw()},1000)
document.addEventListener('keydown',e=>{
 if(document.activeElement===sayIn)return
 if(e.code==='KeyT'&&screen==='drive'&&sim?.share&&!chat.on()&&!phoneOpen()){e.preventDefault();sayOpen();return}
 if(e.code==='KeyY'&&screen==='drive'&&sim?.share?.invite){sim.share.join();return}
 if((ringing||asking)&&screen==='drive'&&!chat.on()&&(e.code==='KeyP'||e.code==='Backspace')){e.code==='KeyP'?answer():refuse();e.stopImmediatePropagation();e.preventDefault();return}
 if(e.code==='KeyP'&&screen==='drive'){phoneOpen()?closePhone():openPhone();e.stopImmediatePropagation();return}
 if(!phoneOpen())return
 const n=items().length,g=phoneView==='home'?4:1
 // in vivavoce al volante le frecce restano allo sterzo
 if((call?.npc||call?.tel)&&!sim.parked&&/^Arrow/.test(e.code))return
 if(e.code==='Escape'||e.code==='Backspace')phoneBack()
 else if(e.code==='ArrowDown'){phoneSel=(phoneSel+g)%n;phoneDraw()}
 else if(e.code==='ArrowUp'){phoneSel=(phoneSel+n-g)%n;phoneDraw()}
 else if(g>1&&e.code==='ArrowRight'){phoneSel=(phoneSel+1)%n;phoneDraw()}
 else if(g>1&&e.code==='ArrowLeft'){phoneSel=(phoneSel+n-1)%n;phoneDraw()}
 else if(e.code==='Enter')phoneDo()
 else return
 e.stopImmediatePropagation();e.preventDefault()
},true)
// ===== Ruota radio stile GTA =====
let nDown=0,nTimer=0,wheelBy='pad',wheelPick=-1
const wheelItems=()=>[...stations.map((s,i)=>({label:s.replace(' / Esterna',''),i})),{label:'SPEGNI RADIO',i:-1}]
function wheelOn(){return !!document.getElementById('rwheel')?.classList.contains('on')}
function openWheel(by='pad'){
 if(screen!=='drive')return
 wheelBy=by
 let w=document.getElementById('rwheel')
 if(!w){w=document.createElement('div');w.id='rwheel';document.body.append(w)
  w.addEventListener('mousemove',e=>{const r=w.getBoundingClientRect();wheelAim(Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2))})
  w.addEventListener('click',()=>closeWheel(true))}
 const it=wheelItems(),n=it.length,R=170
 w.innerHTML='<div class="mid"><b id="rwName"></b><small>'+(by==='pad'?'Levetta destra · rilascia '+key(14):'Mouse · rilascia N')+'</small></div>'+it.map((s,k)=>{const a=k/n*Math.PI*2-Math.PI/2;return '<div class="slot" style="transform:translate('+Math.cos(a)*R+'px,'+Math.sin(a)*R+'px)">'+(s.i===-1?'⏻':s.label.startsWith('Spotify')?'🎧':s.i>=4?'📡':'📻')+'<span>'+s.label+'</span></div>'}).join('')
 const cur=!prefs.radioOn?n-1:it.findIndex(s=>s.i===(prefs.station||0))
 wheelPick=cur;w.classList.add('on');wheelMark()
}
function wheelAim(ang){const n=wheelItems().length;wheelPick=((Math.round((ang+Math.PI/2)/(Math.PI*2)*n)%n)+n)%n;wheelMark()}
function wheelMark(){const w=document.getElementById('rwheel');w.querySelectorAll('.slot').forEach((s,k)=>s.classList.toggle('sel',k===wheelPick));w.querySelector('#rwName').textContent=wheelItems()[wheelPick]?.label||''}
function closeWheel(apply){
 const w=document.getElementById('rwheel');if(!w)return
 w.classList.remove('on')
 if(!apply||wheelPick<0)return
 const s=wheelItems()[wheelPick]
 if(s.i===-1)setRadio(false);else setRadio(true,s.i)
}
// ===== Intro lunga con brano tutto suo (sintetizzato, potente: cassa, basso distorto, synth) e spiegazione del gioco =====
// Immagini generate con Higgsfield: cartoline dell'intro e primi post di Rivagram
import hfCover from './assets/hf/copertina.jpg'
import hfNight from './assets/hf/lungomare_notte.jpg'
import hfCentro from './assets/hf/centro.jpg'
import hfFuel from './assets/hf/benzinaio.jpg'
import hfCops from './assets/hf/polizia_scena.jpg'
import hfGiulietta from './assets/hf/giulietta_polizia_ref.jpg'
import hfHeist from './assets/hf/rapina.jpg'
import hfSunset from './assets/hf/tramonto.jpg'
const introPics={0:hfCover,5:hfNight,11:hfCentro,17:hfFuel,23:hfHeist,29:hfCops,35:hfGiulietta,53:hfSunset,58:hfCover}
const INTRO_LEN=62
const introCaps=[
 [0,'MIDNIGHT REBELS','Benvenuto a Riva Nova'],
 [5,'CITTÀ APERTA','Guida dove vuoi: lungomare, centro, porto, autostrade'],
 [11,'AUTO VERE','Supercar, traffico realistico, derapate, segni delle gomme, urti veri'],
 [17,'MISSIONI','Corrieri Nova ti dà lavori: consegne, trasporti, fughe a tempo'],
 [23,'RAPINE','Negozi, gioiellerie e banca: entra, prendi il bottino e scappa'],
 [29,'POLIZIA','Arriva solo per crimini veri: spari, investimenti, rapine. Gli agenti scendono e sparano'],
 [35,'A PIEDI','Scendi dall\'auto, corri, salta, combatti. Salute e ospedale se ti abbattono'],
 [41,'TELEFONO','P, o freccia su col controller: chiama il tuo amico, scatta foto e pubblicale su Rivagram'],
 [47,'RADIO','Un colpo di '+key(14,'N')+' la accende e la spegne, tenuto premuto apre la ruota con tutte le stazioni'],
 [53,'CON GLI AMICI','“Gioca con amici”: stessa città, chiamate e social insieme'],
 [58,'PRONTO?','Premi INVIO, o il tasto in basso del controller'],
]
let introOn=false,ictx=null,inext=0,ibeat=0
function introStart(){
 introOn=true;ibeat=0
 try{ictx=new AudioContext();const g=ictx.createGain();g.gain.value=.9*(prefs.mute?0:1);const comp=ictx.createDynamicsCompressor();g.connect(comp).connect(ictx.destination);ictx.out=g;inext=ictx.currentTime+.1
  if(window.__rec){window.__rec=0;const cv=document.querySelector('canvas'),dst=ictx.createMediaStreamDestination();comp.connect(dst)
   const st=new MediaStream([...cv.captureStream(30).getVideoTracks(),...dst.stream.getAudioTracks()]),rec=new MediaRecorder(st,{mimeType:'video/webm',videoBitsPerSecond:8e6}),parts=[]
   rec.ondataavailable=e=>parts.push(e.data);rec.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:'video/webm'}));a.download='Riviera Rebels trailer.webm';a.click()}
   rec.start();ictx.rec=rec}}catch{}
 let cap=document.getElementById('introCap');if(!cap){cap=document.createElement('div');cap.id='introCap';document.body.append(cap)}
 cap.classList.add('on')
}
function introStop(){try{ictx?.rec?.stop()}catch{};document.getElementById('introPic')?.classList.remove('on');introOn=false;try{ictx?.close()}catch{};ictx=null;document.getElementById('introCap')?.classList.remove('on')}
function note(t,f,d,type,vol,dist){const o=ictx.createOscillator(),g=ictx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);let n=o;if(dist){const w=ictx.createWaveShaper(),c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*6)}w.curve=c;o.connect(w);n=w}n.connect(g).connect(ictx.out);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ictx.createOscillator(),g=ictx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+.15);g.gain.setValueAtTime(1.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(ictx.out);o.start(t);o.stop(t+.4)}
function snare(t){const b=ictx.createBuffer(1,ictx.sampleRate*.2,ictx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=ictx.createBufferSource(),g=ictx.createGain(),h=ictx.createBiquadFilter();h.type='highpass';h.frequency.value=1200;s.buffer=b;g.gain.value=.55;s.connect(h).connect(g).connect(ictx.out);s.start(t)}
const bassLine=[41.2,41.2,49,55,41.2,41.2,61.7,55],lead=[329.6,392,440,392,493.9,440,392,329.6]
function introTick(t){
 if(!introOn)introStart()
 const cap=document.getElementById('introCap')
 const c=[...introCaps].reverse().find(x=>t>=x[0])
 if(c&&cap.dataset.k!==String(c[0])){cap.dataset.k=c[0];cap.innerHTML='<b>'+c[1]+'</b><span>'+c[2]+'</span>';cap.style.animation='none';cap.offsetWidth;cap.style.animation=''
  let pic=document.getElementById('introPic');if(!pic){pic=document.createElement('img');pic.id='introPic';document.body.append(pic)}
  const src=introPics[c[0]];pic.classList.remove('on');if(src){pic.src=src;pic.offsetWidth;pic.classList.add('on')}}
 if(!ictx)return
 const step=60/140/2 // 140 BPM, ottavi
 while(inext<ictx.currentTime+.25){
  const k=ibeat%16,bar=Math.floor(ibeat/16),build=t>8
  if(k%4===0)kick(inext)
  if(build&&(k===4||k===12))snare(inext)
  if(build&&k%2===1)note(inext,8000,.03,'square',.04)
  note(inext,bassLine[Math.floor(k/2)]*(bar%4===3?1.5:1),step*.9,'sawtooth',.35,true)
  if(t>17&&k%2===0)note(inext,lead[(k/2+bar)%8]*(t>41?2:1),step*1.6,'square',.09,t>29)
  if(t>29&&k===0)note(inext,82.4,step*14,'sawtooth',.12,true)
  inext+=step;ibeat++
 }
}
// Notifiche del telefono: pop-up in basso a destra
function toastMsg(from,text,img){
 let box=document.getElementById('phToasts');if(!box){box=document.createElement('div');box.id='phToasts';document.body.append(box)}
 const t=document.createElement('div');t.className='phToast'
 t.innerHTML='<i>📱</i><div><b></b><p></p></div>'+(img?'<img src="'+img+'">':'')
 t.querySelector('b').textContent=from||'Amico';t.querySelector('p').textContent=text
 box.append(t);sound.effect('click')
 setTimeout(()=>t.classList.add('out'),4500);setTimeout(()=>t.remove(),5000)
}