// guardia · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function guardia(t,g){ 
    const soft=(t,a,b)=>{ 
        const k=Math.min(1,Math.max(0,(t-a)/(b-a))); 
        return k*k*(3-2*k); 
    }; 
    const u = t*7.2 + g*1.7; 
    const giu = 0.1 + 0.022*(0.5+0.5*Math.sin(u)); 
    const avanti = 0.035*Math.sin(t*1.9+g); 
    const tallone = 0.018*Math.max(0,Math.sin(u)); 
    const punta = 0.05*Math.sin(t*3.1+g*2); 
    const mano = 0.03*Math.sin(t*2.3+g); 
    return {giu, avanti, tallone, punta, mano}; 
}
