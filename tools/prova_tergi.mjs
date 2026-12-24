// Pioggia sul parabrezza, senza finestra: le spazzole restano sul vetro di ogni auto, puliscono dove passano e si fermano col sereno.
import * as T from 'three'
import {tergicristalli,parabrezza,memoria,TERGI,VETRO458} from '../src/tergicristalli.js'
import {misure} from '../src/cabine/guscio.js'
import {MISURE} from '../src/cabine/misure.js'
let bene=0;const vero=(k,t)=>{if(!k)throw Error('NO: '+t);bene++}
for(const [nome,g] of [...Object.entries(MISURE),['458',null]]){const d=g?misure(g):VETRO458,V=parabrezza(d),c=new T.Group(),W=tergicristalli(c,d);vero(V.H>.45&&V.H<1.4,nome+': parabrezza lungo '+V.H.toFixed(2)+' m')
 for(let i=0;i<=20;i++){const p=V.P(d.W*.5,V.H*i/20);vero(p.every(Number.isFinite)&&p[1]>=d.cinta-.01&&p[1]<=d.hy+.01,nome+': punto fuori dal vetro')}
 let mosse=0,prima=0;for(let i=0;i<600;i++){W.tick(true,1/60,.9,0);if(Math.abs(W.angolo-prima)>1e-4)mosse++;prima=W.angolo;const p=W.lame.geometry.attributes.position.array;for(let j=0;j<p.length;j+=3){vero(Math.abs(p[j])<=d.W+.03&&p[j+1]>=d.cinta-.06&&p[j+1]<=d.hy+.07,`${nome}: la spazzola esce dal vetro (${p[j].toFixed(2)}, ${p[j+1].toFixed(2)})`);bene--}}
 vero(mosse>300,nome+': le spazzole devono muoversi quando piove forte');vero(Math.max(...W.eta)<1.7,nome+': ogni fetta va ripulita a ogni passata')
 for(let i=0;i<900;i++)W.tick(true,1/60,0,0);vero(!W.vetro.visible&&!W.lame.visible,nome+': col sereno il vetro si asciuga');W.tick(false,1/60,1,0);vero(!W.vetro.visible,nome+': da fuori non si vede')}
{const M=memoria();M.passa(0,.1);M.passa(TERGI.corsa,.1);vero(M.eta.every(v=>v===0),'una passata veloce pulisce tutto');M.passa(TERGI.corsa,.5);vero(M.eta.every(v=>Math.abs(v-.5)<1e-6),'da ferma il vetro si ribagna')}
console.log('prova_tergi: tutto a posto,',bene,'controlli')
