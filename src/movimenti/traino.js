// traino · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function traino(G, b, A, L, max, a) {
    const dx = G[0] - A[0];
    const dz = G[1] - A[1];
    let h;
    if (Math.hypot(dx, dz) < 0.001) {
        h = b;
    } else {
        h = Math.atan2(dx, -dz);
    }
    const p = Math.atan2(Math.sin(h - a), Math.cos(h - a));
    const piega = Math.max(-max, Math.min(max, p));
    h = a + piega;
    const x = G[0] - L * Math.sin(h);
    const z = G[1] + L * Math.cos(h);
    return { b: h, A: [x, z], piega, tocca: Math.abs(p) > max };
}
