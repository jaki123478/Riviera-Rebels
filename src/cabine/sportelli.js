// Interno degli sportelli visto da fuori: un pannello leggero (circa 600 triangoli) con i rivestimenti, il bracciolo, la maniglia, la cassa e i tasti
// della scheda di quel modello. Un oggetto solo per porta; tutte le auto dividono lo stesso materiale e la stessa trama da 512x512.
import * as T from 'three'
import {texture} from '../geo.js'
import {TRAME,LEGNI,BASE,EREDI} from './materiali.js'
import {Raccolta,trave} from './forme.js'
import {SCHEDE} from './schede.js'
// ---- la trama comune: 16 caselle in grigio chiaro che prendono il colore dai vertici. [nome, ruvido, metallo, quanto si rialza il colore]
const CASE=[['liscia',.45,.05,1],['pelle',.58,0,1.7],['stoffa',.92,0,1.8],['alcantara',.96,0,1.25],['carbonio',.3,.12,1],['legno',.2,.04,1.25],['rombi',.56,0,1.9],['costine',.56,0,1.9],['fori',.56,0,1.3],['tartan',.92,0,1.1],['scozzese',.92,0,1.1],['missoni',.92,0,1.1],['cassa',.7,.1,1],['tasti',.4,.1,1],['metallo',.3,.92,1.15],['lucida',.1,.15,1]]
const POSTO={};CASE.forEach((c,i)=>POSTO[c[0]]=i)
const DIS={
 pelle:TRAME.grana[1],
 alcantara:(c,w,h)=>{for(let i=0,s=7;i<w*h/2;i++){s=s*16807%2147483647;const v=205+s%46;c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(i*2%w,i*2/w|0,2,1)}},
 carbonio:(c,w,h)=>{const s=w/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const g=c.createLinearGradient(i*s,j*s,(i+1)*s,(j+1)*s),k=(i+j)%4<2;g.addColorStop(0,k?'#5a5d62':'#1b1c1f');g.addColorStop(1,k?'#2b2d30':'#101113');c.fillStyle=g;c.fillRect(i*s,j*s,s+1,s+1)}},
 legno:(c,w,h)=>{c.fillStyle='#e6e6e6';c.fillRect(0,0,w,h);for(let i=0,s=11;i<70;i++){s=s*16807%2147483647;const y=s%h;c.strokeStyle='rgba(60,60,60,'+(.12+s%30/100)+')';c.lineWidth=.6+s%4*.6;c.beginPath();for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x*.05+i)*3);c.stroke()}},
 cassa:(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w*.5);g.addColorStop(0,'#3a3b3e');g.addColorStop(.35,'#1c1d1f');g.addColorStop(1,'#2a2b2e');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#070708';for(let i=0;i<16;i++)for(let j=0;j<16;j++){c.beginPath();c.arc((i+(j%2?.75:.25))*w/16,(j+.5)*h/16,w*.02,0,7);c.fill()}},
 tasti:(c,w,h)=>{c.fillStyle='#0d0e10';c.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=(i%2)*w/2+8,y=(i>>1)*h/2+8;c.fillStyle='#2b2d31';c.fillRect(x,y,w/2-16,h/2-16);c.strokeStyle='#e9edf1';c.lineWidth=4;c.strokeRect(x+15,y+13,w/2-46,h/2-42)}},
 metallo:TRAME.satinato[1]
}
let MAT=null
/** materiale unico di tutti i pannelli: una trama e una tabellina 4x4 con ruvidità e metallo di ogni casella */
export function materiale(){
 if(MAT)return MAT;const L=128
 const map=texture(512,512,c=>{c.fillStyle='#fff';c.fillRect(0,0,512,512);CASE.forEach(([n],i)=>{const f=DIS[n]||TRAME[n]?.[1];if(!f)return;c.save();c.translate(i%4*L,(i>>2)*L);c.beginPath();c.rect(0,0,L,L);c.clip();f(c,L,L);c.restore()})});map.anisotropy=4
 const d=new Uint8Array(64);CASE.forEach(([,r,m],i)=>{const k=((3-(i>>2))*4+i%4)*4;d[k]=255;d[k+1]=r*255;d[k+2]=m*255;d[k+3]=255});const orm=new T.DataTexture(d,4,4);orm.magFilter=orm.minFilter=T.NearestFilter;orm.needsUpdate=true
 MAT=new T.MeshStandardMaterial({map,vertexColors:true,roughnessMap:orm,metalnessMap:orm,roughness:1,metalness:1});MAT.name='sportello';MAT.userData.role='interno';return MAT
}
const CASA={pelle:'pelle',vinile:'pelle',plastica:'pelle',liscia:'liscia',lucido:'lucida',opaco:'pelle',alcantara:'alcantara',carbonio:'carbonio',forgiato:'carbonio',alluminio:'metallo',punzonato:'metallo',fuso:'metallo',cromo:'metallo',satin:'metallo',legno:'legno',poro:'legno',vernice:'liscia',vern:'liscia',luce:'liscia'}
/** rivestimento n della scheda → {casella, colore} */
function rivestimento(S,vernice){const M={};return n=>M[n]??=(()=>{
 if(n==='vern')return {c:POSTO.lucida,k:new T.Color(vernice)}
 if(n==='cassa'||n==='tasti')return {c:POSTO[n],k:new T.Color(1,1,1)}
 let d=S[n]??BASE[n];if(!d&&EREDI[n])return rivestimento(S,vernice)(EREDI[n]);d||=BASE.plast
 const [t,col,q]=d,nome=t==='stoffa'?(q in POSTO?q:'stoffa'):CASA[t]||'pelle',c=POSTO[nome],k=t==='vern'?new T.Color(vernice):nome==='carbonio'?new T.Color(col??0xffffff).multiplyScalar(col?1.6:1):nome==='legno'?new T.Color(LEGNI[q||'noce']?.[0]||'#5a3018').multiply(new T.Color(col??0xffffff)):new T.Color(col??(t==='cromo'?0xd8dce0:t==='satin'?0xaeb2b7:0xb4b8bd))
 k.multiplyScalar(CASE[c][3]);const m=Math.max(k.r,k.g,k.b);if(m>1)k.multiplyScalar(1/m);return {c,k}})()}
