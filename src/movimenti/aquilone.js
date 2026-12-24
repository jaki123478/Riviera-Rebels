// aquilone · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function aquilone(t, vento) {
  const q = t * 0.55;
  const alto = 11 + 5 * vento + 1.6 * Math.sin(2 * q);
  const lato = 5 * Math.sin(q);
  const lontano = 9 + 6 * vento + 0.8 * Math.cos(q * 1.7);
  const rollio = 0.55 * Math.cos(q);
  const beccheggio = 0.5 + 0.15 * Math.sin(t * 2.3) * vento;
  const K = [lontano, alto, lato];
  const filo = [];
  const coda = [];

  for (let k = 0; k <= 8; k++) {
    const w = k / 8;
    filo.push([w * K[0], w * K[1] + (1 - w) * 1.3, w * K[2]]);
    filo[k][1] -= 4 * w * (1 - w) * (1.6 - vento);
  }

  for (let k = 0; k < 8; k++) {
    const m = (k + 1) * 0.45;
    coda.push([
      K[0] + m * 0.75,
      K[1] - m * 0.55 + 0.12 * Math.sin(t * 5 - k * 0.9),
      K[2] + 0.22 * Math.sin(t * 4 - k * 0.8) * (k + 1) / 8
    ]);
  }

  return {
    x: K[0],
    y: K[1],
    z: K[2],
    rollio,
    beccheggio,
    filo,
    coda
  };
}
