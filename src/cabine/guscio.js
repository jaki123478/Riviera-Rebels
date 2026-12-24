// Il guscio dell'abitacolo: montanti, tetto, porte, sedili, zona dietro, specchi e roll-bar, sulle misure vere della carrozzeria.
import * as T from 'three'
import {trave,telo,piastra,lastra,cornice,sagoma,rett,stringi,tornito,lungo} from './forme.js'
import {mov,su,FORME,tela,pomo,targa} from './pezzi.js'
import * as D from './pannelli.js'
import {COLMO} from '../portiere.js'
const ALT=[.3,.5,.7,.8,.9,1,1.1,1.2,1.3,1.5,1.7]
const mix=(a,b,t)=>a+(b-a)*t
/** misure in coordinate dell'abitacolo (base del parabrezza y .82, z -1.1). g = riga di guscio.json */
export function misure(g,o={}){
 const [zb,yb,hw]=g.b,w=ALT.map((a,i)=>[a-yb+.82,g.w[i]]).filter(q=>q[1]),largo=y=>lungo(w,y,true)[0],Y=y=>y-yb+.82,a=o.a??g.a??Math.min(.32,Math.max(0,-.22-(g.h[0]-zb-1.1))),Z=z=>z-zb-1.1+a
 const d={a,hw,yb,zb,hy:Y(g.h[1]),hz:Z(g.h[0]),t:Y(g.t),zr:Math.max(.62,Z(g.zr??1.8)),largo,cinta:o.cinta??.815,cp:o.cp??.27,zB:o.zB??.42}
 d.W=Math.min(hw-.045,largo(d.cinta)-.05);d.zA=-1.1+a+d.cp*(1-a);d.Wt=Math.min(d.W-.05,Math.max(.42,largo(d.hy-.03)-.05));d.tetto=y=>y;d.pavimento=o.pavimento??Math.max(.2,Math.min(.34,.36-(yb-.85)*.25))
 d.x=-hw*.385;d.eye=[d.x,Math.min(o.occhio??1.06,d.t-.135),o.oz??.18];return d
}
/** montanti, traversa, cielo, alette, pavimento, paratia sotto la plancia */
/** ali: raccolte dei due lati, per le porte che si portano via il tetto */
export function guscio(R,d,o={},ali=null){
 const {W,Wt,hy,hz,t,zr,zA,cinta,zB,pavimento:p}=d,{mont='mont',spess=.034,alto='cielo',aperta=false,alette=true,aletta='cielo',cielo='cielo',plafo='luce',tettuccio=null,montB=true}=o,zT=hz+(o.zT??.13),zC=Math.max(zB+.25,zr)
 const yR=z=>{const k=Math.min(1,Math.max(0,(z-hz)/(zr-hz)));return mix(hy,t-.028,Math.sin(Math.min(1,k*2.4)*Math.PI/2))-(k>.55?((k-.55)/.45)**2*(o.cala??.05):0)},WR=z=>{const k=Math.min(1,Math.max(0,(z-zT)/(zr-zT)));return Wt+.012*Math.sin(k*Math.PI)-k*k*(o.strozza??.05)}
 d.yR=yR;d.WR=WR
 for(const s of [-1,1]){
  // montante anteriore: dal piede alla traversa, più largo in basso
  const A=[[s*(W+.01),cinta-.05,zA-.02],[s*mix(W,Wt,.3),mix(cinta,hy,.33),mix(zA,zT,.31)],[s*mix(W,Wt,.7),mix(cinta,hy,.72),mix(zA,zT,.68)],[s*Wt,hy-.022,zT]];trave(R,mont,A,k=>mix(spess*1.35,spess,Math.min(1,k*2)),.017,{n:14,lati:12,quadra:3,fuori:[s*.75,.1,.66]})
  R.metti('nero',lastra(.05,.05,.004,.012,.001),mov(s*(W-.012),cinta-.012,zA+.03,0,-s*1.15,0))
  if(aperta)continue
  // longherina del tetto e montante centrale
  for(const [q,r,Q] of ali?[[zT-.01,zB+.03,ali[s]],[zB+.045,zC-.05,R]]:[[zT-.01,zC-.05,R]]){const L=[];for(let i=0;i<=5;i++){const z=mix(q,r,i/5);L.push([s*WR(z),yR(z)-.045,z])}trave(Q,mont,L,.024,.022,{n:16,lati:10,quadra:3})}
  if(montB)trave(R,o.montB2||mont,[[s*(W+.012),cinta-.06,zB+.03],[s*mix(W,WR(zB),.5),mix(cinta,yR(zB),.5),zB+.02],[s*WR(zB+.02),yR(zB)-.04,zB+.05]],.05,.02,{n:10,lati:12,quadra:3,fuori:[s,.1,0]})
  if(!o.senzaMan&&s>0)trave(R,'liscio',[[s*(WR(.05)-.015),yR(.05)-.05,-.06],[s*(WR(.05)-.045),yR(.05)-.085,-.02],[s*(WR(.05)-.045),yR(.05)-.085,.1],[s*(WR(.05)-.015),yR(.05)-.05,.14]],.0075,.0075,{n:12,lati:8})
  if(o.cintura!==false)trave(R,'gomma',[[s*(WR(zB)-.02),yR(zB)-.12,zB-.012],[s*(mix(W,WR(zB),.4)-.03),mix(cinta,yR(zB),.4),zB-.005],[s*(W-.02),.45,zB+.02]],.023,.0012,{n:10,lati:6,quadra:6,fuori:[s,0,0]})
 }
 // traversa sopra il parabrezza
 trave(R,mont,[[-Wt-.01,hy-.024,zT],[-Wt*.72,hy-.006,mix(zT,hz,.62)],[0,hy+.004,hz],[Wt*.72,hy-.006,mix(zT,hz,.62)],[Wt+.01,hy-.024,zT]],.036,aperta?.02:.014,{n:24,lati:12,quadra:3,fuori:[0,1,0]})
 if(!aperta){const bordoZ=x=>{const k=Math.abs(x)/Wt;return mix(hz+.01,zT,k*k)},K=o.centina??.03
  const tetto=(u,v)=>{const q=u*2-1,x=q*Wt,z=mix(bordoZ(x),zC,v);return [q*(WR(z)+.01),yR(z)-Math.abs(q)**2.6*K-.004,z]}
  if(ali){const c=COLMO/(2*Wt);telo(R,cielo,(u,v)=>tetto(.5-c+u*2*c,v),6,22);for(const s of [-1,1])for(const [Q,k,m] of [[ali[s],0,13],[R,1,9]])telo(Q,cielo,(u,v)=>{const w=s<0?u*(.5-c):.5+c+u*(.5-c),zz=bordoZ((w*2-1)*Wt),t=(zB+.04-zz)/(zC-zz);return tetto(w,k?mix(t,1,v):v*t)},6,m)}else telo(R,cielo,tetto,16,22)
  if(tettuccio){const [a,b,m]=tettuccio;R.metti(m||'vetro',lastra(Wt*1.36,b-a,.004,.04,.001),mov(0,yR((a+b)/2)-.012,(a+b)/2,Math.PI/2))}
  if(plafo)R.metti('liscio',lastra(.15,.085,.014,.02,.004),mov(0,yR(hz+.1)-.012,hz+.1,Math.PI/2)),R.metti('luce',lastra(.03,.018,.002,.004,.0004),mov(-.04,yR(hz+.1)-.0265,hz+.12,Math.PI/2)),R.metti('luce',lastra(.03,.018,.002,.004,.0004),mov(.04,yR(hz+.1)-.0265,hz+.12,Math.PI/2))}
 if(alette&&!aperta)for(const s of [-1,1]){const x=s*W*.44,z=hz+.105+(o.alZ||0),M=mov(x,yR(z)-.017-(o.alY||0),z,Math.PI/2-.13,-s*.1);R.metti(aletta,lastra(Math.min(.38,W*.62),.125,.014,.022,.005),M);R.metti('buio',lastra(.1,.03,.0006,.004,0),su(M,0,-.01,.0142))}
 // pavimento, tunnel e paratia
 R.metti('moq',new T.BoxGeometry(W*2,.02,1.75),mov(0,p,-.2));telo(R,'moq',(u,v)=>[(u*2-1)*(W+.02),mix(p,.62,v),mix(-.86,-1.02,v)*(1-d.a*.4)],4,4);R.metti('buio',new T.PlaneGeometry(W*2.06,.44),mov(0,.56,-1.0+d.a*.8))
 for(const x of [d.x,-d.x])R.metti('gomma',lastra(.4,.62,.006,.04,.002),mov(x,p+.012,-.42,-Math.PI/2))
}
const SENO=Math.PI/2,onda3=(L,u)=>{const t=Math.min(1,Math.max(0,(u-.08)/.9));return ((2*t*t-3*t+1)*L[0]+(4*t-4*t*t)*L[1]+(2*t*t-t)*L[2])/100}
/** le due linee che dividono il pannello: altezza (0 vetro, 1 fondo) per ogni u da davanti a dietro */
export const linee=o=>{const [a,b]=o.fascia||[.32,.52];return [u=>o.linea1?onda3(o.linea1,u):a,u=>o.linea2?onda3(o.linea2,u):b]}
/** quanto rientra il pannello dalla fiancata, a v (0 vetro, 1 fondo) e u: pancia in alto, fascia di mezzo appena incassata */
export function spessore(o={}){const {pancia=.03,onda=.018}=o,[A,B]=linee(o);return (v,u=.5)=>{const b=Math.sin(Math.min(1,v*2.2)*SENO),q=v<.06?(1-v/.06)**2:0,a=A(u),c=B(u),k=o.linea1?Math.min(1,Math.max(0,Math.min(v-a,c-v)/.03)):0;return pancia*Math.sin(Math.min(1,v*1.5)*Math.PI)*.6+onda*b*(v>.5?1-(v-.5)*1.5:1)-q*.03-.007*k*(2-k)}}
/** scheda della porta più il disegno del pannello (sportelli_dati.js): la scheda comanda su materiali, maniglie e pezzi che mancano, il disegno su linee e posizioni */
export function unisciDisegno(d,o={},g){
 if(!g)return o;const Z=x=>mix(d.zA-.02,d.zB+.03,x/100),Y=y=>d.cinta-(d.cinta-d.pavimento)*y/100,r={...o,linea1:g.linea1,linea2:g.linea2,cuciture:g.cuciture},b=g.bracciolo,t=g.tiro,G=g.casse?.find(c=>c.r>4)
 for(const z of ['alta','media','bassa'])r[z]??=g[z];if(o.bordo===undefined)r.bordo=g.filetto;if(o.brac!==null&&b){r.brac??=b.materiale;r.bracL=[Z(b.x1),Z(b.x2)];r.bracYY=[Y(b.y1),Y(b.y2)];r.bracW=b.sporge/100}
 if(!o.tira&&t&&t.tipo!=='cordino'&&o.man!=='cordino'){const [p,q]=t.x1<t.x2?[[t.x1,t.y1],[t.x2,t.y2]]:[[t.x2,t.y2],[t.x1,t.y1]];r.tira=[Z(p[0]),Z(q[0]),Y(p[1]),t.materiale,t.tipo==='cinghia'?.015:.0105,Y(q[1])]}
 if(!o.manP&&g.maniglia)r.manP=[Z(g.maniglia.x),Y(g.maniglia.y)];if(o.manovella&&g.manovella)r.manovella=[Z(g.manovella.x),Y(g.manovella.y)]
 if(o.cassa!==null&&G)r.cassa=[Z(G.x),Y(G.y),G.r/100];if(o.cassa!==null)r.fischi=(g.casse||[]).filter(c=>c.r<=4).slice(0,2).map(c=>[Z(c.x),Y(c.y),c.r/100]);if(o.tasca!==false)r.tascaP=g.tasca?[Z(g.tasca.x1),Z(g.tasca.x2),Y(g.tasca.y),g.tasca.alta/100]:null
 return r
}
/** porte: pannello dalla cintura al pavimento con bracciolo, maniglia, casse, tasti o manovelle. RR = raccolte dei due lati */
export function porte(RR,F,d,o={}){
 const {W,cinta,zA,zB,pavimento:p}=d,{alta='sopra',media='inserto',bassa='porta',fascia=[.32,.52],brac='sotto',bracY=.6,bracW=.055,bracL=[-.5,.22],man='leva',manM='satin',manP=[-.36,.71],cassa=[-.52,.47,.075],tira=null,manovella=false,tasca=true,onda=.018,vern=false,bordo=null,tasti='su giu su giu',salita=0,luce=false,bracYY=[bracY,bracY],fischi=[],tascaP=[-.52,.16,p+.12,.07],cuciture=false}=o,prof=spessore(o),[LA,LB]=linee(o)
 void onda;void fascia
 const z0=zA-.12,z1=zB+.05
 for(const s of [-1,1]){
  const R=RR[s],sup=(u,v)=>[s*(W-prof(v,u)),mix(cinta+salita*u,p,v),mix(z0,z1,u)],k1=.25,k2=.5
  // le righe della maglia seguono le linee: i materiali si dividono senza scalini
  telo(R,(u,w)=>w<k1?vern?'vern':alta:w<k2?media:bassa,(u,w)=>{const a=LA(u),b=LB(u);return sup(u,w<k1?a*w/k1:w<k2?mix(a,b,(w-k1)/(k2-k1)):mix(b,1,(w-k2)/(1-k2)))},16,20)
  const at=(z,y,sp=0)=>{const u=(z-z0)/(z1-z0),v=Math.min(1,Math.max(0,(cinta+salita*u-y)/(cinta-p))),q=sup(u,v);return mov(q[0]-s*sp,y,z,0,-s*Math.PI/2)}
  // spigolo in alto e filetto
  trave(R,vern?'vern':o.spalla||alta,[0,.25,.5,.75,1].map(u=>{const q=sup(u,.0);return [q[0]-s*.004,q[1]+.002,q[2]]}),.028,.012,{n:12,lati:10,quadra:3})
  if(bordo)for(const v of [LA,LB])trave(R,bordo,[0,.2,.4,.6,.8,1].map(u=>{const q=sup(u,v(u));return [q[0]-s*.002,q[1],q[2]]}),.0026,.0026,{n:14,lati:6})
  if(luce)trave(R,'luce',[0,.25,.5,.75,1].map(u=>{const q=sup(u,LB(u)+.012);return [q[0]-s*.002,q[1],q[2]]}),.0012,.0012,{n:12,lati:5})
  if(cuciture)for(const [L,k] of [[LA,-.022],[LB,.022]])trave(R,'filo',[0,.2,.4,.6,.8,1].map(u=>{const q=sup(u,L(u)+k);return [q[0]-s*.0004,q[1],q[2]]}),.0012,.0012,{n:14,lati:4})
  // bracciolo
  if(brac){const [q,r]=bracL,by=z=>mix(bracYY[0],bracYY[1],Math.min(1,Math.max(0,(z-q)/(r-q)))),X=z=>at(z,by(z)).elements[12];trave(R,brac,[[X(q)+s*.01,by(q)+.035,q],[X(q+.1)-s*bracW*.5,by(q+.12)+.012,q+.12],[X(mix(q,r,.6))-s*bracW*.5,by(mix(q,r,.62)),mix(q,r,.62)],[X(r)-s*bracW*.4,by(r),r]],bracW*.62,.02,{n:16,lati:12,quadra:3.2});if(tasti)tela(R,F,mov(X(q+.17)-s*bracW*.5,by(q+.17)+.028,q+.17,-Math.PI/2+.05),.05,.07,D.tasti(tasti.replace(/^(\S+ \S+) /,'$1|'),{ink:'#e9edf1'}),{sp:.004})}
  // maniglia interna
  {const M=at(manP[0],manP[1],.004);if(man==='leva'){R.metti('buio',lastra(.115,.036,.003,.014,.0008),M);R.metti(manM,lastra(.082,.017,.009,.008,.003),su(M,s*.008,0,.003,0,s*.1))}else if(man==='tasto')tela(R,F,M,.028,.028,D.tasti('chi',{}),{sp:.005});else if(man==='cordino'){trave(R,o.cordM||'rosso',[[M.elements[12],manP[1],manP[0]-.07],[M.elements[12]-s*.03,manP[1]-.012,manP[0]],[M.elements[12],manP[1],manP[0]+.07]],.011,.0022,{n:12,lati:8,quadra:5,fuori:[0,1,0]});for(const q of [-.07,.07])R.metti('cromo',new T.CylinderGeometry(.007,.007,.006,14).rotateX(Math.PI/2),at(manP[0]+q,manP[1],.004))}else if(man==='cromo'){R.metti('cromo',tornito([[.013,0],[.013,.006],[.008,.012],[0,.013]],20),M);R.metti('cromo',lastra(.085,.011,.006,.0045,.002),su(M,-s*.034,.0,.013))}}
  // maniglione o cinghia per tirare
  if(tira){const [q,r,y,m='sotto',g=.012,y2=y]=tira,e=Math.min(.3,.035/Math.max(.05,Math.hypot(r-q,y2-y))),P=(t,sp,su)=>{const z=mix(q,r,t),v=mix(y,y2,t);return [at(z,v).elements[12]-s*sp,v+su,z]};trave(R,m,[P(0,0,0),P(e,.045,.004),P(1-e,.045,.004),P(1,0,0)],g,g*.8,{n:16,lati:10,quadra:3})}
  if(manovella){const M=at(manovella[0],manovella[1],.006);R.metti('cromo',tornito([[.017,0],[.017,.005],[.01,.012],[0,.013]],22),M);R.metti('cromo',lastra(.012,.085,.006,.005,.002),su(M,0,-.036,.012));pomo(R,F,su(M,0,-.072,.016),{r:.0095,d:.02,m:'liscio',cap:'liscio',tipo:'liscia'})}
  if(cassa){const [z,y,r]=cassa,M=at(z,y,.004);tela(R,F,M,r*2,r*2,D.altoparlante(o.cassaF||'#17181b'),{sp:.004,tondo:true});R.metti(o.cassaB||'liscio',tornito([[r,0],[r,.005],[r*1.05,.006],[r*1.09,0]],36),M)}
  for(const [z,y,r] of fischi){const M=at(z,y,.003);tela(R,F,M,r*2,r*2,D.altoparlante('#1b1c20'),{sp:.003,tondo:true})}
  if(tasca&&tascaP){let [q,r,y,h]=tascaP;if(cassa&&cassa[0]+cassa[2]>q&&cassa[0]<r&&Math.abs(cassa[1]-y)<cassa[2]+h)q=cassa[0]+cassa[2]+.035;const m=(q+r)/2,X=z=>at(z,y).elements[12];trave(R,'buio',[[X(q)-s*.012,y+h*.42,q+.02],[X(m)-s*.03,y+h*.42,m],[X(r)-s*.016,y+h*.42,r-.02]],.002,.018,{n:8,lati:6,fuori:[0,1,0]});trave(R,bassa,[[X(q)-s*.014,y,q],[X(m)-s*.042,y-.005,m],[X(r)-s*.022,y,r]],h/2,.012,{n:10,lati:10,quadra:4,fuori:[s,0,0]})}
 }
}
/**
 * Sedile a x. o: {A centro, B fianchi, C guscio, fianco: quanto abbracciano, l larghezza, h altezza schienale, testa:'unita'|'staccata'|'anelli'|'bassa'|'guscio', inc, cinture, cuci, stemma, y, z}
 */
