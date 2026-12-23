// Conti comuni ai luoghi nuovi: dalle misure locali (X lungo la strada, Z verso la strada) alle stanze, ai piani e alla città. Niente grafica.
import {edificio} from './livelli.js'
export const D=124,H=Math.PI/2
/** un isolato intero: road/dir come per i negozi, z = centro */
export const lotto=(kind,road,dir,z,o)=>({kind,road,dir,z,sx:road*D,u:road*D+dir*D/2,gates:[],lamps:[],palms:[],plants:[],...o})
/** traduce posti e persone di una stanza con la facciata a Z=FR e il centro a X=xc. Versi: '+' guarda verso +X, '-' verso −X, 'P' la strada, 'F' il fondo */
export function metro(p,FR,xc=0){
 const s=p.dir,W=X=>s*(X-xc),V=f=>f==='+'||f==='-'?((f==='+')===(s>0)?'+':'-'):f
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
 return edificio({x0:a,x1:b,z0:c,z1:d,piani:piani.map(([X,Y,Z,W,y,sp=.5])=>[...R(X,Y,Z,W),Q(y),sp]),rampe:rampe.map(([X,Y,Z,W,ya,yb,as])=>{const asse=as==='x'?'z':'x',dritto=asse==='z'?s>0:s<0;return [...R(X,Y,Z,W),Q(dritto?ya:yb),Q(dritto?yb:ya),asse]}),soglia:[].concat(soglia).map(Q)})
}
