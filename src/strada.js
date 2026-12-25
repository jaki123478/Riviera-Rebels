// Auto famose del traffico e da parcheggio: un solo posto per nome, misure, fari, parabrezza, interni e prezzo di ognuna.
// I modelli si preparano con tools/auto_strada.py e si caricano solo quando ne serve uno (vedi brandcar.js).
/** kind → {nome, mis:[larghezza, lunghezza, massa], f: fari davanti e dietro [x,y,mezza larghezza,mezza altezza], b: base del parabrezza [z,y,mezza larghezza], prezzo, sport, ferma: solo parcheggiata, tinta: false se ha la sua livrea, da: nome del modello se è lo stesso di un'altra} */
export const STRADA={
 giulietta:{nome:'Alfa Romeo Giulietta',mis:[1.8,4.35,1400],f:[[.66,.7,.13,.1],[.6,.91,.17,.07]],b:[-.94,1.02,.88],prezzo:9800,s:'rosso'},
 golf:{nome:'Volkswagen Golf GTI',mis:[1.76,4.2,1320],f:[[.6,.68,.17,.075],[.62,.88,.14,.09]],b:[-.95,1,.86],prezzo:8200,s:'sport'},
 rs6:{nome:'Audi RS 6 Avant',mis:[1.94,4.98,1980],f:[[.63,.67,.18,.07],[.62,.85,.19,.08]],b:[-1.05,.98,.92],prezzo:24500,sport:1,s:'nobile'},
 rs5:{nome:'Audi RS 5',mis:[1.86,4.72,1720],f:[[.64,.68,.19,.075],[.6,.84,.2,.07]],b:[-.95,.95,.92],prezzo:21000,sport:1,s:'sport'},
 model3:{nome:'Tesla Model 3',mis:[1.85,4.69,1760],f:[[.68,.66,.15,.06],[.62,.86,.2,.07]],b:[-1.3,.85,.92],prezzo:14500,s:'chiaro'},
 ducato:{nome:'Fiat Ducato',mis:[2.05,4.96,2050],f:[[.74,1.1,.15,.09],[.92,1.12,.07,.25]],b:[-1.75,1.28,.98],prezzo:7600,s:'lavoro'},
 trackhawk:{nome:'Jeep Grand Cherokee Trackhawk',mis:[1.94,4.82,2400],f:[[.68,.93,.15,.06],[.68,1.02,.2,.07]],b:[-1.05,1.25,.95],prezzo:19800,sport:1,s:'rosso'},
 defender:{nome:'Land Rover Defender',mis:[1.99,5.02,2300],f:[[.68,1,.11,.11],[.78,1.05,.07,.16]],b:[-1.1,1.33,.96],prezzo:17900,s:'cuoio'},
 granturismo:{nome:'Maserati GranTurismo',mis:[1.9,4.93,1780],f:[[.7,.65,.15,.08],[.62,.81,.18,.06]],b:[-1.04,.9,.95],prezzo:29800,sport:1,s:'cuoio'},
 c8:{nome:'Chevrolet Corvette C8',mis:[1.93,4.63,1530],f:[[.7,.64,.18,.06],[.66,.78,.2,.05]],b:[-1.25,.8,.99],prezzo:27500,sport:1,s:'rosso'},
 supra:{nome:'Toyota GR Supra',mis:[1.85,4.38,1500],f:[[.64,.64,.16,.05],[.62,.8,.17,.045]],b:[-.72,.9,.91],prezzo:16900,sport:1,s:'sport'},
 challenger:{nome:'Dodge Challenger SRT',mis:[1.92,5.02,1890],f:[[.67,.69,.14,.07],[.49,.84,.29,.05]],b:[-1.02,.98,.95],prezzo:18900,sport:1,s:'sport'},
 m4cs:{nome:'BMW M4 CS',mis:[1.89,4.79,1700],f:[[.66,.68,.17,.06],[.62,.83,.2,.06]],b:[-.95,1,.93],prezzo:25500,sport:1,s:'rosso'},
 beetle:{nome:'Volkswagen Maggiolino',mis:[1.56,4.03,820],f:[[.52,.68,.09,.09],[.56,.6,.06,.1]],b:[-.72,1,.74],prezzo:6900,s:'chiaro',tinta:false},
 ghost:{nome:'Rolls-Royce Ghost',mis:[1.95,5.55,2500],f:[[.7,.76,.13,.07],[.72,.84,.1,.09]],b:[-1.08,1.07,.94],prezzo:58000,s:'nobile'},
 sl300:{nome:'Mercedes-Benz 300 SL',mis:[1.79,4.52,1300],f:[[.64,.6,.085,.1],[.56,.62,.1,.05]],b:[-.5,.89,.84],prezzo:78000,sport:1,ferma:1,s:'rosso'},
 lp400:{nome:'Lamborghini Countach LP400',mis:[1.89,4.14,1100],f:[[.62,.52,.15,.05],[.6,.62,.2,.055]],b:[-1.1,.72,.89],prezzo:69000,sport:1,ferma:1,s:'cuoio'},
 countach:{nome:'Lamborghini Countach LPI 800-4',mis:[2.03,4.87,1600],f:[[.74,.61,.18,.05],[.7,.79,.24,.035]],b:[-1.19,.78,1.02],prezzo:94000,sport:1,ferma:1,s:'rosso'},
 enzo:{nome:'Ferrari Enzo',mis:[2.03,4.7,1380],f:[[.74,.6,.14,.1],[.7,.79,.17,.06]],b:[-1.12,.77,.98],prezzo:98000,sport:1,ferma:1,s:'rosso'},
 stratos:{nome:'Lancia Stratos HF',mis:[1.75,3.71,900],f:[[.42,.55,.12,.1],[.56,.62,.13,.07]],b:[-.78,.78,.83],prezzo:62000,sport:1,ferma:1,s:'sport',tinta:false},
 giulia:{nome:'Alfa Romeo Giulia dei Carabinieri',mis:[1.86,4.6455,1540],f:[[.64,.68,.2,.07],[.59,.865,.2,.055]],b:[-.94,.99,.88],prezzo:26500,sport:1,ferma:1,s:'sport',tinta:false},
 nuova500:{nome:'Fiat 500 nuova',mis:[1.63,3.62,980],f:[[.56,.66,.12,.1],[.585,.78,.07,.12]],b:[-.95,.98,.8],prezzo:8900,s:'chiaro'},
 scuola500:{da:'nuova500',nome:'Fiat 500 dell’autoscuola',mis:[1.63,3.62,980],f:[[.56,.66,.12,.1],[.585,.78,.07,.12]],b:[-.95,.98,.8],prezzo:8900,ferma:1,s:'chiaro',tinta:false}
}
/** modello da cui viene un'auto: la 500 della scuola guida è la 500 nuova con scritte e insegna */
export const base=k=>STRADA[k]?.da||k
export const nomeDi=k=>STRADA[k]?.nome||NOMI[k]||''
const NOMI={punto:'Fiat Punto GT',mercedes_e:'Mercedes Classe E',cinquecento:'Fiat 500',audiq7:'Audi Q7',m3e30:'BMW M3 E30',sprinter:'Mercedes Sprinter',logan:'Dacia Logan',porsche:'Porsche 911',evoque:'Range Rover Evoque',mustang:'Ford Mustang',classeg:'Mercedes Classe G',e36:'BMW M3 E36',dodge:'Dodge Challenger',audir8:'Audi R8'}
