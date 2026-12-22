import {defineServer,defineRoom} from 'colyseus'
import {WebSocketTransport} from '@colyseus/ws-transport'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Riviera} from './room.js'

const game=fileURLToPath(new URL('../../Midnight Rebels.html',import.meta.url))
export default defineServer({
 transport:new WebSocketTransport({maxPayload:128*1024}),
 rooms:{riviera:defineRoom(Riviera).filterBy(['code'])},
 // aprendo l'indirizzo del server nel browser parte il gioco
 express:app=>app.get('/favicon.ico',(req,res)=>res.sendStatus(204)).get('/',(req,res)=>existsSync(game)?res.sendFile(game):res.status(404).send('Gioco non compilato: esegui "node build.mjs" nella cartella del gioco.'))
})
