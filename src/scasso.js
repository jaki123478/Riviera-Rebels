// Scassinare un'auto ferma: il protagonista va alla portiera, infila la lamina tra vetro e guarnizione, la muove finché la serratura cede, apre e sale. L'antifurto parte a metà lavoro.
import {esegui,strada,verso} from './gesti.js'
/** q = auto, lato = -1 sinistra / 1 destra, sali() = quando la portiera è aperta. Muoversi prima della fine annulla tutto */
export function scassina(s,q,lato,sali){
 const c=Math.cos(q.a),n=Math.sin(q.a),w=q.ride.size.hw+.47,x=q.x+lato*c*w+n*.3,z=q.z+lato*n*w-c*.3,guarda=verso(x,z,x-lato*c,z-lato*n),alto=/urus|ghost|rs6/.test(q.ride.kind)?.22:0
 const giro=strada([s.x,s.z],[x,z],[{x:q.x,z:q.z,a:q.a,hw:q.ride.size.hw,hl:q.ride.size.hl}],.4)
 let tic=0,suona=false
 return esegui(s,[...giro.map(p=>({cammina:p,v:2.1})),
  {tipo:'scassina',dur:3.4,a:guarda,meta:[.07,.97+alto,-.4],meta2:[.05,.83+alto,-.42],inizio:()=>s.tell('FORZI LA SERRATURA…',2.6),durante:(dt,act)=>{const k=Math.floor(act.t/.42);if(k!==tic){tic=k;s.fx('lamina')}if(!suona&&act.t>1.9){suona=true;s.antifurto=Math.max(s.antifurto||0,9)}},fai:()=>s.fx('serratura')},
  {tipo:'maniglia',dur:.75,a:guarda,meta:[.1,.78+alto,-.4]}],()=>sali(),{libero:true,scasso:q})
}
