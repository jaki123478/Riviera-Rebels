// schiva · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function schiva(x, z, dx, dz, altri) {
    let lato = 0;
    let freno = 0;

    for (let o of altri) {
        const rx = o.x - x;
        const rz = o.z - z;
        const avanti = rx * dx + rz * dz;
        const destra = rx * (-dz) + rz * dx;
        const stesso = o.dx * dx + o.dz * dz;

        if (avanti < -0.2 || avanti > 3.5 || Math.abs(destra) > 0.9) continue;

        const peso = (1 - Math.max(0, avanti) / 3.5) * (1 - Math.abs(destra) / 0.9);
        let verso;

        if (stesso < -0.3 || Math.abs(destra) < 0.05) {
            verso = 1;
        } else {
            verso = destra > 0 ? -1 : 1;
        }

        lato = lato + verso * peso * 1.8;

        if (stesso > 0.5 && avanti > 0 && avanti < 1.1 && Math.abs(destra) < 0.45) {
            freno = Math.max(freno, 1 - avanti / 1.1);
        }
    }

    lato = Math.max(-1, Math.min(1, lato));

    return { lato, freno };
}
