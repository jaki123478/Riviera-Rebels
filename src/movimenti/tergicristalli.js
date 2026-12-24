// Tergicristalli · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function tergi(t, pioggia) {
    if (pioggia < 0.05) return { angolo: 0, sporco: 0 };

    let P;
    if (pioggia < 0.4) {
        P = 4;
    } else if (pioggia < 0.75) {
        P = 1.3;
    } else {
        P = 0.8;
    }

    const W = Math.min(1.1, P);
    const p = t % P;

    let angolo;
    if (p < W) {
        angolo = 1.75 * (0.5 - 0.5 * Math.cos(2 * Math.PI * p / W));
    } else {
        angolo = 0;
    }

    const eta = p >= W / 2 ? p - W / 2 : p + P - W / 2;
    const sporco = pioggia * eta / P;

    return { angolo, sporco };
}
