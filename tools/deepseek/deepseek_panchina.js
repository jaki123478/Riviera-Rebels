// panchina · disegnato da DeepSeek (deepseek-coder, in locale), misurato: 5 pezzi, 3.80,1.33,3.80 m · difetti: 1 pezzi sotto terra, per esempio ghisa arriva a y=-0.47 | misura x = 3.80 m, doveva essere circa 1.9 | misura y = 1.33 m, doveva essere circa 0.95 | misura z = 3.80 m, doveva essere circa 0.75 | solo 5 pezzi: servono più dettagli
export function panchina(K){
  const {c,tornito,anello,s}=K;
  c('ghisa',1.9,0.95,0.75,0,0,0)
  tornito('ghisa',[[0.13,0.04],[0.1,0.1],[0.075,0.16],[0.065,0.55],[0.085,0.6],[0.085,0.66],[0.06,0.7]],0,0,0)
  for(const y of [0.2,0.52])anello('ottone',0.075,0.008,0,y,0,Math.PI/2)
  s('ghisa',0.085,0,0.77,0)
}
