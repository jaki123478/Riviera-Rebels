// passeggeroponte · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function passeggeroponte(t) {
    const soft = (t, a, b) => {
        const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return k * k * (3 - 2 * k);
    };
    const u = (t % 9) / 9;
    const piega = 0.18 * soft(u, 0.05, 0.2) * (1 - soft(u, 0.8, 0.95));
    const testa = 0.7 * Math.sin(2 * Math.PI * u);
    const saluta = soft(u, 0.4, 0.48) * (1 - soft(u, 0.62, 0.7));
    const mano = 0.12 * Math.sin(2 * Math.PI * u * 9);
    return { piega, testa, saluta, mano };
}
