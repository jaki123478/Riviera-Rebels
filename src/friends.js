import {mod} from './race.js'
import {fields,valid} from '../server/src/row.js'
import {join} from './online.js'
import {lobby} from './lobby.js'
import {conto} from './conto.js'

const max=8
function snapshot(s,prefs){
 const car=s.parked||s
 return [car.x,car.z,mod(car.a,Math.PI*2),car.v,car.turn,+car.boost,+car.drift,0,prefs.paint,s.collected.size,+!!s.parked,s.x,s.z,mod(s.a,Math.PI*2),s.walk||0,s.nuoto?-1-Math.max(0,['rana','crawl','galla','tuffo'].indexOf(s.nuoto.stile)):s.jump||0].map(v=>Math.round(v*1000)/1000)
}
function apply(sim,n,row){
 const prior=sim.people.get(n)
 const player={n,X:prior?.X??row[0],Z:prior?.Z??row[1],A:prior?.A??row[2]}
 fields.forEach((f,i)=>player[f]=row[i])
 sim.people.set(n,player)
}
async function signal(pc,tag){
 const desc=tag==='MR1'?await pc.createOffer():await pc.createAnswer()
 await pc.setLocalDescription(desc)
 if(pc.iceGatheringState!=='complete'){
   await new Promise(done=>{
     const timeout=setTimeout(done,4800)
     pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(timeout);done()}}
   })
 }
 const sdp=pc.localDescription?.sdp
 if(!sdp?.includes('a=candidate:'))throw Error('Nessuna connessione disponibile. Riprova in Chrome o Edge.')
 return tag+'-'+btoa(sdp)
}
function read(raw,tag){
 const value=raw.replace(/\s/g,'')
 if(!value.startsWith(tag+'-')||value.length>24000)throw Error('Codice errato. Incolla tutto il messaggio ricevuto.')
 const sdp=atob(value.slice(4))
 if(!sdp.startsWith('v=0')||!sdp.includes('m=application')||/^m=(?!application)/m.test(sdp))throw Error('Invito non valido.')
 return {type:tag==='MR1'?'offer':'answer',sdp}
}

