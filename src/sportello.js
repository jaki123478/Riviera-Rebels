// Sportello che si apre: la fiancata si taglia di netto lungo la porta, il finestrino passa intero con il suo contorno vero e il resto della
// carrozzeria (montanti, tetto) non si tocca. Da chiuso l'auto è identica a prima. Si fa una volta sola, quando qualcuno sale.
import * as T from 'three'
import {apri,apertura,COLMO} from './portiere.js'
import {FESSURE} from './fessure.js'
const v=new T.Vector3(),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),med=L=>L.sort((a,b)=>a-b)[L.length>>1]
/** false se l'oggetto o un gruppo sopra di lui è nascosto (l'abitacolo si vede solo da dentro) o è una persona */
const visto=(o,root)=>{for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.persona||q.userData.fodera||q.name==='abitacolo')return false;return true}
const vetroso=o=>{const m=[].concat(o.material)[0];return m.userData.role==='glass'||m.transparent&&m.opacity<.9||/glass|vetr|window(?!.*(frame|trim))/i.test(m.name)}
/** ingombro della fiancata davanti al sedile, misurato sulla carrozzeria */
export function fianco(root,zs){
 const inv=new T.Matrix4(),M=new T.Matrix4();root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert();let hw=0
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending||!visto(o,root))return
  const P=o.geometry?.attributes?.position;if(!P)return;M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(v.x<-.5&&v.x>-1.25&&v.y>.42&&v.y<.72&&v.z>zs-.35&&v.z<zs+.35)hw=Math.max(hw,-v.x)}})
 return hw||.92
}
/** taglia i triangoli lungo d=0: torna quelli dalla parte positiva, gli altri finiscono in fuori */
function taglia(tri,d,fuori){
 const dentro=[];for(const t of tri){
  const s=t.map(d),n=s.filter(x=>x>=0).length;if(n===3){dentro.push(t);continue}if(!n){fuori.push(t);continue}
  const A=[],B=[];for(let i=0;i<3;i++){const j=(i+1)%3,a=t[i],b=t[j],x=s[i],y=s[j];(x>=0?A:B).push(a);if((x>=0)!==(y>=0)){const k=x/(x-y),m=a.map((q,c)=>q+(b[c]-q)*k);A.push(m);B.push(m)}}
  for(const [P,out] of [[A,dentro],[B,fuori]])for(let i=2;i<P.length;i++)out.push([P[0],P[i-1],P[i]])
 }return dentro
}
/** valore di una linea spezzata [[a,b]…] in a; oltre gli estremi resta costante */
const lungo=(L,a)=>{if(a<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(a<=L[i][0]){const p=L[i-1],q=L[i];return p[1]+(q[1]-p[1])*(a-p[0])/(q[0]-p[0])}return L[L.length-1][1]}
/** taglia lungo una linea spezzata (b in funzione di a: indici 0 x, 1 y, 2 z), dalla parte del segno. I vertici a meno di un centimetro stanno sulla linea: dove il modello ha già la fessura il taglio segue i suoi bordi veri */
function tagliaLinea(tri,L,a,b,segno,fuori){
 const d=r=>{const s=segno*(r[b]-lungo(L,r[a]));return Math.abs(s)<.011?0:s},dentro=[]
 const smista=(t,ultimo)=>{const [x,y,z]=t.map(d),m=Math.min(x,y,z),n=Math.max(x,y,z);if(m>=0&&n>0)dentro.push(t);else if(n<=0&&m<0)fuori.push(t);else if(!m&&!n)(segno*((t[0][b]+t[1][b]+t[2][b])/3-lungo(L,(t[0][a]+t[1][a]+t[2][a])/3))>=0?dentro:fuori).push(t)
  else if(ultimo){const f=[];for(const q of taglia([t],d,f))dentro.push(q);fuori.push(...f)}else return true}
 for(const t of tri){if(!smista(t))continue;let P=[t];const lo=Math.min(t[0][a],t[1][a],t[2][a]),hi=Math.max(t[0][a],t[1][a],t[2][a])
  for(const [q] of L)if(q>lo+.004&&q<hi-.004){const giu=[],su=taglia(P,r=>r[a]-q,giu);P=su.concat(giu)}
  for(const p of P)smista(p,1)}
 return dentro
}
/** pezzi staccati fra loro (isole) dei triangoli scelti di un oggetto: riquadro, area e se il pezzo continua fuori dalla zona guardata */
function isole(p,I,scelti,tocca){
 const pa=[],id=new Map(),nodo=i=>{const k=(Math.round(p[i*3]*2000)+8192)*536870912+(Math.round(p[i*3+1]*2000)+4096)*32768+Math.round(p[i*3+2]*2000)+16384;let n=id.get(k);if(n===undefined){n=pa.length;pa.push(n);id.set(k,n)}return n},f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i}
 const w=scelti.map(t=>{const a=nodo(I(t*3)),b=nodo(I(t*3+1)),c=nodo(I(t*3+2));pa[f(b)]=f(a);pa[f(c)]=f(a);return a}),G=new Map()
 scelti.forEach((t,k)=>{const r=f(w[k]);let g=G.get(r);if(!g)G.set(r,g={t:[],a:[9,9,9],b:[-9,-9,-9],A:0,X:0,aperta:false,c:[0,0,0]});g.t.push(t);if(tocca(t))g.aperta=true
  const q=[0,1,2].map(j=>I(t*3+j)*3);for(const i of q)for(let e=0;e<3;e++){const x=p[i+e];if(x<g.a[e])g.a[e]=x;if(x>g.b[e])g.b[e]=x}
  const ux=p[q[1]]-p[q[0]],uy=p[q[1]+1]-p[q[0]+1],uz=p[q[1]+2]-p[q[0]+2],wx=p[q[2]]-p[q[0]],wy=p[q[2]+1]-p[q[0]+1],wz=p[q[2]+2]-p[q[0]+2],ar=Math.hypot(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx)/2;g.A+=ar;g.X+=Math.abs(uy*wz-uz*wy)/2;for(let e=0;e<3;e++)g.c[e]+=ar*(p[q[0]+e]+p[q[1]+e]+p[q[2]+e])/3})
 for(const g of G.values())g.c=g.c.map(x=>x/(g.A||1));return [...G.values()]
}
/** la forma esterna dell'auto prima del taglio, vista di fianco: per ogni punto (z,y) la x più in fuori, vetri compresi. 0 dove non c'è niente */
function mappa(L,z0,z1){
 const p=.012,zi=z0-.1,yi=.18,Z=Math.ceil((z1-z0+.2)/p),Y=110,S=new Float32Array(Z*Y)
 for(const {p:q,I,vicini,ombra} of L)if(!ombra)for(const t of vicini){const a=I(t*3)*3,b=I(t*3+1)*3,c=I(t*3+2)*3,ay=q[a+1],az=q[a+2],by=q[b+1],bz=q[b+2],cy=q[c+1],cz=q[c+2],D=(bz-az)*(cy-ay)-(cz-az)*(by-ay);if(Math.abs(D)<1e-9)continue
  const i0=Math.max(0,Math.floor((Math.min(az,bz,cz)-zi)/p-.5)),i1=Math.min(Z-1,Math.ceil((Math.max(az,bz,cz)-zi)/p)),j0=Math.max(0,Math.floor((Math.min(ay,by,cy)-yi)/p-.5)),j1=Math.min(Y-1,Math.ceil((Math.max(ay,by,cy)-yi)/p))
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const z=zi+(i+.5)*p,y=yi+(j+.5)*p,s=((z-az)*(cy-ay)-(cz-az)*(y-ay))/D,k=((bz-az)*(y-ay)-(z-az)*(by-ay))/D;if(s<-.02||k<-.02||s+k>1.02)continue;const x=q[a]+(q[b]-q[a])*s+(q[c]-q[a])*k;if(x>S[i*Y+j])S[i*Y+j]=x}}
 return (z,y)=>{const i=Math.floor((z-zi)/p),j=Math.floor((y-yi)/p);return i<0||j<0||i>=Z||j>=Y?0:S[i*Y+j]}
}
/** filo del vetro: in ogni colonna, dove la lamiera finisce salendo. Torna un'altezza per ogni z */
function filo(L,q,z0,z1){
 const Z=40,Y=46,dz=(z1-z0)/Z,b=q.cinta,ya=b-.34,dy=.5/Y,S=Array.from({length:Z},()=>new Float32Array(Y))
 for(const {p,I,opachi} of L)for(const t of opachi){const a=I(t*3)*3,c=I(t*3+1)*3,e=I(t*3+2)*3,ay=p[a+1],az=p[a+2],by=p[c+1],bz=p[c+2],cy=p[e+1],cz=p[e+2],D=(bz-az)*(cy-ay)-(cz-az)*(by-ay);if(Math.abs(D)<1e-9)continue
  const i0=Math.max(0,Math.floor((Math.min(az,bz,cz)-z0)/dz-.5)),i1=Math.min(Z-1,Math.ceil((Math.max(az,bz,cz)-z0)/dz)),j0=Math.max(0,Math.floor((Math.min(ay,by,cy)-ya)/dy-.5)),j1=Math.min(Y-1,Math.ceil((Math.max(ay,by,cy)-ya)/dy))
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const z=z0+(i+.5)*dz,y=ya+(j+.5)*dy,s=((z-az)*(cy-ay)-(cz-az)*(y-ay))/D,k=((bz-az)*(y-ay)-(z-az)*(by-ay))/D;if(s<-.02||k<-.02||s+k>1.02)continue;const x=p[a]+(p[c]-p[a])*s+(p[e]-p[a])*k;if(x>S[i][j]&&x<q.hw+.06)S[i][j]=x}}
 const cime=S.map(r=>{let j=Math.round(.12/dy);while(j<Y&&!r[j])j++;if(j>=Y)return null;while(j+1<Y&&r[j+1]&&r[j]-r[j+1]<.04)j++;const y=ya+(j+1)*dy;return y>b+.145?null:y})
 const V=cime.map((y,i)=>[z0+(i+.5)*dz,y]).filter(c=>c[1]!=null);if(V.length<8)return z=>b
 const P=[];for(let i=0;i<V.length;i+=2)for(let j=i+6;j<V.length;j+=2)P.push((V[j][1]-V[i][1])/(V[j][0]-V[i][0]));const k=cl(med(P),-.14,.14),r=med(V.map(c=>c[1]-k*c[0]))
 // montanti e buchi prendono la retta; il resto segue la lamiera
 let R=cime.map((y,i)=>{const d=r+k*(z0+(i+.5)*dz);return y==null||Math.abs(y-d)>.045?d:y});for(let n=0;n<3;n++)R=R.map((y,i)=>(R[Math.max(0,i-1)]+y+R[Math.min(Z-1,i+1)])/3)
 return z=>{const f=cl((z-z0)/dz-.5,0,Z-1.001),i=Math.floor(f);return mix(R[i],R[i+1],f-i)}
}
/** stacca lo sportello. q={hw,sz (sedile),tetto,cintura,cinta (filo del vetro atteso),dietro}; lato -1 guida, 1 passeggero. Uno già separato nel modello (door_l) si tiene, salvo q.rifai */
export function sportello(root,q,lato=-1){
 const nome=lato<0?'door_l':'door_r',ce=root.getObjectByName(nome);if(ce&&(ce.userData.fatto||!q.rifai))return ce
 q={cinta:q.cintura+.05,...q};const tipo=apertura(q.kind),ali=tipo==='gabbiano'||tipo==='farfalla',xc=tipo==='gabbiano'?COLMO:q.hw*.5,xm=ali?xc-.02:q.hw-.42;let z0=q.sz-.84,z1=q.sz+(q.dietro??.34),y0=.27
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4()
 // porta preparata a triangoli interi: si rimette nella carrozzeria e si taglia di nuovo, pulita, alle stesse quote
 if(ce){const zz=[],yy=[];apri(ce,0,lato);ce.updateMatrixWorld(true);for(const o of [...ce.children]){if(!o.isMesh)continue;if([].concat(o.material).every(m=>m.name==='door_inner')){ce.remove(o);continue}if(!vetroso(o)){const P=o.geometry.attributes.position;M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(v.y<q.cinta-.08){zz.push(v.z);yy.push(v.y)}}}ce.parent.attach(o);o.name='era_'+o.name}ce.removeFromParent();if(zz.length>20){z0=Math.min(...zz.slice(0,60000));z1=Math.max(...zz.slice(0,60000));y0=Math.min(...yy.slice(0,60000))}root.updateMatrixWorld(true)}
 let ruota=-9;root.traverse(o=>{if(/^wheel/i.test(o.name)){v.setFromMatrixPosition(M.multiplyMatrices(inv,o.matrixWorld));if(v.z<-.6)ruota=Math.max(ruota,v.z+.44)}})
 const lista=[];root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending||!o.geometry?.attributes?.position||!visto(o,root))return;for(let p=o;p&&p!==root;p=p.parent)if(p.name.startsWith('door_')||/^wheel/i.test(p.name))return;lista.push(o)})
 const zona=t=>t[0]<z1+1.1&&t[1]>z0-.55,L=[]
 for(const o of lista){
  M.multiplyMatrices(inv,o.matrixWorld);const g=o.geometry;g.boundingBox||g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(M);if((lato<0?-b.min.x:b.max.x)<q.hw-.3||b.max.z<z0||b.min.z>z1||b.max.y<y0)continue
  const P=g.attributes.position,n=P.count,p=new Float32Array(n*3),ix=g.index?.array,I=ix?i=>ix[i]:i=>i,N=(ix?ix.length:n)/3|0,vetro=vetroso(o);for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p[i*3]=v.x*lato;p[i*3+1]=v.y;p[i*3+2]=v.z}
  const vicini=[],orlo=new Set();for(let t=0;t<N;t++){const a=I(t*3)*3,c=I(t*3+1)*3,e=I(t*3+2)*3,x=Math.max(p[a],p[c],p[e]);if(x<xm||!zona([Math.min(p[a+2],p[c+2],p[e+2]),Math.max(p[a+2],p[c+2],p[e+2])])||Math.max(p[a+1],p[c+1],p[e+1])<.15)continue;vicini.push(t);if(Math.min(p[a],p[c],p[e])<xm||Math.min(p[a+2],p[c+2],p[e+2])<z0-.55||Math.max(p[a+2],p[c+2],p[e+2])>z1+1.1)orlo.add(t)}
  if(!vicini.length)continue;const ombra=o.name==='sagoma';L.push({o,p,I,N,vetro,ombra,vicini,opachi:vetro||ombra?[]:vicini,pezzi:isole(p,I,vicini,t=>orlo.has(t))})
 }
 if(!L.length)return null
 // la porta è un pannello a sé nel modello? allora valgono i suoi bordi veri
 let porta=null;if(!ce)for(const l of L)if(!l.vetro&&!l.ombra)for(const g of l.pezzi)if(!g.aperta&&g.b[2]-g.a[2]>.72&&g.b[2]-g.a[2]<1.75&&g.b[1]-g.a[1]>.34&&g.a[1]<.62&&g.a[2]<q.sz-.2&&g.b[2]>q.sz-(q.montante?.3:-.05)&&g.b[0]>q.hw-.12&&g.A>.3&&(!q.montante||g.a[2]<q.montante[0][0]+.45)&&(!porta||g.A>porta.A))porta=g
 if(porta){z0=porta.a[2]-.002;z1=porta.b[2]+.002;y0=Math.min(y0+.1,porta.a[1]-.002)}
 // altrimenti la porta finisce dove finisce il suo finestrino, e davanti non entra nel passaruota
 else{let f=null;for(const l of L)if(l.vetro)for(const g of l.pezzi)if(!g.aperta&&g.c[0]>q.hw*.55&&g.b[2]-g.a[2]>.4&&g.b[2]-g.a[2]<1.5&&g.b[0]-g.a[0]<.5&&g.a[2]<q.sz-.2&&g.b[2]>q.sz-.1&&g.b[1]-g.a[1]>.15&&(!f||g.A>f.A))f=g
  if(f){if(f.b[2]<q.sz+.8)z1=Math.max(q.sz+.02,f.b[2]+.045);if(!ce)z0=Math.max(ruota,q.sz-1.2,Math.min(z0,f.a[2]-.03))}}
 // bordi veri letti sul modello: seguono le curve della porta
 const F=FESSURE[String(q.kind||'').replace(/^pol_/,'')]||[[[0,z0]],[[0,z1]],[[0,y0]]],ZA=y=>lungo(F[0],y),ZP=y=>lungo(F[1],y),YS=z=>lungo(F[2],z);z0=Math.min(...F[0].map(p=>p[1]));z1=Math.max(...F[1].map(p=>p[1]));y0=Math.min(...F[2].map(p=>p[1]))
 const B=filo(L,q,z0,z1),orla=(z,k=.012)=>B(z)+k
 // finestrino: i vetri di fianco che stanno nella porta passano interi; quelli che proseguono dietro si tagliano sul montante
 let finestra=0;for(const l of L)if(l.vetro)for(const g of l.pezzi){const c=g.c;g.misto=g.X<g.A*.62;if(c[0]<(ali?xc+.03:q.hw*.52)&&!g.misto||g.X<g.A*.4&&!g.aperta||g.b[1]<B(c[2])+.04||g.b[2]-g.a[2]<.06)continue
  if(g.a[2]>z0-.4&&g.b[2]<z1+.16&&!g.aperta){if(c[2]>z0-.05&&c[2]<z1-.04){g.tutta=1;finestra+=g.A}}else if(g.a[2]<z1-.3&&g.b[2]>z0+.3&&(g.b[0]-g.a[0]<.45||g.aperta)){g.taglio=1;finestra+=g.A}}
 const dipinto=finestra<.06 // vetri disegnati sulla carrozzeria: si taglia un finestrino che segue il montante
 // un pezzo intero deve stare dentro le fessure: quanto ne esce sotto il filo del vetro
 const esce=(l,g)=>{const {p,I}=l;let m=-9;for(const t of g.t)for(let j=0;j<3;j++){const i=I(t*3+j)*3,y=p[i+1],z=p[i+2];if(y<B(z))m=Math.max(m,ZA(y)-z,z-ZP(y),YS(z)-y)}return m}
 for(const l of L)if(!l.vetro)for(const g of l.pezzi){const c=g.c,sta=g.a[2]>z0-.12&&g.b[2]<z1+.05;if(g===porta){if(esce(l,g)<.12)g.tutta=1;else g.taglio=1;continue}
  if(!g.aperta&&g.a[0]>q.hw-.24&&sta&&(g.b[2]-g.a[2]<.3||g.a[2]>z0-.03&&g.b[2]<z1+.03)&&g.b[1]<orla(c[2],.05)&&c[2]>ZA(c[1])-.01&&c[2]<ZP(c[1])+.01&&!(c[1]>B(c[2])-.06&&c[2]<ZA(c[1])+.04&&c[0]>q.hw-.02)&&(g.a[1]>YS(c[2])-.03||g.b[2]-g.a[2]<.3&&c[1]>YS(c[2]))&&esce(l,g)<.02)g.tutta=1 // maniglie, profili, pannelli
  else if(!g.aperta&&c[0]>q.hw-.05&&c[1]>B(c[2])-.12&&g.a[2]>z0-.3&&g.b[2]<z0+.75&&g.b[1]<B(c[2])+.4&&c[2]>ZA(B(c[2]))+.03)g.tutta=1 // specchietto (quello avvitato sul parafango resta sull'auto)
  else if(!g.aperta&&!dipinto&&sta&&c[2]>ZA(B(c[2]))+(c[0]>q.hw-.02?.04:-.01)&&c[2]<ZP(B(c[2]))+(g.b[2]-g.a[2]<.2?.005:.06)&&(ali||g.a[1]<B(c[2])+.08)&&!(!ali&&g.b[1]>B(c[2])+.2&&g.b[2]<z1-.3&&[].concat(l.o.material).some(m=>m.userData.role==='paint'))&&(g.A>.004||c[2]<ZP(B(c[2]))-.02)&&esce(l,g)<.1&&g.a[1]>B(c[2])-.16&&g.a[0]>q.hw*.5&&c[0]>q.hw-.36&&g.A<.25)g.tutta=1 // cornice del finestrino
  else g.taglio=1}
 // fin dove entra il taglio: la fiancata in basso, la spalla che rientra sotto il vetro, il vetro inclinato sopra
 const limite=r=>{const h=r[1]-B(r[2]);if(ali&&h>.03)return r[0]-xc;return r[0]-q.hw+.23+.15*cl((h+.3)/.24,0,1)+(h>0?h*.8:0)}
 const cardine=new T.Vector3(lato*(q.hw-.04),0,z0),G0=new T.Group();G0.name=nome;G0.position.copy(cardine);G0.userData.fatto=1;G0.userData.fine=z1;G0.userData.z0=z0;if(tipo!=='battente')G0.userData.moto={tipo,hw:q.hw,z0,cinta:B(z0+.05),tetto:q.tetto};G0.userData.cinta=B;G0.userData.mappa=mappa(L,z0,z1);G0.userData.nota={porta:!!porta,finestra:+finestra.toFixed(2),dipinto,rifatta:!!ce,z:[+z0.toFixed(2),+z1.toFixed(2)]}
 const R=new T.Matrix4(),fatti=[],sopra=[],su=q.tetto-.09,av=q.montante||[[z0+.05,q.cinta],[z0+.62,su]]
 for(const l of L){const {o,p,I,N}=l,geo=o.geometry;R.multiplyMatrices(inv,o.matrixWorld)
  const via=new Uint8Array(N),interi=[],tagli=[],cornice=new Set();for(const g of l.pezzi){if(g.tutta)for(const t of g.t){via[t]=1;interi.push(t)}else if(g===porta)for(const t of g.t){tagli.push(t);cornice.add(t)}else if(g.taglio)for(const t of g.t){const a=I(t*3)*3,c=I(t*3+1)*3,e=I(t*3+2)*3,za=Math.min(p[a+2],p[c+2],p[e+2]),zb=Math.max(p[a+2],p[c+2],p[e+2]),yb=Math.max(p[a+1],p[c+1],p[e+1]);if(g.misto){const uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],ux=p[c]-p[a],wy=p[e+1]-p[a+1],wz=p[e+2]-p[a+2],wx=p[e]-p[a],nx=Math.abs(uy*wz-uz*wy);if(nx<Math.hypot(nx,uz*wx-ux*wz,ux*wy-uy*wx)*.62)continue}const ya=Math.min(p[a+1],p[c+1],p[e+1]),x=Math.max(p[a],p[c],p[e]);if(zb<z0||za>z1||yb<y0||x<(ali?xc:q.hw-.6)||!l.vetro&&!dipinto&&!ali&&ya>B((za+zb)/2)+.1&&!(x>q.hw+.02&&za<z0+.6))continue;tagli.push(t)}}
  if(!interi.length&&!tagli.length)continue
  const nomi=Object.keys(geo.attributes).filter(n=>!/^(skin|morph)/.test(n)),A=nomi.map(n=>geo.attributes[n]),off=[];let W=3;for(const a of A){off.push(W);W+=a.itemSize}
  const leggi=i=>{const r=new Array(W);r[0]=p[i*3];r[1]=p[i*3+1];r[2]=p[i*3+2];A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)r[off[k]+c]=a.getComponent(i,c)});return r}
  const gruppi=geo.groups.length&&Array.isArray(o.material)?geo.groups:[{start:0,count:N*3,materialIndex:0}],di=t=>gruppi.length<2?0:Math.max(0,gruppi.findIndex(g=>t*3>=g.start&&t*3<g.start+g.count)),mossi=gruppi.map(()=>[]),resti=gruppi.map(()=>[])
  for(const t of interi)mossi[di(t)].push(Object.assign([0,1,2].map(j=>leggi(I(t*3+j))),{intero:1}))
  const D=gruppi.map(()=>[]);for(const t of tagli){D[di(t)].push(Object.assign([0,1,2].map(j=>leggi(I(t*3+j))),{t}))}
  D.forEach((tri,m)=>{for(const t of tri){const f=[],telaio=[];let k=tagliaLinea(cornice.has(t.t)?taglia([t],r=>orla(r[2])-r[1],telaio):[t],F[0],1,2,1,f);if(k.length)k=tagliaLinea(k,F[1],1,2,-1,f);if(k.length)k=tagliaLinea(k,F[2],2,1,1,f);if(!k.length&&!telaio.length)continue
    let alti=[];if(!l.vetro){const s=[];k=taglia(k,r=>orla(r[2])-r[1],s);if(dipinto||ali){let w=taglia(s,r=>r[2]-(av[0][0]+(Math.min(r[1],av[1][1])-av[0][1])*(av[1][0]-av[0][0])/(av[1][1]-av[0][1])),f);if(!ali)w=taglia(w,r=>su-r[1],f);w=taglia(w,r=>z1-.035-r[2],f);alti=w}else for(const x of s)(Math.min(x[0][0],x[1][0],x[2][0])>q.hw+.012&&x[0][2]<z0+.6?alti:f).push(x)}
    k=taglia(k.concat(alti),limite,f).concat(telaio);if(!k.length)continue;via[t.t]=1;mossi[m].push(...k);resti[m].push(...f)}})
  if(mossi.some(x=>x.length))fatti.push({l,geo,nomi,A,off,gruppi,mossi,resti,via,R:R.clone()})
 }
 briciole(fatti,ZA,ZP,YS,B,q.hw)
 for(const {l,geo,nomi,A,off,gruppi,mossi,resti,via,R} of fatti){const {o,I,N}=l
  const m=new T.Mesh(fai(mossi,nomi,A,off,gruppi),l.vetro?dueFacce(o.material):o.material);m.name=o.name+'_porta';m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.applyMatrix4(new T.Matrix4().makeTranslation(-cardine.x,0,-cardine.z).multiply(R));G0.add(m)
  if(!l.vetro&&!l.ombra)for(const x of mossi)for(const t of x)if(dietroNero(t,B(t[0][2])))sopra.push(t)
  o.geometry=avanza(geo,via,resti,nomi,A,off,gruppi,I,N)
 }
 if(!G0.children.length)return null
 // il rovescio di cornici e montanti della porta, in un oggetto solo
 if(sopra.length){const a=new Float32Array(sopra.length*9);sopra.forEach((t,i)=>{for(let j=0;j<3;j++){const r=t[lato<0?2-j:j];a[i*9+j*3]=r[0]*lato-cardine.x-lato*.001;a[i*9+j*3+1]=r[1];a[i*9+j*3+2]=r[2]-cardine.z}});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.computeVertexNormals();const m=new T.Mesh(g,ROVESCIO);m.name='rovescio';m.userData.fodera=1;G0.add(m)}
 root.add(G0);return G0
}
/** schegge staccate dal corpo dello sportello (bordi di parafanghi e montanti presi dal taglio): tornano alla carrozzeria */
function briciole(F,ZA,ZP,YS,B,hw){
 const pa=[],id=new Map(),K=(x,y,z)=>((x+512)*2048+y+512)*4096+z+2048,cella=r=>[Math.round(r[0]*110),Math.round(r[1]*110),Math.round(r[2]*110)],f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},nodo=r=>{const k=K(...cella(r));let n=id.get(k);if(n===undefined){n=pa.length;pa.push(n);id.set(k,n)}return n},tutti=[]
 for(const q of F){if(q.l.ombra)continue;q.mossi.forEach((L,m)=>{for(const t of L){const a=nodo(t[0]);for(const r of [t[1],t[2]]){const x=f(nodo(r)),y=f(a);if(x!==y)pa[x]=y}tutti.push([t,a,q,m])}})}
 const G=new Map();for(const e of tutti){const [t,a]=e,r=f(a);let g=G.get(r);if(!g)G.set(r,g={r,A:0,L:[],intero:0,vetro:0,a:[9,9,9],b:[-9,-9,-9]});const [p,q,s]=t,ux=q[0]-p[0],uy=q[1]-p[1],uz=q[2]-p[2],wx=s[0]-p[0],wy=s[1]-p[1],wz=s[2]-p[2];g.A+=Math.hypot(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx)/2;g.L.push(e);if(t.intero)g.intero++;if(e[2].l.vetro)g.vetro++;for(const x of t)for(let c=0;c<3;c++){if(x[c]<g.a[c])g.a[c]=x[c];if(x[c]>g.b[c])g.b[c]=x[c]}}
 // chi tocca il corpo grande (anche passando per un altro pezzetto) resta
 const saldi=new Set([...G.values()].filter(g=>g.A>.06).map(g=>g.r)),resto=[...G.values()].filter(g=>!saldi.has(g.r));for(let giro=0;giro<3;giro++)for(const g of resto){if(saldi.has(g.r))continue;for(const [t] of g.L){let si=false;for(const r of t){const [x,y,z]=cella(r);for(let a=-1;a<=1&&!si;a++)for(let b=-1;b<=1&&!si;b++)for(let c=-1;c<=1;c++){const n=id.get(K(x+a,y+b,z+c));if(n!==undefined&&saldi.has(f(n))){si=true;break}}if(si)break}if(si){saldi.add(g.r);break}}}
 const via=new Map();for(const g of resto){if(saldi.has(g.r))continue;const z=(g.a[2]+g.b[2])/2,ym=(g.a[1]+g.b[1])/2,alto=g.a[1]>B(z)+.05,pelle=g.b[0]>hw-.1
  // specchietti, maniglie e scritte sulla pelle della porta restano; fuori dai bordi o in alto tornano all'auto; gli avanzi nascosti dietro al pannello spariscono
  if(!g.intero&&g.A<.02&&(g.b[2]<ZA(ym)+.035||g.a[2]>ZP(ym)-.035||g.b[1]<YS(z)+.035)){for(const [t] of g.L)via.set(t,true);continue}
  if(alto?g.A<.03:pelle?(z<ZA((g.a[1]+g.b[1])/2)-.015||z>ZP((g.a[1]+g.b[1])/2)+.015)&&g.b[1]<B(z)-.08:g.A<(g.b[0]<hw-.3?.12:.045)&&g.b[0]<hw-.1)for(const [t] of g.L)via.set(t,alto||pelle)}
 if(via.size)for(const q of F)q.mossi.forEach((L,m)=>{const R=[];for(const t of L){const d=via.get(t);if(d===undefined)R.push(t);else if(d)q.resti[m].push(t)}q.mossi[m]=R})
}
/** serve il rovescio? Sì sopra il filo del vetro e sulla spalla che rientra verso il vetro; più in basso c'è già il pannello */
function dietroNero([a,b,c],h){
 const giu=Math.min(a[1],b[1],c[1]);if(giu>h-.05)return true;if(giu<h-.2)return false
 const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;return Math.abs(ny)>.5*Math.hypot(nx,ny,nz)
}
/** il vetro della porta aperta si vede anche da dentro */
const doppi=new Map(),dueFacce=m=>{if(Array.isArray(m)||m.side===T.DoubleSide)return m;if(!doppi.has(m)){const c=m.clone();c.side=T.DoubleSide;c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;doppi.set(m,c)}return doppi.get(m)}
const ROVESCIO=new T.MeshStandardMaterial({color:0x101113,roughness:.8,side:T.DoubleSide});ROVESCIO.name='rovescio'
/** nuova geometria con i triangoli dati, un gruppo per materiale */
function fai(L,nomi,A,off,gruppi){
 const G=new T.BufferGeometry(),tot=L.reduce((s,l)=>s+l.length*3,0),arr=A.map(a=>new Float32Array(tot*a.itemSize));let p=0
 L.forEach((l,m)=>{if(L.length>1)G.addGroup(p,l.length*3,gruppi[m].materialIndex);for(const t of l)for(const r of t){A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)arr[k][p*a.itemSize+c]=r[off[k]+c]});p++}});nomi.forEach((n,k)=>G.setAttribute(n,new T.BufferAttribute(arr[k],A[k].itemSize)));return G
}
/** quello che resta alla carrozzeria: i vertici di prima più quelli nati dal taglio, e un indice senza i triangoli passati alla porta */
function avanza(geo,via,resti,nomi,A,off,gruppi,I,N){
 const G=new T.BufferGeometry(),n=A[0].count,nuovi=resti.reduce((s,l)=>s+l.length*3,0)
 nomi.forEach((k,j)=>{const a=A[j],w=a.itemSize;if(!nuovi){G.setAttribute(k,a);return}const r=new Float32Array((n+nuovi)*w);if(!a.isInterleavedBufferAttribute&&!a.normalized)r.set(a.array.subarray(0,n*w));else for(let i=0;i<n;i++)for(let c=0;c<w;c++)r[i*w+c]=a.getComponent(i,c);let q=n;for(const l of resti)for(const t of l)for(const x of t){for(let c=0;c<w;c++)r[q*w+c]=x[off[j]+c];q++}G.setAttribute(k,new T.BufferAttribute(r,w))})
 const ix=[];let q=n;gruppi.forEach((g,m)=>{const da=ix.length;for(let t=g.start/3;t<(g.start+g.count)/3&&t<N;t++)if(!via[t])ix.push(I(t*3),I(t*3+1),I(t*3+2));for(const t of resti[m]){void t;ix.push(q,q+1,q+2);q+=3}if(gruppi.length>1)G.addGroup(da,ix.length-da,g.materialIndex)});G.setIndex(ix);return G
}
