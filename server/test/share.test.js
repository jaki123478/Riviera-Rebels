import {test} from 'node:test'
import assert from 'node:assert'
import {execFileSync} from 'node:child_process'
// la logica del mondo condiviso sta nel gioco: la prova con due giocatori finti e una rete finta
test('mondo condiviso tra due giocatori',()=>{
 const out=execFileSync(process.execPath,['../tools/prova_rete.mjs'],{encoding:'utf8'})
 assert.match(out,/RETE OK/)
})
