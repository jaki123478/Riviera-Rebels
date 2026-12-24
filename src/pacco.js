// Scatole di cartone: tre misure con lo stesso materiale. Nastro, etichetta e simboli sono disegnati una volta sola.
import * as T from 'three'
import {texture} from './geo.js'
import {PACCHI} from './furgone.js'
let mat=null;const geo=[]
function disegno(){
 // quattro riquadri: sopra (nastro ed etichetta), fianco con i simboli, testata col nastro che scende, fondo liscio
 const t=texture(1024,1024,c=>{let n=7;const r=()=>(n=n*16807%2147483647)/2147483647
  c.fillStyle='#b98d5c';c.fillRect(0,0,1024,1024)
  for(let i=0;i<5200;i++){c.fillStyle=r()<.5?'rgba(92,62,32,.07)':'rgba(255,226,180,.07)';c.fillRect(r()*1024,r()*1024,8+r()*46,1+r())}
  for(const [x,y] of [[0,0],[512,0],[0,512],[512,512]]){const g=c.createLinearGradient(x,y,x,y+512);g.addColorStop(0,'rgba(60,36,14,.2)');g.addColorStop(.06,'rgba(60,36,14,0)');g.addColorStop(.93,'rgba(60,36,14,0)');g.addColorStop(1,'rgba(60,36,14,.26)');c.fillStyle=g;c.fillRect(x,y,512,512);c.strokeStyle='rgba(70,44,20,.5)';c.lineWidth=5;c.strokeRect(x+2,y+2,508,508)}
  const nastro=(x,y,w,h)=>{c.fillStyle='rgba(214,186,132,.92)';c.fillRect(x,y,w,h);c.fillStyle='rgba(255,250,230,.25)';c.fillRect(x,y+h*.12,w,h*.16);c.fillStyle='rgba(90,60,26,.35)';c.fillRect(x,y,w,2);c.fillRect(x,y+h-2,w,2)}
  c.fillStyle='rgba(50,30,12,.75)';c.fillRect(0,255,512,3);nastro(0,222,512,68)
  c.save();c.translate(330,70);c.rotate(.03);c.fillStyle='#f4f3ee';c.fillRect(0,0,150,118);c.fillStyle='#15171a';c.font='bold 21px Arial';c.fillText('CORRIERI NOVA',4,24,142);c.font='13px Arial';c.fillText('Riva Nova · Lungomare 7',5,43);let x=6;while(x<142){const w=1+Math.floor(r()*4);c.fillRect(x,54,w,38);x+=w+1+Math.floor(r()*3)}c.font='14px Arial';c.fillText('RN 0427 8816',28,109);c.restore()
  nastro(512+0,0,0,0);c.save();c.translate(0,512);c.save();c.beginPath();c.rect(222,0,68,120);c.clip();c.rotate(0);c.fillStyle='rgba(214,186,132,.92)';c.fillRect(222,0,68,112);c.restore();c.restore()
  // simboli: frecce in su, bicchiere, ombrello
  c.save();c.translate(512,0);c.strokeStyle=c.fillStyle='#3a2411';c.lineWidth=7;c.lineJoin='round'
  for(const X of [70,128]){c.beginPath();c.moveTo(X,440);c.lineTo(X,350);c.moveTo(X-22,378);c.lineTo(X,344);c.lineTo(X+22,378);c.stroke()}c.fillRect(44,452,110,7)
  c.beginPath();c.moveTo(214,346);c.lineTo(276,346);c.quadraticCurveTo(274,404,245,406);c.quadraticCurveTo(216,404,214,346);c.stroke();c.beginPath();c.moveTo(245,406);c.lineTo(245,446);c.moveTo(220,450);c.lineTo(270,450);c.stroke()
  c.beginPath();c.arc(386,392,44,Math.PI,0);c.closePath();c.fill();c.beginPath();c.moveTo(386,392);c.lineTo(386,440);c.arc(376,440,10,0,Math.PI);c.stroke()
  c.font='900 58px Arial';c.fillText('NOVA',44,120);c.fillRect(46,134,158,8);c.restore()
 });t.anisotropy=8;return t}
export const cartone=()=>mat??=new T.MeshStandardMaterial({map:disegno(),roughness:.86,metalness:0})
/** la scatola di tipo i, con la base a y=0 */
export function scatola(i){return geo[i]??=(()=>{const [w,h,d]=PACCHI[i],g=new T.BoxGeometry(w,h,d).translate(0,h/2,0),U=g.attributes.uv,Q=[[1,1],[1,1],[0,1],[1,0],[0,0],[0,0]];for(let f=0;f<6;f++)for(let v=0;v<4;v++){const k=f*4+v;U.setXY(k,(Q[f][0]+.004+U.getX(k)*.992)/2,(Q[f][1]+.004+U.getY(k)*.992)/2)}return g})()}
export const pacco=i=>{const m=new T.Mesh(scatola(i),cartone());m.castShadow=m.receiveShadow=true;return m}
/** tanti pacchi in pochi disegni: metti([{t,x,y,z,a}]) */
export function mucchio(max=30){const g=new T.Group(),L=PACCHI.map((_,i)=>{const m=new T.InstancedMesh(scatola(i),cartone(),max);m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m}),M=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),u=new T.Vector3(0,1,0),uno=new T.Vector3(1,1,1);g.name='pacchi'
 return {g,metti(P){const n=[0,0,0];for(const o of P){if(n[o.t]>=max)continue;M.compose(p.set(o.x,o.y,o.z),q.setFromAxisAngle(u,-(o.a||0)),uno);L[o.t].setMatrixAt(n[o.t]++,M)}L.forEach((m,i)=>{m.count=n[i];m.visible=n[i]>0;m.instanceMatrix.needsUpdate=true})}}}
