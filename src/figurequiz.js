// Figure dei quiz della patente su un foglio 2D: segnali stradali italiani e incroci visti dall'alto con auto e frecce. Servono alle tavole dell'aula, alla lavagna e alla schermata dei quiz.
import {COLORI,percorso,uscita} from './quizpatente.js'
const ROSSO='#c4161d',BLU='#14529e',NERO='#17181a',T7=Math.PI*2
const linea=(c,p,w,col=NERO,chiusa)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(chiusa)c.closePath();c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
const pieno=(c,p,col=NERO)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
const tondo=(c,x,y,r,col=NERO)=>{c.beginPath();c.arc(x,y,r,0,T7);c.fillStyle=col;c.fill()}
/** freccia che segue i punti p, con la punta in fondo */
const freccia=(c,p,w,col)=>{const [a,b]=[p[p.length-2],p[p.length-1]],g=Math.atan2(b[1]-a[1],b[0]-a[0]),k=w*1.9;linea(c,p,w,col);pieno(c,[[b[0]+Math.cos(g)*k,b[1]+Math.sin(g)*k],[b[0]+Math.cos(g+2.2)*k*.95,b[1]+Math.sin(g+2.2)*k*.95],[b[0]+Math.cos(g-2.2)*k*.95,b[1]+Math.sin(g-2.2)*k*.95]],col)}
const omino=(c,x,y,h,col=NERO,passo=1)=>{const s=h/10;tondo(c,x,y-h+s,s*1.05,col);linea(c,[[x,y-h+s*2.6],[x-s*.3*passo,y-h*.48]],s*1.9,col);linea(c,[[x-s*.3*passo,y-h*.48],[x+s*1.5*passo,y-h*.24],[x+s*1.2*passo,y]],s*1.05,col);linea(c,[[x-s*.3*passo,y-h*.48],[x-s*1.2*passo,y-h*.22],[x-s*2.2*passo,y-s*.2]],s*1.05,col);linea(c,[[x,y-h+s*3],[x+s*1.9*passo,y-h*.52]],s*.85,col);linea(c,[[x,y-h+s*3],[x-s*1.8*passo,y-h*.52]],s*.85,col)}
const autina=(c,x,y,w,col)=>{pieno(c,[[x-w*.5,y],[x-w*.5,y-w*.36],[x-w*.38,y-w*.4],[x-w*.26,y-w*.74],[x+w*.26,y-w*.74],[x+w*.38,y-w*.4],[x+w*.5,y-w*.36],[x+w*.5,y]],col);pieno(c,[[x-w*.24,y-w*.42],[x-w*.18,y-w*.65],[x+w*.18,y-w*.65],[x+w*.24,y-w*.42]],'#fff');for(const s of [-1,1])c.fillStyle=col,c.fillRect(x+s*w*.33-w*.09,y-w*.02,w*.18,w*.16)}
/** disegni dentro i segnali, in unità di raggio (centro 0,0, y in giù) */
const D={
 curvadx:c=>{c.beginPath();c.moveTo(-.16,.42);c.bezierCurveTo(-.2,.05,-.02,-.02,.14,-.2);c.lineWidth=.15;c.strokeStyle=NERO;c.stroke();pieno(c,[[.34,-.42],[.3,-.08],[.02,-.32]])},
 dosso:c=>{c.beginPath();c.moveTo(-.52,.4);c.quadraticCurveTo(-.26,.36,-.16,.16);c.quadraticCurveTo(0,-.16,.16,.16);c.quadraticCurveTo(.26,.36,.52,.4);c.closePath();c.fillStyle=NERO;c.fill()},
 semaforo:c=>{c.fillStyle=NERO;c.beginPath();c.roundRect(-.17,-.42,.34,.86,.08);c.fill();tondo(c,0,-.24,.11,'#e02a22');tondo(c,0,.02,.11,'#f2b31a');tondo(c,0,.28,.11,'#2ea84e')},
 bambini:c=>{omino(c,-.18,.42,.74,NERO,1);omino(c,.2,.42,.6,NERO,1)},pedoni:c=>{omino(c,.02,.4,.82);for(let i=-3;i<4;i++)c.fillRect(i*.15-.04,.42,.08,.07)},
 lavori:c=>{tondo(c,.02,-.28,.09);linea(c,[[-.02,-.14],[-.14,.1]],.17);linea(c,[[-.14,.1],[-.04,.24],[-.12,.42]],.1);linea(c,[[-.14,.1],[-.3,.24],[-.32,.42]],.1);linea(c,[[-.02,-.1],[.14,.06],[.28,.02]],.08);linea(c,[[.06,-.12],[.4,.32]],.045);pieno(c,[[.16,.44],[.32,.2],[.54,.44]])},
 scivolosa:c=>{c.save();c.translate(.02,-.06);c.rotate(.1);autina(c,0,0,.46,NERO);c.restore();for(const s of [-1,1]){c.beginPath();c.moveTo(s*.13,.1);c.bezierCurveTo(s*.13+.16,.2,s*.13-.16,.3,s*.13,.42);c.lineWidth=.06;c.strokeStyle=NERO;c.stroke()}},
 strettoia:c=>{for(const s of [-1,1])linea(c,[[s*.27,.42],[s*.27,.16],[s*.11,-.04],[s*.11,-.36]],.09)},
 doppio:c=>{freccia(c,[[-.15,-.32],[-.15,.2]],.12,NERO);freccia(c,[[.15,.4],[.15,-.12]],.12,NERO)},
 rotatoria:(c,col=NERO,r=.28,w=.1,y=.08)=>{for(let k=0;k<3;k++){const a=k*T7/3-.4,b=a+T7/3-.62;c.beginPath();c.arc(0,y,r,-a,-b,true);c.lineWidth=w;c.lineCap='butt';c.strokeStyle=col;c.stroke();const x=Math.cos(-b)*r,z=y+Math.sin(-b)*r,g=-b-Math.PI/2,q=w*1.7;pieno(c,[[x+Math.cos(g)*q*1.5,z+Math.sin(g)*q*1.5],[x+Math.cos(g+2)*q,z+Math.sin(g+2)*q],[x+Math.cos(g-2)*q,z+Math.sin(g-2)*q]],col)}},
 sorpasso:c=>{autina(c,-.3,.2,.48,ROSSO);autina(c,.3,.2,.48,NERO)},clacson:c=>{linea(c,[[-.44,.12],[.04,.02]],.1);pieno(c,[[.02,-.06],[.44,-.3],[.44,.3],[.02,.1]]);c.beginPath();c.arc(-.36,-.04,.13,0,T7);c.lineWidth=.08;c.strokeStyle=NERO;c.stroke();linea(c,[[-.5,-.44],[.5,.44]],.09,ROSSO)},
 camion:c=>{c.fillStyle=NERO;c.fillRect(-.52,-.26,.62,.42);pieno(c,[[.14,.16],[.14,-.14],[.32,-.14],[.48,.02],[.48,.16]]);for(const x of [-.34,-.1,.32]){tondo(c,x,.2,.1,'#fff');tondo(c,x,.2,.075)}},
 bici:c=>{for(const s of [-1,1]){c.beginPath();c.arc(s*.32,.16,.2,0,T7);c.lineWidth=.055;c.strokeStyle='#fff';c.stroke()}linea(c,[[-.32,.16],[-.12,-.14],[.2,-.14],[.02,.16],[-.32,.16]],.055,'#fff');linea(c,[[.02,.16],[-.15,-.24]],.055,'#fff');linea(c,[[.32,.16],[.18,-.26],[.3,-.28]],.055,'#fff');linea(c,[[-.24,-.25],[-.06,-.25]],.07,'#fff')},
 strisce:c=>{pieno(c,[[0,-.62],[.62,.5],[-.62,.5]],'#fff');omino(c,0,.32,.62);for(let i=-2;i<3;i++)c.fillRect(i*.18-.06,.36,.12,.09)}
}
/** un segnale di raggio r centrato in (x,y): q=[forma, disegno]; fronte = spessore del palo 0 */
export function segnale(c,x,y,r,[f,d]){
 c.save();c.translate(x,y);c.scale(r,r);c.lineJoin='round'
 if(f==='tri'){const p=[[0,-.94],[.96,.72],[-.96,.72]];linea(c,p,.16,'#fff',1);pieno(c,p,ROSSO);linea(c,p,.1,ROSSO,1);pieno(c,[[0,-.6],[.66,.54],[-.66,.54]],'#fff');c.translate(0,.12);c.scale(.98,.98);D[d]?.(c)}
 else if(f==='dare'){const p=[[0,.9],[.96,-.72],[-.96,-.72]];pieno(c,p,ROSSO);linea(c,p,.1,ROSSO,1);pieno(c,[[0,.5],[.62,-.5],[-.62,-.5]],'#fff')}
 else if(f==='stop'){const p=k=>Array.from({length:8},(_,i)=>[Math.cos((i+.5)*T7/8)*k,Math.sin((i+.5)*T7/8)*k]);pieno(c,p(1),'#fff');pieno(c,p(.93),ROSSO);c.fillStyle='#fff';c.font='900 .62px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.save();c.scale(.01,.01);c.font='900 60px "Arial Narrow",Arial,sans-serif';c.fillText('STOP',0,4,150);c.restore()}
 else if(f==='rombo'){const p=k=>[[0,-k],[k,0],[0,k],[-k,0]];pieno(c,p(1),NERO);pieno(c,p(.96),'#fff');pieno(c,p(.62),'#f3b90f')}
 else if(f==='tondo'){tondo(c,0,0,1,'#fff');tondo(c,0,0,.96,ROSSO)
  if(d==='accesso'){c.fillStyle='#fff';c.fillRect(-.7,-.16,1.4,.32)}
  else if(d==='sosta'||d==='fermata'){tondo(c,0,0,.72,BLU);const k=.52;linea(c,[[-k,-k],[k,k]],.2,ROSSO);if(d==='fermata')linea(c,[[k,-k],[-k,k]],.2,ROSSO)}
  else{tondo(c,0,0,.72,'#fff');if(/^\d/.test(d)){c.save();c.scale(.01,.01);c.fillStyle=NERO;c.font='900 84px "Arial Narrow",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(d,0,6,116);c.restore()}else D[d]?.(c)}}
 else if(f==='blu'){tondo(c,0,0,1,'#fff');tondo(c,0,0,.95,BLU);if(d==='diritto')freccia(c,[[0,.56],[0,-.3]],.2,'#fff');else if(d==='destra')freccia(c,[[-.52,0],[.3,0]],.2,'#fff');else if(d==='rotatoria')D.rotatoria(c,'#fff',.5,.15,0);else D[d]?.(c)}
 else{c.fillStyle='#fff';c.beginPath();c.roundRect(-.94,-.94,1.88,1.88,.12);c.fill();c.fillStyle=BLU;c.beginPath();c.roundRect(-.88,-.88,1.76,1.76,.1);c.fill()
  if(d==='parcheggio'||d==='ospedale'){c.save();c.scale(.01,.01);c.fillStyle='#fff';c.font='900 140px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(d==='ospedale'?'H':'P',0,8);c.restore()}
  else if(d==='cieca'){c.fillStyle='#fff';c.fillRect(-.12,-.3,.24,.92);c.fillStyle=ROSSO;c.fillRect(-.46,-.52,.92,.24)}else D[d]?.(c)}
 c.restore()
}
/** incrocio dall'alto dentro il riquadro x,y,w,h: q = voce di INCROCI */
export function incrocio(c,x,y,w,h,q,{prato='#8fb56a',strada='#6f7479'}={}){
 const R=Math.min(w,h)/5.2,X=x+w/2,Y=y+h/2,V=(a,b)=>[X+a*R,Y-b*R];c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.fillStyle=prato;c.fillRect(x,y,w,h);const lung=Math.max(w,h),chiuso=q.T
 // marciapiede chiaro attorno alla carreggiata, poi l'asfalto
 for(const [m,col] of [[1.14,'#d9d5cb'],[1,strada]]){c.fillStyle=col;const g=(a,b,p,s)=>{const [u,v]=V(a,b);c.fillRect(u,v,p*R,s*R)},L=lung/R;g(-L,m,2*L,2*m);if(chiuso==='N')g(-m,m,2*m,L+m);else g(-m,L,2*m,2*L)}
 c.strokeStyle='#fff';c.lineWidth=R*.07;c.setLineDash([R*.32,R*.26]);for(const [a,b] of [[[1.25,0],[9,0]],[[-1.25,0],[-9,0]],[[0,-1.25],[0,-9]],...(chiuso==='N'?[]:[[[0,1.25],[0,9]]])]){c.beginPath();c.moveTo(...V(...a));c.lineTo(...V(...b));c.stroke()}c.setLineDash([])
 const giro={S:0,E:1,N:2,O:3},ruota=(a,b,k)=>{for(let j=0;j<k;j++)[a,b]=[-b,a];return [a,b]}
 for(const [lato,seg] of Object.entries(q.segni||{})){const k=giro[lato];linea(c,[V(...ruota(.08,-1.1,k)),V(...ruota(.92,-1.1,k))],R*.12,'#fff');c.lineCap='butt';const [u,v]=V(...ruota(1.52,-1.45,k));segnale(c,u,v,R*.36,[seg,''])}
 for(const a of q.auto){const p=percorso(a,30,1.5).map(o=>V(...o)),i=p.slice(8,27);c.save();c.setLineDash([R*.2,R*.12]);c.globalAlpha=.95;linea(c,i,R*.16,'rgba(255,255,255,.85)');c.setLineDash([]);freccia(c,i,R*.11,COLORI[a.col]);c.restore()}
 for(const a of q.auto){const P=percorso(a,30,1.5),[a0,b0]=P[2],[u,v]=V(a0,b0),g=giro[a.da]*-Math.PI/2;c.save();c.translate(u,v);c.rotate(g);const W=R*.5,L=R*.98
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.roundRect(-W/2+R*.05,-L/2+R*.06,W,L,R*.14);c.fill();c.fillStyle=COLORI[a.col];c.beginPath();c.roundRect(-W/2,-L/2,W,L,R*.15);c.fill();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=R*.025;c.stroke()
  c.fillStyle='#1d2a34';c.beginPath();c.roundRect(-W*.38,-L*.22,W*.76,L*.17,R*.05);c.fill();c.beginPath();c.roundRect(-W*.36,L*.24,W*.72,L*.12,R*.04);c.fill();c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-W*.34,-L*.03,W*.68,L*.25);c.fillStyle='#fff3c0';for(const s of [-1,1])c.fillRect(s*W*.32-W*.1,-L*.5,W*.2,L*.05)
  c.restore()}
 c.restore()
}
/** immagine della domanda come indirizzo dati, per la schermata dei quiz; '' se la domanda non ha figura */
const fatte=new Map()
export function figura(d){
 if(!d.segno&&!d.incrocio)return ''
 const k=JSON.stringify(d.segno||d.incrocio);if(fatte.has(k))return fatte.get(k)
 const c=document.createElement('canvas');c.width=d.segno?240:420;c.height=240;const x=c.getContext('2d')
 if(d.segno)segnale(x,120,d.segno[0]==='tri'?126:120,104,d.segno);else incrocio(x,0,0,420,240,d.incrocio)
 const u=c.toDataURL();fatte.set(k,u);return u
}
