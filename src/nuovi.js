// Registro dei luoghi nuovi (grafica): li mette in scena render.js con una sola chiamata.
import {pubIn} from './hopgrain.js'
const LUOGHI=[pubIn]
/** costruisce tutti i luoghi nuovi; restituisce il passo da fare a ogni immagine */
export function nuoviIn(open,dry,renderer){const L=LUOGHI.map(f=>f(open,dry,renderer));return (s,t,d,cam)=>{for(const f of L)f(s,t,d,cam)}}
