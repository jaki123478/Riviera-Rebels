// cancello · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function cancello(t) {
  const dolce = (a, b) => {
    const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const aperto = 4 * (dolce(1, 6) - dolce(16, 21));
  const muove = (t > 1 && t < 6) || (t > 16 && t < 21);
  const acceso = Math.floor(t * 2) % 2 === 0;
  const luce = muove && acceso ? 1 : 0;
  return {aperto, luce};
}
