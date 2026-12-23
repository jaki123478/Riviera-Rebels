import assert from 'node:assert/strict'
import {tracks,Race} from './src/race.js'
import {Drive,allowed,stops} from './src/free.js'
import {fresh,transaction,progress,interact,jobs,places} from './src/town.js'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
for(const track of tracks)for(const mode of ['race','time','cup']){
 const race=new Race(track,mode,1,()=>{})
 for(let n=0;n<120*220&&!race.done;n++){
  const steer=Math.min(1,Math.max(-1,track.sample(race.s+6).k*80-race.x*.2))
  race.step(1/120,{gas:true,steer})
 }
 assert(race.done);assert.equal(race.splits.length,race.laps);assert.equal(race.pos,race.order().indexOf(0)+1)
}
const s=new Drive(()=>{}),town=fresh()
const padDrive=new Drive(()=>{})
padDrive.step(.1,{gas:.5,steer:0})
assert(padDrive.v>.5&&padDrive.v<.8)
padDrive.reset()
interact(padDrive)
const px=padDrive.x
for(let i=0;i<120;i++)padDrive.step(1/120,{side:-.5,pan:.35,pitch:.2})
assert(padDrive.x<px-.7&&padDrive.look>1&&padDrive.tilt>.3)
assert(Math.abs(padDrive.walk-1.025)<.01) // mezza levetta = metà del passo svelto (2.05 m/s)
for(const [x,z] of stops)assert(allowed(x,z))
for(const p of places)assert(allowed(p.x,p.z))
interact(s)
s.step(.1,{gas:true,steer:0,drift:true})
assert(s.walk&&s.jump>0)
interact(s);assert(!s.parked)
assert(transaction(town,'car',1))
assert(!transaction(town,'car',2))
assert.equal(town.credits,400)
for(const [id,job] of jobs.entries()){
 s.job={id,node:0,time:job.seconds}
 for(const [x,z] of job.path){
  assert(allowed(x,z))
  s.x=x;s.z=z;progress(s,1,town,()=>{})
 }
 assert(!s.job)
}
assert.equal(town.jobs,jobs.length)
assert(transaction(town,'property',3))
const before=town.credits
progress(s,91,town,()=>{})
assert.equal(town.credits,before+340)
console.log('9 races, avatar, purchases, rent and deliveries OK')
const launch=o=>chromium.launch({channel:'chrome',...o}).catch(()=>chromium.launch({channel:'msedge',...o}))
const browser=await launch({headless:true,args:process.env.CI?['--enable-unsafe-swiftshader']:['--enable-gpu','--use-angle=d3d11']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:640}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-350))})
 await p.addInitScript(()=>{
    window.btn=Array.from({length:18},()=>({pressed:false}))
    window.axes=[0,0,0,0]
    Object.defineProperty(navigator,'getGamepads',{value:()=>[{buttons:window.btn,axes:window.axes}]})
 })
 await p.goto(pathToFileURL('Midnight Rebels.html').href)
 p.setDefaultTimeout(60000)
 const view=key=>p.waitForSelector('body[data-view="'+key+'"]')
 const pad=async (n,screen)=>{
   await p.evaluate(n=>window.btn[n].pressed=true,n)
   await view(screen)
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   await p.evaluate(n=>window.btn[n].pressed=false,n)
 }
 const key=k=>p.keyboard.press(k)
 const snap=n=>p.screenshot({path:'qa/'+n+'.jpg',quality:90})
 await view('title')
 // chi entra la prima volta crea il suo account, poi sceglie il personaggio
 await p.locator('#accesso input[name=username]').fill('Prova');await p.locator('#accesso input[name=password]').fill('solo-per-la-prova');await p.locator('#accesso input[name=password2]').fill('solo-per-la-prova');await snap('accesso');await p.locator('#accesso .hot').click()
 await view('hero');await p.locator('[data-act=heroOk]').click();await view('title');await pad(0,'drive');await pad(3,'drive')
 await p.waitForFunction(()=>document.querySelector('#dial').hidden)
 assert.match(await p.locator('#events').innerText(),/\bY\b|RT|R2/)
 await p.evaluate(()=>{window.axes=[0,-.8,.5,0]})
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await p.evaluate(()=>{window.axes=[0,0,0,0]})
 await pad(2,'drive')
 await p.waitForTimeout(3200);await key('e');await key('Tab');await view('map')
 await snap('mappa')
 await p.locator('[data-act=travel]').click()
 await key('f');await view('store')
 await key('ArrowRight');await snap('negozio')
 await p.locator('[data-act=buy]').click()
 await view('drive')
 assert.equal(await p.evaluate(()=>{const s=JSON.parse(localStorage['riva-conto-'+JSON.parse(localStorage['riva-conti']).attivo]);return s.list[s.active].town.chosen}),1)
 await p.reload();await view('title');assert.equal(await p.locator('#accesso').count(),0,'chi ha già un account rientra da solo')
 await p.locator('[data-act=garage]').click()
 assert((await p.locator('h2').first().innerText()).includes('FULMINE'))
 await key('Escape');await view('title')
 await p.locator('[data-act=free]').click()
 await pad(5,'drive')
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
 await pad(5,'drive')
 await snap('pad-cab')
 await p.evaluate(()=>window.btn[7].pressed=true)
 await p.waitForFunction(()=>Number(document.querySelector('#speed').innerText)>15)
 await pad(9,'pause')
 assert.deepEqual(errors,[])
 console.log('Shop, reload, simulated gamepad, drive, walk and pause OK')
}finally{await browser.close()}
