// Registro dei luoghi nuovi (dati): isolati che occupano, stanze, ostacoli, menu, tavoli e segni sulla mappa. Un posto nuovo si aggiunge solo qui e in nuovi.js.
import {PUB,SALAP,pubSolids,LISTINO_PUB,TAVOLO_PUB} from './hop.js'
export const LOTTI=[PUB]
export const STANZE=[{name:'Hop & Grain',type:'pub',sign:'HOP & GRAIN',hue:'#ffb95e',...SALAP}]
export const SOLIDI={pub:pubSolids}
export const MENU_NUOVI={pub:LISTINO_PUB}
/** tavolo per chi ordina (pasto.js), tempi del banco [profondità dietro il banco, secondi], cosa mangia chi è seduto */
export const TAVOLI_NUOVI={pub:TAVOLO_PUB},BANCHI_NUOVI={pub:[1.7,2.8]},CIBO_NUOVO={pub:['forchetta','boccale']}
/** rapina: [bottino, secondi, stelle] */
export const TILL_NUOVI={pub:[1150,9,2]}
/** segni della mappa: [nome, colore, disegno] e tipo di stanza -> segno */
export const SEGNI_NUOVI={pub:['Pub','#ffb95e','M5 7h10v2h2.500a2.500 2.500 0 0 1 2.500 2.500v4a2.500 2.500 0 0 1-2.500 2.500H15v3H5zM15 11v5h2v-5zM7.500 11v8M5 6a2.500 2.500 0 0 1 3-3 3 3 0 0 1 4.500 0A2.500 2.500 0 0 1 15 6z']},TIPI_NUOVI={pub:'pub'}
