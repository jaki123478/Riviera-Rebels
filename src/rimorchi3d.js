// I quattro rimorchi del trasporto pesante: cisterna, ribaltabile, carrellone con l'escavatore e furgonato rigido chiuso. Misure in camion.js; stessi materiali delle motrici.
// L'origine è il perno: x destra, y su, z dietro.
import * as T from 'three'
import {RIMORCHI} from './camion.js'
import {banco,materiali,ruota,cartello} from './camion3d.js'
const PI=Math.PI,std=(color,roughness=.6,metalness=0,o)=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
/** parti comuni: longheroni, assi con ruote, piedini, luci di coda, paraspruzzi, barre laterali */
function base(tipo,{alto=1.18,da=-.6,barre=true}={}){
 const q=RIMORCHI[tipo],A=materiali(),root=new T.Group(),TE=banco(),ruote=[],stop=std(0x8c1014,.3,0,{emissive:0xff1408,emissiveIntensity:.08}),fine=q.dietro
 root.name='rimorchio '+tipo
 for(const z of q.assi){for(const s of [-1,1]){const p=new T.Group(),g=ruota(tipo==='carrellone',q.R);p.position.set(s*(tipo==='carrellone'?1.08:1.05),q.R,z);p.rotation.y=s<0?PI:0;p.add(g);root.add(p);ruote.push([g.userData.q,s]);TE.box(A.telaio,s*.5,q.R+.2,z,.14,.3,.24,.05)}TE.cil(A.telaio,0,q.R,z,.075,1.7,'x',14)}
 const luci=y=>{for(const s of [-1,1]){TE.box(A.nero,s*.95,y,fine-.02,.56,.17,.06,.03);for(const [x,m] of [[.78,A.arancio],[.93,stop],[1.1,stop]])TE.cil(m,s*x,y,fine+.018,.058,.02,'z',20)}for(const s of [-1,1])for(let z=.6;z<fine-.5;z+=2.1)TE.box(A.arancio,s*1.262,alto-.06,z,.012,.05,.11,0)}
 if(barre)for(const s of [-1,1]){const a=q.piedi+.5,b=q.assi[0]-q.R-.2;if(b-a>.6){for(const y of [.55,.85])TE.box(A.alluminio,s*1.2,y,(a+b)/2,.03,.12,b-a,.01);for(const z of [a+.15,b-.15])TE.box(A.telaio,s*1.17,.86,z,.05,.72,.06,.01)}}
 // piastra col perno e piedini
 TE.box(A.telaio,0,1.24,.15,1.5,.05,1.7,.01);TE.cil(A.acciaio,0,1.17,0,.045,.13,'y',18)
 const piedini=new T.Group(),PI1=banco();for(const s of [-1,1]){TE.box(A.telaio,s*.78,.92,q.piedi,.16,.66,.16,.01);PI1.box(A.acciaio,s*.78,.42,q.piedi,.11,.8,.11,.01);PI1.box(A.telaio,s*.78,.03,q.piedi,.36,.05,.32,.01)}TE.cil(A.telaio,0,.95,q.piedi,.03,1.56,'x',10);TE.asta(A.acciaio,[-.86,.98,q.piedi],[-1.16,.98,q.piedi],.018);TE.asta(A.acciaio,[-1.16,.98,q.piedi],[-1.16,.76,q.piedi],.018)
 PI1.in(piedini);root.add(piedini)
 return {q,A,root,TE,ruote,piedini,stop,luci}
}
/** parafanghi tondi sopra ogni ruota */
const parafanghi=(TE,m,q,x=1.05)=>{for(const z of q.assi)for(const s of [-1,1])TE.arco(m,s*x,q.R,z,q.R+.055,.025,.42,.35,PI-.35)}
/** pannello arancione delle merci pericolose, coi due numeri (benzina: 33/1203) */
const kemler=()=>cartello('33|1203',.4,.3,{W:400,H:300,sfondo:'#f07a13',colore:'#101214',font:'800 138px "Barlow Condensed",Arial'})
function cisterna(){
 const B=base('cisterna',{alto:1.3}),{q,A,root,TE}=B,z0=-1.05,z1=q.dietro-.3,L=z1-z0,yc=2.38,rx=1.235,ry=.99
 for(const s of [-1,1])TE.box(A.telaio,s*.46,1.2,(z0+z1)/2+.6,.1,.22,L-1.2,.01)
 // mantello lucido a sezione ovale con le teste bombate: una sola superficie di rotazione, schiacciata
 const P=[];for(let i=0;i<=9;i++){const a=i/9*PI/2;P.push(new T.Vector2(Math.max(.001,Math.sin(a)),-L/2+.3-.3*Math.cos(a)))}for(let i=0;i<=9;i++){const a=PI/2-i/9*PI/2;P.push(new T.Vector2(Math.max(.001,Math.sin(a)),L/2-.3+.3*Math.cos(a)))}
 const g=new T.LatheGeometry(P,64);g.rotateX(PI/2);g.scale(rx,ry,1);{const n=g.attributes.normal;for(let i=0;i<n.count;i++){const v=new T.Vector3(n.getX(i)/rx*rx,n.getY(i)*rx/ry,n.getZ(i)).normalize();n.setXYZ(i,v.x,v.y,v.z)}}
 TE.add(A.inox,g,0,yc,(z0+z1)/2)
 const anello=(z,m,o,w)=>{const a=new T.CylinderGeometry(1,1,w,64,1,true);a.rotateX(PI/2);a.scale(rx+o,ry+o,1);TE.add(m,a,0,yc,z)}
 for(const k of [.02,.2,.4,.6,.8,.98])anello(z0+.3+(L-.6)*k,A.acciaio,.012,.07);const fascia=std(0xc8141c,.35,.1,{side:T.DoubleSide});anello(z0+.3+(L-.6)*.5,fascia,.008,1.5)
 // selle, passerella, corrimano, boccaporti
 for(const k of [.12,.36,.62,.88]){const z=z0+L*k;TE.box(A.telaio,0,1.42,z,1.5,.26,.12,.01)}
 TE.box(A.alluminio,0,yc+ry+.05,(z0+z1)/2,.62,.03,L-1.1,.005);for(const s of [-1,1]){TE.box(A.alluminio,s*.36,yc+ry+.1,(z0+z1)/2,.02,.14,L-1.1,0)}
 for(let i=0;i<5;i++){const z=z0+.95+i*(L-1.9)/4;TE.cil(A.acciaio,0,yc+ry+.12,z,.25,.14,'y',28);TE.cil(A.alluminio,0,yc+ry+.21,z,.21,.05,'y',28);TE.box(A.acciaio,.1,yc+ry+.26,z,.26,.03,.05,.01)}
 for(let i=0;i<=5;i++){const z=z0+.7+i*(L-1.4)/5;TE.asta(A.acciaio,[-.36,yc+ry+.12,z],[-.36,yc+ry+.78,z],.014)}TE.asta(A.acciaio,[-.36,yc+ry+.78,z0+.7],[-.36,yc+ry+.78,z1-.7],.017)
 for(const s of [-.2,.2])TE.tubo(A.acciaio,[[s,.7,z1+.18],[s,2.3,z1+.2],[s,3.2,z1+.02],[s,yc+ry+.1,z1-.5]],.018,20,7);for(let i=0;i<9;i++){const y=.8+i*.29;TE.asta(A.acciaio,[-.2,y,z1+.19-Math.max(0,y-2.5)*.12],[.2,y,z1+.19-Math.max(0,y-2.5)*.12],.013)}
 // cassetta delle valvole sul fianco destro, tubi nella custodia
 {const z=5.2;TE.box(A.nero,1.02,.92,z,.36,.6,1.3,.03);for(let i=0;i<4;i++){TE.cil(A.acciaio,1.21,.84,z-.45+i*.3,.062,.07,'x',20);TE.cil(A.rosso,1.25,.84,z-.45+i*.3,.05,.02,'x',20);TE.asta(A.giallo,[1.2,1.02,z-.45+i*.3],[1.2,1.14,z-.36+i*.3],.012)}}
 for(const s of [-1,1])TE.cil(A.alluminio,s*.96,.98,3.9,.13,1.8,'z',22)
 parafanghi(TE,A.inox,q);TE.box(A.telaio,0,.6,q.dietro-.08,2.36,.14,.1,.02);TE.box(A.telaio,0,.98,q.dietro-.2,2.3,.12,.12,.02);B.luci(1);TE.in(root)
 for(const s of [-1,1]){const t=cartello('RIVIERA PETROLI',3.5,.42,{W:1024,H:122,colore:'#c8141c',font:'800 118px "Barlow Condensed",Arial'});t.position.set(s*(rx+.012),yc+.05,2.0);t.rotation.y=s*PI/2;root.add(t);const u=t.clone();u.position.z=7.62;root.add(u);const k=kemler();k.position.set(s*1.25,.98,s>0?4.3:5.2);k.rotation.y=s*PI/2;root.add(k)}
 const k=kemler();k.position.set(.72,1.42,z1+.2);root.add(k)
 // tubo che si stende verso il tombino quando si scarica
 const tubo=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[1.24,.84,5.05],[1.5,.72,5.05],[1.75,.16,5.2],[2.3,.07,5.9],[3,.07,6.1],[3.2,.05,6.7]].map(p=>new T.Vector3(...p))),48,.055,10),std(0x14161a,.75));tubo.castShadow=true;tubo.visible=false;root.add(tubo)
 return {...B,anima(r){tubo.visible=!!r.scarico}}
}
function ribaltabile(){
 const B=base('ribaltabile',{alto:1.36}),{q,A,root,TE}=B,z0=-.85,z1=q.dietro-.12,L=z1-z0,y0=1.38,H=1.62,W=1.25,Z=q.dietro-.55
 for(const s of [-1,1])TE.box(A.telaio,s*.44,1.18,(z0+z1)/2+.2,.12,.26,L-.8,.01);for(let z=.8;z<z1;z+=1.2)TE.box(A.telaio,0,1.18,z,.8,.14,.08,.01)
 const cassa=new T.Group();cassa.position.set(0,1.32,Z);root.add(cassa);const C=banco(),v=std(0x2f5d8c,.42,.35),pz=-Z,py=-1.32
 // vasca a sezione tonda: contorno del fondo estruso per tutta la lunghezza, con spessore
 const s=new T.Shape(),r=.62,t=.045;s.moveTo(-W,H);s.lineTo(-W,r);s.quadraticCurveTo(-W,0,-W+r,0);s.lineTo(W-r,0);s.quadraticCurveTo(W,0,W,r);s.lineTo(W,H);s.lineTo(W-t,H);s.lineTo(W-t,r);s.quadraticCurveTo(W-t,t,W-r,t);s.lineTo(-W+r,t);s.quadraticCurveTo(-W+t,t,-W+t,r);s.lineTo(-W+t,H);s.closePath()
 C.add(v,new T.ExtrudeGeometry(s,{depth:L,bevelEnabled:false,curveSegments:14}),0,y0+py,z0+pz)
 const tappo=()=>{const f=new T.Shape();f.moveTo(-W,H);f.lineTo(-W,r);f.quadraticCurveTo(-W,0,-W+r,0);f.lineTo(W-r,0);f.quadraticCurveTo(W,0,W,r);f.lineTo(W,H);f.closePath();return new T.ExtrudeGeometry(f,{depth:.05,bevelEnabled:false,curveSegments:14})}
 C.add(v,tappo(),0,y0+py,z0+pz-.05);C.box(v,0,y0+H+py+.02,z0+pz-.02,2.56,.12,.14,.03);C.box(v,0,y0+H+py+.16,z0+pz+.28,2.4,.05,.75,.02,.1)
 for(const s of [-1,1]){C.box(v,s*W,y0+H+py,(z0+z1)/2+pz,.13,.12,L,.03);for(let z=z0+.5;z<z1;z+=.92)C.box(v,s*(W+.028),y0+py+.98,z+pz,.055,1.24,.1,.01)}
 C.cil(A.gomma,W-.04,y0+H+py+.12,(z0+z1)/2+pz,.075,L-.3,'z',16);C.in(cassa)
 // sponda posteriore appesa in alto
 const sponda=new T.Group();sponda.position.set(0,y0+H-1.32,z1+pz);cassa.add(sponda);{const S=banco();S.add(v,tappo(),0,-H,.005);for(const x of [-.75,0,.75])S.box(v,x,-H/2+.1,.075,.09,H-.45,.06,.01);S.box(v,0,-.02,.05,2.56,.12,.12,.03);for(const s of [-1,1])S.box(A.acciaio,s*1.2,-.0,.02,.1,.2,.14,.02);S.in(sponda);const k=cartello('CAVE RIVIERA',1.5,.26,{W:760,H:132,colore:'#f4f6f8',font:'800 122px "Barlow Condensed",Arial'});k.position.set(0,-.62,.115);sponda.add(k)}
 for(const s of [-1,1]){const k=cartello('CAVE RIVIERA · INERTI',3.4,.36,{W:1024,H:108,colore:'#f4f6f8',font:'800 100px "Barlow Condensed",Arial'});k.position.set(s*(W+.062),y0+1.1-1.32,(z0+z1)/2+pz);k.rotation.y=s*PI/2;cassa.add(k)}
 // ghiaia: superficie mossa che scende col carico
 const nx=16,nz=44,g=new T.PlaneGeometry(2*(W-t)-.02,L-.12,nx,nz);g.rotateX(-PI/2);const p=g.attributes.position,rnd=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)};for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=i%(nx+1),b=Math.floor(i/(nx+1)),bordo=Math.min(1,Math.min(W-Math.abs(x),(L/2-Math.abs(z))*.8)*1.6);p.setY(i,.34*Math.max(0,bordo)+.09*(rnd(a,b)-.5)+.07*Math.sin(z*1.7)*bordo)}g.computeVertexNormals()
 const ghiaia=new T.Mesh(g,A.ghiaia);ghiaia.position.set(0,0,(z0+z1)/2+pz);ghiaia.receiveShadow=true;cassa.add(ghiaia)
 // pistone telescopico davanti: tre sfili che si allungano fra telaio e cassone
 const sfili=[.13,.105,.08].map(r=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,1,22),A.acciaio);m.castShadow=true;root.add(m);return m}),giu=new T.Vector3(0,1.12,z0+.42),su=new T.Vector3(),dir=new T.Vector3(),alto=new T.Vector3(0,1,0)
 parafanghi(TE,A.nero,q);TE.box(A.telaio,0,.62,q.dietro-.06,2.3,.14,.1,.02);TE.cil(A.acciaio,0,1.32,Z,.06,1.5,'x',16);B.luci(.98);TE.in(root)
 return {...B,anima(r,c){cassa.rotation.x=c.su;sponda.rotation.x=-Math.max(0,c.sponda);ghiaia.visible=c.carico>.02;ghiaia.position.y=y0-1.32+.12+.98*Math.pow(c.carico,.7)
  su.set(0,y0-1.32+.55,z0+.42-Z).applyAxisAngle(new T.Vector3(1,0,0),c.su);su.y+=1.32;su.z+=Z;dir.copy(su).sub(giu);const l=Math.max(.3,dir.length());dir.divideScalar(l);sfili.forEach((m,i)=>{const h=Math.min(l,.62+(l-.62)*(i+1)/3);const da=i?.62+(l-.62)*i/3-.12:0,len=Math.max(.05,h-Math.min(da,h-.05));m.position.copy(giu).addScaledVector(dir,h-len/2);m.scale.y=len;m.quaternion.setFromUnitVectors(alto,dir)})}}
}
/** escavatore cingolato: torretta, braccio, benna, cabina vera; origine a terra al centro dei cingoli, muso verso -z */
export function escavatore(){
 const A=materiali(),root=new T.Group(),torre=new T.Group(),braccio=new T.Group(),avam=new T.Group(),benna=new T.Group(),v=std(0xf2b01e,.42,.1),B=banco(),K=banco()
 for(const s of [-1,1]){const x=s*.98,R=.36,L=2.7,n=46,per=2*L+2*PI*R;for(let i=0;i<n;i++){const d=i/n*per;let y,z,a;if(d<L){z=-L/2+d;y=R*2;a=0}else if(d<L+PI*R){const f=(d-L)/R;z=L/2+Math.sin(f)*R;y=R+Math.cos(f)*R;a=f}else if(d<2*L+PI*R){z=L/2-(d-L-PI*R);y=0;a=PI}else{const f=(d-2*L-PI*R)/R;z=-L/2-Math.sin(f)*R;y=R-Math.cos(f)*R;a=PI+f}B.box(A.nero,x,y+.03,z,.5,.035,per/n*.9,.004,a);B.box(A.nero,x,y+.03+Math.cos(a)*.03,z+Math.sin(a)*.03,.5,.04,.03,0,a)}
  B.box(A.telaio,x,R,0,.3,.42,L,.06);for(const z of [-L/2,L/2])B.cil(v,x,R,z,.3,.34,'x',24);for(let i=0;i<6;i++)B.cil(A.acciaio,x,.16,-L/2+.35+i*.4,.12,.38,'x',16)}
 B.box(A.telaio,0,.52,0,1.6,.3,1.5,.06);B.cil(A.nero,0,.84,0,.62,.16,'y',36);B.in(root)
 torre.position.y=.92;root.add(torre);K.box(v,.1,.14,.25,2.4,.24,2.9,.06);K.box(v,.12,.72,1.22,2.44,.95,.95,.22);K.box(v,.72,.62,.02,1.1,.72,1.5,.1);for(let i=0;i<6;i++)K.box(A.nero,1.28,.45+i*.09,.05,.02,.04,.9,0);K.box(A.nero,.12,.78,1.7,1.4,.5,.03,.02);K.cil(A.nero,.95,1.28,.85,.05,.5,'y',14)
 // cabina: montanti e vetri
 {const x=-.72,z=-.42,w=.98,d=1.55,h=1.62;for(const sx of [-1,1])for(const sz of [-1,1])K.box(v,x+sx*w/2,1.08,z+sz*d/2,.08,h,.09,.02);K.box(v,x,1.9,z,w+.1,.09,d+.12,.04);K.box(v,x,.45,z,w+.06,.42,d+.06,.04);for(const sx of [-1,1])K.box(A.vetro,x+sx*w/2,1.27,z,.015,1.18,d-.1,0);for(const sz of [-1,1])K.box(A.vetro,x,1.27,z+sz*d/2,w-.1,1.18,.015,0);K.box(A.tessuto,x,.86,z+.2,.5,.14,.5,.05);K.box(A.tessuto,x,1.2,z+.46,.48,.62,.13,.05)}
 K.in(torre)
 const asta=(P,w,m,g)=>{const s=new T.Shape(P.map(p=>new T.Vector2(p[1],p[0]))),e=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1});e.rotateY(PI/2);e.translate(-w/2,0,0);const o=new T.Mesh(e,m);o.castShadow=o.receiveShadow=true;g.add(o)} // P = [y, -z]
 braccio.position.set(.12,.55,-.95);torre.add(braccio);asta([[-.16,-.12],[.2,-.1],[1.3,1.5],[1.42,2.1],[1.12,3.55],[.92,3.55],[.98,2.1],[.86,1.75]],.3,v,braccio)
 avam.position.set(0,1.02,-3.5);braccio.add(avam);asta([[.34,-.42],[.2,-.5],[-.16,0],[-1.78,.16],[-1.78,.36],[.12,.42]],.24,v,avam)
 benna.position.set(0,-1.72,-.26);avam.add(benna);{const S=banco(),P=[];for(let i=0;i<=9;i++){const a=-.35+i/9*3.1;P.push([Math.sin(a)*.42,-.42+Math.cos(a)*.42])}for(let i=0;i<9;i++){const [z,y]=P[i],[z1,y1]=P[i+1],l=Math.hypot(z1-z,y1-y);S.box(A.acciaio,0,(y+y1)/2,(z+z1)/2,1.0,.035,l*1.08,0,-Math.atan2(y1-y,z1-z))}for(const s of [-1,1]){const f=new T.Shape(P.map(([z,y])=>new T.Vector2(z,y)));const e=new T.ExtrudeGeometry(f,{depth:.03,bevelEnabled:false});e.rotateY(-PI/2);S.add(A.acciaio,e,s*.5+.015,0,0)}for(let i=0;i<5;i++)S.box(A.cromo,-.42+i*.21,P[9][1]-.02,P[9][0]-.1,.07,.05,.24,.01,.3);S.in(benna)}
 const pist=(g,a,b,r)=>{const S=banco();S.asta(A.telaio,a,a.map((v,i)=>v+(b[i]-v)*.6),r,14);S.asta(A.cromo,a.map((v,i)=>v+(b[i]-v)*.55),b,r*.6,12);S.in(g)};for(const s of [-.24,.24])pist(braccio,[s,-.25,-.35],[s,.95,-1.6],.065);pist(braccio,[0,1.46,-1.7],[0,1.28,-3.95+.72],.06);pist(avam,[0,.3,-.36],[0,-1.32,-.5],.05)
 return {root,torre,braccio,avam,benna,/** posa: rotazioni di torretta, braccio, avambraccio e benna */posa(t,b,a,c){torre.rotation.y=t;braccio.rotation.x=b;avam.rotation.x=a;benna.rotation.x=c}}
}
function carrellone(){
 const B=base('carrellone',{alto:.98,barre:false}),{q,A,root,TE}=B,ros=std(0xb8231c,.45,.15),yp=.96,a=1.9,b=q.dietro-.25
 // collo d'oca: alto sopra la ralla, poi scende al piano di carico
 for(const s of [-1,1]){const S=new T.Shape([[-.85,1.3],[-.85,1.52],[1.35,1.52],[2.15,1.02],[b,1.02],[b,.72],[2.0,.72],[1.2,1.24]].map(p=>new T.Vector2(...p))),e=new T.ExtrudeGeometry(S,{depth:.16,bevelEnabled:false});e.rotateY(-PI/2);TE.add(ros,e,s*.62+.08,0,0)}
 TE.box(ros,0,1.45,-.75,2.44,.16,.18,.02);TE.box(A.alluminio,0,1.545,.2,2.4,.03,1.95,.004);for(let z=a+.35;z<b-.1;z+=.23)TE.box(A.legno,0,yp+.055,z,1.06,.05,.215,.004);for(const s of [-1,1])for(let z=a+.35;z<q.assi[0]-.75;z+=.23)TE.box(A.legno,s*.9,yp+.055,z,.7,.05,.215,.004)
 for(const s of [-1,1]){TE.box(ros,s*1.24,.93,(a+b)/2+.15,.06,.16,b-a-.3,.01);for(let z=a+.8;z<q.assi[0]-.8;z+=1.1)TE.add(A.acciaio,new T.TorusGeometry(.055,.013,8,18),s*1.285,.9,z,0,PI/2,0);TE.box(A.acciaio,s*.9,yp+.068,(q.assi[0]+q.assi.at(-1))/2,.66,.025,q.assi.at(-1)-q.assi[0]+1.1,.004)}
 for(let z=a+.6;z<b;z+=1.25)TE.box(A.telaio,0,.82,z,2.3,.12,.08,.01)
 // strisce bianche e rosse e pannelli "trasporto eccezionale"
 for(const s of [-1,1])for(let i=0;i<6;i++)TE.box(i%2?A.rosso:A.bianco,s*1.285,1.0,q.dietro-.5-i*.17,.01,.12,.17,0)
 TE.box(A.telaio,0,.62,b+.18,2.4,.16,.1,.02);B.luci(.78);TE.in(root)
 {const t=cartello('CARICO ECCEZIONALE',1.5,.24,{W:900,H:144,sfondo:'#f4c21a',colore:'#121416'});t.position.set(0,.62,b+.242);root.add(t)}
 // rampe: ritte in viaggio, a terra quando si scarica
 const rampe=new T.Group();rampe.position.set(0,yp-.02,b+.05);root.add(rampe);{const R=banco();for(const s of [-1,1]){for(const k of [-.28,.28])R.box(ros,s*.85+k,0,1.05,.07,.12,2.15,.01);for(let i=0;i<11;i++)R.box(A.acciaio,s*.85,.05,.1+i*.195,.62,.05,.05,.004)}R.in(rampe)}
 const mezzo=escavatore();root.add(mezzo.root);const zc=5.05,terra=q.dietro+4.3
 // catene che lo tengono fermo
 const catene=new T.Group();root.add(catene);{const S=banco();for(const [x,z,u,w] of [[-1.25,a+.8,-.9,zc-1.2],[1.25,a+.8,.9,zc-1.2],[-1.25,zc+2.6,-.9,zc+1.3],[1.25,zc+2.6,.9,zc+1.3]])S.asta(A.acciaio,[x,.95,z],[u,1.45,w],.022,6);S.in(catene)}
 const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)}
 return {...B,mezzo,anima(r){const t=r.scarico||0,su=r.pieno||t,g=t?sm(t/1.6)*(1-sm((t-7.8)/1.2)):0;rampe.rotation.x=-1.36+1.79*g;catene.visible=!!r.pieno&&!t;mezzo.root.visible=!!su
  const k=t?sm((t-1.8)/5.6):0,z=zc+(terra-zc)*k,fine=b+.05,L=2.1,giu=z<fine-.6?0:z>fine+L+.9?1:sm((z-fine+.6)/(L+1.5));mezzo.root.position.set(0,(yp+.08)*(1-giu),z);mezzo.root.rotation.set(.38*Math.sin(PI*giu),PI,0);mezzo.posa(0,-.06+.12*k,-.35,.9)}}
}
const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)}
let CARTONE=null
/** un bancale di scatoloni fasciati: legno sotto, tre strati di cartone, reggette */
function bancale(B,x,y,z,n=0){
 const A=materiali(),C=CARTONE??=[std(0xb98d5c,.9),std(0xa87c4c,.9),std(0xc9a272,.88)],w=.98,d=1.16
 for(const k of [-.44,0,.44]){B.box(A.legno,x+k*w,y+.05,z,.1,.1,d,0);B.box(A.legno,x,y+.125,z+k*d,w,.022,.13,0)}for(const k of [-.22,.22])B.box(A.legno,x,y+.125,z+k*d,w,.022,.11,0)
 for(let i=0;i<4;i++)for(const a of [-1,1])for(const b of [-1,1]){const t=((n*7+i*3+a+2*b)%3+3)%3;B.box(C[t],x+a*w*.244,y+.14+.2+i*.4,z+b*d*.244,w*.478,.392,d*.478,0)}
 for(const k of [-.28,.28])B.box(A.nero,x,y+.94,z+k*d,w+.006,1.604,.02,0);B.box(A.nero,x,y+.94,z,.02,1.604,d+.004,0)
}
/** i sei bancali scaricati, in un pezzo solo appoggiato a terra */
export function bancali(){const g=new T.Group(),B=banco();for(let k=0;k<3;k++)for(const s of [-1,1])bancale(B,s*.55,0,1.25-k*1.25,k*2+s);B.in(g);return g}
/** grafica lunga quanto il fianco: due onde e il nome della ditta (inventata) */
let FIANCO=null
function fianco(){
 if(FIANCO)return FIANCO
 const c=document.createElement('canvas'),W=c.width=2048,H=c.height=400,x=c.getContext('2d');x.fillStyle='#eef1f3';x.fillRect(0,0,W,H)
 const onda=(col,a,b,k)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,H);x.lineTo(0,a);x.bezierCurveTo(W*.28,a-k,W*.5,b+k,W,b);x.lineTo(W,H);x.closePath();x.fill()};onda('#f08a1c',300,196,40);onda('#123f73',326,236,40);onda('#0c2c52',362,318,26)
 x.fillStyle='#123f73';x.font='800 150px "Barlow Condensed",Arial';x.textBaseline='middle';x.fillText('RIVIERA TRASPORTI',150,132);x.fillStyle='#f08a1c';x.font='600 46px "Barlow Condensed",Arial';x.fillText('LOGISTICA · FRESCO · DISTRIBUZIONE',156,226)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return FIANCO=new T.MeshStandardMaterial({map:t,roughness:.36})
}
/** semirimorchio furgonato rigido: cassa chiusa, gruppo frigo, due porte a libro e sponda idraulica che rientra sotto */
function furgonato(){
 const B=base('furgonato',{alto:1.24}),{q,A,root,TE}=B,z0=-1.55,z1=q.dietro-.06,L=z1-z0,zc=(z0+z1)/2,yf=1.33,yt=3.98,H=yt-yf,W=1.27,D=q.dietro
 for(const s of [-1,1])TE.box(A.telaio,s*.46,1.1,(z1+.4)/2,.1,.3,z1-.4,.01);for(let z=1.2;z<z1;z+=1.25)TE.box(A.telaio,0,1.19,z,2.4,.1,.07,.005)
 // cassa: pianale, tetto, testata e fianchi con lo spessore vero, così da aperta si vede dentro
 const chiaro=std(0xdfe3e6,.5),grana=std(0x4a4037,.85);TE.box(A.telaio,0,yf-.035,zc,2*W-.04,.05,L,0);TE.box(grana,0,yf+.002,zc,2*W-.12,.02,L-.02,0)
 for(const s of [-1,1]){TE.box(chiaro,s*(W-.045),(yf+yt)/2,zc,.05,H-.02,L-.02,0);const g=new T.PlaneGeometry(L-.1,H-.2);TE.add(fianco(),g,s*W,(yf+yt)/2+.01,zc,0,s*PI/2,0)
  // profili di alluminio, montanti d'angolo arrotondati, paracolpi basso
  TE.box(A.alluminio,s*(W-.03),yf+.02,zc,.09,.2,L,.02);TE.box(A.alluminio,s*(W-.04),yt-.05,zc,.1,.13,L,.03);TE.box(A.alluminio,s*(W-.05),(yf+yt)/2,z0+.05,.12,H,.14,.05);TE.box(A.alluminio,s*(W-.05),(yf+yt)/2,z1-.02,.12,H,.1,.02)
  for(let z=.2;z<z1-.4;z+=1.2)TE.box(A.giallo,s*(W+.017),yf+.02,z,.006,.055,.75,0)
  for(let z=.4;z<z1;z+=2.6)TE.box(A.arancio,s*(W+.012),yt-.05,z,.02,.04,.1,0)}
 TE.box(chiaro,0,yt-.02,zc,2*W-.06,.05,L,0);TE.box(A.bianco,0,yt+.012,zc,2*W-.1,.02,L-.06,0);TE.box(A.bianco,0,(yf+yt)/2,z0+.03,2*W-.1,H-.04,.07,.02)
 // telaio posteriore con le luci in alto
 TE.box(A.alluminio,0,yt-.05,z1-.01,2*W-.02,.14,.1,.02);TE.box(A.alluminio,0,yf-.05,z1,2*W-.02,.16,.12,.02);for(const s of [-1,1])TE.box(B.stop,s*1.08,yt-.05,z1+.045,.16,.05,.02,0)
 // gruppo frigo sulla testata: griglia, ventola, pannello
 TE.box(A.bianco,0,3.1,z0-.15,1.95,1.25,.32,.07);TE.box(A.nero,0,3.36,z0-.315,1.5,.5,.02,.02);for(let i=0;i<7;i++)TE.box(A.plastica,0,3.16+i*.066,z0-.33,1.44,.02,.02,0,.5);TE.box(A.plastica,0,2.68,z0-.312,1.7,.2,.02,.01);TE.box(A.telaio,.55,2.86,z0-.315,.3,.1,.02,.005);TE.tubo(A.nero,[[-.7,2.5,z0-.12],[-.72,1.9,z0-.06],[-.7,1.3,z0-.04]],.03,14,7)
 // cassa portabancali e serbatoio del frigo sotto il telaio
 TE.box(A.nero,0,.72,4.55,2.24,.5,1.25,.03);for(const s of [-1,1])TE.box(A.acciaio,s*1.125,.78,4.55,.02,.05,.3,0);TE.cil(A.alluminio,-.86,.82,3.45,.2,.72,'z',22)
 parafanghi(TE,A.nero,q);for(const s of [-1,1])TE.box(A.nero,s*1.05,.52,q.assi.at(-1)+.72,.44,.56,.02,.005);B.luci(1.0);TE.in(root)
 // porte: cerniera sullo spigolo, due cremonesi per anta con maniglia
 const ante=[-1,1].map(s=>{const g=new T.Group(),P=banco(),w=W-.02,h=H-.14,x=-s*(w/2+.02);g.position.set(s*(W+.02),yf+.05+h/2,z1+.09);P.box(A.bianco,x,0,-.03,w,h,.055,.012);P.box(A.guarnizione,x,0,-.06,w-.02,h-.02,.01,0);P.box(chiaro,x,0,-.068,w-.09,h-.09,.012,0)
  for(const k of [.34,.86]){P.cil(A.acciaio,-s*k*w,0,.035,.017,h+.03,'y',10);for(const y of [-.46,-.2,.2,.46])P.box(A.acciaio,-s*k*w,y*h,.022,.09,.05,.045,.006);P.box(A.acciaio,-s*(k*w-.14),-.2*h+(k>.5?.1:0),.05,.3,.035,.018,.006)}
  for(const y of [-.42,-.14,.14,.42])P.box(A.acciaio,-s*.07,y*h,.004,.17,.07,.022,.004);for(let i=0;i<6;i++)P.box(i%2?A.rosso:A.bianco,-s*(.1+i*.19),-h/2+.06,.0,.17,.06,.006,0)
  P.in(g);const t=cartello(s<0?'RIVIERA':'TRASPORTI',.98,.26,{W:420,H:112,colore:'#123f73',font:'800 104px "Barlow Condensed",Arial'});t.position.set(-s*(w/2+.02),.42,.0035);g.add(t);root.add(g);return [g,s]})
 // sponda idraulica: di solito chiusa sotto il telaio, fa anche da barra paraincastro
 const sponda=new T.Group();{const S=banco();S.box(A.acciaio,0,0,0,2.34,.06,1.7,.015);for(let i=0;i<9;i++)S.box(A.alluminio,0,.034,-.7+i*.175,2.2,.008,.05,0);S.box(A.telaio,0,-.02,.85,2.36,.13,.05,.01);for(let i=0;i<8;i++)S.box(i%2?A.rosso:A.bianco,-1.05+i*.3,-.02,.878,.28,.09,.006,0);S.in(sponda);root.add(sponda)}
 const bracci=new T.Group();{const S=banco();for(const s of [-1,1])S.box(A.telaio,s*.8,0,0,.09,.14,1.1,.01);S.in(bracci);root.add(bracci)}
 // carico: le prime tre file scendono, le altre restano dentro
 const zf=k=>D-.8-k*1.25,coppie=[0,1,2].map(k=>{const g=new T.Group(),S=banco();for(const s of [-1,1])bancale(S,s*.55,0,0,k*2+s);S.in(g);root.add(g);return g}),fondo=new T.Group();{const S=banco();for(const k of [3,4,5])for(const s of [-1,1])bancale(S,s*.55,yf+.012,zf(k),k*2+s);S.in(fondo,false);root.add(fondo)}
 const giu=.62,alto=yf-.02,terra=.05,zp=D+.92,za=D-.93
 return {...B,anima(r){const t=r.scarico||0,a=4.5*sm(r.anta||0),su=!!r.pieno||t>0,aperto=(r.anta||0)>.01;for(const [g,s] of ante)g.rotation.y=s*a
  fondo.visible=su&&aperto
  let y=giu,z=za;if(t){z=za+(zp-za)*(sm((t-1)/.9)-sm((t-11.6)/.8));y=giu+(alto-giu)*sm((t-1.9)/.6)
   for(let k=0;k<3;k++){const u=t-2.6-k*2.8;if(u>1)y=alto+(terra-alto)*sm((u-1)/.7);if(u>2.2)y=k<2?terra+(alto-terra)*sm((u-2.2)/.6):terra+(giu-terra)*sm((u-2.2)/.6)}}
  sponda.position.set(0,y,z);bracci.position.set(0,(y+.75)/2,D-.45);bracci.visible=t>1;bracci.rotation.x=Math.atan2(.75-y,1.1)
  coppie.forEach((g,k)=>{g.visible=su&&aperto;const u=t-2.6-k*2.8,p=t?sm(u):0,q2=t?sm((u-1.7)/.5):0,fine=D+4.9-k*1.25;g.position.set(0,yf+.012,zf(k)+(zp-.05-zf(k))*p+(fine-zp+.05)*q2);if(u>1)g.position.y=q2>.98?0:Math.max(0,(y+.04)*(1-q2))})}}
}
const FAI={cisterna,ribaltabile,carrellone,furgonato}
/** un rimorchio pronto: aggiorna(r, cassone, {tail, brake}, dt) lo mette al suo posto */
export function rimorchio3d(tipo){
 const R=FAI[tipo]();R.root.rotation.order='YXZ'
 return {root:R.root,tipo,mezzo:R.mezzo,aggiorna(r,c,{tail=0,brake=false}={},y=0){R.root.position.set(r.x,y,r.z);R.root.rotation.y=-r.a;for(const [w,s] of R.ruote)w.rotation.x=-r.rotola*s;R.piedini.position.y=.46*(1-r.piedini);R.stop.emissiveIntensity=brake?3.2:.08+tail*1.1;R.anima?.(r,c)}}
}
