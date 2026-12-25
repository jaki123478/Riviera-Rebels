// Un luogo della città (palazzo, albergo, piazza): monta zone, porte, pezzi che si muovono, pavimenti e luci. Ogni edificio scrive solo la sua costruzione.
import {ferma} from './lussi.js'
import {gemello} from './gemelli.js'
import * as T from 'three'
import {place} from './distributori.js'
import {cityGlow} from './light.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {shopCar} from './shopcar.js'
import {yard,rb,bx,pl,geo,pane,std,specchio,still} from './cantiere.js'
import {Y,H,qui,scatole} from './locali.js'
/** segna un corredo di materiali come minuto: fuori si vede solo da vicino (le ringhiere, le sedie, i dentelli) */
export const minuti=M=>{for(const m of Object.values(M).flat())if(m?.isMaterial)m.userData.fine=1;return M}
/** pavimento a rettangoli [x0,x1,z0,z1], trama ogni per metri (per[2]=1 la gira) */
export function piano(R,y,per=[2,2]){const P=[],N=[],U=[];for(const [x0,x1,z0,z1] of R)for(const [x,z] of [[x0,z1],[x1,z1],[x1,z0],[x0,z1],[x1,z0],[x0,z0]]){P.push(x,y,z);N.push(0,1,0);U.push(per[2]?z/per[0]:x/per[0],per[2]?x/per[1]:z/per[1])}return geo(P,N,U)}
/** quarto di disco a terra: centro (x,z), raggio r, da a0 per 90°; stessa trama di piano */
export function angolo(x,z,r,a0,y,per=2,n=6){const P=[],N=[],U=[],v=(a,k)=>{const X=x+Math.cos(a)*r*k,Z=z+Math.sin(a)*r*k;P.push(X,y,Z);N.push(0,1,0);U.push(X/per,Z/per)};for(let i=0;i<n;i++){v(a0,0);v(a0+H*(i+1)/n,1);v(a0+H*i/n,1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g}
/** materiale steso su un altro piano senza sfarfallio: n = quanto sta sopra */
export const steso=n=>({polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-2*n})
/**
 * Prepara un luogo. costruisci(K) riceve: e/i/t = posa fuori, dentro, a terra; zona(nome,quota); lit; arreda(posa,fn,M,x,y,z,a,...altro);
 * vivo(oggetto,zona), pavimento(geometria,materiale), porta({x,z,w,h,a,m,vetro}), passo(fn(tempo,dt,distanza,sim)), relief.
 * o: {fuori,dentro,terra metri di visibilità, auto:[[modello,colore,X,Z,giro]], buio:[[x,y,z,w,h,giro]] fondali scuri dietro i vetri quando la sala è spenta}
 */
export function luogo(p,costruisci,o={}){
 return (open,dry,renderer)=>{
  const B=yard(),Z={},vivi=[],passi=[],porte=[],pav=[],dentro=o.dentro||170
  const zona=(n,q=Y)=>(m,g,x=0,y=0,z=0,...r)=>B.put(n==='esterno'&&m.userData.fine?'fini':n,m,g,x,q+y,z,...r)
  const pezzo=q=>{const g=new T.Group(),v=q.pivot||[0,0,0];g.position.set(...v);for(const [m,k,x=0,y=0,z=0,a=0,b=0,c=0] of q.pieces||[]){const u=new T.Mesh(k,m);u.rotation.set(b,a,c,'YXZ');u.position.set(x-v[0],y-v[1],z-v[2]);u.castShadow=!m.transparent;g.add(u)}return g}
  const K={B,lit:B.lit,e:zona('esterno'),i:zona('interno'),t:zona('terra'),zona,
   vivo(u,z='interno'){vivi.push([z,u]);return u},passo:f=>passi.push(f),
   pavimento(g,m){const u=new T.Mesh(g,m);u.receiveShadow=true;u.position.y=Y;pav.push(u);return u},
   /** posa un arredo fermo: anche le parti che potrebbero muoversi finiscono nello stesso blocco */
   arreda(posa,fn,M,x=0,y=0,z=0,a=0,...altro){const P=qui(posa,x,y,z,a),r=fn(P,M,...altro);if(r&&typeof r==='object'&&!r.isObject3D)for(const q of Object.values(r))for(const v of Array.isArray(q)?q:[q])for(const k of v?.pieces||[])P(...k)},
   /** posa un arredo con le parti mobili, che tornano come gruppi {nome:[gruppi]} già al loro posto */
   anima(posa,fn,M,x=0,y=0,z=0,a=0,...altro){const P=qui(posa,x,y,z,a),r=fn(P,M,...altro),out={};if(r&&typeof r==='object'&&!r.isObject3D)for(const [k,q] of Object.entries(r)){if(!q)continue;for(const v of Array.isArray(q)?q:[q]){if(!v?.pivot&&!v?.pieces&&!v?.isObject3D)continue;const g=new T.Group(),u=v.isObject3D?v:pezzo(v);g.position.set(x,Y+y,z);g.rotation.y=a;g.add(u);vivi.push([posa===K.e?'mobili':'interno',g]);(out[k]??=[]).push(u)}}return out},
   porta(q){porte.push(q)}}
  costruisci(K)
  const metti=(n,to)=>{const g=Z[n]=new T.Group();g.name=(p.kind||'luogo')+'-'+n;g.position.set(p.u,0,p.z);g.rotation.y=-p.dir*H;to.add(g);return g}
  metti('esterno',open);metti('fini',open);for(const n of ['interno','terra','porte','buio','auto','mobili'])metti(n,dry)
  for(const [z,u] of B.close(1)){if(u.material.transparent)u.userData.noAO=true;if(z!=='esterno'&&z!=='fini'&&z!=='mobili')u.castShadow=false;(Z[z]||metti(z,dry)).add(u)}
  // il piazzale è all'aperto e prende la neve; se un suo materiale serve anche dentro, fuori ne usa una copia
  {const al=new Set();for(const n of ['interno','mobili','porte'])Z[n].traverse(u=>u.isMesh&&al.add(u.material));Z.terra.traverse(u=>{if(u.isMesh&&al.has(u.material))u.material=gemello(u.material)});open.add(Z.terra)}
  for(const u of pav){Z.interno.add(u);specchio.floors.push(u)}for(const [z,u] of vivi)(Z[z]||metti(z,dry)).add(u)
  indoorAll(Z.interno,indoorEnv(renderer),o.luce??.62,o.cielo??.16)
  if(o.buio){const m=std(0x16110d,.95);for(const [x,y,z,w,h,a=0] of o.buio){const b=new T.Mesh(pl(w,h),m);b.position.set(x,Y+y,z);b.rotation.y=a;Z.buio.add(b)}}
  // porte a battente: si aprono da sole quando ti avvicini
  const nero=std(0x1b1a19,.45,.5),acc=std(0xc09a5a,.3,.9),glass=pane(0xb9c4c4,.08),ante=[]
  for(const q of porte){const n=q.ante||2,w=q.w/n,m=q.m||nero,a=q.a||0;const g0=new T.Group();g0.position.set(q.x,Y+(q.y||0),q.z);g0.rotation.y=a;Z.porte.add(g0)
   for(let k=0;k<n;k++){const s=n===1?-1:k?1:-1,g=new T.Group(),anta=yard(),P=(m,G,x,y,z,...r)=>anta.put('a',m,G,-s*w/2+x,y,z,...r)
    if(q.piena){P(m,bx(w-.02,q.h,.06),0,q.h/2,0);for(const [y,h] of [[q.h*.2,q.h*.28],[q.h*.56,q.h*.34],[q.h*.87,q.h*.16]])for(const f of [-1,1])P(m,rb(w-.3,h,.03,.01),0,y,f*.035)}
    else{P(glass,pl(w-.1,q.h-.1),0,q.h/2,0);for(const u of [-1,1])P(m,rb(.08,q.h,.055,.01),u*(w/2-.045),q.h/2,0);P(m,rb(w-.02,.08,.055,.01),0,q.h-.04,0);P(m,rb(w-.02,q.zoccolo||.24,.055,.01),0,(q.zoccolo||.24)/2,0);if(q.traversa)P(m,bx(w-.1,.05,.05),0,q.traversa,0)}
    q.cose?.(P) // fogli, cerniere e molla della porta: si muovono con lei
    for(const f of [-1,1]){P(q.oro||acc,rb(.028,Math.min(1,q.h*.36),.028,.012),-s*(w/2-.13),1.08,f*.075);for(const y of [.72,1.44])P(q.oro||acc,bx(.02,.02,.06),-s*(w/2-.13),y,f*.045)}
    for(const [,u] of anta.close(1)){u.receiveShadow=false;if(u.material.transparent)u.userData.noAO=true;g.add(u)}g.position.x=s*q.w/2;g0.add(g);ante.push([g,s,q])}
   const [cx,cz]=place(p,q.x,q.z);q.cx=cx;q.cz=cz;q.gap=0}
  let pronte=!o.auto;const vetture=()=>{pronte=true;for(const [i,[kind,color,x,z,g,y=.275]] of o.auto.entries()){const c=shopCar(kind,color);c.ready.then(()=>{still(c,true);c.root.position.set(x,y,z);c.root.rotation.y=g*Math.PI/180;Z.auto.add(c.root);ferma(p.kind,i,c.root)})}}
  let was=-1
  return (sim,time,dt=0,eye)=>{
   const cam=eye?.position,n=Math.min(1,Math.max(0,cityGlow.value/1.2)),x=cam?.x??sim?.x??1e4,z=cam?.z??sim?.z??0,d=Math.hypot(p.u-x,p.z-z)
   if(Math.abs(n-was)>.004){was=n;B.glow(n)}
   Z.esterno.visible=d<(o.fuori||1100);Z.fini.visible=d<(o.fini||230);Z.terra.visible=d<(o.terra||700);const near=d<dentro;Z.interno.visible=Z.porte.visible=near;Z.mobili.visible=d<320;Z.auto.visible=d<420;Z.buio.visible=!near&&d<900;if(d<420&&!pronte)vetture();if(d>320)return
   for(const f of passi)f(time,dt,d,sim,n);if(!sim||!near)return
   for(const q of porte){const w=q.fissa==null?sim.parked&&Math.hypot(sim.x-q.cx,sim.z-q.cz)<(q.raggio||2.6)?1:0:q.fissa;q.gap+=(w-q.gap)*Math.min(1,dt*5)}
   for(const [g,s,q] of ante)g.rotation.y=s*(q.verso||1)*1.4*q.gap
  }
 }
}
/** ostacoli scritti con gli angoli: dà la funzione m(x0,x1,z0,z1,chi,livello) */
export const muri=add=>(x0,x1,z0,z1,chi='foot',lv)=>add((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2,Math.abs(z1-z0)/2,chi,lv)
export {Y,H,qui,scatole}
