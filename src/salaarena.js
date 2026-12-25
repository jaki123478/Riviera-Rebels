// Forme dell'arena: skatepark rialzato con le scarpate verdi, teatro romano, piazzetta con la biglietteria, chi va sullo skate, attore, gladiatori, pubblico, bracieri. Regole e misure in arena.js.
import * as T from 'three'
import {pezzi,tela} from './salatraghetto.js'
import {ARENA,SK,TEA,TERRA,PIANO,VASCA,SCARPATA,SCALA,CHIOSCO,PANCHE,VARCHI,COPIONE,SPETTACOLO,formeArena,dalLotto,quotaSkate,sedile,teatro,nuovoSkate,rotola,salta,posaSkate} from './arena.js'
import {gladiatore} from './movimenti/gladiatore.js'
import {attoreantico} from './movimenti/attoreantico.js'
import {liradue} from './movimenti/liradue.js'
import {fiaccola} from './movimenti/fiaccola.js'
import {skateseduto} from './movimenti/skateseduto.js'
import {seduto as spettatore} from './guidatori.js'
import {human} from './human.js'
import {foto} from './superfici.js'
import {giocata} from './casino.js'
import {cityGlow} from './light.js'
import cementoUrl from './assets/astra/cemento.jpg'
import travertinoUrl from './assets/astra/travertino.jpg'
import mattoniUrl from './assets/astra/mattoni.jpg'
import sampietriniUrl from './assets/astra/sampietrini.jpg'
import siepeUrl from './assets/astra/siepe.jpg'
const PI=Math.PI,Q=TERRA+.012,smor=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)}
const S=(color,roughness,metalness=0,o={})=>new T.MeshStandardMaterial({color,roughness,metalness,...o})
/** rettangoli in piano con la trama a metri veri */
function piani(R,y,per){const P=[],N=[],U=[];for(const [x0,x1,z0,z1] of R)for(const [x,z] of [[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]]){P.push(x,y,z);N.push(0,1,0);U.push(x/per,z/per)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
/** scarpata erbosa attorno allo skatepark, aperta dove sale la scala */
function scarpata(){
 const giro=[],A=(x,z,nx,nz)=>giro.push([x,z,nx,nz]);const lato=(x0,z0,x1,z1,nx,nz,tagli=[])=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2),t=[...Array.from({length:n+1},(_,i)=>i/n),...tagli.map(x=>(x-x0)/(x1-x0))].sort((a,b)=>a-b);for(const k of t)A(x0+(x1-x0)*k,z0+(z1-z0)*k,nx,nz)},curva=(x,z,a)=>{for(let i=1;i<6;i++){const t=a+i/6*PI/2;A(x,z,Math.cos(t),Math.sin(t))}}
 lato(15,10,-15,10,0,1,[SCALA.x0-.12,SCALA.x1+.12]);curva(-15,10,PI/2);lato(-15,10,-15,-10,-1,0);curva(-15,-10,PI);lato(-15,-10,15,-10,0,-1);curva(15,-10,PI*1.5);lato(15,-10,15,10,1,0);curva(15,10,0);giro.push(giro[0])
 const P=[],U=[],K=8,h=d=>(PIANO-TERRA)*(1-smor(d,0,SCARPATA))-PIANO+TERRA
 for(let i=0;i<giro.length-1;i++){const a=giro[i],b=giro[i+1];if(a[3]===1&&b[3]===1&&(a[0]+b[0])/2>SCALA.x0-.1&&(a[0]+b[0])/2<SCALA.x1+.1)continue
  for(let j=0;j<K;j++){const d0=j/K*SCARPATA,d1=(j+1)/K*SCARPATA,v=(p,d)=>[p[0]+p[2]*d,h(d),p[1]+p[3]*d],q=[v(a,d0),v(b,d0),v(b,d1),v(a,d1)];for(const k of [0,1,2,0,2,3]){P.push(...q[k]);U.push(q[k][0]/5,q[k][2]/5)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){const p=g.attributes.position.array,u=g.attributes.uv.array;for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}for(let i=0;i<u.length;i+=6)for(let k=0;k<2;k++){const t=u[i+2+k];u[i+2+k]=u[i+4+k];u[i+4+k]=t}g.computeVertexNormals()}return g
}
/** tavola da skate: asse curvo, carrelli, ruote; muso verso −z, ruote a terra a y 0 */
export function tavola(grafica=0xd8432e){
 const b=pezzi(),NERO=0x1b1b1d,L=0xc79a62;for(const [z,l,rx,y] of [[0,.56,0,.098],[-.335,.135,.36,.121],[.335,.135,-.36,.121]]){b.box(0,y,z,.2,.012,l,L,'op',rx).box(0,y+.0075,z,.196,.004,l*.99,NERO,'op',rx).box(0,y-.0075,z,.192,.004,l*.98,grafica,'op',rx)}
 for(const z of [-.21,.21]){b.box(0,.074,z,.05,.03,.075,0xb9bec4).asta([-.088,.048,z],[.088,.048,z],.0085,0xb9bec4,'op',8);for(const s of [-1,1])b.asta([s*.07,.028,z],[s*.106,.028,z],.0275,0xf3efe2,'op',14)}
 return b
}
export function arenaIn(aperto,dentro){
 const G=new T.Group(),[u,z]=dalLotto(0,0);G.position.set(u,0,z);G.rotation.y=-ARENA.dir*PI/2;aperto.add(G);const prati=foto(siepeUrl)
 const erba=tela(512,512,(c,W,H)=>{let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;c.fillStyle='#5f7a35';c.fillRect(0,0,W,H);for(let i=0;i<17000;i++){const k=r();c.fillStyle=k<.4?'rgba(62,88,30,.42)':k<.75?'rgba(126,150,70,.36)':'rgba(166,160,92,.24)';const x=r()*W,y=r()*H;c.fillRect(x,y,1.4+r()*1.6,3+r()*7)}});erba.wrapS=erba.wrapT=T.RepeatWrapping
 const ME=S(0xffffff,.95,0,{map:erba}),M={cemento:S(0xd6d3cb,.8,0,{map:foto(cementoUrl)}),acciaio:S(0xc4cad0,.28,.85),legno:S(0xa8743f,.65),vernice:S(0xe4572e,.6,0,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}),trav:S(0xe9dfca,.75,0,{map:foto(travertinoUrl)}),marmo:S(0xe2d4b8,.6,0,{map:foto(travertinoUrl)}),pietra:S(0xcdbd9e,.86,0,{map:foto(travertinoUrl)}),mattoni:S(0xe0b797,.85,0,{map:foto(mattoniUrl)}),samp:S(0xc9c2b6,.88,0,{map:foto(sampietriniUrl)}),siepe:S(0x9db07a,.95,0,{map:prati})}
 const met=(g,m,x=0,y=0,z=0,om=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=om;G.add(o);return o}
 // prato, vialetti, piazzetta
 met(piani([[-45.2,45.2,-45.2,45.2]],Q,6),ME,0,0,0,false)
 met(piani([[3,17,8,46],[-19.6,20.4,2.4,8],[13.2,20.4,-9.4,2.4],[-19.6,-13.2,-9.4,2.4],[-22.4,-15.6,40.2,46],[-22.4,3,42.2,46]],Q+.012,2.6),M.trav,0,0,0,false);met(piani([[17,42.5,20,44]],Q+.014,2.4),M.samp,0,0,0,false)
 // skatepark: la vasca del modello si schiaccia e il piano sale sopra il terrapieno
 const F=formeArena(),SG=new T.Group();SG.position.set(SK[0],PIANO,SK[1]);G.add(SG)
 {const g=F.s.cemento.clone(),p=g.attributes.position=F.s.cemento.attributes.position.clone(),n=g.attributes.normal=F.s.cemento.attributes.normal.clone();for(let i=0;i<p.count;i++)if(p.getY(i)<0){p.setY(i,p.getY(i)*VASCA);const a=n.getX(i)*VASCA,b=n.getY(i),c=n.getZ(i)*VASCA,l=Math.hypot(a,b,c)||1;n.setXYZ(i,a/l,b/l,c/l)}
  for(const [q,m] of [[g,M.cemento],[F.s.acciaio,M.acciaio],[F.s.legno,M.legno],[F.s.vernice,M.vernice]]){const o=new T.Mesh(q,m);o.receiveShadow=o.castShadow=true;SG.add(o)}}
 {const o=new T.Mesh(scarpata(),ME);o.receiveShadow=true;SG.add(o)}
 // teatro
 for(const k of ['marmo','pietra','mattoni','erba','legno','ferro']){const o=met(F.t[k],k==='erba'?ME:k==='ferro'?S(0x3c4146,.5,.7):k==='legno'?M.legno:M[k],TEA[0],TERRA+.004,TEA[1]);if(k==='erba'){const p=F.t.erba.attributes.position,uv=F.t.erba.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/5,p.getZ(i)/5);o.castShadow=false}}
 // malta tra i cerchi dell'orchestra: senza, nelle fughe spunterebbe il prato
 {const o=met(new T.CircleGeometry(7.4,48).rotateX(-PI/2),S(0xa99c82,.95),TEA[0],TERRA+.022,TEA[1],false);o.renderOrder=0}
 // dettagli colorati
 const luce=S(0xffffff,.5,0,{vertexColors:true,emissive:0xffd79a,emissiveIntensity:.1}),MP={op:S(0xffffff,.72,.03,{vertexColors:true}),lu:luce,ve:S(0xbfe0ea,.06,.1,{vertexColors:true,transparent:true,opacity:.28,depthWrite:false})},b=pezzi(),PIET=0xcfc4ae,FERRO=0x2b3238,BLU=0x24506e
 for(let i=0;i<SCALA.n;i++){const h=(PIANO-TERRA)*(SCALA.n-i-1)/SCALA.n+.0;if(h>.01)b.box(SK[0]+(SCALA.x0+SCALA.x1)/2,TERRA+h/2,SK[1]+SCALA.z0+(i+.5)*SCALA.passo,SCALA.x1-SCALA.x0,h,SCALA.passo,0xb9b6ae)}
 for(const s of [SCALA.x0-.09,SCALA.x1+.09]){const X=SK[0]+s;for(let i=0;i<SCALA.n+1;i++){const h=(PIANO-TERRA)*(SCALA.n-i)/SCALA.n+.16;b.box(X,TERRA+h/2,SK[1]+SCALA.z0+(i+.5)*SCALA.passo-.1,.16,h,SCALA.passo+.01,0xa9a69e)}b.asta([X,PIANO+1,SK[1]+10.05],[X,TERRA+1.05,SK[1]+12.75],.026,0xc4cad0,'op',8);for(const [y,q] of [[PIANO,10.05],[TERRA+.1,12.75]])b.asta([X,y,SK[1]+q],[X,y+1,SK[1]+q],.026,0xc4cad0,'op',8)}
 // muretti con la siepe
 const muro=(x0,x1,z0,z1)=>{b.box((x0+x1)/2,TERRA+.24,(z0+z1)/2,x1-x0,.48,z1-z0,PIET).box((x0+x1)/2,TERRA+.5,(z0+z1)/2,x1-x0+.06,.06,z1-z0+.06,0xe3dac6);const w=x1-x0-.18,l=z1-z0-.18,o=new T.BoxGeometry(w,.62,l),p=o.attributes.position,n=o.attributes.normal,t=o.attributes.uv;for(let i=0;i<t.count;i++)Math.abs(n.getY(i))>.5?t.setXY(i,p.getX(i)/1.6,p.getZ(i)/1.6):t.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/1.6,p.getY(i)/1.6);met(o,M.siepe,(x0+x1)/2,TERRA+.83,(z0+z1)/2)}
 for(const s of [-1,1])muro(s*44.7-.3,s*44.7+.3,-45,45);muro(-44.4,44.4,-45,-44.4);{let x=-44.4;for(const [a,c] of [...VARCHI,[44.4,44.4]]){if(a-x>.5)muro(x,a,44.4,45);x=c}}
 for(const [a,c] of VARCHI)for(const x of [a-.2,c+.2]){b.box(x,TERRA+.95,44.7,.62,1.9,.62,PIET).box(x,TERRA+1.95,44.7,.8,.12,.8,0xe3dac6);b.forma(new T.SphereGeometry(.24,14,10),x,TERRA+2.22,44.7,0xe3dac6)}
 // panchine e biglietteria
 for(const [X,Z,g] of PANCHE){const c=Math.cos(g),s=Math.sin(g),p=(x,y,z,w,h,l,k)=>b.box(X+x*c+z*s,TERRA+y,Z-x*s+z*c,w,h,l,k,'op',0,g);for(const k of [-.17,0,.17])p(0,.45,k,1.8,.045,.13,0x9b6b3f);for(const k of [.62,.8])p(0,k,-.27,1.8,.12,.04,0x9b6b3f);for(const x of [-.72,.72]){p(x,.22,0,.07,.44,.46,FERRO);p(x,.66,-.29,.06,.5,.05,FERRO)}}
 {const [X,Z]=CHIOSCO;b.box(X,TERRA+.5,Z,3.8,1,2.6,0xe8dcc2).box(X,TERRA+1.05,Z,4,.09,2.8,0xf3ead6).box(X,TERRA+2.62,Z,4.9,.16,3.8,0x8d3b2c).box(X,TERRA+2.86,Z,3.6,.34,2.5,0xa5472f).box(X,TERRA+2.5,Z,3.6,.05,2.4,0xfff0cf,'lu').box(X,TERRA+1.8,Z-1.25,3.8,1.45,.1,0xe8dcc2);for(const s of [-1,1])for(const q of [-1,1])b.box(X+s*1.82,TERRA+1.78,Z+q*1.2,.16,1.5,.16,0xe8dcc2);b.box(X-1,TERRA+1.28,Z+.5,.6,.38,.05,0x191b1e).box(X+.8,TERRA+1.22,Z+.6,.5,.26,.3,0xc79a62)}
 // bracieri attorno all'orchestra e sulla scena
 const FUOCHI=[[-6.6,1],[6.6,1],[-4.2,6.6],[4.2,6.6],[-9.6,6.9],[9.6,6.9]].map(([x,z])=>[TEA[0]+x,TERRA+(z>5?.8:0),TEA[1]+z]);for(const [x,y,q] of FUOCHI){for(let i=0;i<3;i++){const a=i*PI*2/3;b.asta([x+Math.cos(a)*.24,y,q+Math.sin(a)*.24],[x+Math.cos(a)*.1,y+1,q+Math.sin(a)*.1],.018,FERRO,'op',6)}b.asta([x,y+.95,q],[x,y+1.16,q],.12,0x6b4a2c,'op',14,.23)}
 b.chiudi(MP,G);const fG=new T.ConeGeometry(.14,.52,9,3,true);fG.translate(0,.26,0);const fuoco=new T.InstancedMesh(fG,new T.MeshBasicMaterial({color:0xffa23a,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,side:T.DoubleSide}),FUOCHI.length*2);fuoco.frustumCulled=false;fuoco.userData.noAO=true;G.add(fuoco)
 const alone=new T.InstancedMesh(new T.CircleGeometry(3.4,24).rotateX(-PI/2),new T.MeshBasicMaterial({map:tela(128,128,(c,W)=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,170,80,1)');g.addColorStop(.4,'rgba(255,130,50,.35)');g.addColorStop(1,'rgba(255,110,40,0)');c.fillStyle=g;c.fillRect(0,0,W,W)}),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),FUOCHI.length);alone.userData.noAO=true;G.add(alone);const O=new T.Object3D();FUOCHI.forEach(([x,y,q],i)=>{O.position.set(x,y+.06,q);O.rotation.set(0,0,0);O.scale.setScalar(y>.8?.6:1);O.updateMatrix();alone.setMatrixAt(i,O.matrix)})
 // insegne
 const insegna=(t,sotto,col,w,x,y,q)=>{const k=tela(1024,256,(c,W,H)=>{c.fillStyle=col;c.fillRect(0,0,W,H);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=6;c.strokeRect(14,14,W-28,H-28);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 104px Barlow,Arial';c.fillText(t,W/2,108,W-80);c.font='600 48px Barlow,Arial';c.fillText(sotto,W/2,196,W-80)}),m=S(0xffffff,.6,0,{map:k,emissive:0xffffff,emissiveMap:k,emissiveIntensity:0}),o=met(new T.BoxGeometry(w,w/4,.1),[MP.op,MP.op,MP.op,MP.op,m,m].map((v,i)=>i<4?S(0x3a4046,.6):v),x,y,q);return m}
 const mi=[insegna('SKATEPARK','RIVA NOVA · NOLEGGIO SKATE','#1d2b3a',4.6,-19,TERRA+3.1,44.7),insegna('TEATRO ROMANO','SPETTACOLI TUTTI I GIORNI','#8d3b2c',5.4,10,TERRA+3.1,44.7)];{const q=pezzi();for(const [x,w] of [[-19,4.6],[10,5.4]])for(const s of [-1,1])q.asta([x+s*(w/2+.1),TERRA,44.7],[x+s*(w/2+.1),TERRA+3.8,44.7],.07,FERRO,'op',10);q.chiudi(MP,G)}
 // pubblico fermo sulle gradinate
 const L=['female_adult_09','male_adult_05','female_adult_13','business_male_04','male_adult_15','female_adult_06','male_adult_11','female_adult_02','business_female_01','male_adult_18'],pub=[[-1.9,0],[-1.8,0],[-1.32,0],[-2.3,1],[-1.62,1],[-1.5,1],[-1.05,1],[-2.05,2],[-1.95,2],[-1.2,2],[-.75,2],[-1.7,3],[-1.35,4]].map(([a,i],n)=>{const q=sedile(a,i),g=spettatore(L[(n*3+1)%L.length]);g.position.set(q.x,q.y,q.z);g.rotation.y=-q.a;dentro.add(g);return g})
 // ---------------- persone vere
 const uomo=(look,colore=null)=>{const h=human(colore,1,look);h.root.userData.persona=1;dentro.add(h.root);return h},nasce=(q,f)=>q.h??=f()
 const asse=c=>{const g=new T.Group();tavola(c).chiudi(MP,g);g.rotation.order='YXZ';g.visible=false;dentro.add(g);return g}
 const posaAsse=(g,p,t)=>{g.visible=true;const a=p.a+(p.gira||0),n=Math.sqrt(1+p.hs*p.hs);g.position.set(p.x,p.y+(p.aria?.04:0)+(p.flip?.05:0),p.z);g.rotation.set(Math.atan(p.hs)+(p.aria&&p.volo<.22?.5*Math.sin(PI*p.volo/.22):0)+(p.giu>0?.2:0),-a+(p.giu>0?.9:0),(p.flip||0)*PI*2-p.sbanda*.12+Math.atan(p.hl||0)*-.6+(p.giu>0?2.6*Math.min(1,(1.5-p.giu)*4):0));if(p.giu>0)g.position.y+=.1}
 const mio=asse(0x2f7fc1),NPC=[{c:0xd8432e,look:'male_adult_16',via:[[-1,3],[3,3.6],[10,3.4],[12,1.6],[9.4,.6],[9,-5.5],[2,-6.5],[-1.6,-4],[-2.4,0]],da:[-1,3.4],f:.75,ogni:5.2},{c:0x46a35a,look:'female_adult_12',via:[[-11.2,-3.4],[-8,-5.6],[-4.6,-3.2],[-8,-1.4]],da:[-8,-3.4],f:.8,ogni:0}].map(q=>({...q,asse:asse(q.c),p:null,i:0,h:null,t:0}))
 const seduto={h:null,asse:asse(0xe0b030)}
 // costumi: toghe, gonnellini, elmi, scudi, gladi, lira
 const giro=(P,n,f=()=>1)=>{const g=new T.LatheGeometry(P.map(([r,y])=>new T.Vector2(r,y)),n),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=f(Math.atan2(x,z),p.getY(i));p.setX(i,x*k);p.setZ(i,z*k*.82)}g.computeVertexNormals();return g}
 const stoffa=c=>S(c,.95,0,{side:T.DoubleSide}),pieghe=(a,y)=>1+.05*Math.sin(a*11+y*3)*(1.6-y)
 const toga=c=>{const g=new T.Group(),m=new T.Mesh(giro([[.36,.1],[.34,.4],[.3,.8],[.255,1.05],[.262,1.25],[.245,1.4],[.13,1.52]],40,pieghe),stoffa(c));m.castShadow=true;const f=new T.Mesh(new T.TorusGeometry(.31,.05,8,30),stoffa(0x9c2f35));f.scale.set(1,.86,1);f.rotation.set(PI/2-.55,.35,0);f.position.set(0,1.16,.01);g.add(m,f);return g}
 const gonna=c=>{const m=new T.Mesh(giro([[.27,.56],[.235,.8],[.205,1.02]],36,(a,y)=>1+.07*Math.sin(a*14)*(1.05-y)),stoffa(c));m.castShadow=true;const g=new T.Group(),k=new T.Mesh(new T.CylinderGeometry(.208,.212,.1,24,1,true),S(0x6a3d1f,.6,.1));k.scale.z=.84;k.position.y=1;g.add(m,k);return g}
 const BR=S(0xb98a3c,.32,.85),elmo=c=>()=>{const g=new T.Group(),h=new T.Mesh(new T.SphereGeometry(.128,20,12,0,PI*2,0,PI*.56),BR);h.scale.set(.92,1.12,1.08);h.position.set(0,.085,.0);const t=new T.Mesh(new T.CylinderGeometry(.165,.18,.016,24),BR);t.position.set(0,.075,.02);const v=[-1,1].map(s=>{const o=new T.Mesh(new T.BoxGeometry(.018,.13,.1),BR);o.position.set(s*.108,.0,-.035);return o}),cr=new T.Mesh(new T.TorusGeometry(.15,.034,6,18,PI*.95),S(c,.9));cr.rotation.set(0,PI/2,0);cr.position.set(0,.09,0);g.add(h,t,...v,cr);return g}
 const scudo=c=>{const g=new T.Group(),d=new T.Mesh(new T.SphereGeometry(.62,26,8,0,PI*2,0,.6),S(c,.55,.2,{side:T.DoubleSide}));d.rotation.x=-PI/2;d.position.z=.5;const r=new T.Mesh(new T.TorusGeometry(.35,.02,8,30),BR);r.position.z=-.012;const u=new T.Mesh(new T.SphereGeometry(.075,14,8),BR);u.position.z=-.12;g.add(d,r,u);dentro.add(g);return g},gladio=()=>{const q=pezzi();q.box(0,.33,0,.048,.5,.011,0xd3d8dc).box(0,.075,0,.13,.03,.04,0xb98a3c).asta([0,-.05,0],[0,.06,0],.016,0x5b3a20,'op',8);q.forma(new T.SphereGeometry(.026,10,8),0,-.07,0,0xb98a3c);q.forma(new T.ConeGeometry(.024,.09,4),0,.625,0,0xd3d8dc);const g=q.chiudi(MP,new T.Group());dentro.add(g);return g}
 const cetra=()=>{const q=pezzi(),C=0x9a6a34;q.box(0,.06,0,.24,.12,.06,C);for(const s of [-1,1]){q.asta([s*.11,.1,0],[s*.16,.3,0],.017,C,'op',8);q.asta([s*.16,.3,0],[s*.1,.5,0],.015,C,'op',8)}q.asta([-.17,.46,0],[.17,.46,0],.013,0xb98a3c,'op',8);for(let i=0;i<7;i++)q.asta([-.06+i*.02,.09,.032],[-.07+i*.0233,.46,.012],.0016,0xf4ead2,'op',4);const g=q.chiudi(MP,new T.Group());dentro.add(g);return g}
 const vesti=(h,g)=>{h.root.add(g);return h},TE=(x,q)=>dalLotto(TEA[0]+x,TEA[1]+q),att={},lira={},guida={},lotta=[{},{}],AG=ARENA.dir>0?PI/2:-PI/2
 let prima=null;const mano=(x,z,a,f,l,y)=>[x+Math.sin(a)*f+Math.cos(a)*l,y,z-Math.cos(a)*f+Math.sin(a)*l],V=new T.Vector3(),SU=new T.Vector3(0,1,0)
 return (sim,time,d,camera)=>{
  const dt=prima==null?0:Math.min(.1,Math.max(0,time-prima));prima=time;const cam=camera?.position;if(!cam)return
  const D=Math.hypot(cam.x-u,cam.z-z),notte=Math.max(0,cityGlow.value-.35);luce.emissiveIntensity=.08+notte*3;for(const m of mi)m.emissiveIntensity=notte*.9;alone.material.opacity=notte*.85;G.visible=D<900
  if(teatro.chi==null&&sim?.share)teatro.t=Date.now()/1000%SPETTACOLO.dura;else teatro.t+=dt;const U=teatro.t%SPETTACOLO.dura,vicino=D<120,scena=D<95
  fuoco.visible=D<260;if(fuoco.visible){FUOCHI.forEach(([x,y,q],i)=>{for(let k=0;k<2;k++){const f=fiaccola(i+k*7,time);O.position.set(x+(k?.03:-.02),y+1.12,q+(k?-.03:.02));O.rotation.set(f.piega*2,time*(k?1.3:-.9),f.piega*3);O.scale.set(f.larga*(k?.62:1),f.alta*(k?1.3:.9),f.larga*(k?.62:1));O.updateMatrix();fuoco.setMatrixAt(i*2+k,O.matrix)}});fuoco.instanceMatrix.needsUpdate=true}
  for(const q of pub){q.visible=vicino&&Math.hypot(cam.x-q.position.x,cam.z-q.position.z)>1.05;if(vicino)q.userData.fill?.()}
  // skater
  const act=sim?.act?.skate?sim.act:null;mio.visible=!!act;if(act)posaAsse(mio,act.p,time)
  for(const q of NPC){const on=D<85;if(!on){if(q.h)q.h.root.visible=false;q.asse.visible=false;continue}if(!q.p){const [x,y]=dalLotto(SK[0]+q.da[0],SK[1]+q.da[1]);q.p=nuovoSkate(x,y,q.ogni?PI:0);q.p.v=2.5}nasce(q,()=>uomo(q.look));const p=q.p,[X,Y]=dalLotto(SK[0]+q.via[q.i][0],SK[1]+q.via[q.i][1]);if(Math.hypot(X-p.x,Y-p.z)<1.5||(q.t+=dt)>4){q.i=(q.i+1)%q.via.length;q.t=0}
   const w=Math.atan2(X-p.x,-(Y-p.z)),n=Math.max(1,Math.ceil(dt*140)),io=act&&Math.hypot(act.p.x-p.x,act.p.z-p.z)<1.6;for(let i=0;i<n;i++)rotola(p,dt/n,w,io||p.v>4.3?0:q.f);if(q.ogni&&!p.aria&&p.v>2.4&&Math.abs(p.hs)<.05&&time%q.ogni<dt*1.5){salta(p,.92);if(Math.floor(time/q.ogni)%2)p.flip=.001}p.eventi.length=0;if(p.gira)p.gira=Math.max(0,p.gira-dt*9)
   const o=posaSkate(p,time+q.c%7);q.h.root.visible=true;q.h.style.suolo=p.y;q.h.style.auto=o.A;q.h.pose(o.x,o.z,o.a,0,0,dt);posaAsse(q.asse,p,time)}
  {const on=D<70;if(on){nasce(seduto,()=>uomo('male_adult_09'));const [x,y]=dalLotto(SK[0]-12.95,SK[1]+3.5),q=skateseduto(time),A=AG,yy=PIANO,m=(f,l,h)=>mano(x,y,A,f,l,yy+h);seduto.h.style.suolo=yy;seduto.h.style.auto={giu:1,seat:.6,f:.1+q.busto,r:0,su:0,testa:q.testa,km:[.3,.3],piano:[1,1],mani:[m(.34,-.2,.68+q.mani),m(.34,.2,.68+q.mani*.6)],piedi:[m(.5+q.gambe,-.16,.1),m(.42-q.gambe,.16,.1)]};seduto.h.pose(x-Math.sin(A)*.1,y+Math.cos(A)*.1,A,0,0,dt);const [bx,bz]=dalLotto(SK[0]-11.9,SK[1]+2.7);seduto.asse.position.set(bx,yy,bz);seduto.asse.rotation.set(0,.4,0);seduto.asse.visible=true}else seduto.asse.visible=false;if(seduto.h)seduto.h.root.visible=on}
  // guida accanto alla biglietteria
  {if(scena)nasce(guida,()=>uomo('business_female_04'));if(guida.h){guida.h.root.visible=scena;if(scena){const [x,y]=dalLotto(CHIOSCO[0]-2.9,CHIOSCO[1]+1.2);guida.h.style.suolo=TERRA;guida.h.pose(x,y,-AG+Math.sin(time*.3)*.3,0,0,dt)}}}
  // attore e suonatore di lira sul palco
  const inScena=U<46||U>105&&U<119;{if(scena&&!att.h){att.h=vesti(uomo('male_adult_15'),toga(0xf3eee0));lira.h=vesti(uomo('female_adult_06'),toga(0xe7d3a6));lira.g=cetra()}
   if(att.h){const on=scena&&(inScena||U>=46&&U<=105);att.h.root.visible=lira.h.root.visible=lira.g.visible=on;if(on){const parla=COPIONE.some(([a,b])=>U>=a&&U<b),q=attoreantico(parla?U*1.7:0),inch=smor(U,116.5,117.2)*(1-smor(U,118,118.8)),x0=U<46?0:-6.2*smor(U,46,50)*(1-smor(U,105,108)),mv=U>=46&&U<50||U>=105&&U<108,[x,y]=TE(x0,6.7),yy=TERRA+.83,a=mv?(U<60?AG-PI/2:AG+PI/2):AG,m=(f,l,h)=>mano(x,y,a,f,l,yy+h);att.h.style.suolo=yy
     if(mv){att.h.style.auto=null;att.h.pose(x,y,a,1.6,0,dt)}else{att.h.style.auto={giu:0,seat:.93,f:.04+q.busto*.6+inch*.75,r:0,su:0,km:[.1,.1],piano:[1,1],mani:[m(.24+.3*q.braccioS+inch*.2,-.26-.3*q.braccioS,.95+.62*q.braccioS-inch*.35),m(.24+.34*q.braccioD+inch*.2,.26+.3*q.braccioD,.95+.72*q.braccioD-inch*.35)],piedi:[m(.05,-.11,.1),m(-.04,.11,.1)]};att.h.pose(x,y,a,0,0,dt)}
     const l=liradue(time),[X,Y]=TE(-8.2,6.9),A=AG+.35,k=(f,s,h)=>mano(X,Y,A,f,s,yy+h);lira.h.style.suolo=yy;lira.h.style.auto={giu:0,seat:.93,f:.05+l.busto+inch*.6,r:-.04,su:0,testa:l.testa,km:[.6,.3],piano:[1,1],mani:[k(.3,-.2,1.12-inch*.2),k(.34,.06+l.mano,1.2-inch*.2)],piedi:[k(.04,-.1,.1),k(-.03,.1,.1)]};lira.h.pose(X,Y,A,0,0,dt);lira.g.position.set(...k(.33,-.06,.98-inch*.25));lira.g.rotation.set(-.12,-A,.1,'YXZ')}}}
  // gladiatori
  {const on=scena&&U>40&&U<128;if(on&&!lotta[0].h)lotta.forEach((q,i)=>{q.h=vesti(uomo(i?'male_adult_16':'male_adult_09'),gonna(i?0x2d4f8c:0x9a2f28));q.h.style.tuta=i?0x6e4b34:0x7c5439;q.h.style.casco=elmo(i?0x2d4f8c:0xb3322a);q.s=scudo(i?0x2d4f8c:0x9a2f28);q.g=gladio()})
   lotta.forEach((q,i)=>{if(!q.h)return;q.h.root.visible=q.s.visible=q.g.visible=on;if(!on)return;const lato=i?1:-1,entra=smor(U,40,47),esce=smor(U,119,127),duello=U>=47.5&&U<104,w=duello?gladiatore(i,U-47.5):null,p0=[lato*13,-1.6],fermo=[lato*1.6,-1.2];let px,pz,a,v=0
     if(w){const e=smor(U,47.5,49.5),k=gladiatore(i,0);px=fermo[0]*(1-e)+w.x*e;pz=fermo[1]*(1-e)+(w.z-1.8)*e}else if(U<47.5){px=p0[0]+(fermo[0]-p0[0])*entra;pz=p0[1]+(fermo[1]-p0[1])*entra;v=U>40.6&&U<46.4?1.7:0}else{const o=q.ultimo||fermo,e=smor(U,104,106);px=o[0]*(1-e)+fermo[0]*e+(p0[0]-fermo[0])*esce;pz=o[1]*(1-e)+fermo[1]*e+(p0[1]-fermo[1])*esce;v=U>119.6&&U<126.4?1.7:0}
     if(w)q.ultimo=[px,pz];const [x,y]=TE(px,pz),altro=lotta[1-i].pos||TE(-px,pz),fine=U>=106&&U<119.4;q.pos=[x,y];const meta=v?TE(px+(U<60?-lato:lato)*4,pz):fine?TE(px,pz-9):altro;a=Math.atan2(meta[0]-x,-(meta[1]-y));q.a=(q.a??a)+Math.atan2(Math.sin(a-(q.a??a)),Math.cos(a-(q.a??a)))*Math.min(1,dt*9);a=q.a
     const m=(f,l,h)=>mano(x,y,a,f,l,TERRA+h),inch=smor(U,116.5,117.2)*(1-smor(U,118,118.8)),gl=fine&&i===0?smor(U,106.5,107.4)*(1-smor(U,114,115)):0,th=w?w.braccio:-.15-1.5*gl,busto=(w?w.busto:0)+inch*.7,sc=w?w.scudo:.12;let s,k
     q.h.style.suolo=TERRA;if(v){q.h.style.auto=null;q.h.pose(x,y,a,v,0,dt);s=m(.1,-.36,.98);k=m(.12,.33,.86)}else{s=m(.36,-.2,1.02+sc*.32-inch*.3);k=m(.1+.5*Math.cos(th),.24,1.36-.5*Math.sin(th)-inch*.3);q.h.style.auto={giu:1,seat:(w?.86:.92),f:busto+.05,r:0,su:0,km:[1,1],piano:[1,1],polo:[[.35,.5,-.8],[.35,.5,-.8]],mani:[s,k],piedi:[m(w?.26:.04,-.15,.1),m(w?-.3:-.04,.16,.1)]};q.h.pose(x,y,a,0,0,dt)}
     q.s.position.set(...s);q.s.rotation.set(w?-.05-sc*.12:0,-a+(v?-.9:.12),0,'YXZ');q.s.position.x+=Math.sin(a)*.05;q.s.position.z-=Math.cos(a)*.05;const e=v?.9:th*1.05-.65;V.set(Math.sin(a)*Math.cos(e),-Math.sin(e),-Math.cos(a)*Math.cos(e));q.g.position.set(...k);q.g.quaternion.setFromUnitVectors(SU,V)})}
 }
}
