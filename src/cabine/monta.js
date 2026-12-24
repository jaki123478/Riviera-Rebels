// Monta l'abitacolo di un modello dalla sua scheda: guscio, plancia, consolle, volante, comandi, porte, sedili, specchi.
import * as T from 'three'
import {Raccolta,unisci,fascia,consolle,palpebra,trave,telo,lastra,piastra,cornice,sagoma,rett,stringi,tornito} from './forme.js'
import {materiali,foglio} from './materiali.js'
import * as Z from './pezzi.js'
import {misure,guscio,porte,unisciDisegno,sedile,dietro,gabbia,specchio,esterni} from './guscio.js'
import * as D from './pannelli.js'
import {MISURE} from './misure.js'
import {SCHEDE} from './schede.js'
import {disegno} from './sportelli.js'
import {apertura} from '../portiere.js'
const {mov,su}=Z
/** strumenti di lavoro passati a ogni scheda: p = punto della plancia (x da -1 a 1, y in metri), c = punto della consolle (u da -1 a 1, tratto) */
class Banco{
 constructor(R,F,d,S){Object.assign(this,{R,F,d,S,X:-.385,D,mov,su,nav0:null})}
 plancia(o){const a=this.d.a,z=q=>q<-.72?-.72+(q+.72)*(1-a/.4):q;this.P=fascia(this.R,{hw:this.d.hw-.035,...o,binari:o.binari.map(b=>typeof b[0]==='number'?[b[0],z(b[1])]:b.map(p=>[p[0],p[1],z(p[2])]))});return this}
 /** plancia comune: h alto davanti a chi guida, hp dal passeggero, zf spigolo, b0-b1 fascia dell'inserto, zi sua profondità, med spigolo di mezzo, k fondo */
 base({h=.86,hp=.85,hc=null,zf=-.69,b0=.79,b1=.735,zi=-.665,med=.65,zm=-.635,k=.5,dietroK=-.92,arr=.035,m,...o}={}){const X=v=>typeof v==='number'?v:v,alto=z=>hc==null?[[-1,h,z],[-.05,h,z],[.2,hp,z],[1,hp,z]]:[[-1,h,z],[-.62,h,z],[-.14,h,z],[-.02,hc,z],[.12,hc,z],[.3,hp,z],[1,hp,z]];return this.plancia({binari:[[.822,-1.12],alto(-.92),alto(zf),[X(b0),zi-.004],[X(b1),zi],[med,zm],[k,-.655],[k-.045,dietroK]],m:m||['sopra','sopra','sopra','inserto','sotto','sotto','sotto'],a:[0,arr,arr,.008,.008,.03,.05],...o})}
 consolle(o){const c=consolle(this.R,o);(this.C??=c);this.C2=c;return this}
 p(x,y,sp=0,da=1){return this.P.su(x,y,sp,da)}
 c(u,s,sp=0){return this.C.su(u,s,sp)}
 q(...a){return mov(...a)}
 /** punto davanti a chi guida: x in metri dal centro del volante */
 g(x,y,z,...r){return mov(this.d.x+x,y,z,...r)}
 bocca(M,o){Z.bocca(this.R,M,o);return this}
 /** stessa bocchetta a tutte le x */
 bocche(X,y,o,sp=.001){for(const x of [].concat(X))Z.bocca(this.R,this.p(x,y,sp),typeof o==='function'?o(x):o);return this}
 tela(M,w,h,d,o){Z.tela(this.R,this.F,M,w,h,d,o);return this}
 tasti(M,w,h,L,o={}){Z.tela(this.R,this.F,M,w,h,D.tasti(L,o),o);return this}
 pomo(M,o){Z.pomo(this.R,this.F,M,o);return this}
 /** più manopole in fila su M: dx = distanza */
 pomi(M,n,dx,o){for(let i=0;i<n;i++)Z.pomo(this.R,this.F,su(M,(i-(n-1)/2)*dx,0,0),typeof o==='function'?o(i):o);return this}
 targa(M,t,w,h,o){Z.targa(this.R,this.F,M,t,w,h,o);return this}
 fregio(M,n,w,o){Z.fregio(this.R,this.F,M,n,w,o);return this}
 tondino(M,r,nome,o={}){Z.tondino(this.R,this.F,M,r,typeof nome==='function'?nome:D.strumentino(nome,o),o);return this}
 ore(M,r,o={}){Z.tondino(this.R,this.F,M,r,D.ore(o),o);return this}
 leva(M,o){Z.leva(this.R,this.F,M,o);return this}
 freno(M,o){Z.freno(this.R,M,o);const r=new Raccolta();void r;return this}
 levette(M,n,w,o){Z.levette(this.R,M,n,w,o);return this}
 bilancieri(M,L,w,h,o){Z.bilancieri(this.R,this.F,M,L,w,h,o);return this}
 /** pezzo pieno: lastra smussata */
 lastra(M,m,w,h,d=.006,r=.005,b=.0015){this.R.metti(m,lastra(w,h,d,r,b),M);return this}
 sagoma(M,m,P,d=.006,r=.005,b=.0015){this.R.metti(m,piastra(sagoma(P,r),d,b),M);return this}
 cornice(M,m,w,h,f=.005,d=.006,r=.006){this.R.metti(m,cornice(rett(w,h),f,d,r),M);return this}
 trave(m,P,a,b,o){trave(this.R,m,P,a,b,o);return this}
 telo(m,f,a,b){telo(this.R,m,f,a,b);return this}
 tornito(M,m,P,n){this.R.metti(m,tornito(P,n),M);return this}
 /** palpebra sopra gli strumenti e fondo scuro; o.x in metri dal volante */
 pal(o={}){const d=this.d,q={x:d.x+(o.dx||0),y:.752,z:-.6,W:.19,H:.122,e:2.8,prof:.24,m:'sopra',...o};if(o.dx!=null)q.x=d.x+o.dx;palpebra(this.R,q.m,q);if(q.fondo!==null){const n=36,P=[];for(let i=0;i<=n;i++){const t=Math.PI*i/n,c=Math.cos(t),s=Math.sin(t);P.push(new T.Vector2(Math.sign(c)*Math.abs(c)**(2/q.e)*q.W,Math.abs(s)**(2/q.e)*q.H))}P.push(new T.Vector2(-q.W,-.03),new T.Vector2(q.W,-.03));this.R.metti(q.fondo||'buio',new T.ShapeGeometry(new T.Shape(P)),mov(q.x,q.y,(q.zf??-.676),-.171))}return this}
 /** schermo del navigatore: M centro, w e h del vetro. telaio = stile di schermoauto.js, altrimenti cornice nera piatta larga f */
 nav(M,w,h,col='#6fd3ea',{telaio=null,f=.007,sp=.008,r=.007,m='nero',curvo=false}={}){this.nav0={M,w,h,col,telaio,curvo,sp:telaio?0:sp};if(!telaio&&f>0)this.R.metti(m,lastra(w+f*2,h+f*2,sp,r,.0015),M);return this}
 /** cucitura lungo la plancia a quota y fra due x */
 cucito(y,x0=-1,x1=1,m='filo',sp=.0008,g=.0011){const P=[];for(let i=0;i<=24;i++){const x=x0+(x1-x0)*i/24,Y=typeof y==='function'?y(x):y,M=this.p(x,Y,sp);P.push([M.elements[12],M.elements[13],M.elements[14]])}trave(this.R,m,P,g,g*.8,{n:60,lati:4});return this}
 /** filetto o fascia sottile lungo la plancia: a mezza altezza, b sporgenza */
 filetto(m,y,x0=-1,x1=1,a=.003,b=.003,sp=.001){const P=[];for(let i=0;i<=24;i++){const x=x0+(x1-x0)*i/24,Y=typeof y==='function'?y(x):y,M=this.p(x,Y,sp);P.push([M.elements[12],M.elements[13],M.elements[14]])}trave(this.R,m,P,b,a,{n:60,lati:8,quadra:3,fuori:[0,1,0]});return this}
}
/** kind = modello, colore = vernice. Torna null se il modello non ha scheda */
export function monta(kind,colore){
 const S=SCHEDE[kind],g=MISURE[kind];if(!S||!g)return null
 const d=misure(g,S.d),F=foglio(),R=new Raccolta(),B=new Banco(R,F,d,S),mt=materiali(S.m,colore,F),mat=n=>mt.mat(n),G=new T.Group(),ao=S.d?.buio??1
 // quattro raccolte: porta sinistra, fisso, porta destra, specchi esterni. Vanno nella stessa maglia e si accende il tratto che serve
 const P={[-1]:new Raccolta(),1:new Raccolta()},E=new Raccolta(),o=S.porte===null?null:unisciDisegno(d,S.porte,disegno(kind))
 guscio(R,d,S.g,apertura(kind)==='gabbiano'?P:null);S.f?.(B)
 if(o)porte(P,F,d,o)
 const sd=S.sedili||{};for(const s of [-1,1])sedile(R,F,s*d.hw*.385,d,sd);if(S.dietro!==null)dietro(R,F,d,S.dietro);if(S.gabbia)gabbia(R,d,S.gabbia)
 Z.pedali(R,d.x,S.pedali??2,S.pedM||'satin',{y:d.pavimento+.1})
 const vetri=[specchio(R,F,d,{...S.specchio,occhio:d.eye}),...esterni(E,d,S.esterni)]
 const fisso=unisci([P[-1],R,P[1],E],mat);ombra(fisso,d,ao);G.add(fisso)
 const A={y:.799,z:-.346,tilt:.349,...S.asse},V=Z.volante(S.vol||{},F),gira=bianca(V.gira.mesh(mat)),ferma=bianca(V.ferma.mesh(mat))
 const Q={y:.809,z:-.6635,tilt:.171,s:1,dx:0,...S.quadro}
 /** accende le porte (l sinistra, r destra) e gli specchi esterni e */
 const mostra=(l,r,e)=>{for(const m of fisso.children){const [a,b,c,q]=m.userData.tratti,da=l?0:a[1],fine=e?q[0]+q[1]:r?c[0]+c[1]:b[0]+b[1];m.geometry.setDrawRange(da,fine-da);m.visible=fine>da}}
 return {gruppo:G,pannelli:fisso.children,porta:o,mat,mostra,gira,ferma,rim:V.rim,asse:[d.x,A.y,A.z],tilt:A.tilt,vetri,d,eye:d.eye,notte:mt.notte,foglio:F,quadro:S.quadro===null?null:[d.x+Q.dx,Q.y,Q.z,Q.s,Q.tilt],nav:B.nav0,scheda:S}
}
/** l'abitacolo è una scatola: in basso e verso il fondo arriva meno luce. Va nel colore dei vertici */
function ombra(G,d,k){
 G.traverse(o=>{if(!o.isMesh)return;const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i),x=Math.abs(P.getX(i));if(x>d.W+.03){C.fill(1,i*3,i*3+3);continue}let a=T.MathUtils.smoothstep(y,d.pavimento-.05,.8);a=.5+.5*a;if(y>d.hy-.16&&N.getY(i)<-.3)a*=3;if(z<-.7&&y<.72)a*=.55;if(N.getY(i)<-.4&&y<d.hy-.16)a*=.6;if(a<1)a=1-(1-a)*k;C.fill(a,i*3,i*3+3)}o.geometry.setAttribute('color',new T.BufferAttribute(C,3));o.material.vertexColors=true})
}
function bianca(G){G.traverse(o=>{if(!o.isMesh)return;const n=o.geometry.attributes.position.count,C=new Float32Array(n*3).fill(1);o.geometry.setAttribute('color',new T.BufferAttribute(C,3));o.material.vertexColors=true});return G}
