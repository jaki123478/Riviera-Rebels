// Fare benzina davvero: si paga alla colonnina, si prende la pistola, si riempie il serbatoio e la si rimette a posto. Solo logica.
import {PLAZAS,ISLANDS,place,local,atPump} from './distributori.js'
import {esegui,strada,verso} from './gesti.js'
import {ground} from './solid.js'
export const PREZZO=1.6,PORTATA=12
/** la pompa raggiungibile a piedi, con un veicolo fermo lì accanto; altrimenti null */
export function pompaVicina(s){
 if(!s.parked||s.inside>=0||s.vtype==='boat')return null
 for(const p of PLAZAS){
  const [X,Z]=local(p,s.x,s.z);if(Math.abs(X)>45||Math.abs(Z)>50||!atPump(p,s.parked.x,s.parked.z))continue
  const [vx,vz]=local(p,s.parked.x,s.parked.z);let best=null,bd=1e9;for(const [ix,iz] of ISLANDS){const d=Math.max(0,Math.abs(vx-ix)-3.3)+Math.abs(vz-iz);if(d<bd){bd=d;best=[ix,iz]}}
  const [ix,iz]=best;if(Math.hypot(Math.max(0,Math.abs(X-ix)-3.3),Math.max(0,Math.abs(Z-iz)-.75))<2.7||Math.hypot(s.x-s.parked.x,s.z-s.parked.z)<3.4)return {p,ix,iz,lato:Math.sign(vz-iz)||1}
 }
 return null
}
/** posizioni a terra: colonnina, pistola, bocchettone */
export function punti(s,g,bocca){
 const v=s.parked,b=s.body,W=(X,Z)=>place(g.p,X,Z),{ix,iz,lato}=g,moto=s.vtype==='moto',f=[Math.sin(v.a),-Math.cos(v.a)],r=[Math.cos(v.a),Math.sin(v.a)]
 const A=W(ix-2.86,iz+lato*.78),Av=W(ix-2.86,iz),u=moto?.12:-b.hl*.52,[cx]=local(g.p,v.x+f[0]*u,v.z+f[1]*u),e=Math.abs(cx-ix-1.05)<Math.abs(cx-ix+1.05)?1:-1
 const B=W(ix+e*1.05,iz+lato*.86),Bv=W(ix+e*1.05,iz),alto=W(ix+e*1.05,iz+lato*.32)
 const lati=[-1,1].map(j=>{const w=b.hw*(moto?.35:1),k=b.hw+.46;return {q:[v.x+f[0]*u+r[0]*w*j,v.z+f[1]*u+r[1]*w*j],p:[v.x+f[0]*u+r[0]*k*j,v.z+f[1]*u+r[1]*k*j]}}).sort((m,n)=>Math.hypot(m.p[0]-B[0],m.p[1]-B[1])-Math.hypot(n.p[0]-B[0],n.p[1]-B[1]))
 // il bocchettone vero del veicolo, dal lato della pompa: ci si ferma lì davanti con la mano destra all'altezza del foro
 const q=bocca?.(B[0],B[1])||null;let C=lati[0].p,Cv=lati[0].q,h=moto?1.02:.92;if(q){const [x,z]=q.f,k=moto?.6:.53;C=[q.su[0]-x*k+z*.15,q.su[2]-z*k-x*.15];Cv=[C[0]+x,C[1]+z];h=q.su[1]-ground(C[0],C[1])}
 const [ox,oz]=W(ix,iz);return {A,Av,B,Bv,alto,C,Cv,h,q,lontano:moto?.6:.53,moto,ost:[{x:v.x,z:v.z,a:v.a,hw:b.hw,hl:b.hl},{x:ox,z:oz,a:Math.abs(W(1,0)[0]-W(0,0)[0])>.5?Math.PI/2:0,hw:.78,hl:3.35}]}
}
/**
 * comincia il rifornimento. paga(litri) scala i soldi e restituisce il costo; soldi = quanto si può spendere; modo 'carta'|'contanti'.
 * Restituisce il motivo se non si può, altrimenti null.
 */
