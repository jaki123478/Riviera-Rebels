/** generatore casuale ripetibile (uguale a quello di geo.js, senza grafica) */
export function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
