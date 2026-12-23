// Immagini a riposo. Una scritta o una foto già copiata sulla scheda video non serve più aperta in memoria: resta solo la sua versione compressa,
// e si riapre da sola quando l'oggetto deve tornare a vedersi (flusso.js la chiede e intanto l'oggetto aspetta spento).
import * as T from 'three'
/** lato massimo delle foto in punti, 0 = intere: lo decide qualita.js guardando il PC */
export const limite={px:0}
const stringi=async b=>{const k=limite.px/Math.max(b.width,b.height);if(!limite.px||k>=1)return b;try{const o=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',resizeWidth:Math.max(1,Math.round(b.width*k)),resizeHeight:Math.max(1,Math.round(b.height*k)),resizeQuality:'medium'});b.close();return o}catch{return b}}
const lette=new WeakMap(),svegli=new Map(),conta={dorme:0,mb:0,aperte:0};let invio=0
/** compressione fuori dal filo del gioco: due aiutanti ricevono una copia della tela e restituiscono il file */
const aiuti=[],attese=new Map();let giro=0
function comprimi(d,tipo,fatto){
 if(aiuti.no||typeof OffscreenCanvas==='undefined')return d.toBlob(fatto,tipo,.94)
 if(!aiuti.length)try{const u=URL.createObjectURL(new Blob(["onmessage=async e=>{const {n,b,tipo}=e.data;try{const c=new OffscreenCanvas(b.width,b.height),x=c.getContext('2d');x.drawImage(b,0,0);b.close();const f=await c.convertToBlob({type:tipo,quality:.94});postMessage({n,f})}catch{postMessage({n})}}"],{type:'text/javascript'}));for(let i=0;i<2;i++){const w=new Worker(u);w.onmessage=e=>{const f=attese.get(e.data.n);attese.delete(e.data.n);if(!e.data.f)aiuti.no=1;f?.(e.data.f||null,!e.data.f)};aiuti.push(w)}}catch{aiuti.no=1;return d.toBlob(fatto,tipo,.94)}
 const n=++giro;createImageBitmap(d).then(b=>{attese.set(n,(f,male)=>male?d.toBlob(fatto,tipo,.94):fatto(f));aiuti[n%2].postMessage({n,b,tipo},[b])},()=>d.toBlob(fatto,tipo,.94))
}
/** quante immagini si possono comprimere insieme */
export const libero=()=>invio<10
const tela=d=>d instanceof HTMLCanvasElement,foto=d=>typeof ImageBitmap!=='undefined'&&d instanceof ImageBitmap
/** questa immagine viene riletta dal gioco (vernici, vestiti, schermi): resta sempre aperta */
export const resta=t=>{if(t?.source)t.source.mai=1;return t}
export const riposo=()=>({...conta,mb:Math.round(conta.mb),aperte:svegli.size})
// chi chiede l'immagine di una texture a riposo la ritrova: la tela originale se qualcuno la usa ancora, altrimenti una nuova con lo stesso disegno
const campo=Object.getOwnPropertyDescriptor(T.Texture.prototype,'image')
Object.defineProperty(T.Texture.prototype,'image',{...campo,get(){const s=this.source,n=s.nanna;if(s.data||!n)return s.data;s.mai=1;const c=riapri(n,n.ref?.deref(),()=>{s.needsUpdate=true;this.needsUpdate=true});s.data=c;s.nanna=null;return c}})
/** una tela delle misure giuste con il disegno di prima, messo sotto a quello che intanto ci è stato scritto */
function riapri(n,c,fatto){
 c??=document.createElement('canvas');if(c.width!==n.w||c.height!==n.h){c.width=n.w;c.height=n.h;const x=c.getContext('2d');createImageBitmap(n.blob).then(b=>{x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='destination-over';x.drawImage(b,0,0,n.w,n.h);x.restore();b.close();fatto()}).catch(()=>{})}
 return c
}
const chiudi=(s,blob,ref)=>{const d=s.data;s.nanna={blob,w:d.width,h:d.height,v:s.version,ref:ref?new WeakRef(d):null};conta.dorme++;conta.mb+=d.width*d.height*4/1048576;s.data=null;if(foto(d))d.close();else d.width=d.height=0 /* la tela si svuota subito: aspettare il browser costa centinaia di MB */}
/**
 * Prova a mettere a riposo l'immagine di una texture. `uso` è il posto nel materiale (map, normalMap…), `pelle` se è di una persona, `ora` in secondi.
 * Le tele devono essere ferme da almeno tre secondi: quelle che cambiano (schermi, tabelloni) restano aperte.
 */
export function addormenta(t,uso,pelle,ora){
 const s=t.source,d=s.data;if(!d||s.mai||s.via||svegli.has(s)||t.premultiplyAlpha||t.isVideoTexture||t.isRenderTargetTexture)return false
 if(foto(d)){if(!s.byte||uso==='map'&&pelle)return false;chiudi(s,s.byte);return true}
 if(!tela(d)||pelle||d.width*d.height<8192)return false
 const l=lette.get(s);if(!l||l.v!==s.version){if(l&&++l.n>1){s.mai=1;return false}lette.set(s,{v:s.version,da:ora,n:l?l.n:0});return false}
 if(ora-l.da<3||!libero())return false
 s.via=1;invio++;const colore=uso==='map'||uso==='emissiveMap'
 try{comprimi(d,colore?'image/webp':'image/png',b=>{invio--;s.via=0;if(!b){s.mai=1;return}if(s.data===d&&s.version===l.v&&!s.mai)chiudi(s,b,true)})}catch{invio--;s.via=0;s.mai=1}
 return true
}
/** riapre l'immagine per copiarla sulla scheda video */
export function sveglia(t){
 const s=t.source,n=s.nanna;if(s.data||!n||n.apre)return
 const c=n.ref?.deref();if(c&&s.version!==n.v){s.data=riapri(n,c,()=>{s.needsUpdate=true;t.needsUpdate=true});s.mai=1;s.nanna=null;return}
 n.apre=1;createImageBitmap(n.blob,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'}).then(stringi).then(b=>{n.apre=0;if(s.data||s.nanna!==n){b.close();return}s.data=b;svegli.set(s,{t,da:performance.now()})}).catch(()=>{n.apre=0;s.mai=1})
}
/** richiude le immagini riaperte appena la scheda video ne ha la copia */
export function richiudi(caricata){for(const [s,q] of svegli){if(!s.nanna){svegli.delete(s);continue}if(caricata(q.t)||performance.now()-q.da>15000){const d=s.data;s.data=null;if(foto(d))d.close();svegli.delete(s)}}}
/** i modelli GLB tengono da parte le loro foto compresse: così si possono chiudere e riaprire */
export const conByte=loader=>loader.register(parser=>{
 const f=parser.loadImageSource.bind(parser);parser.loadImageSource=(i,l)=>{const d=parser.json.images[i],q=parser.sourceCache
  if(d.bufferView===undefined||!l.isImageBitmapLoader)return f(i,l).then(async t=>{if(t&&d.bufferView!==undefined&&!t.source.byte)t.source.byte=new Blob([await parser.getDependency('bufferView',d.bufferView)],{type:d.mimeType});return t})
  // la foto è già in memoria: si apre da lì. Passare da un indirizzo temporaneo farebbe una richiesta al browser per ognuna (oltre mille)
  return q[i]?q[i].then(t=>t.clone()):q[i]=parser.getDependency('bufferView',d.bufferView).then(async v=>{const b=new Blob([v],{type:d.mimeType}),t=new T.Texture(await stringi(await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})));t.source.byte=b;t.userData.mimeType=d.mimeType;t.needsUpdate=true;return t})}
 // appena letto un modello, le sue immagini si chiudono: si riaprono quando qualcuno lo guarda. Resta aperto il colore, che il gioco rilegge per vernici e vestiti
 return {name:'riviera_riposo',afterRoot:async g=>{const via=new Set(),no=new Set();for(const s of g.scenes)s.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))for(const k in m){const t=m[k];if(t?.isTexture&&t.source.byte)(k==='map'?no:via).add(t.source)}});for(const s of via)if(!no.has(s)&&!s.mai&&foto(s.data))chiudi(s,s.byte)}}
})
