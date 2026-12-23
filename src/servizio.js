// Quello che il commesso posa sul banco e il vassoio sul tavolo. Tempi e percorsi stanno in pasto.js.
import {cosa} from './handheld.js'
import {commesso,sulBanco,GRANDE} from './pasto.js'
import {at,heading} from './rooms.js'
export function servizio(scene){
 const pronti={},mostra=(k,tipo)=>{const n=k+tipo,o=pronti[n]??=(()=>{const q=cosa(tipo);scene.add(q);return q})();usati.add(n);o.visible=true;return o},usati=new Set()
 /** act = quello che sta facendo il protagonista, terra(x,z) = altezza del pavimento */
 const tick=(act,terra)=>{
  usati.clear();const S=act?.servizio,V=act?.tavola
  if(S&&sulBanco(S)){const [x,z]=at(S.p,...S.appoggio),o=mostra('b',S.cosa);o.position.set(x,terra(x,z)+1.15+(GRANDE.test(S.cosa)?0:.055),z);o.rotation.set(0,-heading(S.p,S.contro),0)}
  if(V){
   const o=mostra('t',V.tipo),g=act.gesto?.tipo,{parti,fette}=o.userData;o.position.set(V.x,terra(V.x,V.z)+V.y,V.z);o.rotation.set(0,-V.a,0)
   if(parti){for(const q of parti.panino)q.visible=V.resto>.4&&g!=='panino';for(const q of parti.bicchiere)q.visible=g!=='bicchiere';parti.patatine.forEach((q,i)=>q.visible=i<1||i<2+V.resto*15)}
   const G=o.userData.griglia;if(G){for(const q of G.boccale)q.visible=g!=='boccale';G.fette.forEach((q,i)=>q.visible=i<Math.ceil(G.fette.length*V.resto));G.patatine.forEach((q,i)=>q.visible=i<3||i<3+V.resto*15)}
   if(o.userData.fagioli)o.userData.fagioli.visible=V.resto>.1
   if(fette)fette.forEach((f,i)=>{for(const q of f)q.visible=i<Math.round(8*V.resto)-(g==='trancio'?1:0)})
  }
  for(const n in pronti)if(!usati.has(n))pronti[n].visible=false
 }
 /** posa del commesso c mentre serve: vero se l'ha gestita */
 tick.commesso=(c,act,dt)=>{
  const S=act?.servizio?.shop===c.shop?act.servizio:null,st=c.clerk.style
  if(!S||S.t>S.fine){
   // torna al suo posto con calma se il servizio si interrompe
   if(c.qx==null)return false
   const dx=c.x-c.qx,dz=c.z-c.qz,l=Math.hypot(dx,dz);st.gesto=null;if(l<.04){c.qx=null;return false}
   const k=Math.min(1,1.5*dt/l);c.qx+=dx*k;c.qz+=dz*k;c.clerk.pose(c.qx,c.qz,Math.atan2(dx,-dz),1.5,0,dt);return true
  }
  const q=commesso(S);c.qx=q.x;c.qz=q.z;c.qa??=c.yaw;const d=Math.atan2(Math.sin(q.a-c.qa),Math.cos(q.a-c.qa));c.qa+=d*Math.min(1,dt*9);st.gesto=q.gesto;st.talk=S.t<.5?1:0;c.clerk.pose(q.x,q.z,c.qa,q.v,0,dt);return true
 }
 return tick
}
