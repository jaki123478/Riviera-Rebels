// manichinoscherma · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function manichinoscherma(t,quando){const d=t-quando;const soft=(t,a,b)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};if(quando<0||d<0){return{piega:0,giro:0}};return{piega:0.22*Math.exp(-d*1.9)*Math.sin(d*11),giro:0.1*Math.exp(-d*1.4)*Math.sin(d*7)}}
