import {Room} from 'colyseus'
import {schema,t} from '@colyseus/schema'
import {fields,valid,roomCode,KINDS} from './row.js'
import {clean,isTel} from './conti.js'
import {centralino} from './centralino.js'

const cols={n:t.number().default(0),look:t.number().default(0),model:t.number().default(0),ready:t.boolean().default(false),nick:t.string().default(''),mic:t.number().default(0)}
for(const f of fields)cols[f]=t.number().default(0)
export const Player=schema(cols,'Player')
export const City=schema({players:t.map(Player)},'City')
const small=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:0
const plain=m=>m&&typeof m==='object'&&!Array.isArray(m)
const TEL=['sms','chiama','rispondi','chiudi','occupato','invito','rtc']

/** Una lobby: ogni giocatore manda la sua posizione, il server la controlla e la passa agli altri. */
export class Riviera extends Room{
 /** archivio dei conti, dato da app.js */
 static conti=null
 maxClients=32
 maxMessagesPerSecond=150
 state=new City()
 // i numeri restano sul server: gli altri li vedono solo dopo uno scambio accettato
 tels=new Map()
 asks=new Set()
 byN(n){for(const c of this.clients)if(this.state.players.get(c.sessionId)?.n===n)return c}
 messages={
  move:(client,m)=>{
   const p=this.state.players.get(client.sessionId)
   if(!p||!valid(m?.row))return
   fields.forEach((f,i)=>{if(p[f]!==m.row[i])p[f]=m.row[i]})
   p.look=small(m.look,8);p.model=small(m.model,64);p.mic=small(m.mic,3);p.ready=true
  },
  // telefono: chiamate, messaggi e foto agli altri giocatori della stanza
  ph:(client,m)=>{const p=this.state.players.get(client.sessionId);if(p&&plain(m)&&JSON.stringify(m).length<60000)this.broadcast('ph',{...m,n:p.n},{except:client})},
  // accordi per la voce, solo al giocatore interessato: l'audio poi viaggia diretto tra i due
  rtc:(client,m)=>{
   const p=this.state.players.get(client.sessionId);if(!p||!plain(m)||!plain(m.d)||JSON.stringify(m).length>20000)return
   const c=this.byN(m.to);if(c&&c!==client)c.send('rtc',{n:p.n,d:m.d})
  },
  // scambio dei numeri tra due giocatori: uno chiede, l'altro accetta
  num:(client,m)=>{
   const p=this.state.players.get(client.sessionId),c=plain(m)&&this.byN(m.to),a=this.tels.get(client.sessionId),b=c&&this.tels.get(c.sessionId);if(!p||!c||c===client)return
   if(!a||!b)return client.send('num',{t:'no'})
   if(m.t==='chiedi'){this.asks.add(client.sessionId+'>'+c.sessionId);c.send('num',{t:'chiede',n:p.n,nick:p.nick})}
   else if(m.t==='ok'&&this.asks.delete(c.sessionId+'>'+client.sessionId)){client.send('num',{t:'preso',tel:b,nick:this.state.players.get(c.sessionId).nick});c.send('num',{t:'preso',tel:a,nick:p.nick})}
  },
  // numeri virtuali: vale anche tra lobby diverse
  tel:(client,m)=>{
   const p=this.state.players.get(client.sessionId),tel=this.tels.get(client.sessionId);if(!p||!tel||!plain(m)||!isTel(m.to)||m.to===tel||!TEL.includes(m.t)||JSON.stringify(m).length>20000)return
   const {to,...rest}=m;if(rest.text!=null)rest.text=clean(rest.text,160)
   if(!centralino.send(to,tel,p.nick,rest)&&m.t!=='chiudi'&&m.t!=='rtc')client.send('tel',{t:'spento',from:to})
  }
 }
 onCreate(o){
  this.maxClients=Math.max(2,Math.min(32,small(o?.max,33)||32))
  this.setMetadata({code:roomCode(o?.code),nome:clean(o?.nome,24)||'Lobby '+roomCode(o?.code),tipo:KINDS.includes(o?.tipo)?o.tipo:'libera',privata:!!o?.privata})
 }
 onJoin(client,o){
  const used=new Set([...this.state.players.values()].map(p=>p.n)),p=new Player()
  let n=0;while(used.has(n))n++
  p.n=n;p.nick=clean(o?.nick,16)||'Pilota '+(n+1)
  const id=Riviera.conti?.who(o?.chiave);if(id){const c=Riviera.conti.view(id);this.tels.set(client.sessionId,c.tel);if(o?.nick&&c.nick!==p.nick)Riviera.conti.rename(id,p.nick);centralino.on(c.tel,client,this)}
  this.state.players.set(client.sessionId,p);client.send('lobby',{...this.metadata,max:this.maxClients})
 }
 onLeave(client){const t=this.tels.get(client.sessionId);if(t)centralino.off(t,client);this.tels.delete(client.sessionId);for(const a of this.asks)if(a.includes(client.sessionId))this.asks.delete(a);this.state.players.delete(client.sessionId)}
}
