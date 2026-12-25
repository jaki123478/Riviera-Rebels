// Ricovero in ospedale: ti siedi sul bordo del letto, ti sdrai, il monitor suona e la salute risale piano. Solo tempi e posizioni; le pose le fa human.js.
import {esegui} from './gesti.js'
export const RICOVERO={alto:.8,bordo:.72,durata:18,alSecondo:7,minimo:6}
/** letto = {x,z,a}: piedi e verso di chi è sdraiato; dopo(fatto) quando ci si rialza; mentre(t) a ogni passo; misure = altezze e tempi diversi dall'ospedale */
export function ricovera(s,letto,{suona=()=>{},dopo=()=>{},mentre=()=>{},misure,posa}={}){
 const {x,z,a}=letto,f=[Math.sin(a),-Math.cos(a)],c=[x-f[0]*.8,z-f[1]*.8],r=[-f[1],f[0]],l=Math.sign((s.x-c[0])*r[0]+(s.z-c[1])*r[1])||1,n=[r[0]*l,r[1]*l],verso=Math.atan2(n[0],-n[1])
 const su=[c[0]+n[0]*.32,c[1]+n[1]*.32],via=[c[0]+n[0]*.86,c[1]+n[1]*.86],R={...RICOVERO,...misure}
 return esegui(s,[{cammina:via,v:1.2,a:verso},{siede:1,alto:R.bordo,dur:1.15,sposta:su,a:verso},{tipo:null,dur:.5}],()=>{
  let bip=0,finito=false;const inizio=s.hp
  const alza=()=>{if(finito)return;finito=true;s.x=su[0];s.z=su[1];s.a=verso;esegui(s,[{siede:0,alto:R.bordo,dur:1.1,sposta:via,a:verso}],()=>dopo(s.hp-inizio),{siede:1,alto:R.bordo,a:verso})}
  const act=s.act={kind:'letto',posa,x,z,a,alto:R.alto,t:0,v:0,ferma:alza,passo(dt){act.t+=dt;mentre(act.t);s.hp=Math.min(100,s.hp+dt*R.alSecondo);if((bip-=dt)<0){bip=1.05;suona('monitor')}if(s.stars||act.t>R.durata||s.hp>=100&&act.t>R.minimo)alza()}}
 })
}
/** sdraia subito sul letto senza camminarci fino accanto (es. risveglio in ospedale) */
export function sdraiaSubito(s,letto,{suona=()=>{},dopo=()=>{},mentre=()=>{},misure,posa}={}){
 const {x,z,a}=letto,f=[Math.sin(a),-Math.cos(a)],c=[x-f[0]*.8,z-f[1]*.8],r=[-f[1],f[0]],l=Math.sign((s.x-c[0])*r[0]+(s.z-c[1])*r[1])||1,n=[r[0]*l,r[1]*l],verso=Math.atan2(n[0],-n[1])
 const su=[c[0]+n[0]*.32,c[1]+n[1]*.32],via=[c[0]+n[0]*.86,c[1]+n[1]*.86],R={...RICOVERO,...misure}
 let bip=0,finito=false;const inizio=s.hp
 const alza=()=>{if(finito)return;finito=true;s.x=su[0];s.z=su[1];s.a=verso;esegui(s,[{siede:0,alto:R.bordo,dur:1.1,sposta:via,a:verso}],()=>dopo(s.hp-inizio),{siede:1,alto:R.bordo,a:verso})}
 const act=s.act={kind:'letto',posa,x,z,a,alto:R.alto,t:0,v:0,ferma:alza,passo(dt){act.t+=dt;mentre(act.t);s.hp=Math.min(100,s.hp+dt*R.alSecondo);if((bip-=dt)<0){bip=1.05;suona('monitor')}if(s.stars||act.t>R.durata||s.hp>=100&&act.t>R.minimo)alza()}}
 return act
}
