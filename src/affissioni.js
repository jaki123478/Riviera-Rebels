// Pubblicità in città: totem luminosi sui marciapiedi e cartelloni sugli angoli delle terrazze. Marchi inventati, immagini create con ChatGPT (Astra).
import * as T from 'three'
import {cityGlow} from './light.js'
import {yard,rb,bx,cy,pl,std} from './cantiere.js'
import {street} from './street.js'
import grande1 from './assets/astra/pubb1.jpg'
import grande2 from './assets/astra/pubb2.jpg'
import stretto1 from './assets/astra/manif1.jpg'
import stretto2 from './assets/astra/manif2.jpg'

const foto=url=>{const t=new T.TextureLoader().load(url);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/** ritaglio di un'immagine: colonna i di c, riga j di r (dall'alto) */
const ritaglio=(w,h,i,c,j,r)=>{const g=pl(w,h),u=g.attributes.uv;for(let n=0;n<u.count;n++)u.setXY(n,(i+.012+u.getX(n)*.976)/c,(r-1-j+.012+u.getY(n)*.976)/r);return g}
/** `angoli`: cartelloni [x, y, z, verso] sugli angoli delle terrazze */
export function affissioni(group,angoli){
 const B=yard(),ferro=std(0x23272b,.42,.6),acciaio=std(0x9aa1a5,.35,.75),led=std(0xffffff,.4,0,{emissive:0xffffff,emissiveIntensity:.2})
 const carta=[grande1,grande2,stretto1,stretto2].map(u=>{const t=foto(u);return std(0xffffff,.32,.05,{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.05})})
 let k=0
 for(const q of street())if(q.m==='mupi'){ // totem a due facce con luce interna
  const y=.265,c=Math.cos(q.a),s=Math.sin(q.a),P=(m,g,X,Y,Z,r=0)=>B.put(0,m,g,q.x+X*c+Z*s,y+Y,q.z-X*s+Z*c,q.a+r)
  P(acciaio,bx(1.5,.05,.46),0,.025,0);P(ferro,rb(.5,.42,.2,.03),0,.24,0);P(ferro,rb(1.34,2.36,.2,.05),0,1.62,0);P(acciaio,rb(1.4,.09,.24,.03),0,2.83,0);P(acciaio,bx(1.36,.03,.215),0,.475,0)
  for(const f of [0,1]){const n=k++*5%6;P(carta[n<3?2:3],ritaglio(1.13,2.2,n%3,3,0,1),0,1.63,f?-.106:.106,f?Math.PI:0);for(const e of [-1,1]){P(acciaio,bx(.02,2.24,.012),e*.58,1.63,f?-.104:.104);P(acciaio,bx(1.18,.02,.012),0,1.63+e*1.12,f?-.104:.104)}}
 }
 for(const [x,Y,z,a] of angoli){ // cartellone 8 x 2,67 su traliccio, con passerella e fari
  const c=Math.cos(a),s=Math.sin(a),P=(m,g,X,h,Z,r=0,rx=0,rz=0)=>B.put(0,m,g,x+X*c+Z*s,Y+h,z-X*s+Z*c,a+r,rx,rz),n=k++%4,W=7.6,H=2.53
  P(ferro,rb(W+.22,H+.22,.16,.03),0,2.45,-.1);P(carta[n>>1],ritaglio(W,H,0,1,n%2,2),0,2.45,-.012)
  for(const e of [-1,1]){P(acciaio,bx(W+.24,.05,.03),0,2.45+e*(H/2+.085),0);P(acciaio,bx(.05,H+.2,.03),e*(W/2+.085),2.45,0)}
  for(const X of [-2.9,-1,1,2.9]){P(ferro,bx(.12,3.5,.12),X,1.78,-.26);P(ferro,bx(.08,2.3,.08),X,1,-.86,0,.55);P(ferro,bx(.4,.06,1.7),X,.03,-.7)}
  P(ferro,bx(W,.05,.5),0,.93,.12);for(const X of [-2.8,0,2.8]){P(ferro,cy(.02,.02,.7,6),X,1.02,.55,0,1.35);P(ferro,rb(.5,.1,.16,.03),X,1.1,.9,0,-.7);P(led,bx(.42,.02,.1),X,1.14,.86,0,-.7)}
 }
 const pezzi=B.close().map(q=>q[1]);group.add(...pezzi)
 return cam=>{const n=Math.min(1,cityGlow.value);for(const m of carta)m.emissiveIntensity=.04+n*.62;led.emissiveIntensity=.1+n*2;return cam}
}
