// portetreno · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function portetreno(s){ 
    const sm = k => { 
        k = Math.min(1, Math.max(0, k)); 
        return k*k*(3-2*k); 
    }; 
    const scatto = sm(s/0.4) * (1 - sm((s-18.6)/0.4)); 
    const apre = sm((s-0.4)/1.6) * (1 - sm((s-16.6)/1.8)); 
    const avviso = s >= 15 && s < 18.4 && Math.floor(s*4) % 2 === 0 ? 1 : 0; 
    const sale = s >= 2.2 && s < 15 ? 1 : 0; 
    return {scatto, apre, avviso, sale}; 
}
