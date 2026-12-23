// Dalla frase di Qwen ricava quanti pezzi sono e dove stanno: così lui scrive solo frasi e i conti li fa il programma.
const NUM='(-?\\d*\\.?\\d+)',val=(t,v)=>{t=String(t).trim().replace(/\s+/g,'');if(!/^[-+*/().\dxyz]+$/.test(t))return NaN;try{return Function('x','y','z','return '+t)(v.x??0,v.y??0,v.z??0)}catch{return NaN}}
// una misura può essere un conto: width 1.08+y*0.024
const cifra=(s,n,v={})=>{const m=s.match(new RegExp('\\b'+n+'\\s*(?:of|=)?\\s*([-+*/().\\dxyz]+)'));return m?val(m[1],v):NaN}
const centro=(s,v)=>{const m=s.match(/\bat\s+\(?\s*(.+?)\)?\s*$/);if(!m)return null;const p=m[1].split(',').map(t=>t.trim());if(p.length<3)return null;return ['x','y','z'].map((k,i)=>{const t=p[i].replace(new RegExp('^'+k+'\\s*(?==|\\s|-?\\d)\\s*=?\\s*(?=[-\\dxyz(])'),'');return val(t===''?k:t,v)})}
/** [frase, quanti, [xmin,xmax,ymin,ymax,zmin,zmax]] oppure una stringa con il motivo del rifiuto */
export function misuraFrase(f){
 const giri=[];let s=f.trim().replace(/\.$/,'');for(;;){const m=s.match(/^(?:and\s+)?for\s+([xyz])\s+of\s+((?:-?\d*\.?\d+\s*,?\s*(?:and\s+)?)+)\s*[:,]\s*/);if(!m)break;giri.push([m[1],m[2].match(/-?\d*\.?\d+/g).map(Number)]);s=s.slice(m[0].length)}
 if(/\bfor\s+[xyz]\s+of/.test(s))return 'write one loop at the start of the sentence, not two sentences in one'
 let casi=[{}];for(const [k,L] of giri)casi=casi.flatMap(c=>L.map(n=>({...c,[k]:n})));if(casi.length>16)return 'too many copies in one part, at most 16'
 const b=[9,-9,9,-9,9,-9],metti=(c,h)=>{for(let i=0;i<3;i++){b[i*2]=Math.min(b[i*2],c[i]-h[i]);b[i*2+1]=Math.max(b[i*2+1],c[i]+h[i])}}
 for(const v of casi){let h=null,c=centro(s,v);const r=cifra(s,'radius',v)
  if(/rounded box/.test(s))h=[cifra(s,'width',v)/2,cifra(s,'height',v)/2,cifra(s,'depth',v)/2]
  else if(/lying along x/.test(s))h=[(cifra(s,'length',v)||cifra(s,'height',v))/2,r,r]
  else if(/lying along z/.test(s))h=[r,r,(cifra(s,'length',v)||cifra(s,'height',v))/2]
  else if(/cylinder/.test(s))h=[r,cifra(s,'height',v)/2,r]
  else if(/sphere/.test(s))h=[r,r,r]
  else if(/anello/.test(s)){const t=cifra(s,'thickness',v);h=/standing/.test(s)?[r+t,r+t,t]:[r+t,t,r+t]}
  else if(/\basta\b|\btubo\b/.test(s)){const P=[...s.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1].split(',').map(t=>val(t,v)));if(P.length<2||P.some(p=>p.length!==3||!p.every(Number.isFinite)))return 'write the asta as: one asta of inox radius 0.015 from [x,y,z] to [x,y,z]';for(const p of P)metti(p,[r,r,r]);if(!Number.isFinite(r))return 'the asta has no radius';continue}
  else if(/tornito/.test(s)){const P=[...s.matchAll(/\[\s*(-?\d*\.?\d+)\s*,\s*(-?\d*\.?\d+)\s*\]/g)].map(m=>[+m[1],+m[2]]);if(P.length<2)return 'the tornito has no profile';const R=Math.max(...P.map(p=>p[0])),y=P.map(p=>p[1]);c=c||[0,0,0];metti([c[0],c[1]+(Math.min(...y)+Math.max(...y))/2,c[2]],[R,(Math.max(...y)-Math.min(...y))/2,R]);continue}
  else return 'use only the shapes of the examples'
  if(!h.every(Number.isFinite))return 'a size is missing: '+f.slice(0,60);if(!c||!c.every(Number.isFinite))return 'the position must be written as: at x 0, y 0.5, z 0';metti(c,h)}
 return [f,casi.length,b.map(n=>+n.toFixed(3))]}
/** anche scritte in altro modo (lista di frasi o di [frase,…]) */
export const misuraTutte=L=>{if(!Array.isArray(L))return 'answer only with a JSON list of sentences';const o=[];for(const p of L){const f=Array.isArray(p)?p[0]:p?.sentence||p;if(typeof f!=='string')return 'every item must be a sentence';const m=misuraFrase(f);if(typeof m==='string')return m;o.push(m)}return o}
