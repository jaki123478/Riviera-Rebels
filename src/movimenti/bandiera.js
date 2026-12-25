// bandiera · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function piega(u, v, t, vento) {
    const tesa = Math.min(1, 0.25 + vento * 1.1);
    const c = u * 7 - t * (3 + 5 * vento) + v * 0.8;
    const onda = Math.sin(c) + 0.4 * Math.sin(2.1 * c + 1.3);
    const z = 0.16 * u * onda * (0.35 + 0.65 * vento);
    const x = 1.8 * u * (0.35 + 0.65 * tesa) - 0.05 * u * u * Math.abs(onda);
    const y = 1.2 * v - (1 - tesa) * 1.1 * u * u - 0.03 * u * Math.sin(c * 0.5);
    return [x, y, z];
}
