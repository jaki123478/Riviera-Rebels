// Montaggio grafico della baia: sabbia, passeggiata, terrapieno, scogli, stabilimenti e ristorante Riviera. Misure in baia.js.
import * as T from 'three'
import {luogo,piano,steso,Y,H} from './luogo.js'
import {pietre} from './palazzi.js'
import {std,bx,tex,tiled,travertine} from './cantiere.js'
import * as O from './ornati.js'
import * as L from './arredolido.js'
import {corredo,stampi,mobile} from './corredi.js'
import {seeded} from './rnd.js'
import * as BF from './baiafuori.js'
import * as RF from './rivierafuori.js'
import {BAIA,RISTORO,SOSTER,Z0,ZT,Z1,XT,PASSEGGIO,riva,quotaBaia,palla} from './baia.js'

/** sabbia: granelli, orme e onde del vento; colore e rilievo ripetibili ogni 4 m */
function sabbia(){
 const N=512,r=seeded(77),h=new Float32Array(N*N),W=(i,j)=>(j+N)%N*N+(i+N)%N
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)h[W(i,j)]=.34*Math.sin(i/N*6.283*3+1.6*Math.sin(j/N*6.283*2))*Math.sin(j/N*6.283*2+1.1)+.12*Math.sin((i*5+j*3)/N*6.283+1.2*Math.sin(j/N*6.283))+r()*.16
 // orme: conche allungate con il bordo rialzato, a passi alterni
 for(let n=0;n<46;n++){let x=r()*N,y=r()*N;const a=r()*6.28,ca=Math.cos(a),sa=Math.sin(a);for(let k=0;k<3;k++){const l=k%2?6:-6,cx=x-sa*l,cy=y+ca*l;x+=ca*74;y+=sa*74;for(let v=-13;v<=13;v++)for(let u=-21;u<=21;u++){const p=(u*ca+v*sa)/15,q=(v*ca-u*sa)/6.4,d=p*p+q*q;if(d<2.2)h[W(Math.round(cx+u),Math.round(cy+v))]+=d<1?-.62*(1-d):.26*(1-Math.abs(d-1.4)/.8)*(d<2.2?1:0)}}}
 const col=new Uint8Array(N*N*4),nor=new Uint8Array(N*N*4),c=v=>Math.max(0,Math.min(255,v))
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=W(i,j),dx=h[W(i+1,j)]-h[W(i-1,j)],dy=h[W(i,j+1)]-h[W(i,j-1)],g=r(),s=.93+.05*h[k]+(g-.5)*.16-(g>.985?.22:0);col.set([c(226*s),c(203*s),c(164*s),255],k*4);const m=1/Math.hypot(dx*1.5,dy*1.5,1);nor.set([c(128-dx*1.5*m*127),c(128-dy*1.5*m*127),c(128+m*127),255],k*4)}
 const t=(d,colore)=>{const q=new T.DataTexture(d,N,N);q.wrapS=q.wrapT=T.RepeatWrapping;q.generateMipmaps=true;q.minFilter=T.LinearMipmapLinearFilter;q.magFilter=T.LinearFilter;q.anisotropy=8;if(colore)q.colorSpace=T.SRGBColorSpace;q.needsUpdate=true;return q}
 return std(0xffffff,.97,0,{map:t(col,1),normalMap:t(nor),normalScale:new T.Vector2(.9,.9),vertexColors:true})
}
/** distesa di sabbia fino sotto l'acqua, bagnata vicino alla riva */
function distesa(){
 const X=[0,.5,1,1.6,2.4,3.6,5.5,8,11,14,17,20,23,26,29,32,35,38,40,42,44,46,48,50,53,57,62],NZ=74,a=Z0-3,b=ZT+.4,p=[],u=[],k=[],ix=[]
 for(let j=0;j<=NZ;j++){const z=a+(b-a)*j/NZ,R=riva(z);for(const d of X){const x=PASSEGGIO-.1+d*(1+(R-66)/60),y=quotaBaia(Math.max(x,PASSEGGIO+.001),Math.min(z,ZT-.01)),m=Math.max(0,Math.min(1,(x-R+7)/5)),w=m*m*(3-2*m);p.push(x,y+(d>3&&d<34?.025*Math.sin(x*.9+z*.4)*Math.sin(z*.31):0),z-BAIA.z);u.push(x/4,z/4);k.push(1-.4*w,1-.43*w,1-.46*w)}}
 const n=X.length;for(let j=0;j<NZ;j++)for(let i=0;i<n-1;i++){const q=j*n+i;ix.push(q,q+n,q+1,q+1,q+n,q+n+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.setIndex(ix);g.computeVertexNormals();return g
}
/** passerella di assi a filo di sabbia, senza corde: si cammina da tutti i lati */
function assi(P,M,l=4){const n=Math.round(l/.15);for(let i=0;i<n;i++)P(i%5===2?M.legno:M.doghe,bx(1.62+.03*Math.sin(i*5),.05,l/n-.012),0,.02,(i+.5)*l/n-l/2);for(const s of [-1,1])P(M.teak,bx(.08,.05,l),s*.58,-.012,0)}

function baia(K){
 const M=pietre(K,{conci:0xd8ccb4,pietra:0xe2d7c1}),A=corredo(K,L),lontani=[L.scoglio,L.faro]
 const P=stampi({...K,quota:(x,z)=>quotaBaia(x,BAIA.z+z)-Y},{zona:f=>lontani.includes(f)?'esterno':'mobili',sezione:(x,z)=>z<-35?0:z<40?1:2,cambia:(f,o)=>f===L.passerella?[assi,[4],1]:f===L.scoglio?[f,[1,o[1]],o[0]]:[f,o,1]})
 BF.fuori(P,M,{...O,M:corredo(K,O,.15,1)},A)
 // sabbia, passeggiata in travertino con la pista ciclabile, terrapieno del ristorante
 const s=new T.Mesh(distesa(),sabbia());s.receiveShadow=true;K.vivo(s,'terra')
 const a=Z0-2-BAIA.z,b=ZT-BAIA.z,c=Z1-BAIA.z,lastre=std(0xf0e6d4,.86,0,{map:travertine('#cdbfa6')}),muro=std(0xd9ccb4,.9,0,{map:travertine('#b9aa90')}),rosso=std(0xa8493a,.92,0,steso(2)),bianco=std(0xf3eee2,.8,0,steso(4))
 K.t(lastre,piano([[17.7,PASSEGGIO,a,b],[17.7,XT,b,c]],0,[4.2,4.2]));K.t(rosso,piano([[18.15,19.85,a,c]],.004));K.t(bianco,piano([[18.05,18.15,a,c],[19.85,19.95,a,c],...Array.from({length:Math.floor((c-a)/4)},(_,i)=>[18.96,19.04,a+i*4,a+i*4+1.8])],.007))
 for(let z=a;z<b;z+=8)K.t(M.pietra,bx(.32,.3,7.98),PASSEGGIO+.06,-.115,z+4)
 K.t(M.pietra,bx(XT-PASSEGGIO,.3,.32),(XT+PASSEGGIO)/2,-.115,b-.06)
 K.e(muro,tiled(XT-17.7,3.7,c-b,[3,3]),(XT+17.7)/2,-1.862,(b+c)/2);K.e(muro,tiled(3.4,3.5,b-a,[3,3]),PASSEGGIO-1.7,-1.77,(a+b)/2)
 // parapetto verso il mare: muretto e copertina
 for(const [w,d,x,z] of [[.34,c-b,XT-.2,(b+c)/2],[XT-18,.34,(XT+18)/2,c+.02]]){K.e(muro,tiled(w,.62,d,[1.6,1.6]),x,.31,z);K.e(M.pietra,bx(w+.12,.09,d+.12),x,.66,z)}
 // scogli: piede del terrapieno e testata nord
 const S=(x,y,z,r,n)=>P.arreda(K.e,L.scoglio,A,x,y-Y,z,n*2.4,r,n)
 for(let i=0;i<21;i++){S(XT+1.2+.5*Math.sin(i*2.1),-1.9,b+1+i*2.6,1.7+.5*Math.sin(i*1.3),i);S(XT+3.4+.4*Math.cos(i),-2.3,b+2+i*2.6,1.5+.4*Math.cos(i*1.9),i+2)}
 for(let i=0;i<17;i++){S(20+i*2.6,-1.9,c+1.3+.4*Math.sin(i),1.7+.4*Math.sin(i*1.7),i);S(21+i*2.6,-2.35,c+3.3,1.4+.4*Math.cos(i*1.3),i+3)}
 for(let i=0;i<20;i++){const x=19+i*2.5,q=quotaBaia(Math.max(x,22),Z0);S(x,q-.35,a-.3+.4*Math.sin(i*1.7),1.8+.5*Math.cos(i*2.3),i+1);S(x+1,q-1.1,a-2.5,1.6+.4*Math.sin(i*1.1),i+4)}
 P.chiudi()
 // la palla della partita
 const B=mobile(L.pallone,A);for(const m of B.children)m.position.y=-.162;K.vivo(B,'mobili');K.passo((t,dt)=>{const [x,y,z]=palla(t);B.position.set(x,y,z-BAIA.z);B.rotation.x+=dt*5;B.rotation.z+=dt*2.3})
}
export const baiaIn=luogo(BAIA,baia,{dentro:10,terra:1100,fuori:1300})

function ristoro(K){
 const P=stampi(K);RF.fuori(P,pietre(K,{conci:0xf4efe4,pietra:0xf6f2e8}),{...O,M:corredo(K,O,.15,1)},corredo(K,L));P.chiudi()
}
export const ristoroIn=luogo(RISTORO,ristoro,{dentro:10,fuori:1100,auto:SOSTER})
