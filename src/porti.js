// Misure del traghetto della Riviera: i due moli sul lungomare, la rotta e gli ingombri. Modulo senza dipendenze, lo leggono città, urti e forme.
const lim=k=>k<0?0:k>1?1:k,soft=(t,a,b)=>{const k=lim((t-a)/(b-a));return k*k*(3-2*k)}
/** varchi nella balaustra [z0,z1], sui pilastrini ogni sei metri */
export const IMBARCHI=[[-319,-307],[329,341]]
/** moli: asse della passerella, piazzale in testa z0…z1, bordo dove accosta la nave, v = verso della nave visto dal molo */
export const PORTI=[{nome:'Molo Nord',asse:-313,z0:-324,z1:-300,bordo:-300,v:1},{nome:'Molo Sud',asse:335,z0:320.3,z1:344.3,bordo:320.3,v:-1}]
export const TESTA={x0:61,x1:87},LARGA=5
/** rotta: x del centro nave, più al largo davanti alle montagne russe e al porto */
export const ROTTA={x:74,largo:27,n:-269.7,s:291},NAVE={mezza:7.15,lunga:29.1,sotto:-1.69}
export const corsia=z=>ROTTA.x+ROTTA.largo*soft(z,-258,-176)*(1-soft(z,170,284))
export const piega=z=>Math.atan((corsia(z+.5)-corsia(z-.5)))
/** acqua da tenere libera dalle barche all'ancora */
export const sullaRotta=(x,z,m=0)=>z>-332-m&&z<352+m&&Math.abs(x-corsia(Math.min(ROTTA.s,Math.max(ROTTA.n,z))))<NAVE.mezza+m||PORTI.some(p=>z>p.z0-m&&z<p.z1+m&&x<TESTA.x1+m)
export const suPorto=(x,z)=>PORTI.some(p=>x>14&&x<TESTA.x0+.5&&Math.abs(z-p.asse)<LARGA-.4||x>=TESTA.x0+.4&&x<TESTA.x1-.4&&z>p.z0+.4&&z<p.z1-.4)
/** biglietteria, pensilina, lampioni: riferiti al molo (dx dal bordo ovest del piazzale, dz dal bordo della nave verso terra) */
export const BANCO={x:82.6,d:16.6},LUMI=[[62.2,3],[62.2,21],[86,3],[86,21]],LUNGO=[24,36,48]
/** ostacoli: m(x,z,mezza x,mezza z,solo) */
export function moliSolids(m){
 for(const p of PORTI){
  const cx=(14.8+TESTA.x0)/2,hx=(TESTA.x0-14.8)/2,q=(a,b,x)=>m(x,(a+b)/2,.22,Math.abs(b-a)/2)
  for(const s of [-1,1])m(cx,p.asse+s*LARGA,hx,.22)
  q(p.z0,p.asse-LARGA,TESTA.x0);q(p.asse+LARGA,p.z1,TESTA.x0);q(p.z0,p.z1,TESTA.x1);for(const z of [p.z0,p.z1])m((TESTA.x0+TESTA.x1)/2,z,(TESTA.x1-TESTA.x0)/2,.22)
  const z=d=>p.bordo-p.v*d;m(BANCO.x,z(BANCO.d),2.6,1.6);for(const [x,d] of LUMI)m(x,z(d),.16,.16);for(const x of LUNGO)m(x,p.asse-LARGA+.35,.16,.16);m(84.9,z(8.6),.35,2.2)
 }
}
