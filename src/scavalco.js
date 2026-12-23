// Scavalcare cancelli, recinzioni e muretti a piedi: dove si può, da che parte si scende e il movimento del corpo.
// L'altezza vera di quello che si ha davanti la misura misura.js sul modello che si vede; qui restano solo regole e tempi.
import {near,ground} from './solid.js'
import {footAllowed} from './town.js'
import {piede,trovaEdificio,superficie} from './livelli.js'
/** misura.fn(x,z,nx,nz,mezzaLarghezza,mezzoSpessore,quota) → {h, sopra} altezza da terra di quello che sta lì e quota della prima cosa che gli sta sopra */
export const misura={fn:null}
/** altezze entro cui si scavalca, in metri: sotto non serve, sopra non ci si arriva */
export const LIMITI={min:.5,max:2.75,basso:1.25}
export const BACINO=.93
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),e=(k,a,b)=>{k=clamp((k-a)/(b-a),0,1);return k*k*(3-2*k)},mix=(a,b,k)=>a+(b-a)*k
const altezze=new WeakMap()
/** quello che si può scavalcare davanti a chi cammina, con il punto dove si scende; null se non c'è */
export function davanti(s){
 if(!misura.fn||!s.parked||s.inside>=0||s.nuoto||s.act||s.jail||s.scavalca||s.dead>0)return null
 const fx=Math.sin(s.a),fz=-Math.cos(s.a),y=piede.y??ground(s.x,s.z);let m=null
 for(const o of near(s.x+fx*.45,s.z+fz*.45,.7,'foot')){
  if(o.prop||o.mat==='albero'||o.mat==='palo'||o.mat==='veicolo')continue
  const ca=Math.cos(o.a||0),sa=Math.sin(o.a||0),dx=s.x-o.x,dz=s.z-o.z,u=dx*ca+dz*sa,v=dx*sa-dz*ca
  for(const [p,q,hp,hq,nx,nz] of [[u,v,o.hw,o.hl,ca,sa],[v,u,o.hl,o.hw,sa,-ca]]){
   const d=Math.abs(p)-hp,k=p>0?-1:1,X=nx*k,Z=nz*k
   if(d<-.05||d>.8||hp>.75||hq<.4||Math.abs(q)>hq+.1||X*fx+Z*fz<.62||m&&d>m.d)continue
   m={d:Math.max(d,0),o,nx:X,nz:Z,lato:q}
  }
 }
 if(!m)return null
 // si scende nel primo punto libero dall'altra parte
 let t=m.d+.42;const libero=t=>{const x=s.x+m.nx*t,z=s.z+m.nz*t;return footAllowed(x,z)&&!near(x,z,.3,'foot').length}
 while(t<m.d+2&&!libero(t))t+=.12
 if(t>=m.d+2)return null
 const largo=t-.42-m.d+.06,x1=s.x+m.nx*t,z1=s.z+m.nz*t,ed=trovaEdificio(x1,z1),y1=ed?superficie(ed,x1,z1,y):ground(x1,z1)
 if(Math.abs(y1-y)>1.4)return null
 const c=m.d+Math.max(.03,(largo-.06)/2),cx=s.x+m.nx*c,cz=s.z+m.nz*c,sp=clamp(largo/2,.04,.8)
 let note=altezze.get(m.o);if(!note)altezze.set(m.o,note=new Map());const id=Math.round(m.lato*2.5)+(m.nx+m.nz>0?'a':'b')
 // un posto appena entrato in vista può non avere ancora il suo cancello: se l'altezza non torna si rimisura dopo un secondo, al massimo sei volte
 let nota=note.get(id);if(!nota||nota.h<LIMITI.min&&nota.volte<6&&s.time-nota.t>1)note.set(id,nota={...(misura.fn(cx,cz,m.nx,m.nz,.3,sp,y)||{h:0,sopra:99}),t:s.time,volte:(nota?.volte||0)+1})
 const {h,sopra}=nota
 if(h<LIMITI.min||h>LIMITI.max||sopra-h<1.15||sopra<4.6)return null
 m.o.basso=true // la visuale passa sopra: chi è appena sceso non se la trova addosso
 return {cx,cz,nx:m.nx,nz:m.nz,sp,h,y0:y,y1,d0:c,d1:t-c,x1,z1}
}
/** comincia a scavalcare; falso se davanti non c'è niente */
export function scavalca(s,q=davanti(s)){
 if(!q)return false
 const corre=(s.walk||0)>3.2
 s.scavalca={...q,k:0,corre,T:q.h<LIMITI.basso?(corre?.74:1):1.75+.75*(q.h-LIMITI.basso),a0:s.a,a:Math.atan2(q.nx,-q.nz),v:s.walk||0,y:q.y0,suoni:0}
 s.armed=0;s.heldJump=true;return true
}
/** a ogni passo della simulazione; vero finché si sta scavalcando */
export function passoScavalco(s,dt,i={}){
 let q=s.scavalca
 if(!q){if(!(i.drift&&!s.heldJump&&!s.jump&&s.parked&&!s.nuoto)||!scavalca(s))return false;q=s.scavalca}
 s.heldJump=!!i.drift
 if(s.jail||s.act||s.dead>0||!s.parked){s.scavalca=null;return false}
 q.k=Math.min(1,q.k+dt/q.T);const t=traccia(q.k,q),d=((q.a-q.a0+Math.PI)%6.28318+6.28318)%6.28318-Math.PI
 s.a=q.a0+d*e(q.k,0,.14);s.x=q.cx+q.nx*t.s;s.z=q.cz+q.nz*t.s;q.y=q.y0+t.y-BACINO;s.jump=s.up=0
 s.walk=0;for(const [n,k,f] of q.h<LIMITI.basso?[[1,.22,'ferro'],[2,.8,'atterra']]:[[1,.14,'ferro'],[2,.33,'ferro'],[3,.55,'ferro'],[4,.84,'atterra']])if(q.k>=k&&q.suoni<n){q.suoni=n;s.fx?.(f)}
 if(q.k>=1){s.x=q.x1;s.z=q.z1;s.a=q.a;if(piede.y!=null||trovaEdificio(s.x,s.z)){piede.y=q.y1;piede.x=s.x;piede.z=s.z}s.scavalca=null;const v=q.corre?q.v:0;s.mx=q.nx*v;s.mz=q.nz*v;s.walk=v}
 return true
}
/**
 * Il corpo al momento k (0..1). Coordinate rispetto al cancello: s = lungo il passaggio (negativo prima, positivo dopo), y = da terra, l = a destra.
 * {s,y} bacino, piega e rollio in radianti, mani e piedi [sinistra,destra] = [s,y,l,peso]
 */
