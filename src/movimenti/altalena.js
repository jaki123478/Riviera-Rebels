// altalena · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function altalena(t, i) {
  const giro = t * 2.1 + i * 1.7;
  const ampio = 0.55 + 0.12 * Math.sin(t * 0.13 + i);
  let angolo = ampio * Math.sin(giro);
  let gambe = 0.7 * Math.cos(giro);
  let busto = -0.25 * Math.sin(giro);
  return {angolo, gambe, busto};
}
