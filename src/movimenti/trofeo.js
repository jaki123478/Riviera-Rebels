// trofeo · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function trofeo(S) {
    const m = 14;
    const profile = [
        [0, 0.004], [0, 0.07], [0.02, 0.07], [0.03, 0.05], [0.06, 0.018],
        [0.13, 0.016], [0.15, 0.03], [0.18, 0.075], [0.26, 0.1], [0.32, 0.108],
        [0.32, 0.1], [0.26, 0.092], [0.185, 0.065], [0.165, 0.004]
    ];
    const P = [];
    const I = [];
    for (let i = 0; i < S; i++) {
        const g = i * 2 * Math.PI / S;
        for (let j = 0; j < m; j++) {
            const [y, r] = profile[j];
            const x = r * Math.cos(g);
            const z = r * Math.sin(g);
            P.push(x, y, z);
        }
    }
    for (let i = 0; i < S; i++) {
        for (let j = 0; j < m; j++) {
            const a = i * m + j;
            const b = i * m + (j + 1) % m;
            const c = ((i + 1) % S) * m + (j + 1) % m;
            const d = ((i + 1) % S) * m + j;
            I.push(a, b, c, a, c, d);
        }
    }
    return { P, I };
}
