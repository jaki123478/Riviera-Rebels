// Dove stanno i cartelli stradali fuori città e cosa c'è scritto. Solo misure: il disegno è in segnali.js, gli ostacoli in solid.js.
// Voce: {x,z,y quota della strada,t quota del terreno,a direzione di marcia di chi legge,tipi:[…]} oppure pannello {…,p:{…},w,h}; portale {x,z,y,a,p:[sinistra,destra]}
import {roads,ROTATORIE,along,hill,sospeso,roadAt,EXITS,EDGE} from './hills.js'
const PI=Math.PI,LATO=8.1
/** nomi delle direzioni: rotatoria : strada : verso in cui si esce */
const META={
 '0:Uscita Nord:-1':'Riva Nova Nord','0:Provinciale:1':'Ponte del Golfo','0:Provinciale:-1':'Riva Nova Centro',
 '1:Uscita Centro:-1':'Riva Nova Centro','1:Passo del Falco:1':'Passo del Falco','1:Provinciale:1':'Riva Nova Nord','1:Provinciale:-1':'Lago Smeraldo',
 '2:Uscita Sud:-1':'Riva Nova Sud','2:Provinciale:1':'Lago Smeraldo','2:Provinciale:-1':'Ponte del Lago',
 '3:Via del Lago:1':'Borgo Pineta','3:Provinciale:1':'Riva Nova Centro','3:Provinciale:-1':'Riva Nova Sud'}
