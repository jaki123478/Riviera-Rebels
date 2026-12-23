// A bordo: la cabina passeggeri dell'aereo di linea (moduli veri con i finestrini aperti) e il cruscotto per la vista dal posto di guida. I pezzi sono in cabina.js.
import * as T from 'three'
import {yard} from './cantiere.js'
import {indoorEnv,indoorAll} from './chiuso.js'
import {qui} from './locali.js'
import * as K from './cabina.js'
/** quota del pavimento e posizione della prima fila rispetto al centro dell'aereo */
export const PIANALE={b733:{y:2.62,z:-7.6},b738:{y:2.66,z:-8.6}}
/** posto del passeggero: fila (dal davanti), occhi rispetto al pavimento; si siede sempre al finestrino di sinistra */
export const POSTO={eco:{fila:7,x:-1.12},bus:{fila:1,x:-1.02}},OCCHI=1.17,PASSO=.8
/** cabina di 15 moduli: due file business e dieci economy, paratia e cucina davanti */
export function cabina(renderer){
 const B=yard(),P=(m,g,...k)=>B.put('a',m,g,...k),M=K.materiali(),N=15,f=n=>.4+n*PASSO
 for(let i=0;i<N;i++)K.modulo(qui(P,0,0,f(i),0),M)
 K.paratia(qui(P,0,0,-.1,0),M);K.paratia(qui(P,0,0,N*PASSO+.1,Math.PI),M);K.galley(qui(P,-.95,0,-1.1,0),M);K.carrellino(qui(P,0,0,1.3,0),M)
 for(let i=0;i<2;i++)for(const l of [-1,1])K.business(qui(P,0,0,f(1.1+i*1.35),0),M,l)
 for(let i=4;i<N;i++)for(const l of [-1,1])K.terna(qui(P,0,0,f(i),0),M,l)
 const g=new T.Group();for(const [,o] of B.close()){o.castShadow=false;if(o.material.transparent)o.userData.noAO=true;g.add(o)}if(renderer)indoorAll(g,indoorEnv(renderer),.75,.25);return g
}
/** dove stanno gli occhi del passeggero dentro la cabina */
export const occhi=cls=>{const p=POSTO[cls]||POSTO.eco;return [p.x,OCCHI,.4+(cls==='bus'?1.1+1.35:p.fila)*PASSO+.02]}
/** cruscotto con strumenti e cloche che si muove */
export function plancia(){
 const B=yard(),P=(m,g,...k)=>B.put('a',m,g,...k),M=K.materiali(),r=K.cockpit(P,M),g=new T.Group();for(const [,o] of B.close()){o.castShadow=false;g.add(o)}
 for(const n of ['cloche','manetta']){const q=yard();for(const [m,G,x=0,y=0,z=0,ry,rx,rz] of r[n].pieces)q.put('a',m,G,x,y,z,ry,rx,rz);const h=new T.Group();h.position.set(...r[n].pivot);for(const [,o] of q.close()){o.castShadow=false;h.add(o)}g.add(h);g[n]=h}
 // montanti del parabrezza e pannello in alto, per i velivoli che dentro non li hanno
 const q=yard(),t=g.telaio=new T.Group(),bar=(x0,y0,z0,x1,y1,z1,r=.026)=>{const d=new T.Vector3(x1-x0,y1-y0,z1-z0),l=d.length(),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),'XYZ'),G=new T.CylinderGeometry(r,r*1.15,l,10);G.applyMatrix4(new T.Matrix4().makeRotationFromEuler(e));q.put('a',M.ombra,G,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
 bar(0,1.02,-.28,0,1.62,.12,.022);for(const s of [-1,1]){bar(s*.62,1.02,-.16,s*.5,1.66,.22);bar(s*.86,.98,.42,s*.66,1.66,.6,.03);bar(s*.62,1.02,-.16,s*.86,.98,.42,.03);bar(0,1.02,-.28,s*.62,1.02,-.16,.024);bar(0,1.62,.12,s*.5,1.66,.22,.034);bar(s*.5,1.66,.22,s*.66,1.66,.6,.034)}
 q.put('a',M.ombra,new T.BoxGeometry(1.02,.05,.62),0,1.7,.5);q.put('a',M.guscio,new T.BoxGeometry(.34,.05,.34),0,1.665,.5);for(const [,o] of q.close()){o.castShadow=false;t.add(o)}g.add(t);return g
}
