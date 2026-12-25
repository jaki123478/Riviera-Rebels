// Mappa grande: ogni luogo è dentro la carta, ha segno e genere, lo zoom tiene fermo il punto sotto il mouse, il segnalino cade sempre su una strada.
import '../src/free.js'
const A=await import('../src/atlante.js'),{segnalino,Mappa}=await import('../src/mappagrande.js'),{luoghi,SEGNI}=await import('../src/luoghi.js'),{D,XL,N,S}=await import('../src/free.js'),{roads}=await import('../src/hills.js')
let n=0,ko=0;const ok=(c,t)=>{n++;if(!c&&++ko<12)console.log('KO',t)}
const L=luoghi();for(const q of L){ok(SEGNI[q.t],q.nome+' senza segno');ok(q.nome&&isFinite(q.x)&&isFinite(q.z),'luogo rotto '+JSON.stringify(q));ok(q.x>A.MONDO.o&&q.x<A.MONDO.e&&q.z>A.MONDO.n&&q.z<A.MONDO.s,q.nome+' fuori dalla carta');ok(A.GENERI.some(([,t],i)=>i&&Array.isArray(t)&&t.includes(q.t)),q.nome+' ('+q.t+') senza genere')}
ok(A.elenco(0,0,0).length===L.length,'elenco completo');for(let g=0;g<A.GENERI.length;g++){const E=A.elenco(g,-300,50,[{x:1,z:2,name:'Prova',letter:'P',color:'#fff'}]);ok(E.length>0,'genere vuoto '+A.GENERI[g][0]);ok(E.every((q,i)=>!i||q.d>=E[i-1].d),'ordine per distanza '+A.GENERI[g][0])}
// vista: lo zoom non sposta il punto indicato (lontano dai bordi) e il bordo del mondo non entra mai
for(const [w,h] of [[1400,880],[700,900],[360,420]]){const v=new A.Vista(w,h);v.tutto();ok(Math.abs(v.w/v.k-(A.MONDO.e-A.MONDO.o))<1||Math.abs(v.h/v.k-(A.MONDO.s-A.MONDO.n))<1,'tutto il mondo in '+w)
 v.vai(-500,0,1.4);const p=v.mondo(w*.3,h*.6);v.zoom(1.5,w*.3,h*.6);const q=v.mondo(w*.3,h*.6);ok(Math.hypot(p[0]-q[0],p[1]-q[1])<.01,'zoom sul punto');const [X,Y]=v.schermo(...v.mondo(10,20));ok(Math.hypot(X-10,Y-20)<1e-6,'andata e ritorno')
 for(let i=0;i<200;i++){const a=i*2.39996;v.zoom(i%7<4?1.3:.7,w*(.5+.4*Math.cos(a)),h*(.5+.4*Math.sin(a)));v.sposta(900*Math.sin(a*3),900*Math.cos(a));ok(v.k>=v.minimo-1e-9&&v.k<=v.massimo+1e-9,'limiti dello zoom');const [x0,z0]=v.mondo(0,0),[x1,z1]=v.mondo(w,h);ok((x0>=A.MONDO.o-.01&&x1<=A.MONDO.e+.01)||x1-x0>=A.MONDO.e-A.MONDO.o-.01,'bordo x');ok((z0>=A.MONDO.n-.01&&z1<=A.MONDO.s+.01)||z1-z0>=A.MONDO.s-A.MONDO.n-.01,'bordo z')}}
// segnalino: in città sulla corsia di destra di una via, fuori su una strada vera, in mare niente
for(let x=XL;x<=0;x+=31)for(let z=N;z<=S;z+=37){const p=segnalino(x,z);ok(p&&(Math.abs(p.x-Math.round(p.x/D)*D-4)<.01||Math.abs(p.z-Math.round(p.z/D)*D-4)<.01),'segnalino in città '+x+','+z)}
for(const r of roads)for(let i=0;i<r.p.length;i+=5){const [x,z]=r.p[i];if(x>=XL-18)continue;const p=segnalino(x+6,z+3);ok(p&&Math.hypot(p.x-x,p.z-z)<20,'segnalino in campagna '+x.toFixed()+','+z.toFixed())}
ok(segnalino(185,-100)===null,'in mare niente segnalino')
// generi: si gira in tondo nei due versi
const m=new Mappa({sim:()=>({x:0,z:0,leads:[]}),fatto:()=>false});for(let i=0;i<A.GENERI.length;i++){ok(m.righe().length>20,'righe '+m.genere);m.cambia(1)}ok(m.genere===0,'giro avanti');m.cambia(-1);ok(m.genere===A.GENERI.length-1,'giro indietro')
console.log(ko?'FALLITI '+ko:'mappa ok '+n);process.exit(ko?1:0)
