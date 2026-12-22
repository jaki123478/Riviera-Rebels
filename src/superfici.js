// Superfici fotografiche disegnate da ChatGPT Astra: una sola copia in memoria per ogni immagine, ripetuta a specchio così non si vede la giunta.
import * as T from 'three'
const viste={}
/** immagine ripetibile per un materiale (1 unità di uv = un'immagine intera) */
export const foto=url=>viste[url.slice(-60)]??=(()=>{const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t})()
/** ridisegna una tela quando la fotografia è pronta: fai(contesto,immagine,larghezza,altezza) */
export function sopra(t,url,fai){const i=new Image();i.onload=()=>{const q=t.image;fai(q.getContext('2d'),i,q.width,q.height);t.needsUpdate=true};i.src=url;return t}