const mix=(a,b,t)=>a+(b-a)*t,med=L=>L.sort((a,b)=>a-b)[L.length>>1],cl=(x,a,b)=>Math.min(b,Math.max(a,x))
/** triangoli di un gruppo in coordinate dell'auto (x verso l'esterno): f(a,b,c,oggetto,indice) */
function triangoli(root,g,lato,f){
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3()
 g.traverse(o=>{if(!o.isMesh||o.userData.fodera)return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;M.multiplyMatrices(inv,o.matrixWorld);const p=i=>{v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);return [v.x*lato,v.y,v.z]};for(let i=0;i<n;i+=3)f(p(i),p(i+1),p(i+2),o,i)})
}
/** la lamiera della porta vista di fianco: quanto sporge in ogni punto, dove comincia e finisce a ogni altezza, dov'è il filo del vetro */
function lamiera(root,g,lato,attesa){
 const Z=36,Y=40,L=[];let z0=9,z1=-9,y0=9,y1=-9
 triangoli(root,g,lato,(a,b,c,o)=>{const m=[].concat(o.material)[0];if(m.transparent&&m.opacity<.9||m.userData.role==='glass')return;L.push([a,b,c]);for(const p of [a,b,c])if(p[1]<attesa+.1){z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}for(const p of [a,b,c]){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}})
 if(!L.length||z1-z0<.4)return null
 const S=Array.from({length:Y},()=>new Float32Array(Z)),dz=(z1-z0)/Z,dy=(y1-y0)/Y
 for(const [a,b,c] of L){const D=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(Math.abs(D)<1e-9)continue;const i0=Math.max(0,Math.floor((Math.min(a[2],b[2],c[2])-z0)/dz-.5)),i1=Math.min(Z-1,Math.ceil((Math.max(a[2],b[2],c[2])-z0)/dz)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1],c[1])-y0)/dy-.5)),j1=Math.min(Y-1,Math.ceil((Math.max(a[1],b[1],c[1])-y0)/dy))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const z=z0+(i+.5)*dz,y=y0+(j+.5)*dy,s=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/D,t=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/D;if(s<-.02||t<-.02||s+t>1.02)continue;const x=a[0]+(b[0]-a[0])*s+(c[0]-a[0])*t;if(x>S[j][i])S[j][i]=x}}
 // specchietti e maniglie sporgenti non contano: ogni riga ha la sua misura di mezzo
 const M=S.map(r=>{const q=[...r].filter(x=>x>.3);return q.length>3?med(q):0});S.forEach((r,j)=>r.forEach((x,i)=>{if(x>M[j]+.05||x<M[j]-.16)r[i]=0}))
 const riga=y=>cl(Math.floor((y-y0)/dy),0,Y-1),pieno=S.map(r=>r.reduce((s,x)=>s+(x>0),0)),largo=Math.max(...pieno.slice(riga(.4),riga(attesa)+1),1)
 let basso=riga(.5);while(basso>0&&pieno[basso-1]>=largo*.6)basso--
 // filo del vetro: dove la lamiera finisce salendo, colonna per colonna
 const cime=[];for(let i=Math.round(Z*.2);i<Z*.85;i++){let j=riga(.52);if(!S[j][i])continue;while(j+1<Y&&S[j+1][i]>0&&S[j][i]-S[j+1][i]<.05)j++;cime.push([z0+(i+.5)*dz,y0+(j+1)*dy])}
 let k=0,q=attesa;const vere=cime.filter(c=>Math.abs(c[1]-attesa)<.13);if(vere.length>=6){const P=[];for(let a=0;a<vere.length;a++)for(let b=a+4;b<vere.length;b++)P.push((vere[b][1]-vere[a][1])/(vere[b][0]-vere[a][0]));k=P.length?cl(med(P),-.12,.12):0;q=med(vere.map(c=>c[1]-k*c[0]))}
 const cinta=z=>q+k*z,ultimo=riga(q+.05),est=(j,verso)=>{let i=verso>0?0:Z-1;while(i>=0&&i<Z&&!S[j][i])i+=verso;return i<0||i>=Z?null:z0+(i+(verso>0?0:1))*dz}
 const bordi=[1,-1].map(w=>{const r=[];for(let j=0;j<Y;j++)r.push(j>=basso&&j<=ultimo&&pieno[j]>largo*.45?est(j,w):null);const L=r.map(x=>x);for(let j=0;j<Y;j++){const q=[];for(let d=-2;d<=2;d++)if(r[j+d]!=null)q.push(r[j+d]);if(q.length)L[j]=q.reduce((a,b)=>a+b)/q.length}let u=L.find(x=>x!=null);for(let j=0;j<Y;j++)L[j]==null?L[j]=u:u=L[j];return L})
 const liscio=(R,y)=>{const f=cl((y-y0)/dy-.5,0,Y-1),j=Math.floor(f),t=f-j;return mix(R[j],R[Math.min(Y-1,j+1)],t)}
 // sporgenza: buchi riempiti con la misura della riga, poi due passate morbide
 let u=M.find(x=>x>0);const MM=M.map(x=>x>0?u=x:u);let A=S.map((r,j)=>Float32Array.from(r,x=>x||MM[j]));for(let n=0;n<2;n++)A=A.map((r,j)=>r.map((_,i)=>{let s=0,c=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=A[j+b]?.[i+a];if(q!=null){s+=q;c++}}return s/c}))
 const sporge=(z,y)=>{const f=cl((z-z0)/dz-.5,0,Z-1.001),h=cl((y-y0)/dy-.5,0,Y-1.001),i=Math.floor(f),j=Math.floor(h);return mix(mix(A[j][i],A[j][i+1],f-i),mix(A[j+1][i],A[j+1][i+1],f-i),h-j)}
 return {cinta,basso:Math.max(y0+basso*dy,.24),da:y=>liscio(bordi[0],y),a:y=>liscio(bordi[1],y),sporge}
}
/** riveste l'interno dello sportello g. q={kind,lato,vernice}. Torna il pannello, o null se per quell'auto non c'è una scheda */
export function rivesti(root,g,q){
 const kind=String(q.kind||'').replace(/^pol_/,''),S=SCHEDE[kind];if(!S||S.porte===null||g.userData.rivestito)return null
 g.userData.rivestito=1;const lato=q.lato||-1,giro=g.rotation.y;g.rotation.y=0
 const o={alta:'sopra',media:'inserto',bassa:'porta',fascia:[.32,.52],brac:'sotto',bracL:[-.5,.22],man:'leva',manM:'satin',manP:[-.36,.71],cassa:[-.52,.47,.075],tasca:true,tasti:1,...S.porte},P=lamiera(root,g,lato,q.cinta);if(!P){g.rotation.y=giro;return null}
 let vernice=null;g.traverse(m=>{if(m.isMesh)for(const k of [].concat(m.material))if(k.userData.role==='paint')vernice??=k.color});vernice??=new T.Color(q.vernice??0x25272b)
 const riv=rivestimento(S.m||{},vernice)
 if(g.userData.fatto)svuota(root,g,lato,P)
 // superficie del pannello: u da davanti a dietro, v dal vetro in giù; h = quanto sta verso l'abitacolo
 const spess=v=>.05+.034*Math.sin(Math.min(1,v*1.7)*Math.PI/2)-.02*Math.max(0,v-.82)/.18,pt=(u,v,h=0)=>{const y0=P.cinta(mix(P.da(.7),P.a(.7),u))-.006,y=mix(y0,P.basso+.022,v),z=mix(P.da(y)+.03,P.a(y)-.024,u);return [lato*(P.sporge(z,y)-spess(v)-h),y,z]}
 const p=[],n=[],t=[],c=[],A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3(),onda=x=>{x=((x%2)+2)%2;return x>1?2-x:x}
 const vert=(a,m,k,uv,r)=>{p.push(...a);n.push(...m);const i=r.c%4,j=r.c>>2,e=.035;t.push((i+e+uv[0]*(1-2*e))/4,1-(j+1-e-uv[1]*(1-2*e))/4);c.push(r.k.r*k,r.k.g*k,r.k.b*k)}
 /** foglio di quadretti f(u,v), rivolto verso guarda; ogni quadretto prende una casella intera, alternata a specchio */
 const foglio=(f,U,V,r,guarda,luce=()=>1,intera=false)=>{const G=U.map(u=>V.map(v=>f(u,v))),F=G.map(q=>q.map(()=>new T.Vector3())),tri=(i,j,k,l,m,o)=>{A.fromArray(G[i][j]);B.fromArray(G[k][l]).sub(A);C.fromArray(G[m][o]).sub(A);N.crossVectors(B,C);if(N.dot(guarda)<0)N.negate();for(const [a,b] of [[i,j],[k,l],[m,o]])F[a][b].add(N);return [[i,j],[k,l],[m,o]]},K=[]
  for(let i=0;i+1<U.length;i++)for(let j=0;j+1<V.length;j++)K.push(tri(i,j,i+1,j,i+1,j+1),tri(i,j,i+1,j+1,i,j+1))
  for(const w of K){A.fromArray(G[w[0][0]][w[0][1]]);B.fromArray(G[w[1][0]][w[1][1]]).sub(A);C.fromArray(G[w[2][0]][w[2][1]]).sub(A);const giusto=N.crossVectors(B,C).dot(guarda)>0?w:[w[0],w[2],w[1]];for(const [i,j] of giusto)vert(G[i][j],F[i][j].clone().normalize().toArray(),luce(U[i],V[j]),intera?[i/(U.length-1),1-j/(V.length-1)]:[i%2,j%2],r)}}
 const dentro=new T.Vector3(-lato,0,0),passi=(a,b,k)=>Array.from({length:k+1},(_,i)=>mix(a,b,i/k)),UU=passi(0,1,10),[fa,fb]=o.fascia,buio=(u,v)=>1-.32*v
 // tre zone con il rivestimento della scheda, fascia di mezzo appena incassata
 for(const [a,b,k,m,h] of [[0,fa,2,o.vern?'vern':o.alta,0],[fa,fb,2,o.media,-.006],[fb,1,4,o.bassa,0]])foglio((u,v)=>pt(u,v,h),UU,passi(a,b,k),riv(m),dentro,buio)
 for(const v of [fa,fb])foglio((u,w)=>pt(u,v+(w-.5)*(o.bordo?.02:.012),.0025),UU,[0,1],riv(o.bordo||'gomma'),dentro,()=>o.bordo?1:.8)
 if(o.luce)foglio((u,w)=>pt(u,fb+.03+w*.006,.003),UU,[0,1],riv('luce'),dentro)
 // spessore: battuta verniciata su tre lati con la guarnizione, gomma raschiavetro in alto
 const fuori=(u,v,k)=>{const a=pt(u,v),y=a[1]+(v>.99?-.016*k:0),z=a[2]+(u<.01?-.022*k:u>.99?.018*k:0);return [lato*mix(Math.abs(a[0]),P.sporge(z,y)-.007,k),y,z]},VV=passi(0,1,6)
 for(const [k0,k1,m] of [[0,.22,'gomma'],[.22,1,'vern']]){foglio((k,v)=>fuori(0,v,k),[k0,k1],VV,riv(m),new T.Vector3(0,0,-1));foglio((k,v)=>fuori(1,v,k),[k0,k1],VV,riv(m),new T.Vector3(0,0,1));foglio((u,k)=>fuori(u,1,k),UU,[k0,k1],riv(m),new T.Vector3(0,-1,0))}
 foglio((u,k)=>{const a=pt(u,0);return [lato*mix(Math.abs(a[0]),Math.abs(a[0])+.034,k),a[1]+.004*k,a[2]]},UU,[0,1],riv('gomma'),new T.Vector3(0,1,0))
 // ---- pezzi sporgenti: dalle misure della scheda (coordinate dell'abitacolo) al pannello di questa porta
 const uz=z=>cl((z+.95)/1.42,.05,.95),vy=y=>cl((.815-y)/.545,.04,.95),qui=(z,y,h=0)=>pt(uz(z),vy(y),h),R=new Raccolta()
 const at=(z,y,h=0)=>{const a=new T.Vector3(...qui(z,y,h)),X=new T.Vector3(...qui(z+.04,y,h)).sub(a).normalize(),W=new T.Vector3(...qui(z,y+.04,h)).sub(a).normalize();if(lato<0)X.negate();const Z=new T.Vector3().crossVectors(X,W).normalize();W.crossVectors(Z,X);return new T.Matrix4().makeBasis(X,W,Z).setPosition(a)}
 const sposta=(M,x,y,z=0,rz=0)=>M.clone().multiply(new T.Matrix4().makeRotationZ(rz).setPosition(x,y,z)),scatola=(m,M,w,h,d)=>R.metti(m,new T.BoxGeometry(w,h,d),sposta(M,0,0,d/2)),disco=(m,M,r,k=16)=>R.metti(m,new T.CircleGeometry(r,k),M),anello=(m,M,a,b,k=16)=>R.metti(m,new T.RingGeometry(a,b,k),M),barra=(m,L,a,b,k=6,l=6)=>trave(R,m,L,a,b,{n:k,lati:l,quadra:3})
 if(o.brac){const [a,b]=o.bracL,y=o.bracY||.6;barra(o.brac,[qui(a,y+.03,-.012),qui(a+.12,y+.01,.026),qui(mix(a,b,.6),y,.03),qui(b,y,.016)],.036,.021,8,8);if(o.tasti){const M=qui(a+.18,y+.01,.03);R.metti('tasti',new T.PlaneGeometry(.05,.1).rotateX(-Math.PI/2),new T.Matrix4().makeRotationY(0).setPosition(M[0],M[1]+.026,M[2]))}}
 {const M=at(...o.manP,.001),s=lato<0?1:-1;if(o.man==='leva'){scatola('buio',M,.12,.04,.002);scatola(o.manM,sposta(M,s*-.006,.002,.004,0),.085,.016,.01)}else if(o.man==='cordino'){const [z,y]=o.manP;barra(o.cordM||'rosso',[qui(z-.08,y),qui(z,y-.012,.034),qui(z+.08,y)],.011,.003,6,4)}else if(o.man==='cromo'){disco('cromo',sposta(M,0,0,.003),.015,12);scatola('cromo',sposta(M,s*.036,0,.006),.085,.012,.008)}else if(o.man==='tasto')disco('cromo',sposta(M,0,0,.004),.014,12)}
 if(o.tira){const [a,b,y,m='sotto',w=.012]=o.tira;barra(m,[qui(a,y),qui(a+.04,y,.045),qui(b-.04,y,.045),qui(b,y)],w,w*.8,8,6)}
 if(o.manovella){const M=at(...o.manovella,.002);disco('cromo',sposta(M,0,0,.01),.018,12);scatola('cromo',sposta(M,0,-.036,.01),.012,.085,.006);R.metti('liscio',new T.CylinderGeometry(.009,.011,.024,8).rotateX(Math.PI/2),sposta(M,0,-.072,.026))}
 if(o.cassa){const [z,y,r]=o.cassa,M=at(z,y,.004);disco('cassa',M,r,18);anello(o.cassaB||'liscio',sposta(M,0,0,.003),r*.97,r*1.12,18)}
 if(o.tasca)barra(o.bassa,[qui(-.55,.4,-.004),qui(-.2,.385,.036),qui(.16,.39,.002)],.03,.012,6,6)
 // serratura sul bordo dietro e catarifrangente rosso in basso
 {const a=fuori(1,.38,.62),b=pt(.93,.9,.003);R.metti('satin',new T.BoxGeometry(.03,.075,.006),new T.Matrix4().setPosition(a[0],a[1],a[2]+.003));R.metti('rosso',new T.BoxGeometry(.004,.022,.07),new T.Matrix4().setPosition(b[0],b[1],b[2]))}
 for(const m in R.b){const b=R.b[m],r=riv(m),k=b.p.length/3,intera=m==='cassa'||m==='tasti';let lo=[9,9],hi=[-9,-9];if(intera)for(let i=0;i<k;i++)for(let e=0;e<2;e++){lo[e]=Math.min(lo[e],b.u[i*2+e]);hi[e]=Math.max(hi[e],b.u[i*2+e])}
  for(let i=0;i<k;i++)vert(b.p.slice(i*3,i*3+3),b.n.slice(i*3,i*3+3),1,[0,1].map(e=>intera?(b.u[i*2+e]-lo[e])/(hi[e]-lo[e]):onda(b.u[i*2+e]/.09)),r)}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(t,2));G.setAttribute('color',new T.Float32BufferAttribute(c,3))
 const m=new T.Mesh(G,materiale());m.name='fodera';m.userData.fodera=1;m.receiveShadow=true;g.updateWorldMatrix(true,false);m.applyMatrix4(new T.Matrix4().copy(g.matrixWorld).invert().multiply(root.matrixWorld));g.add(m);g.rotation.y=giro;return m
}
/** toglie dalla porta tagliata i pezzi d'interno del modello che stanno dove adesso c'è il pannello */
function svuota(root,g,lato,P){
 const via=new Map();triangoli(root,g,lato,(a,b,c,o,i)=>{const giu=[a,b,c].every(q=>q[1]<P.cinta(q[2])+.012),fondo=Math.max(...[a,b,c].map(q=>P.sporge(q[2],q[1])-q[0]));if(giu&&fondo>.042){if(!via.has(o.geometry))via.set(o.geometry,new Set());via.get(o.geometry).add(i)}})
 for(const [G,L] of via){const nuova=new T.BufferGeometry(),tot=G.attributes.position.count,gr=G.groups.length?G.groups:[{start:0,count:tot,materialIndex:0}],tieni=[];let s=0
  for(const q of gr){const da=tieni.length;for(let i=q.start;i<q.start+q.count;i+=3)if(!L.has(i))tieni.push(i,i+1,i+2);if(G.groups.length)nuova.addGroup(da,tieni.length-da,q.materialIndex)}void s
  for(const k in G.attributes){const a=G.attributes[k],w=a.itemSize,r=new Float32Array(tieni.length*w);tieni.forEach((i,j)=>{for(let e=0;e<w;e++)r[j*w+e]=a.array[i*w+e]});nuova.setAttribute(k,new T.BufferAttribute(r,w))}
  g.traverse(o=>{if(o.isMesh&&o.geometry===G)o.geometry=nuova})}
}
