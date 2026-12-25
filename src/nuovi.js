// Registro dei luoghi nuovi (grafica): li mette in scena render.js con una sola chiamata.
import {pubIn} from './hopgrain.js'
import {vesperIn} from './vesperdentro.js'
import {piazzaIn,comuneIn} from './luoghipiazza.js'
import {croisetteIn,principeIn} from './luoghihotel.js'
import {baiaIn,ristoroIn} from './luoghibaia.js'
import {massaggiIn} from './luoghimassaggi.js'
import {isolatiIn} from './luoghiisolati.js'
import {portoIn} from './luoghiporto.js'
import {budIn} from './pizzeriabud.js'
import {discoIn} from './discoclub.js'
import {schermaIn} from './salascherma.js'
import {arenaIn} from './salaarena.js'
import {autoscuolaIn} from './salaautoscuola.js'
const LUOGHI=[pubIn,vesperIn,piazzaIn,comuneIn,croisetteIn,principeIn,baiaIn,ristoroIn,massaggiIn,isolatiIn,portoIn,budIn,discoIn,schermaIn,arenaIn,autoscuolaIn]
/** costruisce tutti i luoghi nuovi; restituisce il passo da fare a ogni immagine */
export function nuoviIn(open,dry,renderer){const L=LUOGHI.map(f=>f(open,dry,renderer));return (s,t,d,cam)=>{for(const f of L)f(s,t,d,cam)}}