/** seconda riga dei portali */
const ANCHE={'Riva Nova Nord':'Casinò','Riva Nova Centro':'Lungomare','Riva Nova Sud':'Aeroporto','Lago Smeraldo':'Borgo Pineta','Ponte del Golfo':'Passo del Falco','Ponte del Lago':'Belvedere'}
const giro=a=>Math.atan2(Math.sin(a),Math.cos(a))
/** bracci di una rotatoria: strada, verso d'uscita, distanza lungo la strada, direzione d'uscita */
function bracci(o,n){
 const A=[];roads.forEach((r,ri)=>{const d=p=>Math.hypot(p[0]-o.x,p[1]-o.z)-o.R;for(let i=1;i<r.p.length;i++){const p=d(r.p[i-1]),q=d(r.p[i]);if(p*q>=0)continue;const v=q>0?1:-1,s=(i-1+p/(p-q))*r.step;A.push({ri,v,s,a:giro(along(r,s+v*6).a+(v>0?0:PI)),meta:META[n+':'+r.name+':'+v]})}});return A
}
/** punto a lato della strada: v = verso di marcia di chi legge, lato = 1 destra, -1 sinistra */
function posto(ri,s,v,lato=1,k=LATO){const r=roads[ri],c=along(r,s),a=giro(c.a+(v>0?0:PI)),x=c.x+Math.cos(a)*k*lato,z=c.z+Math.sin(a)*k*lato;return {x,z,y:c.y,t:hill(x,z),a}}
let fatto=null
/** {segni, portali}: calcolati una volta sola */
export function cartelli(){
 if(fatto)return fatto
 const segni=[],portali=[],su=q=>segni.push(q),dentro=(ri,s,m=0)=>{const r=roads[ri];return r.loop||s>m&&s<r.len-m},ok=(ri,s)=>dentro(ri,s,4)&&!sospeso(ri,s)
 const libera=(q,n)=>!ROTATORIE.some((o,k)=>k!==n&&Math.hypot(o.x-q.x,o.z-q.z)<o.R+8)&&roadAt(q.x,q.z)?.d>6.8
 ROTATORIE.forEach((o,n)=>{const B=bracci(o,n);for(const b of B){
  const s=L=>b.s+b.v*L,verso=-b.v,arrivo=giro(b.a+PI)
  if(ok(b.ri,s(8)))su({...posto(b.ri,s(8),verso),tipi:['precedenza','rotatoria']})
  // preavviso con il disegno della rotatoria
  const D={fondo:'extraurbana'};for(const q of B)if(q!==b&&q.meta){const g=giro(q.a-arrivo);D[Math.abs(g)<.75?'su':g>0?'destra':'sinistra']=q.meta}
  if(ok(b.ri,s(62))){const q=posto(b.ri,s(62),verso,1,8.9);if(libera(q,n))su({...q,p:{...D,giro:1},w:3.2,h:1.6})}
  if(ok(b.ri,s(100))){const q=posto(b.ri,s(100),verso);if(libera(q,n))su({...q,tipi:['limite50']})}
  if(ok(b.ri,s(46))){const q=posto(b.ri,s(46),b.v);if(libera(q,n)&&b.meta&&!/Riva Nova/.test(b.meta))su({...q,tipi:['limite90']})}
 }
 // portali verdi sulla Provinciale prima delle uscite per la città
 for(const [m,v,L] of [[0,-1,132],[0,1,140],[1,1,132],[1,-1,128],[2,1,46]]){if(m!==n)continue
  const b=B.find(q=>q.ri===0&&q.v===v),e=B.find(q=>/^Uscita/.test(roads[q.ri].name)),w=B.find(q=>q.ri===0&&q.v===-v);if(!b||!e||!w)continue
  const c=along(roads[0],b.s+v*L),a=giro(c.a+(v>0?PI:0)),destra=giro(e.a-giro(b.a+PI))>0
  const esce={tipo:'autostrada',testata:'Uscita',distanza:L+' m',righe:[e.meta,ANCHE[e.meta]],freccia:destra?'destra':'sinistra'},dritto={tipo:'autostrada',sigla:'A7',europa:'E62',righe:[w.meta,ANCHE[w.meta]].filter(Boolean),freccia:'su'}
  if(!sospeso(0,b.s+v*L))portali.push({x:c.x,z:c.z,y:c.y,a,p:destra?[dritto,esce]:[esce,dritto]})
 }})
 // curve strette: frecce bianche e nere sul lato esterno, triangolo prima
 roads.forEach((r,ri)=>{if(/^Uscita/.test(r.name))return
  const n=Math.floor(r.len/6),k=i=>giro(along(r,i*6+9).a-along(r,i*6-9).a)/18;let ultimo=-99
  for(let i=4;i<n-4;i++){const c=k(i);if(Math.abs(c)<1/48||Math.abs(k(i-1))>Math.abs(c)||Math.abs(k(i+1))>Math.abs(c)||i-ultimo<8)continue
   const p=along(r,i*6);if(ROTATORIE.some(o=>Math.hypot(p.x-o.x,p.z-o.z)<o.R+45)||sospeso(ri,i*6))continue;ultimo=i
   for(const v of [1,-1]){const destra=c*v>0
    for(const d of [-11,0,11]){if(sospeso(ri,i*6+d))continue;const q=posto(ri,i*6+d,v,destra?-1:1,8.3);if(roadAt(q.x,q.z).d>7){q.a=giro(q.a+(destra?.45:-.45));su({...q,tipi:['chevron'],specchio:!destra,bassa:1})}}
    const s=i*6-v*58;if(ok(ri,s)){const q=posto(ri,s,v);if(libera(q,-1))su({...q,tipi:['curva_destra'],specchio:!destra})}}
  }})
 // ingresso in città, borgo, belvedere, ponti
 for(const e of EXITS){su({x:-893,z:e+8,y:.4,t:hill(-893,e+8),a:PI/2,p:{tipo:'citta',righe:['Riva Nova']},w:2.6,h:.75});su({x:-890,z:e+8,y:.4,t:hill(-890,e+8),a:PI/2,tipi:['limite50']});su({x:-896,z:e-8,y:.4,t:hill(-896,e-8),a:-PI/2,tipi:['limite90']})}
 for(const [x,z,a,p,w,h] of [[-1119,140.2,-PI/2,{tipo:'citta',righe:['Borgo Pineta']},2.6,.75],[-1344,159,PI/2,{tipo:'citta',righe:['Borgo Pineta']},2.6,.75],[-1586,-229,-PI/2+.6,{tipo:'turistico',righe:['Belvedere']},2.4,.7],[-1349,131,PI/2+.5,{tipo:'turistico',righe:['Funivia']},2.2,.7],[-1396,118,-PI/2+.5,{tipo:'turistico',righe:['Funivia']},2.2,.7]]){const y=hill(x,z);su({x,z,y,t:y,a,p,w,h})}
 roads.forEach((r,ri)=>{if(!r.ponte)return;for(const v of r.mare?[-1]:[1,-1]){const s=v>0?r.ponte[0]-9:r.ponte[1]+9;if(dentro(ri,s))su({...posto(ri,s,v),p:{tipo:'turistico',righe:[r.name]},w:2.8,h:.75})}})
 return fatto={segni:segni.filter(q=>q.x<EDGE+10),portali}
}
/** pali dei cartelli e spalle dei portali [x,z,mezza misura] */
export function paliCartelli(){
 const {segni,portali}=cartelli(),o=[]
 for(const q of segni)if(q.p){for(const s of [-1,1])o.push([q.x+Math.cos(q.a)*q.w*.34*s,q.z+Math.sin(q.a)*q.w*.34*s,.07])}else o.push([q.x,q.z,.07])
 for(const q of portali)for(const s of [-1,1])o.push([q.x+Math.cos(q.a)*8*s,q.z+Math.sin(q.a)*8*s,.34])
 return o
}
