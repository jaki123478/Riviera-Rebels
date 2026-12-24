// Sportello che si apre: la fiancata si taglia di netto lungo la porta, il finestrino passa intero con il suo contorno vero e il resto della
// carrozzeria (montanti, tetto) non si tocca. Da chiuso l'auto è identica a prima. Si fa una volta sola, quando qualcuno sale.
import * as T from 'three'
const v=new T.Vector3(),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a,b)=>Math.min(b,Math.max(a,x)),med=L=>L.sort((a,b)=>a-b)[L.length>>1]
/** false se l'oggetto o un gruppo sopra di lui è nascosto (l'abitacolo si vede solo da dentro) o è una persona */
const visto=(o,root)=>{for(let q=o;q&&q!==root;q=q.parent)if(!q.visible||q.userData.persona)return false;return true}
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
/** pezzi staccati fra loro (isole) dei triangoli scelti di un oggetto: riquadro, area e se il pezzo continua fuori dalla zona guardata */
function isole(p,I,scelti,tocca){
 const pa=[],id=new Map(),nodo=i=>{const k=(Math.round(p[i*3]*2000)+8192)*536870912+(Math.round(p[i*3+1]*2000)+4096)*32768+Math.round(p[i*3+2]*2000)+16384;let n=id.get(k);if(n===undefined){n=pa.length;pa.push(n);id.set(k,n)}return n},f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i}
 const w=scelti.map(t=>{const a=nodo(I(t*3)),b=nodo(I(t*3+1)),c=nodo(I(t*3+2));pa[f(b)]=f(a);pa[f(c)]=f(a);return a}),G=new Map()
 scelti.forEach((t,k)=>{const r=f(w[k]);let g=G.get(r);if(!g)G.set(r,g={t:[],a:[9,9,9],b:[-9,-9,-9],A:0,aperta:false,c:[0,0,0]});g.t.push(t);if(tocca(t))g.aperta=true
  const q=[0,1,2].map(j=>I(t*3+j)*3);for(const i of q)for(let e=0;e<3;e++){const x=p[i+e];if(x<g.a[e])g.a[e]=x;if(x>g.b[e])g.b[e]=x}
  const ux=p[q[1]]-p[q[0]],uy=p[q[1]+1]-p[q[0]+1],uz=p[q[1]+2]-p[q[0]+2],wx=p[q[2]]-p[q[0]],wy=p[q[2]+1]-p[q[0]+1],wz=p[q[2]+2]-p[q[0]+2],ar=Math.hypot(uy*wz-uz*wy,uz*wx-ux*wz,ux*wy-uy*wx)/2;g.A+=ar;for(let e=0;e<3;e++)g.c[e]+=ar*(p[q[0]+e]+p[q[1]+e]+p[q[2]+e])/3})
 for(const g of G.values())g.c=g.c.map(x=>x/(g.A||1));return [...G.values()]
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
 q={cinta:q.cintura+.05,...q};let z0=q.sz-.84,z1=q.sz+(q.dietro??.34),y0=.27
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4()
 // porta preparata a triangoli interi: si rimette nella carrozzeria e si taglia di nuovo, pulita, alle stesse quote
 if(ce){const zz=[],yy=[],giro=ce.rotation.y;ce.rotation.y=0;ce.updateMatrixWorld(true);for(const o of [...ce.children]){if(!o.isMesh)continue;if([].concat(o.material).every(m=>m.name==='door_inner')){ce.remove(o);continue}if(!vetroso(o)){const P=o.geometry.attributes.position;M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);if(v.y<q.cinta-.08){zz.push(v.z);yy.push(v.y)}}}ce.parent.attach(o)}void giro;ce.removeFromParent();if(zz.length>20){z0=Math.min(...zz.slice(0,60000));z1=Math.max(...zz.slice(0,60000));y0=Math.min(...yy.slice(0,60000))}root.updateMatrixWorld(true)}
 const lista=[];root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.material?.blending===T.AdditiveBlending||!o.geometry?.attributes?.position||!visto(o,root))return;for(let p=o;p&&p!==root;p=p.parent)if(p.name.startsWith('door_')||/^wheel/i.test(p.name))return;lista.push(o)})
 const zona=t=>t[0]<z1+1.1&&t[1]>z0-.55,L=[]
 for(const o of lista){
  M.multiplyMatrices(inv,o.matrixWorld);const g=o.geometry;g.boundingBox||g.computeBoundingBox();const b=g.boundingBox.clone().applyMatrix4(M);if((lato<0?-b.min.x:b.max.x)<q.hw-.3||b.max.z<z0||b.min.z>z1||b.max.y<y0)continue
  const P=g.attributes.position,n=P.count,p=new Float32Array(n*3),ix=g.index?.array,I=ix?i=>ix[i]:i=>i,N=(ix?ix.length:n)/3|0,vetro=vetroso(o);for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);p[i*3]=v.x*lato;p[i*3+1]=v.y;p[i*3+2]=v.z}
  const vicini=[],orlo=new Set();for(let t=0;t<N;t++){const a=I(t*3)*3,c=I(t*3+1)*3,e=I(t*3+2)*3,x=Math.max(p[a],p[c],p[e]);if(x<q.hw-.42||!zona([Math.min(p[a+2],p[c+2],p[e+2]),Math.max(p[a+2],p[c+2],p[e+2])])||Math.max(p[a+1],p[c+1],p[e+1])<.15)continue;vicini.push(t);if(Math.min(p[a],p[c],p[e])<q.hw-.42||Math.min(p[a+2],p[c+2],p[e+2])<z0-.55||Math.max(p[a+2],p[c+2],p[e+2])>z1+1.1)orlo.add(t)}
  if(!vicini.length)continue;L.push({o,p,I,N,vetro,vicini,opachi:vetro?[]:vicini,pezzi:isole(p,I,vicini,t=>orlo.has(t))})
 }
 if(!L.length)return null
 // la porta è un pannello a sé nel modello? allora valgono i suoi bordi veri
 let porta=null;if(!ce)for(const l of L)if(!l.vetro)for(const g of l.pezzi)if(!g.aperta&&g.b[2]-g.a[2]>.72&&g.b[2]-g.a[2]<1.75&&g.b[1]-g.a[1]>.34&&g.a[1]<.62&&g.a[2]<q.sz-.2&&g.b[2]>q.sz+.05&&g.b[0]>q.hw-.12&&g.A>.3&&(!porta||g.A>porta.A))porta=g
 if(porta){z0=porta.a[2]-.002;z1=porta.b[2]+.002;y0=Math.min(y0+.1,porta.a[1]-.002)}
 const B=filo(L,q,z0,z1),orla=(z,k=.012)=>B(z)+k
 // finestrino: i vetri di fianco che stanno nella porta passano interi; quelli che proseguono dietro si tagliano sul montante
 let finestra=0;for(const l of L)if(l.vetro)for(const g of l.pezzi){const c=g.c;if(c[0]<q.hw*.52||g.b[1]<B(c[2])+.04||g.b[2]-g.a[2]<.06)continue
  if(g.a[2]>z0-.4&&g.b[2]<z1+.16&&!g.aperta){if(c[2]>z0-.05&&c[2]<z1-.04){g.tutta=1;finestra+=g.A}}else if(g.a[2]<z1-.3&&g.b[2]>z0+.3&&(g.b[0]-g.a[0]<.45||g.aperta)){g.taglio=1;finestra+=g.A}}
 const dipinto=finestra<.06 // vetri disegnati sulla carrozzeria: si taglia un finestrino che segue il montante
 for(const l of L)if(!l.vetro)for(const g of l.pezzi){const c=g.c,sta=g.a[2]>z0-.12&&g.b[2]<z1+.05;if(g===porta){g.tutta=1;continue}
  if(!g.aperta&&g.a[0]>q.hw-.24&&sta&&g.b[1]<orla(c[2],.05)&&g.a[1]>y0-.03)g.tutta=1 // maniglie, profili, pannelli
  else if(!g.aperta&&c[0]>q.hw-.05&&c[1]>B(c[2])-.12&&g.a[2]>z0-.3&&g.b[2]<z0+.75&&g.b[1]<B(c[2])+.4)g.tutta=1 // specchietto
  else if(!g.aperta&&!dipinto&&sta&&g.a[1]>B(c[2])-.16&&g.a[0]>q.hw*.5&&c[0]>q.hw-.36&&g.A<.25)g.tutta=1 // cornice del finestrino
  else g.taglio=1}
 const pend=(q.hw-.2),limite=r=>r[0]-(r[1]<B(r[2])?q.hw-.2:pend-(r[1]-B(r[2]))*.75)
 const cardine=new T.Vector3(lato*(q.hw-.04),0,z0),G0=new T.Group();G0.name=nome;G0.position.copy(cardine);G0.userData.fatto=1;G0.userData.fine=z1;G0.userData.cinta=B
 const R=new T.Matrix4(),sopra=[],su=q.tetto-.09,av=q.montante||[[z0+.05,q.cinta],[z0+.62,su]]
 for(const l of L){const {o,p,I,N}=l,geo=o.geometry;R.multiplyMatrices(inv,o.matrixWorld)
  const via=new Uint8Array(N),interi=[],tagli=[];for(const g of l.pezzi){if(g.tutta)for(const t of g.t){via[t]=1;interi.push(t)}else if(g.taglio)for(const t of g.t){const a=I(t*3)*3,c=I(t*3+1)*3,e=I(t*3+2)*3,za=Math.min(p[a+2],p[c+2],p[e+2]),zb=Math.max(p[a+2],p[c+2],p[e+2]),yb=Math.max(p[a+1],p[c+1],p[e+1]),ya=Math.min(p[a+1],p[c+1],p[e+1]),x=Math.max(p[a],p[c],p[e]);if(zb<z0||za>z1||yb<y0||x<q.hw-.6||!l.vetro&&!dipinto&&ya>B((za+zb)/2)+.1&&!(x>q.hw+.02&&za<z0+.6))continue;tagli.push(t)}}
  if(!interi.length&&!tagli.length)continue
  const nomi=Object.keys(geo.attributes).filter(n=>!/^(skin|morph)/.test(n)),A=nomi.map(n=>geo.attributes[n]),off=[];let W=3;for(const a of A){off.push(W);W+=a.itemSize}
  const leggi=i=>{const r=new Array(W);r[0]=p[i*3];r[1]=p[i*3+1];r[2]=p[i*3+2];A.forEach((a,k)=>{for(let c=0;c<a.itemSize;c++)r[off[k]+c]=a.getComponent(i,c)});return r}
  const gruppi=geo.groups.length&&Array.isArray(o.material)?geo.groups:[{start:0,count:N*3,materialIndex:0}],di=t=>gruppi.length<2?0:Math.max(0,gruppi.findIndex(g=>t*3>=g.start&&t*3<g.start+g.count)),mossi=gruppi.map(()=>[]),resti=gruppi.map(()=>[])
  for(const t of interi)mossi[di(t)].push([0,1,2].map(j=>leggi(I(t*3+j))))
  const D=gruppi.map(()=>[]);for(const t of tagli){D[di(t)].push(Object.assign([0,1,2].map(j=>leggi(I(t*3+j))),{t}))}
  D.forEach((tri,m)=>{for(const t of tri){const f=[];let k=[t];k=taglia(k,r=>r[2]-z0,f);if(k.length)k=taglia(k,r=>z1-r[2],f);if(k.length)k=taglia(k,r=>r[1]-y0,f);if(!k.length)continue
    let alti=[];if(!l.vetro){const s=[];k=taglia(k,r=>orla(r[2])-r[1],s);if(dipinto){let w=taglia(s,r=>r[2]-(av[0][0]+(r[1]-av[0][1])*(av[1][0]-av[0][0])/(av[1][1]-av[0][1])),f);w=taglia(w,r=>su-r[1],f);w=taglia(w,r=>z1-.035-r[2],f);alti=w}else for(const x of s)(Math.min(x[0][0],x[1][0],x[2][0])>q.hw+.012&&x[0][2]<z0+.6?alti:f).push(x)}
    k=k.concat(alti).filter(x=>(limite(x[0])+limite(x[1])+limite(x[2]))/3>-.03||(f.push(x),false));if(!k.length)continue;via[t.t]=1;mossi[m].push(...k);resti[m].push(...f)}})
  if(!mossi.some(x=>x.length))continue
  const m=new T.Mesh(fai(mossi,nomi,A,off,gruppi),o.material);m.name=o.name+'_porta';m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.applyMatrix4(new T.Matrix4().makeTranslation(-cardine.x,0,-cardine.z).multiply(R));G0.add(m)
  if(!l.vetro)for(const x of mossi)for(const t of x)if(Math.min(t[0][1],t[1][1],t[2][1])>B(t[0][2])-.02)sopra.push(t)
  o.geometry=avanza(geo,via,resti,nomi,A,off,gruppi,I,N)
 }
 if(!G0.children.length)return null
 // il rovescio di cornici e montanti della porta, in un oggetto solo
 if(sopra.length){const a=new Float32Array(sopra.length*9);sopra.forEach((t,i)=>{for(let j=0;j<3;j++){const r=t[lato<0?2-j:j];a[i*9+j*3]=r[0]*lato-cardine.x-lato*.001;a[i*9+j*3+1]=r[1];a[i*9+j*3+2]=r[2]-cardine.z}});const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));g.computeVertexNormals();const m=new T.Mesh(g,ROVESCIO);m.name='rovescio';m.userData.fodera=1;G0.add(m)}
 root.add(G0);return G0
}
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
