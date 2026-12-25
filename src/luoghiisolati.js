// Montaggio grafico degli isolati comuni: ogni disegno si costruisce una volta sola e poi si ripete in città con le stesse forme in memoria. Misure in isolati.js.
import * as T from 'three'
import {luogo,qui,piano,angolo,H} from './luogo.js'
import {pietre,scritte} from './palazzi.js'
import {foto} from './superfici.js'
import {std,bx,cy,pl,pavers} from './cantiere.js'
import * as O from './ornati.js'
import * as A from './arredoandrone.js'
import {corredo} from './corredi.js'
import {edificio} from './palazzicitta.js'
import {androne} from './androni.js'
import {VANI,A as SCUOLA} from './autoscuola.js'
import {DISEGNI,ISOLATI,FACCIA,PORTONE,DIETRO} from './isolati.js'
import v1 from './assets/astra/vetrina1.jpg'
import v2 from './assets/astra/vetrina2.jpg'
import v3 from './assets/astra/vetrina3.jpg'
import v4 from './assets/astra/vetrina4.jpg'
import v5 from './assets/astra/vetrina5.jpg'
import v6 from './assets/astra/vetrina6.jpg'
import v7 from './assets/astra/vetrina7.jpg'
import v8 from './assets/astra/vetrina8.jpg'
/** distanza a cui il palazzo vero prende il posto della sagoma lontana */
const VICINO=235
/** botteghe: [insegna, vetrina] (0 profumi, 1 dolci e pane, 2 sete, 3 libri, 4 cappelli e guanti, 5 salumi e vini, 6 fiori, 7 quadri) */
const NOMI=[[['PASTICCERIA AURORA',1],['PROFUMERIA IRIS',0],['LIBRERIA DEL PORTO',3],['FIORI DI VIA',6],['SETERIA LEVI',2],['SALUMI & VINI',5]],[['CAPPELLI RIVA',4],['GALLERIA SOLE',7],['FORNO NOVE',1],['ESSENZE',0],['LIBRI & CO.',3],['ENOTECA PORTO',5]],[['IL GIARDINO',6],['BOTTEGA LUNA',5],['ANTIQUARIO',3],['CASA DELLA SETA',2],['GUANTI BELLINI',4],['ARTE MARE',7]]]
function isolato(K,n){
 const D=DISEGNI[n],C=[{conci:0xd9c8a8,intonaco:0xe0c290,pietra:0xcbbb9b},{conci:0xcfc3b0,intonaco:0xd9d2c4,pietra:0xc3b8a4},{conci:0xdacbb0,intonaco:0xe2c9a6,pietra:0xd0bfa0}][n%3]
 const M=pietre(K,C),OM=corredo(K,O,.15,1),AM=corredo(K,A);for(const m of [...Object.values(OM),...Object.values(AM)].flat())if(m?.isMaterial)m.userData.fine=1
 M.vetrina=[v1,v2,v3,v4,v5,v6,v7,v8].map(u=>{const t=foto(u);return K.lit(std(0xffffff,.42,0,{map:t,emissive:0xffffff,emissiveMap:t}),.1,.95)})
 K.scritte=scritte(K,NOMI.flat().map(q=>q[0]))
 for(const [i,[stile,h,X,Z,w,d,g]] of D.palazzi.entries()){
  const a=g*H,c=Math.cos(a),s=Math.sin(a),P=qui(K.e,X,0,Z,a)
  edificio({...K,e:P,B:{relief:(z,m,l,W,Q,x,y,k,r,...o)=>K.B.relief(z,m,l,W,Q,X+x*c+k*s,y,Z-x*s+k*c,a+r,...o),put:(z,m,g,x,y,k,r)=>K.B.put(z,m,g,X+x*c+k*s,y,Z-x*s+k*c,a+r)}},M,stile,0,0,w,d,h,{nomi:NOMI[(n%3+i)%3],...(i===D.scuola&&{tinta:0xe0ad5c,scuola:{da:SCUOLA.x0-.35-X,vani:VANI.map(([x,...o])=>[x-X,...o])}})})
  if(i){K.arreda(P,A.portone,AM,0,0,d/2-.16,0,2.58,3.38);for(const q of [-1,1]){P(M.portone,bx(1.16,2.56,.07),q*.58,1.3,d/2-.18);for(const y of [.55,1.55])P(M.portone,bx(.86,.78,.1),q*.58,y+.12,d/2-.17)}P(M.nero,pl(2.6,3.4),0,1.7,d/2-.3)}
 }
 // androne del primo palazzo, portone aperto con le ante contro il muro
 const Q=qui(K.i,PORTONE,0,DIETRO),K2={...K,i:Q,pavimento:(g,m)=>{Q(m,g);return {position:{}}}}
 androne(K2,M,{...O,M:OM},AM,{},D.androne)
 for(const s of [-1,1]){Q(M.portone,bx(.07,3.25,1.26),s*1.33,1.64,-.72);for(const y of [.75,1.9])Q(M.portone,bx(.1,.85,.95),s*1.33,y+.1,-.72);Q(M.ottone,cy(.03,.03,.3),s*1.26,1.15,-1.2)}
 for(const s of [-1,1])K.e(M.pietra,bx(.1,3.4,.6),PORTONE+s*1.32,1.7,FACCIA-.3);K.e(M.pietra,bx(2.7,.1,.6),PORTONE,3.44,FACCIA-.3)
 // terrazza sul tetto e cortile
 const [,h,cx,cz]=D.palazzi[0];for(const x of [-9,9])K.arreda(K.e,O.panca,OM,cx+x,h,cz+7.4);for(const x of [-13,13])K.arreda(K.e,O.vaso_fiori,OM,cx+x,h,cz+7.4)
 const cotto=std(0xffffff,.9,0,{map:pavers()});K.e(cotto,piano([[cx-21.4,cx+21.4,cz-9.4,cz+9.4]],h+.012,[2.4,2.4]))
 const lastra=std(0xb3ab9c,.94,0);K.t(lastra,piano([[-44,44,44,50],[-44,44,-50,-44],[-50,-44,-44,44],[44,50,-44,44],[-26,26,-24,24]],.004,[3,3]))
 // gli angoli dell'isolato sono tondi come il cordolo
 for(const [i,[p,q]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries())K.t(lastra,angolo(p*44,q*44,6,i*Math.PI/2,.004,3))
}
const FATTI=DISEGNI.map((_,n)=>luogo({kind:'isolato'+n,u:0,z:0,dir:1},K=>isolato(K,n),{fuori:1}))
/** mette in scena tutti gli isolati: stesse forme, posti diversi; si vedono solo quelli vicini */
export function isolatiIn(open,dry,renderer){
 const modelli=FATTI.map(f=>{const a=new T.Group(),b=new T.Group(),passo=f(a,b,renderer);return {passo,g:[...a.children.map(g=>[g,open]),...b.children.map(g=>[g,dry])].filter(([g])=>g.children.length)}})
 const siti=ISOLATI.map(p=>({x:p.u,z:p.z,ax:p.u-p.dir*(DIETRO-5),az:p.z+p.dir*PORTONE,G:modelli[p.n].g.map(([g,to])=>{const c=g.clone(),n=g.name.split('-').pop();c.position.set(p.u,0,p.z);c.rotation.y=-p.dir*H;c.visible=false;c.matrixAutoUpdate=true;to.add(c);return [n,c]})}))
 const lontano={x:1e5,z:1e5}
 return (sim,time,dt,eye)=>{
  for(const m of modelli)m.passo(lontano,time,dt)
  const x=eye?.position.x??sim?.x??1e4,z=eye?.position.z??sim?.z??0
  for(const s of siti){const d=Math.hypot(s.x-x,s.z-z),a=Math.hypot(s.ax-x,s.az-z);for(const [n,g] of s.G)g.visible=n==='interno'||n==='porte'||n==='mobili'?a<62:n==='fini'?d<150:d<VICINO}
 }
}
