// Voce tra giocatori: collegamenti audio diretti (WebRTC) con chi è vicino, con la squadra in gara e con chi hai al telefono.
// Il microfono si accende solo se lo scegli tu; con la voce spenta non si apre nessun collegamento.
export const VOICE=['spenta','ascolto','premi','aperta']
export const VOICE_LABEL={spenta:'Spenta',ascolto:'Solo ascolto',premi:'Premi per parlare',aperta:'Sempre aperta'}
const NEAR=46,FAR=70,MAX=8
export class Voip{
 /** signal(to,d) consegna gli accordi al giocatore `to` ('n3' = stessa lobby, 't07…' = numero di telefono); me() = il tuo numero nella lobby */
 constructor({signal,me,context=()=>new AudioContext()}){Object.assign(this,{signal,me,make:context,links:new Map(),muted:new Set(),mode:'spenta',talk:false,mic:null,ctx:null,level:0,error:''})}
 get on(){return this.mode!=='spenta'}
 get live(){return !!this.mic&&(this.mode==='aperta'||this.mode==='premi'&&this.talk)}
 /** cambia modalità; chiede il permesso del microfono solo quando serve. Restituisce '' o il motivo dell'errore */
 async set(mode){
  this.mode=VOICE.includes(mode)?mode:'spenta';this.error=''
  if(!this.on){for(const k of [...this.links.keys()])this.drop(k);this.stopMic();return ''}
  this.ctx??=this.make();this.ctx.resume?.()
  if(mode==='ascolto')this.stopMic()
  else if(!this.mic){
   if(!navigator.mediaDevices?.getUserMedia)this.error='Il microfono funziona solo aprendo il file del gioco o un indirizzo sicuro (https o localhost).'
   else try{
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
    if(this.mode!=='premi'&&this.mode!=='aperta'){s.getTracks().forEach(t=>t.stop());return ''}
    this.mic=s.getAudioTracks()[0];this.mic.onended=()=>{this.mic=null;for(const l of this.links.values())l.sender?.replaceTrack(null)}
    this.meter=this.ctx.createAnalyser();this.meter.fftSize=512;this.ctx.createMediaStreamSource(s).connect(this.meter);for(const l of this.links.values())l.sender?.replaceTrack(this.mic)
   }catch(e){this.error=e.name==='NotAllowedError'?'Permesso del microfono negato: puoi solo ascoltare.':'Microfono non trovato: puoi solo ascoltare.'}
   if(this.error)this.mode='ascolto'
  }
  this.gate();if(this.calling&&!this.links.has('t'+this.calling))this.signal('t'+this.calling,{ask:1});return this.error
 }
 stopMic(){this.mic?.stop();this.mic=null;this.meter=null;for(const l of this.links.values())l.sender?.replaceTrack(null)}
 gate(){if(this.mic)this.mic.enabled=this.live}
 /** 0 voce spenta, 1 accesa, 2 sto parlando */
 get state(){return this.on?this.said>0?2:1:0}
 open(k){
  let l=this.links.get(k);if(l)return l
  const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});l={k,pc,gain:null,level:0,want:true,age:0,queue:[]};this.links.set(k,l)
  l.sender=pc.addTransceiver('audio',{direction:'sendrecv'}).sender;if(this.mic)l.sender.replaceTrack(this.mic)
  pc.onicecandidate=e=>e.candidate&&this.signal(k,{ice:e.candidate.toJSON()})
  pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)&&this.links.get(k)===l){this.drop(k,true);this.wait??=new Map();this.wait.set(k,8)}}
  pc.ontrack=e=>{
   const s=new MediaStream([e.track]),c=this.ctx
   // Chrome fa scorrere l'audio remoto solo se è attaccato anche a un elemento, che resta muto
   l.el=new Audio();l.el.muted=true;l.el.srcObject=s;l.el.play().catch(()=>{})
   const src=c.createMediaStreamSource(s);l.gain=c.createGain();l.gain.gain.value=0;l.pan=c.createStereoPanner();l.meter=c.createAnalyser();l.meter.fftSize=512;src.connect(l.meter)
   if(k[0]==='t'){const hi=c.createBiquadFilter(),lo=c.createBiquadFilter();hi.type='highpass';hi.frequency.value=320;lo.type='lowpass';lo.frequency.value=3300;src.connect(hi);hi.connect(lo);lo.connect(l.gain)}else src.connect(l.gain)
   l.gain.connect(l.pan);l.pan.connect(c.destination)
  }
  return l
 }
 async offer(k){const l=this.open(k);await l.pc.setLocalDescription();this.signal(k,{sdp:l.pc.localDescription.sdp,type:'offer'})}
 /** accordi in arrivo da un altro giocatore */
 async receive(k,d){
  if(!this.on||!d||typeof d!=='object')return
  try{
   if(d.bye)return this.drop(k,true)
   if(d.ask)return void(this.links.has(k)||await this.offer(k))
   if(d.type==='offer'){if(this.links.has(k))this.drop(k,true);const l=this.open(k);await l.pc.setRemoteDescription({type:'offer',sdp:String(d.sdp)});
    // chi risponde usa il canale creato dall'offerta
    const t=l.pc.getTransceivers().find(t=>t.mid!=null);if(t){t.direction='sendrecv';l.sender=t.sender;if(this.mic)await t.sender.replaceTrack(this.mic)}
    await l.pc.setLocalDescription();this.signal(k,{sdp:l.pc.localDescription.sdp,type:'answer'});for(const c of l.queue.splice(0))await l.pc.addIceCandidate(c);return}
   const l=this.links.get(k);if(!l)return
   if(d.type==='answer'&&l.pc.signalingState==='have-local-offer'){await l.pc.setRemoteDescription({type:'answer',sdp:String(d.sdp)});for(const c of l.queue.splice(0))await l.pc.addIceCandidate(c)}
   else if(d.ice){if(l.pc.remoteDescription)await l.pc.addIceCandidate(d.ice);else if(l.queue.length<60)l.queue.push(d.ice)}
  }catch(e){console.warn('voce',k,e.message)}
 }
 drop(k,quiet){const l=this.links.get(k);if(!l)return;this.links.delete(k);if(!quiet)this.signal(k,{bye:1});l.pc.onconnectionstatechange=null;l.pc.close();if(l.el)l.el.srcObject=null;l.gain?.disconnect();l.pan?.disconnect()}
 /** telefonata: chi chiama prepara il collegamento, l'altro risponde */
 call(tel,first){this.calling=tel;if(this.on&&first)this.offer('t'+tel);this.gate()}
 hang(){if(this.calling)this.drop('t'+this.calling);this.calling=null;this.gate()}
 loud(m){if(!m)return 0;this.buf??=new Float32Array(512);m.getFloatTimeDomainData(this.buf);let s=0;for(let i=0;i<512;i+=2)s+=this.buf[i]**2;return Math.sqrt(s/256)}
 speaking(n){return (this.links.get('n'+n)?.level||0)>.015}
 /** ogni fotogramma: near = [{n,d,side,full}] giocatori della lobby, d in metri, side -1..1 da che lato si sentono */
 step(dt,near){
  if(!this.on){this.said=0;return}
  this.gate();if(this.meter){this.level=this.loud(this.meter)*(this.live?1:0);this.said=this.level>.012?.6:(this.said||0)-dt}else this.said=0
  if(this.wait)for(const [k,t] of this.wait){t-dt<=0?this.wait.delete(k):this.wait.set(k,t-dt)}
  const list=near.filter(p=>!this.muted.has(p.n)&&(p.full||p.d<FAR)).sort((a,b)=>(b.full?1e3:0)-(a.full?1e3:0)+a.d-b.d).slice(0,MAX),keep=new Set(this.calling?['t'+this.calling]:[])
  for(const p of list){
   const k='n'+p.n,l=this.links.get(k);if(!l&&!p.full&&p.d>NEAR)continue;keep.add(k)
   if(!l){if(!this.wait?.has(k)){if(this.me()<p.n)this.offer(k).catch(()=>{});else{this.signal(k,{ask:1});(this.wait??=new Map()).set(k,3)}}continue}
   if(l.gain){const v=p.full?.9:Math.max(0,1-Math.max(0,p.d-3)/(NEAR-3))**2;l.gain.gain.setTargetAtTime(v,this.ctx.currentTime,.08);l.pan.pan.setTargetAtTime(p.full?0:Math.max(-.8,Math.min(.8,p.side||0)),this.ctx.currentTime,.1);l.level=Math.max(this.loud(l.meter),(l.level||0)*.86)}
  }
  for(const [k,l] of this.links){if(k[0]==='t'&&l.gain){l.gain.gain.setTargetAtTime(1,this.ctx.currentTime,.08);l.level=Math.max(this.loud(l.meter),(l.level||0)*.86)}if(!keep.has(k)&&(l.age+=dt)>2)this.drop(k);else if(keep.has(k))l.age=0}
 }
 close(){for(const k of [...this.links.keys()])this.drop(k);this.stopMic();this.mode='spenta';this.calling=null}
}
