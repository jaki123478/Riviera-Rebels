// Qualità scelta da sola: all'avvio il gioco guarda su che PC gira e prepara nitidezza, ombre, riflessi e misura delle foto. Chi cambia un'opzione a mano ha sempre ragione.
import * as T from 'three'
import {fascia,LIVELLI} from './fascia.js'
import {limite} from './sonno.js'
const tocco=typeof matchMedia!=='undefined'&&(matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent))
/** nome della scheda video, letto da un disegno di prova che si chiude subito */
function scheda(){try{const g=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'});if(!g)return '';const x=g.getExtension('WEBGL_debug_renderer_info'),n=g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER);g.getExtension('WEBGL_lose_context')?.loseContext();return String(n||'')}catch{return ''}}
function riconosci(){
 if(typeof document==='undefined')return {gpu:'',fascia:2,...LIVELLI[2]}
 const gpu=scheda(),prova=/[?#&]fascia=([0-3])/.exec(location.href),f=prova?+prova[1]:fascia(gpu,{memoria:navigator.deviceMemory,core:navigator.hardwareConcurrency,mobile:tocco})
 return {gpu,fascia:f,...LIVELLI[f],...tocco&&{shadows:false,reflect:false}}
}
/** il PC riconosciuto, con le scelte adatte */
export const PC=riconosci()
/** la persona ha scelto a mano? Si legge dal salvataggio prima che il gioco parta, perché le foto si caricano subito */
const aMano=(()=>{try{const id=sessionStorage.getItem('riva-attivo')||JSON.parse(localStorage.getItem('riva-conti')||'null')?.attivo,s=JSON.parse(localStorage.getItem(id?'riva-conto-'+id:'riva-profiles')||'null');return s?.list?.[s.active|0]?.autoq===false}catch{return false}})()
if(aMano)Object.assign(PC,{foto:0,lontano:1,verde:1})
limite.px=PC.foto
/** prefs con la qualità adatta; un salvataggio vecchio con la qualità cambiata a mano resta com'è */
export function adatta(prefs){
 if(prefs.autoq==null)prefs.autoq=prefs.quality===(tocco?.82:1)&&prefs.shadows===!tocco&&prefs.reflect===!tocco
 if(prefs.autoq){const L=LIVELLI[PC.fascia];prefs.quality=L.quality;prefs.shadows=L.shadows&&!tocco;prefs.reflect=L.reflect&&!tocco}
 return prefs
}
// Le foto dei muri, delle strade e del verde passano da una tela: così si possono rimpicciolire sui PC deboli e poi comprimere sulla scheda video come quelle dei modelli (sonno.js, tessere.js)
const carica=T.ImageLoader.prototype.load
T.ImageLoader.prototype.load=function(url,ok,passo,no){return carica.call(this,url,ok&&(i=>ok(tela(i,url))),passo,no)}
function tela(i,url){
 const w=i.naturalWidth||i.width,h=i.naturalHeight||i.height,k=limite.px?Math.min(1,limite.px/Math.max(w,h)):1,foto=/^data:image\/jpe?g|\.jpe?g($|\?)/i.test(url)
 if(k===1&&(!foto||w*h<262144)||!(w*h))return i
 const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d',{alpha:!foto});x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c
}
