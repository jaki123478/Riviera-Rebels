// Navigatore minimale, solo nelle auto moderne: posto, misure e cornice li decide la scheda del modello (cabine/schede.js). Le auto d'epoca non ne hanno. Cornici e grafica sono di ChatGPT Astra (schermoauto.js).
import * as T from 'three'
import {texture} from './geo.js'
import {dayClock} from './light.js'
import {season} from './season.js'
import {inCountry} from './hills.js'
import {navigator} from './navi.js'
import {telaio,grafica,piega} from './schermoauto.js'
const ora=m=>{m=Math.floor(m%1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/** schermo dell'auto; N = {M: posizione, w, h, col: colore, telaio: stile della cornice o null se la cornice è già nella plancia, sp: sporgenza, curvo}. null se l'auto non ne ha */
export function schermo(root,N){
 if(!N)return null
 const {w,h,telaio:stile}=N,curvo=N.curvo||stile==='curvo',W=768,H=Math.min(1100,Math.round(W*h/w/4)*4),tv=texture(W,H,()=>{}),m=new T.MeshBasicMaterial({map:tv}),q=new T.Group();tv.anisotropy=8;m.userData.k=1
 if(stile){const G=telaio(stile,w,h),M={nero:new T.MeshStandardMaterial({color:0x0a0a0c,roughness:.34,metalness:.25}),metallo:new T.MeshStandardMaterial({color:0xb9bdc2,roughness:.24,metalness:1}),vetro:new T.MeshStandardMaterial({color:0x020304,roughness:.06,metalness:.1})};for(const k in M)if(G[k])q.add(new T.Mesh(G[k],M[k]))}
 let g=new T.PlaneGeometry(w,h,curvo?16:1,1);if(curvo)g=piega(g,w+.01);const pic=new T.Mesh(g,m);pic.position.z=(N.sp||0)+(curvo?.003:.0009);q.add(pic)
 N.M.decompose(q.position,q.quaternion,q.scale);root.add(q)
 const nav=navigator(),d={accento:N.col,u:125/w},o2={pulito:d}
 return {m,/** ridisegna mappa e scritte: da chiamare ogni tanto, non a ogni fotogramma */disegna(sim,o){
  const c=tv.image.getContext('2d'),min=dayClock.t*1440;Object.assign(o2,o,{pulito:d});nav(c,W,H,sim,o2)
  d.ora=ora(min);d.arrivo=ora(min+(d.km||0)*1000/15*1440/dayClock.len);d.gradi=season.now===3?-2:season.now===1?29:15;d.v=Math.abs(sim.v)*3.6;d.limite=inCountry(sim.x)?90:50;d.notte=o.night>.5;grafica(c,W,H,d);tv.needsUpdate=true}}
}
