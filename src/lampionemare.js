import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const V = T.Vector3;
const TAU = Math.PI * 2;

// Uniforma gli attributi prima di unire le superfici.
function unisci(parti) {
  if (!parti.length) {
    const g = new T.BufferGeometry();
    for (const k of ['position', 'normal'])
      g.setAttribute(k, new T.Float32BufferAttribute([], 3));
    return g;
  }
  const geometrie = parti.map(g => {
    const h = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(h.attributes))
      if (k !== 'position' && k !== 'normal') h.deleteAttribute(k);
    if (!h.attributes.normal) h.computeVertexNormals();
    h.clearGroups();
    return h;
  });
  const risultato = mergeGeometries(geometrie, false);
  risultato.computeBoundingBox();
  risultato.computeBoundingSphere();
  return risultato;
}

function tornio(profilo, segmenti = 16, x = 0, z = 0) {
  return new T.LatheGeometry(
    profilo.map(([r, y]) => new T.Vector2(r, y)), segmenti
  ).translate(x, 0, z);
}

function ellisse(x, y, z, rx, ry, rz, u = 12, v = 8) {
  return new T.SphereGeometry(1, u, v)
    .scale(rx, ry, rz).translate(x, y, z);
}

function scatola(x, y, z, a, b, c) {
  return new T.BoxGeometry(a, b, c).translate(x, y, z);
}

