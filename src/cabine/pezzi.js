// Pezzi degli abitacoli: volanti, bocchette, manopole, leve del cambio, freni a mano, strumenti, targhette. R = Raccolta, F = foglio dei disegni.
// Ogni pezzo si appoggia su una matrice M: x destra, y in su lungo la superficie, z verso fuori.
import * as T from 'three'
import {Raccolta,trave,telo,piastra,lastra,cornice,sagoma,rett,stringi,taglio,tornito} from './forme.js'
import * as D from './pannelli.js'
import {stemma,TONDI} from './stemmi.js'
const G=Math.PI/180
export const mov=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
export const su=(M,...a)=>M.clone().multiply(mov(...a))
const cerchio=(r,n=28)=>[...Array(n)].map((_,i)=>[Math.cos(i/n*Math.PI*2)*r,Math.sin(i/n*Math.PI*2)*r])
const cil=(r0,r1,h,n=20)=>new T.CylinderGeometry(r1,r0,h,n).rotateX(Math.PI/2).translate(0,0,h/2)
/** sagome di bocchette e mozzi */
export const FORME={
 rett:(w,h)=>rett(w,h),
 esa:(w,h)=>[[-w/2,0],[-w*.31,-h/2],[w*.31,-h/2],[w/2,0],[w*.31,h/2],[-w*.31,h/2]],
 esav:(w,h)=>[[-w/2,-h*.26],[0,-h/2],[w/2,-h*.26],[w/2,h*.26],[0,h/2],[-w/2,h*.26]],
 trap:(w,h)=>[[-w*.36,-h/2],[w*.36,-h/2],[w/2,h/2],[-w/2,h/2]],
 trapg:(w,h)=>[[-w/2,-h/2],[w/2,-h/2],[w*.36,h/2],[-w*.36,h/2]],
 losa:(w,h)=>[[-w/2,-h/2],[w*.34,-h/2],[w/2,h/2],[-w*.34,h/2]],
 losb:(w,h)=>[[-w*.34,-h/2],[w/2,-h/2],[w*.34,h/2],[-w/2,h/2]],
 tri:(w,h)=>[[-w*.17,-h/2],[w*.17,-h/2],[w/2,h*.3],[w*.4,h/2],[-w*.4,h/2],[-w/2,h*.3]],
 scudo:(w,h)=>[[-w*.24,-h/2],[w*.24,-h/2],[w*.46,-h*.1],[w/2,h*.34],[w*.36,h/2],[-w*.36,h/2],[-w/2,h*.34],[-w*.46,-h*.1]],
 ala:(w,h)=>[[-w/2,-h*.1],[-w*.2,-h/2],[w*.2,-h/2],[w/2,-h*.1],[w/2,h*.42],[w*.2,h/2],[-w*.2,h/2],[-w/2,h*.42]]}
