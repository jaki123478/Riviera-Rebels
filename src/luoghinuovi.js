// Registro dei luoghi nuovi (dati): isolati che occupano, stanze, ostacoli, menu, tavoli e segni sulla mappa. Un posto nuovo si aggiunge solo qui e in nuovi.js.
import {PUB,SALAP,pubSolids,LISTINO_PUB,TAVOLO_PUB} from './hop.js'
import {VESPER,SALAV,SALASPA,vesperSolids,LISTINO_BAR} from './vesper.js'
import {COMUNE,SALAC,comuneSolids} from './comune.js'
import {PIAZZA,STANZE_PIAZZA,piazzaSolids,LISTINO_CAFFE} from './piazza.js'
import {CROISETTE,PRINCIPE,SALACR,SALAPR,croisetteSolids,principeSolids,LISTINO_PRINCIPE} from './grandihotel.js'
import {SALAR,LIDOA,LIDOB,LISTINO_RISTORO,LISTINO_LIDO} from './baia.js'
import {MASSAGGI,SALAM,LISTINO_MASSAGGI,massaggiSolids} from './massaggi.js'
import {BUD,SALAB,budSolids,LISTINO_BUD,TAVOLO_BUD} from './bud.js'
import {ISOLATI,STANZE_ISOLATI,isolatoSolids} from './isolati.js'
export const LOTTI=[PUB,VESPER,COMUNE,PIAZZA,CROISETTE,PRINCIPE,MASSAGGI,...ISOLATI,BUD]
export const STANZE=[{name:'Hop & Grain',type:'pub',sign:'HOP & GRAIN',hue:'#ffb95e',...SALAP},
 {name:'Maison Vesper',type:'vesper',sign:'MAISON VESPER',hue:'#e9b872',...SALAV},{name:'Vesper Spa',type:'spa',sign:'WELLNESS & SPA',hue:'#e9b872',...SALASPA},
 {name:'Palazzo del Consiglio',type:'comune',sign:'PALAZZO DEL CONSIGLIO COMUNALE',hue:'#d9c08a',...SALAC},...STANZE_PIAZZA,
 {name:'Hotel de la Croisette',type:'croisette',sign:'HOTEL DE LA CROISETTE',hue:'#f3dcae',...SALACR},{name:'Principe di Piemonte',type:'principe',sign:'GRAND HOTEL PRINCIPE DI PIEMONTE',hue:'#efcf9a',...SALAPR},
 {name:'Riviera · Forte dei Marmi',type:'ristoro',sign:'RIVIERA',hue:'#8fc4ff',...SALAR},{name:'Bagno Riviera',type:'lido',sign:'BAGNO RIVIERA',hue:'#ffd68a',...LIDOA},{name:'Bagno Bouganville',type:'lido',sign:'BAGNO BOUGANVILLE',hue:'#ff9ec2',...LIDOB},
 {name:'Centro Massaggi Cinese',type:'massaggi',sign:'CENTRO MASSAGGI CINESE',hue:'#ff8a6a',...SALAM},...STANZE_ISOLATI,
 {name:'Pizzeria Da Bud',type:'bud',sign:'PIZZERIA DA BUD',hue:'#ff8a3c',...SALAB}]
