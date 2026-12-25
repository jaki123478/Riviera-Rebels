// Gare e giri di prova del kartodromo: iscrizione, griglia, semaforo, avversari che seguono la traiettoria e sorpassano, tempi sul giro, tagli di pista, classifica e premi. Solo regole, niente grafica.
import {KD,LUNGO,ASSE,NP,DS,CURVE,ISCRIZIONI,dovePista,puntoPista,traiettoria,giroDelta,fondoKart} from './kartodromo.js'
import {clamp,mix} from './race.js'
import {mobili} from './solid.js'
/** coppe: iscrizione, avversari, giri, premi (crediti), bravura degli avversari (1 = giro ideale) */
export const COPPE=[
 {nome:'Trofeo Esordienti',costo:60,rivali:7,giri:3,premi:[400,200,100],bravura:.835},
 {nome:'Coppa del Lago',costo:120,rivali:9,giri:4,premi:[1000,500,250],bravura:.89},
 {nome:'Gran Premio Riva Nova',costo:250,rivali:11,giri:5,premi:[2500,1200,600],bravura:.94}]
export const PILOTI=['Nico Ferri','Sara Lodi','Teo Bassi','Gaia Mori','Luca Serra','Elia Conti','Vera Galli','Dino Riva','Marta Neri','Ivo Costa','Zoe Marini']
/** la partita in corso, per chi disegna la pista */
export const inPista={s:null}
export const SEMAFORO=6.4,TAGLIO=5
const MISURE={hw:.68,hl:.92,m:165},lim=(v,a,b)=>clamp(v,a,b)
/** luci del semaforo a t secondi: quante rosse accese, verde */
export const luci=t=>({rosse:t<0||t>=SEMAFORO?0:Math.min(5,Math.max(0,Math.floor(t-.4)+1)),verde:t>=SEMAFORO&&t<SEMAFORO+3})
/** posto in griglia n (0 = pole): due file sfalsate dietro la linea */
export const griglia=n=>{const s=-3.2-n*4,q=puntoPista(s,(n%2?-1:1)*2.1);return {...q,s:s+LUNGO,o:(n%2?-1:1)*2.1}}
export const tempo=t=>t==null?'--':Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0')
/** record e coppe vinte, salvati con la partita: {giro, vinte:[…]} */
export const stato=(s)=>s.kartData??={giro:null,vinte:[0,0,0]}
export const aperta=(s,i)=>i===0||stato(s).vinte[i-1]>0
/** vicino al tavolo delle iscrizioni, col tasto azione; in kart o a piedi */
export function postoKart(s){
 if(s.inside>=0||s.jail||s.nuoto||s.act||s.kart?.gara||s.stars)return null
 if(s.parked&&Math.hypot(s.x-ISCRIZIONI.x,s.z-ISCRIZIONI.z)<2.6)return {act:'kart',label:'Iscriviti a una gara di kart'}
 return null
}
const suKart=s=>s.ride?.kind==='kart'&&!s.parked
/** prepara il giro di prova: parte da solo quando si entra in pista col kart */
function prova(s){return {giri:0,tg:null,ultimo:null,migliore:null,meta:true,s0:null,avanti:0,invalido:false}}
/** via dagli ostacoli tutti i kart guidati dal gioco, anche quelli rimasti da una partita chiusa */
const sgombra=()=>{for(let i=mobili.length;i--;)if(mobili[i].kart)mobili.splice(i,1)}
/** comincia la gara i: mette tutti in griglia. `scena(s)` dopo mette chi guida sul suo kart */
export function iscrivi(s,i,kart){
 const C=COPPE[i],n=C.rivali+1,mio=Math.min(n-1,Math.round(n*.6)),N=traiettoria(),R=[]
 for(let k=0,j=0;k<n;k++){if(k===mio)continue;const g=griglia(k),u=(j*7+i*3)%PILOTI.length
  // chi parte davanti va un filo più forte; ognuno ha pregi e difetti suoi
  const spinta=C.bravura*(1+.018*(1-2*k/(n-1)))
  const r=pilota(u,g.s-LUNGO,g.o,g,spinta,SEMAFORO+.18+((u*3)%5)*.07);r.squadra=(j+1)%12;R.push(r);j++}
 const g=griglia(mio);s.kart={gara:C,i,t:0,rivali:R,mio:{s:g.s-LUNGO,pos:mio+1,tempi:[],inizio:null,arrivo:null,taglio:0,penalita:0,avviso:0,contro:0},N,fine:null,posto:null,verde:false}
 sgombra();s.kartVivi=null;for(const r of R)mobili.push(r.box)
 if(kart)Object.assign(s,{x:g.x,z:g.z,a:g.a,v:0,vx:0,turn:0,spin:0,slide:0,boost:false,drift:false})
 return s.kart
}
/** chiude la gara e toglie gli avversari dagli ostacoli */
export function chiudi(s){if(s.kart?.gara)sgombra();s.kart=null}
/** classifica: tutti, dal primo all'ultimo */
export function classifica(K){
 const L=[...K.rivali.map(r=>({nome:r.nome,s:r.s,arrivo:r.arrivo,r})),{nome:'Tu',s:K.mio.s,arrivo:K.mio.arrivo,io:true}]
 return L.sort((a,b)=>a.arrivo!=null||b.arrivo!=null?(a.arrivo??1e9)-(b.arrivo??1e9)||b.s-a.s:b.s-a.s)
}
const nodo=(N,s)=>N[(Math.round(s/DS)%NP+NP)%NP]
/** un passo degli avversari */
function guida(K,s,dt){
 const N=K.N,fine=K.gara.giri*LUNGO
 const tutti=[...K.rivali,{io:true,s:K.mio.s,o:K.mio.o??0,v:s.v,a:s.a}]
 for(const r of K.rivali){
  if(K.t<r.partenza){r.box.vx=r.box.vz=0;continue}
  const q=nodo(N,r.s+r.v*.12),in2=nodo(N,r.s+4+r.v*.5)
  // velocità giusta per quel punto: bravura, giornata, curva; dopo l'arrivo si rallenta
  let vq=q.v*r.k*(Math.abs(q.k)>.02?r.curva:1)*(1+.012*Math.sin(K.t*.23+r.umore));if(r.arrivo!=null)vq*=.62
  // elastico leggero: chi è solo davanti a te molla un filo, chi è dietro insiste, mai più del 3%
  if(!K.liberi&&r.arrivo==null&&K.mio.arrivo==null)vq*=1+lim((K.mio.s-r.s)/LUNGO*.16,-.03,.03)
  let voglio=q.o,frena=1
  for(const u of tutti){if(u===r||u.s==null)continue;const d=giroDelta(u.s-r.s);if(d>-1.6&&d<9+r.v*.45){
   const lato=u.o-r.o
   if(d>1.2){
    // davanti c'è qualcuno più lento sulla mia linea: scarto dalla parte più libera, altrimenti freno
    if(Math.abs(u.o-voglio)<1.75&&u.v<vq+.5){const L=u.o-1.95,R=u.o+1.95,lim0=in2?ASSE[(Math.round(r.s/DS)%NP+NP)%NP].h-.9:3.6,okL=L>-lim0,okR=R<lim0;voglio=okL&&(!okR||Math.abs(L-r.o)<Math.abs(R-r.o))?L:okR?R:voglio
     if(Math.abs(lato)<1.5&&d<2.6+Math.max(0,r.v-u.v)*1.1)frena=Math.min(frena,lim(u.v/Math.max(1,r.v)-.02,.35,1))}
   }else if(Math.abs(lato)<1.7)voglio=lato>0?Math.min(voglio,u.o-1.75):Math.max(voglio,u.o+1.75)
  }}
  // giri liberi: chi arriva da dietro più veloce trova la strada libera
  if(K.liberi&&K.mio.s!=null){const d=giroDelta(K.mio.s-r.s);if(d<0&&d>-16&&s.v>r.v-1){voglio=(K.mio.o??0)>0?-9:9;vq*=.86}}
  const h=ASSE[(Math.round(r.s/DS)%NP+NP)%NP].h-.85;voglio=lim(voglio,-h,h)
  if(r.spin>0){r.spin-=dt;vq*=.35}
  vq=Math.min(vq,Math.max(r.v*frena,3.5)+(frena<1?0:99))
  const max=5.6*(1-(r.v/36)**2)+.5;r.v=Math.max(0,r.v+lim((vq-r.v)*4,-12,max)*dt)
  // spostamento laterale dolce: accelera e frena, non scatta
  const vo=lim((voglio-r.o)*1.6,-3.2,3.2)*Math.min(1,r.v/5);r.vo+=lim(vo-r.vo,-9*dt,9*dt);r.o=lim(r.o+r.vo*dt,-h-.5,h+.5)
  const i=(Math.round(r.s/DS)%NP+NP)%NP,curv=ASSE[i].k;r.s+=r.v*dt/Math.max(.5,1-r.o*curv)
  const p=puntoPista(r.s,r.o),ax=r.x,az=r.z,mira=nodo(N,r.s+2+r.v*.18);r.x=p.x;r.z=p.z
  if(r.v>.6){const a=Math.atan2(r.x-ax,-(r.z-az));let d=a-r.a;d=Math.atan2(Math.sin(d),Math.cos(d));r.a+=d*Math.min(1,dt*14);r.sterzo+=(lim((mira.k||0)*9+d*2,-1,1)-r.sterzo)*Math.min(1,dt*9)}
  Object.assign(r.box,{x:r.x,z:r.z,a:r.a+(r.spin>0?Math.sin(r.spin*9)*.35:0),vx:dt?(r.x-ax)/dt:0,vz:dt?(r.z-az)/dt:0,w:0});r.box.vx0=r.box.vx;r.box.vz0=r.box.vz
  if(r.arrivo==null&&r.s>=fine)r.arrivo=K.t-(r.s-fine)/Math.max(1,r.v)
 }
 // due avversari finiti troppo vicini (per una spinta) si allargano, e chi sta dietro molla
 for(let i=0;i<K.rivali.length;i++)for(let j=i+1;j<K.rivali.length;j++){const a=K.rivali[i],b=K.rivali[j],d=giroDelta(a.s-b.s),o=a.o-b.o;if(Math.abs(d)<2.1&&Math.abs(o)<1.45){const k=(o>=0?1:-1)*(1.45-Math.abs(o))*Math.min(.5,dt*7);a.o+=k;b.o-=k;const u=d<0?a:b;u.v*=1-Math.min(.5,dt*1.4)}}
}
/** chi guida ha toccato l'avversario r: perde velocità o viene spinto di lato (chiamata da free.js) */
export function toccato(o,vx,vz){
 const K=o.kart;if(!K)return
 const dvx=vx-o.vx0,dvz=vz-o.vz0,f=[Math.sin(K.a),-Math.cos(K.a)],l=[Math.cos(K.a),Math.sin(K.a)]
 K.o+=lim(dvx*l[0]+dvz*l[1],-1,1)*.16;K.v=Math.max(0,K.v+lim((dvx*f[0]+dvz*f[1])*.8,-7,3.5));K.vo=lim(K.vo+(dvx*l[0]+dvz*l[1])*.8,-4,4);if(Math.hypot(dvx,dvz)>4.5)K.spin=.7
}
/** quando non c'è una gara qualcuno gira sempre, se sei nei paraggi: quattro kart che ti schivano e si sorpassano */
function vivi(s,dt){
 const d=Math.hypot(s.x-KD.x,s.z-KD.z);let K=s.kartVivi
 if(s.kart?.gara||d>330||s.inside>=0){if(K){if(!s.kart?.gara)sgombra();s.kartVivi=null}return}
 if(!K){if(d>300)return;sgombra();const R=[2,5,8,10].map((u,j)=>{const g=puntoPista(j*290+40,0);return pilota(u,j*290+40,0,g,.74+.03*j,0)});K=s.kartVivi={liberi:true,gara:{giri:1e9},t:9,rivali:R,mio:{},N:traiettoria()};for(const r of R){r.v=12;r.squadra=(r.squadra+3)%12;mobili.push(r.box)}}
 const q=!s.parked||d<200?dovePista(s.x,s.z):null;K.mio.s=q&&q.d<q.h+1?q.s:null;K.mio.o=q?.o;K.t+=dt;guida(K,s,dt)
}
/** un avversario: u = chi è, k = quanto va forte rispetto al giro ideale */
const pilota=(u,s,o,g,k,partenza)=>{const r={nome:PILOTI[u],squadra:(u+1)%12,numero:[7,21,33,5,88,14,46,27,63,9,71][u],s,o,v:0,vo:0,x:g.x,z:g.z,a:g.a,k,umore:u*1.7,curva:.985+((u*5)%7)*.005,partenza,box:{...MISURE,x:g.x,z:g.z,a:g.a,vx:0,vz:0,w:0,mat:'veicolo',ex:1.15,ez:1.15,only:'car',vx0:0,vz0:0},arrivo:null,sterzo:0,spin:0};r.box.kart=r;return r}
/** kart libero più vicino al banco: {x,z,a,ride,…} dal parco mezzi */
export const kartLibero=s=>(s.fleet||[]).filter(q=>q.ride?.kind==='kart').sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0]||null
/** un passo: avversari, giri, tagli, arrivo. Restituisce gli avvenimenti da annunciare */
export function passoKart(s,dt){
 const E=[],D=stato(s);let K=s.kart;inPista.s=s;vivi(s,dt)
 if(!K&&suKart(s)&&dovePista(s.x,s.z)?.d<5)K=s.kart={prova:prova(s),t:0,rivali:[],mio:{s:0}}
 if(!K)return E
 const q=suKart(s)?dovePista(s.x,s.z):null
 if(K.prova){
  const P=K.prova;if(!suKart(s)||!q&&Math.hypot(s.x-KD.x,s.z-KD.z)>KD.hl+30){s.kart=null;return E}
  K.t+=dt;if(P.tg!=null)P.tg+=dt;if(!q)return E
  if(P.s0!=null){const d=giroDelta(q.s-P.s0);if(Math.abs(d)<12)P.avanti+=d;const era=P.s0;
   if(P.tg!=null&&s.fondo==='erba'&&s.v>9&&Math.abs(q.o)>q.h+3.5&&!P.invalido){P.invalido=true;E.push({t:'taglio'})}
   if(d>0&&d<12&&q.s<LUNGO*.25&&era>LUNGO*.75){
    if(P.tg!=null&&P.avanti>LUNGO*.92){P.giri++;P.ultimo=P.tg;const ok=!P.invalido;if(ok&&(P.migliore==null||P.tg<P.migliore))P.migliore=P.tg;const rec=ok&&(D.giro==null||P.tg<D.giro);if(rec)D.giro=P.tg;E.push({t:'giro',tempo:P.tg,rec,ok})}
    P.tg=0;P.avanti=0;P.invalido=false}}
  P.s0=q.s;return E
 }
 K.t+=dt;const M=K.mio
 if(!K.verde&&K.t>=SEMAFORO){K.verde=true;M.inizio=SEMAFORO;E.push({t:'via'})}
 if(!K.verde){s.v=0;s.vx=0;for(const n of [1,2,3,4,5])if(K.t-dt<n-.6&&K.t>=n-.6)E.push({t:'rosso',n})}
 guida(K,s,dt)
 if(!suKart(s)){if(M.arrivo==null&&!K.ritiro){K.ritiro=true;E.push({t:'ritiro'});chiudi(s)}else if(M.arrivo!=null)chiudi(s);return E}
 if(q){
  const d=giroDelta(q.s-((M.s%LUNGO)+LUNGO)%LUNGO);if(Math.abs(d)<16){M.s+=d;M.o=q.o;M.perso=0}else{
   // rientrato in un altro punto: indietro si riparte da lì, poco più avanti costa la penalità, molto più avanti si torna dove si era usciti
   M.perso=(M.perso||0)+dt;if(q.d<q.h+.5&&M.perso>.4){if(d<0&&d>-260){M.s+=d;M.perso=0}else if(d>0&&d<110){M.s+=d;M.perso=0;if(M.arrivo==null&&K.t-M.avviso>6){M.avviso=K.t;M.penalita+=TAGLIO;E.push({t:'penalita'})}}else M.perso=99}}
  // fermo contro le gomme o lontano dalla pista: i commissari rimettono il kart in pista
  M.fermo=K.verde&&s.v<1.2&&K.t>SEMAFORO+4?(M.fermo||0)+dt:0;if(M.arrivo==null&&(M.perso>7||M.fermo>4)){const p=puntoPista(M.s,0);Object.assign(s,{x:p.x,z:p.z,a:p.a,v:0,vx:0,turn:0,spin:0,slide:0});M.perso=M.fermo=0;E.push({t:'ripresa'})}
  // taglio di pista: tutte e quattro le ruote ben oltre il cordolo, e veloci
  const via=s.fondo==='erba'&&Math.abs(q.o)>q.h+3&&s.v>8;M.taglio=via?M.taglio+dt:0
  if(M.taglio>.8&&K.t-M.avviso>6&&M.arrivo==null&&K.verde){M.avviso=K.t;M.penalita+=TAGLIO;E.push({t:'penalita'})}
  // contromano
  const verso=Math.cos(s.a-ASSE[q.i].a);M.contro=verso<-.3&&s.v>4?M.contro+dt:0;if(M.contro>1.5){M.contro=-2;E.push({t:'contromano'})}
 }
 const giro=Math.floor(Math.max(0,M.s)/LUNGO);while(M.arrivo==null&&K.verde&&M.tempi.length<giro){const ora=K.t-SEMAFORO,fatti=M.tempi.reduce((a,b)=>a+b,0),g=ora-fatti;M.tempi.push(g);const rec=!M.penalita&&g>20&&(D.giro==null||g<D.giro);if(rec)D.giro=g;
  if(M.tempi.length>=K.gara.giri){M.arrivo=K.t+M.penalita;K.fine=K.t}else E.push({t:'giro',tempo:g,rec,ok:true,ultimo:M.tempi.length===K.gara.giri-1})}
 const C=classifica(K),pos=C.findIndex(c=>c.io)+1;if(K.verde&&M.arrivo==null&&pos!==M.pos&&K.t>SEMAFORO+3)E.push({t:pos<M.pos?'sorpasso':'perso',pos});M.pos=pos
 // classifica finale quando sono arrivati tutti quelli che possono batterti con la penalità, al massimo dopo 6 secondi
 if(K.fine!=null&&!K.posto&&(K.t-K.fine>Math.min(6,M.penalita+1.2))){K.posto=pos;const premio=K.gara.premi[pos-1]||0;if(pos===1)D.vinte[K.i]=(D.vinte[K.i]||0)+1;E.push({t:'arrivo',pos,premio,tempo:M.arrivo-SEMAFORO,penalita:M.penalita,migliore:Math.min(...M.tempi)})}
 // giro d'onore, poi si torna ai giri liberi
 if(K.posto&&K.t-K.fine>16)chiudi(s)
 return E
}
/** quello che serve allo schermo mentre si gira */
export function pannelloKart(s){
 const K=s.kart;if(!K||!suKart(s))return null;const D=stato(s)
 if(K.prova){const P=K.prova;return {titolo:'Giri liberi',righe:[['Giro',P.giri+1],['Tempo',tempo(P.tg)+(P.invalido?' ✕':'')],['Ultimo',tempo(P.ultimo)],['Record',tempo(D.giro)]]}}
 const M=K.mio,n=K.rivali.length+1,ora=Math.max(0,(M.arrivo!=null?K.fine:K.t)-SEMAFORO),fatti=M.tempi.reduce((a,b)=>a+b,0),C=classifica(K),i=C.findIndex(c=>c.io),vic=C[i-1]||null,d=vic&&M.arrivo==null?Math.max(0,(vic.s-M.s)/Math.max(6,s.v||6)):null
 return {titolo:K.gara.nome,pos:M.pos,su:n,semaforo:K.t<SEMAFORO+2?luci(K.t):null,righe:[['Giro',Math.min(K.gara.giri,M.tempi.length+1)+'/'+K.gara.giri],['Tempo',tempo(ora-(M.arrivo!=null?0:fatti))],['Ultimo',tempo(M.tempi.at(-1))],[M.penalita?'Penalità':vic?'Da '+vic.nome.split(' ')[0]:'Distacco',M.penalita?'+'+M.penalita+' s':d==null?(vic?'--':'in testa'):'+'+d.toFixed(1)+' s']]}
}
