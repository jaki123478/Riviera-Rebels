// Conti comuni ai luoghi nuovi: dalle misure locali (X lungo la strada, Z verso la strada) alle stanze, ai piani e alla città. Niente grafica.
import {edificio} from './livelli.js'
export const D=124,H=Math.PI/2,GR=Math.PI/180
/** un isolato intero: road/dir come per i negozi, z = centro */
export const lotto=(kind,road,dir,z,o)=>({kind,road,dir,z,sx:road*D,u:road*D+dir*D/2,gates:[],lamps:[],palms:[],plants:[],...o})
/** traduce posti e persone di una stanza con la facciata a Z=FR e il centro a X=xc. Versi: '+' guarda verso +X, '-' verso −X, 'P' la strada, 'F' il fondo; un numero sono gradi: 0 il fondo, 180 la strada, -90 verso +X */
export function metro(p,FR,xc=0){
 const s=p.dir,W=X=>s*(X-xc),V=f=>typeof f==='number'?Math.atan2(s*Math.cos(f*GR),s*Math.sin(f*GR)):f==='+'||f==='-'?((f==='+')===(s>0)?'+':'-'):f
 const M={
  k:(X,Z,o)=>({d:FR-Z,w:W(X),...o,...(o?.on?{on:[FR-o.on[1],W(o.on[0]),V(o.on[2])]}:{})}),
  /** persona: X, Z, verso, modello, quota del sedile (0 in piedi), quota del pavimento */
  q:(X,Z,f,m,sit=0,y=0)=>[FR-Z,W(X),V(f),m,sit,null,null,y],
  siedi:(X,Z,f,o={})=>{const {dx=0,dz=0,...r}=o;return M.k(X+dx,Z+dz,{act:'relax',label:'Siediti',...r,on:[X,Z,f]})},
  giro:(m,v,...t)=>({m,v,cosa:null,p:t.map(([X,Z,a,f])=>[FR-Z,W(X),a,f&&V(f)])}),
  banco:(X,Z,l)=>[FR-Z,W(X),l],
  /** la stanza da mettere in ROOMS */
  stanza:o=>({road:p.road,dir:p.dir,face:D/2-FR,fronte:FR,z:p.z+s*xc,hall:1,items:[],...o})}
 return M
}
/** registra piani [X0,X1,Z0,Z1,y,spessore] e rampe [X0,X1,Z0,Z1,yA,yB,'x'|'z'] (yA al lato X0 o Z0) di un edificio in coordinate locali */
export function quote(p,{box:[X0,X1,Z0,Z1],piani,rampe=[],soglia}){
 const s=p.dir,x=Z=>p.u-s*Z,z=X=>p.z+s*X,R=(a,b,c,d)=>{const q=[x(c),x(d)].sort((m,n)=>m-n),w=[z(a),z(b)].sort((m,n)=>m-n);return [...q,...w]},Q=y=>y+.28
 const [a,b,c,d]=R(X0,X1,Z0,Z1)
 return edificio({x0:a,x1:b,z0:c,z1:d,piani:piani.map(([X,Y,Z,W,y,sp=.5])=>[...R(X,Y,Z,W),Q(y),sp]),rampe:rampe.map(([X,Y,Z,W,ya,yb,as,n])=>{const asse=as==='x'?'z':'x',dritto=asse==='z'?s>0:s<0;return [...R(X,Y,Z,W),Q(dritto?ya:yb),Q(dritto?yb:ya),asse,n]}),soglia:[].concat(soglia).map(Q)})
}
/**
 * Un arredo già pronto (piante.js) dentro una stanza: persone, posti liberi per sedersi e ostacoli.
 * ruoli: ruolo -> modelli, a turno; seduti: [indice del posto, modello]; senza: posti che restano vuoti; y = quota del pavimento; lv = livello degli ostacoli;
 * via: [x,z] un punto libero vicino alla porta: tiene solo i posti dove si arriva davvero a piedi, partendo da lì
 * da: [x,z,gradi] dove si trova il suo zero e quanto è girato (0, 90 o -90)
 */
