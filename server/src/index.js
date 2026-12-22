import {listen} from '@colyseus/tools'
import {networkInterfaces} from 'node:os'
import app from './app.js'

const port=Number(process.env.PORT)||2567
await listen(app,port)
const nets=Object.values(networkInterfaces()).flat().filter(n=>n.family==='IPv4'&&!n.internal)
console.log('\n  MIDNIGHT REBELS ONLINE\n  Tu:              http://localhost:'+port+nets.map(n=>'\n  Stessa rete:     http://'+n.address+':'+port).join('')+'\n\n  Lascia aperta questa finestra mentre giocate.\n')
