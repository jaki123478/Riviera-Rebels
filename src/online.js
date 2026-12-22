// Stanza online tramite il server Colyseus in server/ (Avvia server online.cmd)
import {Client} from '@colyseus/sdk'
import {fields,roomCode} from '../server/src/row.js'
import {HEROES} from './people.js'

const heroes=[...HEROES.m,...HEROES.f].map(h=>h[1])
/** aspetto e modello d'auto ricevuti da un altro giocatore */
export const heroOf=n=>heroes[n]||heroes[0]
const web=/^https?:$/.test(location.protocol)
/** indirizzo proposto: il server da cui è stato aperto il gioco, l'ultimo usato, o questo computer */
export const lastServer=()=>{try{return web?location.origin:localStorage.getItem('mr-server')||'http://localhost:2567'}catch{return 'http://localhost:2567'}}
export function address(raw){
 const v=raw.trim().replace(/\/+$/,''),u=new URL(/^\w+:\/\//.test(v)?v:'http://'+v)
 if(!/^(https?|wss?):$/.test(u.protocol))throw Error('Indirizzo del server non valido.')
 if(!u.port&&u.protocol==='http:'&&!/^\w+:\/\//.test(v))u.port='2567'
 return u.origin==='null'?u.href.replace(/\/$/,''):u.origin
}
/** entra nella stanza; `row()` dà la posizione, `ended()` avvisa se la connessione cade */
export async function join(sim,prefs,{server,code,row,phone,tel,rtc,num,info,mic,ended,nome,tipo,max,privata,nick,chiave}){
 let url;try{url=address(server)}catch{throw Error('Indirizzo del server non valido.')}
 let late=false
 const asked=new Client(url).joinOrCreate('riviera',{code:roomCode(code),nome,tipo,max,privata,nick,chiave})
 const room=await Promise.race([asked,new Promise((_,no)=>setTimeout(()=>{late=true;no(Error('late'))},9000))]).catch(()=>{if(late)asked.then(r=>r.leave(),()=>{});throw Error('Server non raggiungibile. Controlla che sia acceso e che l’indirizzo sia giusto.')})
 try{localStorage.setItem('mr-server',url)}catch{}
 let first=true,open=true
 sim.people.clear()
 let kind=''
 room.onMessage('ph',m=>phone(m));room.onMessage('tel',m=>tel?.(m));room.onMessage('rtc',m=>rtc?.(m));room.onMessage('num',m=>num?.(m));room.onMessage('lobby',m=>{kind=m.tipo;info?.(m)})
 room.onStateChange(state=>{
  const alive=new Set(),me=state.players?.get(room.sessionId);if(!me)return;sim.meN=me.n
  state.players.forEach((p,id)=>{
   if(id===room.sessionId||!p.ready)return
   const last=sim.people.get(id),q={n:p.n,X:last?.X??p.x,Z:last?.Z??p.z,A:last?.A??p.a,look:p.look,model:p.model,nick:p.nick,mic:p.mic}
   for(const f of fields)q[f]=p[f]
   alive.add(id);sim.people.set(id,q)
  })
  for(const id of sim.people.keys())if(!alive.has(id))sim.people.delete(id)
  if(first){first=false;const meet=(kind||tipo)==='ritrovo';if((me.n||meet)&&!sim.parked){sim.x=(meet?-744:0)+[5,-3,8,-8,2][me.n%5];sim.z=(meet?162:48)+Math.floor(me.n/5)*7;sim.v=0}}
  sim.net='P'+(me.n+1)+' · '+state.players.size+'/'+(room.max||32)
 })
 const timer=setInterval(()=>{if(open)room.send('move',{row:row(),look:Math.max(0,heroes.indexOf(HEROES[prefs.sex==='f'?'f':'m'][Math.min(3,prefs.look||0)][1])),model:prefs.model||0,mic:mic?.()||0})},70)
 const stop=()=>{open=false;clearInterval(timer);sim.people.clear()}
 room.onLeave(code=>{if(open)console.warn('stanza chiusa',code);if(open){stop();ended()}})
 return {code:roomCode(code),url,send:m=>open&&room.send('ph',m),tel:m=>open&&room.send('tel',m),rtc:m=>open&&room.send('rtc',m),num:m=>open&&room.send('num',m),close(){if(!open)return;stop();room.leave()}}
}
