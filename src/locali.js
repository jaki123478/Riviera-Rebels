// Attrezzi comuni ai ristoranti: muri forati ad arco, panche imbottite, sedie, sgabelli, tavoli, totem, binari, ventole, cibo dipinto per i menu.
import * as T from 'three'
import {std,tex,rb,bx,cy,pl,stretch,tiled,fence,geo,dice,grit,pane} from './cantiere.js'
export const Y=.28,H=Math.PI/2,SANS='Montserrat,"Century Gothic","Segoe UI",Arial'
/** lavora nel riferimento di un oggetto messo in x,y,z e girato di a: poi P(materiale,geometria,x,y,z,giri) */
export const qui=(P,x,y,z,a=0)=>{const s=Math.sin(a),c=Math.cos(a);return (m,g,u=0,v=0,w=0,ry=0,rx=0,rz=0)=>P(m,g,x+u*c+w*s,y+v,z-u*s+w*c,a+ry,rx,rz)}
/** scatola tra due angoli, con la trama a misura vera se per è dato */
export const scatole=P=>(m,x0,x1,y0,y1,z0,z1,per)=>P(m,per?tiled(x1-x0,y1-y0,z1-z0,per):bx(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
/** contorno di un vano: [x centro, y soglia, larghezza, altezza totale, freccia dell'arco] */
const vano=(p,[x,y,w,h,f=0],e=0)=>{const a=w/2+e,t=y+h-f,n=f>w*.4?26:14;p.moveTo(x-a,y-(e?0:0));p.lineTo(x+a,y);p.lineTo(x+a,t);if(f){const g=f+e;for(let i=1;i<n;i++){const u=i/n*Math.PI;p.lineTo(x+Math.cos(u)*a,t+Math.sin(u)*g)}}else p.lineTo(x+a,t+e),p.lineTo(x-a,t+e);p.lineTo(x-a,t);p.closePath();return p}
const scala=(g,per)=>stretch(g,1/per[0],1/per[1])
/** muro con porte e finestre anche ad arco, spesso sp dietro il piano z=0 */
export function parete(x0,x1,y0,y1,vani,sp=.45,per=[3,3]){const s=new T.Shape();s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.closePath();for(const v of vani)s.holes.push(vano(new T.Path(),v));const g=new T.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false});g.translate(0,0,-sp);return scala(g,per)}
/** mostra attorno a un vano: fascia larga b che sporge di sp */
export function mostra(v,b=.24,sp=.14,per=[3,3]){const s=vano(new T.Shape(),v,b);s.holes.push(vano(new T.Path(),v));const g=new T.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false});return scala(g,per)}
/** vetro che riempie un vano; n = quale delle sedici finestre dipinte */
export function lastra(v,n=null){const g=new T.ShapeGeometry(vano(new T.Shape(),v)),u=g.attributes.uv,[x,y,w,h]=v;if(n!=null)for(let i=0;i<u.count;i++)u.setXY(i,(n%4+.02+.96*(u.getX(i)-x+w/2)/w)/4,((n>>2)%4+.02+.96*(u.getY(i)-y)/h)/4);return g}
/** arcata interna: muro da y0 a y1 lungo L con un arco che ne occupa la luce; restituisce facce, ghiera e intradosso */
export function arcata(L,y0,y1,r,sp,per){
 const n=30,E=(e,i)=>{const u=i/n*Math.PI;return [Math.cos(u)*(L/2+e),y0+Math.sin(u)*(r+e)]},s=new T.Shape();s.moveTo(-L/2,y0);s.lineTo(-L/2,y1);s.lineTo(L/2,y1);s.lineTo(L/2,y0);for(let i=1;i<n;i++)s.lineTo(...E(0,i));s.closePath()
 const muro=scala(new T.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false}).translate(0,0,-sp/2),per)
 const P=[],N=[],U=[];let l=0;for(let i=0;i<n;i++){const a=E(.012,i).map((v,k)=>k?v-.024:v),b=E(.012,i+1).map((v,k)=>k?v-.024:v),q=Math.hypot(b[0]-a[0],b[1]-a[1]),z=sp/2+.012;for(const [p,w,m,j] of [[a,z,l,i],[b,z,l+q,i+1],[b,-z,l+q,i+1],[a,z,l,i],[b,-z,l+q,i+1],[a,-z,l,i]]){const u=j/n*Math.PI,x=-Math.cos(u)*r,y=-Math.sin(u)*L/2,h=Math.hypot(x,y);P.push(p[0],p[1],w);N.push(x/h,y/h,0);U.push(m/per[0],w/per[1])}l+=q}
 const sotto=geo(P,N,U);l=0;const R=[],V=[];for(const f of [-1,1]){l=0;for(let i=0;i<n;i++){const a=E(-.012,i),b=E(-.012,i+1),c=E(.36,i+1),d=E(.36,i),q=.5*(Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-d[0],c[1]-d[1])),z=f*(sp/2+.014),t=f<0?[a,b,c,a,c,d]:[a,c,b,a,d,c],w=f<0?[[l,0],[l+q,0],[l+q,1],[l,0],[l+q,1],[l,1]]:[[l,0],[l+q,1],[l+q,0],[l,0],[l,1],[l+q,1]];t.forEach((p,k)=>{R.push(p[0],p[1],z);V.push(w[k][1]*.36/per[0],w[k][0]/per[1])});l+=q}}
 return {muro,sotto,ghiera:geo(R,null,V)}
}
// ---- arredi ----
/** cuscino a canne verticali lungo L, alto h */
const canne=(L,h,passo=.15)=>{const P=[],n=Math.max(3,Math.round(L/passo)),k=5;for(let i=0;i<=n*k;i++){const t=i/k;P.push([-L/2+t*L/n,.05*Math.abs(Math.sin(t*Math.PI))**.55])}return fence(P,0,h,.4)}
/** panca in pelle, schienale a canne; chi siede guarda +z. L lungo x */
export function panca(P,M,L,o={}){const {base=M.legno,alto=.46,cima=1.02,dietro=1}=o
 P(base,bx(L,.28,.5),0,.16,-.02);P(M.nero,bx(L-.04,.05,.44),0,.025,-.02);P(M.pelle,rb(L,.17,.56,.06),0,alto-.075,.02);P(M.pelle,canne(L-.02,cima-alto-.02),0,alto,-.215);P(M.pelle,rb(L,.1,.14,.05),0,cima-.02,-.24)
 if(dietro)P(base,bx(L+.04,cima-.02,.06),0,cima/2,-.32);for(const s of [-1,1])P(base,bx(.035,cima-.06,.2),s*(L/2+.01),cima/2-.02,-.23)}
