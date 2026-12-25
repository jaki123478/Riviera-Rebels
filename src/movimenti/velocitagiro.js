// velocitagiro · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function velocitagiro(K, ds, vmax, laterale, spinta, freno) {
    const n = K.length;
    let v = new Array(n);

    for (let i = 0; i < n; i++) {
        v[i] = Math.min(vmax, Math.sqrt(laterale / Math.max(1e-6, Math.abs(K[i]))));
    }

    for (let q = 0; q < 2 * n; q++) {
        let i = q % n;
        let p = (i + n - 1) % n;
        v[i] = Math.min(v[i], Math.sqrt(v[p] * v[p] + 2 * spinta * ds));
    }

    for (let q = 2 * n - 1; q >= 0; q--) {
        let i = q % n;
        let p = (i + 1) % n;
        v[i] = Math.min(v[i], Math.sqrt(v[p] * v[p] + 2 * freno * ds));
    }

    return v;
}
