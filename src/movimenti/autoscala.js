// autoscala · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function autoscala(t, giro, alza) {
    function soft(t, a, b) {
        let k = (t - a) / (b - a);
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    }

    const stabili = soft(t, 0, 3) - soft(t, 45, 48);
    const alzaHelper = soft(t, 3, 8) - soft(t, 41, 45);
    const giroHelper = soft(t, 6, 11) - soft(t, 38, 42);
    const sfila = soft(t, 10, 17) - soft(t, 33, 39);
    const fine = t >= 48 ? 1 : 0;

    return { stabili, alza: alza * alzaHelper, giro: giro * giroHelper, sfila, fine };
}
