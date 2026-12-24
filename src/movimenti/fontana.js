// fontana · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function goccia(g, k, t) {
    const forza = 0.72 + 0.28 * Math.sin(t * 0.5 + g.da[0] * 0.4 + g.da[2] * 0.4);
    const H = g.h * forza;
    const p = (k + t * 0.9) % 1;
    const x = g.da[0] + (g.a[0] - g.da[0]) * p;
    const z = g.da[2] + (g.a[2] - g.da[2]) * p;
    const base = g.da[1] + (g.a[1] - g.da[1]) * p;
    const d = g.a[1] - g.da[1];
    const M = Math.max(g.da[1], g.a[1]) + H - g.da[1];
    const C = ((2 * M - d) + 2 * Math.sqrt(M * (M - d))) / 4;
    const y = base + 4 * C * p * (1 - p);
    const r = 0.05 + 0.05 * p;
    return [x, y, z, r];
}
