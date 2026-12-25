// Traghetto della Riviera: orario e viaggio. Tabella di marcia di Qwen (movimenti/traghetto.js), nave di Astra (dola_traghetto.js). Si sale a piedi o con l'auto, in viaggio si passeggia sul ponte scoperto.
import {statoTraghetto} from './movimenti/traghetto.js'
import {PORTI,ROTTA,NAVE,TESTA,corsia,piega} from './porti.js'
import {piede} from './livelli.js'
import {giocata} from './casino.js'
export const BIGLIETTO=8,BIGLIETTOAUTO=20,SOSTA=40,PONTE=11.56,GARAGE=1.92
const D=ROTTA.s-ROTTA.n,TA=50,CORSA=2*TA+(D-400)/8,CICLO=2*(SOSTA+CORSA),o={}
/** la nave adesso: x, z del centro, giro (rad), velocità lungo la rotta con segno, ferma = molo o −1, prossimo molo, secondi che mancano */
export const nave={t:12,x:ROTTA.x,z:ROTTA.n,giro:0,v:0,ferma:0,prossimo:1,manca:0,rampa:0,dentro:0,rollio:0,becco:0,su:0,onda:0,chi:null}
export function stato(t,n={}){
 const q=statoTraghetto(t,D),u=((t%CICLO)+CICLO)%CICLO,m=u%(SOSTA+CORSA),B=u>=SOSTA+CORSA;n.z=ROTTA.n+Math.min(D,Math.max(0,q.x));n.x=corsia(n.z);n.giro=piega(n.z);n.v=B?-q.v:q.v
 n.ferma=m<SOSTA?+B:-1;n.prossimo=m<SOSTA?+!B:+!B;n.manca=m<SOSTA?SOSTA-m:SOSTA+CORSA-m;n.dentro=m<SOSTA?m:-1;n.rampa=q.rampa/1.35;n.rollio=q.rollio*.5;n.becco=q.beccheggio*.4;n.su=q.su*.35;n.onda=q.onda;return n
}
/** quanto manca perché la nave sia al molo i */
export function arrivo(i,t=nave.t){stato(t,o);if(o.ferma===i&&o.manca>9)return 0;let q=t;for(let k=0;k<5;k++){q+=o.manca+.02;stato(q,o);if(o.ferma===i)return q-t}return q-t}
/** molo dove si trova chi gioca (sul piazzale in testa), −1 altrove */
export const alMolo=s=>s.x>TESTA.x0&&s.x<TESTA.x1?PORTI.findIndex(p=>s.z>p.z0&&s.z<p.z1):-1
/** l'orologio della nave: in rete è di tutti; da soli, se al molo si aspetta tanto, si accorcia l'attesa */
export function muovi(dt,s,condiviso){
 if(condiviso!=null)nave.t=condiviso
 else{let k=1;if(s&&!nave.chi){const i=alMolo(s);if(i>=0){const m=arrivo(i);k=m>24?1+9*Math.min(1,(m-24)/12):1}}nave.t+=dt*k}
 return stato(nave.t,nave)
}
const pronta=i=>nave.ferma===i&&nave.rampa>.9&&nave.manca>7
/** punto d'azione alla sbarra, a piedi o al volante */
export function postoNave(s){
 const i=alMolo(s);if(i<0)return null;const p=PORTI[i],d=(p.bordo-s.z)*p.v,auto=!s.parked;if(Math.abs(s.x-ROTTA.x)>5.4||d>(auto?9:4.4))return null
 const altro=PORTI[1-i].nome,q={act:'nave',i,auto,x:s.x,z:s.z,costo:auto?BIGLIETTOAUTO:BIGLIETTO};if(pronta(i))return {...q,label:(auto?'Imbarca l’auto per il ':'Imbarcati per il ')+altro+' · '+q.costo+' CR'}
 const m=Math.ceil(arrivo(i));return {...q,aspetta:1,label:m<1?'Il traghetto sta per accostare o ripartire':'Il traghetto arriva tra '+(m>59?Math.floor(m/60)+' min '+m%60:m)+' s'}
}
/** ingombri del ponte scoperto [x0,x1,z0,z1,alto] nel riferimento della nave (simmetrici) */
const PIENI=[[3.25,7,-21.6,-12.5],[1.8,3.75,-16.5,-12.5],[0,2.3,-12.4,-4.5,1],[2.8,7,-6.4,.55],[3.3,7,.6,9.7],[1.25,3.3,4.8,8.5],[0,5.3,10.6,21,1]]
const ALTI=PIENI.filter(p=>p[4]),dentro=(L,x,z,r)=>{x=Math.abs(x);return L.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r)}
export const libero=(x,z,r=.27)=>Math.abs(x)<5.95-r&&z>-21.7+r&&z<19.2-r&&!dentro(PIENI,x,z,r)
/** punto della nave in coordinate di città */
export const mondo=(x,z,n=nave)=>{const c=Math.cos(n.giro),s=Math.sin(n.giro);return [n.x+x*c+z*s,n.z-x*s+z*c]}
export const alPonte=()=>NAVE.sotto+PONTE+nave.su
/** si sale: da qui comanda il viaggio finché non si scende a un molo */
export function sali(s,i,{auto=false,nap=()=>{},dopo=()=>{},dillo=()=>{},rete=false}={}){
 if(!pronta(i))return null
 let fine=false,visto=i,detto=0;giocata.chi=s;s.armed=0;nap();if(!rete&&nave.manca>12)nave.t+=nave.manca-12
 if(auto){s.parked={x:s.x,z:s.z,a:s.a,v:0,turn:0,vx:0,boost:false,drift:false};s.v=0;s.vx=0}
 const vista={cam:[0,0,0],aim:[0,0,0],io:1,mira:1},verso=i?-1:1
 const giu=k=>{if(fine)return;fine=true;nap();if(s.act===act)s.act=null;nave.chi=null;if(giocata.vista===vista)giocata.vista=giocata.occhio=null;const p=PORTI[k];s.tilt=0;s.walk=0
  if(auto){Object.assign(s,{x:66,z:p.asse,a:-Math.PI/2,v:0,turn:0,vx:0,boost:false,drift:false});s.parked=null;s.look=s.a}else{s.x=ROTTA.x;s.z=p.bordo-p.v*2.4;s.a=s.look=p.v>0?0:Math.PI}
  Object.assign(piede,{x:s.x,z:s.z,y:null,lv:0});dopo(k,i,auto)}
 const posa=()=>{
  const [x,z]=mondo(act.px,act.pz),y=alPonte();act.x=s.x=x;act.z=s.z=z;act.quota=y;if(auto){const [X,Z]=mondo(0,2);s.parked.x=X;s.parked.z=Z;s.parked.a=verso>0?Math.PI-nave.giro:-nave.giro}
  // telecamera dietro le spalle, senza entrare nel fumaiolo o in plancia
  const l=s.look,sx=Math.sin(l),sz=-Math.cos(l),c=Math.cos(nave.giro),g=Math.sin(nave.giro);let r=.5;for(;r<3.05;r+=.15){const X=-sx*r,Z=-sz*r;if(dentro(ALTI,act.px+X*c-Z*g,act.pz+X*g+Z*c,.3))break}
  r=act.r+=(Math.min(3.05,r)-act.r)*.2;vista.cam=[x-sx*r,y+Math.min(4,Math.max(.5,1.68+(s.tilt||0))),z-sz*r];vista.aim=[x,y+1.18,z];giocata.vista=vista;giocata.occhio=vista.cam}
 const act=s.act=nave.chi={kind:'gesto',nave:1,auto,x:s.x,z:s.z,a:verso>0?Math.PI:0,y:0,siede:0,t:0,v:0,gesto:null,px:0,pz:-1.6,quota:0,r:3,cmd:{},
  ferma(){if(act.t<1)return;if(nave.ferma>=0&&nave.rampa>.6)giu(nave.ferma);else if(act.t>detto){detto=act.t+4;dillo('IN NAVIGAZIONE · '+PORTI[nave.prossimo].nome.toUpperCase()+' TRA '+Math.ceil(nave.ferma>=0?nave.manca+CORSA:nave.manca)+' S')}},
  passo(dt){act.t+=dt;muovi(dt,s,rete?Date.now()/1000:null)
   const q=act.cmd,f=q.forward||0,l=q.side||0,n=Math.min(1,Math.hypot(f,l)),k=(q.boost||q.run||q.gas?3.3:1.75)*n;act.v+=((n>.12?k:0)-act.v)*Math.min(1,dt*9)
   if(n>.12){const w=s.look+Math.atan2(l,f),d=Math.atan2(Math.sin(w-act.a),Math.cos(w-act.a));act.a+=d*Math.min(1,dt*10)}
   if(act.v>.03){const wx=Math.sin(act.a)*act.v*dt,wz=-Math.cos(act.a)*act.v*dt,c=Math.cos(nave.giro),g=Math.sin(nave.giro),dx=wx*c-wz*g,dz=wx*g+wz*c,x0=act.px,z0=act.pz;if(libero(x0+dx,z0))act.px+=dx;if(libero(act.px,z0+dz))act.pz+=dz;if(act.px===x0&&act.pz===z0)act.v*=.5}
   s.a=act.a;posa()
   if(nave.ferma>=0&&nave.ferma!==visto&&nave.rampa>.8){visto=nave.ferma;dillo(PORTI[visto].nome.toUpperCase()+' · SCENDI QUANDO VUOI',4)}else if(nave.ferma<0)visto=-1}}
 s.a=act.a;s.look=act.a+.6;s.tilt=.05;muovi(0,s,rete?Date.now()/1000:null);posa();return act
}
/** la nave come scafo per gli urti delle barche */
export const scafoNave=b=>Math.abs(b.x-nave.x)<34&&Math.abs(b.z-nave.z)<60?[{x:nave.x,z:nave.z,a:Math.PI-nave.giro,hw:NAVE.mezza,hl:NAVE.lunga,m:9e5,vx:0,vz:nave.v,w:0,mat:'metallo'}]:[]
