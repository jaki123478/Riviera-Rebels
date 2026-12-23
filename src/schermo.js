// Navigatore minimale, solo nelle auto moderne: ogni modello ha la forma di schermo che gli sta bene. Le auto d'epoca non ne hanno. Cornici e grafica sono di ChatGPT Astra (schermoauto.js).
import * as T from 'three'
import {texture} from './geo.js'
import {dayClock} from './light.js'
import {season} from './season.js'
import {inCountry} from './hills.js'
import {navigator} from './navi.js'
import {telaio,grafica,piega} from './schermoauto.js'
// forma: [stile della cornice, larghezza, altezza] in metri
const F={sospeso:['sospeso',.2,.115],lama:['lama',.25,.082],curvo:['curvo',.26,.1],incassato:['incassato',.17,.1],alto:['verticale',.145,.175],grande:['sospeso',.3,.18]}
const ROSSO='#ff5a4a',GIALLO='#ffc23d',BLU='#4fb4ff',VERDE='#5fe0a8',NEUTRO='#6fd3ea'
/** modello: [forma, colore]. Chi non è qui è un'auto d'altri tempi: nessuno schermo */
export const MODERNE={
 aventador:['incassato',GIALLO],countach:['lama',GIALLO],sian:['alto',GIALLO],urus:['curvo',GIALLO],
 f812:['lama',ROSSO],pista:['lama',ROSSO],laferrari:['lama',ROSSO],giulietta:['sospeso',ROSSO],ducato:['incassato',ROSSO],granturismo:['curvo',BLU],
 agera:['alto',NEUTRO],jesko:['alto',NEUTRO],huayra:['alto',GIALLO],p1:['alto','#ff9a3d'],chiron:['lama',BLU],
 gt3rs:['incassato',ROSSO],porsche:['incassato',ROSSO],golf:['curvo',BLU],rs6:['curvo',ROSSO],rs5:['curvo',ROSSO],audiq7:['sospeso',ROSSO],m4cs:['curvo',BLU],classeg:['curvo',NEUTRO],sprinter:['incassato',NEUTRO],
 model3:['grande','#4f8dff'],gt500:['incassato',BLU],trackhawk:['incassato',ROSSO],challenger:['incassato',ROSSO],c8:['sospeso',GIALLO],supra:['sospeso',ROSSO],gtr:['incassato',ROSSO],
 defender:['curvo',VERDE],evoque:['incassato',VERDE],ghost:['lama',NEUTRO]}
const ora=m=>{m=Math.floor(m%1440);return String(m/60|0).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
/** schermo sulla plancia; posto = [x,y,z] del centro del vecchio schermo. null se l'auto non è moderna */
export function schermo(root,posto,modello){
 const S=MODERNE[modello];if(!S)return null
 const [stile,w,h]=F[S[0]],W=768,H=Math.round(W*h/w/4)*4,tv=texture(W,H,()=>{}),m=new T.MeshBasicMaterial({map:tv}),q=new T.Group(),G=telaio(stile,w,h);tv.anisotropy=8;m.userData.k=1
 const M={nero:new T.MeshStandardMaterial({color:0x0a0a0c,roughness:.34,metalness:.25}),metallo:new T.MeshStandardMaterial({color:0xb9bdc2,roughness:.24,metalness:1}),vetro:new T.MeshStandardMaterial({color:0x020304,roughness:.06,metalness:.1})}
 for(const k in M)if(G[k])q.add(new T.Mesh(G[k],M[k]))
 let g=new T.PlaneGeometry(w,h,stile==='curvo'?16:1,1);if(stile==='curvo')g=piega(g,w+.01);const pic=new T.Mesh(g,m);pic.position.z=stile==='curvo'?.003:.0009;q.add(pic)
 q.position.set(posto[0],posto[1]-.052+h/2,posto[2]);q.rotation.set(-.16,-.27,0,'YXZ');root.add(q)
 const nav=navigator(),d={accento:S[1],u:125/w},o2={pulito:d}
 return {m,/** ridisegna mappa e scritte: da chiamare ogni tanto, non a ogni fotogramma */disegna(sim,o){
  const c=tv.image.getContext('2d'),min=dayClock.t*1440;Object.assign(o2,o,{pulito:d});nav(c,W,H,sim,o2)
  d.ora=ora(min);d.arrivo=ora(min+(d.km||0)*1000/15*1440/dayClock.len);d.gradi=season.now===3?-2:season.now===1?29:15;d.v=Math.abs(sim.v)*3.6;d.limite=inCountry(sim.x)?90:50;d.notte=o.night>.5;grafica(c,W,H,d);tv.needsUpdate=true}}
}
