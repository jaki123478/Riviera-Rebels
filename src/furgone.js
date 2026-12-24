// Cassoni dei furgoni: chi ci sta dietro, ante che si aprono e si chiudono, pacchi che si appoggiano e si riprendono.
// Solo numeri e gesti; il 3D è in cassone.js. Coordinate del furgone: x destra, y su, z dietro. Ante, vano e gesti sono uguali per tutti.
import {esegui,strada,verso} from './gesti.js'
/** dove stanno le ante di ogni modello: P = mezzo contorno [x,y] dal basso, dietro = piano delle ante, cerniera = z del cardine, taglio = da dove si cerca la lamiera */
export const FURGONI={
 sprinter:{largo:.88,dietro:2.066,cerniera:1.985,taglio:1.84,mano:.9,P:[[0,.429],[.56,.429],[.616,.47],[.645,.52],[.662,.6],[.668,.9],[.672,1.15],[.674,1.4],[.664,1.6],[.645,1.75],[.624,1.85],[.597,1.97],[.578,2.04],[.552,2.078],[.5,2.092],[0,2.095]]},
 ducato:{dietro:2.37,cerniera:2.352,taglio:2.22,mano:1.2,P:[[0,.453],[.827,.453],[.827,2.078],[0,2.078]]}
}
/** il vano, uguale per tutti: mezza larghezza, piano di carico, soffitto, profondità; i pacchi stanno in file da tre su due strati */
export const VANO={w:.72,su:.65,y:.56,alto:1.92,lungo:2.04,colonne:[-.37,0,.37],passo:.46,righe:4,strati:2}
export const POSTI=VANO.colonne.length*VANO.righe*VANO.strati
/** scatole: larghezza, altezza, profondità */
export const PACCHI=[[.36,.26,.36],[.34,.32,.38],[.3,.2,.32]]
export const APERTA=1.815
const TEMPO=1.05,sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)},cl=(v,a,b)=>Math.min(b,Math.max(a,v))
/** angolo di un'anta aperta di p (0-1) */
export const angolo=p=>APERTA*sm(p)
export const larga=F=>Math.max(...F.P.map(p=>p[0]))
/** punto del furgone nel mondo, e il contrario */
export const mondo=(v,x,z)=>{const c=Math.cos(v.a),n=Math.sin(v.a);return [v.x+x*c-z*n,v.z+x*n+z*c]}
export const locale=(v,x,z)=>{const c=Math.cos(v.a),n=Math.sin(v.a),X=x-v.x,Z=z-v.z;return [X*c+Z*n,Z*c-X*n]}
/** stato del cassone, sul mezzo stesso: dx e sx = quanto sono aperte le ante, vd e vs = dove vanno */
export const statoDi=r=>r.cassone??={dx:0,sx:0,vd:0,vs:0,pacchi:[]}
/** posto del pacco numero i dentro il vano: [x,y,z] del centro della base; bocca = z della soglia. k = da 0 (sulla soglia) a 1 (in fondo, al suo posto) */
export function posto(L,i,bocca,k=1){const C=VANO.colonne.length,g=C*VANO.strati,riga=Math.floor(i/g),su=Math.floor(i%g/C),x=VANO.colonne[i%C],z=bocca-VANO.lungo+.24+riga*VANO.passo,q=sm(k)
 let y=VANO.y;for(let s=1;s<=su;s++)y+=PACCHI[L[i-s*C].t][1];return [x,y,z+(bocca-.1-z)*(1-q)]}
/** tutti i furgoni fermi: il tuo, quello lasciato in giro, quelli parcheggiati */
export function furgoni(s){const L=[],m=(o,r)=>{const F=o&&r&&FURGONI[r.kind];if(F)L.push({x:o.x,z:o.z,a:o.a,ride:r,F})};if(s.parked)m(s.parked,s.ride);m(s.spare,s.spare?.ride);for(const q of s.fleet||[])m(q,q.ride);return L}
/** il furgone di cui si ha davanti il portellone, o null */
export function dietro(s){if(!s.parked||s.inside>=0||s.nuoto||s.jail)return null
 for(const v of furgoni(s)){if(Math.abs(v.x-s.x)+Math.abs(v.z-s.z)>7)continue;const [x,z]=locale(v,s.x,s.z);if(Math.abs(x)<1.3&&z>v.F.dietro-.1&&z<v.F.dietro+1.8)return v}return null}
