// Piccoli gesti di tutti i giorni: carta al lettore, banconote, caffè, bibita, snack, pistola della benzina. Qui i tempi e i percorsi della mano; niente grafica.
const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
/** punti del corpo nel sistema di chi guarda avanti: [destra, alto, indietro]; BOCCA la misura human.js sulla testa vera */
const TASCA=[.24,.93,.05],PETTO=[.12,1.2,-.32],LETTORE=[.08,1.18,-.5],BOCCA='bocca'
/** percorsi: [istante 0..1, punto], cosa = oggetto in mano, da/a = quando si vede */
export const GESTI={
 carta:{cosa:'carta',da:.16,a:.95,via:[[0,TASCA],[.16,TASCA],[.36,PETTO],[.52,'meta'],[.8,'meta'],[.9,PETTO],[1,TASCA]],guarda:1},
 inserisce:{cosa:'carta',da:.2,a:.8,via:[[0,TASCA],[.2,TASCA],[.48,PETTO],[.78,'meta'],[1,PETTO]],guarda:1},
 ritira:{cosa:'carta',da:.3,a:.93,via:[[0,PETTO],[.3,'meta'],[.6,PETTO],[.95,TASCA],[1,TASCA]],guarda:1},
 banconote:{cosa:'soldi',da:.32,a:.92,via:[[0,PETTO],[.3,'meta'],[.42,'meta'],[.66,PETTO],[.95,TASCA],[1,TASCA]],guarda:1},
 versa:{cosa:'soldi',da:.18,a:.72,via:[[0,TASCA],[.18,TASCA],[.45,PETTO],[.7,'meta'],[.8,'meta'],[1,PETTO]],guarda:1},
 contanti:{cosa:'soldi',da:.18,a:.7,via:[[0,TASCA],[.18,TASCA],[.45,PETTO],[.68,'meta'],[.78,'meta'],[1,TASCA]],guarda:1},
 prende:{cosa:null,via:[[0,PETTO],[.5,'meta'],[1,PETTO]],guarda:1},
 caffe:{cosa:'tazza',da:0,a:.97,beve:1,via:[[0,[.1,1.12,-.42]],[.1,PETTO],[.2,BOCCA],[.32,BOCCA],[.42,PETTO],[.54,PETTO],[.62,BOCCA],[.74,BOCCA],[.84,PETTO],[1,[.2,1,-.25]]]},
 bibita:{cosa:'lattina',da:0,a:.97,beve:1,via:[[0,[.1,1.05,-.42]],[.12,PETTO],[.22,BOCCA],[.42,BOCCA],[.52,PETTO],[.62,PETTO],[.7,BOCCA],[.84,BOCCA],[.93,PETTO],[1,[.2,1,-.25]]]},
 snack:{cosa:'snack',da:0,a:.93,via:[[0,[.1,1.05,-.42]],[.1,PETTO],[.18,BOCCA],[.25,BOCCA],[.33,PETTO],[.45,PETTO],[.52,BOCCA],[.59,BOCCA],[.67,PETTO],[.77,PETTO],[.83,BOCCA],[.9,BOCCA],[1,PETTO]]},
 panino:{cosa:'panino',da:0,a:.93,via:[[0,[.1,1.05,-.42]],[.1,PETTO],[.18,BOCCA],[.25,BOCCA],[.33,PETTO],[.45,PETTO],[.52,BOCCA],[.59,BOCCA],[.67,PETTO],[.77,PETTO],[.83,BOCCA],[.9,BOCCA],[1,PETTO]]},
 pistola:{cosa:'pistola',da:0,a:9,fermo:1,via:[[0,'meta'],[1,'meta']]}
}
/** dove sta la mano al tempo t: {p:[x,y,z], bocca:0..1 vicinanza alla bocca, peso, vista} */
export function mano(g,bocca){
 const G=GESTI[g.tipo],k=G.fermo?0:Math.min(1,g.t/g.dur),V=G.via,punto=q=>q==='meta'?g.meta||LETTORE:q===BOCCA?bocca:q
 let i=0;while(i<V.length-2&&k>V[i+1][0])i++;const [a,p]=V[i],[b,q]=V[i+1],f=sm((k-a)/(b-a||1))
 return {p:mix(punto(p),punto(q),f),bocca:(p===BOCCA?1-f:0)+(q===BOCCA?f:0),peso:G.fermo?1:sm(Math.min(g.t/.22,(g.dur-g.t)/.25)),vista:G.cosa&&k>=G.da&&k<=G.a?G.cosa:null,G}
}
/** cosa si prende in mano per ogni cosa del menu */
export const boccone=n=>/caff|espresso|cappucc|affogato/i.test(n)?'caffe':/acqua|bibita|spritz|limonata|cocktail|analcolic|granita/i.test(n)?'bibita':/panin|hamburg|riviera|hot dog|tramezz|menu|pizz|margher|trancio|diavola|cornett/i.test(n)?'panino':'snack'
/** verso in cui guarda chi va da a verso b */
export const verso=(ax,az,bx,bz)=>Math.atan2(bx-ax,az-bz)
/**
 * mette in fila dei gesti e li fa eseguire al protagonista: ogni passo {tipo,dur,meta,suono,fai,cammina:[x,z],a}.
 * Con cammina il personaggio va davvero fin lì. dopo() parte alla fine.
 */
