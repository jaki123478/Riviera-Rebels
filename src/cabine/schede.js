// Una scheda per ogni auto, scritta sull'abitacolo del modello vero. m = rivestimenti, d = misure, g = guscio, f(A) = plancia e comandi (A = banco di monta.js),
// vol = volante, quadro = posto degli strumenti (null = nessuno), porte, sedili, dietro, specchio, esterni, pedali (3 = cambio manuale).
import {ITALIANE} from './italiane.js'
import {TEDESCHE} from './tedesche.js'
import {MONDO} from './mondo.js'
export const SCHEDE={...ITALIANE,...TEDESCHE,...MONDO}
