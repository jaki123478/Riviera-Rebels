// Dinamica dell'auto (e della moto) di chi gioca: motore con le marce, freni, gomme che tengono fino a un limite, peso che si sposta.
// v = velocità in avanti, vx = velocità di lato (destra positiva), yaw = rotazione. Solo logica: niente grafica.
import {clamp,mix,gear} from './race.js'
export const TUNE={
 traction:11.2,   // spinta massima da fermo, m/s²
 power:240,       // potenza per massa: oltre i 80 km/h l'accelerazione cala come 1/v
 brake:27,        // frenata piena sull'asciutto: da 100 km/h ci si ferma in una quindicina di metri
 brakeWet:.45,    // quanta parte della tenuta persa sul bagnato conta in frenata
 coast:1.7,       // freno motore
 grip:15.5,       // tenuta laterale massima dell'asfalto asciutto
 wet:.3,          // quanta tenuta toglie la strada bagnata o le gomme finite
 base:2.65,       // passo tra gli assi, metri
 lock:.6,         // angolo massimo delle ruote davanti, radianti
 bite:7.5         // quanto in fretta le gomme fermano lo scivolamento laterale
}
/**
 * Un passo di guida. s: stato del veicolo (v, vx, a, turn, spec, vtype); i: {gas,brake,steer,hand,boost,wet,max}.
 * Aggiorna anche s.ax e s.ay (accelerazioni per molleggio e telecamera) e s.slide (0..1: quanto strisciano le gomme).
 */
export function wheels(s,dt,i){
 const T=TUNE,p=s.spec||{},bike=s.vtype==='moto',wet=clamp(i.wet||0,0,1),v0=s.v,speed=Math.abs(s.v),top=i.max||66
 // lo sterzo gira più piano quando si va forte e torna dritto da solo
 const back=Math.abs(i.steer)<Math.abs(s.turn)||i.steer*s.turn<0
 s.turn=mix(s.turn,i.steer,1-Math.exp(-dt*(back?10:clamp(9.5-speed*.13,4.2,9.5))))
 if(!i.steer&&Math.abs(s.turn)<.012)s.turn=0
 const mu=1-wet*T.wet,grip=T.grip*mu*(p.grip||1)
 // motore: trazione da fermo, poi potenza; a ogni cambiata un attimo di respiro
 const g=s.v>0?gear(s.v)[0]:1;if(g>(s.gearNow||1)){s.gearNow=g;if(i.gas)s.shift=.13}else if(g<s.gearNow&&gear(Math.max(0,s.v+2.5))[0]<s.gearNow)s.gearNow=g;s.shift=Math.max(0,(s.shift||0)-dt)
 let a=0
 const grab=T.brake*(1-wet*T.wet*T.brakeWet)*(p.brake||1)
 // si ferma del tutto, un attimo, e solo dopo innesta la retromarcia
 s.halt=s.v>.6?.28:Math.max(0,(s.halt||0)-dt)
 if(i.brake)a=s.v>.2?-Math.min(grab*(.35+.65*i.brake),s.v/dt):s.halt>0?0:-5.2*i.brake
 else if(i.boost)a=Math.min(T.traction*1.35*mu,430/Math.max(6,speed))
 else if(i.gas)a=s.v<-.2?grab*i.gas:Math.min(T.traction*mu,T.power/Math.max(6,speed))*(p.accel||1)*i.gas*(s.shift>0&&g>1?.25:1)
 // aria: calibrata perché in piano la spinta finisca proprio alla velocità massima del modello
 const drag=T.power*(p.accel||1)/top**3*speed*speed+(a&&!i.brake?.25:T.coast)
 s.v+=a*dt
 s.v-=Math.sign(s.v)*Math.min(Math.abs(s.v),(drag+(i.hand?5.5*mu:0))*dt)
 s.v=clamp(s.v,-9,i.boost?86:Math.max(top,Math.min(86,v0)))
 // quanto vorrebbe girare lo sterzo e quanto permettono le gomme: chi entra troppo forte allarga
 const angle=T.lock/(1+speed*.042),want=s.v*Math.tan(s.turn*angle)/T.base*(p.turn||1)
 const spare=Math.sqrt(1-(Math.min(1,i.brake||0)*.5)**2),hold=grip*spare,max=hold/Math.max(4.5,speed)
 const power=!bike&&i.gas>.7&&speed>4&&speed<15&&Math.abs(s.turn)>.75?1.12:1
 const limit=max*(i.hand?1.42:power),yaw=clamp(want,-limit,limit)
 const over=clamp((Math.abs(want)-max)/(max||1),0,1)
 s.yaw=mix(s.yaw||0,yaw,1-Math.exp(-dt*(i.hand?6:11)))
 s.a+=s.yaw*dt
 // la velocità resta dov'era: girando il muso nasce uno scivolamento di lato che le gomme riassorbono finché tengono
 const side=hold*(i.hand?.6:1.12),push=clamp(-s.vx*T.bite,-side,side)
 s.v+=s.yaw*s.vx*dt
 s.vx+=(-s.yaw*s.v+push)*dt
 if(speed<1)s.vx*=Math.exp(-dt*8)
 // strisciare costa velocità
 const slip=Math.abs(s.vx)/Math.max(6,speed),rub=(over*2.6+Math.max(0,slip-.12)*9)*mu
 s.v-=Math.sign(s.v)*Math.min(Math.abs(s.v),rub*dt)
 s.slide=clamp(Math.max(slip>.2?(slip-.2)*3:0,i.hand&&speed>6?.6:0,over>.55&&speed>9?(over-.55)*1.6:0),0,1)
 s.ax=mix(s.ax||0,(s.v-v0)/dt,1-Math.exp(-dt*14));s.ay=mix(s.ay||0,s.yaw*s.v,1-Math.exp(-dt*14))
}
export const WHEELIE={
 start:3.2,       // velocità minima per staccare la ruota, m/s
 low:.24,high:.66, // angolo con lo stick poco o tutto giù, radianti
 pull:15,damp:6.2,// quanto in fretta sale e quanto è stabile
 fall:7.5,        // rientro a terra quando lasci
 brake:22,        // il freno la fa scendere subito
 nose:.13         // di quanto si alza dietro in una staccata violenta
}
/** Impennata: i = {pull 0..1, gas, brake}. s.wheelie > 0 ruota davanti alzata, < 0 dietro alleggerita in frenata */
export function wheelie(s,dt,i){
 const W=WHEELIE,v=Math.abs(s.v);let a=s.wheelie||0,w=s.wheelieV||0;s.landed=0
 const up=s.vtype==='moto'&&s.v>W.start&&!i.brake&&!i.flat?clamp((i.pull-.3)/.6,0,1):0
 if(up>0){const want=(W.low+(W.high-W.low)*up)*(.72+.28*clamp(i.gas,0,1))*clamp((s.v-W.start)/4,.3,1);w+=((want-a)*W.pull-w*W.damp)*dt}
 else if(a>0)w-=(W.fall+(i.brake?W.brake*i.brake:0))*dt
 else{
  const dive=s.vtype==='moto'&&i.brake>.6&&s.v>7?-W.nose*i.brake:0;w=0;a+=(dive-a)*(1-Math.exp(-dt*(dive?7:12)));if(Math.abs(a)<1e-3)a=0
 }
 a=Math.min(.78,a+w*dt)
 if(w<0&&a<=0&&(s.wheelie||0)>0){s.landed=-w;a=0;w=0}
 if(a>.12){s.wheelT=(s.wheelT||0)+dt;s.wheelM=(s.wheelM||0)+v*dt}
 s.wheelie=a;s.wheelieV=w
}