export function esegui(s,passi,dopo,extra={}){
 const act={kind:'gesto',x:s.x,z:s.z,a:s.look??s.a,t:0,v:0,gesto:null,...extra};let i=-1,q=null,da=null
 const avanti=()=>{q=passi[++i];act.t=0;act.v=0;if(!q){if(s.act===act)s.act=null;s.walk=0;dopo?.();return false}
  if(q.a!=null)act.verso=q.a;if(q.cammina){da=[act.x,act.z];const [x,z]=q.cammina;q.dur=Math.max(.05,Math.hypot(x-act.x,z-act.z)/(q.v||2));act.verso=Math.hypot(x-act.x,z-act.z)>.08?verso(act.x,act.z,x,z):act.verso}
  act.gesto=q.tipo?{tipo:q.tipo,t:0,dur:q.dur,meta:q.meta}:null;q.inizio?.();return true}
 act.passo=dt=>{
  if(i<0&&!avanti())return
  act.t+=dt;if(act.verso!=null){const d=Math.atan2(Math.sin(act.verso-act.a),Math.cos(act.verso-act.a));act.a+=d*Math.min(1,dt*9)}
  if(act.gesto)act.gesto.t=act.t
  if(q.cammina){const k=Math.min(1,act.t/q.dur);act.x=da[0]+(q.cammina[0]-da[0])*k;act.z=da[1]+(q.cammina[1]-da[1])*k;act.v=q.dur>.12?(q.v||2):0}
  s.x=act.x;s.z=act.z;s.a=act.a;q.durante?.(dt,act)
  if(q.fine?q.fine(act):act.t>=q.dur){q.fai?.();avanti()}
 }
 /** salta a un passo più avanti (serve per smettere prima) */
 act.salta=n=>{if(i<n){i=n-1;avanti()}}
 act.indice=()=>i
 s.act=act;s.armed=0;return act
}
/** strada a piedi tra due punti girando attorno agli ostacoli (rettangoli {x,z,a,hw,hl}) */
export function strada(da,a,ost,m=.42){
 const ax=o=>[Math.sin(o.a),-Math.cos(o.a),Math.cos(o.a),Math.sin(o.a)],dentro=(p,g)=>ost.some(o=>{const [f,F,r,R]=ax(o),x=p[0]-o.x,z=p[1]-o.z;return Math.abs(x*f+z*F)<o.hl+g&&Math.abs(x*r+z*R)<o.hw+g})
 const libera=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(l/.12);for(let i=1;i<n;i++){const c=[p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n],e=Math.min(i,n-i)*l/n;if(dentro(c,e<.6?.05:m-.04))return false}return true}
 const N=[da,a];for(const o of ost){const [f,F,r,R]=ax(o);for(const i of [-1,1])for(const j of [-1,1]){const u=i*(o.hl+m+.08),v=j*(o.hw+m+.08),p=[o.x+f*u+r*v,o.z+F*u+R*v];if(!dentro(p,m-.04))N.push(p)}}
 const D=N.map((_,i)=>i?Infinity:0),P=[],fatto=new Set();for(;;){let b=-1;for(let i=0;i<N.length;i++)if(!fatto.has(i)&&D[i]<Infinity&&(b<0||D[i]<D[b]))b=i;if(b<0||b===1)break;fatto.add(b);for(let i=0;i<N.length;i++)if(!fatto.has(i)){const d=D[b]+Math.hypot(N[i][0]-N[b][0],N[i][1]-N[b][1]);if(d<D[i]&&libera(N[b],N[i])){D[i]=d;P[i]=b}}}
 if(D[1]===Infinity)return [a];const out=[];for(let i=1;i;i=P[i])out.unshift(N[i]);return out
}
