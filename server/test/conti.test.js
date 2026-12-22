import {test} from 'node:test'
import assert from 'node:assert'
import {generateKeyPairSync,sign} from 'node:crypto'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=process.env.RIVIERA_DATI=mkdtempSync(join(tmpdir(),'riviera-'))
const {Client}=await import('@colyseus/sdk'),{listen}=await import('@colyseus/tools'),{default:app,conti}=await import('../src/app.js'),{googleUser,Conti}=await import('../src/conti.js')
const PORT=25672,url='http://localhost:'+PORT,until=async f=>{for(let i=0;i<60;i++){if(f())return true;await new Promise(r=>setTimeout(r,50))}return false}
const api=async(p,o={},k)=>{const r=await fetch(url+'/api/'+p,{...o,headers:{'Content-Type':'application/json',...k&&{Authorization:'Bearer '+k}},body:o.body&&JSON.stringify(o.body)});return {code:r.status,...await r.json()}}
test('biglietto Google',async()=>{
 const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048}),jwk={...publicKey.export({format:'jwk'}),kid:'k1'},b=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
 const make=(body,head={alg:'RS256',kid:'k1'})=>{const d=b(head)+'.'+b(body);return d+'.'+sign('RSA-SHA256',Buffer.from(d),privateKey).toString('base64url')},good={iss:'https://accounts.google.com',aud:'gioco',sub:'42',exp:Date.now()/1000+60},get=async()=>[jwk]
 assert.equal(await googleUser(make(good),'gioco',get),'42')
 for(const bad of [make({...good,aud:'altro'}),make({...good,exp:1}),make({...good,iss:'x'}),make(good,{alg:'none',kid:'k1'}),make(good).slice(0,-6)+'AAAAAA','x'])await assert.rejects(googleUser(bad,'gioco',get))
 const c=new Conti(mkdtempSync(join(tmpdir(),'riviera-'))),g=c.guest('Ada'),id=c.who(g.chiave),l=c.google('42',id,'Ada'),again=c.google('42',null,'Ada')
 assert.equal(l.tel,g.tel,'il conto ospite resta suo');assert.equal(again.tel,g.tel);assert.ok(again.ritrovato);c.flush();assert.ok(!readFileSync(c.file,'utf8').includes('"42"'),'il codice Google non è in chiaro')
 assert.equal(new Conti(join(c.file,'..')).view(id).tel,g.tel,'riletto dal disco')
})
test('numeri, lobby e progressi',async()=>{
 await listen(app,PORT)
 const a=await api('ospite',{method:'POST',body:{nick:'Ada<b>'}}),b=await api('ospite',{method:'POST',body:{nick:'Bruno'}})
 assert.match(a.tel,/^07\d{5}$/);assert.notEqual(a.tel,b.tel);assert.equal(a.nick,'Adab')
 assert.equal((await api('io',{},'falsa')).code,401)
 assert.equal((await api('io',{method:'PUT',body:{progressi:{credits:77}}},a.chiave)).code,200);assert.equal((await api('io',{},a.chiave)).progressi.credits,77)
 const A=await new Client(url).joinOrCreate('riviera',{code:'UNO',nome:'Notte a Riva',tipo:'gare',max:8,nick:'Ada',chiave:a.chiave}),B=await new Client(url).joinOrCreate('riviera',{code:'DUE',privata:true,nick:'Bruno',chiave:b.chiave}),C=await new Client(url).joinOrCreate('riviera',{code:'UNO',nick:'Carla'})
 const s=await api('stato');assert.deepEqual(s.lobby.map(l=>[l.code,l.nome,l.tipo,l.dentro,l.max]),[['UNO','Notte a Riva','gare',2,8]],'la privata non compare')
 let got=null,off=null,rtc=null;B.onMessage('tel',m=>got=m);A.onMessage('tel',m=>off=m);C.onMessage('rtc',m=>rtc=m);for(const r of [A,B,C]){r.onMessage('lobby',()=>{});r.onMessage('ph',()=>{})}
 A.send('tel',{to:b.tel,t:'sms',text:'ci sei?'});assert.ok(await until(()=>got?.text==='ci sei?'),'messaggio tra lobby diverse');assert.equal(got.from,a.tel);assert.equal(got.nick,'Ada')
 A.send('tel',{to:'0700000',t:'chiama'});assert.ok(await until(()=>off?.t==='spento'))
 assert.ok(await until(()=>A.state.players?.size===2));A.send('rtc',{to:A.state.players.get(C.sessionId).n,d:{sdp:'x'}});assert.ok(await until(()=>rtc?.d.sdp==='x'),'voce solo al destinatario')
 const D=await new Client(url).joinOrCreate('riviera',{code:'DUE',nick:'Ada',chiave:(await api('ospite',{method:'POST',body:{nick:'Dino'}})).chiave});let ask=null,mineNum=null;for(const t of ['lobby','ph','tel'])D.onMessage(t,()=>{});B.onMessage('num',m=>ask=m);D.onMessage('num',m=>mineNum=m)
 assert.ok(await until(()=>D.state.players?.size===2));const nB=D.state.players.get(B.sessionId).n,nD=D.state.players.get(D.sessionId).n;assert.equal(D.state.players.get(B.sessionId).tel,undefined,'il numero non si vede senza scambio')
 B.send('num',{t:'ok',to:nD});await new Promise(r=>setTimeout(r,120));assert.equal(ask,null,'nessuno prende un numero senza richiesta')
 D.send('num',{t:'chiedi',to:nB});assert.ok(await until(()=>ask?.t==='chiede'));B.send('num',{t:'ok',to:ask.n});assert.ok(await until(()=>mineNum?.tel===b.tel),'numeri scambiati')
 assert.equal((await api('numero/'+b.tel,{},a.chiave)).acceso,true);await B.leave();assert.ok(await until(()=>true));await new Promise(r=>setTimeout(r,200));assert.equal((await api('numero/'+b.tel,{},a.chiave)).acceso,false)
 conti.flush();assert.ok(!readFileSync(join(dir,'giocatori.json'),'utf8').includes(a.chiave),'le chiavi sono salvate solo come impronta')
})