// Fusto rastremato con dodici scanalature longitudinali.
function fusto() {
  const livelli = [
    [0.64, 0.091, 0],
    [0.78, 0.084, 0.006],
    [3.49, 0.050, 0.004],
    [3.62, 0.052, 0]
  ];
  const p = [], indici = [];
  const n = 48;
  for (let j = 0; j < livelli.length; j++) {
    const [y, r, profondita] = livelli[j];
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n;
      const d = r + profondita * Math.cos(12 * a);
      p.push(d * Math.sin(a), y, d * Math.cos(a));
      if (j) {
        const a0 = (j - 1) * n + i;
        const b0 = (j - 1) * n + (i + 1) % n;
        indici.push(a0, b0, a0 + n, b0, b0 + n, a0 + n);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(indici);
  g.computeVertexNormals();
  return g;
}

export function lampione() {
  const ferro = [], pietra = [], globi = [];

  // Basamento in pietra a gradoni, alto 42 cm.
  pietra.push(tornio([
    [0, 0], [0.205, 0], [0.210, 0.015],
    [0.210, 0.075], [0.198, 0.088],
    [0.168, 0.088], [0.168, 0.115],
    [0.152, 0.133], [0.138, 0.346],
    [0.158, 0.360], [0.158, 0.402],
    [0.145, 0.420], [0, 0.420]
  ], 20));

  // Piede svasato in ghisa.
  ferro.push(tornio([
    [0, 0.418], [0.135, 0.418],
    [0.135, 0.445], [0.118, 0.462],
    [0.112, 0.505], [0.098, 0.548],
    [0.090, 0.615], [0.091, 0.675]
  ], 20), fusto());

  // Tre anelli torniti.
  for (const [y, r, h] of [
    [0.655, 0.092, 0.032],
    [1.035, 0.084, 0.022],
    [3.555, 0.056, 0.024]
  ]) {
    ferro.push(tornio([
      [r - 0.009, y - h],
      [r + 0.010, y - h * 0.72],
      [r + 0.016, y],
      [r + 0.010, y + h * 0.72],
      [r - 0.009, y + h]
    ], 16));
  }

  // Collare e corona di foglie in rilievo.
  ferro.push(tornio([
    [0.048, 3.590], [0.068, 3.615],
    [0.077, 3.675], [0.075, 3.755],
    [0.088, 3.775], [0.088, 3.800],
    [0.054, 3.821], [0.044, 3.855],
    [0.039, 4.355], [0.047, 4.435]
  ], 16));

  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8;
    const foglia = new T.SphereGeometry(1, 6, 4)
      .scale(0.021, 0.068, 0.013)
      .rotateX(0.14)
      .translate(0, 3.699, 0.074)
      .rotateY(a);
    ferro.push(foglia);
  }

  // Bracci gemelli ricurvi e campane sospese.
  for (const s of [-1, 1]) {
    const x = s * 0.62;
    const curva = new T.CubicBezierCurve3(
      new V(s * 0.026, 3.855, 0),
      new V(s * 0.315, 4.535, 0),
      new V(s * 0.620, 4.575, 0),
      new V(x, 4.325, 0)
    );
    ferro.push(new T.TubeGeometry(curva, 14, 0.024, 8, false));

    const rinforzo = new T.QuadraticBezierCurve3(
      new V(s * 0.038, 4.095, 0),
      new V(s * 0.132, 4.078, 0),
      curva.getPoint(0.47)
    );
    ferro.push(new T.TubeGeometry(rinforzo, 6, 0.012, 6, false));

    // Portalampada, calotta e bordo ripiegato.
    ferro.push(tornio([
      [0.026, 4.265], [0.040, 4.280],
      [0.040, 4.306], [0.028, 4.316],
      [0.028, 4.345], [0, 4.345]
    ], 12, x));

    ferro.push(tornio([
      [0.028, 4.238], [0.092, 4.200],
      [0.159, 4.172], [0.177, 4.170],
      [0.181, 4.181], [0.154, 4.194],
      [0.104, 4.233], [0.073, 4.267],
      [0.035, 4.283], [0, 4.283]
    ], 16, x));

    globi.push(ellisse(x, 4.100, 0, 0.108, 0.129, 0.108, 16, 10));
  }

  // Puntale centrale.
  ferro.push(tornio([
    [0.036, 4.395], [0.063, 4.415],
    [0.063, 4.439], [0.038, 4.455],
    [0.028, 4.480], [0.044, 4.511],
    [0.040, 4.539], [0.018, 4.573],
    [0, 4.600]
  ], 16));

  return {
    ferro: unisci(ferro),
    pietra: unisci(pietra),
    globi: unisci(globi)
  };
}

export function faretto() {
  const acciaio = [], luce = [];

  // Scocca da incasso e cornice sottile rivolta verso +Z.
  acciaio.push(
    scatola(0, 0, -0.006, 0.266, 0.086, 0.038),
    scatola(0, 0.043, 0.019, 0.280, 0.014, 0.012),
    scatola(0, -0.043, 0.019, 0.280, 0.014, 0.012),
    scatola(-0.132, 0, 0.019, 0.016, 0.072, 0.012),
    scatola(0.132, 0, 0.019, 0.016, 0.072, 0.012)
  );

  // Diffusore arretrato e palpebra frangiluce.
  luce.push(scatola(0, 0, 0.015, 0.248, 0.072, 0.004));
  acciaio.push(scatola(0, 0.029, 0.021, 0.248, 0.006, 0.008));

  return { acciaio: unisci(acciaio), luce: unisci(luce) };
}

export function filo(ax, ay, az, bx, by, bz, n = 11) {
  const cavo = [], lampadine = [];
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const distanza = Math.hypot(dx, dy, dz);
  const orizzontale = Math.hypot(dx, dz);
  n = Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 11;

  if (distanza < 1e-8) {
    return { cavo: unisci(cavo), lampadine: unisci(lampadine) };
  }

  // Catenaria con estremi anche a quote differenti.
  const a = Math.max(orizzontale * 1.65, 0.001);
  const q = orizzontale / (2 * a);
  const k = orizzontale > 1e-6
    ? Math.asinh(dy / (2 * a * Math.sinh(q))) : 0;

  class Catenaria extends T.Curve {
    getPoint(t, target = new V()) {
      const y = orizzontale > 1e-6
        ? ay + a * (Math.cosh((2 * t - 1) * q + k) - Math.cosh(k - q))
        : ay + dy * t;
      return target.set(ax + dx * t, y, az + dz * t);
    }
  }

  const curva = new Catenaria();
  const segmenti = Math.min(32, Math.max(12, n * 2));
  cavo.push(new T.TubeGeometry(curva, segmenti, 0.006, 5, false));

  // Lampadine equidistanti lungo l'arco, sempre verticali.
  const dettaglio = n <= 12 ? [7, 5, 6] : n <= 20 ? [5, 4, 5] : [4, 3, 3];
  const [u, v, lati] = dettaglio;

  for (let i = 0; i < n; i++) {
    const p = curva.getPointAt((i + 1) / (n + 1));
    const h = 0.057 + 0.009 * Math.sin(i * 2.4);
    const y = p.y - h;

    cavo.push(new T.CylinderGeometry(0.012, 0.023, h, lati, 1, true)
      .translate(p.x, p.y - h / 2, p.z));

    lampadine.push(ellisse(
      p.x, y - 0.033, p.z,
      0.033, 0.043, 0.033, u, v
    ));
  }

  return { cavo: unisci(cavo), lampadine: unisci(lampadine) };
}
