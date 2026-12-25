// liradue · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function liradue(t) {
    const soft = (t, a, b) => {
        const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return k * k * (3 - 2 * k);
    };

    const u = (t % 4) / 4;
    const mano = 0.09 * Math.sin(2 * Math.PI * u * 4);
    const testa = 0.15 * Math.sin(2 * Math.PI * u);
    const corde = Math.exp(-4 * ((u * 4) % 1));
    const busto = 0.04 * Math.sin(2 * Math.PI * u);

    return { mano, testa, corde, busto };
}