/** panca chesterfield: schienale trapuntato a rombi con i bottoni */
export function trapunta(L,h,nx=6,ny=3){const a=nx*8,b=ny*7,P=[],U=[],I=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const u=i/a,v=j/b,s=u*nx,t=v*ny,q=Math.abs(Math.sin((s+t)*Math.PI))*Math.abs(Math.sin((s-t)*Math.PI)),e=Math.min(1,Math.min(v,1-v)*7,Math.min(u,1-u)*L*9);P.push((u-.5)*L,v*h,(.03+.055*Math.pow(q,.42))*e**.6);U.push(u*L/.8,v*h/.8)}
 for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;I.push(k,k+1,k+a+2,k,k+a+2,k+a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
export function chester(P,M,L,due=0){
 P(M.zoccolo,bx(L,.13,.56),0,.065,0);P(M.pelle,rb(L,.22,.6,.05),0,.24,.02);P(M.pelle,rb(L-.02,.15,.58,.07),0,.415,.03);P(M.pelle,trapunta(L-.03,.62),0,.48,-.19);P(M.pelle,rb(L+.03,.16,.2,.08),0,1.11,-.23);P(M.pelle,rb(L+.02,1.02,.07,.03),0,.6,-.3)
 for(const s of [-1,1])P(M.pelle,rb(.05,1.02,.2,.025),s*(L/2),.6,-.22);const n=6;for(let j=1;j<3;j++)for(let i=0;i<=n-(j%2?1:0);i++){const x=(i+(j%2?.5:0))/n-.5;if(Math.abs(x)<.49)P(M.bottone,new T.SphereGeometry(.013,8,6),x*(L-.03),.48+.62*(j/3-.0),-.165)}}
/** sedia: seduta e schienale in multistrato, gambe di tubo nero */
export function sedia(P,M){
 P(M.legno,rb(.42,.028,.41,.012),0,.452,.01);const S=[];for(let i=0;i<=10;i++){const t=i/10*2-1;S.push([t*.2,-.2-.045*(1-t*t)])}P(M.legnoDoppio,fence(S,0,.24,.6),0,.62,0);P(M.legnoDoppio,fence(S.map(([a,b])=>[a,b-.014]).reverse(),0,.24,.6),0,.62,0)
 for(const s of [-1,1]){P(M.nero,cy(.011,.011,.46,8),s*.185,.226,.17,0,-.05*0,s*.05);P(M.nero,cy(.011,.011,.9,8),s*.19,.44,-.2,0,-.07,s*.03);P(M.nero,cy(.009,.009,.38,8),s*.185,.43,-.01,0,H)}P(M.nero,cy(.009,.009,.37,8),0,.43,.17,0,0,H);P(M.nero,cy(.009,.009,.37,8),0,.43,-.18,0,0,H)}
/** sgabello di lamiera */
export function sgabello(P,M,h=.75){P(M.lamiera,rb(.31,.03,.31,.03),0,h,0);P(M.lamiera,rb(.33,.012,.33,.03),0,h-.02,0);for(const a of [-1,1])for(const b of [-1,1]){const g=cy(.017,.028,h,4);P(M.lamiera,g,a*.165,h/2-.01,b*.165,Math.PI/4,0,0)}for(const [y,k] of [[.22,.17],[.44,.16]])for(const s of [-1,1]){P(M.lamiera,bx(2*k,.018,.012),0,y,s*k);P(M.lamiera,bx(.012,.018,2*k),s*k,y,0)}}
/** sgabello da bar in legno con il cuscino borchiato */
export function sgabellone(P,M,h=.78){P(M.pelle,rb(.4,.11,.36,.045),0,h,0);P(M.ottone,bx(.405,.012,.365),0,h-.042,0);P(M.legno,rb(.39,.05,.35,.01),0,h-.07,0);for(const a of [-1,1])for(const b of [-1,1])P(M.legno,bx(.042,h-.08,.042),a*.175,(h-.08)/2,b*.155,0,b*.035,-a*.035);for(const s of [-1,1]){P(M.legno,bx(.34,.03,.025),0,.24,s*.17);P(M.legno,bx(.025,.03,.3),s*.19,.33,0)}}
/** tavolo a colonna */
export function tavolo(P,M,w,d,o={}){const {top=M.piano,h=.75,due=0}=o;P(top,stretch(rb(w,.034,d,.008),w/1.2,d/1.2),0,h-.017,0);P(M.nero,bx(w*.7,.018,.05),0,h-.043,0);for(const x of due?[-w*.3,w*.3]:[0]){P(M.nero,cy(.032,.032,h-.06,14),x,h/2,0);P(M.nero,cy(.2,.22,.022,26),x,.011,0);P(M.nero,cy(.05,.09,.03,16),x,.035,0)}}
/** totem per ordinare: il davanti guarda +z */
export function totem(P,M){P(M.nero,rb(.5,.022,.4,.01),0,.011,0);P(M.nero,rb(.11,.82,.07,.02),0,.42,-.02);P(M.bianco,rb(.52,1.12,.13,.05),0,1.3,0);P(M.nero,rb(.44,.83,.02,.02),0,1.4,.062);P(M.schermo,pl(.4,.76),0,1.4,.0735);P(M.nero,rb(.12,.19,.06,.015),.13,.86,.075,0,-.35);P(M.verde,bx(.08,.05,.004),.13,.89,.101,0,-.35);P(M.nero,bx(.16,.02,.02),-.1,.86,.066);P(M.led,bx(.4,.012,.006),0,1.845,.066)}
/** binario con i faretti lungo x, appeso a h metri sotto il soffitto */
export function binario(P,M,L,n,h,giu=.5){P(M.nero,bx(L,.035,.04),0,0,0);for(const s of [-.8,0,.8])P(M.nero,cy(.005,.005,h,6),s*L/2,h/2,0);for(let i=0;i<n;i++){const x=-L/2+(i+.5)*L/n,a=(i%2?1:-1)*giu;P(M.nero,cy(.012,.012,.1,8),x,-.05,0);P(M.nero,cy(.038,.042,.16,16),x,-.14,0,0,a);P(M.faro,cy(.033,.033,.006,16),x,-.14-Math.cos(a)*.081,-Math.sin(a)*.081,0,a)}}
/** condotto dell'aria a spirale fra due punti */
export function condotto(P,m,a,b,r=.2){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),c=A.clone().lerp(B,.5),ry=Math.atan2(d.x,d.z),rx=Math.acos(d.y/L);P(m,cy(r,r,L,26),c.x,c.y,c.z,ry,rx);for(let k=.15;k<L;k+=.55){const q=A.clone().lerp(B,k/L);P(m,cy(r+.012,r+.012,.03,26),q.x,q.y,q.z,ry,rx)}}
/** ventola da soffitto: le pale girano da sole, qui il corpo */
export function ventola(P,M,h){P(M.nero,cy(.012,.012,h,8),0,h/2+.12,0);P(M.nero,cy(.1,.12,.1,20),0,.06,0);P(M.nero,cy(.07,.05,.06,20),0,-.02,0);P(M.nero,cy(.07,.05,.05,16),0,h+.1,0)}
export function pale(M,mat,n=5){const g=new T.Group();for(let i=0;i<n;i++){const q=new T.Group(),o=new T.Mesh(rb(.6,.012,.13,.005),mat),s=new T.Mesh(bx(.16,.014,.03),M.nero);o.position.x=.48;o.rotation.x=.18;s.position.x=.16;q.add(o,s);q.rotation.y=i/n*Math.PI*2;g.add(q)}return g}
/** ombrellone quadrato con le balze */
export function ombrellone(P,M,R=1.35,h=2.35){P(M.nero,cy(.026,.026,h+.25,12),0,(h+.25)/2,0);P(M.pietra||M.nero,rb(.55,.09,.55,.03),0,.045,0);const V=[],n=8,q=i=>{const a=(i+.5)/n*Math.PI*2;return [Math.sin(a)*R,Math.cos(a)*R]};for(let i=0;i<n;i++){const [a,b]=q(i),[c,d]=q(i+1);V.push([0,h+.42,0,a,h,b,c,h,d],[a,h,b,a,h-.2,b,c,h-.2,d],[a,h,b,c,h-.2,d,c,h,d]);P(M.nero,cy(.007,.007,Math.hypot(R,.42),6),a/2,h+.2,b/2,Math.atan2(a,b),Math.acos(-.42/Math.hypot(R,.42)))}P(M.telo,geo(V.flat(),null,V.flatMap(()=>[0,0,1,0,.5,1])),0,0,0)}
/** fila di lampadine appese tra due punti */
export function catenaria(P,M,a,b,n=14,giu=.35){const L=[];for(let i=0;i<=n*2;i++){const t=i/n/2;L.push(new T.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-giu*4*t*(1-t),a[2]+(b[2]-a[2])*t))}P(M.nero,new T.TubeGeometry(new T.CatmullRomCurve3(L),n*2,.007,5),0,0,0);for(let i=1;i<n*2;i+=2){const p=L[i];P(M.nero,cy(.014,.014,.05,8),p.x,p.y-.03,p.z);P(M.bulbo,new T.SphereGeometry(.034,10,8),p.x,p.y-.085,p.z)}}
// ---- cibo dipinto, per menu e manifesti ----
const mescola=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*Math.max(0,Math.min(1,k)))).join()+')'}
const ombra=(c,x,y,w,h)=>{const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(40,14,4,.5)');g.addColorStop(1,'rgba(40,14,4,0)');c.save();c.translate(x,y);c.scale(w,h);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
/** pezzo di pollo fritto con la crosta a grumi */
export function pollo(c,x,y,w,h,r,scuro='#6b2c08',chiaro='#f0a53a'){ombra(c,x+w*.06,y+h*.8,w*1.25,h*.55);const m=Math.min(w,h);for(let i=0;i<150;i++){const a=r()*6.28,q=Math.sqrt(r())*.92,u=Math.cos(a)*q,v=Math.sin(a)*q,R=m*(.07+.13*r()),L=.52-.42*(u*.5+v*.8)+(r()-.5)*.5;c.fillStyle=mescola(scuro,chiaro,L);c.beginPath();c.ellipse(x+u*w,y+v*h,R*(1+r()*.7),R,r()*3,0,7);c.fill();if(L>.72){c.fillStyle='rgba(255,232,168,'+(.25+r()*.4)+')';c.beginPath();c.ellipse(x+u*w-R*.2,y+v*h-R*.3,R*.34,R*.18,r()*3,0,7);c.fill()}}}
export function coscia(c,x,y,s,r,a=.6){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#f3e6cf';c.beginPath();c.roundRect(s*.5,-s*.07,s*.62,s*.14,s*.06);c.arc(s*1.12,-s*.07,s*.1,0,7);c.arc(s*1.12,s*.07,s*.1,0,7);c.fill();c.restore();pollo(c,x,y,s*.62,s*.46,r)}
/** secchiello a strisce pieno di pollo */
export function secchiello(c,x,y,s,r,logo){for(let i=0;i<7;i++)pollo(c,x+(i-3)*s*.17,y-s*.5-(3-Math.abs(i-3))*s*.09+r()*s*.05,s*.2,s*.18,r);c.save();c.beginPath();c.moveTo(x-s*.62,y-s*.46);c.lineTo(x+s*.62,y-s*.46);c.lineTo(x+s*.46,y+s*.62);c.lineTo(x-s*.46,y+s*.62);c.closePath();c.clip();c.fillStyle='#f7f3ec';c.fillRect(x-s,y-s,2*s,2*s);c.fillStyle='#d8102a';for(const k of [-.52,-.2,.2,.52]){c.beginPath();c.moveTo(x+(k-.08)*s*1.24,y-s*.46);c.lineTo(x+(k+.08)*s*1.24,y-s*.46);c.lineTo(x+(k+.08)*s*.92,y+s*.62);c.lineTo(x+(k-.08)*s*.92,y+s*.62);c.fill()}logo?.(c,x,y+s*.08,s*.3);const g=c.createLinearGradient(x-s*.6,0,x+s*.6,0);g.addColorStop(0,'rgba(0,0,0,.32)');g.addColorStop(.35,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.38)');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s);c.restore();c.fillStyle='#fff';c.beginPath();c.ellipse(x,y-s*.46,s*.63,s*.055,0,0,Math.PI);c.fill()}
/** panino a strati: carne 'pollo' o 'manzo' */
export function hamburger(c,x,y,s,r,carne='manzo'){ombra(c,x,y+s*.52,s*.95,s*.2);const e=(X,Yy,w,h,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(X,Yy,w,h,0,0,7);c.fill()},pan=(Yy,h,su)=>{const g=c.createLinearGradient(0,Yy-h,0,Yy+h);g.addColorStop(0,'#f0b35a');g.addColorStop(.6,'#c9782a');g.addColorStop(1,'#8d4a16');c.fillStyle=g;c.beginPath();c.ellipse(x,Yy,s*.66,h,0,su?Math.PI:0,su?0:Math.PI);if(su)c.lineTo(x-s*.66,Yy);c.fill()}
 pan(y+s*.34,s*.2,0);c.fillStyle='#e0a052';c.fillRect(x-s*.66,y+s*.27,s*1.32,s*.08);for(let i=0;i<26;i++)e(x-s*.7+i*s*.056,y+s*.25+Math.sin(i*1.9)*s*.02,s*.05,s*.035,i%3?'#7cb53a':'#a5cf54');if(carne==='pollo')pollo(c,x,y+s*.13,s*.7,s*.13,r);else for(let i=0;i<70;i++)e(x+(r()-.5)*s*1.28,y+s*.12+(r()-.5)*s*.12,s*.05,s*.035,mescola('#2e1409','#8a4a24',r()));c.fillStyle='#ffb520';c.beginPath();c.moveTo(x-s*.7,y+s*.02);c.lineTo(x+s*.7,y+s*.02);c.lineTo(x+s*.45,y+s*.16);c.lineTo(x+s*.2,y+s*.04);c.lineTo(x-s*.1,y+s*.18);c.lineTo(x-s*.4,y+s*.05);c.fill();for(const k of [-.36,0,.36]){e(x+k*s,y-s*.02,s*.24,s*.045,'#cc2c1c');e(x+k*s,y-s*.03,s*.21,s*.028,'#e8553c')}for(let i=0;i<20;i++)e(x-s*.66+i*s*.07,y-s*.07+Math.sin(i*2.3)*s*.018,s*.055,s*.03,'#8cc048')
 pan(y-s*.09,s*.42,1);for(let i=0;i<26;i++){const a=Math.PI*(1.1+r()*.8),q=.35+r()*.6;c.save();c.translate(x+Math.cos(a)*s*.6*q,y-s*.12+Math.sin(a)*s*.37*q);c.rotate(r()*3);e(0,0,s*.022,s*.012,'#fbeccb');c.restore()}e(x-s*.2,y-s*.38,s*.18,s*.05,'rgba(255,244,210,.3)')}
export function patatine(c,x,y,s,r,col='#d8102a'){for(let i=0;i<30;i++){c.save();c.translate(x+(r()-.5)*s*.72,y-s*.12);c.rotate((r()-.5)*.5);c.fillStyle=mescola('#c98a20','#ffd96a',r());c.fillRect(-s*.035,-s*(.35+r()*.34),s*.07,s*.7);c.restore()}c.fillStyle=col;c.beginPath();c.moveTo(x-s*.45,y-s*.18);c.quadraticCurveTo(x,y+s*.04,x+s*.45,y-s*.18);c.lineTo(x+s*.34,y+s*.6);c.lineTo(x-s*.34,y+s*.6);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x-s*.28,y,s*.12,s*.58)}
export function bibita(c,x,y,s,col='#d8102a'){c.fillStyle='#e9e6df';c.fillRect(x+s*.02,y-s*1.02,s*.05,s*.4);c.fillStyle='#f4f2ee';c.beginPath();c.roundRect(x-s*.32,y-s*.68,s*.64,s*.1,s*.03);c.fill();const g=c.createLinearGradient(x-s*.3,0,x+s*.3,0);g.addColorStop(0,'#7a0716');g.addColorStop(.35,col);g.addColorStop(1,'#8d0c1c');c.fillStyle=g;c.beginPath();c.moveTo(x-s*.29,y-s*.58);c.lineTo(x+s*.29,y-s*.58);c.lineTo(x+s*.21,y+s*.6);c.lineTo(x-s*.21,y+s*.6);c.fill();c.fillStyle='#fff';c.beginPath();c.ellipse(x,y-s*.02,s*.15,s*.15,0,0,7);c.fill()}
/** bistecca alla griglia su tagliere */
export function bistecca(c,x,y,s,r){c.fillStyle='#5a3518';c.beginPath();c.roundRect(x-s*1.05,y-s*.55,s*2.1,s*1.15,s*.12);c.fill();for(let i=0;i<22;i++){c.fillStyle='rgba(20,8,2,'+r()*.2+')';c.fillRect(x-s,y-s*.5+i*s*.05,s*2,s*.012)}ombra(c,x,y+s*.1,s*.95,s*.52);const p=()=>{c.beginPath();c.moveTo(x-s*.78,y-s*.05);c.bezierCurveTo(x-s*.7,y-s*.5,x-s*.1,y-s*.44,x+s*.3,y-s*.4);c.bezierCurveTo(x+s*.9,y-s*.36,x+s*.86,y+s*.12,x+s*.5,y+s*.24);c.bezierCurveTo(x+s*.1,y+s*.4,x-s*.7,y+s*.42,x-s*.78,y-s*.05)};p();c.fillStyle='#d9a878';c.fill();c.save();p();c.clip();c.translate(0,-s*.045);p();c.fillStyle='#6a2c17';c.fill();for(let i=0;i<260;i++){c.fillStyle=mescola('#3a140a','#a4532c',r());c.globalAlpha=.5;c.beginPath();c.ellipse(x+(r()-.5)*s*1.7,y+(r()-.5)*s*.9,s*.05,s*.022,r()*3,0,7);c.fill()}c.globalAlpha=.85;c.strokeStyle='#180804';c.lineWidth=s*.045;for(let i=-4;i<6;i++){c.beginPath();c.moveTo(x+i*s*.22-s*.3,y+s*.5);c.lineTo(x+i*s*.22+s*.25,y-s*.6);c.stroke()}c.restore();c.fillStyle='#4f7f2c';for(let i=0;i<9;i++){c.beginPath();c.ellipse(x+s*.62+(i%3)*s*.07,y+s*.3-(i>>1)*s*.05,s*.06,s*.02,i,0,7);c.fill()}}
/** costine glassate */
export function costine(c,x,y,s,r){ombra(c,x,y+s*.3,s*1.1,s*.4);for(let i=0;i<7;i++){const X=x-s*.84+i*s*.28;c.fillStyle='#efe0c2';c.beginPath();c.roundRect(X+s*.05,y-s*.5,s*.11,s*.3,s*.05);c.fill();const g=c.createLinearGradient(X,0,X+s*.26,0);g.addColorStop(0,'#3a0f05');g.addColorStop(.45,'#a83c14');g.addColorStop(1,'#4a1507');c.fillStyle=g;c.beginPath();c.roundRect(X,y-s*.34,s*.27,s*.78,s*.1);c.fill();c.fillStyle='rgba(255,190,120,.5)';c.beginPath();c.ellipse(X+s*.1,y-s*.12+r()*s*.1,s*.025,s*.14,0,0,7);c.fill()}}
/** luce e foschia attorno al cibo, per i fondi scuri */
export const alone=(c,x,y,R,k)=>{const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,k);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}
/** testo che non esce dal suo spazio */
export const riga=(c,t,x,y,px,col,w,al='left',peso=800,st='')=>{c.font=st+' '+peso+' '+px+'px '+SANS;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,w)}
/** ritratto del cuoco: disegno nostro, a tratto. s = mezza altezza circa */
export function cuoco(c,x,y,s,nero='#17120f',bianco='#fff'){
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';c.strokeStyle=nero
 const via=P=>{c.beginPath();P.forEach((p,i)=>i?p.length>2?c.bezierCurveTo(...p):c.lineTo(...p):c.moveTo(...p))},L=(w,...P)=>{c.lineWidth=w;via(P);c.stroke()},F=(k,...P)=>{c.fillStyle=k;via(P);c.closePath();c.fill()}
 // nastrino al collo e colletto
 F(bianco,[-.42,.62],[0,.98],[.42,.62],[.6,1.12],[-.6,1.12]);F(nero,[0,.86],[-.34,.7,-.42,1.06,-.3,1.1],[-.16,1.08,-.08,.98,0,.92],[.08,.98,.16,1.08,.3,1.1],[.42,1.06,.34,.7,0,.86]);F(nero,[-.05,.9],[-.2,1.34],[-.08,1.34],[0,1.02],[.08,1.34],[.2,1.34],[.05,.9])
 // viso e orecchie
 for(const q of [-1,1]){F(bianco,[q*.5,-.24],[q*.72,-.34,q*.7,.14,q*.5,.1]);L(.045,[q*.51,-.22],[q*.7,-.32,q*.68,.12,q*.5,.09])}
 const V=[[-.5,-.45],[-.54,-1,.54,-1,.5,-.45],[.52,-.05,.5,.28,.3,.5],[.2,.68,-.2,.68,-.3,.5],[-.5,.28,-.52,-.05,-.5,-.45]];F(bianco,...V);L(.06,...V)
 // capelli pettinati di lato
 const C=[[-.53,-.4],[-.78,-1.02,-.3,-1.3,.12,-1.2],[.66,-1.18,.7,-.72,.53,-.4],[.5,-.62,.4,-.74,.24,-.78],[-.04,-.66,-.34,-.72,-.42,-.62],[-.5,-.54,-.5,-.46,-.53,-.4]];F(bianco,...C);L(.06,...C);for(const k of [0,1,2])L(.035,[-.42+k*.1,-.78-k*.06],[-.2+k*.14,-1.06-k*.03,.16+k*.08,-1.1+k*.03,.3+k*.08,-.92+k*.07])
 // sopracciglia, occhiali, occhi, naso
 for(const q of [-1,1]){L(.075,[q*.13,-.4],[q*.22,-.49,q*.36,-.47,q*.43,-.37]);c.lineWidth=.062;c.beginPath();c.roundRect(q*.265-.19,-.32,.38,.27,.09);c.stroke();L(.05,[q*.455,-.22],[q*.52,-.25]);L(.045,[q*.16,-.17],[q*.22,-.25,q*.32,-.25,q*.38,-.17]);c.fillStyle=nero;c.beginPath();c.arc(q*.265,-.175,.045,0,7);c.fill();L(.03,[q*.19,.06],[q*.3,.1,q*.37,.06,q*.41,-.01])}
 L(.055,[-.075,-.2],[.075,-.2]);L(.045,[-.06,-.08],[-.14,.1,-.12,.13,-.02,.14],[.04,.15,.09,.12,.1,.08])
 // baffi, sorriso e pizzetto a punta
 F(nero,[0,.2],[-.14,.14,-.34,.22,-.42,.12],[-.4,.34,-.16,.36,0,.27],[.16,.36,.4,.34,.42,.12],[.34,.22,.14,.14,0,.2]);L(.035,[-.17,.38],[-.06,.44,.06,.44,.17,.38]);F(nero,[-.15,.47],[-.06,.52,.06,.52,.15,.47],[.13,.62,.05,.78,0,.86],[-.05,.78,-.13,.62,-.15,.47])
 c.restore()}
