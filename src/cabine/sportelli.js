// Lo sportello è un blocco solo: lamiera, vetro, cornici e, dietro, lo stesso pannello che si vede da dentro in prima persona (guscio.js, porte).
// Qui il pannello si adatta alla lamiera di quella porta e si chiudono i bordi: battute verniciate, guarnizioni e telaio attorno al vano.
import {PELLE} from './pelle.js'
import * as T from 'three'
import {MISURE} from './misure.js'
import {spessore} from './guscio.js'
import {DISEGNI} from './sportelli_dati.js'
import {apri} from '../portiere.js'
const cl=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,med=L=>L.sort((a,b)=>a-b)[L.length>>1]
/** il disegno del pannello di quel modello (Qwen), nella forma che usa porte() */
export const disegno=kind=>DISEGNI[String(kind||'').replace(/^pol_/,'')]||null
/** misure della carrozzeria utili al taglio della porta: filo del vetro, linea del montante, quota del tetto */
export function misurePorta(kind){const g=MISURE[String(kind||'').replace(/^pol_/,'')];if(!g)return {};const [zb,yb]=g.b,[hz,hy]=g.h;return {rifai:true,cinta:yb-.005,tetto:hy+.03,montante:[[zb+.17,yb],[hz+.17,hy-.06]]}}
/** posto di guida secondo l'abitacolo: [x, z, statura, altezza massima del tetto] per posto.js */
export function seduta(kind){const g=MISURE[String(kind||'').replace(/^pol_/,'')];if(!g)return null;const zb=g.b[0],a=g.a??Math.min(.32,Math.max(0,-.22-(g.h[0]-zb-1.1)));return [g.b[2]*.385,zb+1.1-a+.2,.96,g.t+.03]}
/** triangoli della porta in coordinate dell'auto, con x positiva verso l'esterno */
function triangoli(root,g,lato,f,rovescio){
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3()
 g.traverse(o=>{if(!o.isMesh||o.userData.fodera&&!(rovescio&&o.name==='rovescio')||/^sagoma/.test(o.name))return;const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;M.multiplyMatrices(inv,o.matrixWorld);const p=i=>{v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);return [v.x*lato,v.y,v.z]};for(let i=0;i<n;i+=3)f(p(i),p(i+1),p(i+2),o,i)})
}
/** il bordo basso del vetro come si vede da fuori: in ogni colonna si scende sul vetro finché la lamiera non lo copre. linea null se la porta non ha un vetro leggibile; limite(z,y) = la superficie più rientrata lì attorno, vetro compreso */
function filoVetro(L,V,attesa,z0,z1){
 const Z=48,Y=80,ya=attesa-.2,dy=.45/Y,dz=(z1-z0)/Z,tele=[L,V].map(Q=>{const S=Array.from({length:Z},()=>new Float32Array(Y))
  for(const [a,b,c] of Q){const D=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(Math.abs(D)<1e-9)continue;const i0=Math.max(0,Math.floor((Math.min(a[2],b[2],c[2])-z0)/dz-.5)),i1=Math.min(Z-1,Math.ceil((Math.max(a[2],b[2],c[2])-z0)/dz)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1],c[1])-ya)/dy-.5)),j1=Math.min(Y-1,Math.ceil((Math.max(a[1],b[1],c[1])-ya)/dy))
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const z=z0+(i+.5)*dz,y=ya+(j+.5)*dy,s=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/D,t=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/D;if(s<-.02||t<-.02||s+t>1.02)continue;const x=a[0]+(b[0]-a[0])*s+(c[0]-a[0])*t;if(x>S[i][j])S[i][j]=x}}
  return S})
 const cime=[];for(let i=0;i<Z;i++){const s=tele[0][i],v=tele[1][i],si=j=>v[j]>.2&&v[j]>s[j]-.003;let j=0;while(j<Y&&!(si(j)&&si(j+1)&&si(j+2)))j++;if(j>0&&j<Y)cime.push([z0+(i+.5)*dz,ya+j*dy])}
 const limite=(z,y)=>{const i=Math.floor((z-z0)/dz),j=Math.floor((y-ya)/dy);let m=9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=Math.max(tele[0][i+a]?.[j+b]||0,tele[1][i+a]?.[j+b]||0);if(x>.3&&x<m)m=x}return m},senza={linea:null,limite}
 if(cime.length<12)return senza
 const P=[];for(let a=0;a<cime.length;a+=2)for(let b=a+7;b<cime.length;b+=2)P.push((cime[b][1]-cime[a][1])/(cime[b][0]-cime[a][0]));if(!P.length)return senza
 const k=cl(med(P),-.16,.16),r=med(cime.map(c=>c[1]-k*c[0])),buone=cime.filter(c=>Math.abs(c[1]-r-k*c[0])<.03);if(buone.length<10)return senza
 let R=Array.from({length:Z},(_,i)=>{const z=z0+(i+.5)*dz,c=buone.find(q=>Math.abs(q[0]-z)<dz*.4);return c?c[1]:null});const pr=R.findIndex(y=>y!=null),ul=Z-1-[...R].reverse().findIndex(y=>y!=null),sc=i=>r+k*(z0+(i+.5)*dz)
 R=R.map((y,i)=>{if(y!=null)return y;if(i<pr)return sc(i)+R[pr]-sc(pr);if(i>ul)return sc(i)+R[ul]-sc(ul);let a=i,b=i;while(R[a]==null)a--;while(R[b]==null)b++;return mix(R[a],R[b],(i-a)/(b-a))})
 for(let n=0;n<2;n++)R=R.map((y,i)=>(R[Math.max(0,i-1)]+y+R[Math.min(Z-1,i+1)])/3)
 return {limite,linea:z=>{const f=cl((z-z0)/dz-.5,0,Z-1.001),i=Math.floor(f);return mix(R[i],R[i+1],f-i)}}
}
/** la lamiera della porta vista di fianco: quanto sporge in ogni punto, dove comincia e finisce a ogni altezza, dov'è il filo del vetro */
function lamiera(root,g,lato,attesa){
 const Z=36,Y=40,L=[],V=[];let z0=9,z1=-9,y0=9,y1=-9
 triangoli(root,g,lato,(a,b,c,o)=>{const m=[].concat(o.material)[0];if(m.transparent&&m.opacity<.9||m.userData.role==='glass'||/glass|vetr|window(?!.*(frame|trim))/i.test(m.name)){V.push([a,b,c]);return}L.push([a,b,c]);for(const p of [a,b,c])if(p[1]<attesa+.1){z0=Math.min(z0,p[2]);z1=Math.max(z1,p[2])}for(const p of [a,b,c]){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}})
 if(!L.length||z1-z0<.4)return null
 const S=Array.from({length:Y},()=>new Float32Array(Z)),dz=(z1-z0)/Z,dy=(y1-y0)/Y
 /** la pelle com'è, in x, senza filtri: 0 dove il modello ha un buco */
 let nuda
 for(const [a,b,c] of L){const D=(b[2]-a[2])*(c[1]-a[1])-(c[2]-a[2])*(b[1]-a[1]);if(Math.abs(D)<1e-9)continue;const i0=Math.max(0,Math.floor((Math.min(a[2],b[2],c[2])-z0)/dz-.5)),i1=Math.min(Z-1,Math.ceil((Math.max(a[2],b[2],c[2])-z0)/dz)),j0=Math.max(0,Math.floor((Math.min(a[1],b[1],c[1])-y0)/dy-.5)),j1=Math.min(Y-1,Math.ceil((Math.max(a[1],b[1],c[1])-y0)/dy))
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const z=z0+(i+.5)*dz,y=y0+(j+.5)*dy,s=((z-a[2])*(c[1]-a[1])-(c[2]-a[2])*(y-a[1]))/D,t=((b[2]-a[2])*(y-a[1])-(z-a[2])*(b[1]-a[1]))/D;if(s<-.02||t<-.02||s+t>1.02)continue;const x=a[0]+(b[0]-a[0])*s+(c[0]-a[0])*t;if(x>S[j][i])S[j][i]=x}}
 nuda=S.map(r=>r.slice())
 // specchietti e maniglie sporgenti non contano: ogni riga ha la sua misura di mezzo
 const M=S.map(r=>{const q=[...r].filter(x=>x>.3);return q.length>3?med(q):0});S.forEach((r,j)=>{const c=r.slice(),alto=y0+(j+.5)*dy>attesa-.12;r.forEach((x,i)=>{if(!x)return;if(x<M[j]-.16)return void(r[i]=0);if(x>M[j]+.05){const v=[...c.slice(Math.max(0,i-6),i+7)].filter(q=>q>.3);if(alto&&i<Z*.5||x>med(v)+.03)r[i]=0}})})
 const riga=y=>cl(Math.floor((y-y0)/dy),0,Y-1),pieno=S.map(r=>r.reduce((s,x)=>s+(x>0),0)),largo=Math.max(...pieno.slice(riga(.4),riga(attesa)+1),1)
 let basso=riga(.5);while(basso>0&&pieno[basso-1]>=largo*.6)basso--
 // filo del vetro: dove la lamiera finisce salendo, colonna per colonna
 const cime=[];for(let i=Math.round(Z*.2);i<Z*.85;i++){let j=riga(.52);if(!S[j][i])continue;while(j+1<Y&&S[j+1][i]>0&&S[j][i]-S[j+1][i]<.05)j++;cime.push([z0+(i+.5)*dz,y0+(j+1)*dy])}
 let k=0,q=attesa;const vere=cime.filter(c=>Math.abs(c[1]-attesa)<.13);if(vere.length>=6){const P=[];for(let a=0;a<vere.length;a++)for(let b=a+4;b<vere.length;b++)P.push((vere[b][1]-vere[a][1])/(vere[b][0]-vere[a][0]));k=P.length?cl(med(P),-.12,.12):0;q=med(vere.map(c=>c[1]-k*c[0]))}
 const {linea:vero,limite}=filoVetro(L,V,attesa,z0,z1),cinta=vero||(z=>q+k*z),ultimo=riga(q+.05),est=(j,verso)=>{let i=verso>0?0:Z-1;const piena=i=>nuda[j][i]>.3&&nuda[j][i]>M[j]-.3&&(nuda[j][i]<M[j]+.13||i>Z*.5);while(i>=0&&i<Z&&!piena(i))i+=verso;return i<0||i>=Z?null:z0+(i+(verso>0?0:1))*dz}
 const bordi=[1,-1].map(w=>{const r=[];for(let j=0;j<Y;j++)r.push(j>=basso&&j<=ultimo&&pieno[j]>largo*.45?est(j,w):null);const L=r.map(x=>x);for(let j=0;j<Y;j++){const q=[];for(let d=-2;d<=2;d++)if(r[j+d]!=null)q.push(r[j+d]);if(q.length)L[j]=q.reduce((a,b)=>a+b)/q.length}let u=L.find(x=>x!=null);for(let j=0;j<Y;j++)L[j]==null?L[j]=u:u=L[j];return L})
 const liscio=(R,y)=>{const f=cl((y-y0)/dy-.5,0,Y-1),j=Math.floor(f),t=f-j;return mix(R[j],R[Math.min(Y-1,j+1)],t)}
 // sporgenza: buchi riempiti con la misura della riga, poi due passate morbide
 let u=M.find(x=>x>0);const MM=M.map(x=>x>0?u=x:u);let A=S.map((r,j)=>Float32Array.from(r,(x,i)=>{if(x)return x;let a=i,b=i;while(a>=0&&!r[a])a--;while(b<Z&&!r[b])b++;return a<0&&b>=Z?MM[j]:a<0?r[b]:b>=Z?r[a]:mix(r[a],r[b],(i-a)/(b-a))}));for(let n=0;n<2;n++)A=A.map((r,j)=>r.map((_,i)=>{let s=0,c=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const q=A[j+b]?.[i+a];if(q!=null){s+=q;c++}}return s/c}))
 const sporge=(z,y)=>{const f=cl((z-z0)/dz-.5,0,Z-1.001),h=cl((y-y0)/dy-.5,0,Y-1.001),i=Math.floor(f),j=Math.floor(h);return mix(mix(A[j][i],A[j][i+1],f-i),mix(A[j+1][i],A[j+1][i+1],f-i),h-j)}
 const da=y=>liscio(bordi[0],y),a=y=>liscio(bordi[1],y),B0=Math.max(y0+basso*dy,.24)
 /** la pelle meno sporgente nei quadretti attorno a un punto (0 = buco): serve alle prese d'aria, più profonde del pannello */
 const pelle=(z,y,r=1)=>{const i=Math.floor((z-z0)/dz),j=Math.floor((y-y0)/dy);let m=9;for(let b=-r;b<=r;b++)for(let c=-r;c<=r;c++){const x=nuda[j+b]?.[i+c];if(x!=null&&x<m)m=x}return m}
 /** il vetro più rientrato in cima alla porta: sotto il filo il pannello parte da qui e si allarga scendendo, senza bucare la spalla */
 const cima=(z,y=9)=>{const c=cinta(z);let m=9;for(const d of [-.07,0,.07])m=Math.min(m,limite(z+d,c+.008),limite(z+d,c-.006));return m+Math.max(0,c-.18-y)*2}
 /** dove deve fermarsi un bordo perché non spunti: la lamiera, o il suo punto più rientrato lì attorno */
 const filo=(z,y)=>{const i=Math.floor((z-z0)/dz),j=Math.floor((y-y0)/dy),s=sporge(z,y);let m=Math.min(s,limite(z,y));for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const x=nuda[j+b]?.[i+c];if(x>s-.22&&x<m)m=x}return m}
 const buchi=[];for(let j=basso+1;j<Y;j++)for(let i=0;i<Z;i++){const z=z0+(i+.5)*dz,y=y0+(j+.5)*dy;if(nuda[j][i]<sporge(z,y)-.3&&y<cinta(z)-.05&&z>da(y)+.04&&z<a(y)-.03)buchi.push([z,y])}
 return {cinta,vero:!!vero,filo,limite,cima,basso:B0,da,a,sporge,pelle,buchi,dz,dy}
}
/** riveste lo sportello g con il pannello dell'abitacolo. q={lato, pannello: gruppo della porta nell'abitacolo (a riposo), d: misure, o: scheda della porta, dove: spostamento dell'abitacolo, mat, vernice} */
export function rivesti(root,g,q){
 if(g.userData.rivestito)return null
 g.userData.rivestito=1;const lato=q.lato||-1,k0=Math.max(0,g.userData.posa??0);apri(g,0,lato)
 const {d,o={}}=q,[,oy,oz]=q.dove,P=lamiera(root,g,lato,d.cinta+oy);if(!P){apri(g,k0,lato);return null}
 let vern=null;g.traverse(m=>{if(m.isMesh&&!m.userData.fodera)for(const k of [].concat(m.material))if(k.userData.role==='paint')vern??=k});vern??=q.mat('vern')
 svuota(root,g,lato,P)
 const alto=d.cinta,basso=d.pavimento,zp0=d.zA-.12,zp1=d.zB+.05,prof=spessore(o),su=mix(P.da(.7),P.a(.7),.5)
 // quanto è lungo il pezzo di tetto che la porta si porta via
 let t0=9,t1=-9;if(g.userData.moto?.tipo==='gabbiano')triangoli(root,g,lato,(a,b,c)=>{for(const p of [a,b,c])if(p[1]>d.hy+oy-.06){t0=Math.min(t0,p[2]);t1=Math.max(t1,p[2])}})
 /** punto del pannello (u da davanti a dietro, v dal vetro in giù, e = quanto entra) sulla lamiera di questa porta */
 const pt=(u,v,e)=>{if(v<0)v*=.22;u=cl(u,0,1);const zz=mix(P.da(.7),P.a(.7),u),y=mix(P.cinta(zz)-.004,P.basso+.024,v),z=mix(P.da(y)+.026,P.a(y)-.022,u);const w=cl(y,P.basso,P.cinta(z)-.03),s=y>P.cinta(z)-.045?Math.min(P.sporge(z,w),P.limite(z,Math.min(y+.006,P.cinta(z)+.012))+.032):P.sporge(z,w);let x=s-.045-Math.max(e<0&&P.pelle(z,w)<s-.03?0:-.034,e);const lato=cl((Math.abs(u-.5)-.36)/.1,0,1);if(lato)x=mix(x,Math.min(x,P.filo(z,y)-.03),lato);return [y>P.cinta(z)-.23?Math.min(x,P.limite(z,y)-.014,P.cima(z,y)-.014):x,y,z]}
 void su;const mp=g.userData.mappa,dentro=new T.Group();dentro.name='pannello';dentro.userData.fodera=1
 for(const m of q.pannello){const a=m.geometry.attributes,[i0,n]=m.userData.tratti[lato<0?0:2],p=new Float32Array(n*3),N=new Float32Array(n*3);if(!n)continue
  for(let i=0;i<n;i++){const n3=(i0+i)*3,O=m.userData.nudo||a.position.array,x=Math.abs(O[n3]),y=O[n3+1],z=O[n3+2],v=(alto-y)/(alto-basso);let r;
   // sopra il filo del vetro (ali di gabbiano) il rivestimento segue la porta senza deformarsi
   if(v<-.09)r=[x-.022,y+oy-.014,t1>t0?cl(z+oz,t0+.02,t1-.02):z+oz];else{r=pt((z-zp0)/(zp1-zp0),v,d.W-x);if(mp&&r[1]>P.cinta(r[2])-.23)for(const dz of [-.05,-.015,0,.015,.05])for(const dy of [-.012,0,.012]){const S=mp(r[2]+dz,r[1]+dy);if(S>.3&&S-.012<r[0])r[0]=S-.012}}p[i*3]=lato*r[0];p[i*3+1]=r[1];p[i*3+2]=r[2];for(let e=0;e<3;e++)N[i*3+e]=a.normal.array[(i0+i)*3+e]}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('uv',new T.BufferAttribute(a.uv.array.slice(i0*2,(i0+n)*2),2));if(a.color)G.setAttribute('color',new T.BufferAttribute(a.color.array.slice(i0*3,(i0+n)*3),3))
  const c=new T.Mesh(G,m.material);c.name='pannello_'+m.name;c.receiveShadow=true;c.userData.fodera=1;dentro.add(c)}
 // bordi: dalla lamiera al pannello, prima la battuta verniciata poi la guarnizione
 const VV=[0,.12,.25,.4,.55,.7,.85,1],UU=[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1],B=nastri(lato),est=(u,v,k)=>{const a=pt(u,v,prof(v,u)),y=a[1]-(v>.99?.018*(1-k):0),z=a[2]+(u<.01?-.022*(1-k):u>.99?.018*(1-k):0);return [mix(P.filo(z,cl(y,P.basso,P.cinta(z)-.012))-.006,a[0],k),y,z]}
 for(const [k0,k1,m] of [[0,.74,'vern'],[.74,1.04,'gomma']]){B.foglio(m,(a,v)=>est(0,v,a),[k0,k1],VV,[0,0,-1]);B.foglio(m,(a,v)=>est(1,v,a),[k0,k1],VV,[0,0,1]);B.foglio(m,(u,a)=>est(u,1,a),UU,[k0,k1],[0,-1,0])}
 // filo del vetro: raschiavetro nero dal pannello alla lamiera
 B.foglio('gomma',(u,a)=>{const w=pt(u,0,prof(0,u));return [mix(w[0]-.004,Math.min(P.filo(w[2],w[1]-.012),P.filo(w[2],w[1]+.004))-.009,a),w[1]-.003+.004*Math.sin(a*Math.PI),w[2]]},Array.from({length:21},(_,i)=>i/20),[0,.5,1],[0,1,0])
 B.foglio('gomma',(u,a)=>{const z=mix(P.da(P.cinta(0))+.03,P.a(P.cinta(0))-.026,u),y=P.cinta(z)-.003-.05*a;return [Math.min(P.filo(z,y),P.cima(z,y))-.01,y,z]},Array.from({length:21},(_,i)=>i/20),[0,.35,1],[1,0,0])
 // dietro le prese d'aria aperte: un fondo nero, così il pannello non si vede da fuori
 for(const [z,y] of P.buchi){const a=P.dz*.9,b=P.dy*.9,x=P.sporge(z,y)-.041;B.foglio('gomma',(i,j)=>[x,y+j*b,z+i*a],[-1,1],[-1,1],[1,0,0])}
 // serratura sul bordo dietro, catarifrangente in basso
 {const a=est(1,.42,.36),b=pt(.95,.93,prof(.93,.95)+.004);B.scatola('satin',a,[.03,.08,.007]);B.scatola('rosso',b,[.006,.02,.07])}
 const M={vern,gomma:q.mat('gomma'),satin:q.mat('satin'),rosso:q.mat('rosso')};B.rientra(g.userData.mappa);B.monta(dentro,M)
 // telaio del vano, fermo sulla carrozzeria: soglia, battute davanti e dietro, guarnizione tutto attorno
 if(!root.getObjectByName('telaio'+lato)){const F=nastri(lato),W=d.W-.004,bz=(u,y)=>u?P.a(y)+.016:P.da(y)-.016,st=(u,v,k)=>{const y=mix(P.cinta(bz(u,.7))-.01,P.basso-.012,v);return [mix(P.filo(bz(u?.98:.02,y),y)-.012,W,k),y,bz(u,y)]},so=(u,k)=>{const z=mix(bz(0,.35),bz(1,.35),u);return [mix(P.sporge(z,P.basso+.02)-.012,W,k),P.basso-.012+.012*k,z]}
  for(const [k0,k1,m] of [[0,.8,'vern'],[.8,1,'gomma']]){F.foglio(m,(a,v)=>st(0,v,a),[k0,k1],VV,[0,0,1]);F.foglio(m,(a,v)=>st(1,v,a),[k0,k1],VV,[0,0,-1]);F.foglio(m,(u,a)=>so(u,a),UU,[k0,k1],[0,1,0])}
  F.foglio('satin',(u,a)=>{const s=so(mix(.12,.88,u),mix(.2,.62,a));return [s[0],s[1]+.004,s[2]]},[0,.5,1],[0,1],[0,1,0])
  const t=new T.Group();t.name='telaio'+lato;t.userData.fodera=1;F.rientra(g.userData.mappa);F.monta(t,M);root.add(t)}
 g.updateWorldMatrix(true,false);dentro.applyMatrix4(new T.Matrix4().copy(g.matrixWorld).invert().multiply(root.matrixWorld));g.add(dentro);apri(g,k0,lato);return dentro
}
/** strisce e scatolette con pochi triangoli, una maglia per materiale. Coordinate con x positiva verso l'esterno */
function nastri(lato){
 const b={},A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),N=new T.Vector3(),W=new T.Vector3()
 return {foglio(m,f,U,V,guarda){const q=b[m]??=[],D=W.set(...guarda).clone(),G=U.map(u=>V.map(v=>{const r=f(u,v);return [r[0]*lato,r[1],r[2]]}));for(let i=0;i+1<U.length;i++)for(let j=0;j+1<V.length;j++)for(const [x,y,z] of [[G[i][j],G[i+1][j],G[i+1][j+1]],[G[i][j],G[i+1][j+1],G[i][j+1]]]){A.fromArray(x);B.fromArray(y).sub(A);C.fromArray(z).sub(A);const ok=N.crossVectors(B,C).dot(D)>=0;q.push(...x,...(ok?y:z),...(ok?z:y))}},
  scatola(m,c,[w,h,p]){const g=new T.BoxGeometry(w,h,p).toNonIndexed(),P=g.attributes.position,q=b[m]??=[];for(let i=0;i<P.count;i++)q.push(P.getX(i)+c[0]*lato,P.getY(i)+c[1],P.getZ(i)+c[2])},
  /** nessun pezzo aggiunto può uscire dalla forma esterna dell'auto: chi sporge rientra, coi vicini attaccati */
  rientra(f){if(!f)return;for(let giro=0;giro<2;giro++){const K=new Map(),ch=(q,i)=>Math.round(q[i]*2e3)+','+Math.round(q[i+1]*2e3)+','+Math.round(q[i+2]*2e3)
   for(const m in b){const q=b[m];for(let i=0;i<q.length;i+=9){let e=0;for(let s=0;s<=4;s++)for(let t=0;t<=4-s;t++){const u=s/4,w=t/4,k=1-u-w,X=j=>q[i+j]*k+q[i+3+j]*u+q[i+6+j]*w,z=X(2),y=X(1),S=f(z,y);if(S>.3)e=Math.max(e,X(0)*lato-S+.007)}
     if(e>0&&e<.4)for(let j=0;j<9;j+=3){const c=ch(q,i+j);if(!(K.get(c)>=e))K.set(c,e)}}}
   if(!K.size)return;for(const m in b){const q=b[m];for(let i=0;i<q.length;i+=3){const e=K.get(ch(q,i));if(e)q[i]-=e*lato}}}},
  monta(G,M){for(const m in b){const g=new T.BufferGeometry(),n=b[m].length/3,u=new Float32Array(n*2);for(let i=0;i<n;i++){u[i*2]=b[m][i*3+2];u[i*2+1]=b[m][i*3]+b[m][i*3+1]}g.setAttribute('position',new T.Float32BufferAttribute(b[m],3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));g.computeVertexNormals();const o=new T.Mesh(g,M[m]);o.name='bordo_'+m;o.receiveShadow=true;o.userData.fodera=1;G.add(o)}}}
}
/** toglie dalla porta tagliata i pezzi d'interno del modello che stanno dove adesso c'è il pannello */
function svuota(root,g,lato,P){
 const mp=g.userData.mappa,vista=(a,b,c,cz,cy)=>{const cx=(a[0]+b[0]+c[0])/3;if(!mp)return cx>=P.pelle(cz,cy)-.012;return [[cx,cy,cz],a,b,c].some(q=>{const S=mp((q[2]+cz)/2,(q[1]+cy)/2);return S>.3&&(q[0]+cx)/2>=S-.006})}
 const via=new Map(),inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3();triangoli(root,g,lato,(a,b,c,o,i)=>{const giu=[a,b,c].every(q=>q[1]<P.cinta(q[2])+.012),fondo=Math.max(...[a,b,c].map(q=>P.sporge(q[2],q[1])-q[0]));if(giu&&fondo>.042){
  // prese d'aria e incavi che si vedono da fuori: restano, schiacciati appena davanti al pannello
  const cz=(a[2]+b[2]+c[2])/3,cy=(a[1]+b[1]+c[1])/3;
  // la spalla sotto il vetro rientra per forma sua: quel che si vede da fuori lì non si tocca
  const piatto=()=>Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]))>.4*Math.hypot((b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))
  if(Math.max(a[1],b[1],c[1])>P.cinta(cz)-.2&&o.name!=='rovescio'&&(vista(a,b,c,cz,cy)||(a[0]+b[0]+c[0])/3>P.cima(cz)-.01&&piatto()))return
  if(o.name!=='rovescio'&&!o.geometry.index&&vista(a,b,c,cz,cy)){
   if(cz<P.da(cy)+.05||cz>P.a(cy)-.05)return;M.multiplyMatrices(inv,o.matrixWorld).invert();const p=o.geometry.attributes.position;[a,b,c].forEach((q,k)=>{const x=P.sporge(q[2],q[1])-.0405;if(q[0]<x){v.set(x*lato,q[1],q[2]).applyMatrix4(M);p.setXYZ(i+k,v.x,v.y,v.z)}});p.needsUpdate=true;return}
  if(!via.has(o.geometry))via.set(o.geometry,new Set());via.get(o.geometry).add(i)}},true)
 for(const [G,L] of via){const nuova=new T.BufferGeometry(),tot=G.attributes.position.count,gr=G.groups.length?G.groups:[{start:0,count:tot,materialIndex:0}],tieni=[];let s=0
  for(const q of gr){const da=tieni.length;for(let i=q.start;i<q.start+q.count;i+=3)if(!L.has(i))tieni.push(i,i+1,i+2);if(G.groups.length)nuova.addGroup(da,tieni.length-da,q.materialIndex)}void s
  for(const k in G.attributes){const a=G.attributes[k],w=a.itemSize,r=new Float32Array(tieni.length*w);tieni.forEach((i,j)=>{for(let e=0;e<w;e++)r[j*w+e]=a.array[i*w+e]});nuova.setAttribute(k,new T.BufferAttribute(r,w))}
  const vuoti=[];g.traverse(o=>{if(o.isMesh&&o.geometry===G){o.geometry=nuova;if(!tieni.length)vuoti.push(o)}});for(const o of vuoti)o.removeFromParent()}
}
/** gli specchietti stanno a sbalzo sopra il parafango: nella mappa non contano. Torna per ogni maglia i triangoli da saltare: isole chiuse dentro la zona dello specchio */
function specchietti(Q){
 const K=new Map(),pa=[],bx=[],T3=[],f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i},qui=(x,y,z)=>Math.abs(x)>.6&&y>.62&&y<1.75&&z>-1.5&&z<.15
 const nodo=(x,y,z)=>{const k=Math.round(x*500)+','+Math.round(y*500)+','+Math.round(z*500);let i=K.get(k);if(i===undefined){K.set(k,i=pa.length);pa.push(i);bx.push([x,y,z])}return i}
 Q.forEach(([C,I,n],m)=>{for(let i=0;i<n;i+=3){const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c=(I?I[i+2]:i+2)*3;if(!qui(C[a],C[a+1],C[a+2])&&!qui(C[b],C[b+1],C[b+2])&&!qui(C[c],C[c+1],C[c+2]))continue;const p=nodo(C[a],C[a+1],C[a+2]),q=nodo(C[b],C[b+1],C[b+2]),r=nodo(C[c],C[c+1],C[c+2]);pa[f(q)]=f(p);pa[f(r)]=f(p);T3.push([m,i,p])}})
 const G=new Map();bx.forEach(([x,y,z],i)=>{const r=f(i),g=G.get(r)||G.set(r,[9,9,9,-9,-9,-9]).get(r);g[0]=Math.min(g[0],Math.abs(x));g[1]=Math.min(g[1],y);g[2]=Math.min(g[2],z);g[3]=Math.max(g[3],Math.abs(x));g[4]=Math.max(g[4],y);g[5]=Math.max(g[5],z)})
 const V=[];for(const [m,i,p] of T3){const g=G.get(f(p));if(g[0]>.6&&g[1]>.62&&g[2]>-1.5&&g[5]<.15&&g[3]>.78&&g[3]-g[0]<.42&&g[4]-g[1]<.34&&g[5]-g[2]<.36)(V[m]??=new Set()).add(i)}return V
}
/** la buccia dell'auto: per ogni quadretto di 4 cm, a che altezza la si tocca dall'alto e quanto è larga guardata dai due fianchi (vetri compresi) */
export function buccia(root,dove,salta,cinta){
 root.updateMatrixWorld(true);const Q=[],inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3(),q=.04,NX=54,NY=74,NZ=90,z0=-1.4,H=new Float32Array(NX*NZ),X=[new Float32Array(NY*NZ),new Float32Array(NY*NZ)],D=[new Float32Array(NX*NZ),new Float32Array(NX*NZ)],ruote=[],box=new T.Box3(),ix=x=>(x+1.08)/q,iy=y=>(y-.1)/q,iz=z=>(z-z0)/q
 // ombra dall'alto (altezza del tetto) e dai due fianchi (quanto è larga l'auto lì)
 const stendi=(B,NU,a,b,c,ua,va,ub,vb,uc,vc)=>{const D=(ub-ua)*(vc-va)-(uc-ua)*(vb-va);const u0=Math.max(0,Math.floor(Math.min(ua,ub,uc))),u1=Math.min(NU-1,Math.floor(Math.max(ua,ub,uc))),v0=Math.max(0,Math.floor(Math.min(va,vb,vc))),v1=Math.min(NZ-1,Math.floor(Math.max(va,vb,vc)));if(u1-u0>40&&v1-v0>70)return;const m=Math.max(a,b,c),n=Math.min(a,b,c)
  for(let i=u0;i<=u1;i++)for(let j=v0;j<=v1;j++){let h=n;if(u0===u1&&v0===v1)h=m;else if(Math.abs(D)>1e-6){const s=((i+.5-ua)*(vc-va)-(uc-ua)*(j+.5-va))/D,t=((ub-ua)*(j+.5-va)-(i+.5-ua)*(vb-va))/D;if(s<-.3||t<-.3||s+t>1.3)continue;h=cl(a+(b-a)*s+(c-a)*t,n,m)}const k=i*NZ+j;if(h>B[k])B[k]=h}}
 // le ruote: attorno a loro c'è il passaruota, l'abitacolo sta più in dentro
 root.traverse(o=>{if(!/^wheel/i.test(o.name)||/^wheel/i.test(o.parent?.name||''))return;box.makeEmpty();o.traverse(w=>{if(!w.isMesh)return;const P=w.geometry.attributes.position,I=w.geometry.index,n=I?I.count:P.count;M.multiplyMatrices(inv,w.matrixWorld);for(let i=0;i<n;i+=n>900?7:1)box.expandByPoint(v.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M))});const r=(box.max.y-box.min.y)/2;if(r>.2&&r<.6&&Math.abs(box.max.x+box.min.x)>.6)ruote.push([(box.max.y+box.min.y)/2,(box.max.z+box.min.z)/2,r+.05,Math.min(Math.abs(box.min.x),Math.abs(box.max.x))-.04,box.max.x+box.min.x<0?0:1])})
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.visible||!o.geometry?.attributes?.position||salta(o))return;const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,C=new Float32Array(P.count*3);M.multiplyMatrices(inv,o.matrixWorld);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);C[i*3]=v.x;C[i*3+1]=v.y;C[i*3+2]=v.z}
  Q.push([C,I,n])})
 const V=specchietti(Q);Q.forEach(([C,I,n],k)=>{const su=V[k]
  for(let i=0;i<n;i+=3){if(su?.has(i))continue;const a=(I?I[i]:i)*3,b=(I?I[i+1]:i+1)*3,c=(I?I[i+2]:i+2)*3,y=Math.max(C[a+1],C[b+1],C[c+1]);if(y<.15)continue;const za=iz(C[a+2]),zb=iz(C[b+2]),zc=iz(C[c+2]);if(Math.max(za,zb,zc)<0||Math.min(za,zb,zc)>NZ)continue
   if(y>.45)stendi(H,NX,C[a+1],C[b+1],C[c+1],ix(C[a]),za,ix(C[b]),zb,ix(C[c]),zc)
   // da davanti e da dietro: fin dove arriva l'auto a quell'altezza (distanza dal centro)
   {const m=C[a+2]+C[b+2]+C[c+2],s=m<0?0:1,w=s?1:-1;if(Math.abs(m)>1.2)stendi(D[s],NX,w*C[a+2],w*C[b+2],w*C[c+2],ix(C[a]),iy(C[a+1]),ix(C[b]),iy(C[b+1]),ix(C[c]),iy(C[c+1]))}
   const x=C[a]+C[b]+C[c],s=x<0?0:1,w=s?1:-1;if(Math.abs(x)>1.05)stendi(X[s],NY,w*C[a],w*C[b],w*C[c],iy(C[a+1]),za,iy(C[b+1]),zb,iy(C[c+1]),zc)}})
 const leggi=(B,NU,u,w)=>{const i=cl(Math.floor(u),0,NU-1),j=cl(Math.floor(w),0,NZ-1);return B[i*NZ+j]}
 // un buco nella mappa o un pezzo che sporge non fanno testo: vale il valore di mezzo dei vicini
 const liscia=(B,NU)=>{const R=new Float32Array(B.length),L=[];for(let i=0;i<NU;i++)for(let j=0;j<NZ;j++){L.length=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(i+a>=0&&i+a<NU&&j+b>=0&&j+b<NZ&&B[(i+a)*NZ+j+b]>0)L.push(B[(i+a)*NZ+j+b]);R[i*NZ+j]=L.length?med(L):0}return R}
 const HH=liscia(H,NX),XX=X.map(b=>liscia(b,NY)),DD=D.map(b=>liscia(b,NX))
 // dove finisce davvero la coda: ruota di scorta e paraurti sporgono ma non fanno abitacolo
 let coda=9;for(const x of [-.66,-.52,.52,.66])for(const y of [.62,.72,.82,.92]){const f=leggi(DD[1],NX,ix(x),iy(y));if(f>.45&&f<coda)coda=f}
 return {ruote,coda,fondo:(s,x,y)=>leggi(DD[s],NX,ix(x),iy(y)),
  largo:(s,y,z)=>leggi(XX[s],NY,iy(y),iz(z)),alto:(x,z)=>leggi(HH,NX,ix(x),iz(z)),
  stretto(s,y,z){const i=Math.floor(iy(y)),j=Math.floor(iz(z));let h=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=XX[s][cl(i+a,0,NY-1)*NZ+cl(j+b,0,NZ-1)];if(q>.3&&q<h)h=q}return h<9?h:0},
  /** il punto più basso della carrozzeria nei quadretti attorno */
  basso(x,z){const i=Math.floor(ix(x)),j=Math.floor(iz(z));let h=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=HH[cl(i+a,0,NX-1)*NZ+cl(j+b,0,NZ-1)];if(q>.3&&q<h)h=q}return h<9?h:0},
  /** un punto è carrozzeria se è il primo che si tocca dall'alto o di fianco */
  tocca(x,y,z,t=.06){const w=leggi(X[x<0?0:1],NY,iy(y),iz(z));if(w>.3&&Math.abs(x)>w-t)return 1;const h=leggi(H,NX,ix(x),iz(z));return h>0&&y>h-t?2:0}}
}
/** spinge dentro la carrozzeria vera quello che ne uscirebbe: poggiatesta contro il tetto, montanti contro i vetri. maglie = pezzi dell'abitacolo, dove = suo spostamento */
export function contieni(B,maglie,dove,cinta,aperta,zb=-9,fondo=.13){
 const [,oy,oz]=dove
 // la copia com'era serve al pannello che andrà dietro allo sportello
 for(const m of maglie){const vera=m.geometry.attributes.position,P=vera.clone(),tr=m.userData.tratti;m.userData.nudo=vera.array;m.userData.forme=[P,vera];m.geometry.setAttribute('position',P);const fine=tr[2][0]+tr[2][1],fuori=new Uint8Array(P.count),montante=m.name==='mont'?new Uint8Array(P.count):null,muro=m.name==='buio',cielo=!/^sed|^liscio|^buio/.test(m.name);for(let i=0;i<fine;i++){let x=P.getX(i),y=P.getY(i)+oy;let z=P.getZ(i)+oz,t=false,angolo=false;const s=x<0?0:1
   // dietro la coda o oltre il cofano non c'è più auto: si torna dov'è
   if(z>.3&&y>.35)for(let n=0;n<30&&!B.alto(x,z);n++){z-=.04;t=true}
   if(y>.3){const su=y>cinta-.02&&z>=zb+.16,w=su?B.stretto(s,y,z):B.largo(s,y,z);const f=z<zb+.16?.075:su?.06:.035;if(w>.45){if(Math.abs(x)>w-f){x=(s?1:-1)*(w-f);t=true}}else if(z<zb+.16&&Math.abs(x)>.6){x=(s?1:-1)*.6;t=true}else if(z<oz-.5){angolo=true;if(Math.abs(x)>.74){x=(s?1:-1)*.74;t=true}}}
   if(z>.45&&y>.3){const f=B.fondo(1,x,y);if(f>.45&&z>f-.045){z=f-.045;t=true}if(z>B.coda-.05){z=B.coda-.05;t=true}}
   if(z<oz-.6&&y>.42){const f=B.fondo(0,x,y);if(f>.4&&z<-f+.045&&-f<oz-.3){z=-f+.045;t=true}}
   for(const [ry,rz,r,rx,l] of B.ruote)if(l===s&&Math.abs(x)>rx&&(y-ry)**2+(z-rz)**2<r*r){x=(s?1:-1)*rx;t=true}
   if(y<fondo){y=fondo;t=true}
   const davanti=angolo||z<zb+.16,vetro=!davanti&&z<oz-.12&&y>cinta+.06,h=(vetro&&montante&&Math.abs(x)>.3&&(montante[i]=1),davanti||vetro)||z>oz+.3?B.basso(x,z):B.alto(x,z),g=davanti?.075:vetro?.05:.028;if(muro&&z<oz-.7&&y>oy+.8){y=oy+.8;t=true}
   // sopra non c'è tetto (telo arrotolato): il cielino lì non ci va
   if(cielo&&!aperta&&h>.3&&y-B.alto(x,z)>.22&&y>cinta+.2&&z>zb+.2&&z<oz+.7){fuori[i]=1;continue}
   if(y>h-g&&h>(vetro?cinta-.04:.3)&&y>.42&&(!aperta||z>oz+.8||z<zb+.1)){y=h-g;t=true}
   if(t){P.setX(i,x);P.setY(i,y-oy);P.setZ(i,z-oz)}}
  // il montante del parabrezza da fuori lo copre già quello della carrozzeria
  if(montante)for(let i=0;i+2<fine;i+=3)if(montante[i]||montante[i+1]||montante[i+2])for(let k=1;k<3;k++)P.setXYZ(i+k,P.getX(i),P.getY(i),P.getZ(i))
  if(!/^sed/.test(m.name))for(let i=0;i+2<fine;i+=3)if(fuori[i]||fuori[i+1]||fuori[i+2])for(const q of [P,vera])for(let k=1;k<3;k++)q.setXYZ(i+k,q.getX(i),q.getY(i),q.getZ(i))}
}
/** da dentro l'abitacolo è quello intero, da fuori quello rientrato nella carrozzeria */
export function forma(maglie,dentro){for(const m of maglie){const a=m.userData.forme?.[dentro?1:0];if(a&&m.geometry.attributes.position!==a)m.geometry.setAttribute('position',a)}}
/** fodere scure sotto la pelle: si vedono nelle fessure fra i pannelli e restano */
const TIENI={gtr:/^material_28$/}
/** materiali che nei modelli sono l'arredo dell'abitacolo */
export const INTERNO=/^(interno|Interrieur|(black)?leather|fabric|seats?|carpet|moket.*|(salon_)?interior(?!.*glass).*|belt.*|seatbelt.*)$/i
/** elenco compatto di triangoli: distanze dal precedente, 'a.b' = b di fila */
function srotola(t){const r=[];let k=-1;for(const q of t.split(',')){const [a,b=1]=q.split('.').map(q=>parseInt(q,36));k+=a;for(let j=0;j<b;j++)r.push(k+j);k+=b-1}return r}
/** toglie dalla carrozzeria l'interno del modello: al suo posto si vede l'abitacolo di quell'auto. salta(o) = pezzi da non toccare */
export function sgombra(root,d,dove,salta,buc,aperta,kind){
 const PV=typeof globalThis.PELLE_VISTA==='function'?globalThis.PELLE_VISTA:null,PB=PELLE[kind];let im=-1
 root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),M=new T.Matrix4(),v=new T.Vector3(),[,oy,oz]=dove,zb=-1.1+d.a,pend=(d.hz-zb)/Math.max(.1,d.hy-.82);let tolti=0
 const W=[];for(let i=0;i<=40;i++)W.push(d.largo(.1+i*.04));const largo=y=>W[cl(Math.round((y-.1)/.04),0,40)]
 // k = tolleranza: 0 per il centro del triangolo, qualche centimetro per i suoi vertici
 const qui=(x,y,z,k)=>{y-=oy;z-=oz;return y>d.pavimento-.05-k&&z>-.93-k&&z<d.zr-.03+k&&Math.abs(x)<largo(y)-.085+k&&(y<.8||z>zb+(y-.82)*pend+.1-k)&&y<(z<d.hz+.05?d.hy:d.yR(z))-.065+k}
 // quello che si tocca da fuori è carrozzeria e resta. In un'auto aperta da sopra si toccano anche i sedili: lì conta solo sotto la cintura o davanti al parabrezza
 const pelle=(x,y,z)=>{const q=buc.tocca(x,y,z);return !!q&&(!aperta||(q===1?y<d.cinta+oy+.03:z<oz+zb+.12&&y<d.cinta+oy+.05||z>oz+.75))}
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||salta(o)||!o.geometry?.attributes?.position)return;im++;if(TIENI[kind]?.test(o.material?.name||''))return;const g=o.geometry,P=g.attributes.position,I=g.index?.array,n=I?I.length:P.count,mio=im,extra=!PV&&PB?.[mio]?.[0]===n/3?new Set(srotola(PB[mio][1])):null;M.multiplyMatrices(inv,o.matrixWorld);g.boundingBox||g.computeBoundingBox();const B=g.boundingBox.clone().applyMatrix4(M);if(B.max.z<oz-.93||B.min.z>oz+d.zr||B.max.y<oy+d.pavimento)return
  const arredo=INTERNO.test(o.material?.name||''),S=new Uint8Array(P.count),C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(M);C[i*3]=v.x;C[i*3+1]=v.y;C[i*3+2]=v.z;S[i]=(arredo?v.y>oy+d.pavimento-.1&&v.z>oz-1.4&&v.z<oz+d.zr+.25:qui(v.x,v.y,v.z,.3))?1:0}
  const gr=g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}],ix=[],G=new T.BufferGeometry();let via=0
  for(const q of gr){const da=ix.length;for(let i=q.start;i<Math.min(n,q.start+q.count);i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;if(arredo?S[a]||S[b]||S[c]:S[a]&&S[b]&&S[c]){if(arredo){via++;continue}const x=(C[a*3]+C[b*3]+C[c*3])/3,y=(C[a*3+1]+C[b*3+1]+C[c*3+1])/3,z=(C[a*3+2]+C[b*3+2]+C[c*3+2])/3;if(qui(x,y,z,0)&&!pelle(x,y,z)&&!(pelle(C[a*3],C[a*3+1],C[a*3+2])&&pelle(C[b*3],C[b*3+1],C[b*3+2])&&pelle(C[c*3],C[c*3+1],C[c*3+2]))&&!extra?.has(i/3)&&!PV?.(o,i/3,mio,n/3)){via++;continue}}ix.push(a,b,c)}if(g.groups.length)G.addGroup(da,ix.length-da,q.materialIndex)}
  if(!via)return;tolti+=via;for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.setIndex(ix);G.boundingBox=g.boundingBox;G.boundingSphere=g.boundingSphere;o.geometry=G})
 return tolti
}
