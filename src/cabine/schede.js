// Una scheda per ogni auto, scritta sull'abitacolo del modello vero. m = rivestimenti, d = misure, g = guscio, f(A) = plancia e comandi (A = banco di monta.js),
// vol = volante, quadro = posto degli strumenti (null = nessuno), porte, sedili, dietro, specchio, esterni, pedali (3 = cambio manuale).
import {ITALIANE} from './italiane.js'
import {TEDESCHE} from './tedesche.js'
import {MONDO} from './mondo.js'
import {MISURE} from './misure.js'
import {DISEGNI} from './sportelli_dati.js'
import {PELLE} from './pelle.js'
import {FESSURE} from '../fessure.js'
import {QUADRI} from '../quadri.js'
export const SCHEDE={...ITALIANE,...TEDESCHE,...MONDO}
// la 500 dell'autoscuola è la 500 nuova: stesse misure, stessa plancia, stesse portiere
for(const T of [SCHEDE,MISURE,DISEGNI,PELLE,FESSURE,QUADRI])if(T.nuova500)T.scuola500=T.nuova500
