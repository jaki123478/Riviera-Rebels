// I cruscotti disegnati da ChatGPT resi veri: il quadro digitale si ridisegna con i valori dell'auto, dai quadranti d'epoca si prende la foto e le lancette si muovono, la cornice del navigatore sta attorno alla mappa del gioco.
import * as T from 'three'
import epoca from './assets/astra/cruscotto6.jpg'
import plancia from './assets/astra/cruscotto3.jpg'
const G=Math.PI/180,FONT='"Barlow Condensed",Cond,Arial',due=n=>String(n).padStart(2,'0')
/** colori del quadro digitale: acceso, chiaro, scuro */
export const TEMI={blu:['#0a5cff','#19d3ff','#2a3446'],rosso:['#c3101a','#ff4a3a','#3a2a2e'],ambra:['#d06a00','#ffc02e','#3a3226']}
const fondi=new Map(),L=1200,A=400,DA=222*G,GIRO=264*G
/** la parte ferma: cornici luminose, numeri, icone */
function fondo(tema,giri,kmh){
 const k=tema+giri+'/'+kmh;if(fondi.has(k))return fondi.get(k)
 const cv=document.createElement('canvas');cv.width=L;cv.height=A;const c=cv.getContext('2d'),[a,b]=TEMI[tema]
 c.fillStyle='#010204';c.fillRect(0,0,L,A);c.strokeStyle=b;c.lineWidth=3;c.shadowColor=a;c.shadowBlur=14;c.lineJoin='round'
 const via=(...P)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
 for(const s of [0,1]){const X=x=>s?L-x:x
  via([X(20),A/2-40],[X(70),16],[X(330),16],[X(388),52],[X(L/2),52]);via([X(70),330],[X(140),372],[X(420),372],[X(480),318],[X(520),318],[X(548),268],[X(L/2),268])
  c.beginPath();c.arc(X(215),196,172,0,7);c.stroke()}
 c.shadowBlur=0;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#eef4ff'
 for(const [x,n,m,passo] of [[215,giri,1,1],[L-215,kmh/40,40,1]]){c.font='600 '+(m>1?23:29)+'px '+FONT;for(let i=0;i<=n;i+=passo){const w=DA-GIRO*i/n;c.fillText(i*m,x+Math.cos(w)*113,196-Math.sin(w)*113)}}
 c.font='500 24px '+FONT;c.fillStyle='#b9c6da';c.fillText('x1000 giri/min',215,238);c.fillText('km/h',L-215,238);c.fillText('km/h',L/2,232)
 c.font='600 21px '+FONT;for(const [x,t] of [[452,'PARZIALE'],[600,'TOTALE'],[748,'AUTONOMIA']])c.fillText(t,x,342);c.font='600 26px '+FONT;for(const [x,t] of [[42,'E'],[182,'F'],[L-182,'C'],[L-42,'H']])c.fillText(t,x,356)
 fondi.set(k,cv);return cv
}
/** disegna il quadro: d = {giri 0-1, v km/h, marcia, benzina 0-1, acqua 0-1, nitro 0-1 o null, ora in minuti, gradi, km, totale, allarme} */
export function quadroVivo(c,d,tema='blu',giri=9,kmh=360){
 const [a,b,s]=TEMI[tema];c.drawImage(fondo(tema,giri,kmh),0,0);c.textAlign='center';c.textBaseline='middle'
 const arco=(x,k,rosso)=>{const N=36;for(let i=0;i<N;i++){const w=-(DA-GIRO*(i+.12)/N),e=-(DA-GIRO*(i+.88)/N),on=(i+.5)/N<=k;c.strokeStyle=on?i/N>=rosso?'#ff2a1e':i/N>k-.2?b:a:i/N>=rosso?'#4a1a1c':s;c.lineWidth=26;c.beginPath();c.arc(x,196,148,w,e);c.stroke()}}
 arco(215,d.giri,.86);arco(L-215,Math.min(1,d.v/kmh),2)
 c.fillStyle='#fff';c.font='italic 700 74px '+FONT;c.fillText((d.giri*giri).toFixed(1),215,194);c.fillText(Math.round(d.v),L-215,194);c.font='italic 800 168px '+FONT;c.fillText(Math.round(d.v),L/2,150);c.font='italic 800 62px '+FONT;c.fillText(d.marcia,L/2,298)
 c.font='600 30px '+FONT;c.textAlign='left';c.fillText(due(Math.floor(d.ora/60))+':'+due(Math.floor(d.ora%60)),86,40);c.textAlign='right';c.fillText(d.gradi+' °C',L-86,40);c.textAlign='center'
 c.font='600 30px '+FONT;for(const [x,t] of [[452,d.km.toFixed(1)+' km'],[600,Math.round(d.totale).toLocaleString('it-IT')+' km'],[748,Math.round(d.benzina*560)+' km']])c.fillText(t,x,372)
 const barre=(x,k,col)=>{for(let i=0;i<8;i++){c.fillStyle=(i+.4)/8<k?col:s;c.beginPath();c.moveTo(x+i*18+6,374);c.lineTo(x+i*18+20,374);c.lineTo(x+i*18+15,390);c.lineTo(x+i*18+1,390);c.fill()}}
 barre(38,d.benzina,d.benzina<.15?'#ff3b20':b);barre(L-184,d.acqua,d.acqua>.9?'#ff3b20':b)
 if(d.allarme){c.fillStyle='#e2281c';c.fillRect(410,20,380,34);c.fillStyle='#fff';c.font='700 27px '+FONT;c.fillText('CONTROLLO MOTORE',L/2,38)}
 else if(d.nitro!=null)for(let i=0;i<10;i++){c.fillStyle=(i+.4)/10<d.nitro?'#35e0c8':s;c.fillRect(422+i*36,22,30,16)}
}
export const QUADRO=[L,A]
// ---- quadranti d'epoca: centro e raggio nella foto, angolo a zero e a fondo scala (gradi) ----
export const EPOCA={giri:[288,216,178,220.6,-37.9],velocita:[740,216,178,225,-44.2],olio:[172,545,110,198.2,-17.3],acqua:[511,545,110,194.3,-13.9],benzina:[850,545,110,186.7,-6.7]}
export const angolo=(k,v)=>{const [,,,a,b]=EPOCA[k];return (a+(b-a)*Math.max(0,Math.min(1,v)))*G}
let foto=null;const carica=()=>foto??=new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src=epoca})
/** quadrante preso dalla foto; kmh = fondo scala nuovo per il tachimetro, scritto coi numeri al loro posto */
export function quadrante(nome,lato=512,kmh=0){
 const c=document.createElement('canvas');c.width=c.height=lato;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 carica().then(img=>{const [x,y,r]=EPOCA[nome],g=c.getContext('2d'),q=lato/(2*r);g.drawImage(img,x-r,y-r,2*r,2*r,0,0,lato,lato);g.translate(lato/2,lato/2);g.scale(q,q);g.fillStyle='#121314';g.beginPath();g.arc(0,0,r*.17,0,7);g.fill()
  const scrivi=(da,a,font,R,T0)=>{g.beginPath();g.arc(0,0,a,0,7);g.arc(0,0,da,0,7,true);g.fill();g.fillStyle='#ece9df';g.textAlign='center';g.textBaseline='middle';g.font='600 '+font+'px '+FONT;for(const [v,s] of T0){const w=angolo(nome,v);g.fillText(s,Math.cos(w)*R,-Math.sin(w)*R)}g.fillStyle='#121314'}
  if(kmh){scrivi(74,144,31,118,Array.from({length:11},(_,i)=>[i/10,Math.round(kmh*i/10)]));g.fillStyle='#ece9df';g.font='500 24px '+FONT;g.fillText('km/h',0,62)}
  if(nome==='acqua'){scrivi(34,93,23,64,[[0,'50'],[.25,'70'],[.5,'90'],[.75,'110'],[1,'130']]);g.fillRect(-26,46,52,30);g.fillStyle='#ece9df';g.font='500 21px '+FONT;g.fillText('°C',0,58)}
  if(nome==='olio'){scrivi(34,93,23,64,[[0,'0'],[.2,'1'],[.4,'3'],[.6,'4'],[.8,'6'],[1,'7']]);g.fillRect(-26,46,52,34);g.fillStyle='#ece9df';g.font='500 21px '+FONT;g.fillText('bar',0,60)}
  t.needsUpdate=true})
 return t
}
/** cornice vera attorno allo schermo del navigatore: bocchette, alluminio e tasti; w, h = misure dello schermo acceso */
export function cornice(w,h){
 const W=w/.786,H=h/.679,g=new T.Group(),t=new T.TextureLoader().load(plancia);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const f=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map:t,roughness:.45,metalness:.1})),d=new T.Mesh(new T.BoxGeometry(W,H,.022),new T.MeshStandardMaterial({color:0x0c0c0e,roughness:.6}))
 d.position.z=-.0114;g.add(f,d);g.position.y=-29.5/682*H;return g
}

