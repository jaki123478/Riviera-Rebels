// Banco di lavoro di Speedworks: il mezzo sale nel box, il pannello mostra la prova dal vero e il conto. Listino in elabora.js.
import {OFFICINA} from './officine.js'
import {place} from './distributori.js'
import {models} from './town.js'
import {garage,montaggio,repartiDi,prezzo,barre,specOf,contoRiparazione,CLACSON} from './elabora.js'
const BOX=[-17.5,-17.6],GIRO=Math.PI/2
/** inquadratura di ogni reparto: [angolo dal muso, distanza, altezza, altezza guardata] */
const VISTE={v:[.75,6.1,1.75,.55],f:[.95,5.4,1.35,.6],r:[1.25,5,.85,.42],vt:[1.15,5.2,1.6,.8],ne:[.85,6,1.15,.35],cl:[.3,5.2,1.25,.6],m:[.45,5,1.9,.6],t:[.6,5,1.6,.6],fr:[1.05,4.9,.8,.42],a:[1.35,5.9,.75,.5],g:[1.1,4.9,.75,.4],ni:[2.55,5.3,1.5,.6],c:[2.2,5.8,1.7,.6]}
export const banco={i:0,n:0,t:0,cam:null,chi:-1,prima:null}
const reparto=()=>{const L=repartiDi(banco.chi);banco.i=(banco.i%L.length+L.length)%L.length;return L[banco.i]}
const montato=k=>garage.tune[banco.chi]?.[k]||0
/** l'auto è abbastanza vicina all'officina da poterla lavorare? */
export const vicina=(x,z)=>{const Z=x-OFFICINA.u,X=OFFICINA.z-z;return X>-40&&X<27&&Z>-36&&Z<30}
/** porta il mezzo nel box; restituisce il motivo se non si può */
export function entra(sim,chi){
 const q=sim.parked||sim
 if(sim.stars)return 'NON ORA · TI STANNO CERCANDO'
 if(sim.ride)return 'QUI SI LAVORA SOLO SUI MEZZI TUOI'
 if(!vicina(q.x,q.z))return 'PORTA IL TUO MEZZO DAVANTI ALL’OFFICINA'
 const [x,z]=place(OFFICINA,...BOX);Object.assign(q,{x,z,a:GIRO,v:0,vx:0,turn:0});if(q===sim)Object.assign(sim,{yaw:0,ax:0,ay:0,slide:0})
 banco.chi=chi;banco.i=banco.t=0;banco.cam=null;scelto()
}
function scelto(){banco.n=montato(reparto().k);prova()}
function prova(){const r=reparto();garage.prova={i:banco.chi,tune:{...garage.tune[banco.chi],[r.k]:banco.n}}}
export function esci(){garage.prova=null;banco.chi=-1}
export function giraReparto(d){banco.i+=d;banco.t=0;scelto()}
/** passa alla scelta dopo; dice il suono da fare sentire */
export function giraScelta(d){const L=reparto().s;banco.n=(banco.n+d+L.length)%L.length;prova();return reparto().k==='cl'?'horn'+banco.n:null}
/** quanto costa quello che si sta guardando; null se è già montato */
export const conto=()=>{const r=reparto();return montato(r.k)===banco.n?null:prezzo(r,banco.n,banco.chi)}
export function monta(){const r=reparto(),t=garage.tune[banco.chi]??={};if(banco.n)t[r.k]=banco.n;else delete t[r.k];prova();return r.s[banco.n][0]+' · '+r.n}
/** telecamera attorno al mezzo: si sposta con dolcezza da un reparto all'altro */
export function inquadra(sim,dt){
 const q=sim.parked||sim,[a,r,h,y]=VISTE[reparto().k],moto=models[banco.chi]?.type==='moto';banco.t+=dt
 const w=[a+.32*Math.sin(banco.t*.3),r*(moto?.72:1),h,y+(moto?.12:0)];banco.cam=banco.cam?banco.cam.map((v,i)=>v+(w[i]-v)*(1-Math.exp(-dt*3.2))):w
 const [A,R,H,Y]=banco.cam,b=q.a-Math.PI/2+A
 return {cam:[q.x+Math.cos(b)*R,.28+H,q.z+Math.sin(b)*R],aim:[q.x+Math.cos(b+1.57)*R*.2,.28+Y,q.z+Math.sin(b+1.57)*R*.2],io:1}
}
/** pannello: ui = {title,choice,pick,stack,panel,cr} */
export function pannello(ui,sim,soldi,carta){
 const r=reparto(),L=r.s,n=conto(),danni=contoRiparazione(sim.carHp??100,sim.tyres??100),ora=garage.tune[banco.chi]||{},B=barre(banco.chi,ora,{...ora,[r.k]:banco.n})
 const barra=([t,a,b])=>'<div class="barra"><span>'+t+'</span><i style="--a:'+Math.min(a,b)+'%;--b:'+Math.max(a,b)+'%;--c:'+(b<a?'#ff5b4a':'#5fe08a')+'"></i></div>'
 return ui.panel(ui.title(ui.cr(soldi)+(carta?' · carta':''),models[banco.chi].name)+ui.choice('item','Reparto · '+(banco.i+1)+'/'+repartiDi(banco.chi).length,r.n)+ui.choice('scelta',n==null?'Montato':n?ui.cr(n):'Gratis',L[banco.n][0])+'<div class="barre">'+B.map(barra).join('')+'</div>'+
  ui.stack(n==null?'':ui.pick('monta',n?'Monta · '+ui.cr(n):'Rimetti di serie','go'),r.k==='cl'?ui.pick('suonalo','Senti il clacson','radio'):'',danni>4?ui.pick('aggiusta','Ripara tutto · '+ui.cr(danni),'car'):'',ui.pick('resume','Esci dall’officina','left')),'tuning')
}
export {specOf,montaggio,garage,contoRiparazione}
/** quanto dura un clacson, per non farne partire due insieme */
export const durata=n=>Math.max(...CLACSON[n][3].map(q=>q[1]+q[2]))
