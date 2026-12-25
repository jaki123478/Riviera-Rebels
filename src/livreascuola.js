// Livrea della 500 dell'Autoscuola Etruria: scritte blu sulle portiere, P bianca e rossa sul vetro dietro, insegna sul tetto. Le scritte seguono la curva della lamiera
// e, essendo pezzi interi dentro la portiera, si muovono con lei quando si apre.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
/** numero di fantasia: 0000 non è un prefisso */
export const TELEFONO='0000 555 012'
const BLU='#14357e',ROSSO='#c5161d',F='"Arial Narrow","Roboto Condensed",Arial,sans-serif'
let foglio=null
/** un solo foglio per tutto: scritta della portiera (sopra), P e insegna (sotto) */
function disegno(){
 if(foglio)return foglio
 const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');x.clearRect(0,0,1024,1024);x.textAlign='center';x.textBaseline='middle'
 const s=(t,X,Y,px,col,peso=800,max=1e4)=>{x.font=peso+' '+px+'px '+F;x.fillStyle=col;x.fillText(t,X,Y,max)}
 s('AUTOSCUOLA',512,66,104,BLU,700,960);s('ETRURIA',512,206,190,BLU,900,960);x.fillStyle=ROSSO;x.fillRect(90,308,844,8);s('SCUOLA GUIDA',512,372,96,ROSSO,900,960);s('Tel. '+TELEFONO,512,464,74,BLU,700,960)
 // P di principiante: quadrato bianco, lettera rossa
 x.fillStyle='#fdfdfb';x.beginPath();x.roundRect(20,540,360,400,30);x.fill();x.lineWidth=10;x.strokeStyle=ROSSO;x.stroke();s('P',204,752,400,ROSSO,900)
 // insegna del tetto
 x.fillStyle='#fbfbf7';x.fillRect(420,540,590,240);x.strokeStyle=ROSSO;x.lineWidth=14;x.strokeRect(434,554,562,212);s('SCUOLA',715,612,104,BLU,900,540);s('GUIDA',715,706,104,ROSSO,900,540)
 x.fillStyle='#fbfbf7';x.fillRect(420,800,590,200)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return foglio={scritte:new T.MeshStandardMaterial({name:'livrea_scritte',map:t,alphaTest:.45,roughness:.35,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),luce:new T.MeshStandardMaterial({name:'livrea_insegna',map:t,roughness:.4,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.55}),nero:new T.MeshStandardMaterial({name:'livrea_nero',color:0x17181a,roughness:.6})}
}
/** triangoli della pelle dell'auto (dal centro in fuori) per posarci sopra le scritte: torna x(z,y) */
function pelle(s,re,[z0,z1],[y0,y1]){
 const L=[],M=new T.Matrix4(),v=[0,1,2].map(()=>new T.Vector3());s.maglie(re,o=>{const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count;M.multiplyMatrices(s.inv,o.matrixWorld)
  for(let i=0;i<n;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(P,I?I.getX(i+j):i+j).applyMatrix4(M);const [a,b,c]=v;if(Math.min(a.x,b.x,c.x)<.45||Math.max(a.z,b.z,c.z)<z0||Math.min(a.z,b.z,c.z)>z1||Math.max(a.y,b.y,c.y)<y0||Math.min(a.y,b.y,c.y)>y1)continue;L.push([a.z,a.y,a.x,b.z,b.y,b.x,c.z,c.y,c.x])}})
 return (z,y)=>{let m=0;for(const [az,ay,ax,bz,by,bx,cz,cy,cx] of L){const d=(by-cy)*(az-cz)+(cz-bz)*(ay-cy);if(Math.abs(d)<1e-9)continue;const p=((by-cy)*(z-cz)+(cz-bz)*(y-cy))/d,q=((cy-ay)*(z-cz)+(az-cz)*(y-cy))/d,r=1-p-q;if(p<-.002||q<-.002||r<-.002)continue;m=Math.max(m,p*ax+q*bx+r*cx)}return m}
}
/** scritta posata sulla pelle: riquadro z0…z1, y0…y1, pezzo di foglio [u0,v0,u1,v1] */
function adesivo(s,m,X,[z0,z1],[y0,y1],[u0,v0,u1,v1],n=10,k=6){
 const h=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)h.push(X(z0+(z1-z0)*i/n,y0+(y1-y0)*j/k));const buoni=h.filter(q=>q>0);if(!buoni.length)return;const medio=buoni.reduce((a,b)=>a+b,0)/buoni.length
 // dove cade in una fessura si tiene il valore dei vicini
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const q=j*(n+1)+i;if(h[q]>0)continue;const vic=[i&&h[q-1],i<n&&h[q+1],j&&h[q-n-1],j<k&&h[q+n+1]].filter(w=>w>0);h[q]=vic.length?vic.reduce((a,b)=>a+b,0)/vic.length:medio}
 for(const l of [-1,1]){const P=[],U=[],I=[];for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){const a=i/n,b=j/k;P.push(l*(h[j*(n+1)+i]+.004),y0+(y1-y0)*b,z0+(z1-z0)*a);U.push(l<0?u0+(u1-u0)*a:u1-(u1-u0)*a,v0+(v1-v0)*b)}
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(...(l<0?[a,b,c,b,d,c]:[a,c,b,b,c,d]))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();s.metti(m,g)}
}
/** ritaglio del foglio (in punti, 1024 di lato) sulle facce davanti e dietro di una scatola */
const ritaglia=(g,[a,b,c,d])=>{const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(a+(c-a)*U.getX(i))/1024,1-(d+(b-d)*U.getY(i))/1024);return g}
/** mette la livrea a un'auto presa in mano da rammendi.js (s = Sarto) */
export function livrea(s){
 const M=disegno()
 adesivo(s,M.scritte,pelle(s,/^vernice$/,[-.5,.42],[.4,.86]),[-.41,.29],[.46,.8],[0,1-512/1024,1,1])
 adesivo(s,M.scritte,pelle(s,/glass/i,[.5,.95],[.98,1.35]),[.56,.74],[1.03,1.23],[14/1024,1-946/1024,386/1024,1-534/1024],4,4)
 // insegna: base nera con due piedi, cassonetto bianco acceso
 const y=1.505,z=.1;s.metti(M.nero,new RoundedBoxGeometry(.5,.03,.13,2,.012),0,y+.012,z);s.metti(M.nero,new RoundedBoxGeometry(.4,.012,.18,2,.005),0,y-.004,z)
 s.metti(M.luce,ritaglia(new T.BoxGeometry(.56,.19,.09),[440,806,990,990]),0,y+.12,z)
 for(const l of [-1,1])s.metti(M.luce,ritaglia(new T.PlaneGeometry(.54,.172),[430,548,1000,772]),0,y+.12,z+l*.0462,0,l<0?Math.PI:0)
 for(const l of [-1,1])s.metti(M.nero,new RoundedBoxGeometry(.018,.2,.1,2,.006),l*.283,y+.12,z)
}
