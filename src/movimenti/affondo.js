// affondo · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function affondo(k){const soft=(t,a,b)=>{const k2=Math.min(1,Math.max(0,(t-a)/(b-a)));return k2*k2*(3-2*k2)};
const giu1=soft(k,0,0.22);
const via=soft(k,0.14,0.42);
const torna=soft(k,0.62,1);
const braccio=giu1*(1-torna);
const davanti=0.62*via*(1-torna);
const altoD=0.1*Math.sin(Math.PI*Math.min(1,Math.max(0,(k-0.14)/0.28)));
const bacino=0.44*via*(1-torna);
const giu=0.2*via*(1-torna);
const dietro=via*(1-torna);
const busto=0.24*via*(1-torna);
return{braccio,davanti,altoD,bacino,giu,dietro,busto};}
