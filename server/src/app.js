import {defineServer,defineRoom,matchMaker} from 'colyseus'
import {WebSocketTransport} from '@colyseus/ws-transport'
import express from 'express'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Riviera} from './room.js'
import {Conti,googleUser} from './conti.js'
import {centralino} from './centralino.js'

const game=fileURLToPath(new URL('../../Midnight Rebels.html',import.meta.url))
export const conti=Riviera.conti=new Conti(process.env.RIVIERA_DATI||fileURLToPath(new URL('../dati',import.meta.url)))
conti.prune()
// quante richieste al minuto può fare lo stesso indirizzo
const hits=new Map();setInterval(()=>hits.clear(),60000).unref()
const limit=max=>(req,res,next)=>{const k=max+req.ip,n=(hits.get(k)||0)+1;hits.set(k,n);n>max?res.status(429).json({errore:'Troppe richieste, aspetta un minuto.'}):next()}
const mine=(req,res,next)=>{req.id_=conti.who((req.get('authorization')||'').replace(/^Bearer /,''));req.id_?next():res.status(401).json({errore:'Accesso scaduto: rientra.'})}
const guard=f=>async(req,res)=>{try{res.json(await f(req)??{ok:true})}catch(e){res.status(400).json({errore:e.message})}}
/** lobby pubbliche aperte adesso */
async function lobbies(){
 const l=await matchMaker.query({name:'riviera'})
 return l.filter(r=>r.metadata&&!r.metadata.privata).map(r=>({code:r.metadata.code,nome:r.metadata.nome,tipo:r.metadata.tipo,dentro:r.clients,max:r.maxClients})).sort((a,b)=>b.dentro-a.dentro).slice(0,60)
}
export default defineServer({
 transport:new WebSocketTransport({maxPayload:128*1024}),
 rooms:{riviera:defineRoom(Riviera).filterBy(['code'])},
 // aprendo l'indirizzo del server nel browser parte il gioco
 express:app=>{
  app.use('/api',(req,res,next)=>{res.set({'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, PUT','Cache-Control':'no-store'});req.method==='OPTIONS'?res.sendStatus(204):next()},limit(240),express.json({limit:'320kb'}))
  app.get('/api/stato',guard(async()=>({google:process.env.GOOGLE_CLIENT_ID||null,lobby:await lobbies()})))
  app.post('/api/ospite',limit(8),guard(req=>conti.guest(req.body?.nick)))
  const adesso=req=>conti.who((req.get('authorization')||'').replace(/^Bearer /,''))
  app.post('/api/registra',limit(10),guard(req=>conti.registra(req.body?.nome,req.body?.parola,adesso(req))))
  app.post('/api/entra',limit(10),guard(req=>conti.entra(req.body?.nome,req.body?.parola)))
  app.post('/api/google',limit(20),guard(async req=>{const client=process.env.GOOGLE_CLIENT_ID;if(!client)throw Error('Accesso Google non attivo su questo server.');const sub=await googleUser(req.body?.credential,client);return conti.google(sub,conti.who((req.get('authorization')||'').replace(/^Bearer /,'')),req.body?.nick)}))
  app.get('/api/io',mine,guard(req=>({...conti.view(req.id_),progressi:conti.load(req.id_)})))
  app.put('/api/io',mine,guard(req=>{if(req.body?.nick)conti.rename(req.id_,req.body.nick);return {quando:req.body?.progressi?conti.store(req.id_,req.body.progressi):0}}))
  app.get('/api/numero/:tel',limit(60),mine,guard(req=>{const c=conti.byTel(req.params.tel);if(!c)throw Error('Numero inesistente.');return {...c,acceso:centralino.online(c.tel)}}))
  app.get('/favicon.ico',(req,res)=>res.sendStatus(204))
  app.get('/',(req,res)=>existsSync(game)?res.sendFile(game):res.status(404).send('Gioco non compilato: esegui "node build.mjs" nella cartella del gioco.'))
 }
})
