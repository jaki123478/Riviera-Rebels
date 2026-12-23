// scrive src/pezzi/*.js e src/pezzi/tutti.js con i disegni buoni: node monta_pezzi.mjs deepseek_panchina glm_fontanella …
import fs from 'fs';const S='C:/Users/Jaki1/Desktop/cars/Tarza/src/pezzi/',L=process.argv.slice(2)
for(const q of L)fs.writeFileSync(S+q.replace(/^[a-z]+_/,'')+'.js',fs.readFileSync(new URL('../uscite/'+q+'.js',import.meta.url),'utf8').replace(/export\s+function\s+\w+/,'export function '+q.replace(/^[a-z]+_/,'')))
const T=fs.readdirSync(S).filter(f=>!/^(kit|tutti|scritte|posti)\.js$/.test(f)).map(f=>f.slice(0,-3))
fs.writeFileSync(S+'tutti.js','// Oggetti da strada disegnati dagli aiutanti e controllati: si aggiungono con attrezzi/monta_pezzi.mjs\n'+T.map(n=>`import {${n}} from './${n}.js'\n`).join('')+`export const DISEGNI={${T.join(',')}}\n`);console.log(T.join(' '))