/** bocchetta dell'aria. t: 'tonda' o una sagoma; dentro: 'righe','elica','croce','sfera'; bordo e lam = rivestimenti */
export function bocca(R,M,o){
 const {t='rett',w=.11,h=.06,r=.006,n=4,vert=false,bordo='satin',f=.0045,sp=.009,lam='plast',pomolo='satin',dentro='righe',due=0,rz=0}=o;if(rz)M=su(M,0,0,0,0,0,rz)
 if(t==='tonda'){const q=w/2,i=q-f;R.metti(bordo,tornito([[i,-.006],[i,sp*.8],[i+f*.3,sp],[q-f*.3,sp],[q,sp*.5],[q,-.006]],40),M);R.metti('buio',new T.CircleGeometry(i,32),su(M,0,0,.0012))
  if(dentro==='elica'){for(let k=0;k<n*3;k++){const a=k/(n*3)*Math.PI*2;R.metti(lam,new T.BoxGeometry(i*.72,.0016,sp*.8),su(M,Math.cos(a)*i*.6,Math.sin(a)*i*.6,sp*.42,0,0,a).multiply(mov(0,0,0,.5)))}R.metti(pomolo,tornito([[0,sp+.002],[i*.2,sp+.0015],[i*.26,sp*.8],[i*.26,0]],24),M);return}
  if(dentro==='sfera'){R.metti(lam,new T.SphereGeometry(i*.97,28,14,0,Math.PI*2,0,Math.PI/2).rotateX(Math.PI/2).scale(1,1,.5),su(M,0,0,.0015,.18));for(const y of [-.4,0,.4])R.metti('buio',new T.BoxGeometry(i*1.35*Math.sqrt(1-y*y),i*.17,.004),su(M,0,y*i,i*.45*Math.sqrt(1-y*y)+.0008,.18-y*.5));return}
  lamelle(R,M,cerchio(i),n,vert,sp,lam);if(dentro==='croce')R.metti(lam,new T.BoxGeometry(.003,i*1.96,sp*.9),su(M,0,0,sp*.5));if(pomolo)R.metti(pomolo,cil(i*.14,i*.12,.004,16),su(M,0,0,sp-.001));return}
 const P=(FORME[t]||FORME.rett)(w,h),q=stringi(P,f);if(bordo)R.metti(bordo,cornice(P,f,sp,r),M);R.metti('buio',new T.ShapeGeometry(sagoma(q,Math.max(.001,r-f*.5)),4),su(M,0,0,.0012))
 const parti=due?[-1,1]:[0];for(const k of parti)lamelle(R,k?su(M,k*w/4,0,0):M,k?stringi(rett(w/2,h),f):q,n,vert,sp,lam);if(due)R.metti(bordo||lam,new T.BoxGeometry(f*1.4,h-f,sp),su(M,0,0,sp/2))
 if(pomolo)for(const k of parti)R.metti(pomolo,lastra(vert?.005:.012,vert?.012:.005,.003,.0015,.0008),su(M,k*w/4,0,sp-.001))
}
function lamelle(R,M,P,n,vert,sp,m){const Q=vert?P.map(([x,y])=>[y,x]):P,a=Math.min(...Q.map(p=>p[1])),b=Math.max(...Q.map(p=>p[1]));for(let i=0;i<n;i++){const y=a+(b-a)*(i+.5)/n,s=taglio(Q,y);if(!s)continue;const l=s[1]-s[0]-.001,c=(s[0]+s[1])/2;R.metti(m,new T.BoxGeometry(vert?.0018:l,vert?l:.0018,sp*.85),vert?su(M,y,c,sp*.45,0,.32):su(M,c,y,sp*.45,.32))}}
/** disegno appoggiato: d = funzione da pannelli.js; sotto = spessore del tasto dietro */
export function tela(R,F,M,w,h,d,{sp=.003,r=.003,m='liscio',k=1,tondo=false,trasp=false}={}){
 if(sp>0)tondo?R.metti(m,tornito([[0,sp],[w/2+.0006,sp],[w/2+.0014,sp-.0008],[w/2+.0014,-.004]],32),M):R.metti(m,lastra(w+.002,h+.002,sp,r,.0008),M)
 R.metti(trasp?'tavT':'tav',F.tela(w,h,d,{k,tondo,r:tondo?0:Math.min(r,h*.45)}),su(M,0,0,sp+.0005))}
