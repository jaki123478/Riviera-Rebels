import {gear} from './race.js'
import {CLACSON} from './elabora.js'
import {tuner} from './diretta.js'
import {suono} from './moto.js'

const hz=n=>440*Math.pow(2,(n-69)/12)
// Radio italiane vere in diretta (stream MP3 ufficiali, servono internet attivo)
export const live=[['RTL 102.5','https://streamingv2.shoutcast.com/rtl-1025'],['Radio 105','https://icy.unitedradio.it/Radio105.mp3'],['Virgin Radio','https://icy.unitedradio.it/Virgin.mp3'],['Radio Kiss Kiss','https://ice07.fluidstream.net/KissKiss.mp3'],['RDS','https://icstream.rds.radio/rds'],['Radio Monte Carlo','https://icy.unitedradio.it/RMC.mp3'],['Radio Subasio','https://icy.unitedradio.it/Subasio.mp3'],['Radio Zeta','https://streamingv2.shoutcast.com/radio-zeta'],['Radio Freccia','https://streamingv2.shoutcast.com/radiofreccia'],['Radio Paradise','https://stream.radioparadise.com/mp3-128']]
export const stations=['Riviera City FM','Spotify / Esterna',...live.map(l=>l[0])]
let player=null,look=0

import {sacra} from './sacra.js'
import {ambiente} from './ambiente.js'
export function audio(prefs){
 let ctx,volume,master,music,motor,fx,lead,air,skid,engine,sub,whine,filter,formant,rush,noise,siren,sirenGain,heliGain,rainGain
 let musicTime=0,tick=0,mode='menu',lastGear=1,hot=false,smoothRpm=.2,lastGas=0,radioT=12,speakerN=0
 const connect=(node,dest)=>{node.connect(dest);return node}
 function gain(bus,value){const a=connect(ctx.createGain(),bus);a.gain.value=value;return a}
 function osc(bus,type,f){const a=connect(ctx.createOscillator(),bus);a.type=type;a.frequency.value=f;return a}
 function low(bus,type,frequency,q=.65){const t=connect(ctx.createBiquadFilter(),bus);t.type=type;t.frequency.value=frequency;t.Q.value=q;return t}
 function tune(p,v,t=.045){p.setTargetAtTime(v,ctx.currentTime,t)}
 function begin(){
  if(ctx){if(ctx.state==='suspended')ctx.resume();return}
  if(!window.AudioContext)return
  ctx=new AudioContext()
  const ceiling=connect(ctx.createDynamicsCompressor(),ctx.destination)
  ceiling.threshold.value=-11;ceiling.ratio.value=8;ceiling.knee.value=6;ceiling.attack.value=.003;ceiling.release.value=.2
  master=gain(ceiling,0);volume=gain(master,0)
  music=gain(volume,.68);lead=gain(music,.3);fx=gain(master,.54);api.sacra=sacra(ctx,fx);api.uscita=fx
  motor=gain(fx,0)
  // Dual-stage exhaust formant & lowpass filter for organic multi-cylinder engine timbre
  formant=low(motor,'peaking',230,1.4);formant.gain.value=5.5
  filter=low(formant,'lowpass',520,1.15)
  const periodic=ctx.createPeriodicWave(
   Float32Array.from([0,.12,.08,.04,.02,0,0,0,0,0,0,0,0,0,0,0,0]),
   Float32Array.from([0,.62,.94,.38,.52,.28,.36,.16,.21,.10,.11,.07,.05,.04,.03,.02,.01])
  )
  engine=osc(filter,'sawtooth',42);engine.setPeriodicWave(periodic);engine.start()
  sub=osc(gain(filter,.46),'triangle',21);sub.start()
  whine=osc(gain(filter,.21),'sawtooth',86);whine.start()

  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
  const raw=noise.getChannelData(0)
  for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1
  const stream=ctx.createBufferSource();stream.buffer=noise;stream.loop=true
  air=gain(fx,0);skid=gain(fx,0);rush=gain(fx,0);heliGain=gain(fx,0);rainGain=gain(fx,0)
  stream.connect(low(air,'lowpass',920));stream.connect(low(skid,'bandpass',1480,4.8))
  stream.connect(low(rainGain,'highpass',1700,.4));stream.connect(low(rainGain,'lowpass',420,.3))
  stream.connect(low(rush,'bandpass',720,1.2));stream.connect(low(heliGain,'lowpass',190,3.2))
  stream.start()
  const tire=osc(gain(skid,.085),'triangle',980);tire.start()
  // Italian two-tone police siren oscillator
  sirenGain=gain(fx,0)
  siren=osc(low(sirenGain,'lowpass',1800),'square',587);siren.start()

  const aperto=ctx.createGain();aperto.gain.value=1.6;aperto.connect(fx);api.natura=ambiente(ctx,aperto,noise)
  sync();musicTime=ctx.currentTime+.04
  setInterval(sequence,45)
  sequence()
 }
 /** Livello della radio in diretta: segue il volume scelto e si abbassa quando qualcuno parla */
 /** volume della radio: zero quando è spenta */
 const loud=()=>prefs.radioOn&&!api.locale?prefs.music??.65:0
 const liveVolume=(k=1)=>Math.min(1,loud()**2*1.3)*k
 function sync(){
  if(!ctx)return
  const st=prefs.station||0
  tune(master.gain,prefs.mute?0:.8)
  tune(volume.gain,st>=3?0:loud()**2)
  const url=!prefs.mute&&st>=4&&loud()>.01?live[st-4]?.[1]:null
  if(url&&!player)player=tuner(q=>api.radio?.(q==='aria'?'IN DIRETTA · '+(live[(prefs.station||0)-4]?.[0]||''):'RADIO SENZA SEGNALE · CONTROLLA INTERNET'))
  if(player){player.el.volume=liveVolume();player.tune(url||'')}
  tune(fx.gain,(prefs.fx??.74)**2)
 }
 function note(bus,type,f,level,t,d,end=0,attack=.012){
  const env=gain(bus,0),o=osc(env,type,f)
  env.gain.setValueAtTime(0,t);env.gain.linearRampToValueAtTime(level,t+attack)
  env.gain.exponentialRampToValueAtTime(.00001,t+d)
  if(end){o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d*.8)}
  o.start(t);o.stop(t+d+.03)
 }
 function hiss(bus,level,t,d,freq){
  const env=gain(bus,0),src=connect(ctx.createBufferSource(),low(env,'bandpass',freq))
  src.buffer=noise;env.gain.setValueAtTime(level,t);env.gain.exponentialRampToValueAtTime(.00001,t+d)
  src.start(t,Math.random());src.stop(t+d+.02)
 }
 // 3 Distinct Original FM Radio Stations (0: Riviera FM Italo-Synth, 1: Notte Club Electro-Bass, 2: Costa Chill Sunset)
 const stationData=[
  {bpm:[104,124],roots:[38,34,41,36,38,34,31,33],chords:[[57,60,65],[53,57,62],[57,60,65],[55,60,64],[57,62,65],[58,62,65],[55,58,62],[57,61,64]],hook:[0,1,2,1,0,2,1,2,1,2,0,1,2,0,2,1]},
  {bpm:[118,132],roots:[36,36,39,41,36,36,34,39],chords:[[60,63,67],[60,63,67],[63,67,70],[65,68,72],[60,63,67],[60,63,67],[58,62,65],[63,67,70]],hook:[0,0,2,1,0,2,2,1,0,1,2,0,2,1,0,2]},
  {bpm:[88,96],roots:[40,36,43,38,40,36,33,38],chords:[[59,64,67],[55,60,64],[59,62,67],[57,62,66],[59,64,67],[55,60,64],[57,60,64],[57,62,66]],hook:[2,1,0,1,2,0,1,0,2,1,0,2,1,0,1,2]}
 ]
 function sequence(){
  if(ctx.state!=='running')return
  if(musicTime<ctx.currentTime)musicTime=ctx.currentTime+.01
  const stIdx=prefs.station||0
  if(stIdx>=3){musicTime=ctx.currentTime+.1;return}
  const st=stationData[stIdx%3]
  while(musicTime<ctx.currentTime+.22){
   const t=musicTime,n=tick%16,b=Math.floor(tick/16)%8,ch=st.chords[b],fast=mode==='drive'
   const beat=60/(fast?st.bpm[1]:st.bpm[0])/4
   if(n===0||n===8)for(const m of ch){
    note(music,'triangle',hz(m),.055,t,beat*13,0,.13)
    note(music,'sine',hz(m)*.997,.042,t,beat*11,0,.17)
   }
   if(n%2===0){
    const freq=hz(st.roots[b]+(n%8===6?12:0))
    note(music,stIdx===1?'sawtooth':'triangle',freq,stIdx===1?.15:.22,t,.34)
    note(music,'sine',freq/2,.095,t,.31)
   }
   if(n%(fast||stIdx===1?4:8)===0)note(music,'sine',165,.38,t,.26,38,.004)
   if((n===4||n===12)&&stIdx!==2){
    hiss(music,.18,t,.25,2560);note(music,'triangle',184,.09,t,.13,109)
   }
   if(n%4===2||fast&&n%2)hiss(music,n%4===2?.075:.028,t,.09,7800)
   if(n%2===0||fast&&stIdx!==2){
    const f=hz(ch[st.hook[n]]+12+(n===14&&b%2===1?12:0))
    note(lead,stIdx===2?'sine':'triangle',f,.092,t,.34)
    note(lead,'sine',f,.028,t+beat*3,.37)
   }
   musicTime+=beat;tick++
  }
 }

 function effect(type){
  if(!ctx)return
  const t=ctx.currentTime
  if(type==='shot'||type==='copshot'){
   // colpo di pistola: schiocco secco, corpo basso e coda che rimbalza tra i palazzi
   const k=type==='shot'?1:.45
   hiss(fx,1.5*k,t,.05,3200);hiss(fx,1.1*k,t+.004,.16,900);hiss(fx,.28*k,t+.05,.7,420);note(fx,'square',170,.35*k,t,.09,45)
  }else if(type==='burst'||type==='rifle'||type==='shotgun'){
   // mitra secco, fucile più pieno, pompa profonda con lo scarrellamento
   const k=type==='shotgun'?1.5:type==='rifle'?1.1:.7,l=type==='shotgun'?2:type==='rifle'?1.2:.6
   hiss(fx,1.3*k,t,.045*l,type==='burst'?3600:2300);hiss(fx,.95*k,t+.004,.13*l,type==='shotgun'?520:980);hiss(fx,.24*k,t+.05,.55*l,340);note(fx,'square',type==='shotgun'?105:165,.34*k,t,.1*l,36)
   if(type==='shotgun'){hiss(fx,.3,t+.38,.05,2100);hiss(fx,.34,t+.52,.05,2800)}
  }else if(type==='boom'){
   hiss(fx,2.2,t,.25,1400);hiss(fx,1.9,t+.02,1.1,300);hiss(fx,.7,t+.2,2.4,140);note(fx,'sine',78,.9,t,1.2,22);for(let i=0;i<6;i++)hiss(fx,.16,t+.5+i*.13,.05,2600+i*300)
  }else if(type==='cash'){
   // mazzette e monete nel borsone
   for(let i=0;i<5;i++){hiss(fx,.13,t+i*.07,.05,2300+i*260);note(fx,'sine',2100+i*190,.035,t+i*.07,.09)}
  }else if(type==='ring'){
   // suoneria: due arpeggi brevi e il ronzio della vibrazione
   ;[784,988,1175,988,784,1175].forEach((n,i)=>note(fx,'sine',n,.16,t+i*.11,.16));for(let i=0;i<2;i++)note(fx,'sawtooth',62,.09,t+i*.42,.3)
  }else if(type==='pompa'){
   // motorino della pompa e carburante nel tubo
   note(fx,'sawtooth',96,.035,t,.6,92);hiss(fx,.05,t,.6,620);hiss(fx,.03,t+.1,.5,1500)
  }else if(type==='bip'){
   note(fx,'sine',1760,.12,t,.09);note(fx,'sine',2210,.12,t+.12,.12)
  }else if(type==='fischietto'){
   // fischietto d'ordinanza: due colpi col trillo della pallina
   for(const [q,d] of [[0,.16],[.24,.42]]){for(let i=0;i<d/.03;i++)note(fx,'sine',i%2?2780:3020,.13,t+q+i*.03,.034);hiss(fx,.05,t+q,d,2900)}
  }else if(type==='monitor'){
   note(fx,'sine',986,.055,t,.09)
  }else if(type==='eat'){
   for(let i=0;i<3;i++)hiss(fx,.2,t+i*.42,.07,1500+i*300)
  }else if(type==='alarm'){
   for(let i=0;i<7;i++)note(fx,'square',i%2?880:1180,.09,t+i*.22,.21)
  }else if(type==='draw'){
   // fondina e carrello
   hiss(fx,.1,t,.12,1500);hiss(fx,.3,t+.3,.03,3600);hiss(fx,.34,t+.4,.04,2600)
  }else if(type==='crash'){
   hiss(fx,.88,t,.35,510+Math.random()*240)
   note(fx,'triangle',115,.36,t,.29,31)
   tune(music.gain,.23,.01);music.gain.setTargetAtTime(.8,t+.25,.13)
  }else if(type==='ferro'){
   // mani e piedi sul cancello: tintinnio di sbarre
   hiss(fx,.09,t,.07,900);for(const [f,g,d] of [[418,.05,.3],[655,.035,.24],[1130,.02,.18],[1710,.012,.12]])note(fx,'sine',f*(.94+Math.random()*.12),g,t+Math.random()*.02,d,f*.98)
  }else if(type==='atterra'){
   note(fx,'sine',88,.22,t,.12,48);hiss(fx,.2,t,.1,620);hiss(fx,.08,t+.09,.12,1500)
  }else if(type==='tuffo'){
   // tonfo nell'acqua: colpo cupo, scroscio e bollicine
   note(fx,'sine',95,.42,t,.22,38);hiss(fx,.62,t,.16,520);hiss(fx,.42,t+.05,.55,1300);hiss(fx,.2,t+.22,.9,2600);for(let i=0;i<9;i++)note(fx,'sine',260+Math.random()*420,.035,t+.25+i*.07+Math.random()*.04,.06,700)
  }else if(type==='remata'){
   hiss(fx,.09,t,.34,760+Math.random()*180);hiss(fx,.05,t+.12,.4,1900);if(Math.random()<.6)note(fx,'sine',340+Math.random()*200,.018,t+.2,.07,620)
  }else if(type==='bracciata'){
   hiss(fx,.13,t,.13,1050+Math.random()*350);hiss(fx,.07,t+.08,.3,2300)
  }else if(type==='sgocciola'){
   hiss(fx,.16,t,.5,1500);for(let i=0;i<12;i++)note(fx,'sine',900+Math.random()*900,.02,t+.1+i*.09+Math.random()*.05,.05,1500)
  }else if(type==='legno'){
   // tronco o panchina: colpo sordo e schianto secco
   hiss(fx,.6,t,.16,330+Math.random()*90);note(fx,'triangle',92,.42,t,.2,38);hiss(fx,.34,t+.03,.05,2100+Math.random()*700);hiss(fx,.2,t+.11,.06,1500)
  }else if(type==='ferro'){
   // palo: lamiera e metallo che risuona
   hiss(fx,.7,t,.22,620);note(fx,'triangle',128,.34,t,.24,44);for(const [f,g,d] of [[412,.09,.7],[1130,.05,.5],[2240,.025,.32]])note(fx,'sine',f*(.97+Math.random()*.06),g,t+.01,d)
  }else if(type==='lamiera'){
   // guardrail: lamiera lunga che vibra
   hiss(fx,.55,t,.3,980+Math.random()*300);note(fx,'triangle',150,.2,t,.18,62);for(const [f,g] of [[286,.07],[655,.05],[1490,.03]])note(fx,'sine',f*(.96+Math.random()*.08),g,t+.02,.55)
  }else if(type==='cordolo'){
   // gomme sul gradino: due colpi sordi, davanti e dietro
   for(const [q,g] of [[0,1],[.13,.72]]){note(fx,'sine',74,.3*g,t+q,.13,38);hiss(fx,.26*g,t+q,.07,420)}
  }else if(type==='spigolo'){
   // muso basso contro la pietra: plastica che si spacca e raschia
   hiss(fx,.66,t,.14,700+Math.random()*200);note(fx,'triangle',104,.34,t,.2,40);hiss(fx,.3,t+.03,.09,2700);hiss(fx,.2,t+.1,.26,1700)
  }else if(type==='sfrega'){
   hiss(fx,.2,t,.2,2300+Math.random()*1500);hiss(fx,.13,t,.18,820+Math.random()*260)
  }else if(type==='corpo'){
   hiss(fx,.42,t,.12,240);note(fx,'triangle',84,.36,t,.15,40);hiss(fx,.1,t+.05,.1,1300)
  }else if(type==='boost'){
   hiss(fx,.42,t,.82,2410);note(fx,'sine',91,.17,t,.62,514)
  }else if(type==='shift'){
   // Turbo wastegate flutter + crisp mechanical clutch thump
   hiss(fx,.11,t,.14,1850);note(fx,'triangle',110,.075,t,.12,52)
  }else if(type==='burble'){
   hiss(fx,.15,t,.09,320+Math.random()*180);note(fx,'triangle',78,.08,t,.08,42)
  }else if(type==='dooropen'){
   hiss(fx,.16,t,.035,2600);note(fx,'triangle',190,.12,t,.05,90,.002);hiss(fx,.05,t+.05,.32,520)
  }else if(type==='doorshut'){
   note(fx,'sine',88,.42,t,.17,46,.002);hiss(fx,.3,t,.07,680);hiss(fx,.12,t+.018,.03,2900)
  }else if(type==='step'){
   note(fx,'sine',120,.1,t,.07,60,.002);hiss(fx,.09,t,.06,900)
  }else if(type==='lamina'||type==='serratura'){
   // metallo sottile che gratta; alla fine il pistone della serratura che scatta
   if(type==='lamina')for(const [d,f] of [[0,2100],[.09,2600]]){note(fx,'triangle',f,.05,t+d,.03,f*.6,.002);hiss(fx,.05,t+d,.04,4200)}
   else{note(fx,'square',320,.05,t,.09,90,.002);hiss(fx,.05,t,.16,1700);hiss(fx,.05,t+.07,.1,900)}
  }else if(type==='avvita'){
   for(let k=0;k<3;k++)for(let i=0;i<9;i++){const q=t+k*.42+i*.032;note(fx,'sawtooth',96+i*7,.07,q,.028,70,.002);hiss(fx,.09,q,.022,3400)}
  }else if(type.startsWith('horn')){
   const [,onda,forte,L]=CLACSON[+type.slice(4)||0]||CLACSON[0]
   const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1450;lp.Q.value=1.8;lp.connect(fx)
   for(const [n,da,dur,fin] of L){const f=hz(n),e=fin?hz(fin):0;note(lp,onda,f,forte*.72,t+da,dur,e,.018);note(lp,'triangle',f*1.004,forte*.45,t+da,dur,e?e*1.004:0,.018)}
  }else if(type==='finish'||type==='lap'||type==='pass'){
   const seq=type==='finish'?[62,65,69,72,74,81]:type==='lap'?[67,74,79]:[62,69]
   seq.forEach((v,i)=>note(fx,'triangle',hz(v),.21,t+i*.084,.52))
  }else if(type==='go'||type==='tick'){
   note(fx,'sine',type==='go'?1046:523,.27,t,type==='go'?.59:.22)
  }else note(fx,'sine',type==='focus'?530:690,.09,t,.11,type==='focus'?651:1150,.003)
 }

 function update(next,v,gas,drift,boost,sirenDist=999,hasHeli=false,rain=0){
  if(!ctx)return
  // la pioggia fuori la fa ambiente.js: qui resta un velo quando si guida forte
  tune(rainGain.gain,rain*Math.min(.02,Math.abs(v)*.0005),.6)
  // la diretta riparte da sola: ogni tanto controlla che stia suonando davvero
  if(player&&performance.now()>look){look=performance.now()+400;player.watch(ctx.state==='running')}
  if(next!==mode){
   mode=next
   const inAuto=next==='drive'
   tune(music.gain,inAuto?.89:0,.2)
   if(player){if(inAuto)player.watch(ctx.state==='running');else player.stop?.()}
   if(inAuto&&prefs.radio&&prefs.station===0&&typeof speechSynthesis!=='undefined'){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('Benvenuti su Radio Riviera City!');u.lang='it-IT';u.rate=1.02;speechSynthesis.speak(u)}catch{}}
  }
  const driving=mode==='drive'
  if(driving&&prefs.radio&&prefs.station===0&&typeof speechSynthesis!=='undefined'){
   radioT-=.016
   if(radioT<=0){
    radioT=32;speakerN++
    const oggi=new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})
    const F=['Benvenuti su Radio Riviera City! Oggi è '+oggi+'.','Buon Natale a tutti gli ascoltatori di Riva Nova da Radio Riviera City FM!','Traffico scorrevole sul Lungomare e in zona Torri del Sole. Prudenza alla guida!','Siete in diretta su Radio Riviera City: la colonna sonora della vostra giornata in città.','Ricordate di allacciare le cinture e tenere i documenti a portata di mano, i Carabinieri sono in pattuglia!']
    try{const u=new SpeechSynthesisUtterance(F[speakerN%F.length]);u.lang='it-IT';const V=speechSynthesis.getVoices().filter(v=>/^it/i.test(v.lang));if(V.length>1)u.voice=V[speakerN%V.length];u.pitch=speakerN%2?1.12:.88;u.rate=1.02;speechSynthesis.speak(u)}catch{}
   }
  }
  const [g,targetRpm]=gear(Math.abs(v))
  if(g!==lastGear&&driving){
   effect('shift')
   smoothRpm*=.78 // Natural RPM drop across gear shift
  }
  // Exhaust decel crackle/burble on throttle lift at high RPM
  if(driving&&lastGas>.5&&!gas&&smoothRpm>.68&&Math.random()<.35)effect('burble')
  lastGas=gas?1:0
  lastGear=g
  // moto: giri veri del suo motore (anche in salone, sul cavalletto) e voce del suo bicilindrico o quattro cilindri
  const moto=performance.now()-suono.t<160?suono:null,voce=moto?.voce;if(moto&&driving||moto?.banco)smoothRpm=moto.rev;else smoothRpm+=(targetRpm-smoothRpm)*.16
  const intensity=driving&&(Math.abs(v)>37||boost)
  if(intensity!==hot){hot=intensity;tune(lead.gain,hot?.94:.43,.44)}

  // Distinct engine harmonics per car class (V6, Turbo-4, V8, V12)
  const motorType=[0,3,2,1,1,2][(prefs.model||0)%6]
  const baseHz=voce?voce[0]:[26,30,22,34][motorType]
  const spanHz=voce?voce[1]:[76,84,68,104][motorType]
  const vib=Math.sin(ctx.currentTime*31)*(voce?.38+voce[2]*(1-smoothRpm)*1.6:.38)
  const rev=baseHz+smoothRpm*spanHz+(gas?5.5:0)+vib
  const mVol=(prefs.engineVol??.85)
  tune(engine.frequency,rev,.035)
  tune(sub.frequency,rev*(voce?voce[2]>.25?.5:1:motorType===2?.5:.75),.035)
  tune(whine.frequency,rev*(voce?voce[2]>.25?1.5:4.01:motorType===3?3.01:2.01),.035)
  tune(formant.frequency,180+smoothRpm*310,.05)
  tune(filter.frequency,220+smoothRpm*(gas?1280:620),.045)
  tune(motor.gain,driving&&!(moto&&!moto.vivo)?(gas?.21:.105)*(voce?1.25:1)*mVol:moto?.banco?(moto.vivo?.12+moto.rev*.16:.05)*mVol:0,.04)
  tune(air.gain,driving?Math.min(.05,Math.abs(v)*.0012):0)
  tune(skid.gain,driving&&drift?.52:0)
  tune(rush.gain,driving&&boost?.35:0)

  // Police two-tone Italian siren (Hi-Lo 660/495 Hz) scaled by patrol distance
  const sGain=driving&&sirenDist<135?Math.max(0,(1-sirenDist/135)**2)*.075:0
  tune(sirenGain.gain,sGain,.08)
  if(sGain>.002){
   const hi=Math.floor(ctx.currentTime*2.3)%2===0
   tune(siren.frequency,hi?659:494,.018)
  }
  // Helicopter rotor blade thump
  const pulse=.5+.5*Math.sin(ctx.currentTime*68)
  tune(heliGain.gain,driving&&hasHeli?.02+.015*pulse:0,.04)
 }
 /** abbassa musica e radio mentre qualcuno parla */
 function duck(on){if(!ctx)return;tune(volume.gain,(prefs.station||0)>=3?0:loud()**2*(on?.38:1),.12);if(player)player.el.volume=liveVolume(on?.38:1)}
 const api={begin(){begin();player?.watch(true)},sync,duck,effect,update,natura:null,/** vero dove suona già la musica del posto: la radio tace */locale:false,suspend:()=>{ctx?.suspend();player?.watch(false)},get context(){return ctx},radio:null,get live(){return player?.el}}
 return api
}
