import {mod,delta,mix} from './race.js'
export const lan=location.hostname==='127.0.0.1'&&/^\/[0-9a-f]{32}\/$/.test(location.pathname)
export function connect(s,prefs){
 s.people=new Map();s.traffic=[];s.net='Connessione'
 let busy=false,closed=false,first=true
 async function poll(){
  if(busy||closed)return
  busy=true
  try{
   const car=s.parked||s
   const msg=[car.x,car.z,mod(car.a,Math.PI*2),car.v,car.turn,+car.boost,+car.drift,0,prefs.paint,s.collected.size,+!!s.parked,s.x,s.z,mod(s.a,Math.PI*2),s.walk||0,s.nuoto?-1-Math.max(0,['rana','crawl','galla','tuffo'].indexOf(s.nuoto.stile)):s.jump||0].map(n=>Number(n).toFixed(3)).join(',')
   const body=await (await fetch('sync',{method:'POST',body:msg,signal:AbortSignal.timeout(3200)})).text()
   if(closed)return
   if(!/^\d/.test(body)){s.net=body==='FULL'?'Stanza piena':'Disconnesso';s.people.clear();return}
   const [id,...others]=body.split('|')
   if(first&&+id&&!s.parked){s.x=[5,-3,8,-8,2][id%5];s.z=48+Math.floor(+id/5)*7}
   first=false;s.net='P'+(+id+1)+' · '+(others.length+1)+'/100'
   const alive=new Set()
   for(const row of others){
     const [n,x,z,a,v,turn,boost,drift,brake,paint,coins,foot,px,pz,pa,walk,jump]=row.split(',').map(Number)
     alive.add(n)
     const last=s.people.get(n)
     s.people.set(n,{n,x,z,a,v,turn,boost,drift,brake,paint,coins,foot,px,pz,pa,walk,jump,X:last?.X??x,Z:last?.Z??z,A:last?.A??a})
   }
   for(const key of s.people.keys())if(!alive.has(key))s.people.delete(key)
  }catch{s.net='Connessione persa';s.people.clear()}finally{busy=false}
 }
 poll();const timer=setInterval(poll,100)
 return ()=>{closed=true;clearInterval(timer);navigator.sendBeacon('sync','leave')}
}
export function smooth(o,dt){
 const k=1-Math.exp(-dt*13)
 o.X=mix(o.X,o.x,k);o.Z=mix(o.Z,o.z,k);o.A+=delta(o.a,o.A)*k
}
