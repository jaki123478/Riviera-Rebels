import {Room} from 'colyseus'
import {schema,t} from '@colyseus/schema'
import {fields,valid} from './row.js'

const cols={n:t.number().default(0),look:t.number().default(0),model:t.number().default(0),ready:t.boolean().default(false)}
for(const f of fields)cols[f]=t.number().default(0)
export const Player=schema(cols,'Player')
export const City=schema({players:t.map(Player)},'City')
const small=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:0

/** Una città condivisa: ogni giocatore manda la sua posizione, il server la controlla e la passa agli altri. */
export class Riviera extends Room{
 maxClients=32
 maxMessagesPerSecond=150
 state=new City()
 messages={
  move:(client,m)=>{
   const p=this.state.players.get(client.sessionId)
   if(!p||!valid(m?.row))return
   fields.forEach((f,i)=>{if(p[f]!==m.row[i])p[f]=m.row[i]})
   p.look=small(m.look,8);p.model=small(m.model,64);p.ready=true
  },
  // telefono: chiamate, messaggi e foto agli altri giocatori della stanza
  ph:(client,m)=>{const p=this.state.players.get(client.sessionId);if(p&&m&&typeof m==='object'&&!Array.isArray(m)&&JSON.stringify(m).length<60000)this.broadcast('ph',{...m,n:p.n},{except:client})}
 }
 onJoin(client){
  const used=new Set([...this.state.players.values()].map(p=>p.n)),p=new Player()
  let n=0;while(used.has(n))n++
  p.n=n;this.state.players.set(client.sessionId,p)
 }
 onLeave(client){this.state.players.delete(client.sessionId)}
}
