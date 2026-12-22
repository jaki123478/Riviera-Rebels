// Paramenti del sacerdote: camice bianco e casula verde con la banda d'oro, appoggiati sul corpo che resta fermo all'altare.
import * as T from 'three'
import {tex,std} from './cantiere.js'
/** superficie che scende dalle spalle: righe [quota, mezza larghezza, mezza profondità], n pieghe che si aprono in basso */
function manto(R,n,deep){
 const S=72,pos=[],uv=[],ix=[]
 R.forEach(([y,a,b],j)=>{const t=j/(R.length-1);for(let i=0;i<=S;i++){const q=i/S*Math.PI*2,k=1+Math.sin(q*n)*deep*t*t+Math.sin(q*n*.5+1)*deep*.5*t;pos.push(Math.sin(q)*a*k,y-Math.abs(Math.sin(q))*.05*t,Math.cos(q)*b*k);uv.push(i/S,1-t)}})
 for(let j=0;j<R.length-1;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i;ix.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
/** veste un personaggio in piedi (root = il suo gruppo, fronte verso -z come tutti) */
export function paramenti(root){
 const g=new T.Group(),casula=tex(1024,512,(c,W,H)=>{
  c.fillStyle='#1f5a34';c.fillRect(0,0,W,H);for(let i=0;i<900;i++){c.fillStyle='rgba('+(i%2?'255,255,220,':'0,20,8,')+Math.random()*.05+')';c.fillRect(Math.random()*W,0,1+Math.random()*3,H)}
  // davanti (a metà del disegno) e dietro: banda d'oro con la croce
  for(const x of [0,W/2,W]){const q=c.createLinearGradient(x-38,0,x+38,0);for(const [k,l] of [[0,'#8d6a22'],[.2,'#e6c766'],[.5,'#caa23c'],[.8,'#e6c766'],[1,'#8d6a22']])q.addColorStop(k,l);c.fillStyle=q;c.fillRect(x-34,0,68,H);c.fillStyle='#7a1f22';c.fillRect(x-7,150,14,120);c.fillRect(x-26,184,52,14)}
  c.fillStyle='#caa23c';c.fillRect(0,H-16,W,9)})
 const camice=new T.Mesh(manto([[1.1,.2,.15],[.8,.24,.18],[.4,.27,.21],[.05,.3,.24]],11,.09),std(0xe9e6dd,.9,0,{side:T.DoubleSide})),sopra=new T.Mesh(manto([[1.5,.085,.085],[1.475,.17,.12],[1.43,.27,.155],[1.3,.33,.19],[1.05,.38,.22],[.78,.41,.245],[.55,.4,.26]],9,.05),std(0xffffff,.72,.08,{map:casula,side:T.DoubleSide}))
 for(const o of [camice,sopra]){o.castShadow=o.receiveShadow=true;g.add(o)}root.add(g);return g
}
