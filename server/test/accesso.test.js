import {test} from 'node:test'
import assert from 'node:assert'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Conti} from '../src/conti.js'
const nuovo=()=>new Conti(mkdtempSync(join(tmpdir(),'riviera-')))
test('account con nome e password',async()=>{
 const c=nuovo(),a=await c.registra('Ada','prima-parola'),id=c.who(a.chiave);assert.ok(a.conto);assert.equal(a.nick,'Ada')
 c.store(id,{town:{credits:77}})
 const r=await c.entra(' ADA ','prima-parola');assert.equal(r.tel,a.tel);assert.equal(c.load(c.who(r.chiave)).town.credits,77)
 await assert.rejects(c.entra('Ada','altra-parola'),/non corretti/);await assert.rejects(c.entra('Nessuno','altra-parola'),/non corretti/);await assert.rejects(c.entra('Ada',{}),/non corretti/)
 await assert.rejects(c.registra('ada','altra-parola'),/già preso/);await assert.rejects(c.registra('x','altra-parola'),/nome/i);await assert.rejects(c.registra('Bruno','12345'),/password/i);await assert.rejects(c.registra('<img>','altra-parola'),/nome/i)
 c.flush();assert.ok(!readFileSync(c.file,'utf8').includes('prima-parola'),'la password non si salva');const d=new Conti(join(c.file,'..'));assert.equal((await d.entra('Ada','prima-parola')).tel,a.tel,'riletto dal disco')
})
test('chi era ospite tiene il numero, e un account non scade',async()=>{
 const c=nuovo(),g=c.guest('Pilota'),a=await c.registra('Carla','prima-parola',c.who(g.chiave));assert.equal(a.tel,g.tel)
 const b=await c.registra('Dino','prima-parola',c.who(a.chiave));assert.notEqual(b.tel,a.tel,'un account non si sovrascrive')
 c.prune(Date.now()+400*864e5);assert.equal((await c.entra('Carla','prima-parola')).tel,g.tel)
 const L=await Promise.allSettled([c.registra('Elia','prima-parola'),c.registra('elia','prima-parola')]);assert.equal(L.filter(q=>q.status==='fulfilled').length,1,'due insieme con lo stesso nome')
})
