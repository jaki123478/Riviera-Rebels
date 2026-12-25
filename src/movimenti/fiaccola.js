// fiaccola · movimento scritto da R1 sulle misure di Claude, provato coi numeri
export function fiaccola(i,t){ 
    const a = Math.sin(t*11.3 + i*2.1); 
    const b = Math.sin(t*17.9 + i*4.7); 
    const c = Math.sin(t*5.1 + i); 
    const luce = 0.82 + 0.09*a + 0.06*b + 0.03*c; 
    const alta = 1 + 0.14*a + 0.1*b; 
    const larga = 1 - 0.08*a + 0.05*c; 
    const piega = 0.1*c + 0.05*b; 
    const scintilla = (t*0.7 + i*0.37) % 1 < 0.08 ? 1 : 0; 
    return { luce, alta, larga, piega, scintilla }; 
}
