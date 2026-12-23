// Sexy Disco Club, fuori: palazzo Art Déco di pietra chiara con torre tonda, fasce e alette al neon, oblò, balcone, tettoia di cristallo, tappeto rosso e fari in cielo. Misure in disco.js; dentro: discosala.js.
import * as T from 'three'
import {luogo,piano,steso} from './luogo.js'
import {qui,scatole,parete,mostra,H} from './locali.js'
import {foto} from './superfici.js'
import {std,tex,rb,bx,cy,pl,tiled,dice,pane} from './cantiere.js'
import {corredo,stampi} from './corredi.js'
import {salaDisco} from './discosala.js'
import * as A from './arredodisco.js'
import * as N from './neondisco.js'
import * as U from './disco.js'
import travertinoUrl from './assets/astra/travertino.jpg'
import marmoUrl from './assets/astra/granito.jpg'
import blocchiUrl from './assets/astra/blocchi.jpg'
import cementoUrl from './assets/astra/cemento.jpg'
const {DISCO,FR,RE,XL,XR,ALTO,TORRE,PORTA,COLONNE,TAPPETO,PALETTI,LEGGIO,ZF,HA,HB}=U,PI=Math.PI,P3=[3,3],P2=[2,2]
const VSX=[-19.8,-15.1,-10.4],VDX=[10.6,15,19.4,23.9],TRA=4.75,ALETTE=[-22.4,-17.5,-12.8,-8.5,8.5,12.8,17.2,21.6]
/** quello che si intravede dai vetri: luci calde e viola, sagome */
const dietro=()=>tex(1024,512,(c,W,Q)=>{const r=dice(23),g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'#2a0a24');g.addColorStop(.5,'#5a1030');g.addColorStop(1,'#1c0710');c.fillStyle=g;c.fillRect(0,0,W,Q);for(let i=0;i<90;i++){const x=r()*W,y=r()*Q*.8,R=8+r()*60,k=['255,70,120,','190,80,255,','255,170,90,','255,60,60,'][r()*4|0],q=c.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,'rgba('+k+(.2+r()*.5)+')');q.addColorStop(1,'rgba('+k+'0)');c.fillStyle=q;c.fillRect(x-R,y-R,2*R,2*R)}c.fillStyle='rgba(10,3,8,.86)';for(let i=0;i<20;i++){const x=(i+.2+r()*.6)*W/20,h=150+r()*60;c.beginPath();c.ellipse(x,Q-h,15,19,0,0,7);c.fill();c.beginPath();c.moveTo(x-34,Q);c.quadraticCurveTo(x-34,Q-h+26,x,Q-h+20);c.quadraticCurveTo(x+34,Q-h+26,x+34,Q);c.fill()}},1)
const raggio=()=>tex(4,256,(c,W,Q)=>{const g=c.createLinearGradient(0,0,0,Q);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,.9)');c.fillStyle=g;c.fillRect(0,0,W,Q)})
const tondo=()=>tex(128,128,(c,W)=>{const g=c.createRadialGradient(W/2,W/2,0,W/2,W/2,W/2);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.36)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,W)})
function club(K){
 const {e,t,lit}=K,X=scatole(e),D=corredo(K,{...A,LUCI:['striscia','viola','lente','bulbo']},.8,1.15),L=corredo(K,{...N,LUCI:['rosa','viola','corallo','ambra','bulbo','vetro','soffitto','grande','piccola','vip']},.55,1.2),fuori=stampi(K,{zona:()=>'esterno'}),a=(f,x,y,z,g=0,...o)=>fuori.arreda(null,f,D,x,y,z,g,...o),n=(f,x,y,z,g=0,...o)=>K.arreda(e,f,L,x,y,z,g,...o)
 const M={pietra:std(0xe6d6bd,.78,0,{map:foto(travertinoUrl)}),marmo:std(0x37323a,.16,.12,{map:foto(marmoUrl)}),bronzo:std(0x7a5a34,.34,.82),ottone:D.ottone,nero:std(0x141216,.4,.4),vetro:pane(0xb9a6b4,.16),dietro:lit(std(0x000000,.6,0,{map:dietro(),emissive:0xffffff,emissiveMap:dietro()}),.35,1.15),oblo:lit(std(0x3a2410,.4,0,{emissive:0xffb060,emissiveIntensity:1}),.7,2.1),
  lastre:std(0x77717a,.42,.06,{map:foto(blocchiUrl),...steso(1)}),asfalto:std(0x4a4a4e,.9,0,{map:foto(cementoUrl),...steso(1)}),bianco:std(0xd8d6d0,.8,0,steso(2)),rosso:std(0x9c0d18,.95,0,steso(3)),tetto:std(0x4b474a,.95,0,{map:foto(cementoUrl)}),foglia:std(0x2f5a2c,.7,0,{side:T.DoubleSide}),vaso:std(0x1d1a20,.4,.2),leggio:lit(std(0xffe6bd,.5,0,{emissive:0xffd08a,emissiveIntensity:1}),.6,1.5)}
 // ---- facciata: zoccolo di marmo nero con le vetrine, sopra pietra ----
 const F=qui(e,0,0,FR),vt=[...VSX,...VDX].map(x=>[x,.62,3.5,3.35]),porta=[0,0,PORTA,3.35],su=[...VSX.map(x=>[x,5.95,2.7,2.55]),...VDX.map(x=>[x,5.65,2.5,2.75])]
 F(M.marmo,parete(XL,XR,0,TRA,[...vt,porta],.55,P3),0,0,0);F(M.pietra,parete(XL,XR,TRA,ALTO,su,.5,P3),0,0,0)
 for(const [x,y,w,h] of [...vt,...su]){const g=y>5;F(M.dietro,(q=>{const u=q.attributes.uv,o=Math.abs(x*.137)%1;for(let k=0;k<4;k++)u.setXY(k,o+u.getX(k)*w/7,u.getY(k)*(g?.8:1));return q})(pl(w,h)),x,y+h/2,-.5);F(M.vetro,pl(w,h),x,y+h/2,-.16);for(const s of [-1,0,1])F(M.bronzo,bx(.07,h,.1),x+s*(w/2-.035),y+h/2,-.14);for(const q of [.035,h*.74,h-.035])F(M.bronzo,bx(w,.07,.1),x,y+q,-.14);F(M.bronzo,mostra([x,y,w,h],.09,.05,P2),0,0,0)}
 F(M.marmo,tiled(XR-XL,.5,.14,P3),(XL+XR)/2,.25,.05);for(const y of [.52,TRA-.35])for(const [p,q] of [[XL,-PORTA/2-.3],[PORTA/2+.3,XR]])F(M.ottone,bx(q-p,.035,.03),(p+q)/2,y,.12)
 for(const x of [-22.2,-17.45,-12.75,-8.2,8.3,12.8,17.2,21.65,26.4]){F(M.marmo,tiled(.62,TRA-.1,.18,P3),x,(TRA-.1)/2,.06);a(A.applique,x,2.75,FR+.16)}
 // porta di ottone con sopraluce a raggiera
 F(M.ottone,mostra(porta,.16,.12,P2),0,0,0);F(M.dietro,pl(PORTA,.35),0,3.17,-.3);K.porta({x:0,z:FR-.12,w:PORTA-.1,h:2.96,m:M.ottone,oro:D.oro,raggio:3.2})
 // ---- fasce: pensilina con neon rosa, marcapiano corallo, coronamento viola, alette, oblò ----
 for(const [p,q] of [[XL-.15,-7.2],[7.2,XR+.15]]){const c=(p+q)/2,w=q-p;F(M.bronzo,rb(w,.34,.95,.05),c,TRA+.1,.45);F(L.soffitto,pl(w-.2,.7),c,TRA-.075,.48,0,H);for(const y of [TRA+.02,TRA+.2])n(N.tubo,0,y,FR+.95,0,L.rosa,[[p+.1,0,0],[q-.1,0,0]],.032)
  F(M.pietra,rb(w,.42,.5,.06),c,9.05,.2);for(const y of [8.95,9.16])n(N.tubo,0,y,FR+.48,0,L.corallo,[[p+.1,0,0],[q-.1,0,0]],.032)
  F(M.pietra,rb(w+.1,.36,.7,.08),c,ALTO+.05,.05);F(M.pietra,rb(w,.5,.45,.06),c,ALTO+.45,-.1);n(N.tubo,0,ALTO+.02,FR+.44,0,L.viola,[[p+.1,0,0],[q-.1,0,0]],.034)}
 for(const x of ALETTE){F(M.pietra,rb(.62,4.3,.55,.07),x,11,.22);F(M.pietra,rb(.4,.5,.45,.07),x,13.3,.2);for(const s of [-1,1])n(N.tubo,x+s*.14,0,FR+.53,0,L.rosa,[[0,9.4,0],[0,12.95,0]],.03)}
 for(const x of [-19.95,-15.15,-10.65,10.65,15,19.4]){F(M.ottone,new T.TorusGeometry(.62,.085,10,40),x,10.4,.06);F(M.ottone,new T.TorusGeometry(.5,.03,8,36),x,10.4,.09);F(M.oblo,new T.CircleGeometry(.58,36),x,10.4,.045);for(const g of [0,H])F(M.bronzo,bx(1.12,.03,.03),x,10.4,.07,0,0,g)}
 // angolo di destra: tre alette a gradoni
 for(let k=0;k<3;k++){const x=24.2+k*1.25,h=15-k*1.05;F(M.pietra,rb(.8,h-5,1.1-k*.2,.1),x,5+(h-5)/2,.35);for(const s of [-1,1])n(N.tubo,x+s*.2,0,FR+.95-k*.1,0,k%2?L.viola:L.rosa,[[0,5.4,0],[0,h-.3,0]],.034)}
 // ---- balcone con palme, ringhiera di vetro e insegna luminosa ----
 {const x0=8.7,x1=23.4,z=1.55;F(M.pietra,rb(x1-x0,.24,z,.05),(x0+x1)/2,5.42,z/2);F(M.ottone,bx(x1-x0,.05,.06),(x0+x1)/2,6.6,z-.08);F(D.vetro,pl(x1-x0,.95),(x0+x1)/2,6.06,z-.08);for(let k=0;k<=9;k++)F(M.ottone,cy(.022,.026,1.06,10),x0+(x1-x0)*k/9,6.07,z-.08);for(const x of [x0,x1]){F(M.ottone,bx(.05,.05,z),x,6.6,z/2);F(D.vetro,pl(z,.95),x,6.06,z/2,H)}
  n(N.marquise,16.05,6.05,FR+z+.22,0,'STASERA: DJ MAREA • CABARET E DISCO DANCE • VIP LOUNGE');const r=dice(8),fo=new T.PlaneGeometry(.085,1.5,1,6);{const p=fo.attributes.position;for(let k=0;k<p.count;k++){const v=p.getY(k)/1.5+.5;p.setXYZ(k,p.getX(k)*(1.15-v)*1.1,v*1.25-.35*v*v,v*v*.75)}fo.computeVertexNormals()}
  for(const x of [12.8,17.2,21.65]){F(M.vaso,cy(.3,.22,.5,20),x,5.8,.7);for(let k=0;k<22;k++)F(M.foglia,fo,x,5.95+r()*.35,.7,k*2.4,-.1-r()*.4)}for(const x of [12.8,17.2,21.65])a(A.applique,x,7.4,FR+.05)}
 // ---- torre tonda a gradoni con le alette, insegna, tettoia ----
 const [tz,R,b0,b1]=TORRE,giro=(r,y0,y1,q=PI)=>{const g=new T.CylinderGeometry(r,r,y1-y0,64,1,true,-q,2*q),u=g.attributes.uv,m=M.pietra;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*2*q*r/3,u.getY(k)*(y1-y0)/3);e(m,g,0,(y0+y1)/2,tz)},piatto=(r,y,giu)=>e(giu?L.soffitto:M.pietra,new T.CircleGeometry(r,64).rotateX(giu?H:-H),0,y,tz),anello=(r,y,m)=>{const P=[];for(let k=0;k<=40;k++){const g=-PI*.62+k*PI*1.24/40;P.push([Math.sin(g)*r,0,Math.cos(g)*r])}n(N.tubo,0,y,tz,0,m,P,.036)},cinta=(r,y,h)=>e(M.pietra,new T.CylinderGeometry(r,r,h,64),0,y,tz)
 // sotto il tetto la torre esiste solo davanti alla facciata: dietro c'è la sala
 {const q=Math.acos((FR-tz)/(R+.22))-.01,s=new T.Shape();s.absarc(0,0,R+.22,H-q,H+q);e(L.soffitto,new T.ShapeGeometry(s,40).rotateX(H),0,b0,tz);giro(R,b0,ALTO+.3,q);giro(R+.22,b0,b0+.4,q);giro(R,ALTO+.1,13.4)}cinta(R+.25,13.45,.45);piatto(R+.25,13.68);giro(6.5,13.6,14.9);cinta(6.72,14.95,.4);piatto(6.72,15.15);giro(5,15,16.2);cinta(5.2,16.25,.36);piatto(5.2,16.43)
 anello(R+.32,13.32,L.rosa);anello(R+.32,13.58,L.viola);anello(6.8,14.95,L.rosa);anello(5.28,16.25,L.viola)
 for(const [x,h] of [[-3.6,17.6],[-1.8,19.2],[0,20.6],[1.8,19.2],[3.6,17.6]]){const z=tz+Math.sqrt(R*R-x*x)-.35;e(M.pietra,rb(.95,h-6.4,1,.1),x,6.4+(h-6.4)/2,z);for(const s of [-1,1])n(N.tubo,x+s*.26,0,z+.55,0,x?L.viola:L.rosa,[[0,14.6,0],[0,h-.3,0]],.036)}
 n(N.insegna,0,10.75,FR+3.75);X(M.bronzo,-4.2,4.2,8,13,FR+3,FR+3.6)
 for(const [x,z] of COLONNE){e(M.marmo,tiled(1.7,b0,2.2,P3),x,b0/2,z);for(const y of [.12,b0-.75])e(M.ottone,rb(1.8,.16,2.3,.02),x,y,z);a(A.applique,x,2.7,z+1.11);a(A.applique,x-Math.sign(x)*.86,2.7,z,-Math.sign(x)*H)}
 X(M.bronzo,-5.6,5.6,4.3,b0,FR,FR+2.2);e(L.soffitto,pl(9.4,2),0,4.29,FR+1.05,0,H);n(N.pensilina,0,0,FR+2);for(let k=0;k<4;k++)for(const s of [-1,1]){e(L.bulbo,new T.SphereGeometry(.06,10,8),s*(.9+k*1),4.26,FR+1)}
 // ---- fianchi, retro, tetto ----
 for(const [Q,p,q] of [[qui(e,XL,0,0,-H),RE,FR],[qui(e,XR,0,0,H),-FR,-RE],[qui(e,0,0,RE,PI),-XR,-XL]]){Q(M.pietra,parete(p,q,TRA,ALTO+.6,[],.3,P3),0,0,0);Q(M.marmo,parete(p,q,0,TRA,[],.3,P3),0,0,0);const c=(p+q)/2,w=q-p;Q(M.pietra,rb(w,.36,.4,.06),c,9.05,.1);Q(M.pietra,rb(w,.36,.5,.06),c,ALTO+.4,.1);Q(M.bronzo,rb(w,.2,.3,.03),c,TRA+.05,.1)
  const m=Math.round(w/4.6);for(let k=0;k<m;k++){const x=p+(k+.5)*w/m,v=[x,5.95,2.2,2.4];Q(M.dietro,pl(2.2,2.4),x,7.15,.012);Q(M.bronzo,mostra(v,.1,.07,P2),0,0,0);for(const s of [-.5,.5])Q(M.bronzo,bx(.05,2.4,.05),x+s*.75,7.15,.03);Q(M.ottone,new T.TorusGeometry(.5,.07,8,32),x,10.4,.05);Q(M.oblo,new T.CircleGeometry(.47,28),x,10.4,.03)}
  for(const [y,k] of [[TRA+.05,L.rosa],[9.05,L.corallo]]){const s=qui(e,0,0,0),g=Q;n((P,LL)=>N.tubo((mm,gg,x,yy,z,...o)=>g(mm,gg,x,yy,z,...o),LL,k,[[p+.2,y,.32],[q-.2,y,.32]],.03),0,0,0)}}
 {const Q=qui(e,0,0,RE,PI);Q(M.nero,rb(2.2,2.5,.1,.02),-6,1.25,.05);Q(M.nero,rb(1.3,2.3,.1,.02),6,1.15,.05);for(const x of [-6,6])Q(L.ambra,bx(.5,.06,.1),x,2.8,.1);const r=dice(3);for(let k=0;k<4;k++)Q(M.nero,rb(1.1,1.1,.75,.05),12+k*1.35,.56,.7+r()*.1)}
 e(M.tetto,piano([[XL,XR,RE,FR]],ALTO+.12,[4,4]));for(const [x,z,w,h,d] of [[-14,-8,3.4,1.6,2.2],[-8.6,-12,2.4,1.5,2.4],[8,-14,3.6,1.8,2.4],[16,-6,4.2,2.6,3.4]]){e(M.nero,rb(w,h,d,.06),x,ALTO+.12+h/2,z);for(const s of [-.25,.25])e(M.bronzo,cy(.42,.42,.06,22),x+s*w,ALTO+.15+h,z)}
 // ---- cortile, tappeto, cordoni, leggio, parcheggio ----
 t(M.lastre,piano([[-24.5,44.4,FR-.2,44.4],[XR-.1,44.4,-44.4,FR-.2]],.004,[3.6,3.6]));t(M.asfalto,piano([[-44.4,XL+.1,-44.4,FR-.2],[-44.4,-24.5,FR-.2,44.4],[XL+.1,XR-.1,-44.4,RE+.1]],.004,[6,6]));for(const [p,q] of DISCO.gates)t(M.asfalto,piano([[p,q,44.2,49.98]],-.04,[6,6]))
 for(let k=0;k<=5;k++)t(M.bianco,piano([[-38.4,-32.8,-10.6+k*5.3-.06,-10.6+k*5.3+.06]],.012));t(M.bianco,piano([[-38.5,-38.38,-10.6,15.9]],.012));t(M.rosso,piano([TAPPETO],.016));for(const s of [-1,1])t(D.oro,piano([[s*1.5-.03,s*1.5+.03,TAPPETO[2],TAPPETO[3]]],.02))
 for(const [x,z] of PALETTI)a(A.paletto,x,0,z);for(const s of [-1,1])for(const z of [25.9,28.5,31.1])a(A.cordone,s*2.2,0,z,H,2.5);for(const x of [6.1,8.7,11.3])a(A.cordone,x,0,29.9,0,2.5)
 {const [x,z]=LEGGIO,P=qui(e,x,0,z);P(M.nero,rb(.62,1.12,.42,.03),0,.56,0);P(M.leggio,pl(.48,.86),0,.56,.215);P(M.ottone,rb(.7,.05,.5,.02),0,1.14,0);P(M.nero,rb(.34,.02,.24,.01),0,1.18,-.02);P(M.bianco,pl(.26,.18).rotateX(-H),0,1.192,-.02)}
 // ---- di notte: chiazze di luce a terra, fari in cielo ----
 {const tm=tondo(),A0=(col)=>{const m=new T.MeshBasicMaterial({color:col,map:tm,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false});return m},L0=[];for(const [col,x,z,w,h,o] of [[0xffa860,0,27.5,19,15,.42],[0xff2a80,16.5,26,30,13,.3],[0xff2a80,-15.5,26,24,13,.3],[0x7a3cff,2,33,44,20,.16]]){const u=new T.Mesh(pl(w,h).rotateX(-H),A0(col));u.position.set(x,.28+.03+L0.length*.004,z);u.userData.noAO=true;u.renderOrder=2;K.vivo(u,'esterno');L0.push([u,o])}
  for(const [col,x,y,w,h,o] of [[0xff3a70,-15.3,10.2,18,7,.22],[0xff3a70,16.5,10.2,20,7,.22],[0xffa050,16,7,17,5,.16]]){const u=new T.Mesh(pl(w,h),A0(col));u.position.set(x,.28+y,FR+.03);u.userData.noAO=true;K.vivo(u,'esterno');L0.push([u,o])}
  const mr=new T.MeshBasicMaterial({color:0xbfd2ff,map:raggio(),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),G=new T.CylinderGeometry(3.4,.35,70,20,1,true).translate(0,35,0),fa=[[-18,14,.5],[6,-4,-.3],[21,12,-.6]].map(([x,z,k])=>{e(M.nero,cy(.5,.6,.9,18),x,ALTO+.55,z);const u=new T.Mesh(G,mr);u.position.set(x,.28+ALTO+.9,z);u.userData.noAO=true;u.frustumCulled=false;K.vivo(u,'esterno');return [u,k]});let era=-1
  K.passo((time,dt,d,s,notte=0)=>{const k=notte;if(Math.abs(k-era)>.01){era=k;for(const [u,o] of L0){u.material.opacity=o*k;u.visible=k>.03}mr.opacity=.2*k;for(const [u] of fa)u.visible=k>.05}for(const [i,[u,q]] of fa.entries())u.rotation.set(.34*Math.sin(time*.23+i*2.1),0,q+.3*Math.sin(time*.19+i*1.3))})}
 fuori.chiudi()
 salaDisco(K,D,L)
}
export const discoIn=luogo(DISCO,club,{dentro:130,fuori:1100,cielo:.05,luce:.5,auto:U.SOSTED,buio:[[0,1.7,FR-.6,PORTA,3.3]]})