const aperto=r=>!!r.cassone&&r.cassone.vd+r.cassone.vs>0
/** true se si può richiudere il cassone che si ha davanti */
export const daChiudere=s=>{const v=dietro(s);return v&&aperto(v.ride)&&s.pacco==null?v:null}
const cima=(s,p)=>s.pacchi.reduce((b,q)=>Math.hypot(q.x-p.x,q.z-p.z)<.1&&q.y>b.y?q:b,p)
/** pacco per terra a portata di mano: quello in cima alla pila */
export function aTerra(s){let b=null,d=1.35;for(const p of s.pacchi||[]){const l=Math.hypot(p.x-s.x,p.z-s.z);if(l<d){d=l;b=p}}return b&&cima(s,b)}
/** cosa si può fare qui con furgoni e pacchi: {act:'furgone',fai,label} o null */
export function puntoFurgone(s){
 if(!s.parked||s.inside>=0||s.nuoto||s.jail)return null
 const v=dietro(s),pieno=s.pacco!=null,f=(fai,label,q)=>({act:'furgone',fai,label,v,...q})
 if(v){if(!aperto(v.ride))return f('apri','Apri il cassone');const n=v.ride.cassone.pacchi.length
  if(pieno)return n<POSTI?f('carica','Appoggia il pacco nel cassone'):f('posa','Cassone pieno · Posa a terra')
  const p=aTerra(s);if(p)return f('prendi','Prendi il pacco',{p});return n?f('scarica','Prendi un pacco dal cassone'):f('chiudi','Chiudi il cassone')}
 if(pieno)return f('posa','Posa il pacco');const p=aTerra(s);return p?f('prendi','Prendi il pacco',{p}):null
}
/** ante aperte: ostacoli sottili per chi cammina */
export const ante=v=>{const q=v.ride.cassone,X=larga(v.F);return q?[1,-1].filter(l=>(l>0?q.dx:q.sx)>.6).map(l=>{const [x,z]=mondo(v,l*(X+.09),v.F.cerniera+X*.5);return {x,z,a:v.a,hw:.05,hl:X*.5}}):[]}
/** lo spazio che occupa davvero un mezzo fermo: i furgoni finiscono al portellone, non più in là */
export function ingombro(p,ride,size){const F=FURGONI[ride?.kind];if(!F)return {x:p.x,z:p.z,a:p.a,...size};const R=F.dietro+.1,[x,z]=mondo(p,0,(R-size.hl)/2);return {...size,x,z,a:p.a,hw:F.largo||size.hw,hl:(R+size.hl)/2}}
const corpo=v=>ingombro(v,v.ride,v.ride.size)
/** ante spalancate e pile di pacchi: chi va a piedi ci gira attorno */
export function intralci(s){const L=[];if(s.act)return L;for(const v of furgoni(s))if(v.ride.cassone&&Math.abs(v.x-s.x)+Math.abs(v.z-s.z)<9)L.push(...ante(v));for(const p of s.pacchi||[])if(!p.y&&Math.abs(p.x-s.x)+Math.abs(p.z-s.z)<3)L.push({x:p.x,z:p.z,a:p.a,hw:.18,hl:.18});return L}
/** con un pacco in braccio si cammina e basta */
export const impaccio=(s,i)=>s.pacco!=null&&(i.boost||i.drift)?{...i,boost:false,drift:false}:i
/** bordo dell'anta l (1 destra, -1 sinistra) aperta di p, nelle coordinate del furgone */
function bordo(v,l,p){const F=v.F,X=larga(F),r=X-.1,h=F.dietro-F.cerniera+.03,t=angolo(p);return [l*(X-r*Math.cos(t)+h*Math.sin(t)),F.cerniera+r*Math.sin(t)+h*Math.cos(t)]}
/** la mano su quel bordo, vista da chi muove l'anta */
function presa(v,l,p,act){const q=locale(act,...mondo(v,...bordo(v,l,p)));return [q[0]*l,v.F.mano,q[1]]}
/** chi richiude sta sempre a un braccio dal bordo */
const segue=(v,l,p)=>{const [x,z]=bordo(v,l,p);return [x-l*.25,z+.5]}
/** un'anta alla volta: la mano la prende, il corpo si sposta con lei */
function anta(s,v,l,apre){const q=statoDi(v.ride),R=v.F.dietro,k=l>0?'dx':'sx',w=l>0?'vd':'vs';let via=false
 const muove=(dt,act)=>{if(!via&&act.t>.27){via=true;q[w]=apre?1:0;if(apre)s.fx('dooropen')}
  if(!apre&&via&&q[k]>0){const [x,z]=mondo(v,...segue(v,l,q[k]));act.v=Math.min(1.4,Math.hypot(x-act.x,z-act.z)/Math.max(dt,.004));act.x=x;act.z=z}else if(!apre)act.v=0
  act.gesto.meta=presa(v,l,q[k],act)}
 return [{cammina:mondo(v,...(apre?[-.12*l,R+.58]:segue(v,l,1))),v:1.8,a:v.a,fisso:1},{tipo:apre?'anta':'antachiude',mancina:l<0,dur:apre?1.35:1.55,a:v.a,meta:[.1,v.F.mano,-.55],...(apre?{sposta:mondo(v,-.34*l,R+.96)}:{}),durante:muove}]}
