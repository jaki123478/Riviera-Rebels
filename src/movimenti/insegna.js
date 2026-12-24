// insegna · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function insegna(t, guasta) {
  const base = 0.94 + 0.06 * Math.sin(t * 37);
  let luce;
  if (guasta === 0) {
    luce = base;
  } else {
    const s = t % 9;
    if (s < 0.12 || (s > 0.3 && s < 0.38) || (s > 0.55 && s < 0.95)) {
      luce = 0.12;
    } else {
      luce = base;
    }
  }
  const ronzio = 0.02 + 0.05 * guasta * (1 - luce);
  return {luce, ronzio};
}