/** `o`: {voip,voice(m),nick(),tel(m),num(m),challenge(c),cloud} per lobby, voce e telefono */
export function friends(sim,prefs,o){
 const room=document.querySelector('#room'),out=room.querySelector('#code'),input=room.querySelector('#incoming')
 const label=room.querySelector('#step'),status=room.querySelector('#status'),net=room.querySelector('input[type=checkbox]')
 const buttons=room.querySelector('#roomButtons')
 const all=new Map()
 let host=false,me=0,pending=null,active=true,link=null
 const direct=room.querySelector('#direct'),voip=o.voip
 const panel=lobby(room.querySelector('#lobby'),{...o,sim:()=>sim,link:()=>link,enter,leave,direct:()=>{panel.hide();direct.hidden=false;home()},ask:n=>link?.num({t:'chiedi',to:n}),challenge(c){room.close();o.challenge(c)}})
 function leave(){if(!link)return;for(const k of [...voip.links.keys()])voip.drop(k);voip.muted.clear();link.close();link=null;sim.net=''}
 /** entra in una lobby, uscendo da quella in cui sei */
 async function enter(opt){
  leave()
  const l=await join(sim,prefs,{...opt,nick:o.nick(),chiave:conto.me?.chiave,row:()=>snapshot(sim,prefs),phone:m=>window.phoneNet?.on?.(m),tel:o.tel,num:o.num,rtc:m=>voip.receive('n'+m.n,m.d),mic:()=>voip.state,info:m=>{Object.assign(link||l0,m);sim.tell((m.nome||'').toUpperCase(),2.4)},ended(){leave();sim.net='';if(active)sim.tell('CONNESSIONE PERSA')}})
  if(!active)return l.close()
  link=Object.assign(l,l0);l0={nome:'Lobby '+link.code,tipo:'libera'};if(room.open)room.close();if(prefs.voce&&prefs.voce!=='spenta')o.voice(prefs.voce)
 }
 let l0={nome:'Lobby',tipo:'libera'}
 sim.people=new Map();sim.friends=true
 function send(ch,data){
   if(ch?.readyState==='open'&&ch.bufferedAmount<32000)ch.send(JSON.stringify(data))
 }
 function tick(){
   if(!active||link)return
   if(host){
     const rows=[[0,snapshot(sim,prefs)]]
     for(const [id,p] of all)if(p.row)rows.push([id,p.row])
     for(const [id,p] of all)send(p.dc,[id,rows.filter(r=>r[0]!==id)])
   }else if(all.size)send(all.get(0)?.dc,snapshot(sim,prefs))
   sim.net='P'+(me+1)+' · '+(sim.people.size+1)+'/'+max
 }
 const timer=setInterval(tick,85)
 window.phoneNet=window.phoneNet||{};window.phoneNet.send=ph=>{if(link)return link.send(ph);const s=JSON.stringify({ph});for(const [,q] of all)if(q.dc?.readyState==='open'&&q.dc.bufferedAmount<200000)q.dc.send(s)};window.phoneNet.me=()=>link?sim.meN||0:me;window.phoneNet.online=()=>link?sim.people.size>0:all.size>0;window.phoneNet.lobby=()=>link;window.phoneNet.tel=m=>link?(link.tel(m),true):false;window.phoneNet.num=m=>link?.num(m);window.phoneNet.enter=enter;window.phoneNet.leave=leave
 function drop(p){
   if(!p||all.get(p.id)!==p)return
   all.delete(p.id);sim.people.delete(p.id);p.pc.close()
   if(!host)sim.people.clear()
   if(pending===p)pending=null
 }
 function watch(p,ch){
   p.dc=ch
   ch.onopen=()=>{
     if(!active||all.get(p.id)!==p)return
     if(pending===p)pending=null
     sim.tell('CONNESSIONE RIUSCITA')
     if(room.open)room.close()
     tick()
   }
   ch.onclose=()=>{
     if(all.get(p.id)!==p)return
     drop(p);sim.tell('AMICO DISCONNESSO')
   }
   ch.onmessage=e=>{
     if(!active||all.get(p.id)!==p||typeof e.data!=='string'||e.data.length>60000)return
     let msg
     try{msg=JSON.parse(e.data)}catch{return}
     // Messaggi del telefono (chiamate, foto social): consegna e, se host, inoltra agli altri
     if(msg&&msg.ph){if(host){msg.ph.n=p.id;const s=JSON.stringify(msg);for(const [id,q] of all)if(id!==p.id)q.dc?.readyState==='open'&&q.dc.bufferedAmount<200000&&q.dc.send(s)};window.phoneNet?.on?.(msg.ph);return}
     if(e.data.length>5000)return
     if(host){
       if(!valid(msg))return
       p.row=msg;apply(sim,p.id,msg)
     }else{
       if(!Array.isArray(msg))return
       const [id,rows]=msg
       if(!Number.isInteger(id)||id<1||id>=max||!Array.isArray(rows)||rows.length>=max)return
       const seen=new Set()
       for(const entry of rows){
         if(!Array.isArray(entry)||!Number.isInteger(entry[0])||entry[0]<0||entry[0]>=max||entry[0]===id||!valid(entry[1]))return
         seen.add(entry[0]);apply(sim,entry[0],entry[1])
       }
       for(const n of sim.people.keys())if(!seen.has(n))sim.people.delete(n)
       if(!me&&!sim.parked){
         const leader=sim.people.get(0)
         if(leader){sim.x=leader.x+(leader.x>0?-4:4);sim.z=leader.z;sim.a=leader.a;sim.v=0}
       }
       me=id
     }
   }
 }
 function create(id){
   const pc=new RTCPeerConnection({iceServers:net.checked?[{urls:'stun:stun.l.google.com:19302'}]:[]})
   const peer={pc,id}
   all.set(id,peer);pending=peer
   pc.onconnectionstatechange=()=>{
     if(pc.connectionState==='failed'&&all.get(id)===peer){
       drop(peer)
       if(room.open){home();status.textContent='Collegamento non riuscito. Prova sulla stessa rete o genera un nuovo invito.'}
       else sim.tell('CONNESSIONE PERSA')
     }
   }
   return peer
 }
 function page(message,ops,enter=false,code=''){
    label.textContent=message;input.hidden=!enter;input.value=''
    out.value=code;out.hidden=!code;status.textContent=''
    buttons.replaceChildren()
    const rows=code?[['Copia codice',async()=>{
      try{await navigator.clipboard.writeText(code);status.textContent='Copiato. Invialo in privato.'}
      catch{out.select();status.textContent='Premi Ctrl+C per copiare.'}
    }],...ops]:ops
    for(const [name,fn] of rows){
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=async()=>{
        b.disabled=true
        try{await fn()}catch(err){
          if(!active)return
          const text=err.name==='Error'?err.message:'Codice incompleto o connessione non riuscita. Riprova.'
          if(pending&&pending.pc.signalingState!=='have-local-offer'){drop(pending);home()}
          status.textContent=text
        }finally{b.disabled=false}
      }
      buttons.append(b)
    }
 }
 function reset(){drop(pending);home()}
 function home(){
   const count=all.size+1
   const ops=[]
   if(count<max&&(host||!all.size))ops.push(['Crea invito',async()=>{
     host=true;me=0
     const id=Array.from({length:max-1},(_,i)=>i+1).find(n=>!all.has(n))
     const p=create(id)
     watch(p,p.pc.createDataChannel('riva',{ordered:false,maxRetransmits:0}))
     page('Preparo l’invito…',[['Annulla',reset]])
     const code=await signal(p.pc,'MR1')
     if(pending!==p)return
     page('Invia il codice MR1 a un amico. Incolla qui sotto la sua risposta MR2.',[
       ['Collega',async()=>{
          await p.pc.setRemoteDescription(read(input.value,'MR2'))
          if(pending===p)page('Connessione in corso…',[['Annulla',reset]])
       }],['Annulla',reset]
     ],true,code)
   }])
   if(!all.size)ops.push(['Ho un invito',()=>{
     page('Incolla il codice MR1 ricevuto dal tuo amico.',[['Genera risposta',async()=>{
        const offer=read(input.value,'MR1')
        host=false;me=0
        const p=create(0)
        p.pc.ondatachannel=e=>watch(p,e.channel)
        page('Preparo la risposta…',[['Annulla',reset]])
        await p.pc.setRemoteDescription(offer)
        const code=await signal(p.pc,'MR2')
        if(pending===p)page('Invia questo codice MR2 a chi ospita. Lascia aperta la finestra finché si collega.',[['Annulla',reset]],false,code)
     }],['Indietro',home]],true)
   }])
   if(!all.size)ops.push(['Torna alle lobby',()=>{direct.hidden=true;panel.show()}])
   page(count===1?'Crea un invito per ogni amico oppure usa quello ricevuto.':count+' piloti collegati. '+(host?'Sei tu a ospitare.':'Sei nella stanza di un amico.'),ops)
 }
 function open(){
   if(all.size||pending){panel.hide();direct.hidden=false;if(!pending)home()}else{direct.hidden=true;panel.show()}
   if(!room.open)room.showModal()
 }
 room.querySelector('form').onsubmit=e=>{e.preventDefault();room.close()}
 function close(){
   active=false;clearInterval(timer);panel.hide();leave();voip.close()
   for(const p of all.values())drop(p)
   if(room.open)room.close()
   buttons.replaceChildren();out.value=input.value=''
 }
 room.onclose=()=>panel.hide()
 return {open,close,signal(k,d){k[0]==='t'?link?.tel({to:k.slice(1),t:'rtc',d}):link?.rtc({to:+k.slice(1),d})}}
}
