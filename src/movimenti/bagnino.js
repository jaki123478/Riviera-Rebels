// bagnino · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function bagnino(t){ 
    const sm = k => { 
        k = Math.min(1, Math.max(0, k)); 
        return k * k * (3 - 2 * k); 
    }; 
    const s = t % 24; 
    const testa = 0.9 * Math.sin(t * 0.45); 
    const binocolo = sm((s - 8) / 0.8) * (1 - sm((s - 14) / 0.8)); 
    const fischio = s >= 17 && s < 17.6 ? 1 : 0; 
    const braccio = sm((s - 17) / 0.5) * (1 - sm((s - 20) / 0.7)); 
    const saluto = braccio * 0.35 * Math.sin(t * 7); 
    return { testa, binocolo, fischio, braccio, saluto }; 
}