const giro=(s,v,x,z,altri=[])=>strada([s.x,s.z],mondo(v,x,z),[corpo(v),...altri],.38).map(p=>({cammina:p,v:2.1}))
/** apre le due ante: prima la destra, poi la sinistra */
export function apri(s,v){return esegui(s,[...(s.pacco!=null?posaPassi(s):[]),...giro(s,v,-.12,v.F.dietro+.62),...anta(s,v,1,true),...anta(s,v,-1,true)],null,{libero:true})}
export function chiudi(s,v){return esegui(s,[...giro(s,v,...segue(v,-1,1),ante(v)),...anta(s,v,-1,false),...anta(s,v,1,false)],null,{libero:true})}
const davanti=(s,v,x)=>giro(s,v,x,v.F.dietro+.5,ante(v)),soglia=(v,x,px,y)=>[x-px,y,-.6]
/** appoggia nel vano il pacco che si ha in mano: sulla soglia, poi scivola al suo posto */
export function carica(s,v){const q=statoDi(v.ride),i=q.pacchi.length,x=VANO.colonne[i%3],px=x*.55,t=s.pacco,su=posto([...q.pacchi,{t}],i,0)[1];let messo=false
 return esegui(s,[...davanti(s,v,px).map(p=>({...p,tipo:'portapacco',cosa:'pacco'+t})),{tipo:'posapacco',cosa:'pacco'+t,dur:1,a:v.a,meta:soglia(v,x,px,su+.03),durante:(dt,act)=>{if(!messo&&act.t>.62){messo=true;s.pacco=null;q.pacchi.push({t,k:0});s.fx('step')}}},{tipo:'spintapacco',dur:.7,a:v.a,meta:soglia(v,x,px,su+.16),meta2:[x-px,su+.16,-.78]}],null,{libero:true})}
/** riprende l'ultimo pacco messo nel vano */
export function scarica(s,v){const q=statoDi(v.ride),i=q.pacchi.length-1,p=q.pacchi[i];if(!p)return null;const x=VANO.colonne[i%3],px=x*.55,su=posto(q.pacchi,i,0)[1];let preso=false
 return esegui(s,[...davanti(s,v,px),{tipo:'spintapacco',dur:.75,a:v.a,meta:[x-px,su+.16,-.78],meta2:soglia(v,x,px,su+.16),inizio:()=>{p.indietro=1}},{tipo:'prendepacco',cosa:'pacco'+p.t,dur:1,a:v.a,meta:soglia(v,x,px,su+.03),durante:(dt,act)=>{if(!preso&&act.t>.3){preso=true;const n=q.pacchi.indexOf(p);if(n>=0)q.pacchi.splice(n,1);s.pacco=p.t;s.fx('step')}}}],null,{libero:true})}
/** per terra ci si accovaccia: la scatola sta un po' più avanti dei piedi */
const TERRA=.72,davantiA=y=>TERRA-.16*cl(y/.45,0,1)
/** dove finisce un pacco posato qui davanti: per terra o in cima a una pila bassa */
function dove(s,a){const x=s.x+Math.sin(a)*TERRA,z=s.z-Math.cos(a)*TERRA,p=(s.pacchi||[]).find(q=>q.y===0&&Math.hypot(q.x-x,q.z-z)<.42);if(!p)return {x,z,y:0,a};const c=cima(s,p),y=c.y+PACCHI[c.t][1];return y<.75?{x:p.x,z:p.z,y,a:p.a}:{x:x+Math.cos(a)*.45,z:z+Math.sin(a)*.45,y:0,a}}
function posaPassi(s){const a=s.look??s.a,q=dove(s,a),t=s.pacco,[x,z]=locale({x:s.x,z:s.z,a},q.x,q.z);let messo=false
 return [{tipo:'posapacco',cosa:'pacco'+t,dur:1.1,a,meta:[x,q.y+.03,z],durante:(dt,act)=>{if(!messo&&act.t>.68){messo=true;s.pacco=null;(s.pacchi??=[]).push({t,...q});s.fx('step')}}}]}
