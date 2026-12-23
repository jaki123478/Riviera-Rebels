// Esercizi sulle macchine della palestra grande: dove stanno bacino, busto, mani e piedi e come si muovono le parti della macchina.
// Coordinate della macchina: x destra, y su, z verso l'esterno; chi si allena guarda −z, oppure +z se `giro` è PI. Solo numeri, niente grafica.
import {traccia} from './salita.js'
const {sin,cos,PI,hypot,atan2}=Math,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,liscia=k=>k*k*(3-2*k)
/** gira (y,z) attorno al perno di `a` radianti sull'asse x */
const perno=([py,pz],y,z,a)=>[py+y*cos(a)-z*sin(a),pz+y*sin(a)+z*cos(a)]
/** mano o piede sinistro e destro, in base al verso di chi si allena */
const lati=giro=>giro?[1,-1]:[-1,1]
const due=(giro,f)=>lati(giro).map((s,i)=>f(s,i))
const A=(seat,f,mani,piedi,o)=>({giu:1,seat,f,r:0,mani,piedi,km:[1,1],piano:[1,1],...o})
/** scala mobile: altezza e profondità del gradino u */
const gradino=u=>u<0?[.35*u,-.1*u]:[.196*u,-.245*u]
const CORSA=9.2
/** ogni esercizio: f(t,k,u) con t = giri o passi fatti, k = sforzo 0..1, u = ripetizione 0..1 */
export const ESERCIZI={
 scala:{cardio:1.35,f(t){
  const s=t%1,parti={gradino:[0,1,2,3,4].map(i=>{const [y,z]=gradino(i-s);return {d:[0,y,z]}})}
  const piedi=due(0,s=>{const p=(t/2+(s>0?.5:0))%1,g=p<.62,w=g?0:(p-.62)/.38,u=g?2.1-2*p:mix(.86,2.1,liscia(w)),[y,z]=gradino(u);return [s*.13,.366+y+(g?0:.13*sin(PI*w)),.575+z+(g?0:.05*sin(PI*w))]})
  return {x:0,z:.2,giro:0,parti,A:A(1.45+.018*sin(TAU*t),.16,due(0,s=>[s*.385,1.4,-.1]),piedi,{r:.05*sin(PI*t)})}
 }},
 ellittica:{cardio:.82,f(t){
  const a=TAU*t,parti={volano:{rx:a}},P={}
  for(const s of [-1,1]){const y0=.36+s*.135,y=.36+s*.135*cos(a),z=-.55+s*.135*sin(a),L=hypot(y0-.211,1.23),f0=atan2(.211-y0,1.23),f=Math.asin((.211-y)/L),n=s<0?'S':'D',rx=f0-f,b=-(z+.55)*1.55/.87
   parti['pedale'+n]={d:[0,y-y0,z+.55],rx};parti['braccio'+n]={rx:b};const yp=(.211-y0)*.62+.062,q=perno([y,z],yp,.76,rx);P[s]={piede:[s*.207,q[0]+.1,q[1]+.05],mano:(m=>[s*.29,m[0],m[1]+.05])(perno([1.16,-.42],.42,.1,b))}}
  return {x:0,z:.26,giro:0,parti,A:A(1.24+.012*cos(2*a),.1,due(0,s=>P[s].mano),due(0,s=>P[s].piede),{r:.04*sin(a)})}
 }},
 bici:{cardio:1.3,f(t){
  const a=-TAU*t,parti={pedali:{rx:a}},P={}
  for(const s of [-1,1]){const y=.343+s*.163*cos(a),z=.066+s*.163*sin(a);parti[s<0?'appoggioS':'appoggioD']={d:[0,y-.343-s*.163,z-.066]};P[s]=[s*.182,y+.115,z+.075]}
  return {x:0,z:.33,giro:0,parti,A:A(1.085,.72,due(0,s=>[s*.2,1.235,-.16]),due(0,s=>P[s]),{r:.03*sin(a)})}
 }},
 pressa:{f(t,k){
  const a=.2-.46*k,parti={braccio:{rx:a},pacco:{d:[0,.3*k,0]}},[y,z]=perno([1.486,-.274],-.421,.66,a)
  return {x:0,z:.19,giro:PI,parti,A:A(.635,-.1,due(1,s=>[s*.33,y,z-.075]),due(1,s=>[s*.21,.1,.66]))}
 }},
 legext:{f(t,k){
  const a=-1.32*k,parti={leva:{rx:a},pacco:{d:[0,.34*k,0]}},[y,z]=perno([.562,.302],-.42,.1,a)
  return {x:0,z:.07,giro:PI,parti,A:A(.635,-.2,due(1,s=>[s*.27,.69,.03]),due(1,s=>[s*.13,y,z]),{piano:[1-k*.6,1-k*.6]})}
 }},
 lat:{f(t,k){
  const d=.53*k,parti={barra:{d:[0,-d,0]},pacco:{d:[0,.62*d,0]}}
  return {x:0,z:.27,giro:0,parti,A:A(.635,-.06-.12*k,due(0,s=>[s*.52,1.75-d,.3]),due(0,s=>[s*.17,.1,-.2]))}
 }},
 cavi:{f(t,k){
  const q=liscia(k),parti={},corde=[],mani=due(1,s=>[s*mix(.72,.09,q),mix(1.3,1.14,q)+.05*sin(PI*q),mix(1.02,1.74,q)])
  mani.forEach(m=>{const s=Math.sign(m[0]),g=[m[0],m[1],m[2]+.02];parti[s<0?'maniglia sx':'maniglia dx']={d:[g[0]-s*1.008,g[1]-1.17,g[2]-.652]};corde.push([[s*1.103,1.17,.584],[g[0]+s*.095,g[1],g[2]-.068]])})
  return {x:0,z:1.2,giro:PI,parti,corde,A:A(.92-.03*q,.1+.2*q,mani,[[.14,.1,1.44],[-.14,.1,1.0]])}
 }},
 rack:{f(t,k){
  const y=.93-.42*k,z=1.16+.2*k,f=.1+.6*k,fi=Math.atan(f),by=y+.53*cos(fi)+.02,bz=z-.53*sin(fi)+.09
  return {x:0,z,giro:0,parti:{bilanciere:{d:[0,by-1.286,bz-.653]}},A:A(y,f,due(0,s=>[s*.4,by-.03,bz+.05]),due(0,s=>[s*.21,.1,1.14]))}
 }},
 /** slitta: p = metri fatti lungo la corsia, da che parte spingi lo dice `giro` */
 slitta:{f(t,k,u,m={}){
  const g=m.giro||0,v=g?-1:1,p=m.p||0,h=.394+.07,z=-p+v*(h+.74),hy=.8+.012*cos(2*TAU*t)
  const piedi=due(g,(s,i)=>{const q=(t+(i?.5:0))%1,a=q<.6,w=a?q/.6:(q-.6)/.4,r=a?mix(-.2,.5,w):mix(.5,-.2,liscia(w));return [s*.13,.1+(a?.05*w*w:.05+.09*sin(PI*w)-.05*w),z+v*(r+.12)]})
  return {x:0,z,giro:g,parti:{slitta:{d:[0,0,-p]}},A:A(hy,1.15,due(g,s=>[s*.286,.84,-p+v*h]),piedi,{piano:[1,1]})}
 }},
 /** slancio con la ghiria: si carica tra le gambe e sale fino al petto */
 swing:{f(t,k,u){
  const y=traccia([[0,.93],[.26,.72],[.34,.72],[.6,.95],[1,.93]],u),z=traccia([[0,0],[.28,.2],[.34,.2],[.6,-.03],[1,0]],u),f=traccia([[0,.1],[.28,1.05],[.34,1.05],[.6,-.05],[1,.1]],u)
  const [my,mz]=traccia([[0,[.72,-.24]],[.24,[.56,.1]],[.34,[.54,.14]],[.62,[1.3,-.6]],[.72,[1.3,-.6]],[1,[.72,-.24]]],u),fi=Math.atan(f),sy=y+.5*cos(fi),sz=z-.5*sin(fi),l=hypot(my-sy,mz-sz)||1,d=[(my-sy)/l,(mz-sz)/l],
   // la ghiria resta nelle mani: mai più lontana di quanto arrivano le braccia tese
   b=Math.min(l,.5),hy=sy+d[0]*b,hz=sz+d[1]*b
  return {x:0,z,giro:0,parti:{},ghiria:[0,hy+d[0]*.09,hz+d[1]*.09,atan2(-d[1],-d[0])],A:A(y,f,due(0,s=>[s*.045,hy,hz]),due(0,s=>[s*.25,.1,.04]))}
 }},
 /** trazioni alla sbarra: `alta` = altezza della sbarra */
 trazioni:{f(t,k,u,m={}){
  const y=m.alta||2.3,s=y-1.1+.4*k;return {x:0,z:.05,giro:0,parti:{},A:A(s,-.1+.05*k,due(0,q=>[q*.29,y-.02,.03]),due(0,q=>[q*.07,s-.74,.3+.05*q]),{piano:[0,0],polo:[[.2,.3,-1],[.2,.3,-1]]})}
 }}
}
export {CORSA}
/** collegamento con la sala: posa(act,sim,avatar,dt) per chi gioca e npc(h,quale,time,dt) per gli altri; li riempie salafit.js */
export const palestra={posa:null,npc:null}
