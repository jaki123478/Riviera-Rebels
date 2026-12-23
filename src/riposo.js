// Sedersi, sdraiarsi, sauna e idromassaggio: il personaggio va al posto, si gira, si siede davvero e resta lì finché non ci si muove. La visuale resta libera. Solo tempi e posizioni.
import {esegui} from './gesti.js'
import {ricovera} from './cura.js'
/**
 * Si siede al posto {x,z,a} (bacino sul punto, guardando verso a). alto = altezza della seduta; dopo secondi "seduto()" conta come riposo fatto;
 * dritto = entra e esce con una dissolvenza (vasche), niente passi.
 */
export function siediti(s,posto,{alto=.47,secondi=4,seduto=()=>{},alzato=()=>{},mentre,salta}={}){
 const {x,z,a}=posto,d=Math.hypot(s.x-x,s.z-z)||1,k=Math.min(d,.78)/d,via=[x+(s.x-x)*k,z+(s.z-z)*k]
 const fermo=()=>{
  let fine=false,conto=0
  const alza=()=>{if(fine)return;fine=true;if(salta){salta();s.x=via[0];s.z=via[1];s.act=null;alzato();return}esegui(s,[{siede:0,alto,dur:1.05,sposta:via}],alzato,{siede:1,alto,a:act.a})}
  const act=s.act={kind:'relax',x,z,a,alto,siede:1,t:0,v:0,gesto:null,libero:true,ferma:alza,passo(dt){act.t+=dt;s.x=x;s.z=z;s.a=a;mentre?.(dt,act.t);if(!conto&&act.t>secondi){conto=1;s.did={act:'relax'};seduto()}if(s.stars>1&&act.t>1)alza()}}
 }
 if(salta){salta();s.x=x;s.z=z;s.a=s.look=a;fermo();return}
 esegui(s,[{cammina:via,v:1.5,a},{a,dur:.32},{siede:1,alto,dur:1.1,sposta:[x,z],a}],fermo)
}
/** si sdraia su un lettino: stessa scena del letto, più breve e senza dormire */
export const sdraiati=(s,posto,{alto=.44,dopo,mentre,durata=40,posa}={})=>ricovera(s,posto,{posa,misure:{alto:alto+.02,bordo:alto,durata,alSecondo:2,minimo:durata},dopo,mentre})
