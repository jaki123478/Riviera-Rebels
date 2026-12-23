// Persone che camminano davvero nei locali seguendo un percorso: clienti col carrello, il paziente che va piano nel corridoio, viaggiatori. Solo conti: le anima interiors.js.
const giro=a=>Math.atan2(Math.sin(a),Math.cos(a))
/** chi sta camminando adesso, per tipo di locale: [{x,z,a,v,cosa,h}]; le stanze lo leggono per spingere carrelli e deambulatori */
export const inGiro={}
/** punti in città [x,z,sosta in secondi,angolo della sosta]; v in m/s; parte dal punto n */
export function crea(punti,v=.8,n=0,cosa=null){const [x,z]=punti[n%punti.length],[X,Z]=punti[(n+1)%punti.length];return {punti,v,cosa,i:(n+1)%punti.length,x,z,a:Math.atan2(X-x,z-Z),vel:0,fermo:0,verso:null}}
/** un passo di dt secondi; si ferma se ha davanti (entro lontano metri) uno dei punti in vicini [[x,z]…] */
export function passo(g,dt,vicini=[],lontano=1.15){
 dt=Math.min(dt,.1);const [X,Z,sosta,verso]=g.punti[g.i]
 if(g.fermo>0){g.fermo-=dt;g.vel+=(0-g.vel)*Math.min(1,dt*6);if(g.verso!=null)g.a+=giro(g.verso-g.a)*Math.min(1,dt*3.5);if(g.fermo<=0){g.i=(g.i+1)%g.punti.length;g.verso=null}return g}
 const dx=X-g.x,dz=Z-g.z,d=Math.hypot(dx,dz)
 if(d<.12){if(sosta){g.fermo=sosta;g.verso=verso??null}else g.i=(g.i+1)%g.punti.length;return g}
 const w=Math.atan2(dx,-dz),e=giro(w-g.a),s=Math.sin(g.a),c=-Math.cos(g.a)
 g.a+=e*Math.min(1,dt*3.2)
 const chiuso=vicini.some(([x,z])=>{const a=x-g.x,b=z-g.z,l=Math.hypot(a,b);return l<lontano&&(a*s+b*c)/(l||1)>.35}),meta=chiuso||Math.abs(e)>1.2?0:g.v*Math.min(1,.35+d)
 g.vel+=(meta-g.vel)*Math.min(1,dt*4);const k=Math.min(d,g.vel*dt);g.x+=dx/d*k;g.z+=dz/d*k
 return g
}
