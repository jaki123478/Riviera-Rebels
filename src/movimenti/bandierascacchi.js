// bandierascacchi · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function bandierascacchi(t,u){ 
    const giro = 1.05 * Math.sin(t * 5.2); 
    const alza = 0.35 + 0.12 * Math.sin(t * 10.4); 
    const onda = 0.07 * u * Math.sin(t * 16 - u * 5); 
    const piega = 0.2 * u * Math.cos(t * 5.2); 
    return {giro, alza, onda, piega}; 
}
