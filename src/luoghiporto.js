// Montaggio grafico del porticciolo (pezzi di arredoporto.js). Misure in porto.js.
import * as T from 'three'
import {luogo,Y} from './luogo.js'
import * as F from './arredoporto.js'
import {std,cy} from './cantiere.js'
import {SEA,swellAt} from './water.js'
import {corredo,mobile,stampi} from './corredi.js'
import {PORTO,BANCHINE,ORMEGGI,ATTREZZI,COLONNINE} from './porto.js'
/** da metri di città a metri del luogo (dir −1: X = −z, Z = x) */
const qua=(x,z)=>[PORTO.z-z,x-PORTO.u],ASSI=.21-.46-Y
function porto(K){
 const D=corredo(K,F,.4,1.3),S=stampi(K,{zona:()=>'esterno'}),a=(f,x,y,z,g=0,...o)=>{const [X,Z]=qua(x,z);S.arreda(null,f,D,X,y,Z,g,...o)}
 for(const m of [D.ferro,D.inox].flat())if(m)m.userData.fine=0
 for(const [z0,z1] of BANCHINE.tratti)for(const k of [.25,.75])a(F.pontile,BANCHINE.x,ASSI,z0+(z1-z0)*k,Math.PI/2)
 for(const z of COLONNINE)a(F.colonnina,BANCHINE.x-.82,ASSI+.46,z,0)
 for(const [n,x,z,g] of ATTREZZI)a(F[n],x,0,z,g*Math.PI/180)
 S.chiudi()
 // pali piantati nel fondale, con la testa di ferro
 const palo=std(0x54432f,.95),testa=std(0x3b3f42,.5,.6);for(const [z0,z1] of BANCHINE.tratti)for(let z=z0+.6;z<z1;z+=4.6)for(const s of [-1,1]){const [X,Z]=qua(BANCHINE.x+s*1.32,z);K.e(palo,cy(.13,.15,5.4,10),X,-2.05-Y,Z);K.e(testa,cy(.15,.15,.06,10),X,.68-Y,Z)}
 // le barche dondolano piano, ognuna col suo tempo
 const barche=ORMEGGI.map(([n,x,z,g],i)=>{const [X,Z]=qua(x,z),o=mobile(F[n],D),u=new T.Group();u.add(o);u.position.set(X,SEA,Z);u.rotation.order='YXZ';u.rotation.y=i%2?Math.PI:0;K.vivo(u,'mobili');return [u,i*1.7,x,z]})
 K.passo((t,dt,d)=>{if(d<160)for(const [u,f,x,z] of barche){u.position.y=SEA+swellAt(x,z,t)*.7;u.rotation.x=Math.sin(t*.7+f)*.012;u.rotation.z=Math.sin(t*.8+f*2)*.028}})
}
export const portoIn=luogo(PORTO,porto,{fuori:260,dentro:200})
