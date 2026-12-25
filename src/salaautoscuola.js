// Autoscuola Etruria: facciata al piano terra (insegna, vetrine, porta, travertino), stalli blu, aula di teoria e segreteria. Misure in autoscuola.js, arredi in arredoscuola.js, carte in carteautoscuola.js, persone in lezione.js.
import * as T from 'three'
import {luogo,piano,steso} from './luogo.js'
import {qui,scatole,parete,mostra,H} from './locali.js'
import {foto} from './superfici.js'
import {std,tex,rb,bx,cy,pl,dice,pane} from './cantiere.js'
import {corredo} from './corredi.js'
import {insegne,INSEGNA,adesivi,ADESIVI,diapositive,tavole,pezzo,carta,segnotondo} from './carteautoscuola.js'
import * as O from './arredoscuola.js'
import {AUTOSCUOLA,A,VANI,BANCHI,DIETRO,COMPUTER,CATTEDRA,LAVAGNA,BANCONE,STALLI,CARTELLO} from './autoscuola.js'
import {AULA} from './lezione.js'
import travertinoUrl from './assets/astra/travertino.jpg'
const PI=Math.PI,P3=[3,3]
/** cotto beige-rosa posato in diagonale: 4 piastrelle per lato della trama */
const cotto=()=>tex(1024,1024,(c,W)=>{const r=dice(17),s=W/4,d=s/2,g=5;c.fillStyle='#8d7768';c.fillRect(0,0,W,W);for(let j=0;j<=8;j++)for(let i=0;i<=8;i++){if((i+j)%2)continue;const x=i*d,y=j*d,n=((i%8)*7+(j%8)*13)%11/11,k=.93+n*.12;for(const [X,Y] of [[x,y]]){c.beginPath();c.moveTo(X,Y-d+g);c.lineTo(X+d-g,Y);c.lineTo(X,Y+d-g);c.lineTo(X-d+g,Y);c.closePath();const G=c.createLinearGradient(X-d,Y-d,X+d,Y+d);G.addColorStop(0,`rgb(${206*k|0},${172*k|0},${150*k|0})`);G.addColorStop(1,`rgb(${192*k|0},${156*k|0},${134*k|0})`);c.fillStyle=G;c.fill()}}
 for(let i=0;i<5200;i++){c.fillStyle='rgba('+(r()<.55?'112,78,60,':'255,238,222,')+r()*.12+')';c.beginPath();c.arc(r()*W,r()*W,.6+r()*3,0,7);c.fill()}},1)
