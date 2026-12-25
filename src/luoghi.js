// Segni della mappa: un'icona per ogni luogo utile (banca, palestra, mercato, casa, garage, officine, benzinai…), uguali su radar, mappa grande ed elenco.
import {scale} from './trenino.js'
import {places,stands,stations} from './town.js'
import {SEGNI_NUOVI,TIPI_NUOVI} from './luoghinuovi.js'
import {RUOTA} from './lungomare.js'
import {MOLO,GIRO} from './ottovolante.js'
import {PORTI} from './porti.js'
import {ARENA} from './arena.js'
import {ISCRIZIONI} from './kartodromo.js'
import {GIOSTRA,FONTANA} from './giostra.js'
import {STAZIONI as FERMATE} from './funivia.js'
/** tipo: [nome del genere, colore, disegno 24 x 24] */
export const SEGNI={
 casa:['Casa tua','#5fe08f','M12 3 2.5 11.5H5V21h5v-6h4v6h5v-9.5h2.5z'],
 garage:['Garage','#9fd3ff','M12 3 2 8v13h3v-9h14v9h3V8zM7 14h10v2H7zM7 17.5h10v2H7z'],
 banca:['Banca','#8fe0b0','M12 3 3 8v2h18V8zM5 11h2.5v7H5zM10.7 11h2.6v7h-2.6zM16.5 11H19v7h-2.5zM3 19.2h18V21H3z'],
 bancomat:['Bancomat','#6fb6ff','M2 5h20v14H2zM2 8.5h20V12H2z'],
 benzina:['Benzina','#ffd23e','M4 3h10v18H4zM6 5v5h6V5zM15 9h2v8a1 1 0 0 0 2 0V9l-3-3 1.2-1.2L21 8.5V17a3 3 0 0 1-6 0z'],
 officina:['Officina','#ff9a4d','M21.5 7.5a5.6 5.6 0 0 1-7.6 5.2L7.200 19.500a2.200 2.200 0 0 1-3.100-3.100L11 9.500A5.600 5.600 0 0 1 17.200 2.300l-3 3 .8 3.300 3.300.8z'],
 palestra:['Palestra','#ff7a6b','M2 10h2V7h3v10H4v-3H2zM8 11h8v2H8zM17 7h3v3h2v4h-2v3h-3z'],
 mercato:['Mercato','#7fe3ff','M2.500 4H6l.6 2.500H21.500l-2.300 8H8.200L5 6H2.500zM9 17a2 2 0 1 0 .01 0zM17 17a2 2 0 1 0 .01 0z'],
 cibo:['Bar e cibo','#ffb0c8','M5 2h1.500v6H8V2h1.500v7A2.500 2.500 0 0 1 8 11.300V22H6.300V11.300A2.500 2.500 0 0 1 5 9zM15 2c3 1 4 5 4 9h-2.300v11H15z'],
 ospedale:['Ospedale','#ff5b5b','M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
 polizia:['Polizia','#5b8cff','M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z'],
 armi:['Armeria','#ffb27a','M11 2h2v4h-2zM11 18h2v4h-2zM2 11h4v2H2zM18 11h4v2h-4zM12 7a5 5 0 1 0 .01 0zM12 9a3 3 0 1 0 .01 0z'],
 auto:['Auto','#ff6fae','M5 11l1.800-5h10.400L19 11l2 1.500V18h-2v2h-3v-2H8v2H5v-2H3v-5.500zM7.300 10.500h9.400L15.700 8H8.300z'],
 moto:['Moto','#c58bff','M5.500 11.500a4 4 0 1 0 .01 0zM18.500 11.500a4 4 0 1 0 .01 0zM8 8h5l1.500-2.500H18v2h-2.300l2.500 5.500h-2l-1.600-3.500L11.500 14h-3z'],
 vestiti:['Vestiti','#e9c0ff','M8 3l4 2 4-2 6 4-2.500 4.500L17 10v11H7V10l-2.500 1.500L2 7z'],
 orologi:['Gioielli','#f2d27a','M12 6a6 6 0 1 0 .01 0zM9 1h6l.6 4H8.400zM8.400 19h7.200L15 23H9z'],
 casino:['Casinò','#ffcf5a','M12 2 14.900 9H22l-5.800 4.400L18.500 21 12 16.500 5.500 21l2.300-7.600L2 9h7.100z'],
 locale:['Locale','#ff8af0','M9 4l11-2v13.500a3 3 0 1 1-2-2.800V6L11 7.500v10.500a3 3 0 1 1-2-2.800z'],
 chiesa:['Chiesa','#f4ead0','M10.500 2h3v5H18v3h-4.500v12h-3V10H6V7h4.500z']
}
SEGNI.aereo=['Aeroporto','#8fd0ff','M21.500 14.500v-2L13.500 7.500V3.200a1.500 1.500 0 0 0-3 0V7.500l-8 5v2l8-2.500v5.200l-2.200 1.600V20.500l3.700-1 3.700 1v-1.700l-2.200-1.600V12z']
SEGNI.ruota=['Ruota panoramica','#9fe8ff','M12 1.500a9 9 0 1 0 .01 0zM12 3.700a6.800 6.800 0 1 1-.01 0zM11.300 4.500h1.400v4.200h-1.400zM5.500 9.800h4.200v1.400H5.500zM14.300 9.800h4.200v1.400h-4.200zM12 8.700a1.800 1.800 0 1 0 .01 0zM11.200 13.200h1.600L16.500 23h-2.200L12 16.500 9.700 23H7.500z']
SEGNI.giostra=['Giostra','#ffc46b','M12 1 21.500 8H20v1.500H4V8H2.500zM11.300 10h1.400v9h-1.400zM5 10h1.200v3.200l3 .3v3H8v2.500H6.800V16.500H6.200V19H5zM19 10h-1.200v3.200l-3 .3v3H16v2.500h1.200v-2.500h.6V19H19zM3 20h18v2H3z']
SEGNI.fontana=['Fontana','#8fdcf0','M11.300 5h1.400v8h-1.400zM12 2c3 0 5 2 5 5h-1.500c0-2-1.500-3.500-3.500-3.500S8.500 5 8.500 7H7c0-3 2-5 5-5zM5 12.500h14l-1.500 3h-4.500V18h6v3H5v-3h6v-2.500H6.500z']
SEGNI.montagne=['Montagne russe','#ff9ec4','M1.500 20.500V11C1.500 6.300 3.900 3.300 7 3.300c3.500 0 4.800 3.200 5.800 6.300 1 3 1.700 4.900 3.200 4.900 1.400 0 2.100-1.200 2.400-2.900h3.600c-.4 3.900-2.600 6.300-6 6.300-4 0-5.400-3.500-6.500-6.900C8.700 8.500 8.100 6.800 7 6.800c-1.200 0-2.100 1.700-2.100 4.200v9.500zM6.700 10.300h1.700v10.200H6.700zM11.100 17.300h1.700v3.200h-1.700zM15.600 19.200h1.700v1.300h-1.700z']
SEGNI.pedalo=['Spiaggia e pedalò','#7fe3e0','M12 2c4.700 0 8.500 3.300 9 7.500-1.300-1-2.900-1-4.200 0-1.100-.9-2.500-1-3.800-.3V15.500h-2V9.200c-1.300-.7-2.700-.6-3.800.3-1.300-1-2.900-1-4.200 0C3.500 5.300 7.300 2 12 2zM2 17c1.700 0 1.700 1.200 3.400 1.200S7.100 17 8.700 17s1.700 1.200 3.300 1.200S13.700 17 15.300 17s1.700 1.200 3.300 1.200S20.300 17 22 17v2.200c-1.700 0-1.700 1.200-3.400 1.200s-1.700-1.200-3.300-1.200-1.700 1.200-3.300 1.200-1.700-1.200-3.300-1.200-1.700 1.200-3.300 1.200S3.700 19.200 2 19.200z']
SEGNI.camion=['Autoporto','#ffb14d','M1 5.500h12.500v10.500H1zM14.500 8h4l4 4.500V16h-8zM16 9.500v3h4.300L17.700 9.500zM5.500 15.500a2.400 2.400 0 1 0 .01 0zM17.500 15.500a2.400 2.400 0 1 0 .01 0z']
SEGNI.funivia=['Funivia','#ff8f7a','M2 6.200 22 2v1.700l-9.200 1.930V9H18a2 2 0 0 1 2 2v8a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 19v-8a2 2 0 0 1 2-2h5.200V5.970L2 7.900zM6 11.500V15h5v-3.500zM13 11.500V15h5v-3.500z']
SEGNI.kart=['Kartodromo','#ff6a55','M3 3h1.800v18H3zM5.500 3.500h4v3h-4zM9.500 6.500h4v3h-4zM13.500 3.500h4v3h-4zM17.500 6.500H21v3h-3.500zM5.500 9.500h4v3h-4zM13.500 9.500h4v3h-4zM9.500 3.500h4v.6h-4zM17.500 3.500H21v.6h-3.500zM5.500 12.500H21v.8H5.500z']
Object.assign(SEGNI,SEGNI_NUOVI)
SEGNI.zona=['Quartieri e zone','#cfd6ff','M5 2h2v20H5zM8 3.500h11.500L16.500 7.500l3 4H8z']
const DI={...TIPI_NUOVI,scalo:'aereo',home:'casa',loft:'garage',bank:'banca',gym:'palestra',fitness:'palestra',market:'mercato',super:'mercato',hospital:'ospedale',osp:'ospedale',police:'polizia',gear:'armi',showroom:'auto',prestige:'auto',moto:'moto',fashion:'vestiti',watches:'orologi',jewels:'orologi',casino:'casino',chiesa:'chiesa',tuning:'officina',pizza:'cibo',burger:'cibo',pollo:'cibo',griglia:'cibo',gelato:'cibo',snack:'cibo',cafe:'cibo'}
const NOMI={'Bar Corallo':'cibo','Garage 73':'officina','Club Aurora':'locale'}
let elenco=null
/** tutti i luoghi con un segno: {x,z,t,nome}; la banca ha il suo bancomat dentro, gli altri sportelli stanno per strada */
SEGNI.skate=['Skatepark','#ffb14d','M2 6.500c.8 2.600 2 3.500 4.500 3.500h11c2.500 0 3.700-.9 4.500-3.500l1.500.6c-.9 3.300-2.700 4.900-6 4.900h-11C3.200 12 1.400 10.400.5 7.100zM7 13a2.700 2.700 0 1 1-.01 0zM17 13a2.700 2.700 0 1 1-.01 0z']
SEGNI.circo=['Gran Circo','#ff5252','M12 2L2 11h2v9h16v-9h2L12 2zm0 3.5L18 11H6l6-5.5zM10 20v-5h4v5h-4z']
SEGNI.autoscuola=['Autoscuola Etruria','#38bdf8','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 0 1 6.7 5H15a3 3 0 0 0-6 0H5.3A7 7 0 0 1 12 5zm0 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm-6.7 3h3.2a4 4 0 0 0 2.5 2.5v3.4A7 7 0 0 1 5.3 13zm7.7 5.9v-3.4a4 4 0 0 0 2.5-2.5h3.2a7 7 0 0 1-5.7 5.9z']
SEGNI.teatro=['Teatro Romano','#e8cf9a','M2 9 12 3l10 6v1.500H2zM4 12h2.200v6H4zM8.600 12h2.200v6H8.600zM13.200 12h2.200v6h-2.200zM17.800 12H20v6h-2.200zM2 19.500h20V21.500H2z']
SEGNI.nave=['Traghetto','#7cc4ff','M11 2h2v2.500h3.500V9l3.500 1.200-1.700 6.300c-.9 0-1.700-.4-2.300-1-.9 1-2.100 1.500-3.500 1.500h-1c-1.400 0-2.600-.5-3.500-1.500-.6.6-1.400 1-2.300 1L4 10.200 7.500 9V4.500H11zM9.500 6.500v1.800L12 7.500l2.500.8V6.500zM3 18.500c1.500 0 2.300-.8 3.500-.8s2 .8 3.500.8 1.300-.8 2-.8 1 .8 2.500.8 2-.8 3-.8 2 .8 3.500.8v2c-1.700 0-2.500-.8-3.500-.8s-1.500.8-3 .8-1.800-.8-2.500-.8-1 .8-2 .8c-1.500 0-2.300-.8-3.500-.8s-2 .8-3.500.8z']
SEGNI.metro=['Treno · Linea del Lago','#6fb4ff','M7 2.500h10a2.500 2.500 0 0 1 2.500 2.500v10a2.500 2.500 0 0 1-2.500 2.500l2 3.500h-2.300l-1.200-2.200h-7l-1.200 2.200H5l2-3.500A2.500 2.500 0 0 1 4.500 15V5A2.500 2.500 0 0 1 7 2.500zM7 5.500v5h4.200v-5zM12.800 5.500v5H17v-5zM8 13a1.200 1.200 0 1 0 0 2.400A1.200 1.200 0 0 0 8 13zM16 13a1.200 1.200 0 1 0 0 2.400A1.200 1.200 0 0 0 16 13z']
export const luoghi=()=>elenco??=[{x:-558,z:434,t:'circo',nome:'Gran Circo di Riva Nova'},{x:-382.9,z:-220.5,t:'autoscuola',nome:'Autoscuola Etruria'},{x:ARENA.u-40,z:ARENA.z-19,t:'skate',nome:'Skatepark Riva Nova'},{x:ARENA.u-38,z:ARENA.z+10,t:'teatro',nome:'Teatro Romano'},...PORTI.map(p=>({x:58,z:p.asse,t:'nave',nome:'Traghetto · '+p.nome})),...scale.map(s=>({x:s.xm,z:s.zf+s.f.v*1.5,t:'metro',nome:'Treno · '+s.f.nome})),{x:ISCRIZIONI.x,z:ISCRIZIONI.z,t:'kart',nome:'Kartodromo del Lago'},{x:RUOTA.x-14,z:RUOTA.z,t:'ruota',nome:'Ruota panoramica'},{x:MOLO.x0+4,z:-151,t:'montagne',nome:'Montagne russe · '+GIRO.nome},{x:-590,z:705,t:'camion',nome:'Autoporto · camion e rimorchi'},{x:66,z:-694,t:'pedalo',nome:'Spiaggia · noleggio pedalò'},{x:GIOSTRA.x,z:GIOSTRA.z,t:'giostra',nome:'Giostra dei cavalli'},{x:FONTANA.x,z:FONTANA.z,t:'fontana',nome:'Fontana monumentale'},...FERMATE.map(q=>({x:q.x,z:q.z,t:'funivia',nome:'Funivia · '+q.nome})),...stands.filter(q=>q.kind==='atm').map(q=>({x:q.x,z:q.z,t:'bancomat',nome:q.name})),...places.map(p=>({x:p.x,z:p.z,t:NOMI[p.name]||DI[p.type],nome:p.name})).filter(q=>q.t),...stations.map(s=>({x:s.x,z:s.z,t:'benzina',nome:'Distributore Eni'}))]
const linee={}
/** disegna il segno t centrato in x,y con raggio r */
export function segno(c,t,x,y,r){
 const [,col,d]=SEGNI[t],p=linee[t]??=new Path2D(d);c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,7);c.fillStyle='#10121e';c.fill();c.lineWidth=r*.14;c.strokeStyle=col;c.stroke();c.scale(r/17.5,r/17.5);c.translate(-12,-12);c.fillStyle=col;c.fill(p,'evenodd');c.restore()
}