export const SOLIDI={pub:pubSolids,vesper:vesperSolids,comune:comuneSolids,piazza:piazzaSolids,croisette:croisetteSolids,principe:principeSolids,massaggi:massaggiSolids,isolato:isolatoSolids,bud:budSolids}
export const MENU_NUOVI={pub:LISTINO_PUB,vesperbar:LISTINO_BAR,caffeimp:LISTINO_CAFFE,principe:LISTINO_PRINCIPE,ristoro:LISTINO_RISTORO,lidobar:LISTINO_LIDO,massaggi:LISTINO_MASSAGGI,bud:LISTINO_BUD}
/** tavolo per chi ordina (pasto.js), tempi del banco [profondità dietro il banco, secondi], cosa mangia chi è seduto */
export const TAVOLI_NUOVI={pub:TAVOLO_PUB,bud:TAVOLO_BUD},BANCHI_NUOVI={pub:[1.7,2.8],bud:[2.1,3.6]},CIBO_NUOVO={bud:['trancio','boccale'],pub:['forchetta','boccale'],vesper:['forchetta','bibita'],caffeimp:['caffe','forchetta'],principe:['forchetta','bibita'],ristoro:['forchetta','bibita'],lido:['bibita','bibita']}
/** rapina: [bottino, secondi, stelle] */
export const TILL_NUOVI={pub:[1150,9,2],vesper:[4800,14,3],caffeimp:[900,8,2],libreria:[640,8,2],seteria:[1700,9,2],croisette:[4200,14,3],principe:[4000,14,3],ristoro:[2100,10,2],massaggi:[700,8,2],bud:[950,8,2]}
/** segni della mappa: [nome, colore, disegno] e tipo di stanza -> segno */
export const SEGNI_NUOVI={pizza:['Pizzeria Da Bud','#ff8a3c','M12 21.500L3.200 6.800C8.500 3.400 15.500 3.400 20.800 6.800zM5.900 7.800L12 18l6.100-10.200C14.300 5.900 9.700 5.900 5.900 7.800zM9.500 8.500a1.400 1.400 0 1 1 0 2.800 1.400 1.400 0 0 1 0-2.800zM14.300 8.800a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600zM12 12.600a1.200 1.200 0 1 1 0 2.400 1.200 1.200 0 0 1 0-2.400z'],loto:['Centro massaggi','#ff9a7a','M12 4c2 2.200 3 4.300 3 6.500 1.300-1.500 2.900-2.500 5-3-.1 5.500-3 10-8 10.500-5-.5-7.900-5-8-10.500 2.100.5 3.700 1.500 5 3C9 8.300 10 6.200 12 4zM5 20h14v1.500H5z'],spiaggia:['Spiaggia','#ffd68a','M12 3a9 9 0 0 1 9 8.500c-1.500-1.300-3.500-1.300-5 0-1-1-2-1.400-3-1.500V20h-2V10c-1 .1-2 .5-3 1.500-1.500-1.300-3.500-1.300-5 0A9 9 0 0 1 12 3zM3 20h18v1.500H3z'],mare:['Ristorante','#8fc4ff','M7 3v8a2 2 0 0 1-1 1.700V21H4.500v-8.300A2 2 0 0 1 3.500 11V3H5v6h.700V3zM16 3c2.500 1 3.500 4 3.500 8H17v10h-1.500z'],comune:['Municipio','#d9c08a','M12 2l9 5v2H3V7zM5 10h2v8H5zM9 10h2v8H9zM13 10h2v8h-2zM17 10h2v8h-2zM3 19h18v2H3z'],museo:['Galleria','#e6c98a','M4 4h16v16H4zM6.500 6.500v11h11v-11zM8 16l3-4 2 2 1.500-2L16.500 16z'],caffe:['Caffè','#f0b26a','M4 8h12v1.500h2a3 3 0 0 1 0 6h-2.300A5 5 0 0 1 11 19H9a5 5 0 0 1-5-5zM16 11.500v2h2a1 1 0 0 0 0-2zM7 3h1.500v3H7zM11 3h1.500v3H11z'],albergo:['Hotel','#e9b872','M3 6h2v7h14a2 2 0 0 1 2 2v4h-2v-2H5v2H3zM7 8.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10.500 8H18a3 3 0 0 1 3 3v1H10.500z'],pub:['Pub','#ffb95e','M5 7h10v2h2.500a2.500 2.500 0 0 1 2.500 2.500v4a2.500 2.500 0 0 1-2.500 2.500H15v3H5zM15 11v5h2v-5zM7.500 11v8M5 6a2.500 2.500 0 0 1 3-3 3 3 0 0 1 4.500 0A2.500 2.500 0 0 1 15 6z']},TIPI_NUOVI={bud:'pizza',pub:'pub',vesper:'albergo',comune:'comune',museo:'museo',caffeimp:'caffe',croisette:'albergo',principe:'albergo',ristoro:'mare',lido:'spiaggia',massaggi:'loto'}
