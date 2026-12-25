// lamaflessa · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function lamaflessa(L, c, n) {
    const g = c > 0.0001 ? Math.sqrt(24 * c) : 0;
    const points = [];
    for (let i = 0; i <= n; i++) {
        const s = L * i / n;
        if (g === 0) {
            points.push([s, 0]);
        } else {
            const R = L / g;
            points.push([R * Math.sin(s / R), R * (1 - Math.cos(s / R))]);
        }
    }
    return points;
}
