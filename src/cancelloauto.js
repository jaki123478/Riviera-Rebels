// Cancello scorrevole automatico: si apre quando arrivi, aspetta che il varco sia libero, poi si richiude lampeggiando. Il movimento è di GLM (movimenti/cancello.js), regole e montaggio di Claude.
import * as T from 'three'
import {cancello} from './movimenti/cancello.js'
import {mobili} from './solid.js'
const {sin,cos,abs,hypot,min}=Math
/** misure nel lotto: centro del varco, linea del cancello, quanto scorre, mezza lunghezza; tempi in secondi */
export const CANCELLO={x:-11,z:42.12,corsa:10.64,mezza:5.05,attesa:4,passo:1.7}
export const crea=()=>({t:0,via:99,aperto:0,luce:0})
/** un passo del cancello: `chiamato` se c'è qualcuno davanti o in mezzo. aperto va da 0 a 1 */
export function passoCancello(s,dt,chiamato){
 s.via=chiamato?0:s.via+dt
 // se torni mentre si chiude riparte da dov'è: apertura e chiusura hanno la stessa curva
 if(chiamato&&s.t>16)s.t=1+5*(1-(min(21,s.t)-16)/5)
 if(chiamato&&s.t===0)s.t=.6
 else if(s.t>0)s.t+=dt*(s.t<7?CANCELLO.passo:1)
 if(s.t>7&&s.t<16)s.t=s.via>CANCELLO.attesa?16:7
 if(s.t>=21)s.t=0
 const q=cancello(s.t);s.aperto=q.aperto/4;s.luce=q.luce;return s
}
/** vero se in (x,z) città c'è qualcuno per cui il cancello del lotto p deve stare aperto; con l'auto si apre anche da più lontano se ci vai incontro */
export function aspetta(p,x,z,auto,a=0,v=0){
 const Z=(p.u-x)*p.dir,X=(z-p.z)*p.dir,dx=abs(X-CANCELLO.x),dz=Z-CANCELLO.z
 if(auto?dx<8.5&&dz>-17&&dz<12:dx<6.5&&abs(dz)<6.5)return true
 if(!auto||abs(v)<3)return false
 const gx=p.u-p.dir*CANCELLO.z-x,gz=p.z+p.dir*CANCELLO.x-z,d=hypot(gx,gz);return d<34&&(gx*sin(a)-gz*cos(a))*Math.sign(v)/d>.84
}
/** chi può far aprire: tu a piedi, la tua auto, le pattuglie che ti cercano, gli amici in rete */
export function chiama(sim,p){
 if(!sim)return false
 if(aspetta(p,sim.x,sim.z,!sim.parked,sim.a,sim.v)||sim.parked&&aspetta(p,sim.parked.x,sim.parked.z,true))return true
 for(const c of sim.cops||[])if(c.active&&aspetta(p,c.x,c.z,true,c.a,c.v))return true
 for(const o of sim.share?.players||[])if(o.px!=null&&aspetta(p,o.px,o.pz,true))return true
 return false
}
/** disegna il cancello nel lotto p e lo muove: K è il posatore di luogo.js, M {ferro,bronzo}, alto = quota del marciapiede */
export function cancelloAuto(K,p,M,{yard,bx,cy,std,alto}){
 const B=yard(),g=new T.Group(),{mezza:h}=CANCELLO,P=(m,q,x,y)=>B.put('a',m,q,x,y,0)
 for(const y of [.18,1.12,2.35])P(M.ferro,bx(h*2-.05,.13,.14),0,y)
 for(let i=0;i<=57;i++)P(M.ferro,bx(.068,2.25,.115),-4.97+i*9.94/57,1.26)
 for(const x of [-4.97,4.97])P(M.bronzo,bx(.16,2.43,.17),x,1.23)
 // ruote sulla rotaia
 for(const x of [-4,4])P(M.bronzo,cy(.06,.06,.05,16).rotateX(Math.PI/2),x,.075)
 for(const [,u] of B.close(1)){u.castShadow=u.receiveShadow=true;g.add(u)}
 g.position.set(CANCELLO.x,alto,CANCELLO.z);K.vivo(g,'mobili')
 // rotaia a terra e lampeggiante sul pilastro
 K.e(M.ferro,bx(21.2,.022,.07),-16.2,.026,CANCELLO.z)
 K.e(M.ferro,bx(.17,.07,.17),-5.52,3.11,42.91)
 const lampo=std(0xd9860f,.25,.05,{emissive:0xff9a1a,emissiveIntensity:0}),cupola=new T.Mesh(cy(.05,.07,.13,18),lampo);cupola.position.set(-5.52,alto+3.21,42.91);K.vivo(cupola,'mobili')
 const muro={x:p.u-p.dir*CANCELLO.z,z:0,hw:.1,hl:h,a:0,m:1e9,vx:0,vz:0,w:0,mat:'ringhiera'},s=crea();mobili.push(muro);let era=0
 const posa=()=>{const X=CANCELLO.x-CANCELLO.corsa*s.aperto;g.position.x=X;muro.z=p.z+p.dir*X;lampo.emissiveIntensity=s.luce*5};posa()
 K.passo((time,dt,d,sim)=>{passoCancello(s,min(.1,dt),chiama(sim,p));posa()
  // colpo di ferro a fine corsa, solo se sei lì vicino
  const fine=s.aperto===1?1:s.aperto===0?-1:0;if(fine&&era===0&&sim&&d<70)sim.fx?.('ferro');era=fine})
}
