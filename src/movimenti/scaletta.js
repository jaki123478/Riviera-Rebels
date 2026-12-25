// scaletta · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function scaletta(t){const u=t%7;const corre=u<4?1:0;const f=u*4;return{avanti:corre?3.6*u/4:3.6*(1-(u-4)/3),altoS:corre?0.12*Math.max(0,Math.sin(f*Math.PI)):0,altoD:corre?0.12*Math.max(0,-Math.sin(f*Math.PI)):0,braccia:corre?0.5*Math.sin(f*Math.PI):0};}
