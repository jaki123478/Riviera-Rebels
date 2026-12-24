// getto · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function getto(i, n, t, A, B, volo) {
    const q = (t / volo + i / n) % 1;
    const g = i * 2.39996;
    const r = 0.03 + 0.5 * q;
    const x = A[0] + (B[0] - A[0]) * q + r * Math.cos(g);
    const y = A[1] + (B[1] - A[1]) * q + 0.5 * 9.81 * volo * volo * q * (1 - q);
    const z = A[2] + (B[2] - A[2]) * q + r * Math.sin(g);
    const k = 0.05 + 0.25 * q;
    return { x, y, z, k, q };
}
