// Tavole della Giulia dei Carabinieri: vernice con livrea e tagli porta, fari, fanali, griglia, stemma. node vernice.mjs [cartella]
// Le misure dei riquadri sono le stesse di uv_vernice in giulia.py; le quote si leggono sulla scheda (lato, fronte, dietro).
import {chromium} from 'playwright-core';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url'
const QUI=path.dirname(fileURLToPath(import.meta.url)),OUT=process.argv[2]||QUI,b64=n=>'data:image/png;base64,'+fs.readFileSync(path.join(QUI,n)).toString('base64')
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch({channel:'msedge'})),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message))
const fuori=await p.evaluate(async([fl,fr,cof])=>{
 const img=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src=s}),[L,R,C]=await Promise.all([fl,fr,cof].map(img)),out={}
 const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
 const NAVY='#18264c',KY=.0022735,KZ=.0021857
 // ---------- vernice
 {const [c,x]=tela(2048,2048);x.fillStyle=NAVY;x.fillRect(0,0,2048,2048)
  const linea=(P,w=2.1,col='#05070d',k=1)=>{x.lineWidth=w;x.strokeStyle=col;x.lineJoin=x.lineCap='round';x.beginPath();P.forEach((q,i)=>{if(!i)return x.moveTo(...q);const a=P[Math.max(0,i-2)],b=P[i-1],d=P[Math.min(P.length-1,i+1)];k?x.bezierCurveTo(b[0]+(q[0]-a[0])/6,b[1]+(q[1]-a[1])/6,q[0]-(d[0]-b[0])/6,q[1]-(d[1]-b[1])/6,...q):x.lineTo(...q)});x.stroke()}
  const area=(P,col)=>{x.fillStyle=col;x.beginPath();P.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()}
  for(const [y0,I] of [[0,L],[568,R]]){
   x.save();x.beginPath();x.rect(0,y0,2048,568);x.clip()
   const kx=KY/4.72*2048,ky=KZ/4.72*2048,ox=(.0385-16*KY)/4.72*2048,oy=y0+(1.44-736*KZ)/4.72*2048,q=(a,b)=>[ox+a*kx,oy+b*ky],Q=A=>A.map(v=>q(...v))
   // ombra leggera verso il basso e sotto la cintura
   let g=x.createLinearGradient(0,q(0,560)[1],0,q(0,680)[1]);g.addColorStop(0,'rgba(4,6,14,0)');g.addColorStop(1,'rgba(4,6,14,.55)');x.fillStyle=g;x.fillRect(0,q(0,560)[1],2048,80)
   x.imageSmoothingQuality='high';x.drawImage(I,...q(0,0),2120*kx,760*ky)
   for(const [cx,cy,w,h] of [[1060,357,62,17],[1484,335,61,17]]){const [a,b]=q(cx,cy);x.save();x.translate(a,b);x.rotate(-.05);const r=x.createRadialGradient(0,0,4,0,0,w*kx);r.addColorStop(0,'rgba(2,3,8,.95)');r.addColorStop(.8,'rgba(4,6,14,.75)');r.addColorStop(1,'rgba(4,6,14,0)');x.scale(1,h/w);x.fillStyle=r;x.beginPath();x.arc(0,0,w*kx,0,7);x.fill();x.restore()}
   const taglio=P=>{linea(Q(P),4.4,'rgba(5,7,14,.35)');linea(Q(P),2)}
   taglio([[693,303],[667,323],[649,353],[643,400],[646,500],[656,606],[664,613],[900,610],[1130,607]]);taglio([[1157,294],[1143,360],[1133,467],[1130,607]]);taglio([[1130,607],[1405,598],[1418,585],[1440,533],[1487,457],[1553,390],[1593,340],[1605,300],[1592,244]])
   x.lineWidth=1.7;x.strokeStyle='#070a14';x.beginPath();{const [a,b]=q(1747,323);x.ellipse(a,b,52*kx,37*ky,0,0,7)}x.stroke()
   taglio([[152,440],[172,470],[190,500]]);taglio([[1927,352],[1935,392],[1946,422],[1947,435],[1936,441],[1880,446],[1782,466]])
   // la nervatura del paraurti gira l'angolo e sfuma sul fianco
   {const s=(c,a)=>{const g=x.createLinearGradient(q(1890,0)[0],0,q(1965,0)[0],0);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(1,`rgba(${c},${a})`);return g};linea(Q([[1885,470],[2045,470]]),2.6,s('110,130,180',.45),0);linea(Q([[1885,472.5],[2045,472.5]]),2.4,s('3,5,12',.5),0)}
   area(Q([[700,657],[745,650],[1370,636],[1388,640],[1360,645],[760,657]]),'#06070b')
   // triangolo del quadrifoglio sul parafango
   linea(Q([[570,376],[585,346],[600,376],[570,376]]),1.8,'#dfe3e8',0);area(Q([[580,371],[585,360],[590,371]]),'#cfd4da')
   x.restore()}
  // cofano: x a destra, muso in alto
  const K=(a,b)=>[(a+.95)/1.9*1106,1136+(b+2.34)/1.6*908],KK=A=>A.map(v=>K(...v))
  x.save();x.beginPath();x.rect(0,1136,1106,908);x.clip()
  for(const s of [1,-1]){const m=A=>KK(A.map(([a,b])=>[a*s,b]))
   area(m([[.628,-1.345],[.56,-1.52],[.49,-1.70],[.405,-1.95],[.385,-2.075],[.565,-2.115],[.43,-2.15],[.345,-2.172],[.262,-2.212],[.285,-2.15],[.315,-2.08],[.372,-1.93],[.47,-1.69],[.55,-1.51]]),'#e2371f')
   linea(m([[.80,-1.02],[.775,-1.2],[.76,-1.5],[.735,-1.75],[.66,-1.96],[.5,-2.09],[.3,-2.15],[0,-2.165]]),1.9)
   linea(m([[.80,-1.02],[.74,-.98],[.70,-.90]]),1.9)}
  {const [a,b]=K(0,-2.05);x.save();x.translate(a,b);x.scale(1,-1);x.drawImage(C,-175,-30,350,56);x.restore()}
  x.restore()
  // fronte
  const Fq=(px,py)=>[1114+((px-686)*.0014006+.95)/1.9*780,1136+(.78-(1165-py)*.001426)/.64*255],Fm=A=>[A.map(v=>Fq(...v)),A.map(([a,b])=>Fq(1372-a,b))]
  x.save();x.beginPath();x.rect(1114,1136,780,255);x.clip()
  x.fillStyle='#07080b';x.fillRect(1114,Fq(0,1050)[1],780,40)
  for(const P of Fm([[300,1052],[330,1040],[540,1050],[620,1022],[686,1048]]))linea(P,2.4,'#07080b')
  x.restore()
  // coda
  const Dq=(px,py)=>[1114+((px-716)*.001385+.95)/1.9*780,1391+(1.12-(1160-py)*.001443)/.97*395],Dm=A=>[A.map(v=>Dq(...v)),A.map(([a,b])=>Dq(1432-a,b))]
  x.save();x.beginPath();x.rect(1114,1391,780,395);x.clip()
  {const [a,b]=Dq(716,640),g=x.createLinearGradient(0,Dq(0,545)[1],0,Dq(0,735)[1]);g.addColorStop(0,'rgba(3,5,12,.75)');g.addColorStop(.25,'rgba(3,5,12,.25)');g.addColorStop(1,'rgba(3,5,12,.45)');const P=[...[[470,552],[400,592],[330,690],[390,724],[470,735]].map(v=>Dq(...v)),...[[470,735],[390,724],[330,690],[400,592],[470,552]].map(([u,v])=>Dq(1432-u,v))];area(P,g)}
  for(const P of Dm([[232,425],[243,480],[262,560],[285,632],[325,690],[390,724],[470,735],[716,737]])){linea(P,4.5,'rgba(3,5,12,.4)');linea(P,2.1)}
  for(const P of Dm([[96,757],[300,759],[716,760]])){linea(P,2.6,'rgba(110,130,180,.45)');linea(P.map(([a,b])=>[a,b+3]),2.4,'rgba(3,5,12,.5)')}
  for(const [a,b] of [[195,800],[493,788],[938,788],[1237,800]]){x.strokeStyle='#0a1024';x.lineWidth=1.3;x.beginPath();x.arc(...Dq(a,b),3.2,0,7);x.stroke()}
  x.fillStyle='#07080b';for(const P of Dm([[250,888],[420,890],[716,892],[716,1100],[250,1100]]))area(P,'#07080b')
  for(const P of Dm([[245,872],[385,870],[380,884],[250,887]]))area(P,'#a81412')
  {const [a,b]=Dq(1008,499),[c2]=Dq(1138,499);x.fillStyle='#dfe3e8';x.font='600 13px Arial';x.textAlign='left';x.save();x.translate(a,b);x.scale((c2-a)/x.measureText('GIULIA').width,1);x.fillText('GIULIA',0,0);x.restore()}
  x.restore()
  // baule
  const Bq=(a,b)=>[1114+(.95-a)/1.9*780,1786+(2.34-b)/.64*250];for(const s of [1,-1])linea([[.655,2.2],[.665,2.05],[.655,1.9],[.60,1.80],[.5,1.755]].map(([a,b])=>Bq(a*s,b)),1.9)
  x.fillStyle='#eef0f1';x.fillRect(1996,1996,52,52);out['vernice.jpg']=c.toDataURL('image/jpeg',.93)}
 // ---------- faro: 1024x256, da punta interna a punta dietro
 {const [c,x]=tela(1024,256),T=[[440,0],[400,.084],[330,.229],[250,.394],[186,.5425],[157,.62],[115,.759],[72,.96]].reverse(),u=px=>{let i=0;while(i<T.length-2&&px>T[i+1][0])i++;const [a,b]=[T[i],T[i+1]];return b[1]+(a[1]-b[1])*(b[0]-px)/(b[0]-a[0])},q=(px,py)=>[u(px)*1024,(1-((1165-py)*.001426-.589)/.173)*256]
  let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#23272c');g.addColorStop(.35,'#565c62');g.addColorStop(.7,'#3a3f45');g.addColorStop(1,'#14171b');x.fillStyle=g;x.fillRect(0,0,1024,256)
  const area=(P,col)=>{x.fillStyle=col;x.beginPath();P.forEach((v,i)=>i?x.lineTo(...q(...v)):x.moveTo(...q(...v)));x.closePath();x.fill()}
  // alette e riflessi interni
  for(let i=0;i<9;i++){x.fillStyle=i%2?'rgba(190,200,208,.32)':'rgba(8,10,12,.4)';x.beginPath();const a=q(205+i*12,700)[0];x.moveTo(a,120);x.lineTo(a+34,250);x.lineTo(a+46,250);x.lineTo(a+12,112);x.fill()}
  g=x.createLinearGradient(780,0,1024,0);g.addColorStop(0,'rgba(200,208,214,0)');g.addColorStop(.35,'rgba(210,216,220,.75)');g.addColorStop(.5,'rgba(90,96,102,.4)');g.addColorStop(1,'rgba(160,168,174,.55)');x.fillStyle=g;x.fillRect(780,0,244,256)
  x.shadowColor='#fff';x.shadowBlur=9;area([[207,669],[330,679],[436,692],[434,703],[401,731],[385,734],[318,722],[284,697],[212,678]],'#fbfdff');x.shadowBlur=0
  area([[318,724],[384,736],[300,742],[215,745],[240,722]],'rgba(20,23,27,.7)')
  const [a,b]=q(159,695);x.fillStyle='#0c0e11';x.beginPath();x.arc(a,b,83,0,7);x.fill();x.lineWidth=9;x.strokeStyle='#d5dade';x.beginPath();x.arc(a,b,74,0,7);x.stroke();x.lineWidth=2;x.strokeStyle='#5a6067';x.beginPath();x.arc(a,b,66,0,7);x.stroke()
  g=x.createRadialGradient(a-16,b-20,4,a,b,64);g.addColorStop(0,'#cfd8e2');g.addColorStop(.25,'#6d7884');g.addColorStop(.7,'#20262d');g.addColorStop(1,'#07090b');x.fillStyle=g;x.beginPath();x.arc(a,b,60,0,7);x.fill()
  out['faro.jpg']=c.toDataURL('image/jpeg',.92)}
 // ---------- fanale: da punta dietro il fianco (u=0) a punta interna (u=1), l'ascissa cresce verso il centro
 {const [c,x]=tela(1024,256);let g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5a0608');g.addColorStop(.5,'#3a0406');g.addColorStop(1,'#610709');x.fillStyle=g;x.fillRect(0,0,1024,256);window.__fan=[c,x]
  const U=window.__uf={},T=[[1846,0],[1900,.171],[1960,.36]],q=(u,v)=>[u*1024,(1-v)*256],P=(L,col,w)=>{x.beginPath();L.forEach((v,i)=>i?x.lineTo(...q(...v)):x.moveTo(...q(...v)));if(w){x.lineWidth=w;x.strokeStyle=col;x.lineJoin='round';x.lineCap='round';x.stroke()}else{x.closePath();x.fillStyle=col;x.fill()}}
  // gruppo sul fianco: striscia luminosa a C; gruppo sul baule: barra alta, retromarcia chiara
  P([[.06,.62],[.40,.46],[.66,.22],[.70,.60],[.40,.72]],'#24090b');x.shadowColor='#ff2a1c';x.shadowBlur=16;P([[.69,.83],[.45,.80],[.33,.70],[.36,.52],[.50,.36],[.715,.14]],'#ff4a35',24);P([[.755,.80],[.985,.72]],'#ff4a35',22);x.shadowBlur=0;P([[.12,.72],[.30,.72]],'#c4211a',12)
  P([[.785,.62],[.855,.62],[.838,.32],[.785,.30]],'#d9d6d2');P([[.862,.60],[.95,.60],[.90,.42],[.855,.34]],'#4c0d10');P([[.722,1],[.742,0]],'#0a0405',9)
  out['fanale.jpg']=c.toDataURL('image/jpeg',.92)}
 // ---------- griglia a squame, si ripete
 {const [c,x]=tela(128,128);x.fillStyle='#050506';x.fillRect(0,0,128,128);for(const [w,k] of [[13,'#0d0e0f'],[8,'#3d4045'],[3,'#74787e']]){x.lineWidth=w;x.strokeStyle=k;for(const [X,Y] of [[0,0],[-128,0],[0,-128],[-128,-128]]){x.save();x.translate(X+64,Y+64);for(const s of [1,-1])for(const d of [1,-1]){x.beginPath();x.moveTo(0,0);x.bezierCurveTo(26*s,0,38*s,64*d,64*s,64*d);x.stroke()}x.restore()}}out['rete.jpg']=c.toDataURL('image/jpeg',.9)}
 // ---------- stemma tondo
 {const [c,x]=tela(256,256);x.translate(128,128);const cer=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(0,0,r,0,7);x.fill()};let g=x.createLinearGradient(-90,-90,90,90);g.addColorStop(0,'#fff');g.addColorStop(.5,'#9aa1a8');g.addColorStop(1,'#e8ebee');x.fillStyle='#b9bfc5';x.fillRect(-128,-128,256,256);cer(126,g);cer(112,'#1a2a52');x.strokeStyle='#d6dade';x.lineWidth=4;x.beginPath();x.arc(0,0,111,0,7);x.stroke()
  x.fillStyle='#e8ebee';x.font='700 25px Arial';x.textAlign='center';x.textBaseline='middle';const s='ALFA ROMEO';[...s].forEach((k,i)=>{x.save();x.rotate((i-(s.length-1)/2)*.27);x.fillText(k,0,-94);x.restore()})
  cer(77,g);x.save();x.beginPath();x.arc(0,0,72,0,7);x.clip();x.fillStyle='#eef0ee';x.fillRect(-80,-80,80,160);x.fillStyle='#c9d6dc';x.fillRect(0,-80,80,160);x.fillStyle='#c0161e';x.fillRect(-46,-80,20,160);x.fillRect(-80,-12,80,20);x.strokeStyle='#1f7a45';x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(36,-50);x.bezierCurveTo(78,-30,6,-14,34,6);x.bezierCurveTo(66,24,8,34,34,56);x.stroke();x.fillStyle='#c0161e';x.beginPath();x.arc(36,-54,7,0,7);x.fill();x.restore();x.strokeStyle='#cfd4d8';x.lineWidth=3;x.beginPath();x.moveTo(0,-72);x.lineTo(0,72);x.stroke();out['stemma.png']=c.toDataURL('image/png')}
 return out},[b64('fianco_l.png'),b64('fianco_r.png'),b64('cofano.png')])
for(const [n,d] of Object.entries(fuori)){fs.writeFileSync(path.join(OUT,n),Buffer.from(d.split(',')[1],'base64'));console.log(n,Math.round(d.length*.75/1024)+' KB')}
await b.close()
