// Formato della posizione di un giocatore: lo usano sia il gioco sia il server, così restano sempre uguali.
// jump sotto zero = sta nuotando: -1 rana, -2 crawl, -3 a galla, -4 tuffo
export const fields=['x','z','a','v','turn','boost','drift','brake','paint','coins','foot','px','pz','pa','walk','jump']
const ranges=[[-2400,430],[-1100,760],[0,7],[-13,90],[-1,1],[0,1],[0,1],[0,1],[0,5],[0,99],[0,1],[-2400,430],[-1100,760],[0,7],[0,10],[-4,3]]
/** true se la riga ha tutti i campi, numerici e dentro i limiti della mappa */
export function valid(row){
 return Array.isArray(row)&&row.length===fields.length&&row.every((v,i)=>Number.isFinite(v)&&v>=ranges[i][0]&&v<=ranges[i][1]&&(i<5||i>10||Number.isInteger(v)))
}
/** nome stanza: lettere e numeri, massimo 16 */
export const roomCode=s=>String(s??'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16)||'RIVIERA'
/** tipi di lobby: città libera, gare, stanza dove ci si trova a parlare */
export const KINDS=['libera','gare','ritrovo']
/** numero di telefono virtuale scritto bene: 07 12 345 */
export const showTel=t=>String(t||'').replace(/^(\d\d)(\d\d)(\d+)$/,'$1 $2 $3')