// ---- quadri veri, auto per auto (schede in quadri.js) ----
const CAR={din:['600',FONT],italic:['italic 700',FONT],grotesk:['600','Arial,Helvetica,sans-serif'],serif:['600','Georgia,"Times New Roman",serif'],seg:['700','"Courier New",Consolas,monospace'],tech:['500','"Bahnschrift","Barlow Condensed",Cond,Arial']}
const font=(k,n)=>{const [p,f]=CAR[k]||CAR.din;return p+' '+Math.round(n)+'px '+f},an=(q,k)=>(q.a0+(q.a1-q.a0)*Math.max(0,Math.min(1,k)))*G
const scuro=h=>{const v=parseInt(h.slice(1),16);return (v>>16&255)*.3+(v>>8&255)*.59+(v&255)*.11<120}
/** un quadrante tondo: faccia, corona, zona rossa, tacche, numeri */
function tondo(c,q,f,D=[]){
 const {x,y,r}=q,mi=q.min||0,n=Math.max(1,Math.round((q.max-mi)/q.num)),R=q.anello==='none'?r:r*.93,g=c.createRadialGradient(x,y-r*.35,r*.1,x,y,r),nero=scuro(q.faccia)
 c.save();if(q.anello!=='none'){const k=c.createConicGradient(.6,x,y),T0=q.anello==='nero'?['#3a3c40','#0b0b0d','#2a2c30','#08080a','#3a3c40']:q.anello==='alluminio'?['#d4d7da','#8a8e93','#e6e8ea','#7c8085','#d4d7da']:['#ffffff','#6f757c','#f2f4f6','#4d5258','#ffffff'];T0.forEach((v,i)=>k.addColorStop(i/4,v));c.fillStyle=k;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 g.addColorStop(0,q.faccia);g.addColorStop(1,q.faccia);c.fillStyle=g;c.beginPath();c.arc(x,y,R,0,7);c.fill()
 const o=c.createRadialGradient(x,y,R*.62,x,y,R);o.addColorStop(0,'rgba(0,0,0,0)');o.addColorStop(1,nero?'rgba(0,0,0,.45)':'rgba(0,0,0,.28)');c.fillStyle=o;c.fill()
 const P=(w,k)=>[x+Math.cos(w)*R*k,y-Math.sin(w)*R*k],tacca=(w,a,b,l,col)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(...P(w,a));c.lineTo(...P(w,b));c.stroke()}
 if(q.rosso!=null&&q.rosso<q.max){c.strokeStyle='#e0261a';c.lineWidth=R*.065;c.beginPath();c.arc(x,y,R*.925,-an(q,(q.rosso-mi)/(q.max-mi)),-an(q,1));c.stroke()}
 const N=n*(q.sub+1);for(let i=0;i<=N;i++){const v=mi+(q.max-mi)*i/N,big=i%(q.sub+1)===0,col=q.rosso!=null&&v>=q.rosso-1e-6?'#ff4a38':q.ink;tacca(an(q,i/N),.96,big?.83:.89,Math.max(1.2,R*(big?.022:.011)),col)}
 c.textAlign='center';c.textBaseline='middle';const piccolo=r<85,passo=Math.abs(q.a1-q.a0)*G/n*R*.68,cifre=String(q.max).length,corpo=Math.min(R*(piccolo?.27:.2),passo*(cifre>2?2:1)/(cifre*.62));c.font=font(f,Math.max(9,corpo))
 if(q.t==='benzina'){c.font=font(f,R*.27);for(const [k,t] of [[0,'E'],[.5,'½'],[1,'F']]){c.fillStyle=q.ink;c.fillText(t,...P(an(q,k),.64))}}
 else if(q.t==='ora'){for(let i=1;i<=12;i++)if(!piccolo||i%3===0){c.fillStyle=q.ink;const w=(90-i*30)*G;c.fillText(i,...P(w,.68))}}
 else for(let i=0,m=c.measureText(q.max).width,salta=piccolo&&n>4||m*1.18>passo*.98;i<=n;i++){if(salta&&i%2&&i!==n||salta&&i===n-1&&n%2)continue;const v=mi+(q.max-mi)*i/n;c.fillStyle=q.rosso!=null&&v>=q.rosso-1e-6?'#ff4a38':q.ink;c.fillText(Number.isInteger(+v.toFixed(2))?Math.round(v):v.toFixed(1),...P(an(q,i/n),piccolo?.6:.67))}
 const ty=y+R*(piccolo?.5:.34);if(q.testo&&!D.some(d=>Math.abs(d.x-x)<d.w/2+R*.3&&Math.abs(d.y-ty)<d.h/2+R*.08)){c.fillStyle=q.ink;c.font=font(f,Math.max(8,R*(piccolo?.2:.105)));c.fillText(q.testo,x,ty,R*1.1)}
 c.restore()
}
const LARGO=.336,Z0=.0012
/** ago: gruppo che gira con rotation.z = angolo */
function ago(q,corto){const s=new T.Shape(),k=q.r/L*LARGO,g=new T.Group(),m=new T.MeshBasicMaterial({color:q.lanc,side:T.DoubleSide});if(corto){s.moveTo(k*.6,-k*.035);s.lineTo(k*.93,-k*.008);s.lineTo(k*.93,k*.008);s.lineTo(k*.6,k*.035);g.add(new T.Mesh(new T.ShapeGeometry(s),m));return g}s.moveTo(-k*.18,-k*.026);s.lineTo(k*.8,-k*.008);s.lineTo(k*.8,k*.008);s.lineTo(-k*.18,k*.026);g.add(new T.Mesh(new T.ShapeGeometry(s),m))
 const p=new T.Mesh(new T.CylinderGeometry(k*.1,k*.115,.003,28).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0x0a0a0c,roughness:.3,metalness:.4}));p.position.z=.001;g.add(p);return g}
