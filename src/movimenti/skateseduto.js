// skateseduto · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function skateseduto(t) {
    const soft = (t, a, b) => {
        const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return k * k * (3 - 2 * k);
    };
    const u = (t % 5) / 5;
    const mani = 0.12 * Math.abs(Math.sin(2 * Math.PI * u * 8)) * soft(u, 0.4, 0.45) * (1 - soft(u, 0.7, 0.75));
    const testa = 0.6 * Math.sin(2 * Math.PI * u);
    const gambe = 0.1 * Math.sin(4 * Math.PI * u);
    const busto = 0.06 * soft(u, 0.35, 0.45) * (1 - soft(u, 0.75, 0.85));
    return { mani, testa, gambe, busto };
}
