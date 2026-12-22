// Nomi dei tasti da scrivere a schermo: quelli del controller collegato (cavo o Bluetooth), altrimenti la tastiera.
const NOMI={
 xbox:['A','B','X','Y','LB','RB','LT','RT','VIEW','MENU','LS','RS','↑','↓','←','→'],
 ps:['✕','○','□','△','L1','R1','L2','R2','SHARE','OPTIONS','L3','R3','↑','↓','←','→'],
 nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','LS','RS','↑','↓','←','→']
}
/** Marca del controller ricavata dal nome che dà il browser: 'ps', 'nintendo' o 'xbox' */
export function brand(id=''){
 if(/054c|sony|playstation|dualsense|dualshock/i.test(id)||/^wireless controller/i.test(id))return 'ps'
 if(/057e|nintendo|switch|joy-?con|pro controller/i.test(id))return 'nintendo'
 return 'xbox'
}
/** Nome del tasto numero i (numerazione standard dei browser) su quel controller */
export const button=(i,id)=>NOMI[brand(id)][i]??String(i)
/** Controller in uso: on = mostrare i suoi tasti, id = nome dato dal browser */
export const pad={on:false,id:''}
/** Scritta del tasto giusto: quello del controller se è collegato, altrimenti quello della tastiera */
export const key=(i,kb)=>pad.on?button(i,pad.id):kb
/** C'è un controller collegato in questo momento? Il browser lo vede dal primo tasto premuto. */
export const connected=(pads=navigator.getGamepads?.()||[])=>[...pads].some(g=>g&&g.connected!==false)
