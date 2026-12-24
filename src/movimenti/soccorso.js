// soccorso · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function soccorso(t) {
    function soft(t, a, b) {
        let k = (t - a) / (b - a);
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    }

    const porte = soft(t, 0, 1.5) - soft(t, 34, 36);
    const fuori = soft(t, 2, 4.5) - soft(t, 30, 33);
    const gambe = soft(t, 3.5, 5) - soft(t, 29.5, 31);
    const cammina = soft(t, 5, 11) - soft(t, 22, 29);
    const giu = soft(t, 11, 12.5) - soft(t, 20, 21.5);
    const cura = soft(t, 11.5, 12.5) - soft(t, 14.5, 15.2);
    const paziente = soft(t, 15, 18.5);
    const fine = t >= 36 ? 1 : 0;

    return { porte, fuori, gambe, cammina, giu, cura, paziente, fine };
}