function scuola(K){
 const {e,i,t}=K,F=std(0xffffff,.78,0,{map:tavole()}),M=corredo(K,{materiali:()=>O.materiali(F),LUCI:O.LUCI},1,1.05),ins=insegne(),a=(f,x,y,z,g=0,...o)=>K.arreda(i,f,M,x,y,z,g,...o),X=scatole(i)
 const C={travertino:std(0xe6d9c2,.72,0,{map:foto(travertinoUrl)}),telaio:std(0x2c3034,.42,.55),bruno:std(0x4a3021,.5,.25),grigio:std(0x8e9291,.6,.15),cavo:std(0x25262a,.7),bianco:std(0xf1f0ec,.6),crema:std(0xeadfc6,.92),panna:std(0xf0e9da,.8),soffitto:std(0xf4f2ec,.95,0,{emissive:0xf6f1e6,emissiveIntensity:.3}),battiscopa:std(0xa98a74,.6),vetro:pane(0xb9c8cc,.07),nero:std(0x141517,.4,.3),ottone:std(0xb8924e,.28,.9),blu:std(0x2a62c4,.8,0,steso(2)),lamiera:std(0x9ea3a6,.45,.7),pavimento:std(0xffffff,.34,.02,{map:cotto()})}
 const lucente=K.lit(std(0xffffff,.45,0,{map:ins,emissive:0xffffff,emissiveMap:ins,emissiveIntensity:.25}),.22,1.05),AD=std(0xffffff,.6,0,{map:adesivi(),transparent:true,side:T.DoubleSide,depthWrite:false,alphaTest:.04}),{x0,x1,z0,z1,faccia,alto,tram,varco}=A,E=qui(e,0,0,faccia)
 // ================= facciata =================
 const [va,vp,vb]=VANI,B=.28
 for(const v of VANI){E(C.travertino,mostra(v,B,.055,P3),0,0,0);const [x,y,w,h]=v;if(y){E(C.travertino,rb(w+2*B+.1,.07,.34,.012),x,y-.015,.02);E(C.travertino,bx(w,.06,.42),x,y-.02,-.2)}else E(C.travertino,bx(w,.05,.46),x,.012,-.2)
  for(const s of [-1,1])E(C.bianco,bx(.02,h,.4),x+s*(w/2-.008),y+h/2,-.215);E(C.bianco,bx(w,.02,.4),x,y+h-.008,-.215)}
 // zoccolo di pietra consumata fra le aperture
 for(const [p,q] of [[x0-.33,va[0]-va[2]/2-B],[va[0]+va[2]/2+B,vp[0]-vp[2]/2-B],[vp[0]+vp[2]/2+B,vb[0]-vb[2]/2-B],[vb[0]+vb[2]/2+B,43.62]]){E(C.travertino,rb(q-p,.92,.05,.008),(p+q)/2,.46,.022);E(C.travertino,rb(q-p+.01,.05,.075,.01),(p+q)/2,.93,.03)}
 // vetrine: alluminio antracite, sopraluce a due lastre, vetro quasi fino a terra
 for(const [n,[x,y,w,h]] of [va,vb].entries()){const Q=qui(e,x,y,faccia-.2),tr=h-.52,f=.065;for(const s of [-1,1])Q(C.telaio,rb(f,h,.08,.006),s*(w/2-f/2),h/2,0);for(const v of [f/2,tr,h-f/2])Q(C.telaio,rb(w,f,.08,.006),0,v,0);Q(C.telaio,rb(.05,h-tr,.07,.006),0,(h+tr)/2,0);if(!n)Q(C.telaio,rb(.045,tr,.06,.006),w/2-1.25,tr/2,0);Q(C.vetro,pl(w-.08,h-.08),0,h/2,0)
  const [u0,u1]=n?ADESIVI.ufficio:ADESIVI.aula,l=n?1.98:3.05,k=l/((u1-u0)*4);Q(AD,pezzo(l,k,n?ADESIVI.ufficio:ADESIVI.aula),n?0:-.55,n?1.28:1.3,.012)
  // cassonetto e guide della serranda, da dentro
  const I=qui(i,x,y,z1-.06);I(C.panna,rb(w+.34,.34,.3,.02),0,h+.17,-.15);for(const s of [-1,1])I(C.panna,bx(.05,h,.05),s*(w/2+.02),h/2,-.03);i(C.travertino,rb(w+.1,.04,.3,.01),x,y+.0,z1-.08)}
 // porta: battente di vetro, sopraluce, avvisi sul vetro
 {const [x,,w,h]=vp,Q=qui(e,x,0,faccia-.2),b=2.32;for(const s of [-1,1])Q(C.telaio,rb(.06,h,.1,.006),s*(w/2-.03),h/2,0);for(const v of [b+.03,h-.03])Q(C.telaio,rb(w,.06,.1,.006),0,v,0);Q(C.vetro,pl(w-.1,h-b-.1),0,(h+b)/2,0);Q(F,pezzo(.36,.23,carta('punti')),0,(h+b)/2,.012)
  K.porta({x,z:faccia-.2,w:w-.13,h:b-.01,ante:1,m:C.telaio,oro:M.alluminio,raggio:2.4,zoccolo:.16,cose:P=>{P(F,pezzo(.26,.38,carta('orari')),.2,1.5,.008);P(F,pezzo(.25,.35,carta('prezzi')),-.18,1.52,.008);P(F,pezzo(.36,.225,carta('recupero')),.12,.98,.008);P(F,pezzo(.2,.28,carta('foglio4')),-.24,1.06,.008);for(const [w,h,x,y] of [[.26,.38,.2,1.5],[.25,.35,-.18,1.52],[.36,.225,.12,.98],[.2,.28,-.24,1.06]])P(M.crema,bx(w,h,.003),x,y,.0055);P(C.nero,rb(.3,.05,.06,.012),-.3,2.2,-.06);P(C.nero,bx(.32,.018,.02),-.1,2.24,-.1);for(const y of [.25,1.15,2.05])P(C.lamiera,cy(.014,.014,.11,10),-.575,y,.034)}})}
 // insegna luminosa con la cornice scura
 {const x=37.1,y=3.72,l=8.1,h=1.018,Q=qui(e,x,y,faccia);Q(C.telaio,rb(l+.12,h+.12,.17,.02),0,0,.1);Q(lucente,pezzo(l,h,INSEGNA.fuori),0,0,.1905);for(const s of [-.38,0,.38])Q(C.telaio,bx(.04,.14,.08),s*l,h/2+.1,.05)}
 // cavo sottile e scatole grigie, pluviale marrone, cantonale, numeri civici, cassetta, targhe
 {const L=[];for(let k=0;k<=30;k++){const u=k/30;L.push(new T.Vector3(x0-.2+u*15,4.3-.02*Math.sin(u*PI*9)**2,.03))}E(C.cavo,new T.TubeGeometry(new T.CatmullRomCurve3(L),60,.011,5),0,0,0);for(const [x,y,w,h] of [[31.15,4.12,.2,.26],[42.95,3.55,.24,.32],[43.35,3.1,.14,.18]]){E(C.grigio,rb(w,h,.1,.012),x,y,.05);E(C.cavo,cy(.009,.009,4.3-y,5),x+w*.2,(4.3+y)/2,.03)}
  const px=x0-.38;E(C.bruno,cy(.055,.055,4.2,14),px,2.2,.1);E(C.bruno,cy(.062,.062,1.3,14),px,.65,.1);for(const y of [.4,1.4,2.7,3.9]){E(C.bruno,cy(.067,.067,.05,14),px,y,.1);E(C.bruno,bx(.03,.03,.1),px,y,.04)}
  for(const [x,y] of [[39.2,2.55]])E(F,pezzo(.2,.135,carta('civico')),x,y,.0605+(x<37?0:-.03));E(C.nero,rb(.28,.38,.13,.015),36.55,1.35,.115);E(C.lamiera,bx(.2,.02,.01),36.55,1.46,.183);E(C.bianco,bx(.1,.035,.004),36.55,1.33,.183)
  E(F,pezzo(.4,.27,carta('italia')),39.2,2.12,.03);E(C.ottone,rb(.46,.44,.016,.004),39.2,1.62,.03);E(F,pezzo(.42,.39,carta('targa')),39.2,1.62,.0395);E(M.alluminio,rb(.13,.24,.03,.008),39.2,1.17,.03);for(let k=0;k<3;k++)E(C.nero,rb(.05,.02,.01,.003),39.2,1.23-k*.05,.05);E(C.nero,rb(.1,.05,.004,.002),39.2,1.09,.046)
  // due avvisi di carta sul vetro della segreteria
  for(const [x,n] of [[40.3,'foglio2'],[42.05,'foglio3']])e(F,pezzo(.21,.29,carta(n)),x,2.03-.36,faccia-.19)}
 // ================= marciapiede e strada =================
 const g=-.108;for(const x of [...STALLI.x.map(x=>x-STALLI.l/2),STALLI.x[2]+STALLI.l/2])t(C.blu,piano([[x-.06,x+.06,STALLI.z0,STALLI.z1]],g));t(C.blu,piano([[STALLI.x[0]-STALLI.l/2-.06,STALLI.x[2]+STALLI.l/2+.06,STALLI.z1,STALLI.z1+.12]],g))
 {const [x,z]=CARTELLO,Q=qui(e,x,0,z);Q(C.lamiera,cy(.03,.03,2.75,14),0,1.38,0);Q(C.lamiera,cy(.036,.036,.03,14),0,2.76,0);for(const [y,s,n] of [[2.42,.3,0],[1.86,.2,1]]){Q(C.lamiera,cy(s,s,.012,32),0,y,.04,0,H);Q(C.lamiera,rb(.05,.05,.05,.006),0,y,.015);const G=new T.CircleGeometry(s-.004,40);Q(segnaliera(n),G,0,y,.0475)}}
 // ================= dentro =================
 K.pavimento(piano([[x0,x1,z0,z1],[vp[0]-vp[2]/2,vp[0]+vp[2]/2,z1,faccia-.2]],.01,[1.9,1.9]),C.pavimento);i(C.soffitto,pl(x1-x0,z1-z0),(x0+x1)/2,alto,(z0+z1)/2,0,H)
 const vista=(Q,p,q,v=[])=>{Q(C.crema,parete(p,q,0,alto,v,.02,P3),0,0,0);const T0=v.filter(o=>!o[1]).sort((m,n)=>m[0]-n[0]);let x=p;for(const o of [...T0,[q+.5,0,1]]){const f=Math.min(q,o[0]-o[2]/2);if(f-x>.05){Q(C.battiscopa,rb(f-x,.09,.016,.004),(x+f)/2,.055,.028)}x=o[0]+o[2]/2}Q(C.panna,rb(q-p,.05,.035,.012),(p+q)/2,alto-.025,.03)}
 vista(qui(i,x0,0,0,H),-z1,-z0);vista(qui(i,x1,0,0,-H),z0,z1);vista(qui(i,0,0,z0),x0,x1);vista(qui(i,0,0,z1-.06,PI),-x1,-x0,VANI.map(([x,...o])=>[-x,...o]))
 {const v=[(varco[0]+varco[1])/2,0,varco[1]-varco[0],2.3];vista(qui(i,tram+.04,0,0,H),-z1,-z0,[[-v[0],...v.slice(1)]]);vista(qui(i,tram-.04,0,0,-H),z0,z1,[v]);for(const s of varco)X(C.panna,tram-.075,tram+.075,0,2.3,s-.03,s+.03);X(C.panna,tram-.075,tram+.075,2.28,2.34,varco[0]-.03,varco[1]+.03);X(C.crema,tram-.05,tram+.05,2.34,alto,varco[0],varco[1])}
 for(const [x,z] of [[30.3,42],[30.3,39.4],[30.3,36.8],[32.6,42],[32.6,39.4],[32.6,36.8],[34.9,42],[34.9,39.4],[34.9,36.8],[32.6,34.6],[34.9,34.6],[38.3,42],[38.3,39.4],[38.3,36.6],[41,42],[41,39.4],[41,36.6]])a(O.LED,x,alto,z)
 // ---- parete della lezione ----
 {const {z,w,h,y}=LAVAGNA,Q=(f,Z,Y,...o)=>a(f,x0+.02,Y,Z,H,...o);Q(O.lavagna,z,y,w,h);Q(O.proiettore,z,2.56,1);Q(O.termosifone,42.5,.0);Q(O.cartellone,42.5,2.78,'blu',1.9,1.33);Q(O.cartellone,42.5,1.42,'prec1',1.9,1.33);Q(O.orologio,36.55,2.62);Q(O.bandiera,37.1,2.62,'europa',1);Q(O.bandiera,36,2.62,'italia',-1);Q(O.bacheca,36.4,1.45);a(O.libreria,x0+.2,0,34.5,H,1.4,2.05,1)
  const I=qui(i,x0+.02,3.08,z+.15,H),l=3.3,k=l*560/3072;I(C.telaio,rb(l+.08,k+.08,.07,.012),0,0,.035);I(lucente,pezzo(l,k,INSEGNA.aula),0,0,.0715)
  // quiz proiettato: quattro diapositive a turno
  const D=diapositive();D.wrapS=D.wrapT=T.RepeatWrapping;D.repeat.set(.5,.5);const m=std(0x202020,.6,0,{emissive:0xffffff,emissiveMap:D,emissiveIntensity:.92,...steso(1)}),q=new T.Mesh(pl(h*1.56,h*.975),m);q.position.set(x0+.047,.28+y,z+.02);q.rotation.y=H;K.vivo(q);let era=-1;K.passo(()=>{if(AULA.dia!==era){era=AULA.dia;D.offset.set(era%2*.5,era<2?.5:0)}})}
 a(O.cartellone,29.95,2.62,z1-.085,PI,'rossi',1.9,1.33);a(O.cartellone,29.95,1.24,z1-.085,PI,'prec2',1.9,1.33)
 a(O.cattedra,CATTEDRA.x,0,CATTEDRA.z,H,CATTEDRA.l);a(O.girevole,29.5,0,38.95,H*.8)
 for(const b of BANCHI){a(O.banco,b.x,0,b.z,H,b.n,b.look?1:0);a(O.sedia,b.x+DIETRO+.02,0,b.z,H,b.look?[0,1,2,0,3][b.n%5]:0);if(b.look&&b.n%3!==1)a(O.zaino,b.x+.12,0,b.z+(b.z>41||b.z<37?-.5:.5)*(b.n%2?1:-1),H+b.n,b.n)}
 a(O.cartellone,33,1.75,z0+.02,0,'recupero',1.5,.94);a(O.libreria,35.2,0,z0+.2,0,1.6,2.05,4);a(O.cartellone,tram-.06,1.7,38.6,-H,'prec1',1.7,1.19)
 // ---- segreteria ----
 a(O.bancone,BANCONE.x,0,BANCONE.z,0,BANCONE.l);a(O.girevole,BANCONE.x+.75,0,BANCONE.z-1.15,.7);for(let k=0;k<4;k++)a(O.schedario,39.9+k*.96,0,z0+.25,0,.92,k);a(O.cartellone,40.4,2.5,z0+.02,0,'rossi',1.5,1.05);a(O.cartellone,42.3,2.5,z0+.02,0,'blu',1.5,1.05)
 for(const c of COMPUTER){a(O.postazione,c.x,0,c.z,H);a(O.sedia,37.74,0,c.z,H)}a(O.cartellone,tram+.06,2.05,36.15,H,'punti',1.2,.57);a(O.attesa,x1-.35,0,41.1,-H,3);a(O.bacheca,x1-.02,1.75,41.1,-H,1.5,1.05,'cork',['foglio2','foglio4','orari','foglio1','prezzi','foglio3']);a(O.pianta,43.18,0,43.1);a(O.appendiabiti,36.86,0,39.55);a(O.cartellone,x1-.02,1.8,37.6,-H,'recupero',1.3,.81)
 // ---- pennarello, cartellina e zaino dell'allieva ----
 const pen=new T.Group();{const c=new T.Mesh(cy(.009,.009,.13,10),M.rosso),n=new T.Mesh(cy(.004,.007,.02,8),M.nero);c.position.y=.04;n.position.y=.115;pen.add(c,n)}K.vivo(pen);const cart=new T.Group();{const b=new T.Mesh(rb(.23,.32,.008,.004),M.noce),f=new T.Mesh(pezzo(.2,.27,carta('foglio2')),F),k=new T.Mesh(rb(.08,.025,.014,.004),M.alluminio);f.position.z=.0055;f.rotation.y=0;k.position.set(0,.15,.008);cart.add(b,f,k)}K.vivo(cart)
 a(O.zaino,38.4,.95,46.1,-H,1)
 const su=new T.Vector3(0,1,0),d=new T.Vector3(),q=new T.Quaternion(),giu=new T.Quaternion().setFromAxisAngle(su,AUTOSCUOLA.dir*H),loc=(g,v)=>g.position.set(-AUTOSCUOLA.dir*0+(AUTOSCUOLA.dir<0?AUTOSCUOLA.z-v[2]:v[2]-AUTOSCUOLA.z),v[1],AUTOSCUOLA.dir<0?v[0]-AUTOSCUOLA.u:AUTOSCUOLA.u-v[0])
 K.passo(()=>{pen.visible=!!AULA.penna;cart.visible=!!AULA.cartella;if(AULA.penna){loc(pen,AULA.penna);pen.quaternion.setFromUnitVectors(su,d.set(...AULA.versoPenna).normalize()).premultiply(giu)}if(AULA.cartella){loc(cart,AULA.cartella);cart.rotation.set(0,0,0);cart.quaternion.setFromAxisAngle(su,-AULA.giroCartella).multiply(q.setFromAxisAngle(d.set(1,0,0),-.95)).premultiply(giu)}})
}
/** cartelli del palo d'angolo: divieto di sosta e divieto di fermata */
const segnaliera=(()=>{const m=[];return n=>m[n]??=std(0xffffff,.45,.1,{map:segnotondo(n)})})()
export const autoscuolaIn=luogo(AUTOSCUOLA,scuola,{fuori:260,dentro:90,terra:160,luce:.6,cielo:.2,buio:[[33.7,1.6,43.6,4.6,2.5],[41.2,1.6,43.6,2.4,2.5],[37.75,1.4,43.6,1.3,2.8]]})
