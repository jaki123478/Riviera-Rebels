// Ulivo · forma scritta da Qwen sulle misure di Claude, provata coi numeri
export function ulivo(seme) {
    let r = seme;
    const caso = () => { r = (r * 16807) % 2147483647; return r / 2147483647; };

    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ];

    const normalize = (v) => {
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

    const trunk1 = [
        { A: [0.12, -0.2, 0], B: [-0.14, 0.7, 0.12], ra: 0.3, rb: 0.24 },
        { A: [-0.14, 0.7, 0.12], B: [0.2, 1.4, -0.1], ra: 0.24, rb: 0.18 },
        { A: [0.2, 1.4, -0.1], B: [0.55, 2.3, 0.1], ra: 0.18, rb: 0.11 }
    ];

    const trunk2 = [
        { A: [-0.12, -0.2, 0.05], B: [0.16, 0.6, -0.12], ra: 0.26, rb: 0.21 },
        { A: [0.16, 0.6, -0.12], B: [-0.2, 1.3, 0.12], ra: 0.21, rb: 0.16 },
        { A: [-0.2, 1.3, 0.12], B: [-0.6, 2.2, -0.1], ra: 0.16, rb: 0.1 }
    ];

    trunk1.forEach(segment => tubo(segment.A, segment.B, segment.ra, segment.rb, 7));
    trunk2.forEach(segment => tubo(segment.A, segment.B, segment.ra, segment.rb, 7));

    for (let k = 0; k < 8; k++) {
        const g = k * 2.399963 + seme;
        const S = k % 2 === 0 ? [0.55, 2.3, 0.1] : [-0.6, 2.2, -0.1];
        const l = 1.7 - k * 0.06;
        const M = [S[0] + Math.cos(g) * l * 0.5, S[1] + l * 0.42, S[2] + Math.sin(g) * l * 0.5];
        const E = [S[0] + Math.cos(g) * l * 0.9, S[1] + l * 0.7, S[2] + Math.sin(g) * l * 0.9];
        tubo(S, M, 0.07, 0.045, 5);
        tubo(M, E, 0.045, 0.015, 5);
    }

    for (let m = 0; m < 260; m++) {
        const v = 1 - 2 * (m + 0.5) / 260;
        const q = Math.sqrt(1 - v * v);
        const g = m * 2.399963;
        const O = [q * Math.cos(g), v, q * Math.sin(g)];
        const f = 0.5 + 0.5 * Math.sqrt(caso());
        const C = [O[0] * 2.5 * f, 3.3 + O[1] * 1.35 * f, O[2] * 2.2 * f];
        const w = 0.6 + 0.35 * caso();
        const a = caso() * Math.PI * 2;

        const U = normalize([O[0] * 0.6, O[1] * 0.5 + 0.7, O[2] * 0.6]);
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
