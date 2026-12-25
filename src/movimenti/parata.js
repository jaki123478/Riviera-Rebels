// parata · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function parata(k,lato){const soft=(t,a,b)=>{const k2=Math.min(1,Math.max(0,(t-a)/(b-a)));return k2*k2*(3-2*k2)};const colpo=soft(k,0,0.3)*(1-soft(k,0.5,1));return{mano:lato*0.17*colpo,alto:0.07*colpo-0.03*Math.sin(Math.PI*k),punta:0.42*colpo,giro:lato*0.55*colpo,bacino:-0.06*colpo};}
