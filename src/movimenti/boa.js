// Boa · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function boa(t, i) {
  const f = t * 1.3 + i * 2.4;
  const su = 0.12 * Math.sin(f) + 0.05 * Math.sin(f * 2.3);
  const rollio = 0.16 * Math.sin(f * 0.8 + 1);
  const beccheggio = 0.13 * Math.cos(f * 0.9);
  const s = (t + i * 0.7) % 4;
  const luce = s < 0.4 ? 1 : 0;
  return { su, rollio, beccheggio, luce };
}
