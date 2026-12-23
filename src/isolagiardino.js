import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export function isola(tipo = 0) {
  const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const gruppi = { pietra: [], acciaio: [], verde: [], fiori: [], luci: [] };
  const base = 0.35;
  let seme = 8317;
  const rnd = () => ((seme = (Math.imul(seme, 1664525) + 1013904223) >>> 0) / 4294967296);
  const polare = (r, a, y) => V(r * cos(a), y, r * sin(a));

  // Geometrie indicizzate con colori lineari e coordinate tessitura metriche.
  function aggiungi(k, g, colore, matrice) {
    if (matrice) g.applyMatrix4(matrice);
    if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal;
    const c = new T.Color(colore), colori = [], uv = [];
    for (let i = 0; i < p.count; i++) {
      colori.push(c.r, c.g, c.b);
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
      if (ay >= ax && ay >= az) uv.push(x, z);
      else if (ax > az) uv.push(z, y);
      else uv.push(x, y);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colori, 3));
    if (!g.userData.uvMetriche) g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.clearGroups();
    (gruppi[k] ||= []).push(g);
  }

  function posa(p, q = new T.Quaternion(), s = V(1, 1, 1)) {
    return new T.Matrix4().compose(p, q, s);
  }

  function cilindro(k, p, r1, r2, h, c, segmenti = 24, q) {
    aggiungi(k, new T.CylinderGeometry(r2, r1, h, segmenti), c, posa(p, q));
  }

  function asta(k, a, b, r, c, n = 8, r2 = r) {
    const d = b.clone().sub(a);
    const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    cilindro(k, a.clone().lerp(b, 0.5), r, r2, d.length(), c, n, q);
  }

  function ovale(k, p, s, c, n = 8, m = 4, q) {
    aggiungi(k, new T.SphereGeometry(1, n, m), c, posa(p, q, s));
  }

  // Superficie periodica con normali continue sulla cucitura.
  function superficie(k, n, m, punto, c, inverti = false, chiusa = false) {
    const pos = [], idx = [], uv = [], righe = [];
    for (let i = 0; i <= n; i++) {
      const riga = [];
      for (let j = 0; j <= m; j++) {
        const p = punto(TAU * i / n, j);
        riga.push(p);
        pos.push(p.x, p.y, p.z);
        const u = i ? uv[((i - 1) * (m + 1) + j) * 2] + p.distanceTo(righe[i - 1][j]) : 0;
        const v = j ? uv[uv.length - 1] + p.distanceTo(riga[j - 1]) : 0;
        uv.push(u, v);
        if (i && j) {
          const d = i * (m + 1) + j, a = d - m - 2, b = d - 1, e = a + 1;
          if (inverti) idx.push(a, b, e, b, d, e);
          else idx.push(a, e, b, b, e, d);
        }
      }
      righe.push(riga);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.userData.uvMetriche = true;
    g.setIndex(idx);
    g.computeVertexNormals();
    const nor = g.attributes.normal;
    function salda(a, b) {
      const v = V(0, 0, 0).fromBufferAttribute(nor, a)
        .add(V(0, 0, 0).fromBufferAttribute(nor, b)).normalize();
      nor.setXYZ(a, v.x, v.y, v.z);
      nor.setXYZ(b, v.x, v.y, v.z);
    }
    for (let j = 0; j <= m; j++) salda(j, n * (m + 1) + j);
    if (chiusa) for (let i = 0; i <= n; i++) salda(i * (m + 1), i * (m + 1) + m);
    aggiungi(k, g, c);
  }

  function anello(k, ri, re, y, c, n = 48) {
    superficie(k, n, 1, (a, j) => polare(j ? ri : re, a, y), c);
  }

  function tornio(k, profilo, c, n = 32) {
    superficie(k, n, profilo.length - 1, (a, j) => {
      const [r, y] = profilo[j];
      return polare(r, a, y);
    }, c);
  }

  const calcare = 0xd8c6a5, chiaro = 0xeee0c5, ombra = 0xa99982;
  const inox = 0xc3cdd0, bronzo = 0x987044, ferro = 0x333e42;

  // Fondo in ghiaia e cordolo a conci rastremati.
  anello('pietra', 0.02, 6.12, base + 0.012, 0xc6b69b, 64);
  anello('pietra', 2.05, 2.55, base + 0.019, 0xe1d2b7);
  for (let i = 0; i < 48; i++) {
    const a = TAU * i / 48, da = PI / 48 - 0.002;
    const p = [], ind = [];
    for (const y of [base, base + 0.115]) {
      for (const [r, t] of [[5.84, -da], [5.84, da], [6.12, da], [6.12, -da]]) {
        const v = polare(r, a + t, y);
        p.push(v.x, v.y, v.z);
      }
    }
    for (let j = 0; j < 4; j++) {
      const l = (j + 1) % 4;
      ind.push(j, l, j + 4, l, l + 4, j + 4);
    }
    ind.push(4, 5, 6, 4, 6, 7);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ind);
    aggiungi('pietra', g.toNonIndexed(), [calcare, chiaro, 0xcbbb9f][i % 3]);
  }

  // Siepe potata con andamento ondulato e spalle arrotondate.
  const onda = a => 4.17 + 0.43 * sin(3 * a + 0.4) + 0.14 * sin(6 * a);
  const prof = [[0.43, 0], [0.45, 0.26], [0.33, 0.42], [0, 0.49],
    [-0.33, 0.42], [-0.45, 0.26], [-0.43, 0]];
  superficie('verde', 72, 6, (a, j) => {
    const [dr, h] = prof[j];
    return polare(onda(a) + dr, a, base + 0.025 + h * (0.95 + 0.09 * cos(6 * a)));
  }, 0x326338);

  // Cuscini fioriti alternati sui due lati della siepe.
  const petali = [[0xfff8e6, 0xece9df], [0xd52b76, 0xf05295], [0xffc72d, 0xffe477]];
  for (let i = 0; i < 18; i++) {
    const a = TAU * (i + 0.5) / 18;
    const r = onda(a) + (i % 2 ? 0.96 : -0.96);
    const centro = polare(r, a, base + 0.105);
    const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -a);
    ovale('verde', centro, V(0.43, 0.215, 0.65), 0x497638, 7, 3, q);
    for (let j = 0; j < 12; j++) {
      const t = j * 2.39996, d = Math.sqrt((j + 0.4) / 12);
      const dx = 0.34 * d * cos(t), dz = 0.54 * d * sin(t);
      const p = centro.clone().add(V(dx, 0.195 * Math.sqrt(1 - d * d) + 0.045, dz).applyQuaternion(q));
      const s = 0.105 + 0.032 * rnd();
      aggiungi('fiori', new T.OctahedronGeometry(1, 0),
        petali[i % 3][j % 2], posa(p, q, V(s, s * 0.79, s * 1.17)));
    }
  }

  // Sei apparecchi incassati nella ghiaia.
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6;
    cilindro('acciaio', polare(2.29, a, base + 0.034), 0.155, 0.155, 0.035, 0x555b58, 10);
    cilindro('luci', polare(2.29, a, base + 0.055), 0.115, 0.115, 0.012, 0xffe4ad, 10);
  }

  if (tipo === 0) {
    // Fontana a tre vasche concentriche con labbro in travertino.
    cilindro('pietra', V(0, 0.46, 0), 1.91, 1.86, 0.22, ombra, 40);
    for (let i = 0; i < 3; i++) {
      const r = [1.82, 1.19, 0.61][i], y = 0.55 + i * 0.405;
      tornio('pietra', [[r - 0.18, y], [r - 0.04, y + 0.11],
        [r, y + 0.23], [r - 0.025, y + 0.28],
        [r - 0.13, y + 0.28], [r - 0.15, y + 0.19]], chiaro, 32);
      cilindro('pietra', V(0, y + 0.085, 0), r - 0.14, r - 0.14, 0.17, calcare, 32);
      cilindro('acqua', V(0, y + 0.213, 0), r - 0.139, r - 0.139, 0.018, 0x63b9c3, 32);
      if (i < 2) cilindro('pietra', V(0, y + 0.31, 0), r * 0.49, r * 0.44, 0.21, calcare);
    }
    ovale('acciaio', V(0, 1.66, 0), V(0.105, 0.105, 0.105), bronzo);
  } else if (tipo === 1) {
    // Nastro inox chiuso, con sezione rettangolare smussata e torsione completa.
    cilindro('pietra', V(0, 0.46, 0), 1.38, 1.38, 0.22, ombra, 36);
    cilindro('pietra', V(0, 0.755, 0), 1.2, 1.15, 0.39, calcare, 36);
    cilindro('pietra', V(0, 0.985, 0), 1.24, 1.24, 0.09, chiaro, 36);
    const sezione = [[-0.33, -0.035], [0.33, -0.035], [0.36, -0.012],
      [0.36, 0.012], [0.33, 0.035], [-0.33, 0.035], [-0.36, 0.012],
      [-0.36, -0.012], [-0.33, -0.035]];
    const curva = a => V(1.02 * sin(a), 3.08 - 2.065 * cos(a), 0.43 * sin(2 * a));
    superficie('acciaio', 72, 8, (a, j) => {
      const t = curva(a + 0.001).sub(curva(a - 0.001)).normalize();
      const u = V(0, 0, 1).cross(t).normalize().applyAxisAngle(t, a + PI / 2);
      const v = t.clone().cross(u);
      return curva(a).addScaledVector(u, sezione[j][0]).addScaledVector(v, sezione[j][1]);
    }, inox, false, true);
  } else if (tipo === 2) {
    // Colonna classica e sfera armillare in bronzo.
    cilindro('pietra', V(0, 0.46, 0), 1.07, 1.07, 0.22, ombra, 32);
    tornio('pietra', [[0.93, 0.57], [0.93, 0.69], [0.74, 0.73],
      [0.74, 0.82], [0.59, 0.9], [0.53, 1.02], [0.45, 2.75],
      [0.49, 2.81], [0.49, 2.9], [0.66, 3.04], [0.72, 3.08],
      [0.72, 3.21], [0.05, 3.21]], chiaro, 28);
    cilindro('acciaio', V(0, 3.29, 0), 0.36, 0.23, 0.16, bronzo, 20);
    const centro = V(0, 4.23, 0);
    const asse = V(0.38, 0.91, 0.16).normalize();
    asta('acciaio', centro.clone().addScaledVector(asse, -1.08),
      centro.clone().addScaledVector(asse, 1.08), 0.035, bronzo);
    for (let i = 0; i < 4; i++) {
      const q = new T.Quaternion().setFromEuler(new T.Euler(
        [0.2, 1.21, 0.65, 1.57][i], [0, 0.7, 1.45, 0][i], [0.4, 0, 0.3, 0][i]));
      const g = new T.TorusGeometry(0.94 - i * 0.045, i === 0 ? 0.043 : 0.029, 5, 32);
      aggiungi('acciaio', g, i === 0 ? 0xb58a50 : bronzo, posa(centro, q));
    }
    ovale('acciaio', centro, V(0.21, 0.21, 0.21), 0xc39959, 12, 6);
  } else {
    // Massi irregolari, ancora inclinata e marre forgiate.
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7, r = i ? 1.02 : 0;
      const s = 0.48 + 0.19 * rnd();
      const g = new T.IcosahedronGeometry(1, 1);
      const p = g.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const x = p.getX(j), y = p.getY(j), z = p.getZ(j);
        const d = 0.93 + 0.11 * sin(7 * x + 3 * z + i) * cos(5 * y - i);
        p.setXYZ(j, x * d, y * d, z * d);
      }
      g.computeVertexNormals();
      const q = new T.Quaternion().setFromEuler(new T.Euler(0.17 * rnd(), a, 0.24 * rnd()));
      aggiungi('pietra', g, [0x948c7c, 0xb4a895, 0x817e76][i % 3],
        posa(polare(r, a, 0.65), q, V(s, s * 0.85, s * 1.11)));
    }
    const rot = new T.Quaternion().setFromEuler(new T.Euler(-0.15, 0.25, -0.22));
    const A = (x, y, z = 0) => V(x, y, z).applyQuaternion(rot).add(V(-0.35, 0.86, 0.19));
    asta('acciaio', A(0, 0), A(0, 3.02), 0.145, ferro, 10, 0.105);
    asta('acciaio', A(-1.03, 2.43), A(1.03, 2.43), 0.099, ferro, 8);
    for (const lato of [-1, 1]) {
      ovale('acciaio', A(lato * 1.03, 2.43), V(0.135, 0.135, 0.135), ferro);
      let prec = A(0, 0.04);
      for (let j = 1; j <= 7; j++) {
        const a = j * 1.34 / 7;
        const p = A(lato * 1.23 * sin(a), 0.04 + 1.12 * (1 - cos(a)));
        asta('acciaio', prec, p, 0.125 - j * 0.004, ferro, 7, 0.121 - j * 0.004);
        prec = p;
      }
      const punti = [A(lato * 1.19, 1.42), A(lato * 0.85, 0.76),
        A(lato * 1.43, 0.84), A(lato * 1.16, 0.91, 0.15), A(lato * 1.16, 0.91, -0.15)];
      const g = new T.BufferGeometry().setFromPoints(punti);
      const ind = [0, 1, 3, 1, 2, 3, 2, 0, 3, 1, 0, 4, 2, 1, 4, 0, 2, 4];
      if (lato < 0) ind.reverse();
      g.setIndex(ind);
      aggiungi('acciaio', g.toNonIndexed(), ferro);
    }
    aggiungi('acciaio', new T.TorusGeometry(0.265, 0.072, 7, 24), ferro, posa(A(0, 3.24), rot));
  }

  const risultato = {};
  for (const [k, parti] of Object.entries(gruppi)) {
    const g = mergeGeometries(parti, false);
    g.computeBoundingSphere();
    risultato[k] = g;
    for (const parte of parti) parte.dispose();
  }
  return risultato;
}
