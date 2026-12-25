// Come risponde ogni cosa della città quando un veicolo ci finisce contro: rimbalzo, attrito, danno e suono per materiale.
// Panchine, tavolini, lavagne e lampioni antichi si staccano, volano e restano a terra. Solo logica: la grafica è in furniture.js.
import {collide} from './crash.js'
export const MATERIALI={
 muro:{bounce:.06,grip:.42,danno:1,suono:'crash'},          // palazzi, case, negozi: fermano di colpo
 ringhiera:{bounce:.07,grip:.3,danno:.95,suono:'crash'},    // balaustra e muretti di pietra
 albero:{bounce:.03,grip:.5,danno:1.18,suono:'legno'},      // tronco: tutta la forza in un punto solo
 palo:{bounce:.05,grip:.4,danno:.92,suono:'ferro'},         // semafori e pali che non cedono
 guardrail:{bounce:.1,grip:.05,danno:.42,suono:'lamiera'},  // lamiera che si piega e accompagna l'auto lungo la strada
 cordolo:{bounce:.14,grip:.1,danno:.88,suono:'spigolo'},     // gradino del marciapiede: prende il muso delle auto basse
 gomme:{bounce:.3,grip:.1,danno:.16,suono:'legno'},          // pile di gomme del kartodromo: assorbono il colpo
 veicolo:{bounce:.18,grip:.38,danno:.85,suono:'crash'}      // auto ferma: si sposta
}
/** peso in kg di quello che si può travolgere */
export const PESI={bench:55,outdoor_table_chair_set_01:34,standing_chalkboard_01:11,street_lamp_01:95,panchina:70,cestini:48,parchimetro:60,bici:18,monopattino:14,cassetta_posta:45}
/** cose travolte: elemento di street() → {x,y,z,a,tip,dx,dz,t…} */
export const spinti=new Map()
/** un veicolo b travolge la cosa del rettangolo o. Restituisce quanto conta l'urto per chi guida */
export function travolgi(o,b,c){
 const m=PESI[o.prop.m],q={x:o.x,z:o.z,a:0,hw:o.hw,hl:o.hl,m,vx:0,vz:0,w:0},k=collide(b,q,c,.16,.3),l=Math.hypot(q.vx,q.vz)||1
 spinti.set(o.prop,{x:o.x,z:o.z,y:0,a:0,vx:q.vx,vz:q.vz,w:Math.max(-7,Math.min(7,q.w)),vy:Math.min(4.6,k*.17),dx:q.vx/l,dz:q.vz/l,tip:0,end:o.prop.m==='street_lamp_01'||k<11?1.5:k<4?.4:3.1,t:0,k})
 return k*m/(m+b.m)*6
}
/** fa volare e fermare le cose travolte; dopo un po', lontano dagli occhi, tornano al loro posto */
export function volano(dt,x,z,fermo){
 for(const [k,s] of spinti){
  s.t+=dt;if(s.t>50&&Math.hypot(s.x-x,s.z-z)>170){spinti.delete(k);continue}
  if(s.still)continue
  s.vy-=9.8*dt;s.y+=s.vy*dt;if(s.y<=0){s.y=0;s.vy=s.vy<-1.6?-s.vy*.28:0}
  const f=Math.exp(-dt*(s.y>.02?.15:2.6)),nx=s.x+s.vx*dt,nz=s.z+s.vz*dt
  if(fermo(nx,nz)){s.vx*=-.25;s.vz*=-.25;s.w*=.5}else{s.x=nx;s.z=nz}
  s.vx*=f;s.vz*=f;s.w*=f;s.a+=s.w*dt;s.tip+=(s.end-s.tip)*(1-Math.exp(-dt*(2+s.k*.22)))
  if(s.t>1.2&&!s.y&&Math.hypot(s.vx,s.vz)<.08&&Math.abs(s.end-s.tip)<.02)s.still=true
 }
}
