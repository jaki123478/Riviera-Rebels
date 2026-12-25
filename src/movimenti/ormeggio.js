// ormeggio · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function ormeggio(k,i){ 
    const u = i/10; 
    const fx = 6*k; 
    const fy = 3 + (0.8-3)*k + 4*1.8*k*(1-k); 
    const x = fx*u; 
    const cala = 0.9*u*(1-u)*4*(0.25 + 0.75*k); 
    const y = 3 + (fy - 3)*u - cala; 
    const z = 0.25*Math.sin(u*Math.PI*2 + k*6)*(1-k); 
    return {x, y, z}; 
}