/** quadro completo di un'auto: {root, luci:[materiali], passo(d), disegna(d)}; d come in quadroVivo */
export function quadroAuto(S){
 const root=new T.Group(),H=LARGO*A/L,K=1.28,cv=document.createElement('canvas');cv.width=L*K;cv.height=A*K;const c=cv.getContext('2d');c.scale(K,K)
 c.beginPath();c.roundRect(2,2,L-4,A-4,[120,120,46,46]);c.clip();c.fillStyle=S.fondo||'#0a0b0d';c.fillRect(0,0,L,A);const om=c.createLinearGradient(0,0,0,A);om.addColorStop(0,'rgba(0,0,0,.55)');om.addColorStop(.3,'rgba(0,0,0,0)');c.fillStyle=om;c.fillRect(0,0,L,A)
 // prima i piccoli, poi i grandi che li coprono di lato; per ultimi quelli incastonati dentro un altro
 const dentro=q=>S.q.some(p=>p!==q&&p.r>q.r&&Math.hypot(p.x-q.x,p.y-q.y)<p.r)?1:0;for(const q of [...S.q].sort((a,b)=>dentro(a)-dentro(b)||a.r-b.r))tondo(c,q,S.font,S.d)
 const luci=[],piatto=(t,o={})=>{const m=new T.MeshBasicMaterial({map:t,transparent:true,...o});m.userData.k=1.02;luci.push(m);return m},tx=t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const base=new T.Mesh(new T.PlaneGeometry(LARGO,H),piatto(tx(new T.CanvasTexture(cv))));base.userData.noAO=true;root.add(base)
 const pos=(x,y,z)=>[(x-L/2)/L*LARGO,(A/2-y)/A*H,z],aghi=S.q.map(q=>{const g=ago(q,S.d?.some(d=>Math.hypot(d.x-q.x,d.y-q.y)<q.r*.35));g.position.set(...pos(q.x,q.y,Z0+.0008));root.add(g);if(q.t==='ora'){const o=ago({...q,r:q.r*.68});o.position.copy(g.position);root.add(o);return [q,g,o]}return [q,g]})
 // schermi: un solo riquadro che li contiene tutti
 let vivo=null;const B=[];if(S.d?.length){let x0=1e9,x1=0,y0=1e9,y1=0;for(const d of S.d){x0=Math.min(x0,d.x-d.w/2-4);x1=Math.max(x1,d.x+d.w/2+4);y0=Math.min(y0,d.y-d.h/2-4);y1=Math.max(y1,d.y+d.h/2+4)}x0=Math.max(0,x0);y0=Math.max(0,y0);x1=Math.min(L,x1);y1=Math.min(A,y1);B.push(x0,y0,x1,y1)
  const v=document.createElement('canvas');v.width=Math.ceil(x1-x0);v.height=Math.ceil(y1-y0);vivo=tx(new T.CanvasTexture(v));const o=new T.Mesh(new T.PlaneGeometry((x1-x0)/L*LARGO,(y1-y0)/A*H),piatto(vivo,{depthWrite:false}));o.userData.noAO=true;o.renderOrder=1;o.position.set(...pos((x0+x1)/2,(y0+y1)/2,Z0*.5));root.add(o)}
 const val=(q,d)=>{const mi=q.min||0,k=v=>(v-mi)/(q.max-mi);return q.t==='giri'?d.giri*(q.rosso??q.max)/q.max*1.02:q.t==='velocita'?k(d.v):q.t==='benzina'?d.benzina:q.t==='acqua'?k(q.max>5?40+d.acqua*85:d.acqua*q.max):q.t==='olio'?k(q.max>20?40+d.acqua*80:Math.min(q.max*.9,1.4+d.giri*4.4)):q.t==='boost'?k(Math.max(mi,d.giri*(d.gas?1.05:.25))):q.t==='riserva'?1-d.giri*(d.gas?.92:.12):q.t==='volt'?k(13.8):.5}
 return {root,luci,passo(d){for(const [q,g,o] of aghi){if(o){g.rotation.z=(90-d.ora%60*6)*G;o.rotation.z=(90-d.ora/2)*G}else g.rotation.z=an(q,val(q,d))}},
  disegna(d){if(!vivo)return;const g=vivo.image.getContext('2d'),[x0,y0]=B;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,vivo.image.width,vivo.image.height);g.translate(-x0,-y0);g.textAlign='center';g.textBaseline='middle'
   const testo={marcia:d.marcia,velocita:Math.round(d.v),km:Math.round(d.totale)+' km',parziale:d.km.toFixed(1),ora:due(Math.floor(d.ora/60))+':'+due(Math.floor(d.ora%60)),temperatura:d.gradi+'°C',autonomia:Math.round(d.benzina*560)+' km',giri:Math.round(d.giri*(S.giri||8)*100)*10}
   for(const q of S.d){let {x,y,w,h}=q;const D=q.t==='km'&&S.q.find(p=>Math.hypot(p.x-x,p.y-y)<p.r*.75);if(D)w=Math.min(w,D.r*.62);if(q.fondo&&q.fondo!=='null'){g.fillStyle=q.fondo;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,Math.min(8,h*.2));g.fill()}g.fillStyle=q.ink||'#fff'
    if(q.t==='barragiri'||q.t==='benzina'||q.t==='acqua'){const k=q.t==='barragiri'?d.giri:d[q.t],N=q.t==='barragiri'?24:8,oriz=w>=h;for(let i=0;i<N;i++){const on=(i+.4)/N<k;g.globalAlpha=on?1:.18;g.fillStyle=on&&q.t==='barragiri'&&i/N>.86?'#ff2a1e':on&&q.t==='benzina'&&k<.15?'#ff3b20':q.ink;if(oriz)g.fillRect(x-w/2+3+i*(w-6)/N,y-h*.36,(w-6)/N*.72,h*.72);else g.fillRect(x-w*.36,y+h/2-3-(i+1)*(h-6)/N,w*.72,(h-6)/N*.72)}g.globalAlpha=1}
    else if(q.t==='arcogiri'){const r=Math.min(w/2,h*.9)*.92,cy0=h<w*.7?y+h/2-4:y,a0=h<w*.7?176:225,a1=h<w*.7?4:-45,N=40;for(let i=0;i<N;i++){const on=(i+.4)/N<d.giri,p=v=>-(a0+(a1-a0)*v/N)*G;g.globalAlpha=on?1:.2;g.strokeStyle=i/N>.86?'#ff2a1e':q.ink;g.lineWidth=r*.13;g.beginPath();g.arc(x,cy0,r*.92,p(i+.1),p(i+.86));g.stroke()}g.globalAlpha=1;const n=S.giri||8;g.fillStyle=q.ink;g.font=font(S.font,r*.13);for(let i=0;i<=n;i++){const v=(a0+(a1-a0)*i/n)*G;g.fillText(i,x+Math.cos(v)*r*.74,cy0-Math.sin(v)*r*.74)}}
    else{const t=String(testo[q.t]??'');let z=h*.86;g.font=font(S.font,z);const m=g.measureText(t).width;if(m>w*.96){z*=w*.96/m;g.font=font(S.font,z)}g.fillText(t,x,y+z*.05)}}
   vivo.needsUpdate=true}}
}
/** il quadro a cinque strumenti della foto di ChatGPT, con le lancette vere: per le americane d'epoca */
export function quadroFoto(){
 const root=new T.Group(),H=.118,W=H*1024/682,luci=[],m=new T.MeshBasicMaterial({map:new T.TextureLoader().load(epoca)});m.map.colorSpace=T.SRGBColorSpace;m.map.anisotropy=8;m.userData.k=1;luci.push(m);root.add(new T.Mesh(new T.PlaneGeometry(W,H),m))
 const K={giri:d=>d.giri*.9,velocita:d=>d.v/322,olio:d=>.3+d.giri*.4,acqua:d=>d.acqua*.75,benzina:d=>d.benzina},aghi=Object.entries(EPOCA).map(([n,[x,y,r]])=>{const g=ago({r:r*L/LARGO*W/1024,lanc:'#ff5a24'});g.position.set((x-512)/1024*W,(341-y)/682*H,.0016);root.add(g);return [n,g]})
 return {root,luci,passo(d){for(const [n,g] of aghi)g.rotation.z=angolo(n,K[n](d))},disegna(){}}
}