/** scritta o stemma senza fondo */
export const targa=(R,F,M,t,w,h,o={})=>R.metti('tavT',F.tela(w,h,D.scritta(t,o),{k:1.4}),su(M,0,0,.0008))
export function fregio(R,F,M,n,w,{fondo=null,z=.0006,anello=null}={}){const tondo=TONDI.has(n);if(anello)R.metti(anello,tornito([[w/2,-.002],[w/2,z+.0006],[w/2+.0008,z+.0014],[w/2+.0022,z+.0006],[w/2+.0022,-.002]],36),M);R.metti(tondo?'tav':'tavT',F.tela(w,w,stemma(n,tondo?fondo||'#101113':null),{tondo,k:1.6}),su(M,0,0,z))}
/** manopola: r raggio, d sporgenza; tipo 'liscia','rigata','leva' (a farfalla),'palo'; corona = disegno attorno */
export function pomo(R,F,M,{r=.016,d=.016,m='liscio',cap='satin',tipo='rigata',corona=null,ink,fondo,base=null,giro=-.6}={}){
 if(corona){const w=r*3;R.metti('tav',F.tela(w,w,D.corona(corona,ink,fondo),{tondo:true,k:1.4}),su(M,0,0,.0008))}
 if(base)R.metti(base,tornito([[r*1.18,-.003],[r*1.18,.002],[r*1.1,.003],[r,.003]],32),M)
 if(tipo==='palo'){R.metti(m,cil(r*.4,r*.4,d*.5,14),M);R.metti(cap,tornito([[r*.4,d*.45],[r*.95,d*.55],[r,d*.75],[r*.8,d*.96],[0,d]],24),M);return}
 if(tipo==='leva'){R.metti(m,tornito([[r,0],[r*.96,d*.45],[r*.9,d*.5],[0,d*.5]],28),M);R.metti(m,piastra(sagoma([[-r*.2,-r*.95],[r*.2,-r*.95],[r*.17,r*.95],[-r*.17,r*.95]],r*.12),d,.0012),su(M,0,0,0,0,0,giro));R.metti('bianco',new T.BoxGeometry(r*.07,r*.5,.0006),su(M,0,0,d+.0004,0,0,giro).multiply(mov(0,r*.62)));return}
 R.metti(m,tornito([[r,-.002],[r*.95,d*.86],[r*.88,d],[r*.72,d]],32),M);if(tipo==='rigata')for(let i=0;i<20;i++){const a=i/20*Math.PI*2;R.metti(m,new T.BoxGeometry(r*.09,r*.11,d*.8),su(M,Math.cos(a)*r*.99,Math.sin(a)*r*.99,d*.42,0,0,a))}
 R.metti(cap,tornito([[r*.78,d*.9],[r*.76,d+.0008],[r*.7,d+.0014],[0,d+.0014]],28),M);R.metti('bianco',new T.BoxGeometry(r*.09,r*.34,.0008),su(M,0,0,d+.0016,0,0,giro).multiply(mov(0,r*.46)))
}
/** fila di interruttori a levetta: n pezzi larghi w in tutto */
export function levette(R,M,n,w,{m='cromo',base='liscio',h=.022,r=.0032,l=.017,plancia=true}={}){if(plancia)R.metti(base,lastra(w,h,.002,.003,.0008),M);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*w/n,g=i%3===1?.42:-.42;R.metti(m,tornito([[r*1.7,.0015],[r*1.7,.004],[r*1.1,.005],[r*1.1,.0015]],12),su(M,x,0,0));R.metti(m,cil(r*.55,r,l,10),su(M,x,0,.003,g))}}
/** tasti a bilanciere veri, uno accanto all'altro */
export function bilancieri(R,F,M,L,w,h,{m='liscio',ink='#eef1f4',passo=1.12,vert=false}={}){const q=L.split(' ');q.forEach((n,i)=>{const k=(i-(q.length-1)/2)*(vert?h:w)*passo,A=su(M,vert?0:k,vert?-k:0,0);if(n==='.')return;R.metti('buio',lastra(w*1.05,h*1.05,.0012,.002,0),A);R.metti(m,lastra(w,h,.0055,.0022,.0014),su(A,0,0,0,i%2?.07:-.05));if(n!=='_')R.metti('tavT',F.tela(w*.8,h*.7,(c,W,H)=>D.icona(c,n,W/2,H/2,Math.min(W,H)*.95,ink),{k:1.2}),su(A,0,0,.0068))})}
/** strumento tondo con la sua ghiera */
export function tondino(R,F,M,r,d,{bordo='cromo',f=.12,sp=.006}={}){R.metti('tav',F.tela(r*2,r*2,d,{tondo:true,k:1.3}),su(M,0,0,sp*.35));R.metti(bordo,tornito([[r*(1-f*.4),0],[r*(1-f*.4),sp*.7],[r,sp],[r*(1+f),sp*.6],[r*(1+f*1.1),-.004]],36),M)}
// ---- volante
const NERO='corona'
/**
 * Volante intero nel suo piano (centro 0,0; z verso chi guida). Torna {gira, ferma, rim}.
 * o: {R, rho, forma:'tondo'|'piatto'|'squadro', piatto, e, w: piano della corona, fette:[[da,a,rivestimento]] in gradi (0 destra, 90 alto), presa, cuci,
 *  razze:[{a, w0, w1, m, d, r, z, fori, sp}], pad:{t,w,h,y,m,b,z,r}, st:[stemma, larghezza, y], tasti:[[x,y,w,h,icone sinistra,icone destra,rz]], pomi:[[x,y,r,rivestimento,testo]],
 *  palette:{m,l,h,fisse}, leve:'nere'|'cromo'|'sottili'|null, colonna, clacson}
 */
