// Chi abita Riva Nova. Solo elenchi: nessun volto uguale tra passanti, commessi, polizia e protagonista.
const n=(k,...l)=>l.map(i=>k+'_'+String(i).padStart(2,'0'))
/** Protagonisti: per ogni stile il modello; il primo è il completo elegante, quello che si ricolora da Moda Levante */
export const HEROES={
 m:[['Completo','business_male_01'],['Giacca e jeans','male_adult_07'],['Maglietta scura','male_adult_09'],['Casual blu','male_adult_16']],
 f:[['Tailleur','business_female_04'],['Giacca di pelle','female_adult_04'],['Giacca e jeans','female_adult_07'],['Sportiva','female_adult_12']]
}
/** Modello del protagonista: con un completo comprato indossa sempre quello elegante */
export const heroKind=p=>{const l=HEROES[p.sex==='f'?'f':'m'];return l[p.outfit?0:Math.min(l.length-1,p.look||0)][1]}
// Tessuto del busto e dei pantaloni. Le scarpe si riconoscono dai pesi dei piedi.
export function fabrics(k){
 if(/^business/.test(k))return ['lana','lana']
 if(k==='female_adult_04')return ['pelle','cotone']
 if(k==='male_adult_07')return ['lana','jeans']
 if(/^female_party/.test(k))return ['raso','raso']
 if(/police|security|construction|delivery|gardener|sports/.test(k))return ['tecnico','tecnico']
 if(/^medical/.test(k))return ['cotone','cotone']
 return ['cotone','jeans']
}
// Centro UV delle due iridi sovrapposte, ultimo valore 1 per il passamontagna.
const eyes=[.2635,.932,0],hat=[.1892,.7165,0],mask=[.5,.0603,1]
export const eyeAtlas=k=>k==='male_adult_17'?hat:k==='police_female_01'||k==='police_male_02'?mask:eyes
/** Passanti per strada */
export const STREET=[...n('female_adult',2,6,8,9,11,13,14),...n('female_party',1),...n('male_adult',2,3,5,10,11,13,15,18),...n('business_male',3,4,5),...n('construction_male',1,3),'gardener_male_01']
export const isWoman=k=>/female/.test(k)
/** Agenti: i primi otto pattugliano, gli ultimi quattro sono le squadre speciali. [modello, colore divisa, carnagione] */
export const SQUAD=[['police_male_01'],['police_male_03'],['police_male_06'],['security_female_01'],['police_male_05','cc'],['police_male_03','cc'],['police_male_04'],['security_male_01'],['police_male_04','cc'],['police_male_05','cc',.86],['police_male_02',0x5a6248,.8],['police_female_01',0x3f4f70,.7],
 // agenti dei posti di blocco
 ['police_male_03',0x55606e,.82],['police_male_05',0x4a5a78,.74],['police_male_03','cc',.86],['police_male_04','cc',.9]]
