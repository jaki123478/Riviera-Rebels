// Interni dei camion: plancia, consolle, sedili ammortizzati, cuccetta, mensole, pedali e il rivestimento degli sportelli. Ogni marca ha i suoi colori.
// Coordinate della cabina: x destra, y su, z dietro; u = distanza dal muso. Il pianale è a y0, chi guida sta a sinistra (x negativa).
import * as T from 'three'
import {banco,materiali,cartello} from './camion3d.js'
const PI=Math.PI,std=(color,roughness=.6,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
/** colori: plancia sopra e sotto, sedili, inserto, cuciture, listello, luce d'ambiente */
const STILI={
 scaniar:{sopra:0x1b1c1f,sotto:0x2d2f33,sedile:0x202124,inserto:0x3a1417,filo:0xc02a2f,listello:0x7c1c20,metallo:.35,ambra:0xff3a2a,tenda:0x4b1a1d,nome:'V8 KING'},
 volvofh:{sopra:0x26282b,sotto:0x7d6a55,sedile:0x8a6a4a,inserto:0x5d452f,filo:0xe3c9a4,listello:0x6e4526,metallo:.05,ambra:0xffb469,tenda:0x33485f,nome:'GIGANTE'},
 sway:{sopra:0x22262b,sotto:0x59616a,sedile:0x2b3036,inserto:0x1c4f86,filo:0x7fb2e6,listello:0xaeb6bd,metallo:.8,ambra:0x4aa8ff,tenda:0x1f3a5c,nome:'RIVIERA'}
}
const memo={}
const tinte=kind=>memo[kind]??=(()=>{const q=STILI[kind];return {q,sopra:std(q.sopra,.82),sotto:std(q.sotto,.74),sedile:std(q.sedile,.62),inserto:std(q.inserto,.78),filo:std(q.filo,.7),listello:std(q.listello,q.metallo>.5?.3:.42,q.metallo),ambra:std(q.ambra,.4,0,{emissive:q.ambra,emissiveIntensity:.55}),tenda:std(q.tenda,.95,0,{side:T.DoubleSide}),tasto:std(0x3a3e44,.55),bianco:std(0xf0f2f4,.6),acqua:new T.MeshPhysicalMaterial({color:0x9fd0ea,roughness:.08,transparent:true,opacity:.55}),lampada:std(0xfff2d8,.4,0,{emissive:0xffe2b0,emissiveIntensity:.35}),cuscino:std(0xe8e3d8,.95)}})()
/** bocchetta dell'aria con le lamelle */
const bocchetta=(B,A,x,y,z,w=.2,h=.085,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry);B.box(A.cromo,x,y,z,w+.014,h+.014,.02,.006,0,ry);B.box(A.nero,x+s*.006,y,z+c*.006,w,h,.02,.004,0,ry);for(let i=0;i<4;i++)B.box(A.plastica,x+s*.016,y-h/2+h*(i+.5)/4,z+c*.016,w-.012,.006,.014,0,.35,ry);B.box(A.cromo,x+s*.026,y,z+c*.026,.014,.02,.008,.003,0,ry)}
/** cassa acustica tonda */
const cassa=(B,A,m,x,y,z,r,s)=>{B.cil(A.nero,x,y,z,r,.02,'x',28);for(const k of [1,.72,.44])B.add(k===1?A.acciaio:A.plastica,new T.TorusGeometry(r*k,.004,6,30),x+s*.012,y,z,0,PI/2,0);B.cil(m,x+s*.012,y,z,r*.16,.006,'x',16)}
/** sedile ammortizzato con fianchetti, poggiatesta, braccioli, soffietto e cintura */
function sedile(B,A,t,x,y0,z,lato){
 B.box(A.nero,x,y0+.035,z+.02,.44,.05,.56,.015);for(let i=0;i<6;i++)B.box(A.gomma,x,y0+.075+i*.036,z+.02,.4-(i%2)*.03,.034,.44-(i%2)*.03,.014);B.box(A.plastica,x,y0+.31,z+.02,.5,.07,.54,.025);B.box(t.tasto,x-lato*.27,y0+.32,z-.04,.025,.05,.26,.01);for(const k of [-.08,0,.08])B.box(A.acciaio,x-lato*.287,y0+.325,z-.04+k,.01,.02,.045,.004)
 B.box(t.sedile,x,y0+.4,z-.01,.36,.11,.5,.045);B.box(t.inserto,x,y0+.452,z-.02,.27,.02,.4,.01);for(const s of [-1,1])B.box(t.sedile,x+s*.215,y0+.42,z,.1,.14,.5,.045,0,0,-s*.16)
 const S=(m,a,h,b,w,k,p,r)=>B.box(m,x+a,y0+.5+h*Math.cos(.14)-b*Math.sin(.14)*0,z+.235+h*Math.sin(.14)+b,w,k,p,r,.14)
 S(t.sedile,0,.36,0,.36,.66,.11,.045);S(t.inserto,0,.33,-.058,.26,.52,.014,.008);for(const s of [-1,1])S(t.sedile,s*.205,.33,-.03,.1,.6,.15,.045);S(t.sedile,0,.79,.0,.29,.2,.1,.04);S(t.inserto,0,.79,-.052,.18,.12,.012,.008)
 for(const s of [-1,1]){S(t.filo,s*.137,.33,-.063,.004,.52,.006,0);B.box(t.filo,x+s*.137,y0+.4635,z-.02,.004,.004,.4,0)}for(const h of [.16,.33,.5])S(t.filo,0,h,-.067,.26,.004,.004,0)
 for(const s of [-1,1]){B.box(A.plastica,x+s*.285,y0+.66,z+.14,.055,.055,.36,.022);B.cil(A.acciaio,x+s*.27,y0+.66,z+.29,.024,.05,'x',14)}
 // cintura: dal montante alla fibbia
 B.asta(A.nero,[x+lato*.25,y0+1.34,z+.34],[x+lato*.25,y0+.36,z+.3],.012,6);B.box(A.nero,x+lato*.25,y0+.85,z+.3,.045,.9,.006,0,.03);B.box(A.nero,x-lato*.24,y0+.42,z+.12,.03,.12,.035,.008);B.box(A.rosso,x-lato*.24,y0+.482,z+.12,.022,.008,.024,.002)
}
/** schermo centrale: strada, viaggio, radio. Uno per cabina, ridisegnato solo quando cambia qualcosa */
function schermo(){
 const c=document.createElement('canvas');c.width=512;c.height=288;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let era='',f=0
 const F=(s,p,col,a='left')=>{x.font=s;x.fillStyle=col;x.textAlign=a;return (r,X,Y,m)=>x.fillText(r,X,Y,m)}
 return {t,agg(s,dt,nav,rim){f-=dt;if(f>0)return;f=.2;const d=nav?.dist??-1,g=nav?Math.atan2(nav.x-s.x,s.z-nav.z)-(s.a||0):0,q=nav?Math.round(Math.atan2(Math.sin(g),Math.cos(g))*8)/8:0,k=[Math.round(d/10),q,rim,nav?.name].join();if(k===era)return;era=k
  x.fillStyle='#0b1016';x.fillRect(0,0,512,288);x.fillStyle='#121c26';x.fillRect(0,0,300,288)
  // reticolo di strade visto dall'alto, girato come il camion
  x.save();x.beginPath();x.rect(0,0,300,288);x.clip();x.translate(150,196);x.rotate(-(s.a||0));x.strokeStyle='#33485c';x.lineWidth=12;for(let i=-3;i<=3;i++){const a=i*92-((s.x||0)/124%1)*92,b=i*92-((s.z||0)/124%1)*92;x.beginPath();x.moveTo(a,-330);x.lineTo(a,330);x.moveTo(-330,b);x.lineTo(330,b);x.stroke()}x.restore()
  if(nav){x.save();x.beginPath();x.rect(0,0,300,288);x.clip();x.translate(150,196);x.rotate(q);x.strokeStyle='#3fa9ff';x.lineWidth=9;x.lineCap='round';x.beginPath();x.moveTo(0,-26);x.lineTo(0,-Math.min(170,60+d*.2));x.stroke();x.restore()}
  x.save();x.translate(150,196);x.fillStyle='#f4f7fa';x.beginPath();x.moveTo(0,-20);x.lineTo(14,16);x.lineTo(0,8);x.lineTo(-14,16);x.closePath();x.fill();x.restore()
  F('500 20px Barlow Condensed,Arial',0,'#8fa0b0')('DESTINAZIONE',318,36);F('700 27px Barlow Condensed,Arial',0,'#f4f7fa')(nav?String(nav.name||'Segnaposto').split(' · ')[0]:'NESSUNA',318,68,180);F('800 46px Barlow Condensed,Arial',0,'#3fa9ff')(d<0?'--':d<995?Math.round(d/10)*10+' m':(d/1000).toFixed(1)+' km',318,122)
  x.fillStyle='#22303c';x.fillRect(318,144,176,2);F('500 20px Barlow Condensed,Arial',0,'#8fa0b0')('RIMORCHIO',318,174);F('700 24px Barlow Condensed,Arial',0,rim?'#8fe08a':'#c3ccd4')(rim||'SGANCIATO',318,204,180);F('500 20px Barlow Condensed,Arial',0,'#8fa0b0')('RADIO RIVIERA 07',318,262,180);t.needsUpdate=true}}
}
/** plancia, consolle, pedali, mensole e cuccetta. P = {zf, zb, W, y0, xs, zs, S (superficie), K} */
export function interni(kind,P,gruppo){
 const {zf,zb,W,y0,xs,zs,S,K}=P,A=materiali(),t=tinte(kind),B=banco(),v1=K.vetro[1],U=u=>zf+u
 // pavimento, tappeti di gomma a righe, tunnel basso
 B.box(A.nero,0,y0-.02,U(1.3),2.36,.05,1.98,.01);for(const x of [xs,-xs]){B.box(A.gomma,x,y0+.012,U(.72),.62,.014,.72,.006);for(let i=0;i<9;i++)B.box(A.plastica,x,y0+.021,U(.42)+i*.075,.54,.006,.014,0)}B.box(t.sotto,0,y0+.1,U(.92),.5,.2,1.0,.05);B.box(A.gomma,0,y0+.205,U(.98),.34,.012,.62,.005)
 // plancia: un corpo sotto i vetri, uno spicchio di consolle girato verso chi guida
 const pianta=(b,k)=>{const s=new T.Shape(),n=10,f=x=>-(S.fronte(x,1.86)-zf+.05);s.moveTo(-1.1,f(-1.08));for(let i=1;i<=n;i++){const x=-1.1+2.2*i/n;s.lineTo(x,f(Math.max(-1.08,Math.min(1.08,x))))}s.lineTo(1.1,-.5-b);s.lineTo(.42,-.54-b);s.quadraticCurveTo(.3,-.55-b,.26,-.63-b);s.lineTo(-.17,-.55-b);s.quadraticCurveTo(-.24,-.52-b,-.26,-.4-b);s.lineTo(-1.1,-.4-b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:k,bevelEnabled:true,bevelSize:.016,bevelThickness:.016,bevelSegments:3,curveSegments:8});g.rotateX(-PI/2);return g}
 B.add(t.sotto,pianta(-.03,.11),0,1.7,zf);B.add(t.sopra,pianta(0,.07),0,1.845,zf)
 // listello e cucitura lungo il bordo, luce d'ambiente sotto
 const bordo=[[-1.08,.425],[-.3,.425],[-.245,.5],[-.2,.565],[.24,.65],[.31,.6],[.4,.56],[1.08,.52]];for(let i=0;i<bordo.length-1;i++){const [x0,u0]=bordo[i],[x1,u1]=bordo[i+1];B.asta(t.filo,[x0,1.934,U(u0-.03)],[x1,1.934,U(u1-.03)],.0028,5);B.asta(t.listello,[x0,1.832,U(u0-.002)],[x1,1.832,U(u1-.002)],.011,8);B.asta(t.ambra,[x0,1.698,U(u0-.03)],[x1,1.698,U(u1-.03)],.0045,6)}
 // paratia, cassetto dei documenti, portabicchieri, vano davanti al passeggero
 B.box(A.nero,0,1.5,U(.23),2.2,.44,.1,.02);B.box(t.sotto,.7,1.52,U(.33),.78,.34,.26,.04);B.box(t.sopra,.7,1.55,U(.466),.7,.22,.016,.02);B.box(A.cromo,.7,1.62,U(.478),.16,.018,.012,.005);B.box(A.nero,.72,1.945,U(.33),.62,.012,.2,.004);B.box(t.bianco,.62,1.955,U(.33),.21,.008,.15,.002,0,.18);B.box(A.legno,.62,1.95,U(.33),.23,.006,.18,.002,0,.18)
 // consolle centrale: schermo, clima, tasti, manopole, cronotachigrafo, bicchieri
 {const g=new T.Group();g.position.set(.03,0,U(.6));g.rotation.y=-.2;gruppo.add(g);const C=banco();C.box(t.sotto,0,1.55,-.12,.44,.34,.28,.035);C.box(A.nero,0,1.62,.026,.38,.16,.016,.01);C.box(A.nero,0,2.02,-.06,.4,.235,.035,.018,-.12);C.box(A.plastica,0,1.91,-.09,.12,.05,.08,.015)
  for(const y of [1.665,1.62])for(let i=0;i<6;i++){C.box(t.tasto,-.15+i*.06,y,.037,.048,.032,.01,.005);C.box(i%3?t.bianco:t.ambra,-.15+i*.06,y+.004,.0425,.014,.004,.002,0)}for(const x of [-.13,0,.13]){C.cil(A.cromo,x,1.565,.036,.026,.02,'z',24);C.cil(A.nero,x,1.565,.046,.021,.02,'z',24);C.box(t.bianco,x,1.579,.057,.003,.01,.002,0)}
  C.box(A.nero,0,1.475,.026,.2,.05,.014,.004);C.box(t.ambra,.05,1.478,.034,.06,.014,.003,0);C.box(t.tasto,-.05,1.475,.034,.05,.016,.006,.002)
  for(const x of [-.09,.09]){C.add(A.cromo,new T.TorusGeometry(.042,.005,8,28),x,1.4,.11,PI/2);C.cil(A.nero,x,1.375,.11,.04,.05,'y',24)}C.box(t.sotto,0,1.35,.09,.36,.08,.16,.03);C.cil(t.bianco,.09,1.43,.11,.032,.1,'y',20,.036);C.cil(A.nero,.09,1.483,.11,.037,.012,'y',20);C.in(g,false)
  const v=schermo(),m=new T.Mesh(new T.PlaneGeometry(.366,.206),new T.MeshBasicMaterial({map:v.t,toneMapped:false}));m.position.set(0,2.022,-.041);m.rotation.x=-.12;g.add(m);P.video=v}
 for(const [x,u,r] of [[-.98,.424,0],[.95,.528,0],[.5,.552,0]])bocchetta(B,A,x,1.775,U(u),.17,.075,r)
 // visiera del quadro, piantone rivestito, freno a mano dell'aria, pedali
 B.box(A.nero,xs,2.165,U(.225),.5,.2,.04,.03,-.42);B.box(t.sopra,xs,2.268,U(.25),.53,.02,.15,.008,-.2);B.box(t.sopra,xs,1.99,U(.25),.56,.18,.22,.05);B.box(A.nero,xs,1.93,U(.42),.13,.3,.13,.05,-.5);for(const [x,m] of [[xs+.31,A.rosso],[xs+.37,A.giallo]]){B.cil(A.acciaio,x,1.8,U(.43),.007,.06,'z',10);B.cil(m,x,1.8,U(.465),.018,.02,'z',16)}for(let i=0;i<4;i++)B.box(t.tasto,xs-.33+i*.045,1.79,U(.425),.036,.028,.012,.005)
 for(const [x,w,h] of [[xs+.17,.075,.2],[xs+.02,.11,.11]]){B.box(A.acciaio,x,y0+.17,U(.4),w,h,.018,.008,-.55);for(let i=0;i<4;i++)B.box(A.gomma,x,y0+.17-h*.36+i*h*.24,U(.413)+(i-1.5)*-.012,w-.012,.01,.012,.003,-.55);B.asta(A.telaio,[x,y0+.2,U(.385)],[x,y0+.4,U(.27)],.012,8)}B.box(A.gomma,xs-.2,y0+.09,U(.43),.1,.015,.24,.005,-.5)
 // montanti: rivestimento e maniglioni per salire
 for(const s of [-1,1]){const x=s*(W-.13);B.asta(A.nero,[x,2.02,U(.27)],[x-s*.03,2.62,U(.4)],.016,10);for(const [y,u] of [[2.03,.27],[2.61,.4]])B.cil(A.nero,x-s*.0,y,U(u-.02),.02,.06,'z',12)}
 // sedili
 sedile(B,A,t,xs,y0,zs,-1);sedile(B,A,t,-xs,y0,zs,1)
 // mensola sul parabrezza: vani con reti, baracchino CB, luci, alette parasole
 const ym=v1+.2;B.box(t.sotto,0,ym+.08,U(.74),2.12,.06,.52,.025);B.box(t.sotto,0,ym+.38,U(.76),2.12,.05,.48,.02);for(const x of [-1.04,-.36,.36,1.04])B.box(t.sotto,x,ym+.23,U(.78),.04,.3,.46,.012);for(const s of [-1,1]){B.box(A.nero,s*.7,ym+.23,U(.99),.6,.24,.012,.01);B.box(A.cromo,s*.7,ym+.14,U(1.0),.16,.016,.012,.004)}for(let i=0;i<7;i++)B.asta(A.gomma,[-.32+i*.107,ym+.12,U(.985)],[-.32+i*.107,ym+.25,U(.985)],.003,4);B.asta(A.gomma,[-.33,ym+.25,U(.985)],[.33,ym+.25,U(.985)],.005,6)
 B.box(A.nero,-.12,ym+.02,U(.86),.2,.06,.17,.012);B.box(t.ambra,-.16,ym+.024,U(.947),.06,.022,.004,0);for(const x of [-.09,-.05])B.cil(A.cromo,x,ym+.02,U(.95),.01,.014,'z',14);B.box(A.nero,.06,ym+.0,U(.9),.055,.085,.035,.014);{const Q=[];for(let i=0;i<=60;i++){const u=i/60,g=u*PI*20;Q.push([-.03+u*.09+Math.cos(g)*.008,ym-.02-.13*Math.sin(PI*u)+Math.sin(g)*.008,U(.93)])}B.tubo(A.nero,Q,.0028,170,5)}
 for(const s of [-1,1]){B.box(t.lampada,s*.62,ym+.045,U(.9),.16,.012,.07,.004);B.box(t.sotto,s*.6,v1+.045,U(.52),.74,.012,.17,.005,-.25);B.box(t.filo,s*.6,v1+.027,U(.602),.7,.003,.003,0)}
 // tetto: botola, lampada, corrimano
 const yt=K.alto-.2;B.box(t.sotto,0,yt-.28,U(1.55),.62,.03,.5,.02);B.box(A.fume,0,yt-.3,U(1.55),.5,.012,.38,.01)
 // cuccetta: letto, materasso trapuntato, coperta, cuscino, luce di lettura, tende raccolte, cuccetta alta ripiegata
 const zl=zb-.33;B.box(t.sotto,0,y0+.24,zl,2.3,.44,.52,.03);for(const x of [-.72,0,.72]){B.box(t.sopra,x,y0+.24,zl-.266,.62,.28,.012,.02);B.box(A.cromo,x,y0+.33,zl-.276,.12,.016,.01,.004)}B.box(t.cuscino,0,y0+.52,zl,2.26,.14,.54,.055);B.box(t.inserto,.3,y0+.6,zl,1.5,.035,.56,.016);B.box(t.filo,-.45,y0+.612,zl,.012,.02,.56,.004);B.box(t.cuscino,-.83,y0+.645,zl+.03,.46,.12,.36,.055)
 B.box(t.sotto,0,y0+1.42,zb-.12,2.1,.62,.1,.03,-.06);B.box(t.inserto,0,y0+1.42,zb-.182,1.9,.44,.014,.02,-.06);for(const x of [-.8,.8])B.box(A.nero,x,y0+1.42,zb-.2,.045,.62,.008,0,-.06);for(let i=0;i<5;i++)B.box(t.filo,-.76+i*.38,y0+1.42,zb-.191,.004,.42,.004,0,-.06);B.asta(A.nero,[-.98,y0+1.0,zb-.2],[-.8,y0+.93,zb-.32],.009,8);B.cil(t.lampada,-.79,y0+.92,zb-.33,.026,.05,'z',16)
 for(const s of [-1,1]){B.asta(A.alluminio,[s*(W-.16),2.86,U(.62)],[s*(W-.16),2.86,zb-.12],.008,8);for(let i=0;i<7;i++)B.cil(t.tenda,s*(W-.15)+(i%2?.012:-.012),2.36,zb-.66+i*.04,.027,1.0,'y',9)}
 // cose di chi ci vive: bottiglia, tablet dei documenti, targhetta col nome, arbre magique
 B.cil(t.acqua,-.2,y0+.32,U(1.2),.036,.2,'y',18);B.cil(A.rosso,-.2,y0+.435,U(1.2),.015,.025,'y',12);B.box(A.nero,.08,y0+.225,U(1.16),.2,.012,.27,.006,0,.2)
 {const n=cartello(t.q.nome,.5,.105,{W:512,H:108,sfondo:'#0f1114',colore:'#'+t.q.filo.toString(16).padStart(6,'0'),font:'800 84px "Barlow Condensed",Arial'});n.position.set(.5,1.99,S.fronte(.5,1.99)+.1);n.rotation.set(-.25,0,0);gruppo.add(n);const e=n.clone();e.rotation.set(-.25,PI,0,'YXZ');e.position.z-=.012;gruppo.add(e)}
 B.asta(A.nero,[.3,v1-.02,S.fronte(.3,v1-.02)+.07],[.3,v1-.16,S.fronte(.3,v1-.16)+.1],.0015,4);{const s=new T.Shape();s.moveTo(0,.06);for(const [a,b] of [[.03,.02],[.015,.02],[.038,-.02],[.008,-.02],[.008,-.04],[-.008,-.04],[-.008,-.02],[-.038,-.02],[-.015,.02],[-.03,.02]])s.lineTo(a,b);s.closePath();B.add(std(0x2f8f4e,.8),new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false}),.3,v1-.22,S.fronte(.3,v1-.2)+.1)}
 B.in(gruppo,false)
}
/** rivestimento interno di uno sportello e bordi veri fra lamiera e pannello. s = 'L'|'R'; (dx,dz) porta le misure nel riferimento dell'anta */
export function sportello(kind,B,P,s,dx=0,dz=0){
 const {S,zd,PZ,porta:[p0,p1],y0,y1}=P,A=materiali(),t=tinte(kind),k=s==='L'?-1:1,zm=(zd[0]+zd[1])/2,l=zd[1]-zd[0],X=(z,y,o)=>k*(S.fianco(z,y)-o)+dx,Z=z=>z+dz
 // foglio che segue la curva della porta, visto da dentro
 const foglio=(m,a,b,c,d,o,n=8,r=5)=>{const P=[],I=[];for(let j=0;j<=r;j++)for(let i=0;i<=n;i++){const z=a+(b-a)*i/n,y=c+(d-c)*j/r;P.push(X(z,y,o),y,Z(z))}for(let j=0;j<r;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i,w=q+1,e=q+n+1,f=e+1;k<0?I.push(q,f,w,q,e,f):I.push(q,w,f,q,f,e)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();B.add(m,g)}
 // bordo dell'anta: chiude lo spazio fra lamiera e rivestimento, con la guarnizione
 const giro=(m,a,b,c,d,o0,o1,n=10)=>{const L=[];for(let i=0;i<=n;i++)L.push([a+(b-a)*i/n,c]);for(let i=1;i<=n;i++)L.push([b,c+(d-c)*i/n]);for(let i=1;i<=n;i++)L.push([b+(a-b)*i/n,d]);for(let i=1;i<n;i++)L.push([a,d+(c-d)*i/n]);const P=[],I=[],N=L.length;for(const [z,y] of L)P.push(X(z,y,o0),y,Z(z),X(z,y,o1),y,Z(z));for(let i=0;i<N;i++){const q=i*2,w=(i+1)%N*2;I.push(q,w,w+1,q,w+1,q+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();B.add(m,g)}
 giro(A.guarnizione,zd[0]+.004,zd[1]-.004,y0+.004,y1-.004,-.002,.062)
 // pannello in tre fasce: plastica in basso, inserto trapuntato, fascia sotto il vetro
 const a=zd[0]+.05,b=zd[1]-.05;foglio(t.sotto,a,b,y0+.03,1.5,.06);foglio(t.inserto,a,b,1.5,1.74,.063);foglio(t.sopra,a,b,1.74,p0-.045,.06);for(const y of [1.5,1.74])B.box(t.filo,X(zm,y,.068),y,Z(zm),.004,.004,l-.12,0);for(let i=1;i<6;i++)B.box(t.filo,X(a+(b-a)*i/6,1.62,.066),1.62,Z(a+(b-a)*i/6),.003,.23,.003,0)
 foglio(t.sotto,a,b,p1+.045,y1-.03,.058,8,2);for(const z of [a+.012,b-.012])foglio(t.sotto,z-.04,z+.03,p0-.05,p1+.05,.056,2,6)
 // bracciolo con maniglia e alzavetri, apriporta, listello, luce d'ambiente
 B.box(t.sotto,X(zm+.08,1.79,.105),1.79,Z(zm+.08),.11,.075,.62,.03);B.box(t.sedile,X(zm+.12,1.832,.105),1.832,Z(zm+.12),.1,.022,.46,.011);for(let i=0;i<4;i++){B.box(t.tasto,X(zm-.2,1.834,.09+i%2*.036),1.836,Z(zm-.24+(i>>1)*.05),.028,.012,.036,.005)}
 B.asta(t.sopra,[X(zd[0]+.2,1.8,.1),1.8,Z(zd[0]+.2)],[X(zd[0]+.16,1.98,.1),p0+.06,Z(zd[0]+.13)],.018,12);B.box(A.nero,X(zd[0]+.3,1.66,.066),1.66,Z(zd[0]+.32),.014,.075,.17,.02);B.box(A.cromo,X(zd[0]+.3,1.66,.082),1.662,Z(zd[0]+.33),.014,.026,.12,.008)
 B.asta(t.listello,[X(a+.02,1.77,.07),1.765,Z(a+.02)],[X(b-.02,1.77,.07),1.765,Z(b-.02)],.008,8);B.asta(t.ambra,[X(a+.02,1.49,.07),1.488,Z(a+.02)],[X(b-.02,1.49,.07),1.488,Z(b-.02)],.0035,6)
 // tasca con le bottiglie e la cartellina, cassa, catarifrangente, battitacco
 B.box(t.sopra,X(zm+.14,1.31,.12),1.3,Z(zm+.14),.016,.17,.6,.01);B.box(t.sopra,X(zm+.14,1.22,.09),1.222,Z(zm+.14),.075,.016,.6,.005);for(const e of [-.3,.3])B.box(t.sopra,X(zm+.14,1.3,.09),1.3,Z(zm+.14+e),.075,.17,.014,.005);B.cil(t.acqua,X(zm+.3,1.36,.09),1.36,Z(zm+.32),.03,.24,'y',16);B.cil(t.bianco,X(zm+.3,1.36,.09),1.49,Z(zm+.32),.013,.022,'y',12);B.box(A.giallo,X(zm+.05,1.36,.085),1.35,Z(zm+.03),.012,.24,.19,.003)
 cassa(B,A,t.filo,X(zd[0]+.2,1.34,.072),1.34,Z(zd[0]+.19),.085,-k);B.box(A.rosso,X(b-.02,1.22,.066),1.225,Z(b-.05),.008,.045,.07,.003);B.box(A.alluminio,X(zm,y0+.03,.06),y0+.03,Z(zm),.012,.05,l-.12,.004)
 // cerniere davanti, serratura dietro
 for(const y of [1.42,2.5]){B.cil(A.acciaio,X(zd[0]+.02,y,.05),y,Z(zd[0]+.012),.014,.1,'y',12)}B.box(A.acciaio,X(zd[1]-.02,1.66,.03),1.66,Z(zd[1]-.012),.03,.12,.024,.005);B.box(A.nero,X(zd[1]-.02,1.66,.03),1.66,Z(zd[1]-.003),.014,.05,.012,.002)
}
/** cornice del vano sulla cabina: spessore di lamiera, guarnizione, scontro della serratura, battitacco con la marca */
export function vano(kind,B,P,s,vernice){
 const {S,zd,y0,y1}=P,A=materiali(),k=s==='L'?-1:1,X=(z,y,o)=>k*(S.fianco(z,y)-o),n=10
 const giro=(m,g,o0,o1)=>{const a=zd[0]-g,b=zd[1]+g,c=y0-g,d=y1+g,L=[];for(let i=0;i<=n;i++)L.push([a+(b-a)*i/n,c]);for(let i=1;i<=n;i++)L.push([b,c+(d-c)*i/n]);for(let i=1;i<=n;i++)L.push([b+(a-b)*i/n,d]);for(let i=1;i<n;i++)L.push([a,d+(c-d)*i/n]);const V=[],I=[],N=L.length;for(const [z,y] of L)V.push(X(z,y,o0),y,z,X(z,y,o1),y,z);for(let i=0;i<N;i++){const q=i*2,w=(i+1)%N*2;I.push(q,w,w+1,q,w+1,q+1)}const h=new T.BufferGeometry();h.setAttribute('position',new T.Float32BufferAttribute(V,3));h.setIndex(I);h.computeVertexNormals();B.add(m,h)}
 giro(vernice,.001,0,.05);giro(A.guarnizione,.001,.03,.075)
 B.box(A.alluminio,X((zd[0]+zd[1])/2,y0,.1),y0+.142,(zd[0]+zd[1])/2,.12,.012,zd[1]-zd[0]-.06,.004);B.add(A.acciaio,new T.TorusGeometry(.026,.007,8,18,PI),X(zd[1],1.66,.035),1.66,zd[1]-.002,PI/2,0,PI/2)
 for(const y of [1.42,2.5])B.box(A.acciaio,X(zd[0],y,.045),y,zd[0]-.004,.05,.12,.02,.004)
}
