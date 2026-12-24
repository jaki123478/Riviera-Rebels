// marcia · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function marcia(t, L, F, sosta, vmax, acc) {
    function soft(t, a, b) {
        let k = (t - a) / (b - a);
        k = Math.max(0, Math.min(1, k));
        return k * k * (3 - 2 * k);
    }

    let C = 0;
    for (let k = 0; k < F.length; k++) {
        let d = k < F.length - 1 ? F[k + 1] - F[k] : F[0] + L - F[k];
        let vp = Math.min(vmax, Math.sqrt(d * acc));
        let ta = vp / acc;
        let tc = (d - vp * ta) / vp;
        let tl = 2 * ta + tc;
        C += sosta + tl;
    }

    let u = t % C;
    if (u < 0) u += C;

    for (let k = 0; k < F.length; k++) {
        let d = k < F.length - 1 ? F[k + 1] - F[k] : F[0] + L - F[k];
        let vp = Math.min(vmax, Math.sqrt(d * acc));
        let ta = vp / acc;
        let tc = (d - vp * ta) / vp;
        let tl = 2 * ta + tc;

        if (u < sosta) {
            return {
                s: F[k],
                v: 0,
                porte: soft(u, 0, 1.2) - soft(u, sosta - 1.6, sosta - 0.4),
                ferma: k,
                manca: sosta - u,
                prossima: (k + 1) % F.length
            };
        } else {
            let w = u - sosta;
            if (w < tl) {
                let v, x;
                if (w < ta) {
                    v = acc * w;
                    x = 0.5 * acc * w * w;
                } else if (w < ta + tc) {
                    v = vp;
                    x = 0.5 * acc * ta * ta + vp * (w - ta);
                } else {
                    let z = tl - w;
                    v = acc * z;
                    x = d - 0.5 * acc * z * z;
                }
                let s = (F[k] + x) % L;
                return {
                    s: s,
                    v: v,
                    porte: 0,
                    ferma: -1,
                    manca: tl - w,
                    prossima: (k + 1) % F.length
                };
            }
        }
        u -= sosta + tl;
    }
}
