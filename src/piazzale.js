// Aeroporto di Riva Nova visto da fuori: piattaforma sul mare con scogliera, pista e raccordi, piazzale con i pontili, aerostazione di vetro col tetto a onda, torre, hangar, parcheggio. Misure in aeroporto.js, interni in salascalo.js.
import * as T from 'three'
import {foto} from './superfici.js'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {std,tex,rb,bx,cy,pl,tiled,yard,dice,grit,pane,lettering,specchio,still} from './cantiere.js'
import {Y,H,SANS,qui,scatole,riga,alone} from './locali.js'
import {SCALO,PIATTA,QUOTA,VIA,PISTA,RACC,CORSIA,RACCORDI,PIAZZOLE,AG,HANGAR,TORRE,SOSTA,FR,FO,LX,MEZZO,PIANO,PORTE,VARCHI,RECINTO,RAMPA,LAMPIONI,FARI,AUTO} from './aeroporto.js'
import {AUTOPORTO as AP} from './camion.js'
import * as SC from './scalo.js'
import {salaScalo} from './salascalo.js'
import {aereiIn} from './aerei.js'
import {onda,falda,raggiata,dipinta} from './ondata.js'
import cementoUrl from './assets/astra/cemento.jpg'
import erbaUrl from './assets/land/erba_d.jpg'
import pietraUrl from './assets/land/pietra_d.jpg'
import noceUrl from './assets/astra/noce.jpg'
import lastreUrl from './assets/city/lastre_d.jpg'
import cordoloUrl from './assets/city/marciapiede_d.jpg'
const E='esterno',PI=Math.PI,Q=QUOTA
/** rettangoli [materiale,x0,x1,z0,z1] senza sovrapposizioni: gli ultimi coprono i primi; niente sfarfallio da lontano */
function mosaico(L){
 const X=[...new Set(L.flatMap(q=>[q[1],q[2]]))].sort((a,b)=>a-b),Z=[...new Set(L.flatMap(q=>[q[3],q[4]]))].sort((a,b)=>a-b),o=[]
 for(let j=0;j<Z.length-1;j++){let run=null;for(let i=0;i<X.length;i++){const x=(X[i]+X[i+1])/2,z=(Z[j]+Z[j+1])/2,m=i<X.length-1?L.findLast(q=>x>q[1]&&x<q[2]&&z>q[3]&&z<q[4])?.[0]:null;if(run&&run[0]===m)run[2]=X[i+1];else{if(run?.[0])o.push(run);run=[m,X[i],X[i+1],Z[j],Z[j+1]]}}}
 return o
}
/** toglie la ripetizione dalle superfici enormi: la stessa trama, molto più grande, le dà macchie chiare e scure */
const macchie=(m,k=.5,s=.043)=>{m.customProgramCacheKey=()=>'macchie'+k+s;m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat rrM=(texture2D(map,vMapUv*'+s.toFixed(4)+').g+texture2D(map,vMapUv*'+(s*3.7).toFixed(4)+'+.37).g)/(2.*texture2D(map,vec2(.5),12.).g+.001);diffuseColor.rgb*=mix(1.,clamp(rrM,.45,1.7),'+k.toFixed(2)+');')};return m}
const asfalto=(base,chiaro,semi)=>tex(1024,1024,(c,W)=>{const r=dice(semi);c.fillStyle=base;c.fillRect(0,0,W,W);for(let i=0;i<50;i++){const x=r()*W,y=r()*W,R=60+r()*220,k=(r()<.5?'rgba(14,14,16,':'rgba('+chiaro+',')+(.05+r()*.12)+')';for(const u of [-W,0,W])for(const v of [-W,0,W])alone(c,x+u,y+v,R,k)}grit(c,W,W,150000,.22,2)},1)
/** lastroni di calcestruzzo 7,5 m con giunti e chiazze d'olio */
const lastroni=()=>tex(1024,1024,(c,W)=>{const r=dice(71);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=.95+r()*.08;c.fillStyle='rgb('+[168,167,162].map(v=>Math.round(v*k)).join()+')';c.fillRect(i*512,j*512,512,512)}for(let i=0;i<70;i++){const x=r()*W,y=r()*W,R=30+r()*170,k=(r()<.6?'rgba(70,68,64,':'rgba(214,212,206,')+(.04+r()*.1)+')';for(const u of [-W,0,W])for(const v of [-W,0,W])alone(c,x+u,y+v,R,k)}grit(c,W,W,90000,.13,2);c.fillStyle='#4d4c4a';for(const k of [0,510,1022]){c.fillRect(k,0,3,W);c.fillRect(0,k,W,3)}},1)
/** lamiera aggraffata del tetto */
const lamiera=()=>tex(512,256,(c,W,h)=>{const g=c.createLinearGradient(0,0,W,0);for(let k=0;k<4;k++){g.addColorStop(k/4,'#dfe3e5');g.addColorStop((k+.44)/4,'#eef1f2');g.addColorStop((k+.92)/4,'#d3d8da');g.addColorStop((k+.96)/4,'#8d9498')}g.addColorStop(1,'#dfe3e5');c.fillStyle=g;c.fillRect(0,0,W,h);grit(c,W,h,9000,.06,2)},1)
/** pannelli di alluminio grandi con le fughe */
const pannelli=()=>tex(1024,512,(c,W,h)=>{const r=dice(5);for(let j=0;j<2;j++)for(let i=0;i<4;i++){const k=.96+r()*.07;c.fillStyle='rgb('+[222,225,226].map(v=>Math.round(v*k)).join()+')';c.fillRect(i*256,j*256,256,256)}grit(c,W,h,30000,.05,2);c.fillStyle='#7c8387';for(let i=0;i<=4;i++)c.fillRect(i*256-2,0,4,h);for(let j=0;j<=2;j++)c.fillRect(0,j*256-2,W,4)},1)
const rete=()=>tex(128,128,c=>{c.strokeStyle='#c4cacd';c.lineWidth=5;for(let i=-1;i<5;i++){c.beginPath();c.moveTo(i*32,0);c.lineTo(i*32+128,128);c.moveTo(i*32+32,0);c.lineTo(i*32-96,128);c.stroke()}},1)
/** interno visto da lontano dietro alle vetrate */
const lontana=()=>tex(1024,192,(c,W,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e9d6b4');g.addColorStop(.3,'#d8d4c8');g.addColorStop(.75,'#8e9294');g.addColorStop(1,'#5d6266');c.fillStyle=g;c.fillRect(0,0,W,h);const r=dice(4);for(let i=0;i<46;i++){c.globalAlpha=.75;c.fillStyle=['#1d4a68','#e8eef0','#39444c','#c89a5a','#22303a'][i%5];const w=14+r()*60,q=16+r()*44;c.fillRect(r()*W,h*.84-q,w,q)}c.globalAlpha=1;c.fillStyle='#123248';c.fillRect(W*.42,h*.2,W*.16,h*.24);for(let i=0;i<60;i++)alone(c,r()*W,h*.12+r()*20,16,'rgba(255,244,214,.6)')})
/** numero di pista o di piazzola dipinto a terra */
const dipinto=(t,w,h,px)=>tex(w,h,c=>{c.font='800 '+px+'px "Barlow Condensed","Arial Narrow",Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(t,w/2,h*.54)})
function build(){
 const B=yard(),{put,lit}=B,D=T.DoubleSide,over=n=>({userData:{su:n}})
 // le strisce dipinte si avvicinano all'occhio lungo lo sguardo: stessa immagine, ma mai confuse con l'asfalto nemmeno a un chilometro
 const sopra=m=>{const k=m.userData.su;if(!k)return;m.customProgramCacheKey=()=>'dipinto'+k;m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position=projectionMatrix*vec4(mvPosition.xyz*'+(1-.0016*k).toFixed(5)+',1.);')}}
 const G={prato:macchie(std(0xa9b894,.95,0,{map:foto(erbaUrl)}),.7),cemento:macchie(std(0xaeada8,.9,0,{map:lastroni()}),.2,.19),asfalto:macchie(std(0xffffff,.93,0,{map:asfalto('#55565a','120,118,112',21)}),.4,.13),pista:macchie(std(0xffffff,.92,0,{map:asfalto('#434447','104,102,98',33)}),.42,.11),lastre:std(0xd6d1c7,.82,0,{map:foto(lastreUrl)}),cordolo:std(0xc6c1b8,.86,0,{map:foto(cordoloUrl)}),muro:std(0xb4afa6,.9,0,{map:foto(cementoUrl)}),pietra:std(0xa9a59d,.95,0,{map:foto(pietraUrl)}),
  bianca:std(0xf1f1ec,.78,0,over(3)),gialla:std(0xf0b91c,.76,0,over(3)),rossa:std(0xb9332b,.8,0,over(3)),nera:std(0x2a2b2d,.86,0,over(2)),tetto:std(0xffffff,.42,.35,{map:lamiera()}),sotto:std(0xe2c6ae,.6,0,{map:foto(noceUrl),side:D}),pann:std(0xffffff,.44,.28,{map:pannelli()}),scuro:std(0x23282c,.45,.45),bianco:std(0xf2f3f1,.42,.08),grigio:std(0x8c9296,.5,.4),acciaio:std(0xb9bec2,.28,.88),
  glass:pane(0xb4c8cf,.1),vetro:pane(0xa8c0c8,.2),rete:std(0xc2c8cb,.5,.6,{map:rete(),alphaTest:.4,side:D}),luce:lit(std(0xffffff,.4,0,{emissive:0xfff0d2}),.1,2.6),led:lit(std(0xeaf6ff,.4,0,{emissive:0xbfe2ff}),.35,2),faro:lit(std(0xffffff,.4,0,{emissive:0xf4f8ff}),.05,3.4),rosso:lit(std(0xc92f28,.4,0,{emissive:0xff2a1c}),.25,2.4),buio:lit(std(0x1a1f22,.9,0,{emissive:0xffffff,emissiveMap:lontana()}),.2,.95)}
 const M=SC.materiali(),f=(m,g,x,y,z,...q)=>put('campo',m,g,x,Q+y,z,...q),e=(m,g,x,y,z,...q)=>put(E,m,g,x,Y+y,z,...q),X=scatole(e),F=scatole(f)
 // ---- terreno ----
 const PER={prato:6,cemento:15,asfalto:9,pista:9,lastre:2.4},A=PIATTA[0],W=PIATTA[1]
 for(const [m,x0,x1,z0,z1] of mosaico([['prato',A[0],A[1],636,W[2]],['prato',...W],['cemento',-338,-36,662,893.5],['cemento',-644,-338,832,893.5],['cemento',-624,-576,782,832],['asfalto',-862,358,893.5,916.5],...RACCORDI.map(x=>['asfalto',x-11,x+11,916.5,972]),['asfalto',PISTA.x0-8,PISTA.x1+8,972,1028],['pista',PISTA.x0,PISTA.x1,977.5,1022.5],
  ['asfalto',SOSTA.x0,SOSTA.x1,SOSTA.z0,SOSTA.z1],['asfalto',SOSTA.x1,VIA.x-VIA.w,693,705],['asfalto',SOSTA.x1,VIA.x-VIA.w,741,753],['asfalto',AP.x0,AP.x1,AP.z0,AP.z1],['asfalto',AP.x1,VIA.x-VIA.w,...AP.via],['lastre',VIA.x+VIA.w,-336,684,818],['cemento',-336,-288,792,832],['lastre',-336,-288,696,708],['vuoto',VIA.x-VIA.w,VIA.x+VIA.w,636,832],['vuoto',-336,-288,708,792]])){
  if(m==='vuoto')continue;const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/PER[m],(p.getZ(i)+(z0+z1)/2)/PER[m]);f(G[m],g,(x0+x1)/2,0,(z0+z1)/2)}
 // strada d'accesso: due carreggiate, cordoli, strisce pedonali, rampa finale verso il piazzale
 {const v=(m,x0,x1,z0,z1,y,p=8)=>{const g=pl(x1-x0,z1-z0).rotateX(-H),u=g.attributes.uv,s=g.attributes.position;for(let i=0;i<4;i++)u.setXY(i,(s.getX(i)+(x0+x1)/2)/p,(s.getZ(i)+(z0+z1)/2)/p);put('campo',m,g,(x0+x1)/2,y,(z0+z1)/2)},a=VIA.x-VIA.w,b=VIA.x+VIA.w,r=std(0xffffff,.93,0,{map:asfalto('#4a4b4f','110,108,104',43)})
  v(r,a,b,632.6,VIA.z1,.004);{const g=pl(VIA.w*2,Math.hypot(4,Q)).rotateX(-H).rotateX(-Math.atan(Q/4)),u=g.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*2.95,u.getY(i)*.5);put('campo',r,g,VIA.x,Q/2+.003,VIA.z1+2)}
  for(const s of [-1,1]){const tagli=s<0?[AP.via,[693,705],[741,753]]:[];let z=632.6;for(const [p,q] of [...tagli,[VIA.z1+2,0]]){put('campo',G.cordolo,tiled(.4,.3,p-z,[2,2]),VIA.x+s*(VIA.w+.2),.09,(p+z)/2);z=q}for(let z=640;z<812;z+=9)v(G.bianca,VIA.x+s*5.9-.07,VIA.x+s*5.9+.07,z,z+3.4,.012)}
  for(const s of [-1,1])v(G.bianca,VIA.x+s*.22-.07,VIA.x+s*.22+.07,640,812,.012);for(const z of [728,750,772])for(let k=-5;k<=5;k++)v(G.bianca,VIA.x+k*2.05-.55,VIA.x+k*2.05+.55,z-2,z+2,.013)
  v(G.gialla,b-.5,b-.36,706,794,.013);for(let z=640;z<664;z+=6)v(G.bianca,VIA.x+.6,VIA.x+11,z,z+.3,.011)}
 // ---- segnaletica della pista ----
 const q=(m,x0,x1,z0,z1,y=.012)=>f(m,pl(x1-x0,z1-z0).rotateX(-H),(x0+x1)/2,y,(z0+z1)/2),P0=PISTA.x0,P1=PISTA.x1,zc=PISTA.z
 for(let x=P0+78;x<P1-90;x+=50)q(G.bianca,x,x+30,zc-.45,zc+.45);for(const s of [-1,1])q(G.bianca,P0,P1,zc+s*21.6-.45,zc+s*21.6+.45)
 for(const [x,s] of [[P0,1],[P1,-1]]){const t=(a,b,z0,z1)=>q(G.bianca,Math.min(x+s*a,x+s*b),Math.max(x+s*a,x+s*b),z0,z1);t(0,1.8,zc-21.6,zc+21.6);for(let k=0;k<12;k++){const z=zc+(k<6?-19.6+k*3.2:3.6+(k-6)*3.2);t(6,36,z-.9,z+.9)}
   for(const [d,n] of [[150,3],[450,1]])for(const v of [-1,1])for(let k=0;k<n;k++){const z=zc+v*(10.5+k*3.3);t(d,d+22,z-.9,z+.9)}for(const v of [-1,1])t(300,345,zc+v*12-3,zc+v*12+3)
   const m=std(0xf1f1ec,.78,0,{map:dipinto(s>0?'09':'27',512,512,430),transparent:true,...over(3)});f(m,pl(13,18).rotateX(-H).rotateY(s>0?-H:H),x+s*50,.013,zc)
   // gomma lasciata dalle ruote
   const gm=std(0x101112,.9,0,{transparent:true,opacity:.62,map:tex(512,128,(c,w,h)=>{const r=dice(9);for(let i=0;i<150;i++){const y=h/2+(r()-.5)*h*.62,x=r()*w*.6,l=60+r()*230,g=c.createLinearGradient(x,0,x+l,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,'rgba(255,255,255,'+(.1+r()*.22)+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x,y,l,1+r()*3)}}),...over(4)});for(const v of [-1,1])f(gm,pl(330,7).rotateX(-H).rotateY(s>0?0:PI),x+s*245,.016,zc+v*4)}
 // linee gialle di rullaggio, posizioni d'attesa, piazzole
 const L=(P,w=.32,m=G.gialla,o=0,y=.014)=>f(m,dipinta(raggiata(P),w,o),0,y,0),ax=RACCORDI[0],bx1=RACCORDI.at(-1)
 L([[ax-4,RACC.z],[bx1+4,RACC.z]]);for(const s of [-1,1])L([[RACC.x0,RACC.z],[RACC.x1,RACC.z]],.2,G.gialla,s*11);for(const x of RACCORDI){L([[x+(x<0?60:-60),RACC.z],[x,RACC.z],[x,zc-1],[x+(x<-400?60:-60),zc-1]]);for(const k of [0,.6])q(G.gialla,x-11,x+11,960+k,960.3+k);for(let u=-10.6;u<10.8;u+=1.8)for(const k of [1.2,1.8])q(G.gialla,x+u,x+u+.9,960+k,960.3+k)}
 L([[CORSIA-60,RACC.z],[CORSIA,RACC.z],[CORSIA,690]]);for(const s of [-1,1])L([[CORSIA,893],[CORSIA,690]],.14,G.gialla,s*13);L([[-644,872],[-380,872],[-352,RACC.z],[-300,RACC.z]])
 for(const p of PIAZZOLE){L([[CORSIA,p.z+(p.z>800?40:46)],[CORSIA,p.z],[p.muso-2,p.z]]);const w=p.varco?20.5:33,x1=p.muso+(p.varco?42:68);for(const s of [-1,1])q(G.rossa,p.muso-4,x1,p.z+s*w-.12,p.z+s*w+.12);q(G.bianca,p.muso+5.6,p.muso+6.4,p.z-2,p.z+2);const m=std(0xf0b91c,.76,0,{map:dipinto(p.varco||'R3',256,192,170),transparent:true,...over(4)});f(m,pl(5,3.8).rotateX(-H).rotateY(-H),p.muso+52,.016,p.z+5)
  for(let k=0;k<9;k++)q(G.bianca,p.muso-6,p.muso-5.4,p.z-9+k*2,p.z-8+k*2)}
 // elisuperficie
 {const [x,z]=AG.eli;f(G.nera,new T.CircleGeometry(9.4,48).rotateX(-H),x,.012,z);f(G.bianca,new T.RingGeometry(8.4,9,48).rotateX(-H),x,.016,z);for(const s of [-1,1])q(G.bianca,x+s*2-.45,x+s*2+.45,z-3.2,z+3.2,.017);q(G.bianca,x-2,x+2,z-.45,z+.45,.017)}
 for(const [x,z] of [AG.piper,AG.jet,AG.secondo]){L([[x,872],[x,z-6]],.24);q(G.gialla,x-3,x+3,z-6.2,z-5.9)}
 // stalli delle auto e aiuole
 for(const z of [679,700,731,752])for(let i=0;i<=26;i++){const x=SOSTA.x0+6+i*4.2;q(G.bianca,x-.06,x+.06,z-2.8,z+2.8,.01)}
 for(const z of [715.5,765]){F(G.cordolo,SOSTA.x0+6,SOSTA.x1-12,-.02,.16,z-1.2,z+1.2,[2,2]);F(G.prato,SOSTA.x0+6.3,SOSTA.x1-12.3,.15,.18,z-.95,z+.95,[6,6])}
 // ---- scogliera e parapetto sul mare ----
 {const O=[[A[0],636],[A[0],880],[W[0],880],[W[0],1060],[W[1],1060],[W[1],880],[A[1],880],[A[1],636]],sassi=[],r=dice(12);for(let i=0;i<O.length-1;i++){const [a,b]=[O[i],O[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz,nz=ux,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2 // (nx,nz) va verso il mare
    f(G.muro,tiled(...(uz?[1.2,4.6,l]:[l,4.6,1.2]),[4,4]),mx,-2.31,mz);f(G.muro,tiled(...(uz?[.5,.95,l]:[l,.95,.5]),[4,4]),mx,.46,mz);f(G.cordolo,tiled(...(uz?[.72,.1,l+.3]:[l+.3,.1,.72]),[2,2]),mx,.98,mz)
    for(let s=0;s<l;s+=2.7)for(const [o,y,k] of [[1.5,-.9,1],[3.6,-1.9,1.25]])sassi.push([a[0]+ux*s+nx*(o+r()*.8),Q+y+r()*.5,a[1]+uz*s+nz*(o+r()*.8),k*(1.1+r()*.7),r()*6.3,r()*6.3])}G.sassi=sassi}
 // ---- recinzione, lampioni, torri faro, maniche a vento, luci d'avvicinamento ----
 for(const [a,b,c,d] of RECINTO){const l=Math.hypot(c-a,d-b),g=pl(l,2.3),u=g.attributes.uv,v=a===c;for(let i=0;i<4;i++)u.setXY(i,u.getX(i)*l/.5,u.getY(i)*4.6);f(G.rete,g,(a+c)/2,1.2,(b+d)/2,v?H:0);const n=Math.ceil(l/3);for(let i=0;i<=n;i++)f(G.grigio,cy(.035,.035,2.5,8),a+(c-a)*i/n,1.25,b+(d-b)*i/n);for(const y of [.06,2.36])f(G.grigio,bx(...(v?[.04,.04,l]:[l,.04,.04])),(a+c)/2,y,(b+d)/2);for(let k=0;k<3;k++)f(G.acciaio,bx(...(v?[.012,.012,l]:[l,.012,.012])),(a+c)/2+(v?.1+k*.08:0),2.46+k*.1,(b+d)/2-(v?0:.1+k*.08))}
 for(const [x,z] of LAMPIONI){const due=x<-390,P=qui(f,x,0,z,x<VIA.x&&!due?0:PI);P(G.scuro,cy(.13,.17,.7,16),0,.35,0);P(G.scuro,cy(.06,.09,8.4,14),0,4.6,0);for(const s of due?[-1,1]:[1]){P(G.scuro,cy(.045,.045,1.9,10),s*.9,8.72,0,0,0,H-.12*s);P(G.scuro,rb(.86,.1,.3,.04),s*1.9,8.86,0);P(G.luce,bx(.7,.03,.22),s*1.9,8.8,0)}}
 for(const [x,z] of FARI){const P=qui(f,x,0,z,z<700?0:x<-600?H*1.4:x<-380?-H*1.4:H*.9);P(G.muro,rb(1.1,.7,1.1,.05),0,.35,0);P(G.grigio,cy(.16,.32,22,16),0,11.6,0);P(G.scuro,rb(3.4,.12,.9,.03),0,22.5,.2);for(let k=-2;k<=2;k++)for(const y of [22.75,23.3]){P(G.scuro,rb(.56,.46,.3,.04),k*.66,y,.42,0,.6);P(G.faro,pl(.46,.36),k*.66,y-.1,.56,0,.6)}P(G.rosso,cy(.09,.09,.2,14),0,23.8,0)}
 for(const [x,z] of [[-560,944],[120,944]]){f(G.bianco,cy(.05,.08,6,12),x,3,z);for(let k=0;k<5;k++)f(k%2?G.bianco:M.arancio,cy(.5-(k+1)*.06,.5-k*.06,.64,22,1),x+.55+k*.62,5.75-k*.05,z,0,0,-H-.08)}
 for(const [x,s] of [[P0,1],[P1,-1]])for(let k=0;k<4;k++){const u=x+s*300,z=zc-30-k*4.5;f(M.arancio,rb(.9,.36,.62,.05),u,.5,z);f(k<2?G.luce:G.rosso,bx(.03,.2,.44),u-s*.46,.52,z);for(const v of [-.2,.2])f(G.grigio,cy(.03,.03,.36,8),u,.16,z+v)}
 // cartelli di rullaggio
 {const cart=(t,x,z,a,col,bg)=>{const P=qui(f,x,0,z,a),w=.62*t.length+.5,m=lit(std(0xffffff,.5,0,{map:tex(Math.round(w*160),160,(c,W,h)=>{c.fillStyle=bg;c.fillRect(0,0,W,h);c.font='800 124px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,W/2,h*.55)}),emissive:0xffffff}),0,.9);m.emissiveMap=m.map;P(G.scuro,rb(w+.12,1.06,.16,.03),0,.68,0);for(const s of [-1,1])P(m,pl(w,.94),0,.68,s*.085,s<0?PI:0);for(const s of [-1,1])P(G.scuro,bx(.08,.3,.1),s*w*.36,.1,0)}
  RACCORDI.forEach((x,i)=>{cart('A'+(i+1),x+14.5,920,0,'#15171a','#f2b91d');cart(i<2?'09':'27-09',x+14.5,957,0,'#fff','#b8241c')});cart('A',CORSIA+17,890,0,'#15171a','#f2b91d')}
 // ---- pontili, mezzi di rampa, torre, hangar ----
 for(const p of PIAZZOLE.filter(p=>p.varco)){const dx=p.muso+5,dz=p.z+2.4,gx=SCALO.u-FO,gz=SCALO.z+VARCHI[p.varco==='A1'?0:1],a=Math.atan2(gz-dz,dx-gx);SC.finger(qui(f,dx-Math.cos(a)*8,0,dz+Math.sin(a)*8,a),M)}
 RAMPA.forEach(([x,z,g],i)=>SC[i<3?'trattorino':'scaletta'](qui(f,x,0,z,g),M))
 SC.torre(qui(f,TORRE.x,0,TORRE.z,0),M)
 {const h=HANGAR,P=(m,g,x,y,z,...k)=>f(m,g,h.x+x,y,h.z+z,...k),S=scatole(P),w=h.w/2,d=h.d/2,arc=(x,k=0)=>8.2+k+2.8*Math.cos(x/w*1.25)
  for(const s of [-1,1])S(G.pann,s<0?-w-.2:w-.2,s<0?-w+.2:w+.2,0,arc(w),-d,d,[6,3]);{const g=new T.Shape();g.moveTo(-w,0);g.lineTo(w,0);for(let i=0;i<=24;i++){const x=w-i*w/12;g.lineTo(x,arc(x))}const m=new T.ShapeGeometry(g),u=m.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/6,u.getY(i)/3);P(G.pann,m,0,0,-d-.2,PI);P(G.pann,m,0,0,-d-.02)}
  for(let i=0;i<24;i++){const a=-w-.8+i*(2*w+1.6)/24,b=a+(2*w+1.6)/24,ya=arc(a*.98,.12),yb=arc(b*.98,.12);P(G.tetto,tiled(Math.hypot(b-a,yb-ya)+.02,.14,h.d+2.4,[2,4]),(a+b)/2,(ya+yb)/2,.4,0,0,Math.atan2(yb-ya,b-a))}
  for(const z of [-10,-2,6,14.6]){for(let i=0;i<16;i++){const a=-w+i*w/8,b=a+w/8,ya=arc(a,-.5),yb=arc(b,-.5);P(G.grigio,bx(Math.hypot(b-a,yb-ya)+.05,.26,.2),(a+b)/2,(ya+yb)/2,z,0,0,Math.atan2(yb-ya,b-a))}for(const s of [-1,1])P(G.grigio,rb(.3,arc(w)-.3,.36,.03),s*(w-.36),arc(w)/2-.15,z);if(z<14)for(const x of [-13,0,13]){P(G.faro,cy(.34,.34,.05,24),x,arc(x)-1.05,z);P(G.scuro,cy(.12,.38,.3,24),x,arc(x)-.88,z)}}
  // portelloni scorrevoli aperti ai lati, scritta, officina in fondo
  for(const s of [-1,1])for(let k=0;k<2;k++){const x=s*(w-3.2),z=d+.25+k*.3;S(G.pann,x-3,x+3,.1,8.2,z-.1,z+.1,[6,3]);for(const y of [2.8,5.6])S(G.grigio,x-3,x+3,y,y+.1,z-.13,z+.13)}S(G.grigio,-w,w,8.25,8.7,d-.1,d+.8)
  {const m=lettering(['RIVA NOVA · AVIAZIONE GENERALE'],2900,256,'700 170px '+SANS,10,2);B.relief('campo',lit(std(0x2f7fb0,.4,.2,{map:m,alphaTest:.45,emissive:0x2f8fd0,emissiveMap:m}),.05,1.1),std(0x3a4650,.5,.4,{map:m,alphaTest:.45}),12.4,1.09,h.x,Q+9.75,h.z+d+.86,0,.1,5);S(G.bianco,-7,7,9.1,10.4,d+.5,d+.84)}
  for(const x of [-16,-13.4,9,11.6]){P(M.rosso,rb(1.5,1,.6,.04),x,.62,-d+1);for(let k=0;k<4;k++)P(G.acciaio,bx(1.3,.02,.03),x,.3+k*.22,-d+1.31);for(const s of [-.6,.6])P(G.scuro,cy(.07,.07,.05,14),x+s,.07,-d+1.2,0,0,H)}S(G.grigio,-8,-2,.86,.94,-d+.4,-d+1.3);for(const x of [-7.8,-5,-2.2])S(G.grigio,x-.05,x+.05,0,.86,-d+.5,-d+1.2);for(let k=0;k<5;k++)P([M.blu,M.giallo,M.rosso,M.verde,G.scuro][k],rb(.5,.34,.36,.03),-7.3+k*1.15,1.11,-d+.8,k*.3)
  for(let k=0;k<6;k++)P(k%2?M.blu:M.rosso,cy(.29,.29,.88,24),17+(k%3)*.66,.44,-d+1+(k/3|0)*.7)}
 // guardiola e sbarra alzata sulla strada
 {const P=qui(f,VIA.x+14.4,0,820,0);P(G.muro,tiled(2.4,.5,2.4,[2,2]),0,.25,0);P(G.bianco,rb(2.3,.5,2.3,.03),0,.7,0);P(G.vetro,bx(2.2,1.2,2.2),0,1.55,0);for(const s of [-1,1])for(const v of [-1,1])P(G.scuro,bx(.08,1.3,.08),s*1.08,1.55,v*1.08);P(G.scuro,rb(2.9,.16,2.9,.04),0,2.28,0);P(G.luce,bx(1.4,.03,1.4),0,2.19,0)
  for(const s of [-1,1]){const x=VIA.x+s*11.2;f(M.giallo,rb(.4,1.1,.4,.04),x,.55-Q,820);for(let k=0;k<8;k++)f(k%2?M.rosso:G.bianco,rb(.1,1.05,.06,.01),x-s*.1,1.1+k*1.02,820.24)}}
 // ---- aerostazione: tetto a onda, vetrate, fianchi ----
 const g2=(m,x0,x1,z0,z1,giu,v,per)=>e(m,falda(x0,x1,z0,z1,giu,v,per),0,0,0),OV=6.2,DI=4.2
 g2(G.tetto,-LX-2.6,LX+2.6,FO-DI,FR+OV,0,1,[2,4]);g2(G.sotto,-LX-2.6,LX+2.6,FR,FR+OV,.62,-1,[2.6,1.3]);g2(G.sotto,-LX-2.6,LX+2.6,FO-DI,FO,.62,-1,[2.6,1.3]);for(const s of [-1,1])g2(G.sotto,s<0?-LX-2.6:LX,s<0?-LX:LX+2.6,FO,FR,.62,-1,[2.6,1.3])
 {// bordo del tetto: fascia di alluminio che segue l'onda
  const n=44,z0=FO-DI,z1=FR+OV;for(const s of [-1,1])for(let i=0;i<n;i++){const a=z0+(z1-z0)*i/n,b=z0+(z1-z0)*(i+1)/n,ya=onda(a)-.29,yb=onda(b)-.29;e(G.bianco,bx(.16,.74,Math.hypot(b-a,yb-ya)+.03),s*(LX+2.62),(ya+yb)/2,(a+b)/2,0,-Math.atan2(yb-ya,b-a))}
  for(const z of [z0,z1])X(G.bianco,-LX-2.7,LX+2.7,onda(z)-.66,onda(z)+.08,z-.08,z+.08);X(G.led,-LX-2.6,LX+2.6,onda(z1)-.7,onda(z1)-.665,z1-.05,z1+.09)}
 for(let x=-38;x<=38;x+=4)for(const z of [28,30.4])e(G.luce,cy(.1,.1,.014,20),x,onda(z)-.64,z,0,-.1)
 // vetrata davanti: montanti ogni due metri, tre bussole d'ingresso
 const porta=x=>PORTE.some(p=>Math.abs(x-p)<2.05),su=onda(FR)-.62
 for(let x=-LX;x<LX;x+=2){const m=x+1;e(G.glass,pl(1.94,su-3.2),m,3.2+(su-3.2)/2,FR);if(!porta(m))e(G.glass,pl(1.94,3.1),m,1.6,FR)}for(let x=-LX;x<=LX;x+=2)X(G.scuro,x-.04,x+.04,PORTE.some(p=>Math.abs(x-p)<1.9)?3.1:0,su,FR-.1,FR+.12);for(const y of [3.14,6.1,9])X(G.scuro,-LX,LX,y-.05,y+.05,FR-.08,FR+.1);{let x=-LX;for(const p of [...PORTE,LX+2]){X(G.scuro,x,p-2,0,.14,FR-.1,FR+.12);x=p+2}}
 for(const p of PORTE){X(G.bianco,p-2.5,p+2.5,3.05,3.35,FR-.4,FR+2.3);X(G.led,p-2.4,p+2.4,3.03,3.05,FR+2.2,FR+2.28);for(const s of [-1,1]){X(G.bianco,p+s*2.32-.12,p+s*2.32+.12,0,3.05,FR-.1,FR+2.2);e(G.glass,pl(2,2.9),p+s*2.2,1.5,FR+1.1,H)}X(G.nera,p-2.1,p+2.1,-.004,.014,FR+.1,FR+2.4);for(const x of [-1,1])e(G.luce,cy(.09,.09,.012,20),p+x,3.045,FR+1.2)
  const m=lit(std(0xffffff,.5,0,{map:tex(1024,64,(c,W,h)=>{c.fillStyle='#123a55';c.fillRect(0,0,W,h);riga(c,'INGRESSO '+(PORTE.indexOf(p)+1)+'   ·   Partenze   Departures',W/2,h*.54,40,'#fff',W*.94,'center',700)}),emissive:0xffffff}),.25,1);m.emissiveMap=m.map;e(m,pl(4.8,.29),p,3.2,FR+2.31)}
 // colonne a V sotto lo sbalzo
 for(let x=-36;x<=36;x+=12){e(G.muro,cy(.42,.5,.5,24),x,.05,30);for(const s of [-1,1]){const h=onda(30.4)-.7,l=Math.hypot(h-.2,2.6);e(G.bianco,cy(.13,.2,l,18),x+s*1.3,(h+.2)/2+.05,30.1,0,0,-s*Math.atan2(2.6,h-.2))}}
 // fianchi: pannelli in basso, vetro in alto; fondo: pannelli e grande vetrata delle partenze
 for(const s of [-1,1]){const a=s*LX-.12,b=a+.24,x=s*LX;X(G.pann,a,b,0,3.4,FO,FR,[8,4]);for(let z=FO;z<FR-.1;z+=2){const m=z+1,t=Math.min(onda(z),onda(z+2))-.62;if(z>-6.1&&z<4)X(G.pann,a,b,3.4,t+.1,z,z+2,[8,4]);else e(G.glass,pl(1.94,t-3.4),x,3.4+(t-3.4)/2,m,H);X(G.scuro,x-.1,x+.1,3.4,onda(z)-.6,z-.04,z+.04)}for(const y of [3.44,5.8])X(G.scuro,x-.09,x+.09,y-.05,y+.05,FO,FR)
  for(let i=0;i<24;i++){const z=FO+i*2,y0=onda(z)-.64,y1=onda(z+2)-.64;e(G.bianco,bx(.2,.16,Math.hypot(2,y1-y0)+.02),x,(y0+y1)/2,z+1,0,-Math.atan2(y1-y0,2))}}
 X(G.pann,-LX,LX,0,3.3,FO-.3,FO-.1,[8,4]);const fu=onda(FO)-.62,ga=x=>VARCHI.some(v=>Math.abs(x-v)<1.15);for(let x=-LX;x<LX-.1;x+=2){const m=x+1,b=ga(m)?5.9:3.4;e(G.glass,pl(1.94,fu-b),m,(b+fu)/2,FO-.1)}for(let x=-LX;x<=LX;x+=2)X(G.scuro,x-.04,x+.04,ga(x)?5.8:3.3,fu,FO-.2,FO);for(const y of [3.4,5.85])X(G.scuro,-LX,LX,y-.05,y+.05,FO-.18,FO+.02)
 for(const v of VARCHI){X(G.scuro,v-1.2,v+1.2,3.2,3.3,FO-1.4,FO);X(G.bianco,v-1.35,v-1.2,3.3,6,FO-1.4,FO);X(G.bianco,v+1.2,v+1.35,3.3,6,FO-1.4,FO);X(G.bianco,v-1.35,v+1.35,5.9,6.05,FO-1.4,FO)}
 for(const [x,w] of [[-21,6],[14,6],[-36,3],[34,4]]){X(G.scuro,x-w/2,x+w/2,.1,2.7,FO-.34,FO-.3);for(let k=0;k<14;k++)X(G.grigio,x-w/2+.06,x+w/2-.06,.14+k*.185,.29+k*.185,FO-.37,FO-.33);for(const s of [-1,1])X(M.giallo,x+s*(w/2+.07)-.07,x+s*(w/2+.07)+.07,0,2.8,FO-.42,FO-.3)}
 // impianti sul tetto e scritta grande
 for(const [x,z,w,d] of [[-26,-6,5,3],[-8,-7,4,3],[12,-6,5,3],[28,-8,4,3.4]]){const y=onda(z);X(G.grigio,x-w/2,x+w/2,y-.1,y+1.5,z-d/2,z+d/2);for(let k=0;k<6;k++)X(G.scuro,x-w/2+.1,x+w/2-.1,y+.3+k*.17,y+.36+k*.17,z+d/2,z+d/2+.03)}
 {const m=lettering(['AEROPORTO RIVA NOVA'],2816,256,'700 208px '+SANS,20,3),y=onda(FR+OV)+1.35;B.relief(E,lit(std(0x0f4a72,.35,.1,{map:m,alphaTest:.45,emissive:0xcfe9ff,emissiveMap:m}),.02,1.8),std(0x3c4a54,.4,.6,{map:m,alphaTest:.45}),25.3,2.3,0,Y+y,FR+OV-.5,0,.26,8);for(let x=-12;x<=12;x+=4)X(G.scuro,x-.04,x+.04,y-1.4,y+.6,FR+OV-.72,FR+OV-.64);X(G.scuro,-12.8,12.8,y-1.02,y-.94,FR+OV-.7,FR+OV-.6)}
 // marciapiede: dissuasori, panchine, cestini, cartelli taxi e bus
 for(let x=-40;x<=40;x+=2.5)e(G.acciaio,cy(.07,.07,.82,16),x,.36,48.6);for(const x of [-30,-11,11,30]){const P=qui(e,x,-.06,35,0);P(G.sotto,rb(2.4,.07,.5,.02),0,.46,0);for(const s of [-1,1])P(G.scuro,rb(.07,.44,.46,.02),s*.95,.22,0);const C=qui(e,x+2.2,-.06,35,0);C(G.scuro,cy(.22,.2,.84,22),0,.42,0);C(G.acciaio,cy(.23,.23,.05,22),0,.86,0)}
 for(const [x,v,c] of [[-24,'TAXI','#f2b91d'],[24,'BUS','#2f8f5a']]){const P=qui(e,x,-.06,47.4,PI);P(G.scuro,cy(.045,.045,3,12),0,1.5,0);const m=lit(std(0xffffff,.5,0,{map:tex(256,256,(q,W)=>{q.fillStyle=c;q.fillRect(0,0,W,W);riga(q,v,W/2,W*.4,86,'#14181b',W*.9,'center',800);riga(q,'Riva Nova Centro',W/2,W*.72,26,'#14181b',W*.9,'center',600)}),emissive:0xffffff}),.1,.8);m.emissiveMap=m.map;for(const s of [0,PI])P(m,pl(.8,.8),0,2.7,s?-.05:.05,s);P(G.scuro,rb(.86,.86,.08,.02),0,2.7,0)}
 return {B,G,M,sopra}
}
/** luci della pista: punti che si vedono da lontano, più forti di notte e un po' anche di giorno */
function luciPista(){
 const p=[],c=[],add=(x,z,r,g,b,y=.42)=>{p.push(x,Q+y,z);c.push(r,g,b)};for(let x=PISTA.x0;x<=PISTA.x1;x+=40)for(const s of [-1,1])add(x,PISTA.z+s*24,1,.94,.76);for(let k=-7;k<=7;k++)for(const [x,a] of [[PISTA.x0-3,[.2,1,.35]],[PISTA.x1+3,[.2,1,.35]],[PISTA.x0-1,[1,.14,.1]],[PISTA.x1+1,[1,.14,.1]]])add(x,PISTA.z+k*3,...a)
 for(let x=RACC.x0;x<=RACC.x1;x+=30)for(const s of [-1,1])if(!(s>0&&RACCORDI.some(r=>Math.abs(r-x)<13))&&!(s<0&&(Math.abs(x-CORSIA)<16||x<-300&&x>-646)))add(x,RACC.z+s*12.4,.16,.36,1);for(let z=690;z<892;z+=26)add(CORSIA+15,z,.16,.36,1)
 for(let k=1;k<4;k++)for(let j=-3;j<=3;j++)add(PISTA.x1+3+k*3.2,PISTA.z+j*2.2,1,.96,.86,.5)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const t=tex(64,64,q=>{const k=q.createRadialGradient(32,32,0,32,32,32);k.addColorStop(0,'rgba(255,255,255,1)');k.addColorStop(.18,'rgba(255,255,255,.9)');k.addColorStop(.42,'rgba(255,255,255,.22)');k.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=k;q.fillRect(0,0,64,64)})
 const m=new T.PointsMaterial({map:t,size:2.4,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),o=new T.Points(g,m);o.userData.noAO=true
 const steli=new T.InstancedMesh(cy(.05,.08,.36,10),std(0xf0a81c,.5,.2),p.length/3),M=new T.Matrix4();for(let i=0;i<p.length/3;i++)steli.setMatrixAt(i,M.makeTranslation(p[i*3],Q+.18,p[i*3+2]));steli.computeBoundingSphere();return {o,steli,m}
}
/** massi della scogliera, a tratti così si disegnano solo quelli in vista */
function scogli(L,m){const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,V=new T.Vector3(),K=[[.9,.3,.2],[-.5,.7,.4],[.1,-.6,.8],[-.7,-.2,-.6],[.4,.8,-.5],[.6,-.4,-.7],[-.2,.5,.9]].map(q=>new T.Vector3(...q).normalize());for(let i=0;i<p.count;i++){V.fromBufferAttribute(p,i);let d=1;for(const k of K){const h=V.dot(k);if(h>.62)d=Math.min(d,.66/h)}V.multiplyScalar(d*(1+.05*Math.sin(V.x*9+V.y*7)));p.setXYZ(i,V.x*1.25,V.y*.8,V.z)}g.computeVertexNormals();const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*.5+p.getY(i)*.3,p.getZ(i)*.5+p.getY(i)*.4)
 const out=[],n=110,M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),t=new T.Vector3();for(let i=0;i<L.length;i+=n){const k=L.slice(i,i+n),o=new T.InstancedMesh(g,m,k.length);k.forEach(([x,y,z,d,a,b],j)=>o.setMatrixAt(j,M.compose(t.set(x,y,z),q.setFromEuler(e.set(b*.3,a,b*.2)),s.set(d,d,d))));o.computeBoundingSphere();o.receiveShadow=true;out.push(o)}return out}
/** Mette in scena l'aeroporto: open = parti che prendono la neve, dry = parti al coperto. Restituisce il passo da fare a ogni immagine */
export function scaloIn(open,dry,renderer){
 const p=SCALO,{B,G,sopra}=build(),S=salaScalo(B),Z={},add=(n,to,gira=1)=>{const g=Z[n]=new T.Group();g.name='scalo-'+n;if(gira){g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H}to.add(g);return g}
 add('campo',open,0);add(E,open);for(const n of ['atrio','sopra','sotto','porte','vivi'])add(n,dry);add('auto',dry,0);add('lontano',dry)
 const piani=[G.prato,G.cemento,G.asfalto,G.pista,G.lastre,G.bianca,G.gialla,G.rossa]
 for(const [z,o] of B.close()){sopra(o.material);if(o.material.transparent)o.userData.noAO=true;if(z!==E&&z!=='campo'||piani.includes(o.material))o.castShadow=false;Z[z].add(o)}
 for(const o of S.pavimenti){o.receiveShadow=true;Z[o.userData.zona].add(o);if(o.userData.dentro)specchio.floors.push(o)}for(const [z,o] of S.copie)Z[z].add(o);for(const o of S.vivi)Z.vivi.add(o)
 for(const o of scogli(G.sassi,G.pietra))Z.campo.add(o)
 const L=luciPista();Z.campo.add(L.steli);dry.add(L.o)
 {const env=indoorEnv(renderer);for(const n of ['atrio','sopra','sotto','vivi'])indoorAll(Z[n],env,.85,.3)}
 {const o=new T.Mesh(pl(LX*2-.4,9.6),G.buio);o.position.set(0,Y+5,FR-1);Z.lontano.add(o);const r=new T.Mesh(pl(LX*2-.4,5),G.buio);r.position.set(0,Y+5.9,FO+.8);r.rotation.y=PI;Z.lontano.add(r)}
 let pronte=false;const auto=()=>{pronte=true;for(const [kind,color,x,z,g] of AUTO){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,Q,z);c.root.rotation.y=g*PI/180;Z.auto.add(c.root)})}}
 // porte scorrevoli dei tre ingressi
 const ALTA=2.9,ante=PORTE.map(px=>({px,k:0,g:[-1,1].map(s=>{const g=new T.Group(),v=new T.Mesh(pl(1.9,ALTA-.08),G.glass);v.userData.noAO=true;g.add(v);for(const [a,b,x,y] of [[.05,ALTA,-.97,0],[.05,ALTA,.97,0],[1.98,.07,0,ALTA/2-.03],[1.98,.12,0,-ALTA/2+.06]]){const o=new T.Mesh(rb(a,b,.05,.01),G.scuro);o.position.set(x,y,0);g.add(o)}const b=new T.Mesh(pl(1.7,.1),G.bianco);b.position.set(0,-.05,.004);g.add(b);g.userData.s=s;Z.porte.add(g);return g}),c:place(p,px,FR)}))
 let was=-1
 const voli=aereiIn(dry,renderer)
 return (sim,time,dt=0,eye)=>{
  voli(time,dt,eye,sim)
  const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,y=cam?.y??1.6,dx=Math.max(-878-x,0,x-372),dz=Math.max(636-z,0,z-1060),d=Math.hypot(dx,dz),t=Math.hypot(p.u-x,p.z-z)
  if(Math.abs(n-was)>.004){was=n;B.glow(n)}
  Z.campo.visible=L.o.visible=d<1500;Z[E].visible=t<1500;L.m.size=2.2+2.6*n;L.m.opacity=.35+.65*n
  const near=t<130,dentro=Math.abs(z-p.z)<LX+.2&&x>p.u-FR-.1&&x<p.u-FO+.2,su=dentro&&y>PIANO+1.2,atrio=dentro&&x<p.u-MEZZO
  // si disegna il livello dove si è; dall'atrio si vedono tutti e due, dal piano di sopra gli arrivi restano nascosti
  Z.atrio.visible=near;Z.sopra.visible=near&&(!dentro||su||atrio||y>3);Z.sotto.visible=near&&(!dentro?t<70:!su);Z.vivi.visible=near;Z.porte.visible=near;Z.lontano.visible=!near&&t<1500;Z.auto.visible=t<420;if(t<420&&!pronte)auto()
  if(!near)return
  S.passo(time,dt,sim,{x,y,z,dentro,su});if(!sim)return
  for(const a of ante){const w=sim.parked&&Math.hypot(sim.x-a.c[0],sim.z-a.c[1])<3.6?1:0;a.k+=(w-a.k)*Math.min(1,dt*4);for(const g of a.g)g.position.set(a.px+g.userData.s*(.98+1.75*a.k),Y+ALTA/2,FR-.09)}
 }
}
