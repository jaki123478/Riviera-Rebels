// Windsurf · movimento scritto da GLM-4 9B sulle misure di Claude, provato coi numeri
export function windsurf(i, t) {
  const v = 6.5 + 0.7 * i;
  const R = 7;
  const L = 160;
  const G = 2 * L + 2 * Math.PI * R;
  const d = (v * t + 47 * i) % G;
  let x, z, a, piega, albero, vela, y, schiuma;

  if (d < L) {
    x = 0;
    z = d - L / 2;
    a = Math.PI;
    piega = 0.12;
    albero = 0.35;
    vela = 0.5 * Math.sin(a - Math.PI / 2);
    y = 0.06 * Math.sin(t * 3.1 + i * 2);
    schiuma = 1 - 0.7 * 0;
  } else if (d < L + Math.PI * R) {
    const g = (d - L) / R;
    x = R - R * Math.cos(g);
    z = L / 2 + R * Math.sin(g);
    a = Math.PI - g;
    piega = 0.12 + 0.28 * Math.sin(g);
    albero = 0.35 + 0.1 * Math.sin(t * 0.9 + i);
    vela = 0.5 * Math.sin(a - Math.PI / 2);
    y = 0.06 * Math.sin(t * 3.1 + i * 2);
    schiuma = 1 - 0.7 * Math.sin(g);
  } else if (d < 2 * L + Math.PI * R) {
    x = 2 * R;
    z = L / 2 - (d - L - Math.PI * R);
    a = 0;
    piega = 0.12;
    albero = 0.35;
    vela = 0.5 * Math.sin(a - Math.PI / 2);
    y = 0.06 * Math.sin(t * 3.1 + i * 2);
    schiuma = 1 - 0.7 * 0;
  } else {
    const g = (d - 2 * L - Math.PI * R) / R;
    x = R + R * Math.cos(g);
    z = -L / 2 - R * Math.sin(g);
    a = -g;
    piega = 0.12 + 0.28 * Math.sin(g);
    albero = 0.35 + 0.1 * Math.sin(t * 0.9 + i);
    vela = 0.5 * Math.sin(a - Math.PI / 2);
    y = 0.06 * Math.sin(t * 3.1 + i * 2);
    schiuma = 1 - 0.7 * Math.sin(g);
  }

  return { x, y, z, a, piega, albero, vela, schiuma };
}
