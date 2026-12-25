// traghetto · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function statoTraghetto(t, D) {
    const V = 8;
    const A = 0.16;
    const top = Math.min(V, Math.sqrt(D * A));
    const ta = top / A;
    const da = top * ta / 2;
    const F = 40;
    const T1 = 2 * ta + (D - 2 * da) / top;
    const C = 2 * (F + T1);
    const u = t % C;

    let d, x, v, rampa, rollio, beccheggio, su, onda, verso;

    if (u < F) {
        rampa = 1.35 * Math.min(1, u / 6, (40 - u) / 6);
        x = 0;
        v = 0;
        verso = 1;
    } else if (u < F + T1) {
        const q = u - F;
        if (q < ta) {
            d = A * q * q / 2;
            v = A * q;
        } else if (q > T1 - ta) {
            const e = T1 - q;
            d = D - A * e * e / 2;
            v = A * e;
        } else {
            d = da + top * (q - ta);
            v = top;
        }
        x = d;
        rampa = 0;
        verso = 1;
    } else if (u < 2 * F + T1) {
        const w = u - F - T1;
        rampa = 1.35 * Math.min(1, w / 6, (40 - w) / 6);
        x = D;
        v = 0;
        verso = -1;
    } else {
        const q = u - 2 * F - T1;
        if (q < ta) {
            d = A * q * q / 2;
            v = A * q;
        } else if (q > T1 - ta) {
            const e = T1 - q;
            d = D - A * e * e / 2;
            v = A * e;
        } else {
            d = da + top * (q - ta);
            v = top;
        }
        x = D - d;
        rampa = 0;
        verso = -1;
    }

    rollio = 0.012 * Math.sin(t * 0.55) * (0.4 + v / V);
    beccheggio = 0.008 * Math.sin(t * 0.8 + 1) * (0.4 + v / V);
    su = 0.09 * Math.sin(t * 0.62);
    onda = v / V;

    return { x, v, rampa, rollio, beccheggio, su, onda, verso };
}
