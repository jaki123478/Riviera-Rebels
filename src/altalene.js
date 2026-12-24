// Altalene che vanno davvero: quelle del parco giochi e quelle dei quattro giardini. Una su due porta una persona adulta, le altre dondolano piano col vento. Il movimento è di GLM (movimenti/altalena.js), montaggio di Claude.
import * as T from 'three'
import {altalena} from './movimenti/altalena.js'
import {FERRO,seduta} from './moti.js'
import {PARCHI} from './villadati.js'
import {fondi} from './pezzi/kit.js'
import {resident} from './human.js'
import {weather} from './meteo.js'
import {cityGlow} from './light.js'
const {sin,hypot,max,min}=Math
/** metri entro cui si muovono e si vede chi ci sta sopra */
export const VISTA={moto:190,gente:85}
/** chi si dondola: la prima persona al parco giochi, la seconda nel giardino più vicino */
const CHI=['female_adult_05','male_adult_14']
/** mette in moto i sedili; il parco giochi lascia i suoi in group.userData.dondolo {mesh,perni,base} */
export function altalene(group){
 const G=group.userData.dondolo,L=[]
 if(G)L.push({mesh:G.mesh,primo:0,suolo:G.base[1],lunga:2.085,corde:.255,occupato:0,P:G.perni.map(p=>p.map((v,i)=>v+G.base[i])),locale:G.perni})
 const {lunga:l,corde:k}=FERRO,ferri=fondi(K=>{for(const s of [-k,k])K.asta('inox',.008,[s,-l,0],[s,0,0]);K.r('nero',.5,.04,.2,.018,0,-l,0)}).map(([g,m])=>{const o=new T.InstancedMesh(g,m,PARCHI.length*2);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.receiveShadow=true;group.add(o);return o})
 PARCHI.forEach(([u,v],n)=>{const P=FERRO.sedili.map(x=>[u+FERRO.x+x,FERRO.y+FERRO.perno,v+FERRO.z]);L.push({mesh:ferri,primo:n*2,suolo:FERRO.y,lunga:l,corde:k,occupato:1,P,locale:P})})
 for(const o of G?.mesh||[]){o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false}
 const M=new T.Matrix4(),guarda=new T.Vector3(),gente=[null,null];let prima=null
 for(const q of L){q.vivo=true;q.k=1;q.cx=(q.P[0][0]+q.P[1][0])/2;q.cz=q.P[0][2];q.locale.forEach((p,i)=>{M.makeTranslation(...p);for(const o of q.mesh)o.setMatrixAt(q.primo+i,M)})}
 return (time,cam)=>{
  const dt=prima==null?0:min(.1,max(0,time-prima));prima=time
  const c=cam?.position,cx=c?.x??1e4,cz=c?.z??0,bello=cityGlow.value<.7&&weather.rain<.12;if(cam)cam.getWorldDirection(guarda);const usati=[false,false]
  const tocca=new Set()
  L.forEach((q,n)=>{
   const d=q.d=hypot(q.cx-cx,q.cz-cz)
   if(q.vivo!==bello&&(d>VISTA.gente+10||(q.cx-cx)*guarda.x+(q.cz-cz)*guarda.z<-5||!dt))q.vivo=bello
   if(d>VISTA.moto)return
   // senza nessuno sopra l'altalena si ferma da sola e resta un filo di vento
   q.k+=((q.vivo?1:0)-q.k)*min(1,dt*.5)
   q.locale.forEach((p,i)=>{const o=i===q.occupato?altalena(time,n+i).angolo*q.k+.03*(1-q.k)*sin(time*1.7+n):(.025+.06*weather.vento)*sin(time*1.9+n*2+i);M.makeRotationX(o).setPosition(...p);for(const u of q.mesh)u.setMatrixAt(q.primo+i,M)});for(const u of q.mesh)tocca.add(u)
   const w=n?1:0;if(!q.vivo||d>VISTA.gente||usati[w])return
   usati[w]=true;const h=gente[w]??=resident(CHI[w]);if(!h.root.parent)group.add(h.root)
   const i=q.occupato,b=seduta(q.P[i],q.lunga,q.corde,q.suolo,time,n+i);h.root.visible=true;h.style.suolo=q.suolo;h.style.auto=b.A;h.pose(b.x,b.z,0,0,0,dt)
  })
  for(const u of tocca)u.instanceMatrix.needsUpdate=true
  gente.forEach((h,w)=>{if(h&&!usati[w])h.root.visible=false})
 }
}
