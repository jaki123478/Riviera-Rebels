// Radio in diretta. Su alcuni browser (Edge) il lettore normale resta muto coi flussi senza fine:
// qui il flusso si scarica a pezzi e si passa al lettore un po' per volta. Se non si può, si torna al lettore normale.
const KEEP=20 // secondi già ascoltati da tenere in memoria
/** Lettore di dirette. on(stato): 'aria' quando si sente, 'muta' quando non arriva niente da un po' */
export function tuner(on=()=>{}){
 const el=new Audio();el.preload='auto'
 let url='',id=0,stop=null,direct=false,seen=0,since=0,misses=0,heard=false
 const now=()=>performance.now(),wait=(t,e)=>new Promise(r=>t.addEventListener(e,r,{once:true}))
 function clear(){id++;stop?.abort();stop=null;el.pause();el.removeAttribute('src');el.load();heard=false;seen=0;since=now()}
 async function feed(me){
  const ms=new MediaSource(),cut=stop=new AbortController(),src=URL.createObjectURL(ms);el.src=src;el.play().catch(()=>{})
  const [r]=await Promise.all([fetch(url,{signal:cut.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}),ms.readyState==='open'?0:wait(ms,'sourceopen')]);URL.revokeObjectURL(src)
  const type=(r.headers.get('content-type')||'audio/mpeg').split(';')[0].replace('audio/aacp','audio/aac')
  if(!r.ok||!r.body||!MediaSource.isTypeSupported(type)){cut.abort();throw Error('flusso non leggibile')}
  const sb=ms.addSourceBuffer(type),rd=r.body.getReader()
  while(me===id){
   const {done,value}=await rd.read();if(done||me!==id)break
   if(sb.updating)await wait(sb,'updateend');sb.appendBuffer(value);await wait(sb,'updateend')
   const b=sb.buffered;if(!b.length)continue
   if(el.currentTime<b.start(0))el.currentTime=b.start(0)
   // dopo una pausa lunga riprende dal vivo; il già sentito si butta
   if(b.end(b.length-1)-el.currentTime>45)el.currentTime=b.end(b.length-1)-4
   if(el.currentTime-b.start(0)>KEEP*2){sb.remove(0,el.currentTime-KEEP);await wait(sb,'updateend')}
  }
 }
 function start(){
  clear();if(!url)return
  const me=id
  if(!direct&&window.MediaSource?.isTypeSupported?.('audio/mpeg'))feed(me).catch(()=>{if(me===id){direct=true;start()}})
  else{el.src=url;el.play().catch(()=>{})}
 }
 return {
  el,get url(){return url},get playing(){return heard},
  tune(u){if(u===url)return;url=u||'';direct=false;misses=0;start()},
  /** Da chiamare spesso: riparte da sola se si ferma o se il segnale cade. awake = il gioco è in primo piano */
  watch(awake=true){
   if(!url)return
   if(!awake){if(stop||el.src)clear();return}
   if(!el.src&&!stop)return start()
   if(el.paused)el.play().catch(()=>{})
   if(el.currentTime!==seen){seen=el.currentTime;since=now();if(!heard&&seen>.15){heard=true;misses=0;on('aria')}return}
   if(now()-since>(heard?6000:7000)){if(++misses===2)on('muta');direct=!direct&&misses%2===1;start()}
  }
 }
}
