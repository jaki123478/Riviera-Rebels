// Interno di RIVA MARKET: ortofrutta, corsie, frigoriferi, banchi serviti, casse, controsoffitto bianco con le strisce di luce. Misure in mercato.js, arredi in scaffali.js.
import * as T from 'three'
import {std,tex,rb,bx,cy,pl,tiled,dice,grit,pane,polished,yard} from './cantiere.js'
import {M,MERCATO,ISOLE,ORTO,CORSIE,GONDOLE,TESTATE,LATTE,FREEZER,PARETE,BANCHI,ZB,CASSE,ZC,AUTO,ZA,COLONNINE,CARRELLI,CESTINI} from './mercato.js'
import {Y,H,qui,scatole,condotto,riga,alone} from './locali.js'
import {foto} from './superfici.js'
import {inGiro} from './giro.js'
import * as SC from './scaffali.js'
import cementoUrl from './assets/astra/cemento.jpg'
import legnoUrl from './assets/city/legno_d.jpg'
const IN='interno',PI=Math.PI,TOP=M.alto,FI=M.fondo
/** raccoglie i pezzi di un arredo e ne fa copie leggere: posti = [X,Z,giro] */
export function serie(nome,fai,posti,mat){
 const pezzi=[],out=[],m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),uno=new T.Vector3(1,1,1);fai((m,g)=>pezzi.push([m,g]),mat)
 for(const [m,g] of pezzi){const o=new T.InstancedMesh(g,m,posti.length);o.name=nome;posti.forEach(([x,z,a=0,y=0],k)=>o.setMatrixAt(k,m4.compose(new T.Vector3(x,Y+y,z),q.setFromEuler(e.set(0,a,0)),uno)));o.computeBoundingSphere();o.receiveShadow=!m.transparent;if(m.transparent)o.userData.noAO=true;out.push(o)}
 return out
}
/** piastrelle di gres 60 x 60 grigio caldo: quattro lastre con toni appena diversi */
const gres=()=>tex(1024,1024,(c,W)=>{const r=dice(17);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=.97+r()*.06;c.fillStyle='rgb('+[196,192,184].map(v=>Math.round(v*k)).join()+')';c.fillRect(i*512,j*512,512,512);c.save();c.beginPath();c.rect(i*512,j*512,512,512);c.clip();for(let n=0;n<34;n++){const x=i*512+r()*512,y=j*512+r()*512,R=40+r()*150,g=c.createRadialGradient(x,y,0,x,y,R),t=r()<.5?'255,252,244,':'120,112,100,';g.addColorStop(0,'rgba('+t+r()*.1+')');g.addColorStop(1,'rgba('+t+'0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)}c.restore()}grit(c,W,W,26000,.05,2);c.fillStyle='#8f8a81';for(const k of [0,510,1022]){c.fillRect(k,0,3,W);c.fillRect(0,k,W,3)}},1)
/** controsoffitto a quadrotti con le guide */
const quadrotti=()=>tex(512,512,(c,W)=>{const r=dice(8);c.fillStyle='#e9e7e2';c.fillRect(0,0,W,W);for(let j=0;j<2;j++)for(let i=0;i<2;i++){c.fillStyle='rgba('+(r()<.5?'255,255,255,':'196,192,186,')+r()*.3+')';c.fillRect(i*256,j*256,256,256)}for(let i=0;i<5200;i++){c.fillStyle='rgba(120,116,110,'+r()*.22+')';c.fillRect(r()*W,r()*W,1.6,1.6)}for(const k of [0,256]){c.fillStyle='#c9c6c0';c.fillRect(k-6,0,12,W);c.fillRect(0,k-6,W,12);c.fillStyle='rgba(90,86,80,.55)';c.fillRect(k-7,0,1.6,W);c.fillRect(k+6,0,1.6,W);c.fillRect(0,k-7,W,1.6);c.fillRect(0,k+6,W,1.6)}},1)
/** piastrelline bianche lucide dietro ai banchi */
const mattonelle=()=>tex(512,512,(c,W)=>{const r=dice(4);c.fillStyle='#c9c5bd';c.fillRect(0,0,W,W);for(let j=0;j<8;j++)for(let i=-1;i<5;i++){const k=.95+r()*.05;c.fillStyle='rgb('+[240,238,232].map(v=>Math.round(v*k)).join()+')';c.fillRect((i+(j%2)*.5)*128+2,j*64+2,124,60)}},1)
/** fascia color crema con i nomi dei reparti: [testo, centro in metri] */
const fascia=(L,h,nomi)=>tex(Math.min(4096,Math.round(L*120)),Math.round(h*120),(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#f6f1e6');g.addColorStop(1,'#ebe4d5');c.fillStyle=g;c.fillRect(0,0,W,Q);c.letterSpacing='3px';for(const [t,x] of nomi)riga(c,t,x/L*W,Q*.53,Q*.54,'#4a3a30',W,'center',800);c.fillStyle='#c0894f';c.fillRect(0,Q-7,W,7)})
export function salaMercato(B,G){
 const {put,lit}=B,i=(m,g,x,y,z,...q)=>put(IN,m,g,x,Y+y,z,...q),X=scatole(i)
 const S={gres:polished(std(0xe2ded6,.34,0,{map:gres()}),.5),soff:std(0xffffff,.95,0,{map:quadrotti(),emissive:0xffffff,emissiveMap:quadrotti(),emissiveIntensity:.34}),muro:std(0xb3aba0,.9),alto:std(0x8a8177,.92),matt:std(0xf4f2ec,.22,0,{map:mattonelle()}),legno:std(0xe6c9a4,.6,0,{map:foto(legnoUrl)}),nero:std(0x202326,.5,.3),grigio:std(0x8c9093,.45,.4),acciaio:std(0xb9bdc0,.28,.9),spirale:std(0xb4b8bb,.36,.85),cem:std(0xb9b4ab,.85,0,{map:foto(cementoUrl)}),bianco:std(0xf2f1ed,.5),vetro:pane(0xb7c4c6,.1),carta:std(0xf4f3ef,.8),gomma:std(0x26282a,.8),marrone:std(0x5a4332,.7),rosso:std(0xb3201c,.5),
  led:lit(std(0xffffff,.4,0,{emissive:0xf6f8ff}),2.4,3),caldo:lit(std(0xffffff,.4,0,{emissive:0xffd9a4}),2,2.8),verde:lit(std(0x0a2010,.4,0,{emissive:0x35e070}),1.2,1.4)}
 S.spirale.userData.lustro=1.5;S.acciaio.userData.lustro=1.4
 const W=M.x1-M.x0,L=4-FI
 // ---- pavimento, soffitto, muri, fasce dei reparti ----
 const piano=(x0,x1,z0,z1,per)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<4;k++)u.setXY(k,(p.getX(k)+(x0+x1)/2)/per,(p.getZ(k)+(z0+z1)/2)/per);g.translate((x0+x1)/2,Y+.004,(z0+z1)/2);return g}
 S.pavimenti=[new T.Mesh(piano(M.x0,M.x1,FI,4,1.2),S.gres)];S.pavimenti[0].userData.dentro=1
 {const g=pl(W,L).rotateX(H),u=g.attributes.uv,p=g.attributes.position;for(let k=0;k<4;k++)u.setXY(k,p.getX(k)/1.2,p.getZ(k)/1.2);i(S.soff,g,0,TOP,(4+FI)/2)}
 X(S.muro,-17.25,-17,0,3,FI,3.9);X(S.muro,17,17.25,0,3,FI,3.9);X(S.alto,-17.25,-17,3.6,TOP+.1,FI,3.9);X(S.alto,17,17.25,3.6,TOP+.1,FI,3.9);X(S.alto,-17,17,3.6,TOP+.1,FI-.2,FI)
 X(S.matt,-9.2,13.4,0,3,FI-.2,FI,[1.28,.64]);X(S.legno,-17,-9.2,0,3,FI-.2,FI+.02,[2.4,1.6]);X(S.muro,13.4,17,0,3,FI-.2,FI);X(S.nero,-17,-16.98,0,.12,FI,3.8);X(S.nero,16.98,17,0,.12,FI,3.8)
 const banda=(L,nomi,x,z,a)=>{const h=.74,P=qui(i,x,3.27,z,a),m=lit(std(0xffffff,.7,0,{map:fascia(L,h,nomi),emissive:0xffffff,emissiveMap:null}),.0,.06);m.emissiveMap=m.map;P(S.bianco,bx(L,h,.2),0,0,-.1);P(m,pl(L,h),0,0,.004);P(S.nero,bx(L,.025,.22),0,h/2+.01,-.09);P(S.caldo,bx(L-.1,.012,.03),0,-h/2-.008,.02)}
 const cx=n=>17+n
 banda(W,[['PANETTERIA',cx(-13.2)],['MACELLERIA',cx(-5.5)],['PESCHERIA',cx(.7)],['GASTRONOMIA',cx(8)],['PRONTO CUOCI',cx(14.6)]],0,FI+.5,0)
 banda(L-.4,[['PARAFARMACIA',8.7],['BEVANDE',15]],-16.78,-9.1,H)
 banda(L-.4,[['LATTICINI E FORMAGGI',8.3],['BEVANDE',15.4]],16.78,-9.1,-H)
 // sopra la vetrata
 {const m=std(0xffffff,.7,0,{map:fascia(W,.9,[['GRAZIE E ARRIVEDERCI',26],['CASSE',14]])}),P=qui(i,0,3.95,3.72,PI);P(m,pl(W,.9),0,0,.02);P(S.bianco,bx(W,.9,.12),0,0,-.05)}
 // ---- pilastri di cemento ----
 for(const [x,z] of COLONNINE){X(S.cem,x-.29,x+.29,0,TOP,z-.29,z+.29,[2,2]);X(S.nero,x-.3,x+.3,0,.14,z-.3,z+.3)}
 // ---- strisce di luce appese, faretti, canali, condizionatori ----
 const striscia=(x0,z0,x1,z1,y=3.86)=>{const l=Math.hypot(x1-x0,z1-z0),a=Math.abs(x1-x0)>.1?0:H,P=qui(i,(x0+x1)/2,y,(z0+z1)/2,a);P(S.bianco,bx(l,.07,.075),0,0,0);P(S.led,bx(l-.02,.016,.06),0,-.042,0);const n=Math.max(1,Math.round(l/2.6));for(let k=0;k<=n;k++)P(S.grigio,cy(.004,.004,TOP-y,5),-l/2+.15+(l-.3)*k/n,(TOP-y)/2,0)}
 for(const x of [-2.8,.4,3.6,6.9,10.9,14.7])striscia(x,-4.8,x,-15);striscia(-16,-17.2,16,-17.2);striscia(-6,-3,16,-3);striscia(-16,2.4,16,2.4);striscia(-4.6,-.6,15.6,-.6);striscia(-14.4,-1.2,-14.4,-15.4)
 for(const x of [-12.6,-8.2]){striscia(x,-2.6,x,-14.4,3.8);for(let z=-3.2;z>-14;z-=1.9){const P=qui(i,x,3.62,z,0,0);P(S.bianco,cy(.05,.05,.17,18),x<-10?.12:-.12,-.04,0,0,0,x<-10?.5:-.5);P(S.caldo,cy(.04,.04,.01,16),x<-10?.165:-.165,-.118,0,0,0,x<-10?.5:-.5)}}
 for(let x=-15.6;x<13;x+=1.55){if(x>-9.4&&x<-8.6)continue;const P=qui(i,x,3.55,-19.5);P(S.nero,cy(.004,.004,.95,5),0,.48,0);P(S.nero,cy(.05,.16,.17,24),0,-.02,0);P(S.caldo,cy(.13,.13,.012,20),0,-.1,0)}
 condotto(i,S.spirale,[-16.6,4.12,-20.9],[16.6,4.12,-20.9],.26);condotto(i,S.spirale,[16.35,4.14,-20.6],[16.35,4.14,2],.24)
 // passerella dei cavi: due sponde e fondo forato
 {const x=-15.7;for(const s of [-1,1])X(S.spirale,x+s*.3-.012,x+s*.3+.012,4.08,4.2,FI+.8,3.5);for(let z=FI+1;z<3.4;z+=.22)X(S.spirale,x-.3,x+.3,4.085,4.1,z,z+.1);for(let z=FI+1.5;z<3.4;z+=2.2){X(S.grigio,x-.42,x+.42,4.03,4.075,z-.03,z+.03);for(const s of [-1,1])X(S.grigio,x+s*.4-.008,x+s*.4+.008,4.05,TOP,z-.008,z+.008)}for(const [u,m] of [[-.12,S.nero],[-.05,S.nero],[.04,S.rosso],[.12,S.nero]])i(m,cy(.022,.022,24,8).rotateX(H),x+u,4.125,-9)}
 for(const [x,z] of [[-4.6,-4.4],[8.9,-15.7],[-10.4,-15.8]]){const P=qui(i,x,4.12,z);P(S.grigio,rb(1.15,.3,1.15,.03),0,.08,0);P(S.bianco,rb(1.28,.05,1.28,.02),0,-.09,0);P(S.nero,bx(.6,.012,.6),0,-.115,0);for(let k=-3;k<=3;k++)P(S.grigio,bx(.58,.014,.012),0,-.122,k*.08);for(const s of [-1,1]){P(S.nero,bx(.9,.014,.05),0,-.117,s*.47);P(S.nero,bx(.05,.014,.9),s*.47,-.117,0)}}
 for(const [x,z] of [[-6,-9],[5,-3.6],[13,-14],[-13,1]]){i(S.bianco,cy(.07,.09,.05,20),x,TOP-.025,z);i(S.rosso,cy(.008,.008,.006,8),x+.03,TOP-.052,z)}for(const [x,z] of [[-2,1],[9,-5.2],[-9,-14.6],[14,-19]]){i(S.bianco,cy(.05,.06,.05,18),x,TOP-.03,z);i(S.nero,new T.SphereGeometry(.055,18,12),x,TOP-.06,z)}
 // uscite di sicurezza
 for(const [x,z,a] of [[-9.6,FI+.62,0],[M.porta,3.62,PI]]){const P=qui(i,x,3.02-(a?.1:-.0),z,a);const t=tex(320,160,(c,w,h)=>{c.fillStyle='#0c8a48';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=13;c.lineCap='round';c.lineJoin='round';c.beginPath();c.arc(104,38,12,0,7);c.fill();c.beginPath();c.moveTo(98,58);c.lineTo(88,92);c.lineTo(110,112);c.lineTo(104,140);c.moveTo(88,92);c.lineTo(66,112);c.lineTo(44,108);c.moveTo(97,62);c.lineTo(122,80);c.moveTo(97,62);c.lineTo(70,72);c.stroke();c.fillRect(170,22,70,118);c.beginPath();c.moveTo(262,80);c.lineTo(298,80);c.moveTo(284,64);c.lineTo(300,80);c.lineTo(284,96);c.stroke()});P(S.bianco,rb(.5,.26,.06,.01),0,0,0);P(lit(std(0x111111,.5,0,{emissive:0xffffff,emissiveMap:t}),1.3,1.5),pl(.46,.23),0,0,.032)}
 // ---- dietro ai banchi: pane, salumi, forno, piani di lavoro, porte del laboratorio ----
 const acc=(x,z,w,h=.9,d=.62)=>{const P=qui(i,x,0,z);P(S.acciaio,rb(w,.04,d,.008),0,h,0);P(S.acciaio,bx(w-.06,.02,d-.08),0,.24,0);for(const s of [-1,1])for(const q of [-1,1])P(S.acciaio,cy(.02,.02,h,10),s*(w/2-.05),h/2,q*(d/2-.06));P(S.acciaio,bx(w,.1,.015),0,h+.06,-d/2);return P}
 {const P=acc(-7.2,-21.6,2.4),Q=acc(-3.7,-21.6,2),R=acc(3.6,-21.6,2.6),U=acc(8.3,-21.6,3.4);acc(12.2,-21.6,1.7)
  for(const [f,x] of [[P,-.6],[U,.9]]){f(S.bianco,rb(.52,.14,.42,.03),x,1,0);f(S.acciaio,cy(.17,.17,.02,30).rotateZ(H),x+.12,1.2,.02);f(S.bianco,rb(.12,.34,.26,.04),x+.22,1.2,-.02);f(S.nero,cy(.02,.02,.1,10),x+.12,1.36,.16,0,.9)}
  for(const [f,x] of [[P,.5],[Q,-.4],[R,0],[U,-.8]]){f(S.bianco,rb(.34,.1,.34,.02),x,.98,.02);f(S.acciaio,rb(.32,.014,.28,.005),x,1.04,.02);f(S.nero,rb(.24,.14,.03,.01),x,1.16,-.14,0,-.2)}
  for(const [x,z] of [[-7.4,0],[-3.6,1],[8,0],[11.9,2]])for(let k=0;k<3;k++)i([S.carta,S.acciaio,S.marrone][(k+z)%3],k===1?cy(.1,.08,.12,18):rb(.3,.06,.2,.01),x-.5+k*.36,.93+(k===1?.06:.03),-21.6)}
 for(const [x,w,t] of [[-1.55,1.05,'LABORATORIO'],[14.6,1.8,'MAGAZZINO']]){const P=qui(i,x,0,FI+.02);P(S.grigio,bx(w+.16,2.36,.06),0,1.18,0);P(S.nero,bx(w,2.28,.05),0,1.14,.012);const n=w>1.2?2:1;for(let k=0;k<n;k++){const u=n>1?(k-.5)*w/2:0,l=w/n-.03;P(S.acciaio,rb(l,2.22,.04,.006),u,1.12,.03);P(S.vetro,cy(.17,.17,.01,30).rotateX(H),u,1.55,.055);P(S.nero,new T.TorusGeometry(.18,.02,8,32),u,1.55,.052);P(S.grigio,bx(l-.02,.3,.008),u,.3,.055)}P(std(0xffffff,.6,0,{map:tex(512,96,c=>{c.fillStyle='#2b2f32';c.fillRect(0,0,512,96);riga(c,t,256,50,46,'#f4efe4',480,'center',800)})}),pl(w,w*.1875),0,2.5,.04)}
 // forno a colonna acceso
 {const P=qui(i,-9.75,0,-21.45);P(S.acciaio,rb(.95,2,.9,.02),0,1.02,0);const f=tex(256,256,(c,w)=>{const g=c.createLinearGradient(0,0,0,w);g.addColorStop(0,'#ffb35a');g.addColorStop(1,'#8a3a10');c.fillStyle=g;c.fillRect(0,0,w,w);for(let k=0;k<5;k++){c.fillStyle='#3a1a08';c.fillRect(0,38+k*46,w,5);for(let j=0;j<6;j++){c.fillStyle='#d6913f';c.beginPath();c.ellipse(24+j*42,30+k*46,18,10,0,0,7);c.fill()}}}),m=lit(std(0x080604,.3,0,{emissive:0xffffff,emissiveMap:f}),.8,.9);for(const y of [.62,1.42]){P(S.nero,rb(.78,.66,.03,.01),-.06,y,.455);P(m,pl(.62,.5),-.06,y,.472);P(S.acciaio,cy(.014,.014,.56,10),.3,y,.51)}for(let k=0;k<4;k++)P(S.nero,cy(.025,.025,.02,14).rotateX(H),-.3+k*.14,1.86,.46);P(S.verde,bx(.12,.05,.004),.28,1.86,.452);P(S.acciaio,rb(1,.3,1,.03),0,2.2,0)}
 // paraschizzi e tagliere con prosciutti appesi: vedi serie sotto. Cancelletti tra un banco e l'altro
 for(const [x,w] of [[-16.5,.8],[-9.4,1.95],[-1.93,1.45],[3.4,1.5],[12.45,1.2]]){const P=qui(i,x,0,ZB-.1);P(S.nero,rb(w,.86,.06,.01),0,.5,0);P(S.acciaio,rb(w+.02,.04,.14,.01),0,.95,0)}X(S.nero,13.06,16.9,0,.12,-19.36,-19.3);for(let k=0;k<4;k++)i(S.acciaio,cy(.025,.025,.95,12),13.3+k*1.15,.48,-19.33);i(S.acciaio,cy(.022,.022,3.5,12).rotateZ(H),15.05,.94,-19.33)
 // ---- numeretti, casse: numeri accesi, separatori, barriere all'uscita ----
 for(const [x] of [[-2],[3.7]]){const P=qui(i,x,0,ZB+1.1);P(S.nero,cy(.17,.19,.03,24),0,.015,0);P(S.grigio,cy(.03,.03,1.2,14),0,.6,0);P(S.rosso,rb(.2,.24,.12,.05),0,1.28,0);P(S.carta,bx(.06,.09,.002),0,1.15,.07,0,.3)}
 const numero=(P,n,m,x,y,z)=>{const t=tex(256,256,c=>{c.fillStyle=m;c.fillRect(0,0,256,256);riga(c,n,128,136,170,'#fff',220,'center',900)}),l=lit(std(0x111111,.5,0,{emissive:0xffffff,emissiveMap:t}),1.1,1.3);P(S.nero,rb(.32,.32,.09,.02),x,y,z);for(const s of [0,1])P(l,pl(.28,.28),x,y,z+(s?-.047:.047),s*PI)}
 CASSE.forEach((x,n)=>{const P=qui(i,x,0,ZC);P(S.grigio,cy(.022,.022,1.75,12),.36,1.72,1.1);numero(P,n+1+'',n===1||n===2?'#2f8f4a':'#8a2a22',.36,2.68,1.1)
  // cassettiera del cassiere, sedia, espositore di caramelle
  const Q=qui(i,x+1.02,0,ZC+.35);if(n!==1&&n!==2){Q(S.nero,cy(.2,.2,.06,26),0,.62,0);Q(S.acciaio,cy(.025,.025,.6,12),0,.31,0);Q(S.nero,cy(.24,.26,.03,24),0,.02,0);Q(S.nero,rb(.05,.34,.36,.03),.2,.86,0)}
  const E=qui(i,x-.38,0,ZC-1.62,PI);E(S.nero,rb(.72,.03,.36,.006),0,.1,0);for(const s of [-1,1])E(S.grigio,bx(.02,1.1,.34),s*.35,.6,0);E(S.bianco,bx(.7,1.05,.015),0,.6,-.16);for(let k=0;k<4;k++){E(S.nero,rb(.7,.02,.32,.004),0,.24+k*.26,0,0,.12);for(let j=0;j<7;j++)E([S.rosso,G.oro,G.blu,G.verdino,S.bianco][(j+k*2)%5],rb(.075,.12,.05,.01),-.27+j*.09,.31+k*.26,.06,0,.12)}})
 AUTO.forEach((x,n)=>{const P=qui(i,x,0,ZA,PI);if(n)P(S.vetro,pl(.9,1.1).rotateY(H),.79,1.05,-.05)})
 {const P=qui(i,12.4,0,ZA+.42);P(S.nero,rb(6.6,1.1,.05,.01),0,.56,0);P(S.acciaio,cy(.02,.02,6.6,12).rotateZ(H),0,1.13,0);const Q=qui(i,8.7,0,-1);Q(S.nero,rb(.05,1.1,3.7,.01),0,.56,0);Q(S.acciaio,cy(.02,.02,3.7,12).rotateX(H),0,1.13,0)}
 {const P=qui(i,-5.1,0,0);for(const z of [2.4,.6,-1.2]){P(S.acciaio,cy(.03,.03,1.02,14),0,.51,z);P(S.acciaio,cy(.07,.07,.02,18),0,.01,z)}for(const y of [.5,.98])P(S.acciaio,cy(.022,.022,3.6,12).rotateX(H),0,y,.6)}
 for(const s of [-1,1]){const P=qui(i,M.porta+s*1.35,0,2.6);P(S.bianco,rb(.05,1.62,.62,.024),0,.82,0);P(S.nero,rb(.056,1.2,.36,.02),0,.9,0);P(S.vetro,pl(.3,1.1).rotateY(H),.032,.9,0);P(S.nero,rb(.13,.05,.7,.02),0,.025,0);P(S.verde,bx(.056,.02,.2),0,1.57,0)}
 // carrelli in fila tra due corrimano d'acciaio
 for(const x of [-16.3,-14]){const P=qui(i,x,0,1.5);for(const z of [-1.5,1.7]){P(S.acciaio,cy(.032,.032,1.05,16),0,.525,z);P(S.acciaio,cy(.08,.08,.02,20),0,.01,z)}for(const y of [.55,.97])P(S.acciaio,cy(.022,.022,3.2,12).rotateX(H),0,y,.1)}
 // tappeto d'ingresso, bacheca, estintori, cestone delle offerte
 X(S.gomma,M.porta-1.5,M.porta+1.5,.003,.014,1.2,3.75);for(let k=0;k<20;k++)X(S.nero,M.porta-1.45,M.porta+1.45,.012,.018,1.3+k*.12,1.34+k*.12)
 for(const [x,z,a] of [[-16.9,-1.9,H],[16.9,-2.2,-H],[-8.6,FI+.12,0]]){const P=qui(i,x,0,z,a);P(S.rosso,cy(.075,.075,.42,20),0,1.05,.12);P(S.rosso,new T.SphereGeometry(.075,18,10,0,7,0,H),0,1.26,.12);P(S.nero,cy(.02,.02,.08,10),0,1.35,.12);P(S.nero,cy(.012,.016,.3,8),.09,1.15,.14,0,0,.3)}
 {const t=tex(700,900,(c,w,h)=>{c.fillStyle='#f6f1e6';c.fillRect(0,0,w,h);c.fillStyle='#b3201c';c.fillRect(0,0,w,190);riga(c,'OFFERTE',w/2,72,96,'#fff',640,'center',900);riga(c,'della settimana',w/2,146,52,'#ffe9c0',600,'center',700,'italic');[['Pomodorini','16'],['Lasagne al forno','65'],['Cornetto','18'],['Acqua naturale','8']].forEach(([n,p],k)=>{const y=280+k*160;c.fillStyle=k%2?'#efe6d4':'#fff';c.fillRect(30,y-66,w-60,140);riga(c,n,60,y,46,'#3a2c22',360,'left',800);c.fillStyle='#ffd23e';c.beginPath();c.arc(w-130,y,62,0,7);c.fill();riga(c,p,w-130,y-6,64,'#b3201c',100,'center',900);riga(c,'CR',w-130,y+36,24,'#b3201c',80,'center',800)})}),m=std(0xffffff,.55,0,{map:t});for(const [x,z,a] of [[-6.6,-3.29,0],[3.6,-3.59,0],[11,-3.59,0],[-6.6,-15.29,0]])i(m,pl(.5,.643),x,1.75,z,a)}
 // ---- insegne sospese delle corsie ----
 const MM=SC.materiali();MM.vetro.userData.lustro=.6
 CORSIE.slice(0,3).forEach((x,k)=>{const f=qui(i,x+1.6,.36,-6.2);SC.insegna_corsia(f,MM,(k+1)+'  '+['PASTA · SUGHI','SUGHI · DOLCI','DOLCI · BEVANDE'][k]);const g=qui(i,x+1.6,.36,-13.9);SC.insegna_corsia(g,MM,(k+1)+'  '+['PASTA · SUGHI','SUGHI · DOLCI','DOLCI · BEVANDE'][k])});SC.insegna_corsia(qui(i,6.9,.36,-6.2),MM,'4  LATTICINI');SC.insegna_corsia(qui(i,10.9,.36,-6.2),MM,'5  SURGELATI')
 // ---- arredi in serie ----
 const O=S.merce=[],per=(nome,L,arg=3)=>{const V={};for(const p of L)(V[p[arg]||0]??=[]).push(p);for(const v in V)O.push(...serie(nome,(P,m)=>SC[nome](P,m,+v),V[v].map(([x,z,a])=>[x,z,a]),MM))}
 per('ortofrutta',ORTO);per('gondola',GONDOLE);per('testata',TESTATE);per('frigo_verticale',[...LATTE,...PARETE]);per('freezer_isola',FREEZER)
 for(const [n,f] of [['panetteria','panetteria'],['macelleria','macelleria'],['pescheria','pescheria'],['gastronomia','banco_freschi']])per(f,BANCHI[n].map(x=>[x,ZB,0]))
 per('cassa',CASSE.map(x=>[x,ZC,-H]));per('cassa_automatica',AUTO.map(x=>[x,ZA,PI]));per('carrello',CARRELLI);per('cestini',CESTINI.map(([x,z])=>[x,z,0]));per('bilancia',ISOLE.flatMap(([x,z])=>[[x-1.95,z+1.02,.2],[x+1.95,z-1.02,PI+.2]]))
 O.push(...serie('scaffale_pane',SC.scaffale_pane,[-15.9,-14.02,-12.14].map(x=>[x,-21.72,0]),MM),...serie('salumi',SC.salumi,[[6.6,-21.86,0,1.45],[8.5,-21.86,0,1.45],[-5.5,-21.86,0,1.45]],MM))
 X(S.nero,8.08,9.74,0,2.22,-12.86,-12.8)
 // ---- carrelli spinti dai clienti ----
 const mossi=[];{const pezzi=[];SC.carrello((m,g)=>pezzi.push([m,g]),MM);const sp=[];const A=(m,g,x,y,z,...q)=>sp.push([m,g,x,y,z,...q]);[[S.carta,.1,.2,.14,-.1,.1],[S.rosso,.12,.17,.1,.08,.14],[G.oro,.13,.24,.08,-.06,-.1],[G.blu,.09,.26,.09,.1,-.08],[G.verdino,.2,.09,.16,0,.02]].forEach(([m,w,h,d,x,z])=>A(m,rb(w,h,d,.01),x,.49+h/2,z))
  S.carrello=()=>{const g=new T.Group();for(const [m,q] of pezzi)g.add(new T.Mesh(q,m));for(const [m,q,x,y,z] of sp){const o=new T.Mesh(q,m);o.position.set(x,y,z);g.add(o)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}}
 /** sposta i carrelli davanti a chi li spinge; gruppo in coordinate di città */
 S.passo=gruppo=>{const L=(inGiro.super||[]).filter(q=>q.cosa==='carrello');L.forEach((q,k)=>{const c=mossi[k]??=(()=>{const g=S.carrello();gruppo.add(g);return g})();c.position.set(q.x+Math.sin(q.a)*.95,Y,q.z-Math.cos(q.a)*.95);c.rotation.y=PI-q.a})}
 return S
}
