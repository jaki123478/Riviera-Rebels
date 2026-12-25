// gabbianoferry · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function gabbianoferry(t) {
    const soft = (t, a, b) => {
        const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return k * k * (3 - 2 * k);
    };
    const u = (t % 10) / 10;
    const x = 3 * Math.sin(2 * Math.PI * u);
    const y = 5 + 0.8 * Math.sin(4 * Math.PI * u);
    const ali = 0.7 * Math.sin(2 * Math.PI * u * 12);
    const rollio = 0.4 * Math.cos(2 * Math.PI * u);
    return { x, y, ali, rollio };
}
