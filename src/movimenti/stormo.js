// stormo · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function gabbiano(i, t) {
    const h1 = (i * 0.618034) % 1;
    const h2 = (i * 0.414214) % 1;
    const h3 = (i * 0.732051) % 1;
    const r = 14 + 22 * h1;
    const y = 16 + 12 * h2 + 1.6 * Math.sin(t * 0.35 + i);
    const w = 7 / r;
    const g = h3 * 2 * Math.PI + w * t;
    const cx = 18 * Math.sin(t * 0.03);
    const cz = 26 * Math.cos(t * 0.023);
    const x = cx + r * Math.cos(g);
    const z = cz + r * Math.sin(g);
    const a = Math.atan2(-Math.sin(g), -Math.cos(g));
    const bank = 0.35 + 0.25 * (1 - h1);
    const c = (t + 7 * h2) % 7;
    const ala = c < 3 ? 0.55 * Math.sin(c * 2 * Math.PI * 2) : 0.08;
    return { x, y, z, a, bank, ala };
}
