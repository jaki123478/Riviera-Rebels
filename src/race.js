import {CatmullRomCurve3,Vector3} from 'three'
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
export const mix=(a,b,t)=>a+(b-a)*t
export const mod=(a,b)=>(a%b+b)%b
export function delta(a,b){return mod(a-b+Math.PI,Math.PI*2)-Math.PI}
export const names=['Pilota 07','Alba','Turbo','Duna','Nico','Saetta']
export const paints=['#fff5da','#fe3f32','#1bc5c8','#ff7a18','#8861ef','#1348b8']
export const circuits=[
 {name:'Costa Rossa',area:'Riviera', h:6, nodes:[[0,0],[0,-160],[-72,-310],[-245,-372],[-400,-328],[-540,-360],[-632,-260],[-564,-114],[-555,45],[-435,168],[-273,119],[-155,240],[-36,195]]},
 {name:'Passo del Sole',area:'Montagna',h:17,nodes:[[0,0],[0,-185],[85,-310],[-40,-455],[-215,-370],[-330,-464],[-465,-451],[-597,-307],[-528,-207],[-326,-253],[-256,-130],[-406,-32],[-591,16],[-595,160],[-445,257],[-280,170],[-115,278],[-14,194]]},
 {name:'Porto Azzurro',area:'Città',h:4,nodes:[[0,0],[0,-230],[-82,-306],[-168,-440],[-260,-400],[-313,-255],[-462,-265],[-576,-394],[-722,-317],[-747,19],[-655,136],[-517,104],[-500,-65],[-378,-103],[-286,44],[-271,199],[-145,306],[-30,244]]}
]
function route(cfg,id){
 const path=new CatmullRomCurve3(cfg.nodes.map(([x,z])=>new Vector3(x,0,z)),true)
 path.arcLengthDivisions=4000
 const L=Math.round(path.getLength())
 const points=Array.from({length:L},(_,i)=>{
   const a=i/L*Math.PI*2,v=path.getPointAt(i/L),d=path.getTangentAt(i/L)
   return {x:v.x,z:v.z,y:13+cfg.h*(1-Math.cos(2*a)+.34*Math.sin(5*a)),a:Math.atan2(d.x,-d.z)}
 })
 const at=i=>points[mod(i,L)]
 for(let i=0;i<L;i++){
   points[i].k=delta(at(i+6).a,at(i-6).a)/12
   points[i].pitch=Math.atan((at(i+2).y-at(i-2).y)/4)
 }
 function sample(s,x=0){
   const i=Math.floor(s),f=s-i,p=at(i),q=at(i+1),a=p.a+delta(q.a,p.a)*f
   return {x:mix(p.x,q.x,f)+x*Math.cos(a),z:mix(p.z,q.z,f)+x*Math.sin(a),y:mix(p.y,q.y,f),a,k:mix(p.k,q.k,f),pitch:mix(p.pitch,q.pitch,f)}
 }
 return {...cfg,id,L,points,sample,km:(L/1000).toFixed(2).replace('.',',')}
}
export const tracks=circuits.map(route)
export const pointsFor=[12,9,7,5,3,1]
export function clock(t){
 if(t==null)return '–:––.––'
 const c=Math.floor(t*100),two=x=>String(x).padStart(2,'0')
 return Math.floor(c/6000)+':'+two(Math.floor(c/100)%60)+'.'+two(c%100)
}
export function gear(v){
 const steps=[0,17,28,40,52,64,88]
 const n=1+steps.slice(1,-1).filter(t=>v>=t).length
 return [n,mix(n===1?.16:.58,1,(v-steps[n-1])/(steps[n]-steps[n-1]))]
}
export class Race{
 constructor(track,mode,level,sound){
   this.track=track;this.mode=mode;this.level=level;this.fx=sound
   this.laps=mode==='time'?1:2
   this.distance=track.L*this.laps
   this.time=0;this.s=0;this.x=0;this.v=0;this.vx=0;this.turn=0
   this.nitro=1;this.boost=false;this.drift=false;this.shock=0
   this.lap=1;this.pos=mode==='time'?1:6;this.splits=[]
   this.notice='';this.ttl=0;this.done=false;this.lock=0
   this.foes=mode==='time'?[]:names.slice(1).map((name,i)=>({
    name,id:i+1,s:10+Math.floor(i/2)*10+(i%2)*2,x:i%2?3:-3,v:0,lane:i%2?3:-3,
    pace:[.93,.915,.96,.985,1][i]*[.86,1,1.095][level],hit:0
   }))
 }
 tell(t,d=1.1){this.ttl=d;this.notice=t}
 crash(push){
   if(this.shock<.14){this.fx('crash');this.v*=.81;this.shock=.46}
   this.vx=push*4
 }
 step(dt,input){
   if(this.done)return
   const {track:t}=this, sample=t.sample, prev=this.s
   this.ttl-=dt;this.shock=Math.max(0,this.shock-dt);this.lock=Math.max(0,this.lock-dt)
   const {k,pitch}=sample(this.s)
   const bend=clamp(k*100,-1.7,1.7)
   this.turn=mix(this.turn,input.steer,1-Math.exp(-dt*9))
   this.drift=input.drift && Math.abs(this.turn)>.27 && this.v>15
   const boost=input.boost&&this.nitro>0&&this.lock===0&&this.v>4&&!input.brake
   if(boost&&!this.boost)this.fx('boost')
   this.boost=boost
   this.nitro=clamp(this.nitro+dt*(boost?-.25/(this.spec?.nitro||1):((this.v>10?.018:0)+(this.drift?.18:0))),0,1)
   if(this.nitro===0)this.lock=1.1
   const throttle=input.gas||boost
   const accel=input.brake?-26*input.brake:boost?22:throttle?input.gas*(14-8*(this.v/67)**2):-6
   this.v=clamp(this.v+dt*((accel>0?accel*(this.spec?.accel||1):accel)-(this.drift?7:0)-Math.abs(this.turn)*1.3-6*pitch-(this.v>(this.spec?.max||66)&&!boost?16:0)),0,84)
   const grip=this.drift?1.32:1
   const target=clamp(this.v*.4,0,12.6)*this.turn*grip-bend*(this.v/60)**2*8.6
   this.vx=mix(this.vx,target,1-Math.exp(-dt*(this.drift?4:8)))
   this.x+=this.vx*dt
   if(Math.abs(this.x)>6.35){
     this.x=Math.sign(this.x)*6.32
     if(this.v>6)this.crash(-Math.sign(this.x))
     else this.vx=0
   }
   this.s+=this.v*dt*clamp(1+k*this.x,.89,1.1)
   this.time+=dt
   for(const f of this.foes){
     if(f.finish)continue
     const turn=sample(f.s+30).k
     const pace=(59-15*Math.min(1.3,Math.abs(turn)*89)+1.4*Math.sin(f.s/90+f.id))*f.pace
     f.v+=clamp(pace-f.v,-15*dt,(10+f.id*.35)*dt)
     const lane=clamp(f.lane+1.25*Math.sin(f.s/70+f.id*2)+turn*120,-5.2,5.2)
     f.hit=Math.max(0,f.hit-dt)
     f.x+=clamp(lane-f.x,-dt*2,dt*2)
     for(const g of this.foes){
       if(g===f||g.finish||g.s<f.s||g.s-f.s>12||Math.abs(f.x-g.x)>2.35)continue
       const away=f.x>g.x?1:-1
       if(Math.abs(f.x+away*1.1)<6) f.x+=dt*away*4
       if(g.s-f.s<5.5)f.v=Math.min(f.v,g.v*.99)
     }
     f.s+=f.v*dt
     if(f.s>=this.distance){f.finish=this.time;continue}
     const gap=mod(f.s-this.s+t.L/2,t.L)-t.L/2
     if(Math.abs(gap)<4.38&&Math.abs(f.x-this.x)<2.06){
       const away=this.x>f.x?1:-1
       if(!f.hit){
         this.crash(away);f.hit=.64
         if(gap>0)this.v=Math.min(this.v,f.v*.96)
         else f.v=Math.min(f.v,this.v*.9)
       }
       f.x=clamp(f.x-away*dt*4,-6.2,6.2)
       if(Math.abs(gap)>3.5&&gap>0)f.s+=4.4-gap
       else if(gap< -3.5)f.s-=4.4+gap
       else this.x=clamp(f.x+away*2.08,-6.32,6.32)
     }
   }
   const rank=1+this.foes.filter(f=>f.finish||f.s>this.s).length
   if(rank<this.pos){this.nitro=clamp(this.nitro+.12,0,1);this.fx('pass');this.tell('SORPASSO  +12% NITRO',.85)}
   this.pos=rank
   if(this.s>=this.lap*t.L){
     const finish=this.time-dt*(this.s-this.lap*t.L)/(this.s-prev||1)
     this.splits.push(finish-(this.splits[0]||0))
     if(this.lap===this.laps){this.time=finish;this.done=true;this.fx('finish')}
     else {this.lap++;this.tell('ULTIMO GIRO',1.8);this.fx('lap')}
   }
 }
 order(){return [{id:0,s:this.s},...this.foes].sort((a,b)=>(a.finish||Infinity)-(b.finish||Infinity)||b.s-a.s).map(f=>f.id)}
}
