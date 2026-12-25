// Spiaggia attrezzata: dove possono andare le barche nella baia, noleggio dei pedalò, bagnino in torretta, venditore di cocco sulla riva, ombrelloni che la sera si chiudono. Solo regole e misure; forme in spiaggiaviva.js e pedalo3d.js.
import {BAIA,riva,quotaBaia,LIDOA,ZT,Z0,XT} from './baia.js'
import {bagnino} from './movimenti/bagnino.js'
import {venditore} from './movimenti/venditore.js'
const H=Math.PI/2
export const NOLEGGIO=15
/** torretta di salvataggio: centro e quota del pavimento; guarda il mare */
export const TORRE={x:61,z:BAIA.z+12,piano:2.287}
/** i quattro pedalò a riva, con la prua al largo */
export const PEDALO=[0,1,2,3].map(i=>{const z=BAIA.z-113+i*4.4;return {x:riva(z)+1.9,z,a:H}})
/** x più vicina a terra dove una barca galleggia ancora; piatta = pedalò, che pesca pochi centimetri */
export const pescaggio=(z,piatta)=>z>ZT-6&&z<-392?XT+(piatta?6.4:8):z>Z0-2&&z<=ZT-6?riva(z)+(piatta?1.5:8.5):22.4
/** limite nord delle barche: il molo di scogli della baia */
export const NORD=Z0+4
/** com'è la spiaggia adesso: la grafica scrive sera (0..1) e maltempo (0..1) */
export const cielo={sera:0,brutto:0,inverno:0}
/** vero quando bagnino e venditore sono al lavoro */
export const aperta=()=>cielo.sera<.4&&cielo.brutto<.35&&!cielo.inverno
/** 1 = ombrelloni chiusi */
export const chiudi=()=>cielo.inverno||cielo.brutto>.35||cielo.sera>.45?1:0

// ---- venditore: cammina sulla battigia davanti alla torretta e ogni 18 metri si ferma a chiamare ----
const DA=-566,LUNGA=54
export const VENDE={x:0,z:DA,on:false,chiama:0,verso:1}
export const LISTINO_COCCO=[['Cocco fresco a spicchi',5,14],['Cocomero ghiacciato',6,16],['Bombolone alla crema',4,12],['Acqua freschissima',3,8,1]]
/** posizione, verso e passo del venditore al tempo t */
export function giroVenditore(t){const q=venditore(t,LUNGA),z=DA+q.x;return {x:riva(z)-2.3,z,a:q.fermo?-H:q.verso>0?Math.PI:0,passo:q.fermo?0:1.1,chiama:q.chiama,verso:q.verso}}
export const postoVenditore=s=>VENDE.on&&Math.hypot(s.x-VENDE.x,s.z-VENDE.z)<2.3?{act:'store',desk:'cocco',label:'Compra dal venditore di cocco',stand:{kind:'cocco',name:'Cocco bello',x:VENDE.x,z:VENDE.z}}:null
const VOCI=['Cocco! Cocco bello, cocco fresco!','Cocomero, bomboloni! Venite a riva!','Cocco bello! Lo sbuccio al momento!']

// ---- le due persone in più dello stabilimento sud: indici nell'elenco di baia.js ----
const giu=LIDOA.vita;let detto=-99,fischiato=-99,prima=0
/** posa del bagnino: guarda a destra e a sinistra, alza il binocolo, fischia e richiama con il braccio */
export function posaBagnino(h,t){
 const q=bagnino(t),S=h.h.style;S.talk=0;S.hands=0;h.a=H+q.testa*.42
 S.gesto=q.binocolo>.05?{tipo:'binocolo',t:1,dur:1,k:q.binocolo}:q.braccio>.05?{tipo:'richiama',t:1,dur:1,meta:[.34+.3*q.saluto,1.2+.72*q.braccio,-.2-.12*q.braccio]}:null
 return q
}
LIDOA.vita=(P,t,s)=>{
 giu(P,t,s);const n=P.length,b=P[n-2],v=P[n-1];if(!b||!v)return
 const q=posaBagnino(b,t),d=s?Math.hypot(s.x-TORRE.x,s.z-TORRE.z):99
 if(q.fischio&&aperta()&&d<70&&t-fischiato>6){fischiato=t;s.fx?.('fischietto')}
 const g=giroVenditore(t),dt=Math.min(.1,Math.max(0,t-prima));prima=t;v.a+=Math.atan2(Math.sin(g.a-v.a),Math.cos(g.a-v.a))*Math.min(1,dt*5);Object.assign(v,{x:g.x,z:g.z,passo:g.passo});VENDE.x=g.x;VENDE.z=g.z;VENDE.chiama=g.chiama;VENDE.on=aperta()
 v.h.style.suolo=quotaBaia(g.x,g.z);v.h.style.talk=0;v.h.style.gesto={tipo:'cassetta',t:1,dur:1}
 if(VENDE.on&&g.chiama>.3&&s?.parked&&t-detto>26&&Math.hypot(s.x-g.x,s.z-g.z)<16&&!s.lines?.length){detto=t;s.lines?.push({who:'Venditore di cocco',text:VOCI[Math.floor(t)%VOCI.length],t:3.2})}
}
LIDOA.salta=(i,s)=>i>=LIDOA.people.length-2&&!aperta()
