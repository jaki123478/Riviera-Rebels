// Display del navigatore: la mappa vera del gioco in prospettiva, orientata come il veicolo, con percorso, traffico e prossima svolta.
import {roads} from './hills.js'
import {route,length,turn} from './gps.js'
const D=124,XL=-7*D,N=-6*D,S=5*D,F='"Barlow Condensed",Cond,Arial'
// strade di città a pezzi corti: si disegnano solo quelle vicine
const grid=[];for(let a=XL;a<=0;a+=D)for(let z=N;z<S;z+=D/2)grid.push([a,z,a,z+D/2]);for(let b=N;b<=S;b+=D)for(let x=XL;x<0;x+=D/2)grid.push([x,b,x+D/2,b])
for(let z=S;z<860;z+=60)grid.push([-3*D,z,-3*D,z+60])
const wild=[];for(const r of roads){const P=r.p.filter((_,i)=>i%5===0);for(let i=1;i<P.length;i++)wild.push([P[i-1][0],P[i-1][1],P[i][0],P[i][1]]);if(r.loop&&P.length>2)wild.push([P.at(-1)[0],P.at(-1)[1],P[0][0],P[0][1]])}
/** crea il navigatore: draw(contesto, larghezza, altezza, sim, meta) */
export function navigator(){
 let line=null,at=-9,next=null,left=0,goal=''
 return (c,w,h,sim,o)=>{
  const {x,z}=sim,a=sim.a||0,sn=Math.sin(a),cs=Math.cos(a),night=o.night>.5,k=w/512,hz=.2*h,near=-88,cam=90
  // dal mondo allo schermo: [destra, avanti] in metri rispetto al veicolo, visti dall'alto e da dietro
  const loc=(X,Z)=>{const dx=X-x,dz=Z-z;return [dx*cs+dz*sn,dx*sn-dz*cs]},pj=([r,f])=>{const d=cam+Math.max(near,f)*.5;return [w/2+r*330*k/d,hz+h*.56*cam/d]}
  const seg=(A,B,half,col)=>{let p=loc(A[0],A[1]),q=loc(B[0],B[1]);if(p[1]<near&&q[1]<near||p[1]>520&&q[1]>520)return;if(p[1]<near){const t=(near-p[1])/(q[1]-p[1]);p=[p[0]+(q[0]-p[0])*t,near]}if(q[1]<near){const t=(near-q[1])/(p[1]-q[1]);q=[q[0]+(p[0]-q[0])*t,near]}
   const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=(q[1]-p[1])/l*half,ny=-(q[0]-p[0])/l*half,f=(r,d)=>pj([r,d]);c.fillStyle=col;c.beginPath();c.moveTo(...f(p[0]-nx,p[1]-ny));c.lineTo(...f(q[0]-nx,q[1]-ny));c.lineTo(...f(q[0]+nx,q[1]+ny));c.lineTo(...f(p[0]+nx,p[1]+ny));c.fill()}
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip()
  const land=x<XL-12?(night?'#16241c':'#2c4a38'):night?'#141a2a':'#26324a';c.fillStyle=land;c.fillRect(0,0,w,h)
  if(x>-330)for(let i=-4;i<4;i++)seg([165,z+i*110],[165,z+(i+1)*110],150,night?'#0c2f4a':'#1d6a94')
  const L=x<XL+200?grid.concat(wild):grid,R=430,close=L.filter(q=>Math.abs((q[0]+q[2])/2-x)<R&&Math.abs((q[1]+q[3])/2-z)<R)
  for(const q of close)seg([q[0],q[1]],[q[2],q[3]],12.5,night?'#3a4663':'#6f7f9f');for(const q of close)seg([q[0],q[1]],[q[2],q[3]],10,night?'#58678c':'#c9d3e6')
  const T=performance.now()/1000,nav=o.nav
  if(nav&&(T-at>.4||goal!==nav.name)){at=T;goal=nav.name;try{line=route(x,z,nav.x,nav.z);next=turn(line);left=length(line)}catch{line=null}}
  if(!nav)line=null
  if(line){const P=[[x,z],...line.slice(1)];for(let i=1;i<P.length;i++){const n=Math.max(1,Math.ceil(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])/60));for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,m=t=>[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t],A=m(u),B=m(v);if(Math.abs(A[0]-x)<R&&Math.abs(A[1]-z)<R)seg(A,B,5.4,'#17d9c0')}}}
  for(const t of sim.traffic||[]){if(Math.abs(t.x-x)>150||Math.abs(t.z-z)>150)continue;const p=loc(t.x,t.z);if(p[1]<near+4)continue;const [X,Y]=pj(p),r=Math.max(1.8,560*k/(cam+p[1]*.5));c.fillStyle='#fff';c.beginPath();c.arc(X,Y,r,0,7);c.fill()}
  // cielo sfumato all'orizzonte
  const g=c.createLinearGradient(0,0,0,hz+h*.12);g.addColorStop(0,night?'#070b16':'#8db4dc');g.addColorStop(.62,night?'#101a30':'#b9cfe6');g.addColorStop(1,'rgba(150,180,215,0)');c.fillStyle=g;c.fillRect(0,0,w,hz+h*.12)
  // il tuo veicolo
  const [cx,cy]=pj([0,0]);c.save();c.translate(cx,cy);c.scale(k,k);c.fillStyle='#fff';c.strokeStyle='#0a1a2c';c.lineWidth=5;c.beginPath();c.moveTo(0,-34);c.lineTo(25,24);c.lineTo(0,11);c.lineTo(-25,24);c.closePath();c.stroke();c.fill();c.fillStyle='#ff5a30';c.beginPath();c.moveTo(0,-26);c.lineTo(0,8);c.lineTo(18,18);c.fill();c.restore()
  // lo schermo delle auto moderne scrive da sé svolta, distanza e ora (schermo.js)
  if(o.pulito){const p=o.pulito,vicina=next&&next.dist<420;p.meta=nav&&line?nav.name:null;p.metri=vicina?next.dist:left;p.svolta=vicina?next.side:undefined;p.km=left/1000;c.restore();return}
  // barra in alto: prossima svolta e distanza
  c.fillStyle='rgba(8,14,26,.9)';c.fillRect(0,0,w,h*.17);c.textBaseline='middle';c.fillStyle='#e9f2ff';c.font='700 '+34*k+'px '+F
  const m=v=>v>999?(v/1000).toFixed(1)+' km':Math.round(v/10)*10+' m'
  if(nav&&line){const near=next&&next.dist<420,X=34*k,Y=h*.087;c.save();c.translate(X,Y);c.scale(k*(near&&next.side==='sinistra'?-1:1),k);c.strokeStyle='#17d9c0';c.lineWidth=7;c.lineJoin='round';c.beginPath();if(near){c.moveTo(-10,20);c.lineTo(-10,-6);c.lineTo(12,-6);c.moveTo(4,-16);c.lineTo(14,-6);c.lineTo(4,4)}else{c.moveTo(0,20);c.lineTo(0,-16);c.moveTo(-10,-6);c.lineTo(0,-17);c.lineTo(10,-6)}c.stroke();c.restore();c.textAlign='left';c.fillText(m(near?next.dist:left),66*k,h*.09);c.textAlign='right';c.font='600 '+27*k+'px '+F;c.fillText((nav.name||'').slice(0,20),w-12*k,h*.09)}
  else{c.textAlign='left';c.fillText((sim.zone||'Riva Nova').toUpperCase(),14*k,h*.09)}
  if(o.speed!==false){const v=Math.round(Math.abs(sim.v)*3.6);c.fillStyle='rgba(8,14,26,.82)';c.beginPath();c.roundRect(10*k,h-92*k,132*k,82*k,14*k);c.fill();c.textAlign='center';c.fillStyle='#fff';c.font='800 '+66*k+'px '+F;c.fillText(v,76*k,h-60*k);c.font='600 '+20*k+'px '+F;c.fillStyle='#9fb6d6';c.fillText('km/h',76*k,h-22*k)}
  c.restore()
 }
}
