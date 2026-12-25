// venditore · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function venditore(t,L){ 
    const c = 18/1.1 + 6; 
    const N = Math.max(1, Math.floor(L/18)); 
    const giro = 2*N*c; 
    const s = t % giro; 
    const k = Math.floor(s/c); 
    const u = s - k*c; 
    const passo = Math.min(1, u*1.1/18); 
    const strada = 18*(k + passo); 
    const x = strada <= 18*N ? strada : 36*N - strada; 
    const verso = strada <= 18*N ? 1 : -1; 
    const fermo = passo >= 1 ? 1 : 0; 
    const chiama = fermo === 1 ? Math.max(0, Math.sin((u - 18/1.1)*Math.PI/3)) : 0; 
    return {x, verso, fermo, chiama}; 
}