export function arredata(m,{INGOMBRI,SEDUTE,GENTE},{ruoli,seduti=[],senza=[],y=0,lv,via,da=[0,0,0]}){
 const dove=via?raggiunti(INGOMBRI,GENTE,via):(x,z,a)=>libero(INGOMBRI,x,z,a)
 const [x0,z0,g]=da,c=Math.round(Math.cos(g*GR)),s=Math.round(Math.sin(g*GR)),T=(x,z)=>[x0+x*c+z*s,z0-x*s+z*c],n={},prossimo=r=>{const l=[].concat(ruoli[r]||'male_adult_02');return l[(n[r]=(n[r]??-1)+1)%l.length]},occupati=new Set([...senza,...seduti.map(q=>q[0])])
 return {T,
  people:[...GENTE.map(([x,z,a,r])=>m.q(...T(x,z),a+g,prossimo(r),0,y)),...seduti.map(([i,modello])=>{const [x,z,a,h]=SEDUTE[i];return m.q(...T(x,z),a+g,modello,h,y)})],
  // ci si alza e ci si siede dal punto libero più vicino: davanti se c'è spazio, altrimenti di fianco o da dietro
  posti:SEDUTE.flatMap(([x,z,a,h],i)=>{if(occupati.has(i))return [];const qui=dove(x,z,a);if(!qui)return [];const [X,Z]=T(x,z),[u,v]=T(...qui);return [m.k(u,v,{act:'relax',label:'Siediti',on:[X,Z,a+g],alto:h,...(lv==null?{}:{lv})})]}),
  ostacoli(add){for(const [x,z,w,d] of INGOMBRI){const [X,Z]=T(x,z);add(X,Z,s?d:w,s?w:d,'foot',lv)}for(const [x,z] of GENTE){const [X,Z]=T(x,z);add(X,Z,.22,.22,'foot',lv)}}}
}
/** punto libero più vicino a una seduta rivolta di a gradi */
function libero(I,x,z,a){for(const r of [.45,.65,.85,1.05,1.3])for(const g of [0,50,-50,90,-90,140,-140,180]){const t=(a+g)*GR,u=x-Math.sin(t)*r,v=z-Math.cos(t)*r;if(!I.some(([X,Z,w,d])=>Math.abs(u-X)<w+.4&&Math.abs(v-Z)<d+.4))return [u,v]}return [x-Math.sin(a*GR)*.45,z-Math.cos(a*GR)*.45]}
/** punti dove si può stare in piedi arrivando da `via`; dà quello più vicino a una seduta, preferendo chi le sta davanti, o niente oltre 1,5 m */
function raggiunti(I,G,[a,b]){
 const P=.2,B=[...I,...G.map(([x,z])=>[x,z,.22,.22])],[x0,x1,z0,z1]=B.reduce(([p,q,r,s],[x,z,w,d])=>[Math.min(p,x-w),Math.max(q,x+w),Math.min(r,z-d),Math.max(s,z+d)],[a,a,b,b]),visti=new Set(),L=[],Q=[[a,b]]
 while(Q.length){const [x,z]=Q.pop(),k=Math.round((x-a)/P)+','+Math.round((z-b)/P);if(visti.has(k)||x<x0||x>x1||z<z0||z>z1||B.some(([X,Z,w,d])=>Math.abs(x-X)<w+.38&&Math.abs(z-Z)<d+.38))continue;visti.add(k);L.push([x,z]);Q.push([x+P,z],[x-P,z],[x,z+P],[x,z-P])}
 return (x,z,g)=>{let m=null,v=1.5;const s=-Math.sin(g*GR),c=-Math.cos(g*GR);for(const [u,w] of L){const e=u-x,f=w-z,r=Math.hypot(e,f);if(r>1.5)continue;const n=r+(e*s+f*c<-.1?.5:0);if(n<v){v=n;m=[u,w]}}return m}
}
/** ostacolo rotondo: quelli piccoli con tre rettangoli incrociati, quelli grandi con otto girati (scarto dal cerchio sotto il 2%) */
export const tondo=(add,x,z,r,chi,lv)=>{if(r>2)for(let i=0;i<8;i++)add(x,z,r,r*.199,chi,lv,i*Math.PI/8);else for(const a of [.38,.785,1.19])add(x,z,r*Math.sin(a),r*Math.cos(a),chi,lv)}
/** cambia gli angoli di un arredo: f(gradi,posto) per le sedute, g(gradi) per le persone (i moduli non girano tutti dallo stesso verso) */
export const girato=(d,f,g=f)=>({INGOMBRI:d.INGOMBRI,SEDUTE:d.SEDUTE.map(([x,z,a,h],i)=>[x,z,f(a,i),h]),GENTE:d.GENTE.map(([x,z,a,r],i)=>[x,z,g(a,i),r])})
