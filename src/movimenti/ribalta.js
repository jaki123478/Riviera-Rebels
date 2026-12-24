// ribalta · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function ribalta(t) {
    const soft = (t, a, b) => {
        let k = (t - a) / (b - a);
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    };

    const su = 0.82 * (soft(t, 1.5, 9.5) - soft(t, 15, 21));
    const sponda = 1.1 * (soft(t, 3, 5) - soft(t, 20.5, 22));
    const carico = 1 - soft(t, 5, 13);
    const mucchio = soft(t, 5.5, 13.5);
    const scorre = (t >= 5 && t <= 13) ? 1 : 0;
    const fine = (t >= 22.5) ? 1 : 0;

    return { su, sponda, carico, mucchio, scorre, fine };
}
