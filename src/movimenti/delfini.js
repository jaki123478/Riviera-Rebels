// delfini · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function delfino(i, t) {
    const z = -300 + 260 * Math.sin(t * 0.012) + i * 2.6;
    const x = 150 + 6 * Math.sin(t * 0.05 + i) + i * 1.7;
    const P = 9;
    const s = (t + i * 1.1) % P;
    const J = 1.6;
    let y, pitch, spruzzo;

    if (s < J) {
        const k = s / J;
        y = -0.6 + 2.8 * 4 * k * (1 - k);
        pitch = 1.0 * (1 - 2 * k);
    } else {
        y = -0.6 - 0.25 * Math.sin(Math.PI * (s - J) / (P - J));
        pitch = 0;
    }

    spruzzo = (s < 0.18 || (s > J - 0.18 && s < J + 0.25)) ? 1 : 0;

    const a = (Math.cos(t * 0.012) >= 0) ? Math.PI : 0;

    return { x, y, z, a, pitch, spruzzo };
}
