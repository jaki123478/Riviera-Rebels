// Finestra di dialogo con i passanti: risposte a voce scelta con tasti 1-6, frecce, mouse o pad.
import {speakLine,crowdVoice} from './voice.js'
import {key,pad} from './tasti.js'
import {choices,speak,person} from './crime.js'
/** ctx: {sim(),data,save(),sound,woman(id)} */
export function dialogue(ctx){
 const el=document.createElement('div');el.id='talk';document.body.append(el)
 let ped=null,line='',sel=0,bye=0
 const list=()=>choices(ctx.sim())
 const draw=()=>{
  el.innerHTML='<b>'+ped.name+'</b><p></p>'+(bye?'':'<div>'+list().map(([,t],i)=>'<button data-t="'+i+'" class="'+(i===sel?'sel':'')+'">'+(pad.on?i===sel?'<kbd>'+key(0)+'</kbd> ':'':'<kbd>'+(i+1)+'</kbd> ')+t+'</button>').join('')+'</div>')
  el.querySelector('p').textContent=line
 }
 const close=()=>{const s=ctx.sim();if(s)s.talk=null;ped=null;bye=0;el.classList.remove('on')}
 const pick=i=>{
  const s=ctx.sim(),c=list()[i];if(!c||bye)return
  const r=speak(s,ped,c[0],ctx.data().credits,crowdVoice(ctx.woman(ped),ped.id));line=r.line;sel=i
  if(r.credits){ctx.data().credits+=r.credits;ctx.save()}
  if(r.loot)line+='  (+'+r.loot+' CR)'
  const sec=speakLine(ped.name,r.line,ctx.volume(),{crowd:crowdVoice(ctx.woman(ped),ped.id)});ctx.sound('click');if(r.end){bye=performance.now()+Math.max(1700,sec*1000+250);s.talk=null}
  draw()
 }
 el.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)pick(+b.dataset.t)})
 document.addEventListener('keydown',e=>{
  if(!ped)return
  if(e.repeat&&/Key|Digit|Enter/.test(e.code)&&!/Key[WASD]/.test(e.code)){e.stopImmediatePropagation();return}
  const n=list().length,d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)
  if(d)pick(d[1]-1)
  else if(e.code==='ArrowDown'){sel=(sel+1)%n;draw()}
  else if(e.code==='ArrowUp'){sel=(sel+n-1)%n;draw()}
  else if(e.code==='Enter'||e.code==='KeyF')pick(sel)
  else if(e.code==='Escape')close()
  else return
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 return {
  on:()=>!!ped&&!bye,
  open(p){const s=ctx.sim();if(p.down||p.scared>0||p.hands>0)return s.tell(p.hands>0?'HA LE MANI ALZATE':'NON VUOLE PARLARE',1.4);person(p,ctx.woman(p));ped=p;s.talk=p.id;sel=0;bye=0;line=p.friend?'Ehi, di nuovo tu! Dimmi.':s.armed>0?'Ehi… metti via quella cosa.':'Sì?';speakLine(p.name,line,ctx.volume(),{crowd:crowdVoice(ctx.woman(p),p.id)});el.classList.add('on');draw()},
  /** chiude se ti allontani, se succede qualcosa o dopo il saluto */
  tick(){if(!ped)return;const s=ctx.sim();if(!s?.parked||Math.hypot(ped.x-s.x,ped.z-s.z)>4.6||ped.down||bye&&performance.now()>bye)close()},
  pad(pressed){const n=list().length;if(pressed(13)){sel=(sel+1)%n;draw()}if(pressed(12)){sel=(sel+n-1)%n;draw()}if(pressed(0))pick(sel);if(pressed(1))close()},
  close
 }
}
