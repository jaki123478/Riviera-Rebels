// Fallback PBR procedurale: se una texture di src/textures manca o non si carica
// (per esempio un asset Higgsfield non ancora generato), il gioco disegna una versione
// procedurale dello stesso tipo invece di restare senza materiale.
import * as T from 'three'

const cache={}
function rng(seed){let s=seed>>>0;return()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0)>>>0)/4294967296}

// kind: 'color' | 'normal' | 'roughness'
export function fallbackTexture(kind='color',size=512){
 if(cache[kind])return cache[kind]
 const c=document.createElement('canvas');c.width=c.height=size
 const g=c.getContext('2d'),d=g.createImageData(size,size),r=rng(77)
 // granulosità dell'asfalto: rumore a più scale, uguale per i tre canali così combaciano
 const h=new Float32Array(size*size)
 for(let i=0;i<h.length;i++)h[i]=r()
 for(let pass=0;pass<2;pass++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,l=y*size+(x+size-1)%size,u=((y+size-1)%size)*size+x;h[i]=(h[i]*2+h[l]+h[u])/4
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,v=h[i],o=i*4
  if(kind==='normal'){
   const dx=h[y*size+(x+1)%size]-v,dy=h[((y+1)%size)*size+x]-v
   d.data.set([128+dx*900,128+dy*900,255,255],o)
  }else if(kind==='roughness'){const k=170+v*80;d.data.set([k,k,k,255],o)}
  else{const k=58+v*52;d.data.set([k,k*.98,k*.96,255],o)}
 }
 g.putImageData(d,0,0)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping
 if(kind==='color')t.colorSpace=T.SRGBColorSpace
 return cache[kind]=t
}
