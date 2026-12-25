// cavorullo · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function cavorullo(a, b, n) {
    const d = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2);
    const pancia = Math.min(0.45, 0.05 * d);
    const points = [];

    for (let i = 0; i <= n; i++) {
        const k = i / n;
        const x = a[0] + (b[0] - a[0]) * k;
        const z = a[2] + (b[2] - a[2]) * k;
        let y = a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k) - pancia * 4 * k * (1 - k);
        y = Math.max(0.012, y);
        points.push([x, y, z]);
    }

    return points;
}
