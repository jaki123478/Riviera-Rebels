// Voci dei personaggi: battute registrate con voci neurali (tools/registra_voci.py), chiuse in un solo file dentro il gioco.
// Chi parla vicino si sente dal vivo, chi è lontano arriva dal telefono. Se una battuta non è registrata resta il sottotitolo.
import pack from './assets/voci/voci.bin'
import index from './assets/voci/indice.json'
let ctx=null,data=null,loading=null,now=null,meter=null,bins=null,last='',onTalk=()=>{}
const kept=new Map()
/** da chiamare all'avvio: talk(true/false) serve ad abbassare la musica mentre qualcuno parla */
export function voices(talk){onTalk=talk;loading??=fetch(pack).then(r=>r.arrayBuffer()).then(b=>{data=b}).catch(()=>{})}
/** posizione della battuta nel pacchetto: prima il testo esatto, poi quello con i numeri variabili */
export const findLine=(who,text,crowd)=>{const v=crowd||who,k=v+'|'+text;if(index[k])return k;const n=k.replace(/\d[\d.]*/g,'#');if(index[n])return n;const q=text.indexOf('? '),z=v+'|'+text.slice(q+2);return crowd&&q>0&&index[z]?z:''}
/** voce di un passante: sempre la stessa per la stessa persona */
export const crowdVoice=(woman,id)=>(woman?'f':'m')+(Math.abs(id|0)%6)
/** durata in secondi di una battuta registrata, 0 se non c'è */
export const lineTime=(who,text,crowd)=>index[findLine(who,text,crowd)]?.[2]||0
function chain(phone,vol){
 const g=ctx.createGain();g.gain.value=vol
 if(!phone){g.connect(meter);return g}
 // telefono: banda stretta e un po' di grana
 const hi=ctx.createBiquadFilter(),lo=ctx.createBiquadFilter(),mid=ctx.createBiquadFilter(),dirt=ctx.createWaveShaper()
 hi.type='highpass';hi.frequency.value=380;hi.Q.value=.8;lo.type='lowpass';lo.frequency.value=3300;lo.Q.value=.8;mid.type='peaking';mid.frequency.value=1700;mid.gain.value=5;mid.Q.value=.9
 dirt.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*2.2)*.72);g.connect(hi);hi.connect(mid);mid.connect(dirt);dirt.connect(lo);lo.connect(meter);return g
}
/** Pronuncia una battuta. vol 0 = muto; opt.phone = voce al telefono; opt.crowd = voce di passante. Restituisce la durata in secondi (0 se manca) */
export function speakLine(who,text,vol,opt={}){
 const k=findLine(who,text,opt.crowd);if(!k)return 0
 const [at,len,sec]=index[k];if(!vol||!data||last===k&&now)return sec
 if(!ctx){if(!window.AudioContext)return sec;ctx=new AudioContext();meter=ctx.createAnalyser();meter.fftSize=256;bins=new Uint8Array(256);meter.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume()
 stop();last=k;const mine=now={src:null,who}
 const play=buf=>{if(now!==mine)return;const src=mine.src=ctx.createBufferSource();src.buffer=buf;src.connect(chain(opt.phone,Math.min(1.6,vol*1.75)));src.onended=()=>{if(now===mine){now=null;last='';onTalk(false)}};src.start();onTalk(true)}
 if(kept.has(k))play(kept.get(k))
 else ctx.decodeAudioData(data.slice(at,at+len)).then(b=>{kept.set(k,b);if(kept.size>24)kept.delete(kept.keys().next().value);play(b)}).catch(()=>{if(now===mine)now=null})
 return sec
}
function stop(){const n=now;now=null;last='';if(n?.src){n.src.onended=null;try{n.src.stop()}catch{}onTalk(false)}}
export function hush(){stop()}
/** quanto è aperta la bocca di chi parla adesso (0-1) */
export function mouth(who){if(!now?.src||who&&now.who!==who)return 0;meter.getByteTimeDomainData(bins);let m=0;for(let i=0;i<256;i+=2)m=Math.max(m,Math.abs(bins[i]-128));return Math.min(1,m/52)}
export const speaker=()=>now?.src?now.who:null