export const posa=s=>esegui(s,posaPassi(s),null,{libero:true})
/** prende un pacco da terra */
export function prendi(s,p){const d=Math.hypot(s.x-p.x,s.z-p.z)||1,D=davantiA(p.y),x=p.x+(s.x-p.x)/d*D,z=p.z+(s.z-p.z)/d*D,a=verso(x,z,p.x,p.z);let preso=false
 return esegui(s,[{cammina:[x,z],v:1.7},{tipo:'prendepacco',cosa:'pacco'+p.t,dur:1.1,a,meta:[0,p.y+.03,-D],durante:(dt,act)=>{if(!preso&&act.t>.34){preso=true;s.pacchi=s.pacchi.filter(q=>q!==p);s.pacco=p.t;s.fx('step')}}}],null,{libero:true})}
export function usaFurgone(s,q){s.armed=0;({apri:()=>apri(s,q.v),chiudi:()=>chiudi(s,q.v),carica:()=>carica(s,q.v),scarica:()=>scarica(s,q.v),posa:()=>posa(s),prendi:()=>prendi(s,q.p)})[q.fai]()}
/** il pacco cade ai piedi quando servono le mani per altro */
export function lascia(s){if(s.pacco==null)return;const o=s.parked?s:null,a=s.look??s.a,x=o?s.x:s.x-Math.cos(s.a)*1.7,z=o?s.z:s.z-Math.sin(s.a)*1.7;(s.pacchi??=[]).push({t:s.pacco,x:x+Math.sin(a)*(o?.5:0),z:z-Math.cos(a)*(o?.5:0),y:0,a});s.pacco=null}
/** pile di pacchi che si trovano in giro: [x,z,direzione] accanto ai furgoni parcheggiati e davanti ai corrieri */
export const PILE=[]
/** un passo di tempo: ante che finiscono la corsa, pacchi che scivolano al loro posto, pile che tornano */
export function passoFurgoni(s,dt,spinge){
 if(!s.pacchi)s.pacchi=PILE.flatMap(([x,z,a],i)=>pila(x,z,a,i))
 if(s.pacco!=null&&(!s.parked||s.nuoto||s.scavalca||s.jail||s.dead>0||s.armed>0||s.tumble>.7))lascia(s)
 // un pacco non entra nei negozi: resta fuori dalla porta
 if(s.pacco!=null&&s.inside>=0&&s.fuoriDa){const [x,z]=s.fuoriDa;s.pacchi.push({t:s.pacco,x,z,y:0,a:s.a});s.pacco=null}else if(s.pacco!=null&&s.inside<0){const [x,z]=s.fuoriDa||[1e9,0];if(Math.hypot(x-s.x,z-s.z)>.8)s.fuoriDa=[s.x-Math.sin(s.a)*.3,s.z+Math.cos(s.a)*.3]}
 // le auto spostano le scatole, e le pile finite tornano quando non guardi
 if(!s.parked&&spinge)for(const p of s.pacchi)if(Math.abs(p.x-s.x)+Math.abs(p.z-s.z)<6&&spinge(p,{x:s.x,z:s.z,a:s.a,...(s.body||s.ride?.size)},.17))p.y=0
 if((s.tPile=(s.tPile||0)-dt)<0){s.tPile=3;PILE.forEach(([x,z,a],i)=>{if(Math.hypot(x-s.x,z-s.z)>170&&!s.pacchi.some(p=>Math.hypot(p.x-x,p.z-z)<1))s.pacchi.push(...pila(x,z,a,i))});if(s.pacchi.length>60)s.pacchi=s.pacchi.filter(p=>Math.hypot(p.x-s.x,p.z-s.z)<170)}
 const muovi=(q,v)=>{for(const [k,w] of [['dx','vd'],['sx','vs']])if(q[k]!==q[w]){const prima=q[k];q[k]=q[w]>q[k]?Math.min(q[w],q[k]+dt/TEMPO):Math.max(q[w],q[k]-dt/TEMPO);if(prima>.12&&q[k]<=.12&&!q[w])s.fx('doorshut')}
  for(const p of q.pacchi)p.k=cl((p.k??1)+(p.indietro&&s.act?-1:1)*dt/.6,0,1);if(!s.act)for(const p of q.pacchi)p.indietro=0}
 for(const v of furgoni(s))if(v.ride.cassone)muovi(v.ride.cassone)
 // si riparte con le ante aperte: appena il furgone prende velocità si richiudono
 if(!s.parked&&s.ride?.cassone){const q=s.ride.cassone;if(Math.abs(s.v)>2.2)q.vd=q.vs=0;muovi(q)}
}
/** tre scatole una sull'altra */
const pila=(x,z,a,i)=>{let y=0;return [1,0,2].map((t,k)=>{const p={t,x,z,y,a:a+(k*.13-.1)*(i%2?1:-1)};y+=PACCHI[t][1];return p})}
