// Armi: tutti i numeri in un posto solo. Solo dati e conti, niente grafica.
/** cool = secondi tra i colpi, spread = apertura in radianti, pellets = pallini per colpo, dmg = danno (un agente ne regge 3) */
export const ARMS={
 beretta:{name:'Beretta 92',price:0,mag:15,ammo:45,box:120,cool:.24,range:48,spread:.012,pellets:1,dmg:1,reload:1.2,fx:'shot',kick:1},
 mp5:{name:'MP5',price:2400,mag:30,ammo:90,box:220,cool:.085,range:55,spread:.035,pellets:1,dmg:.8,reload:1.7,fx:'burst',kick:.55,auto:true,long:true},
 pompa:{name:'Fucile a pompa',price:3200,mag:7,ammo:21,box:200,cool:.85,range:26,spread:.1,pellets:8,dmg:.6,reload:2.3,fx:'shotgun',kick:1.6,long:true},
 ak:{name:'AK-47',price:5200,mag:30,ammo:90,box:320,cool:.11,range:75,spread:.026,pellets:1,dmg:1.5,reload:2,fx:'rifle',kick:.9,auto:true,long:true}
}
export const armList=Object.keys(ARMS)
export const freshArms=()=>({own:['beretta'],gun:'beretta',mag:{beretta:15},ammo:{beretta:45}})
/** aggiunge l'arma, o una scatola di munizioni se c'è già */
export function giveArm(a,k){
 if(!a.own.includes(k)){a.own.push(k);a.mag[k]=ARMS[k].mag;a.ammo[k]=0}
 a.ammo[k]=(a.ammo[k]||0)+ARMS[k].ammo
}
/** acquisto in armeria: arma nuova o munizioni. false se mancano i soldi */
export function buyArm(data,k){
 const cost=data.arms.own.includes(k)?ARMS[k].box:ARMS[k].price
 if(data.credits<cost)return false
 data.credits-=cost;giveArm(data.arms,k);data.arms.gun=k;return true
}