export function volante(o,F){
 const g=new Raccolta(),k=new Raccolta(),{R:r0=.172,rho=.0158,forma='tondo',piatto=.8,e=2.6,w=-.0155,fette=[],presa=.1,cuci=null,razze=[],pad={},st=null,tasti=[],pomi=[],palette=null,leve='nere',colonna='plast',schiaccia=1.12}=o
 const raggio=a=>{const c=Math.cos(a),s=Math.sin(a);if(forma==='squadro')return r0/(Math.abs(c)**e+Math.abs(s)**e)**(1/e);if(forma==='piatto'&&s<0){const q=r0*piatto/Math.max(.02,-s),n=14;return (r0**-n+q**-n)**(-1/n)}return r0},pt=a=>{const r=raggio(a);return [Math.cos(a)*r,Math.sin(a)*r]}
 const bozzi=a=>{let m=0;for(const c of [.5,Math.PI-.5])m=Math.max(m,Math.exp(-((((a-c+Math.PI)%(2*Math.PI)-Math.PI)/.2)**2)));return m*presa}
 const sez=(u,v,s=1)=>{const a=-Math.PI/2+u*2*Math.PI,[x,y]=pt(a),[x0,y0]=pt(a-.01),[x1,y1]=pt(a+.01),l=Math.hypot(x1-x0,y1-y0),nx=(y1-y0)/l,ny=-(x1-x0)/l,q=Math.PI*1.25+v*2*Math.PI,k=rho*(1+bozzi((a+4*Math.PI)%(2*Math.PI)))*s;return [x+nx*Math.cos(q)*k,y+ny*Math.cos(q)*k,w+Math.sin(q)*k*schiaccia]}
 const dove=u=>{const d=((-90+u*360)%360+360)%360;for(const [a,b,m] of fette){const p=(a%360+360)%360,q=(b%360+360)%360;if(p<=q?d>=p&&d<=q:d>=p||d<=q)return m}return NERO}
 telo(g,u=>dove(u),(u,v)=>sez(u,v),forma==='tondo'?96:120,14)
 // giunti fra un rivestimento e l'altro, e cucitura sul lato interno
 for(const [a,b] of fette)if((b-a+360)%360>14)for(const d of [a,b]){const u=((d+90)%360+360)%360/360,P=[];for(let i=0;i<=16;i++)P.push(sez(u,i/16,1.02));trave(g,'buio',P.slice(0,16),.0009,.0009,{n:16,lati:4,chiusa:true})}
 if(cuci){const P=[];for(let i=0;i<72;i++){const u=i/72,a=sez(u,.92),b=sez(u,.92,1.03);if(dove(u)===NERO||cuci===true)P.push(b);void a}if(P.length>10)trave(g,'filo',P,.0011,.0009,{n:120,lati:4,chiusa:P.length===72})}
 const pz=pad.z??.004,pb=pad.b??.012
 // razze
 for(const q of razze){const a=q.a*G,d=q.d||0,r1=raggio(a)-rho*.5,ri=q.r??.02,z0=q.z??pz-.008,z1=w-.001,L=r1-ri,w0=(q.w0??.04)/2,w1=(q.w1??.03)/2,sp=q.sp??.007,gl=q.gola??.0,S=new T.Shape();S.moveTo(0,-w0);S.quadraticCurveTo(L*.55,-w0*(1-gl)*.55-w1*(1-gl)*.45,L,-w1);S.lineTo(L,w1);S.quadraticCurveTo(L*.55,w0*(1-gl)*.55+w1*(1-gl)*.45,0,w0);S.closePath()
  if(q.fori){const n=q.fori;for(let i=0;i<n;i++){const x=L*(.3+.56*(n>1?i/(n-1):.4)),r=(w0+(w1-w0)*x/L)*(q.foro??.5),H=new T.Path();H.absarc(x,0,r,0,Math.PI*2,true);S.holes.push(H)}}
  if(q.vuota){const H=sagoma(stringi([[L*.12,-w0*.92],[L*.92,-w1*.92],[L*.92,w1*.92],[L*.12,w0*.92]],q.vuota).reverse(),.003,new T.Path());S.holes.push(H)}
  const M=mov(0,0,0,0,0,a).multiply(mov(ri,d,z0-sp,0,Math.atan2(z0-z1,L),0));g.metti(q.m||'razza',piastra(S,sp,Math.min(.0024,sp*.36),2,10),M);if(q.sopra)g.metti(q.sopra,piastra(sagoma(stringi([[L*.02,-w0],[L*.96,-w1],[L*.96,w1],[L*.02,w0]],q.orlo??.005),.004),.0022,.0008,2),su(M,0,0,sp-.0006))}
 // mozzo
 if(pad.t!==null){const {t='tondo',w:pw=.13,h:ph=.13,y:py=0,m:pm='mozzo',r:pr=.02,sp=.026}=pad;g.metti(pm,piastra(t==='tondo'?sagoma(cerchio(pw/2,36),.004):sagoma((FORME[t]||FORME.rett)(pw,ph),pr),sp,pb,5,10),mov(0,py,pz-sp))
  if(pad.bordo)g.metti(pad.bordo,piastra(t==='tondo'?sagoma(cerchio(pw/2+.003,40),.004):sagoma(stringi((FORME[t]||FORME.rett)(pw,ph),-.003),pr),sp*.5,.002,2,10),mov(0,py,pz-sp*1.02))
  if(pad.cuci&&t!=='tondo'){const P=stringi((FORME[t]||FORME.rett)(pw,ph),pb*.95);trave(g,'filo',P.map(([x,y])=>[x,y+py,pz-.0005]),.0007,.0007,{n:64,lati:4,chiusa:true})}
  if(pad.vite)for(let i=0;i<6;i++){const a=i*60*G+.5;g.metti('satin',cil(.0036,.0032,.003,10),mov(Math.cos(a)*pad.vite,Math.sin(a)*pad.vite+py,pz-.001))}}
 if(st){const [n,l,y=0,an=null,z=0]=st;fregio(g,F,mov(0,y,pz+.0008+z),n,l,{anello:an})}
 for(const [x,y,tw,th,L,L2,rz=0,ko={}] of tasti)for(const s of [-1,1]){const I=s<0?L:L2??L;if(!I)continue;tela(g,F,mov(s*x,y,pz-(ko.z??.006),0,s*(ko.ry??-.12),s*rz),tw,th,D.tasti(I,ko),{sp:.004,r:ko.r??.004,m:ko.m||'liscio',k:1.3})}
 for(const [x,y,r,m,tx,ko={}] of pomi){const M=mov(x,y,pz-(ko.z??.006));if(ko.tipo==='manettino'){g.metti('liscio',tornito([[r*1.25,0],[r*1.25,.004],[r,.005],[r,0]],28),M);g.metti(m,tornito([[r*.8,.004],[r*.78,.012],[0,.0125]],24),M);g.metti(m,piastra(sagoma([[-r*.24,-r*.3],[r*.24,-r*.3],[r*.16,r*1.15],[-r*.16,r*1.15]],r*.1),.015,.001),su(M,0,0,0,0,0,ko.giro??.5));continue}
  if(ko.tipo==='pomo'){pomo(g,F,M,{r,d:.011,m:'liscio',cap:m});continue}
  g.metti('satin',tornito([[r*1.14,0],[r*1.14,.005],[r,.006],[r,0]],28),M);g.metti(m,tornito([[r,.003],[r*.96,.0062],[0,.0066]],28),M);if(tx)g.metti('tavT',F.tela(r*1.7,r*1.7,(c,W,H)=>tx.split('|').forEach((t,i,q)=>D.icona(c,t,W/2,H*(.5+(i-(q.length-1)/2)*.32),W*(q.length>1?.62:.8),ko.ink||'#fff')),{k:1.6}),su(M,0,0,.0072))}
 // palette del cambio: con il volante o fisse al piantone
 if(palette){const {m='satin',l=.036,h=.13,x=.078,y=.012,fisse=false,z=-.034}=palette,P=[[x,y-h*.42],[x+l,y-h*.5],[x+l*1.25,y],[x+l,y+h*.5],[x+l*.1,y+h*.4],[x-l*.1,y]];for(const s of [-1,1]){const M=mov(0,0,z);if(s<0)M.multiply(new T.Matrix4().makeScale(-1,1,1));(fisse?k:g).metti(m,piastra(sagoma(P,.008),.004,.0012,2),M);tela(fisse?k:g,F,mov(s*(x+l*.82),y+h*.24,z+.004),.011,.011,D.scritta(s<0?'–':'+',{k:'#f2f4f6',f:'700 '}),{sp:0,trasp:true})}}
 // piantone e leve
 if(colonna){trave(k,colonna,[[0,-.004,-.03],[0,-.006,-.09],[0,-.012,-.19],[0,-.02,-.36]],t=>.034+t*.022,t=>.034+t*.02,{n:10,lati:16,quadra:3,fuori:[1,0,0]})}
 if(leve){const cr=leve==='cromo'||leve==='sottili',m=cr?'cromo':'liscio',a=leve==='sottili'?.0032:.0055,b=leve==='sottili'?.0032:.0085;for(const s of [-1,1]){if(leve==='sottili'&&s>0&&!o.leva2)continue;trave(k,m,[[s*.03,.008,-.07],[s*.09,.018,-.066],[s*.15,.026,-.058]],a,b,{n:8,lati:8,quadra:2.4});if(leve==='sottili')k.metti('liscio',new T.SphereGeometry(.008,14,10),mov(s*.153,.0265,-.058));else k.metti(cr?'liscio':'satin',new T.BoxGeometry(.004,.0175,.012),mov(s*.126,.0225,-.061))}}
 return {gira:g,ferma:k,rim:{R:raggio(.17)*1,rho,w,phi:.17}}
}
// ---- cambio. M sulla consolle: x destra, y verso il muso, z in su
const manico=(R,M,m,f,h)=>{ // testa del pomello: f = 'palla','pera','cil','T','fungo'
 if(f==='palla')R.metti(m,new T.SphereGeometry(.0215,28,20).translate(0,0,h),M)
 else if(f==='cil')R.metti(m,tornito([[.009,h-.045],[.0135,h-.042],[.0148,h],[.0148,h+.018],[.012,h+.0225],[0,h+.024]],28),M)
 else if(f==='pistola'){R.metti('satin',lastra(.026,.03,.012,.006,.002),su(M,0,.004,h-.012));for(const s of [-1,1])R.metti(m,new T.CapsuleGeometry(.0135,.062,5,16).scale(.62,1,1.15),su(M,s*.0065,-.012,h+.024,-1.12))}
 else if(f==='fungo')R.metti(m,tornito([[.008,h-.05],[.012,h-.03],[.022,h-.008],[.026,h+.006],[.022,h+.016],[.01,h+.021],[0,h+.022]],32),M)
 else if(f==='T'){trave(R,m,[[-.036,-.004,h-.002],[-.018,.002,h+.006],[0,.004,h+.009],[.018,.002,h+.006],[.036,-.004,h-.002]],.0135,.012,{n:12,lati:12,fuori:[0,0,1]})}
 else R.metti(m,tornito([[.0085,h-.06],[.013,h-.045],[.0165,h-.02],[.0225,h],[.0235,h+.01],[.019,h+.02],[.01,h+.0245],[0,h+.0255]],30).scale(1,1.12,1),M)
}
/** t: 'cuffia','cancelletto','auto','joystick','rotore','tasti','ponte','stelo'. h altezza, p forma del pomello, m rivestimento */
export function leva(R,F,M,o){
 const {t='cuffia',h=.105,p='pera',m='corona',w=.09,l=.12,base='satin',cuffia='sotto',n=5,inc=-.12,bordo='satin',L='P R N D',punta=true}=o,q=su(M,0,0,0,inc)
 if(t==='cuffia'||t==='stelo'){
  if(t==='cuffia'){R.metti(bordo,cornice(rett(w,l),.006,.004,o.r??.016),M);telo(R,cuffia,(u,v)=>{const a=u*Math.PI*2,k=v,e=3.4,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**(2/e)*(w/2-.006),y=Math.sign(s)*Math.abs(s)**(2/e)*(l/2-.006),r=(1-k)**1.5*(1+.05*Math.sin(k*19)*(1-k)),z=k*h*.62,A=.011;return [x*r+c*A*(1-r),y*r+s*A*(1-r)-Math.sin(inc)*z,z]},28,12)}
  R.metti(o.asta||'cromo',cil(.0058,.005,h,14),q);manico(R,q,m,p,h);if(punta)R.metti('tav',F.tela(.024,.024,D.marce(n,o.ink,o.fondo),{tondo:true,k:1.6}),su(q,0,0,h+(p==='palla'?.0216:p==='cil'?.0242:p==='fungo'?.0222:.0257)));return}
 if(t==='cancelletto'){ // piastra con le feritoie, asta sottile, palla
  R.metti(base,lastra(w,l,.004,.01,.0012),M);const s=w*.25,g=.0058,a=l*.34;for(const x of [-s,0,s])R.metti('buio',lastra(g,a*2,.0004,.0028,0),su(M,x,0,.0041));R.metti('buio',lastra(s*2+g,g,.0004,.0028,0),su(M,0,0,.0042));for(const [x,y] of [[-1,-1],[1,-1],[-1,1],[1,1]])R.metti('satin',cil(.0035,.003,.002,10),su(M,x*(w/2-.009),y*(l/2-.009),.004));R.metti('cromo',cil(.0052,.0048,h,14),q);manico(R,q,m,p,h);if(punta)R.metti('tav',F.tela(.024,.024,D.marce(n,o.ink,o.fondo),{tondo:true,k:1.6}),su(q,0,0,h+(p==='palla'?.0216:.0257)));return}
 if(t==='auto'){R.metti(bordo,cornice(rett(w,l),.005,.004,o.r??.01),M);R.metti('nero',lastra(w-.008,l-.008,.0025,.008,.0004),M);R.metti('buio',lastra(.014,l*.72,.0006,.003,0),su(M,-w*.12,0,.0026));R.metti('tav',F.tela(.014,l*.66,D.prnd(L),{k:1.3}),su(M,w*.28,0,.0032));const A=su(M,-w*.12,-l*.16,0,inc);R.metti(o.asta||'cromo',cil(.0062,.0055,h,14),A);manico(R,A,m,p,h);if(o.tasto)R.metti(o.tasto,cil(.006,.0055,.006,14),su(A,-.02,0,h,0,-Math.PI/2));return}
 if(t==='joystick'){ // leva elettronica: base larga e becco
  R.metti(base,lastra(w,l,.003,o.r??.014,.001),M);const P=o.sag||[[-.021,0],[.021,0],[.023,.035],[.019,.052],[-.019,.052],[-.023,.035]];telo(R,(u,v)=>v>.74&&punta?o.testa||m:m,(u,v)=>{const a=u*Math.PI*2,c=Math.cos(a),s=Math.sin(a),e=3,k=v<.82?.72+.28*Math.sin(v/.82*Math.PI/2):Math.sqrt(Math.max(0,1-((v-.82)/.18)**2)),x=Math.sign(c)*Math.abs(c)**(2/e)*(o.lx??.021)*k,y=Math.sign(s)*Math.abs(s)**(2/e)*(o.ly??.034)*k,z=v*h;return [x,y+z*(o.becco??-.18),z]},26,14);tela(R,F,su(M,-.004,(o.becco??-.18)*h-.004,h+.0006),.02,.024,D.scritta('P',{k:'#f2f4f6',f:'700 '}),{sp:0,trasp:true});void P;return}
 if(t==='rotore'){R.metti('satin',tornito([[w*.5,-.002],[w*.5,.003],[w*.46,.004],[w*.43,.004]],40),M);pomo(R,F,M,{r:w*.42,d:h,m:base,cap:'satin',tipo:'rigata',giro:.7});tela(R,F,su(M,0,w*.75,0),w*1.1,.012,(c,W,H)=>'PRNDS'.split('').forEach((s,i)=>D.icona(c,s,W*(i+.5)/5,H/2,H*1.2,i===3?'#ff6a4a':'#e8ecf0')),{sp:.0006});return}
 if(t==='tasti'){const q=L.split(' '),v=o.vert,a=o.a||.026,b=o.b||.026;q.forEach((s,i)=>{const d=(i-(q.length-1)/2)*(v?b:a)*1.14;tela(R,F,su(M,v?0:d,v?-d:0,0),a,b,D.tasti(s,{fondo:'#0c0d0f',tasto:o.tasto||'#1c1d21',ink:i===0||s==='P'?'#ff8a6a':'#f0f3f6'}),{sp:o.sp??.006,r:o.tondi?a/2:.004,m:o.mb||'liscio',tondo:!!o.tondi,k:1.3})});return}
 if(t==='ponte'){trave(R,base,[[0,-l/2,0],[0,-l*.34,h*.8],[0,0,h],[0,l*.34,h*.86],[0,l/2,0]],w/2,.006,{n:18,lati:12,quadra:5,fuori:[1,0,0]});const q=L.split(' ');q.forEach((s,i)=>tela(R,F,su(M,(i-(q.length-1)/2)*w*.9/q.length,-l*.06,h+.0055),w*.8/q.length,.026,D.tasti(s,{ink:s==='R'?'#ff5a4a':'#f0f3f6'}),{sp:.0025,k:1.3}))}
}
/** freno a mano a leva fra i sedili: l lunghezza */
export function freno(R,M,{l=.21,m='corona',punta='satin',a=.2,cuffia='sotto'}={}){const y=k=>k*l,z=k=>.012+Math.sin(a)*l*k;trave(R,'plast',[[0,-l*.45,.01],[0,-l*.1,.012],[0,l*.16,z(.16)]],.012,.009,{n:6,lati:10,fuori:[1,0,0]});trave(R,m,[[0,y(.12),z(.12)],[0,y(.4),z(.42)],[0,y(.75),z(.76)],[0,y(.96),z(.97)]],.0135,.0125,{n:12,lati:12,fuori:[1,0,0]});R.metti(punta,tornito([[.0085,0],[.0085,.012],[.006,.0145],[0,.015]],18),su(M||mov(),0,0,0));void cuffia;return R}
/** pedaliera */
export function pedali(R,x,n=3,m='satin',{y=.44,z=-.8}={}){const L=n===3?[[-.095,.052,.055],[.0,.052,.055],[.095,.042,.11]]:[[-.02,.085,.055],[.095,.042,.12]];for(const [d,w,h] of L){const M=mov(x+d,y+(h>.08?-.005:.012),z,-.5);R.metti(m,lastra(w,h,.006,.006,.0014),M);for(let i=0;i<Math.round(h/.013);i++)R.metti('gomma',lastra(w*.8,.004,.0018,.0015,.0004),su(M,0,-h/2+.009+i*.013,.0058));trave(R,'buio',[[x+d,y,z-.004],[x+d,y+.1,z-.08]],.006,.006,{retta:true,lati:6})}R.metti('gomma',lastra(.06,.16,.006,.006,.0014),mov(x-(n===3?.19:.17),y,z,-.55))}
