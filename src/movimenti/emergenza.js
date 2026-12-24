// emergenza · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function lampeggio(t, tipo) {
    const P = tipo === 'ambulanza' ? 0.9 : 1.1;
    const s = (t % P) / P;

    const sx = (s >= 0.02 && s <= 0.12) || (s >= 0.20 && s <= 0.30) ? 1 : 0.08;
    const dx = (s >= 0.52 && s <= 0.62) || (s >= 0.70 && s <= 0.80) ? 1 : 0.08;

    const grigliaSx = s < 0.25 || (s >= 0.5 && s < 0.75) ? 1 : 0.08;
    const grigliaDx = grigliaSx === 1 ? 0.08 : 1;

    const sirenaPeriod = tipo === 'ambulanza' ? 1.2 : 1.5;
    const sirenaS = (t % sirenaPeriod) / sirenaPeriod;
    const sirena = sirenaS < 0.5 ? (tipo === 'ambulanza' ? 392 : 370) : (tipo === 'ambulanza' ? 523 : 494);

    return { sx, dx, grigliaSx, grigliaDx, sirena };
}