export function sedile(R,F,x,d,o={}){
 const {A='sedA',B='sedB',C='liscio',fianco=.05,l=.5,h=.62,testa='unita',inc=.3,cinture=null,cuci=null,y=.5,z=.28,spalle=.94,vita=.86,st=null,panca=false,bordo=null,cus=.5}=o,ci=Math.cos(inc),si=Math.sin(inc),w=l/2
 // cuscino: davanti più alto, fianchi rialzati
 const cu=(u,v)=>{const q=u*2-1,e=Math.abs(q),f=fianco*.75*Math.max(0,(e-.55)/.45)**1.6;return [x+q*w*(1-.05*v),y+f-.012*(1-e*e)*0+.018*Math.sin(v*Math.PI)-.045*Math.max(0,v-.86)/.14*(v>.86?1:0)-.05*(1-v)*.6+(e>.97?-.05:0),z+.12-v*cus]}
 telo(R,(u)=>Math.abs(u*2-1)<.62?B:A,cu,22,16);telo(R,A,(u,v)=>{const q=u*2-1,p=cu(u,1);return [p[0],mix(p[1],y-.13,v),p[2]+.02*v]},12,4);for(const s of [0,1])telo(R,C,(u,v)=>{const p=cu(s,u);return [p[0]+(s?1:-1)*.012*Math.sin(v*Math.PI),mix(p[1],y-.17,v),p[2]]},8,3)
 // schienale: larghezza che cambia salendo, fianchi in avanti
 const alto=testa==='unita'||testa==='guscio'?h+.19:h,larg=v=>{const k=v*alto/h;if(k<1)return w*lungo([[0,vita],[.35,.98],[.72,spalle],[1,spalle*.8]],k)[0];return w*mix(spalle*.8,.44,Math.min(1,(k-1)/.22))},Q=(px,py,pz)=>[x+px,y-.01+py*ci+pz*si,z+.13+py*si-pz*ci]
 const fr=(u,v)=>{const q=u*2-1,e=Math.abs(q),k=v*alto/h,W=larg(v)*(1-Math.max(0,(v-.93)/.07)**2*.25),f=fianco*Math.max(0,(e-.5)/.5)**1.5*(k<.8?1:Math.max(.15,1-(k-.8)*3)),g=e>.96?-.05:0;return Q(q*W,v*alto,.045+f+g+.014*Math.sin(Math.min(1,k*1.1)*Math.PI)*(1-e*e)+(k>1.02?.02*Math.min(1,(k-1.02)/.1):0)-(v>.95?((v-.95)/.05)**2*.045:0))},di=(u,v)=>{const q=u*2-1,W=larg(v)*(1-Math.max(0,(v-.93)/.07)**2*.25);return Q(q*W,v*alto,-.045*Math.sqrt(Math.max(0,1-q*q*.9)))}
 telo(R,(u,v)=>Math.abs(u*2-1)<.58&&v<.72?B:A,fr,24,26);telo(R,C,di,14,16);for(const s of [0,1])telo(R,C,(u,v)=>{const a=fr(s,u),b=di(s,u);return a.map((p,i)=>mix(p,b[i],v))},16,2)
 if(cuci)for(const s of [.21,.79]){const P=[];for(let i=1;i<9;i++){const p=fr(s,i/11);P.push([p[0],p[1]+.001,p[2]-.0015])}trave(R,cuci,P,.0022,.0016,{n:18,lati:5})}
 if(bordo){const P=[];for(let i=0;i<=12;i++)P.push(fr(0,i/12));for(let i=1;i<6;i++)P.push(fr(i/6,1));for(let i=12;i>=0;i--)P.push(fr(1,i/12));trave(R,bordo,P,.006,.006,{n:44,lati:6})}
 // testata
 if(testa==='staccata'||testa==='anelli'||testa==='bassa'){const b=testa==='bassa'?.012:.055,M=new T.Matrix4().makeRotationX(inc*.75).setPosition(...Q(0,h+b+.075,.03));if(testa==='anelli'){R.metti(A,cornice(rett(.25,.13),.032,.05,.045,.008),su(M,0,0,-.025))}else{telo(R,A,(u,v)=>{const a=u*Math.PI*2,e=3.2,c=Math.cos(a),s=Math.sin(a),k=Math.sin(v*Math.PI)**.32;const p=new T.Vector3(Math.sign(c)*Math.abs(c)**(2/e)*.135*k,Math.sign(s)*Math.abs(s)**(2/e)*(testa==='bassa'?.055:.085)*k,mix(-.045,.045,v)).applyMatrix4(M);return p.toArray()},24,10)}for(const s of [-1,1])R.metti('cromo',new T.CylinderGeometry(.006,.006,b+.05,10),su(M,s*.055,-.085-b/2+.01,-.004))}
 if(testa==='guscio'||cinture)for(const s of [-1,1]){const M=new T.Matrix4().makeRotationX(inc).setPosition(...Q(s*w*.42,h*.93,.062));R.metti('buio',lastra(.085,.034,.0016,.012,.0004),su(M,0,0,.0))}
 if(cinture)for(const s of [-1,1])trave(R,cinture,[Q(s*w*.42,h*.93,.07),Q(s*w*.38,h*.6,.075),Q(s*w*.26,h*.28,.09),Q(s*w*.06,h*.08,.1)],.024,.0016,{n:12,lati:6,quadra:6,fuori:[1,0,0]})
 if(st){const M=new T.Matrix4().makeRotationX(inc).setPosition(...Q(0,h*1.12,.093));targa(R,F,su(M,0,0,-.002,0,Math.PI),st[0],st[1]||.09,st[2]||.03,{k:st[3]||'#d8dce0',f:st[4]||'italic 700 '})}
 void panca;void mov
}
/** tutto quello che sta dietro ai sedili. t: 'motore','panca','berlina','sw','furgone','aperta','corsa' */
export function dietro(R,F,d,o={}){
 const {W,cinta,zB,zr,pavimento:p,t}=d,{t:tipo='panca',m='sotto',cont='moq',vetro=.5,sedi={},alt=null}=o,yR=d.yR,WR=d.WR,lato=(z0,z1,m1)=>{for(const s of [-1,1])telo(R,(u,v)=>v<.45?m1||m:cont,(u,v)=>[s*(W+.012-.03*Math.sin(v*Math.PI)),mix(cinta+(o.sale??.02)*u,p,v),mix(z0,z1,u)],10,10)}
 const parete=(z,y0,y1,mm,inc=0)=>telo(R,mm,(u,v)=>{const y=mix(y0,y1,v);return [(u*2-1)*(y>cinta?mix(W,WR(z),(y-cinta)/Math.max(.05,yR(z)-cinta)):W+.01),y-Math.abs(u*2-1)**3*(v>.9&&y>cinta+.05?.03:0),z-inc*(v)]},12,8)
 if(tipo==='aperta'){lato(zB,.72,m);parete(.62,p,cinta-.02,cont);telo(R,cont,(u,v)=>[(u*2-1)*W,cinta-.02+.02*Math.sin(v*Math.PI),mix(.62,.95,v)],6,5);telo(R,o.capote||'gomma',(u,v)=>{const a=v*Math.PI;return [(u*2-1)*(W-.02),cinta+.005+Math.sin(a)*.055,.86-Math.cos(a)*.1]},10,10);return}
 if(tipo==='motore'||tipo==='corsa'){const z=o.z??.6,y0=o.davanzale??cinta+.04,inc=o.inc??-.06,Yt=yR(z)-.03;lato(zB,z+.05,m);parete(z,p,y0,m,inc);parete(z+.014,p,y0,'buio',inc)
  // spalle ai lati e cornice del lunotto
  const wv=vetro;for(const s of [-1,1])telo(R,o.spalla||'mont',(u,v)=>{const y=mix(y0,Yt+.03,v),a=wv*(1-.12*v),b=mix(W+.01,WR(z)+.01,v);return [s*mix(a,b,u),y,z-inc*mix(.8,1,v)]},4,6);trave(R,'liscio',[[-wv,y0,z-inc*.8],[wv,y0,z-inc*.8],[wv*.88,Yt,z-inc],[-wv*.88,Yt,z-inc]],.008,.008,{n:40,lati:6,chiusa:true,retta:false})
  if(o.doghe)for(let i=0;i<o.doghe;i++)R.metti('liscio',lastra(wv*1.9,.05,.006,.006,.001),mov(0,mix(y0,Yt,(i+.4)/o.doghe)+.03,z+.18+i*.09,-1))
  if(tipo==='corsa')for(const s of [-1,1])telo(R,'gabbia',(u,v)=>[s*(W+.01),mix(cinta,p,v),mix(zB,z,u)],3,3);return}
 if(tipo==='furgone'){const z=o.z??.62;lato(zB,z,m);parete(z,p,yR(z)+.02,m);R.metti('vetro',lastra(.5,.24,.004,.03,.001),mov(0,yR(z)-.34,z-.012,0,Math.PI));R.metti('liscio',cornice(rett(.54,.28),.02,.008,.035),mov(0,yR(z)-.34,z-.006,0,Math.PI));return}
 // panca dietro, montanti posteriori, cappelliera
 const zs=o.zs??(tipo==='panca'?.86:1.02),posti=o.posti??(tipo==='panca'?2:3),zf=Math.max(zr,zs+.28),lun=o.lun??.42
 lato(zB,zf+.3,m);telo(R,cont,(u,v)=>[(u*2-1)*W,p+.12*v,mix(.55,zs-.1,v)],4,4)
 const passo=posti===2?W*.92:W*.62;for(let i=0;i<posti;i++)sedile(R,F,(i-(posti-1)/2)*passo,d,{l:posti===2?W*.86:W*.62,h:o.hs??.5,z:zs,y:.5,inc:.38,fianco:posti===2?.03:.012,testa:o.testaP??'bassa',cus:.42,vita:.98,spalle:1,...sedi})
 const aperto=tipo==='sw',zz=aperto?Math.max(zf,zs+.6):zf
 if(!aperto){telo(R,o.capp||'liscio',(u,v)=>[(u*2-1)*(W+.01),cinta+.05-.015*v,mix(zs+.2,zz+lun,v)],6,4)}else{telo(R,cont,(u,v)=>[(u*2-1)*(W+.01),mix(p+.18,p+.2,v),mix(zs+.3,zz+.2,v)],4,4);parete(zz+.2,p,cinta+.02,m)}
 for(const s of [-1,1])trave(R,'mont',aperto?[[s*(W+.01),cinta-.02,zz+.18],[s*mix(W,WR(zr),.5),mix(cinta,yR(zr),.5),zz+.12],[s*WR(zr),yR(zr)-.035,zr-.02]]:[[s*(W+.01),cinta,zz+lun*.9],[s*mix(W,WR(zr),.6),mix(cinta,yR(zr),.6),mix(zz+lun,zr,.62)],[s*(WR(zr)-.005),yR(zr)-.04,zr-.03]],o.montC??.075,.02,{n:12,lati:12,quadra:3,fuori:[s,.1,0]})
 trave(R,'mont',[[-WR(zr),yR(zr)-.035,zr],[0,yR(zr)-.004,zr+.02],[WR(zr),yR(zr)-.035,zr]],.03,.014,{n:14,lati:10,quadra:3,fuori:[0,1,0]});if(aperto)for(const s of [-1,1])trave(R,'mont',[[s*(W+.01),cinta,zs+.12],[s*WR(zs),yR(zs)-.04,zs+.1]],.045,.018,{n:6,lati:10,quadra:3,retta:true,fuori:[s,.1,0]});void alt;void t
}
/** roll-bar: 'intera' con croci alle porte, 'mezza' dietro ai sedili */
export function gabbia(R,d,{t='intera',m='gabbia',r=.0205,z=.5}={}){
 const {W,Wt,hy,zA,cinta,pavimento:p}=d,yR=d.yR,WR=d.WR,q=(P,n=16)=>trave(R,m,P,r,r,{n,lati:12,quadra:2}),x=WR(z)-.05,yt=yR(z)-.06,b=W-.05
 q([[-b,p,z],[-b,cinta-.05,z],[-x,yt-.05,z],[-x+.06,yt,z],[0,yt+.008,z],[x-.06,yt,z],[x,yt-.05,z],[b,cinta-.05,z],[b,p,z]],50);q([[-b+.02,cinta-.12,z],[x-.03,yt-.03,z]],2);q([[b-.02,cinta-.12,z],[-x+.03,yt-.03,z]],2);q([[-b,cinta-.18,z],[b,cinta-.18,z]],2)
 for(const s of [-1,1])q([[s*(x-.03),yt-.02,z],[s*(b-.1),p+.25,z+.72]],2)
 if(t==='mezza')return
 for(const s of [-1,1]){q([[s*(W-.04),p,zA+.04],[s*(W-.035),cinta-.04,zA+.05],[s*(Wt-.03),hy-.075,d.hz+.12],[s*(WR(.1)-.045),yR(.1)-.07,.1],[s*x,yt-.03,z]],26);q([[s*(W-.06),p+.12,zA+.08],[s*(W-.075),cinta-.17,z-.02]],2);q([[s*(W-.06),cinta-.2,zA+.08],[s*(W-.075),p+.16,z-.02]],2)}
 q([[-Wt+.03,hy-.075,d.hz+.12],[Wt-.03,hy-.075,d.hz+.12]],2)
}
/** specchio centrale: 'rett','ovale','lama','trap' ; torna il vetro per specchi.js */
export function specchio(R,F,d,{t='rett',w=.23,h=.062,m='liscio',y=null,z=null,stelo='tetto',cromo=false,occhio}={}){
 const sy=y??d.hy-.075,sz=z??d.hz+.055,P=new T.Vector3(0,sy,sz),E=new T.Vector3(...occhio),n=E.clone().sub(P);n.x*=.36;n.y*=.45;n.normalize();const M=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n)).setPosition(P),e=t==='ovale'?2.3:t==='lama'?3.2:t==='trap'?3.6:4.6
 telo(R,m,(u,v)=>{const a=u*Math.PI*2,c=Math.cos(a),s=Math.sin(a),k=v<.25?1-(1-v/.25)**3*.1:v<.8?1:Math.sqrt(Math.max(0,1-((v-.8)/.2)**2))*.9+.1,X=Math.sign(c)*Math.abs(c)**(2/e)*(w/2+.006),Yy=Math.sign(s)*Math.abs(s)**(2/e)*(h/2+.006)*(t==='trap'?1-.16*Math.abs(X)/(w/2):1);return new T.Vector3(X*k,Yy*k,.002-v*.03).applyMatrix4(M).toArray()},40,10);if(cromo)R.metti('cromo',new T.TorusGeometry(1,.004,8,48).scale(w/2+.005,h/2+.005,.6),M)
 if(stelo==='tetto')trave(R,m,[[0,d.hy-.004,d.hz+.012],[0,(d.hy+sy)/2+.012,sz-.05],[0,sy+.004,sz-.024]],.013,.011,{n:10,lati:10});else if(stelo==='vetro'){trave(R,m,[[0,sy+.03,sz-.12],[0,sy+.014,sz-.06],[0,sy,sz-.024]],.01,.009,{n:8,lati:10});R.metti(m,lastra(.05,.075,.02,.01,.004),mov(0,sy+.035,sz-.135,.7))}else if(stelo==='plancia')trave(R,'cromo',[[0,.86,sz-.12],[0,sy-.02,sz-.03]],.004,.004,{retta:true,lati:8})
 return {pane:{c:[P.x+n.x*.0032,P.y+n.y*.0032,P.z+n.z*.0032],w,h,e},n:n.toArray(),from:[0,Math.max(1.12,d.t-.1),2.35],dir:[0,-.035,1],fov:w>.2?11.5:9.5,w:512,h:Math.round(512*h/w/8)*8,hide:true}
}
/** specchi esterni: gusci e vetri. t: 'goccia','tondo','rett','stelo','grande' */
export function esterni(R,d,{t='goccia',w=.165,h=.105,x=.125,y=.075,z=.12,m='vern',vuoto=false,braccio='basso',solo=null,veri=null}={}){
 // specchi già nel modello (Huayra: sul cofano): riflette il loro vetro. box e n del lato guida, in coordinate dell'auto
 if(veri)return [-1,1].map(s=>{const oy=d.yb-.82,oz=d.zb+1.1-d.a,[a,b]=veri.box,box=s<0?[[a[0],a[1]-oy,a[2]-oz],[b[0],b[1]-oy,b[2]-oz]]:[[-b[0],a[1]-oy,a[2]-oz],[-a[0],b[1]-oy,b[2]-oz]];return {nome:veri.nome,box,n:[-s*veri.n[0],veri.n[1],veri.n[2]],from:[s*(d.W+.14),(a[1]+b[1])/2-oy+.02,d.zA+.12],dir:[s*.13,-.045,1],fov:21,w:320,h:160}})
 const L=[],e=t==='tondo'?2:t==='rett'||t==='grande'?5:3
 for(const s of [-1,1]){if(solo&&s!==solo)continue
  const P=new T.Vector3(s*(d.W+x),d.cinta+y,d.zA+z),n=new T.Vector3(-s*.42,.02,.9).normalize(),Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),n),M=new T.Matrix4().makeRotationFromQuaternion(Q).setPosition(P)
  if(!vuoto)telo(R,m,(u,v)=>{const a=u*Math.PI*2,c=Math.cos(a),q=Math.sin(a),k=v<.12?1:Math.cos((v-.12)/.88*Math.PI/2)**.62,X=Math.sign(c)*Math.abs(c)**(2/e)*(w/2+.009),Yy=Math.sign(q)*Math.abs(q)**(2/e)*(h/2+.009);return new T.Vector3(X*k,Yy*k,.007-v*(t==='tondo'?.05:.095)).applyMatrix4(M).toArray()},40,12)
  R.metti('buio',new T.CircleGeometry(1,40).scale(w/2+.008,h/2+.008,1),su(M,0,0,-.002));for(let i=0;i<1;i++)telo(R,t==='tondo'?m:'liscio',(u,v)=>{const a=u*Math.PI*2,c=Math.cos(a),q=Math.sin(a),k=v*.008,X=Math.sign(c)*Math.abs(c)**(2/e)*(w/2+.001+k),Yy=Math.sign(q)*Math.abs(q)**(2/e)*(h/2+.001+k);return new T.Vector3(X,Yy,mix(.001,.0075,Math.sin(v*Math.PI/2))).applyMatrix4(M).toArray()},40,2)
  const by=braccio==='basso'?d.cinta-.005:d.cinta+y;trave(R,t==='tondo'||t==='stelo'?m:'liscio',[[s*(d.W-.005),by,d.zA+z*.55],[s*(d.W+x*.4),by+(P.y-by)*.35,d.zA+z*.75],[P.x-s*w*.2,P.y-h*.32,P.z-.03]],t==='tondo'||t==='stelo'?.009:.024,t==='tondo'||t==='stelo'?.008:.012,{n:10,lati:10})
  L.push({pane:{c:[P.x+n.x*.0028,P.y+n.y*.0028,P.z+n.z*.0028],w,h,e},n:n.toArray(),from:[s*(d.W+x+.02),d.cinta+.1,d.zA+z],dir:[s*.13,-.045,1],fov:21,w:320,h:Math.round(320*h/w/8)*8})}
 return L
}
void [piastra,sagoma,stringi,FORME]
