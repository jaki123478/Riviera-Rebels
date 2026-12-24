// giostra · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function statoGiostra(t) {
    const s = t % 80;
    let v = 0;
    let angle = 0;

    if (s >= 16 && s < 24) {
        v = 0.6 * (s - 16) / 8;
        angle = 0.6 * (s - 16) * (s - 16) / 16;
    } else if (s >= 24 && s < 68) {
        v = 0.6;
        angle = 2.4 + 0.6 * (s - 24);
    } else if (s >= 68) {
        const q = s - 68;
        v = 0.6 - 0.6 * q / 12;
        angle = 28.8 + 0.6 * q - 0.6 * q * q / 24;
    }

    const giro = Math.floor(t / 80) * 32.4 + angle;
    return { giro, v, ferma: v === 0 };
}
