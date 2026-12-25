// gladiatore · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function gladiatore(i,t){ 
    const E = 2.2; 
    const sm = k => { 
        k = Math.min(1, Math.max(0, k)); 
        return k*k*(3-2*k); 
    }; 
    const g = t*0.12 + i*Math.PI; 
    let n, k; 
    n = Math.floor(t/E); 
    k = t/E - n; 
    let para, urto, carica, colpo, braccio, busto, scudo, distanza; 
    if(i === n % 2){ 
        carica = sm(k/0.35)*(1 - sm((k-0.35)/0.12)); 
        colpo = sm((k-0.35)/0.12)*(1 - sm((k-0.6)/0.4)); 
        braccio = -2.2*carica + 0.9*colpo; 
        busto = 0.35*colpo - 0.15*carica; 
        scudo = 0.2; 
        distanza = 1.5 - 0.35*colpo; 
    }else{ 
        para = sm((k-0.2)/0.2)*(1 - sm((k-0.65)/0.3)); 
        urto = sm((k-0.47)/0.05)*(1 - sm((k-0.52)/0.25)); 
        braccio = -0.3; 
        busto = -0.2*para - 0.12*urto; 
        scudo = 0.2 + 1.1*para; 
        distanza = 1.5 + 0.25*urto; 
    } 
    const x = distanza*Math.cos(g); 
    const z = distanza*Math.sin(g); 
    return {x, z, g, braccio, busto, scudo}; 
}
