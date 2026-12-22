// Centralino: sa chi è collegato e fa passare chiamate, messaggi e inviti tra numeri, anche se sono in lobby diverse.
import {isTel} from './conti.js'
const lines=new Map()
export const centralino={
 on(tel,client,room){lines.set(tel,{client,room})},
 off(tel,client){if(lines.get(tel)?.client===client)lines.delete(tel)},
 online:t=>lines.has(t),
 /** consegna un messaggio al numero; false se è spento */
 send(to,from,nick,m){const l=isTel(to)&&lines.get(to);if(!l)return false;l.client.send('tel',{...m,from,nick});return true}
}
