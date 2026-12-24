// quercia · movimento scritto da Qwen sulle misure di Claude, provato coi numeri
export function quercia(seme) {
    let r = seme;
    const caso = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };

    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];

    const normalize = v => {
        const len = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        return [v[0] / len, v[1] / len, v[2] / len];
    };

    const tubo = (A, B, ra, rb, lati) => {
        const D = [(B[0] - A[0]), (B[1] - A[1]), (B[2] - A[2])];
        const len = Math.sqrt(D[0] * D[0] + D[1] * D[1] + D[2] * D[2]);
        const X = normalize(cross(D, [1, 0, 0.3]));
        const Y = normalize(cross(D, X));

        const b = legno.p.length / 3;
        for (let j = 0; j <= lati; j++) {
            const g = j / lati * 2 * Math.PI;
            const N = [X[0] * Math.cos(g) + Y[0] * Math.sin(g),
                       X[1] * Math.cos(g) + Y[1] * Math.sin(g),
                       X[2] * Math.cos(g) + Y[2] * Math.sin(g)];
            legno.p.push(A[0] + N[0] * ra, A[1] + N[1] * ra, A[2] + N[2] * ra);
            legno.n.push(N[0], N[1], N[2]);
            legno.u.push(j / lati, 0);
            legno.p.push(B[0] + N[0] * rb, B[1] + N[1] * rb, B[2] + N[2] * rb);
            legno.n.push(N[0], N[1], N[2]);
            legno.u.push(j / lati, len / 1.5);
        }
        for (let j = 0; j < lati; j++) {
            legno.i.push(b + 2 * j, b + 2 * j + 2, b + 2 * j + 1);
            legno.i.push(b + 2 * j + 1, b + 2 * j + 2, b + 2 * j + 3);
        }
    };

    const legno = { p: [], n: [], u: [], i: [] };
    const foglie = { p: [], n: [], u: [], i: [] };

    tubo([0, -0.3, 0], [0.1, 1.7, 0.05], 0.34, 0.27, 8);
    tubo([0.1, 1.7, 0.05], [-0.08, 3.4, 0.12], 0.27, 0.22, 8);
    tubo([-0.08, 3.4, 0.12], [0.05, 5.4, 0], 0.22, 0.14, 8);
    tubo([0.05, 5.4, 0], [0, 7.6, 0.1], 0.14, 0.06, 8);

    for (let k = 0; k < 9; k++) {
        const g = k * 2.399963 + seme;
        const h = 2.9 + k * 0.5;
        const l = 3.6 - k * 0.2;
        const S = [0, h, 0];
        const M = [Math.cos(g) * l * 0.5, h + l * 0.28, Math.sin(g) * l * 0.5];
        const E = [Math.cos(g) * l * 0.95, h + l * 0.62, Math.sin(g) * l * 0.95];
        tubo(S, M, 0.11, 0.07, 5);
        tubo(M, E, 0.07, 0.025, 5);
    }

    for (let m = 0; m < 340; m++) {
        const v = 1 - 2 * (m + 0.5) / 340;
        const q = Math.sqrt(1 - v * v);
        const g = m * 2.399963;
        const O = [q * Math.cos(g), v, q * Math.sin(g)];
        const f = 0.55 + 0.45 * Math.sqrt(caso());
        const C = [O[0] * 3.6 * f, 6.7 + O[1] * 3.1 * f, O[2] * 3.6 * f];
        const w = 1.2 + 0.6 * caso();
        const a = caso() * Math.PI * 2;

        const U = normalize([O[0] * 0.6, O[1] * 0.6 + 0.8, O[2] * 0.6]);
        const R1 = [Math.cos(a), 0, Math.sin(a)];
        const R2 = normalize(cross(U, R1));

        for (const R of [R1, R2]) {
            const b = foglie.p.length / 3;
            foglie.p.push(C[0] - R[0] * w / 2, C[1] - R[1] * w / 2, C[2] - R[2] * w / 2);
            foglie.n.push(O[0], O[1], O[2]);
            foglie.u.push(0, 0);
            foglie.p.push(C[0] + R[0] * w / 2, C[1] + R[1] * w / 2, C[2] + R[2] * w / 2);
            foglie.n.push(O[0], O[1], O[2]);
            foglie.u.push(1, 0);
            foglie.p.push(C[0] + R[0] * w / 2 + U[0] * w, C[1] + R[1] * w / 2 + U[1] * w, C[2] + R[2] * w / 2 + U[2] * w);
            foglie.n.push(O[0], O[1], O[2]);
            foglie.u.push(1, 1);
            foglie.p.push(C[0] - R[0] * w / 2 + U[0] * w, C[1] - R[1] * w / 2 + U[1] * w, C[2] - R[2] * w / 2 + U[2] * w);
            foglie.n.push(O[0], O[1], O[2]);
            foglie.u.push(0, 1);
            foglie.i.push(b, b + 1, b + 2);
            foglie.i.push(b, b + 2, b + 3);
        }
    }

    return { legno, foglie };
}
