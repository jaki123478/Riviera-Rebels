// Giostra e fontana senza finestra: si sale solo da fermi, il giro porta davvero in tondo, si scende dov'eri, in tasca resta giusto, i getti cadono in vasca.
import {GIOSTRA,FONTANA,pista,gira,attesa,dove,salto,postoGiostra,monta,ingombri,occupato,pratoPieno} from '../src/giostra.js'
import {statoGiostra} from '../src/movimenti/giostra.js'
import {goccia} from '../src/movimenti/fontana.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
const POSTI=Array.from({length:20},(_,i)=>({a:i/20*Math.PI*2,r:i%2?2.545:4.035,fase:i*1.3}))
const uomo=(q={})=>({x:GIOSTRA.x,z:GIOSTRA.z+6.5,a:.4,look:.4,tilt:0,stars:0,act:null,armed:1,...q})
// 1. il movimento di Qwen: continuo, fermo durante la sosta, mai all'indietro
{let p=statoGiostra(0);for(let t=.05;t<200;t+=.05){const s=statoGiostra(t);vero(s.giro>=p.giro-1e-9&&s.giro-p.giro<.08,'salta a t='+t.toFixed(2));p=s}bene-=3998;vero(statoGiostra(5).ferma&&!statoGiostra(40).ferma,'sosta sbagliata');vero(statoGiostra(GIOSTRA.ciclo+GIOSTRA.sosta-1).ferma,'il ciclo non torna')}
// 2. punto d'azione: solo vicino, e quando gira dice quanto manca
pista.t=3;gira(0);vero(postoGiostra(uomo())?.costo===GIOSTRA.costo,'non si sale da fermi');vero(!postoGiostra(uomo({z:GIOSTRA.z+20})),'si sale da lontano')
pista.t=40;gira(0);vero(postoGiostra(uomo())?.aspetta===1&&attesa()===40,'attesa '+attesa())
// 3. giro completo: parte, porta in tondo a 4 metri dal centro, si ferma e lascia dov'eri
{pista.t=5;gira(0);const s=uomo();let fine=null,nap=0,passi=0,prima=null;const act=monta(s,POSTI,{nap:()=>nap++,dopo:v=>fine=v});vero(s.act===act&&pista.k>=0&&!s.armed,'non è salito')
 for(let t=0;t<100&&s.act;t+=.05){gira(.05);act.passo(.05);if(!s.act)break;const r=Math.hypot(s.x-GIOSTRA.x,s.z-GIOSTRA.z);if(Math.abs(r-4.035)>.01)throw Error('NO: fuori dal cavallo '+r);const q=POSTI[pista.k];if(Math.abs(salto(q))>.25)throw Error('NO: salto troppo alto')
  if(prima){const dx=s.x-prima.x,dz=s.z-prima.z,l=Math.hypot(dx,dz);if(l>.02){passi++;if((dx*Math.sin(s.a)-dz*Math.cos(s.a))/l<.95)throw Error('NO: il cavallo va di traverso')}}prima={x:s.x,z:s.z}}
 vero(passi>300,'non gira '+passi);vero(fine===true,'non è sceso da solo a fine giro');vero(s.x===GIOSTRA.x&&s.z===GIOSTRA.z+6.5&&s.a===.4,'non torna dov’era');vero(pista.k===-1&&nap===2,'cavallo rimasto occupato')}
// 4. si scende quando si vuole e con la polizia addosso si scende subito
{const s=uomo();let fine=null;const act=monta(s,POSTI,{dopo:v=>fine=v});for(let i=0;i<100;i++){gira(.05);act.passo(.05)}act.ferma();act.ferma();vero(!s.act&&fine===false,'discesa a metà giro')}
{const s=uomo();const act=monta(s,POSTI);for(let i=0;i<40;i++){gira(.05);act.passo(.05)}s.stars=2;act.passo(.05);vero(!s.act,'resta in sella con la polizia')}
{const s=uomo();monta(s,POSTI,{liberi:i=>i===4});vero(pista.k===4,'prende un cavallo occupato');s.act.ferma()}
{const p=dove(POSTI[0]);vero(Math.abs(Math.hypot(p.x-GIOSTRA.x,p.z-GIOSTRA.z)-4.035)<1e-6,'posto del cavallo')}
// 5. ingombri e prati
vero(ingombri(...GIOSTRA.parco).length===3&&ingombri(...FONTANA.parco).length===3&&!ingombri(-806,-186).length,'ingombri');vero(occupato(...GIOSTRA.parco)&&!occupato(-310,-682)&&pratoPieno(-310,-682)&&!pratoPieno(-806,-186),'prati')
// 6. getti: partono dalla bocca, salgono, non escono dalla vasca
{const g={da:[0,3,0],a:[1.5,1,.5],h:4.2};let alto=0;for(let k=0;k<30;k++)for(let t=0;t<6;t+=.37){const p=goccia(g,k/30,t);if(!p.every(Number.isFinite)||p[3]<0||p[3]>.4||Math.hypot(p[0],p[2])>FONTANA.raggio)throw Error('NO: goccia '+p);alto=Math.max(alto,p[1])}vero(alto>3.5,'getto basso '+alto)}
console.log('ok giostra e fontana:',bene)