/** scritta del marchio, corsiva e pesante */
export const KF=(c,t,x,y,px,col,al='center')=>{c.font='italic 900 '+px+'px "Rockwell Extra Bold",Rockwell,"Roboto Slab",Georgia,serif';c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)}
/** scudo con le righe e il volto: quadrato di lato W */
export const scudo=(c,W,Q=W)=>{c.fillStyle='#fff';c.fillRect(0,0,W,Q);c.fillStyle='#c8102e';for(const [a,b] of [[0,.13],[.87,1]])c.fillRect(a*W,0,(b-a)*W,Q);cuoco(c,W/2,Q*.46,Q*.37)}
/** corsivo a mano */
export const mano=(c,t,x,y,px,col,al='center',w)=>{c.font='700 '+px+'px "Segoe Script","Brush Script MT","Comic Sans MS",cursive';c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y,w)}
/** manifesto del pollo fritto: n sceglie il piatto */
export const manifesto=(n=0)=>tex(640,900,(c,W,Q)=>{const r=dice(11+n);const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#d3112c');g.addColorStop(1,'#8d0a1c');c.fillStyle=g;c.fillRect(0,0,W,Q);alone(c,W/2,Q*.62,W*.6,'rgba(255,170,90,.5)');for(let i=0;i<9;i++){c.fillStyle='rgba(255,255,255,.05)';c.fillRect(i*W/4.5,0,W/9,Q)}
 const T3=[['BUCKET','per tutti'],['DOPPIO','croccante'],['ALETTE','piccanti'],['MENU','completo']][n%4];riga(c,T3[0],W/2,96,124,'#fff',W-60,'center',900);mano(c,T3[1],W/2,196,68,'#ffe3b0')
 if(n%4===0)secchiello(c,W/2,Q*.62,250,r,(c,x,y,s)=>cuoco(c,x,y,s));else if(n%4===1){hamburger(c,W/2,Q*.45,190,r,'pollo');hamburger(c,W/2,Q*.7,215,r,'pollo')}else if(n%4===2){for(const [a,b,k] of [[-150,-60,1],[140,-70,.95],[0,-150,.9],[-90,90,1.05],[110,80,1],[0,0,1.1]])coscia(c,W/2+a,Q*.6+b,112*k,r,.4+a*.004)}else{hamburger(c,W*.34,Q*.63,165,r,'pollo');patatine(c,W*.72,Q*.55,165,r);bibita(c,W*.8,Q*.76,150)}
 c.fillStyle='#fff';c.beginPath();c.roundRect(W/2-150,Q-130,300,86,43);c.fill();riga(c,['190 CR','110 CR','70 CR','140 CR'][n%4],W/2,Q-86,50,'#c8102e',270,'center',900)})
