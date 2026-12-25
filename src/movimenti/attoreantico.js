// attoreantico · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function attoreantico(t) {
  const soft = (t, a, b) => {
    const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  const u = (t % 12) / 12;
  const braccioD = soft(u, 0.05, 0.15) * (1 - soft(u, 0.35, 0.45));
  const braccioS = soft(u, 0.45, 0.55) * (1 - soft(u, 0.75, 0.85));
  const busto = 0.08 * Math.sin(4 * Math.PI * u);
  const inchino = 0.9 * soft(u, 0.86, 0.92) * (1 - soft(u, 0.95, 1));
  return { braccioD, braccioS, busto, inchino };
}
