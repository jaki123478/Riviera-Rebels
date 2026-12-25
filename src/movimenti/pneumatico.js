// pneumatico · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function pneumatico(S) {
    const m = 12;
    const profile = [
        [-0.095, 0.185], [-0.1, 0.235], [-0.092, 0.283], [-0.07, 0.305],
        [0.07, 0.305], [0.092, 0.283], [0.1, 0.235], [0.095, 0.185],
        [0.07, 0.2], [0.05, 0.265], [-0.05, 0.265], [-0.07, 0.2]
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
