// Schermata della mappa: elenco dei luoghi per genere, zoom, trascinamento e segnalino, con mouse, dita e controller. Il disegno è in atlante.js.
import {Vista,disegna,tocca,elenco,strada,GENERI} from './atlante.js'
import {SEGNI} from './luoghi.js'
import {S} from './free.js'
import {suScalo} from './aeroporto.js'
const metri=d=>d<1000?Math.round(d/10)*10+' m':(d/1e3).toFixed(1).replace('.',',')+' km',sicuro=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
/** segnalino per un punto qualsiasi: sulla strada più vicina, o dove hai toccato se è in aeroporto; in mare niente */
export function segnalino(x,z){if(suScalo(x,z))return {x,z,name:'AEROPORTO'};if(z>S+60)return null;const q=strada(x,z);return q&&q.d<130?{x:q.x,z:q.z,name:'SEI ARRIVATO'}:null}
export class Mappa{
 /** o = {sim(), aperta(), meta(sim), percorso(x,z,x,z), fatto(id), pad(), suono(nome), tasto(n), modo()} */
 constructor(o){Object.assign(this,o);this.v=new Vista();this.genere=0;this.scelto=this.sotto=this.mira=null;this.segni=[];this.dita=new Map();this.L=[]}
 leads(){return (this.sim().leads||[]).map(l=>({...l,fatto:this.fatto(l.id)}))}
 /** elenco dei luoghi del genere scelto, dal più vicino */
 righe(){const s=this.sim();this.L=elenco(this.genere,s.x,s.z,this.leads());return this.L.map((q,i)=>'<button class="luogo" data-n="'+i+'">'+(q.lavoro?'<u style="background:'+(q.lavoro.fatto?'#58b368':q.lavoro.color||'#ffd23e')+'">'+(q.lavoro.edificio?q.lavoro.fatto?'✓':'!':q.lavoro.letter)+'</u>':'<svg viewBox="0 0 24 24"><path fill="'+SEGNI[q.t][1]+'" fill-rule="evenodd" d="'+SEGNI[q.t][2]+'"/></svg>')+'<b>'+sicuro(q.nome)+'</b><i>'+metri(q.d)+'</i></button>').join('')||'<p>Nessun lavoro in questo momento.</p>'}
 carta(){return '<div class="carta"><canvas id="atlas" aria-label="Mappa di Riva Nova"></canvas><div class="lente"><button class="salta" data-lente="1.5" tabindex="-1" aria-label="Ingrandisci">+</button><button class="salta" data-lente=".667" tabindex="-1" aria-label="Rimpicciolisci">−</button><button class="salta" data-lente="io" tabindex="-1" aria-label="Dove sono">◎</button><button class="salta" data-lente="tutto" tabindex="-1" aria-label="Tutta la mappa">⤢</button></div><p id="atlasinfo"></p></div>'}
 cambia(dir){this.genere=(this.genere+dir+GENERI.length)%GENERI.length;this.scelto=this.sotto=null;this.mira={tutto:true}}
 /** collega la schermata appena scritta; prima = appena aperta dal gioco */
 aggancia(prima){
  const c=this.c=document.getElementById('atlas'),l=document.querySelector('.luoghi'),s=this.sim();if(prima){this.scelto=this.sotto=null;this.guida=false;this.apre=true;this.mira=null}
  this.dita.clear();this.strada=null;this.sporca=true;this.info()
  l.addEventListener('focusin',e=>{const q=this.L[e.target.dataset.n];if(!q)return;this.guida=false;if(this.modo()==='kb'&&e.target.matches(':hover')){this.sotto=q;this.sporca=true}else this.scegli(q,e.target)})
  l.addEventListener('pointerleave',()=>{this.sotto=null;this.sporca=true})
  l.addEventListener('click',e=>{const b=e.target.closest('.luogo'),q=b&&this.L[b.dataset.n];if(q){this.scegli(q);this.segna(q)}})
  this.c.parentNode.querySelector('.lente').addEventListener('click',e=>{const f=e.target.dataset.lente;if(!f)return;this.suono('click');if(f==='tutto')this.mira={tutto:true};else if(f==='io')this.mira={x:s.x,z:s.z,k:Math.max(this.v.k,1.3)};else this.lente(+f)})
  c.addEventListener('wheel',e=>{e.preventDefault();const [x,y]=this.punto(e);this.mira=null;this.v.zoom(Math.exp(-Math.max(-160,Math.min(160,e.deltaMode?e.deltaY*32:e.deltaY))*.0022),x,y);this.sporca=true},{passive:false})
  c.addEventListener('pointerdown',e=>{if(e.button>0)return;c.setPointerCapture?.(e.pointerId);const [x,y]=this.punto(e);this.dita.set(e.pointerId,{x,y});if(this.dita.size===1)this.mosso=0;this.mira=null;this.guida=false})
  c.addEventListener('pointermove',e=>{const [x,y]=this.punto(e),d=this.dita.get(e.pointerId);if(!d){if(e.pointerType!=='touch')this.passa(x,y);return}
   const altre=[...this.dita.values()].filter(o=>o!==d);if(altre.length){const o=altre[0],a=Math.hypot(d.x-o.x,d.y-o.y),b=Math.hypot(x-o.x,y-o.y);if(a>8&&b>8)this.v.zoom(b/a,(x+o.x)/2,(y+o.y)/2);this.v.sposta((x-d.x)/2,(y-d.y)/2);this.mosso=99}else{this.mosso+=Math.hypot(x-d.x,y-d.y);if(this.mosso>5)this.v.sposta(x-d.x,y-d.y)}
   d.x=x;d.y=y;this.sporca=true;c.style.cursor=this.mosso>5?'grabbing':''})
  const su=e=>{const d=this.dita.get(e.pointerId);if(!d)return;this.dita.delete(e.pointerId);c.style.cursor='';if(e.type==='pointerup'&&this.mosso<=5&&!this.dita.size)this.clic(d.x,d.y)};for(const k of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(k,su)
  c.addEventListener('pointerleave',()=>{if(this.sotto){this.sotto=null;this.sporca=true}})
  if(!this.gira){this.gira=true;const giro=t=>{if(!this.c?.isConnected||!this.aperta()){this.gira=false;return}this.passo(t);requestAnimationFrame(giro)};requestAnimationFrame(giro)}
 }
 punto(e){const r=this.c.getBoundingClientRect();return [(e.clientX-r.left)*this.v.w/r.width,(e.clientY-r.top)*this.v.h/r.height]}
 passa(x,y){const q=tocca(this.segni,x,y);this.c.style.cursor=q?'pointer':'';if(q!==this.sotto&&(q?.nome!==this.sotto?.nome||q?.x!==this.sotto?.x)){this.sotto=q;this.sporca=true}}
 tutto(){this.guida=false;this.mira={tutto:true}}
 lente(f){this.mira=null;this.v.zoom(f);this.sporca=true}
 /** porta il luogo al centro e lo accende */
 scegli(q,riga){this.scelto=q;this.sotto=null;this.mira={x:q.x,z:q.z,k:Math.max(this.v.k,1.35)};this.sporca=true;(riga||document.querySelector('.luogo[data-n="'+this.L.findIndex(o=>o.nome===q.nome&&o.x===q.x&&o.z===q.z)+'"]'))?.scrollIntoView({block:'nearest'});this.bottone();this.info()}
 /** mette il luogo sul navigatore; se c'era già lo toglie */
 segna(q){const s=this.sim(),via=s.pin&&Math.hypot(s.pin.x-q.x,s.pin.z-q.z)<1;s.pin=via?null:{x:q.x,z:q.z,name:q.nome.toUpperCase()};this.strada=null;this.sporca=true;this.suono('click');this.info(q.nome+(via?' · tolto dal navigatore':' · segnato sul navigatore'))}
 clic(x,y){const s=this.sim(),q=tocca(this.segni,x,y,8);if(q){const o={x:q.x,z:q.z,t:q.t,nome:q.nome,lavoro:q.lavoro};this.scegli(o);this.mira=null;this.segna(o);return}
  if(s.pin){const [a,b]=this.v.schermo(s.pin.x,s.pin.z);if(Math.hypot(a-x,b-12-y)<22){s.pin=null;this.strada=null;this.sporca=true;this.suono('click');this.info('Segnalino tolto');return}}
  const p=segnalino(...this.v.mondo(x,y));if(p){s.pin=p;this.scelto=null;this.bottone();this.strada=null;this.sporca=true;this.suono('click');this.info('Segnalino sul navigatore')}}
 /** tasto X del controller: segna il punto nel mirino o il luogo scelto */
 mirino(){if(this.guida)this.clic(this.v.w/2,this.v.h/2);else if(this.scelto)this.segna(this.scelto)}
 bottone(){const b=document.querySelector('.atlas [data-act="travel"] em');if(b)b.textContent=this.scelto?'Portami qui':'Scegli un luogo'}
 info(t){const e=document.getElementById('atlasinfo');if(!e)return;const T=this.tasto,m=this.modo();e.textContent=t||(m==='pad'?T(7)+' e '+T(6)+' zoom · levetta destra sposta · '+T(0)+' o '+T(2)+' segna sul navigatore · '+T(3)+' portami qui':m==='touch'?'Due dita per lo zoom · trascina per spostarti · tocca un luogo per segnarlo':'Rotella per lo zoom · trascina per spostarti · clic su un luogo per segnarlo')}
 passo(t){
  const c=this.c,v=this.v,dt=Math.min(.05,(t-(this.t||t))/1e3)||.016,dpr=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight,s=this.sim();this.t=t;if(!w||!h||!s)return
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)||v.w!==w||v.h!==h){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);v.misura(w,h);this.sporca=true}
  if(this.apre){this.apre=false;if(v.k<v.minimo*1.15)v.tutto();else v.vai(s.x,s.z)}
  const p=this.pad();if(p){if(p.x||p.y){this.mira=null;this.guida=true;v.sposta(-p.x*dt*950,-p.y*dt*950);this.sporca=true}if(p.zoom){this.mira=null;v.zoom(Math.exp(p.zoom*dt*1.9));this.sporca=true}if(this.guida){const q=tocca(this.segni,w/2,h/2,10);if(q?.nome!==this.sotto?.nome){this.sotto=q;this.sporca=true}}}
  if(this.mira){const m=this.mira,f=1-Math.exp(-dt*8),k=m.tutto?v.minimo:Math.min(v.massimo,Math.max(v.minimo,m.k)),a=[v.k,v.x,v.z];v.k*=Math.pow(k/v.k,f);if(!m.tutto){v.x+=(m.x-v.x)*f;v.z+=(m.z-v.z)*f}v.dentro();if(Math.abs(a[0]/v.k-1)<.0008&&Math.hypot(a[1]-v.x,a[2]-v.z)*v.k<.15)this.mira=null;this.sporca=true}
  if(!this.sporca)return;this.sporca=false
  const n=this.meta(s);if(!n)this.strada=null;else if(!this.strada||this.strada.x!==n.x||this.strada.z!==n.z)this.strada={x:n.x,z:n.z,p:this.percorso(s.x,s.z,n.x,n.z)}
  const g=c.getContext('2d');this.segni=disegna(g,v,{me:{x:s.x,z:s.z,a:s.a},meta:n&&{x:n.x,z:n.z,missione:!!s.goal},percorso:this.strada?.p,presi:s.collected,leads:this.leads(),genere:this.genere,scelto:this.scelto,sotto:this.sotto,mirino:this.guida&&this.modo()==='pad',amici:s.people?[...s.people.values()].filter(q=>q.px!==undefined).map(q=>({x:q.px,z:q.pz,nome:q.nick||''})):[],fuori:[[w-62,h-190,62,190]]},dpr);if(this.segni.ancora)this.sporca=true
 }
}
