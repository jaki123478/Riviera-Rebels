// mozzo · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function mozzo(t) {
    const soft = (t, a, b) => {
        const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return k * k * (3 - 2 * k);
    };
    const u = (t % 6) / 6;
    const braccio = soft(u, 0.2, 0.35) * (1 - soft(u, 0.5, 0.7));
    const busto = 0.35 * soft(u, 0.05, 0.2) * (1 - soft(u, 0.3, 0.42));
    const fune = soft(u, 0.33, 0.55);
    const alto = 1.4 * Math.sin(Math.PI * soft(u, 0.33, 0.55));
    return { braccio, busto, fune, alto };
}
