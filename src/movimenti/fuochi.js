// fuochi · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function scintilla(n, k, t) {
    const t0 = n * 1.7;
    const q = t - t0;
    if (q < 0) return null;

    const h1 = (n * 0.618034) % 1;
    const h2 = (n * 0.414214) % 1;
    const x0 = -40 + 80 * h1;
    const z0 = -12 + 24 * h2;
    const H = 55 + 25 * h2;

    if (q <= 1.6) {
        if (k > 0) return null;
        const u = q / 1.6;
        const y = H * (1 - (1 - u) * (1 - u));
        return { p: [x0, y, z0], luce: 1, colore: n % 6 };
    }

    const b = q - 1.6;
    if (b > 2.6) return null;

    const v = 1 - 2 * (k + 0.5) / 120;
    const m = Math.sqrt(1 - v * v);
    const g = k * 2.399963;
    const d = [m * Math.cos(g), v, m * Math.sin(g)];
    const R = 17 * (1 - Math.exp(-2.2 * b));
    const y = H + d[1] * R - 2.6 * b * b;

    return { p: [x0 + d[0] * R, y, z0 + d[2] * R], luce: (1 - b / 2.6) * (1 - b / 2.6), colore: n % 6 };
}
