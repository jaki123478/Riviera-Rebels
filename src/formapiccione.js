// Forma del piccione torraiolo, lungo 33 cm e largo 66 ad ali aperte: due livree (grigio chiaro con le barre, grigio scuro) e snodi mossi dalla scheda video. Piedi a quota 0, guarda verso −z.
import {BufferGeometry,Float32BufferAttribute,Color} from 'three'
const {sin,cos,abs,PI,max,min,hypot,sign}=Math
/** snodi: anca, base del collo, testa, spalla, attacco della zampa [y,z] */
export const SNODI={anca:[.082,.014],collo:[.142,-.052],capo:[.226,-.1],spalla:.034,zampa:[.078,.012],coda:.095}
const CHIARO={petto:0x8b949d,corpo:0xa7afb6,ventre:0x949ca4,groppa:0xe3e5e5,ala:0xb3bac0,barra:0x1f2226,punta:0x5c636a,capo:0x55606b,collo:[0x4d7a68,0x74557f],coda:0x8a939b,fascia:0x25282d,sotto:0xd4d8da}
const SCURO={petto:0x3d444b,corpo:0x4b5259,ventre:0x434a51,groppa:0x565e66,ala:0x43494f,barra:0x111316,punta:0x24272b,capo:0x2f363d,collo:[0x2f5c4a,0x553a62],coda:0x3a4046,fascia:0x121417,sotto:0x7f868c}
/** geometria con gli attributi: color (chiaro), scura (scuro), parte e peso per gli snodi */
export function formaPiccione(){
 const p=[],c=[],d=[],q=[],I=[],C=new Color(),n0=()=>p.length/3
 const v=(x,y,z,f,parte,peso=0)=>{p.push(x,y,z);for(const [L,o] of [[CHIARO,c],[SCURO,d]]){const t=f(L);if(Array.isArray(t)){C.set(t[0]).lerp(new Color(t[1]),t[2])}else C.set(t);o.push(C.r,C.g,C.b)}q.push(parte,peso)}
 // tubo lungo una linea di centri [y,z,raggio in alto,raggio di lato]
 const tubo=(L,lati,parte,col,peso=()=>0,schiaccia=0)=>{const b=n0();L.forEach(([y,z,r,w],j)=>{const A=L[max(0,j-1)],B=L[min(L.length-1,j+1)],ty=B[0]-A[0],tz=B[1]-A[1],l=hypot(ty,tz)||1,ny=-tz/l,nz=ty/l;for(let k=0;k<lati;k++){const g=k/lati*2*PI,s=cos(g),e=s<0?1-schiaccia:1;v(w*sin(g),y+ny*r*s*e,z+nz*r*s*e,F=>col(F,s,j,g),parte,peso(j))}})
  for(let j=0;j<L.length-1;j++)for(let k=0;k<lati;k++){const a=b+j*lati+k,e=b+j*lati+(k+1)%lati;I.push(a,a+lati,e,e,a+lati,e+lati)}}
 // corpo: dal petto alla coda
 tubo([[.150,-.1,.006,.006],[.144,-.09,.030,.028],[.136,-.066,.047,.043],[.127,-.03,.056,.052],[.121,.01,.056,.053],[.118,.045,.047,.045],[.118,.078,.034,.034],[.119,.105,.02,.026],[.119,.125,.006,.018]],12,0,(F,s,j)=>j>5&&s>.2?F.groppa:s<-.45?F.ventre:j<3?F.petto:F.corpo)
 // collo con i riflessi verdi e viola, poi la testa
 const N=[[.128,-.04,.044,.041],[.152,-.066,.038,.036],[.176,-.084,.030,.028],[.199,-.095,.0245,.0225],[.216,-.1,.0215,.0195],[.232,-.105,.0215,.0195],[.246,-.112,.0185,.0178],[.2555,-.119,.0125,.0125],[.259,-.123,.003,.003]]
 tubo(N,12,1,(F,s,j,g)=>j<4?[F.collo[0],F.collo[1],max(0,min(1,(3-j)/3*.8+.25*sin(g*2+j)))]:F.capo,j=>j>3?1:j/4)
 // becco con la cera bianca, occhi arancio con la pupilla
 tubo([[.2385,-.118,.0068,.0068],[.2365,-.130,.0062,.0055],[.2335,-.141,.0038,.0034],[.2295,-.1495,.0012,.0012]],7,1,(F,s,j)=>j===1&&s>.2?0xd9d6cf:0x2b2a2c,()=>1)
 for(const s of [-1,1])for(const [r,x,t] of [[.0046,.0178,0xd4631c],[.0025,.0212,0x0b0b0c]]){const b=n0(),y=.2405,z=-.1155;v(s*(x+r*.45),y,z,()=>t,1,1);for(let k=0;k<7;k++)v(s*x,y+r*cos(k/7*2*PI),z+r*sin(k/7*2*PI),()=>t,1,1);for(let k=0;k<7;k++){const a=b+1+k,e=b+1+(k+1)%7;s>0?I.push(b,a,e):I.push(b,e,a)}}
 // ali chiuse sui fianchi, con le due barre nere; le punte si incrociano sopra la coda
 for(const s of [-1,1]){const Z=[-.066,-.052,-.03,-.005,.02,.036,.044,.056,.064,.07,.08,.088,.1,.125,.152,.172],b=n0(),K=6
  Z.forEach((z,j)=>{const u=j/(Z.length-1),t=(z+.066)/.238,alt=.049*Math.sqrt(max(0,sin(PI*min(1,.06+t*.9))))*(1-.35*t),cx=.0545*Math.sqrt(max(.02,1-((z+.004)/.19)**2))-.034*max(0,t-.6)/.4,cy=.137-.012*t
   for(let k=0;k<K;k++){const e=k/(K-1)*2-1,barra=(z>.035&&z<.05||z>.063&&z<.082)&&e<.55;v(s*(cx+.0065*(1-e*e)-.02*max(0,e)**2),cy+alt*e*.86,z+(1-e)*.008,F=>barra?F.barra:z>.095?F.punta:F.ala,3)}})
  for(let j=0;j<Z.length-1;j++)for(let k=0;k<K-1;k++){const a=b+j*K+k;s>0?I.push(a,a+1,a+K,a+1,a+K+1,a+K):I.push(a,a+K,a+1,a+1,a+K,a+K+1)}}
 // ali aperte: braccio e mano, remiganti con la punta a dita
 for(const s of [-1,1]){const S=[[.03,-.066,.062],[.075,-.086,.066],[.12,-.098,.06],[.165,-.098,.056],[.21,-.08,.058],[.25,-.054,.064],[.29,-.022,.074],[.325,.018,.082]],b=n0(),V=[0,.12,.45,.6,.68,.8,.9,1]
  S.forEach(([x,a,e],j)=>V.forEach((k,h)=>{const dito=j>3&&h===7?(j%2?.012:-.004):0;v(s*x,.146+.010*sin(PI*min(1,k*1.5))*(1-j*.09)-.004*k,a+(e-a)*k+dito,F=>j<5&&(h===3||h===5)?F.barra:j>5||h>5?F.punta:F.ala,2)}))
  for(let j=0;j<S.length-1;j++)for(let k=0;k<V.length-1;k++){const a=b+j*V.length+k,L=V.length;s>0?I.push(a,a+1,a+L,a+1,a+L+1,a+L):I.push(a,a+L,a+1,a+1,a+L,a+L+1)}}
 // coda a ventaglio con la fascia scura in fondo
 {const b=n0(),Z=[.085,.15,.186,.2,.214];Z.forEach((z,j)=>{for(let k=0;k<7;k++){const e=k/3-1;v(e*(.016+.018*j/4),.121-.004*abs(e)-.012*j/4,z-(j===4?.006*e*e:0),F=>j===0?F.groppa:j>2?F.fascia:F.coda,6)}});for(let j=0;j<4;j++)for(let k=0;k<6;k++){const a=b+j*7+k;I.push(a,a+7,a+1,a+1,a+7,a+8)}}
 // zampe rosse: tibia, tarso e quattro dita
 for(const [s,parte] of [[-1,4],[1,5]]){const x=s*.019,R=()=>0xb8473f
  const asta=(A,B,r)=>{const b=n0();for(const [P] of [[A],[B]])for(let k=0;k<5;k++){const g=k/5*2*PI;v(P[0]+r*cos(g),P[1]+(abs(A[1]-B[1])<.01?r*sin(g):0),P[2]+(abs(A[1]-B[1])<.01?0:r*sin(g)),R,parte)}for(let k=0;k<5;k++){const a=b+k,e=b+(k+1)%5;I.push(a,e,a+5,e,e+5,a+5)}}
  asta([x,.088,.012],[x,.046,.02],.0062);asta([x,.048,.02],[x,.005,.006],.0036)
  for(const [dx,dz] of [[0,-.031],[.013,-.025],[-.013,-.025],[0,.016]])asta([x,.0042,.006],[x+dx,.0026,.006+dz],.003)}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('color',new Float32BufferAttribute(c,3));g.setAttribute('scura',new Float32BufferAttribute(d,3));g.setAttribute('snodo',new Float32BufferAttribute(q,2));g.setIndex(I);g.computeVertexNormals();return g
}
/** le stesse mosse della scheda video, in numeri: P=[x,y,z], b = stato del piccione */
export function piega([x,y,z],parte,peso,b){
 const gira=(J,a)=>{const s=sin(a),c=cos(a),dy=y-J[0],dz=z-J[1];y=J[0]+dy*c+dz*s;z=J[1]-dy*s+dz*c}
 if(parte===1){if(peso>.9){const s=sin(b.yaw),c=cos(b.yaw),dz=z-SNODI.capo[1],dx=x;x=dx*c-dz*s;z=SNODI.capo[1]+dx*s+dz*c;gira(SNODI.capo,b.capo)}gira(SNODI.collo,b.collo*min(1,peso*2));z-=b.avanti*peso}
 if(parte===2){const k=sign(x),u=max(0,abs(x)-SNODI.spalla)*b.apri,o=max(0,u-.13);x=k*(min(abs(x),SNODI.spalla)+u*cos(b.ala)-o*.3*b.ala*b.ala);y+=u*sin(b.ala)+o*sin(b.ala*.8)*.8;y=.13+(y-.13)*(b.apri>.02?1:0);z=.01+(z-.01)*(.4+.6*b.apri)}
 if(parte===3){const k=1-.55*b.apri;x*=k;y=.125+(y-.125)*k;z=.01+(z-.01)*k}
 if(parte===6){const f=max(0,z-SNODI.coda);x*=1+b.coda*f*22;y-=b.coda*f*.35}
 if(parte===4||parte===5){gira(SNODI.zampa,(parte===4?1:-1)*-.55*b.gambaS*(1-b.gambe)-1.25*b.gambe);if(b.gambe>0){y=SNODI.zampa[0]+(y-SNODI.zampa[0])*(1-.45*b.gambe);z=SNODI.zampa[1]+(z-SNODI.zampa[1])*(1-.45*b.gambe)}}
 else gira(SNODI.anca,b.corpo)
 return [x,y,z]
}
/** la punta del becco nella forma ferma */
export const BECCO=[0,.2295,-.1495]
const f=x=>x.toFixed(4)
/** testo per il programma dei vertici: funzione piega(P, vera) con vera=1 per i punti e 0 per le normali */
export const GLSL=`attribute vec3 scura;attribute vec2 snodo;attribute vec4 mossaA;attribute vec4 mossaB;attribute vec4 mossaC;
vec3 giraX(vec3 P,vec2 J,float a,float k){float s=sin(a),c=cos(a);vec2 d=P.yz-J*k;return vec3(P.x,J.x*k+d.x*c+d.y*s,J.y*k-d.x*s+d.y*c);}
vec3 piega(vec3 P,float k){
 float apri=mossaA.x,ala=mossaA.y,parte=snodo.x,peso=snodo.y;
 if(parte==1.){if(peso>.9){float s=sin(mossaC.y),c=cos(mossaC.y),z=P.z-(${f(SNODI.capo[1])})*k;P=vec3(P.x*c-z*s,P.y,(${f(SNODI.capo[1])})*k+P.x*s+z*c);P=giraX(P,vec2(${f(SNODI.capo[0])},${f(SNODI.capo[1])}),mossaB.w,k);}P=giraX(P,vec2(${f(SNODI.collo[0])},${f(SNODI.collo[1])}),mossaA.w*min(1.,peso*2.),k);P.z-=mossaC.x*peso*k;}
 else if(parte==2.){float q=sign(position.x);if(k>.5){float u=max(0.,abs(P.x)-${f(SNODI.spalla)})*apri,o=max(0.,u-.13);P.x=q*(min(abs(P.x),${f(SNODI.spalla)})+u*cos(ala)-o*.3*ala*ala);P.y+=u*sin(ala)+o*sin(ala*.8)*.8;P.y=.13+(P.y-.13)*step(.02,apri);P.z=.01+(P.z-.01)*(.4+.6*apri);}else{float s=sin(ala),c=cos(ala);P=vec3(P.x*c-q*P.y*s,P.y*c+q*P.x*s,P.z);}}
 else if(parte==3.&&k>.5){float q=1.-.55*apri;P=vec3(P.x*q,.125+(P.y-.125)*q,.01+(P.z-.01)*q);}
 else if(parte==6.&&k>.5){float d=max(0.,P.z-${f(SNODI.coda)});P.x*=1.+mossaB.z*d*22.;P.y-=mossaB.z*d*.35;}
 if(parte==4.||parte==5.){P=giraX(P,vec2(${f(SNODI.zampa[0])},${f(SNODI.zampa[1])}),(parte==4.?1.:-1.)*-.55*mossaB.x*(1.-mossaC.w)-1.25*mossaC.w,k);if(k>.5)P.yz=vec2(${f(SNODI.zampa[0])},${f(SNODI.zampa[1])})+(P.yz-vec2(${f(SNODI.zampa[0])},${f(SNODI.zampa[1])}))*(1.-.45*mossaC.w);}
 else P=giraX(P,vec2(${f(SNODI.anca[0])},${f(SNODI.anca[1])}),mossaA.z,k);
 return P;
}
`
