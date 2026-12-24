// discesa · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function discesa(H, passo, sale, freno, lenta) {
    const V = new Array(H.length);
    const T = new Array(H.length);
    let giro;

    for (let j = 0; j < H.length; j++) {
        if (j <= sale) {
            V[j] = lenta;
        } else if (j < freno) {
            const e = V[j - 1] * V[j - 1] + 2 * 9.81 * (H[j - 1] - H[j]) - 0.028 * passo * V[j - 1];
            V[j] = Math.sqrt(Math.max(9, e));
        } else {
            V[j] = Math.max(lenta, Math.sqrt(Math.max(0, V[j - 1] * V[j - 1] - 2 * 7 * passo)));
        }
    }

    T[0] = 0;
    for (let j = 1; j < H.length; j++) {
        T[j] = T[j - 1] + 2 * passo / (V[j - 1] + V[j]);
    }

    giro = T[H.length - 1] + 2 * passo / (V[H.length - 1] + V[0]);

    return { V, T, giro };
}