export function rifornisci(s,g,{soldi,modo,paga,suona,di,bocca}){
 const manca=100-(s.fuel??100);if(manca<1)return 'SERBATOIO GIÀ PIENO'
 const litri=Math.min(manca,Math.floor(soldi/PREZZO));if(litri<1)return 'NON BASTANO I SOLDI'
 const P=punti(s,g,bocca);if(Math.hypot(P.C[0]-P.B[0],P.C[1]-P.B[1])>4.6)return 'AVVICINA IL VEICOLO ALLA POMPA'
 const va=(da,a,x={})=>strada(da,a,P.ost).map(p=>({cammina:p,...x})),gira=(p,q)=>verso(p[0],p[1],q[0],q[1]),porta=[.2,1,-.3],n=v=>v.toFixed(1).replace('.',',')
 let messi=0,stop=false;const inizio=s.fuel??100,tubo={da:[P.alto[0],2.1,P.alto[1]]}
 const sm=k=>{k=Math.min(1,Math.max(0,k));return k*k*(3-2*k)},q=P.q,fronte=gira(P.C,P.Cv),dito=[.15,P.h,.17-P.lontano],largo=[.15+(P.moto?0:.07),P.h+(P.moto?.05:0),.24-P.lontano]
 // sportellino e tappo: prima si apre e si svita, alla fine si riavvita e si chiude
 const apre=q?[{tipo:'apre',meta:dito,meta2:largo,dur:1.7,inizio:()=>{act.bocca=q;act.sport=[0,0]},durante:()=>{const t=act.t;act.sport[0]=sm((t-.34)/.45);act.sport[1]=sm((t-.8)/.75);if(t>.34&&!act.clic){act.clic=1;suona('click')}}}]:[]
 const chiude=q?[...va(P.B,P.C),{dur:.2,a:fronte},{tipo:'apre',meta:largo,meta2:dito,dur:1.6,durante:()=>{const t=act.t;act.sport[1]=1-sm((t-.25)/.6);act.sport[0]=1-sm((t-.88)/.4)},fai:()=>{act.sport=[0,0];suona('click')}}]:[]
 const passi=[...va([s.x,s.z],P.A),{dur:.25,a:gira(P.A,P.Av)},{tipo:modo==='carta'?'carta':'contanti',dur:2,meta:[.05,1.18,-.5],inizio:()=>di(modo==='carta'?'INSERISCI LA CARTA':'INSERISCI LE BANCONOTE',2),fai:()=>{suona('tick');di('PAGAMENTO ACCETTATO · '+(q?'APRI IL SERBATOIO':'PRENDI LA PISTOLA'),2)}},
  ...(q?[...va(P.A,P.C),{dur:.25,a:fronte},...apre,...va(P.C,P.B)]:va(P.A,P.B)),{dur:.2,a:gira(P.B,P.Bv)},{tipo:'prende',dur:.7,meta:[.03,1.2,-.5],inizio:()=>di('PRENDI LA PISTOLA',1.2),fai:()=>{act.tubo=tubo;suona('click')}},...va(P.B,P.C,{tipo:'pistola',meta:porta}),{tipo:'pistola',meta:porta,dur:.3,a:fronte}]
 if(q)passi.push({tipo:'pistola',meta:porta,buco:q,dur:1,infila:k=>.001+1.999*k})
 const pieno=passi.length
 passi.push({tipo:'pistola',dur:1e9,meta:q?porta:[.04,P.h,P.moto?-.5:-.44],buco:q,infila:q?()=>2:undefined,inizio:()=>suona('click'),durante:dt=>{if(stop)return;messi=Math.min(litri,messi+PORTATA*dt);s.fuel=inizio+messi;di('BENZINA '+n(messi)+' L · '+n(messi*PREZZO)+' CR',.4);act.colpo=(act.colpo||0)+dt;if(act.colpo>.55){act.colpo=0;suona('pompa')}},fine:()=>stop||messi>=litri-1e-6,fai:()=>{suona('click');paga(messi)}},
  ...(q?[{tipo:'pistola',meta:porta,buco:q,dur:.8,infila:k=>2-1.999*k}]:[]),
  ...va(P.C,P.B,{tipo:'pistola',meta:porta}),{tipo:'pistola',meta:[.03,1.2,-.48],dur:.55,a:gira(P.B,P.Bv),fai:()=>{act.tubo=null;suona('click')}},{tipo:'prende',dur:.35,meta:[.03,1.2,-.45]},...chiude)
 const act=esegui(s,passi,()=>{s.did={act:'benzina'}})
 act.ferma=()=>{const i=act.indice();if(i<pieno){if(s.act===act)s.act=null}else if(i===pieno)stop=true}
 act.saldo=()=>{if(act.indice()===pieno&&!stop)paga(messi)}
 return null
}
