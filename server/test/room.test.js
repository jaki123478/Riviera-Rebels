import {test} from 'node:test'
import assert from 'node:assert'
import {Client} from '@colyseus/sdk'
import {listen} from '@colyseus/tools'
import app from '../src/app.js'
import {roomCode} from '../src/row.js'
const PORT=25671,row=(x,foot=0)=>[x,10,1,5,0,0,0,0,2,0,foot,x,10,1,0,0]
const until=async f=>{for(let i=0;i<60;i++){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false}
test('stanza online',async()=>{
 await listen(app,PORT);const url='http://localhost:'+PORT
 const a=await new Client(url).joinOrCreate('riviera',{code:'PROVA'}),b=await new Client(url).joinOrCreate('riviera',{code:'PROVA'}),c=await new Client(url).joinOrCreate('riviera',{code:'ALTRA'})
 assert.equal(a.roomId,b.roomId);assert.notEqual(a.roomId,c.roomId)
 let got=null;b.onMessage('ph',m=>got=m);a.onMessage('ph',()=>assert.fail('eco a chi manda'))
 a.send('move',{row:row(-50),look:3,model:19})
 assert.ok(await until(()=>b.state.players?.get(a.sessionId)?.x===-50),'posizione arrivata');const p=b.state.players.get(a.sessionId)
 assert.equal(p.look,3);assert.equal(p.model,19)
 a.send('move',{row:row(5000)});a.send('move',{row:'x'});a.send('ph',{t:'msg',text:'ciao'})
 assert.ok(await until(()=>got?.text==='ciao'));assert.equal(b.state.players.get(a.sessionId).x,-50,'posizione falsa rifiutata')
 await a.leave();assert.ok(await until(()=>b.state.players.size===1),'chi esce sparisce')
 assert.equal(roomCode(' la mia-stanza! '),'LAMIASTANZA');assert.equal(roomCode(''),'RIVIERA')
})