export function traccia(k,{h,sp,d0,d1,y0=0,y1=0}){
 const dy=y1-y0,arco=q=>Math.sin(Math.PI*clamp(q,0,1))
 if(h<LIMITI.basso){
  // appoggia la mano sinistra e passa di fianco con le gambe raccolte
  const p=mix(k,e(k,0,1),.55),s=mix(-d0,d1,p),b=arco((k-.1)/.74),y=BACINO+dy*e(k,.45,.85)+(Math.max(h+.34,BACINO+.12)-BACINO)*b**.8-.17*arco((k-.76)/.24)
  const piede=(a,z,o)=>{const u=e(k,a,z),r=arco(u);return [mix(-d0+.04*o,d1+.1*o,u),.09+dy*u+(h+.1)*r**.75,o*.11+(o>0?.4:.62)*r,1]}
  return {s,y,piega:.6*b+.3*arco((k-.74)/.26),rollio:.42*b,mani:[[0,h+.03,-.26,e(k,.1,.24)*(1-e(k,.62,.78))],[s+.25,y+.25,.55,.55*b]],piedi:[piede(.2,.82,-1),piede(.1,.72,1)]}
 }
 const a=-(sp+.27),z=sp+.3,su=Math.max(0,h-1.9)
 const s=k<.44?mix(-d0,a,e(k,0,.13)):k<.68?mix(a,z,e(k,.42,.68)):mix(z,d1,e(k,.66,.9))
 // salto per arrivare in cima, trazione, bacino sopra il cancello, discesa e molleggio sulle ginocchia
 let y=BACINO-.12*arco((k-.02)/.12)+(su+.12)*e(k,.1,.2)+(h+.02-BACINO-su-.12)*e(k,.19,.44)+.27*e(k,.42,.54)-.12*e(k,.57,.67)
 const giu=clamp((k-.66)/.18,0,1);y=mix(y,.7+dy,giu*giu);if(k>.84)y=mix(.7,BACINO,e(k,.85,1))+dy
 const passo=(k0,k1,A,B,alto,l0,l1)=>{const u=e(k,k0,k1),r=arco(u);return [mix(A[0],B[0],u),mix(A[1],B[1],u)+alto*r,mix(l0,l1,u)+.1*r*Math.sign(l0),1]}
 const terra=.09,f=-(sp+.15),A0=[-d0+.02,terra]
 const cade=o=>{const P=[mix(z+.05,d1+.1*o,e(k,.68,.85)),Math.max(terra+dy,y-.84),o*.13,1];return P}
 // piedi: due appoggi sul cancello, poi il destro passa sopra, il sinistro lo segue
 const D=k<.3?passo(.13,.21,A0,[f,h*.24],.06,.12,.13):k<.42?passo(.3,.39,[f,h*.24],[f,h*.6],.05,.13,.14):k<.66?passo(.42,.62,[f,h*.6],[z+.05,mix(h-.55,Math.max(terra+dy,y-.84),e(k,.59,.66))],.62+.12*h/2,.14,.13):cade(1)
 const S=k<.46?passo(.2,.3,A0,[f,h*.42],.07,-.12,-.13):k<.72?passo(.5,.7,[f,h*.42],[z+.05,Math.max(terra+dy,y-.84)],.66+.16*h/2,-.13,-.13):cade(-1)
 const m=e(k,.05,.14)
 return {s,y,piega:.12*e(k,.12,.2)+.42*e(k,.3,.44)+.5*e(k,.42,.54)-.72*e(k,.58,.74)+.22*arco((k-.76)/.24)-.32*e(k,.84,.98),rollio:.2*arco((k-.42)/.28),mani:[[0,h+.03,-.27,m*(1-e(k,.68,.77))],[0,h+.03,.27,m*(1-e(k,.6,.7))]],piedi:[S,D]}
}
