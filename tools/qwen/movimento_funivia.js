// funivia · movimento scritto da Qwen sulle misure di Claude, provato coi numeri; frenata e chiusura porte corrette da Claude
export function statoCabina(t, L) {
    const V = 7;
    const A = 0.7;
    const F = 12;
    const ta = V / A;
    const da = V * V / (2 * A);
    const tc = (L - 2 * da) / V;
    const T1 = 2 * ta + tc;
    const C = 2 * (T1 + F);
    const u = t % C;

    let s, v, porte, verso;

    if (u < F) {
        s = 0;
        v = 0;
        porte = Math.min(1, u / 1.5, (F - u) / 1.5);
        verso = 1;
    } else if (u < F + T1) {
        const q = u - F;
        let d;
        if (q < ta) {
            d = A * q * q / 2;
        } else if (q < ta + tc) {
            d = da + V * (q - ta);
        } else {
            const e = T1 - q;
            d = L - A * e * e / 2;
        }
        s = d;
        v = Math.min(V, A * q, A * (T1 - q));
        porte = 0;
        verso = 1;
    } else if (u < F + T1 + F) {
        s = L;
        v = 0;
        porte = Math.min(1, (u - (F + T1)) / 1.5, (2 * F + T1 - u) / 1.5);
        verso = -1;
    } else {
        const q = u - (F + T1 + F);
        let d;
        if (q < ta) {
            d = A * q * q / 2;
        } else if (q < ta + tc) {
            d = da + V * (q - ta);
        } else {
            const e = T1 - q;
            d = L - A * e * e / 2;
        }
        s = L - d;
        v = Math.min(V, A * q, A * (T1 - q));
        porte = 0;
        verso = -1;
    }

    return { s, v, porte, verso };
}
