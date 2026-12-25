// viaggiatore · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function viaggiatore(i,k,porte){ 
    const x0 = -2.6 - 0.8*((i*0.618) % 1); 
    const z0 = (i % 6)*2.2 - 5.5 + 0.5*((i*0.414) % 1); 
    const zp = i % 6 < 3 ? -4 : 4; 
    const xp = 0.6; 
    const a = 2 + (i % 3)*1.1; 
    if (k < a || porte <= 0.5) return {x: x0, z: z0, cammina: 0, visibile: 1}; 
    const u = (k - a) / 3.2; 
    if (u >= 1) return {x: xp, z: zp, cammina: 0, visibile: 0}; 
    if (u < 0.6) { 
        const v = u / 0.6; 
        const x = x0 + (-1 - x0) * v; 
        const z = z0 + (zp - z0) * v; 
        return {x, z, cammina: 1, visibile: 1}; 
    } else { 
        const v = (u - 0.6) / 0.4; 
        const x = -1 + (xp + 1) * v; 
        const z = zp; 
        return {x, z, cammina: 1, visibile: 1}; 
    } 
}
