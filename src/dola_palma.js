// palma · modello 3D di ChatGPT Astra
// astra
import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";

export function palma(livello = 0, variante = 0) {
  const L = Math.max(0, Math.min(2, livello | 0)), V = variante & 3;
  const H = [7, 9, 11, 5.5][V], R = [.235, .25, .26, .225][V];
  const B = [.68, 1.18, -.95, .48][V], A = [.3, 2.1, 4.2, 5.4][V];
  const { sin, cos, PI, pow } = Math, TAU = 2 * PI;
  const vec = (x, y, z) => new Vector3(x, y, z);
  const dir = a => vec(cos(a), 0, sin(a));
  const up = vec(0, 1, 0), bend = dir(A), side = dir(A + PI / 2);
  const center = t => vec(0, H * t, 0)
    .addScaledVector(bend, B * t * t * (1.65 - .65 * t))
    .addScaledVector(side, .17 * sin(PI * t) * t);
  const crown = center(1);
  const hash = i => {
    const x = sin(i * 127.1 + V * 311.7 + 19.3) * 43758.5453;
    return x - Math.floor(x);
  };

  function batch(colored) {
    const p = [], n = [], uv = [], c = [];
    function emit(a) {
      p.push(a[0].x, a[0].y, a[0].z);
      n.push(a[1].x, a[1].y, a[1].z);
      uv.push(a[2], a[3]);
      if (colored) c.push(a[4], a[4], a[4]);
    }
    function tri(a, b, d) {
      emit(a); emit(b); emit(d);
    }
    function quad(a, b, d, e) {
      tri(a, b, d); tri(a, d, e);
    }
    function finish() {
      const g = new BufferGeometry();
      g.setAttribute("position", new Float32BufferAttribute(p, 3));
      g.setAttribute("normal", new Float32BufferAttribute(n, 3));
      g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
      if (colored) g.setAttribute("color", new Float32BufferAttribute(c, 3));
      g.computeBoundingSphere();
      return g;
    }
    return { tri, quad, finish };
  }

  // Tronco
  const trunk = batch(false), leaves = batch(true);
  const N = [8, 6, 4][L], profile = [];
  if (L === 0) {
    profile.push([0, 1.58], [.035, 1.31], [.095, 1.09]);
    for (let i = 0; i < 6; i++) {
      const t = .16 + .145 * i, r = 1.03 - .2 * t;
      profile.push([t - .018, r], [t, r + .068], [t + .009, r - .025]);
    }
    profile.push([1, 1.04]);
  } else if (L === 1) {
    profile.push([0, 1.53], [.07, 1.14], [.25, .99], [.55, .91], [.9, .85], [1, 1.04]);
  } else {
    profile.push([0, 1.36], [.48, .96], [1, .95]);
  }

  let previous;
  for (let j = 0; j < profile.length; j++) {
    const [t, r] = profile[j], o = center(t), ring = [];
    const tangent = center(t + .001).sub(center(t - .001)).normalize();
    const lo = profile[Math.max(0, j - 1)], hi = profile[Math.min(profile.length - 1, j + 1)];
    const slope = R * (hi[1] - lo[1]) / (H * (hi[0] - lo[0]));
    for (let i = 0; i <= N; i++) {
      const a = TAU * (i % N) / N + A;
      const d = dir(a);
      const normal = d.clone().addScaledVector(up,
        -(d.dot(tangent) + slope) / tangent.y).normalize();
      const p = o.clone().addScaledVector(d, R * r * (1 + .025 * sin(3 * a + V)));
      ring.push([p, normal, TAU * R * i / N, H * t]);
      if (previous && i) trunk.quad(previous[i - 1], ring[i - 1], ring[i], previous[i]);
    }
    previous = ring;
  }
  if (L < 2) {
    const cap = p => [p, up, p.x - crown.x, p.z - crown.z];
    for (let i = 0; i < N; i++)
      trunk.tri(cap(crown), cap(previous[i + 1][0]), cap(previous[i][0]));
  }

  // Fronde
  const scale = [.98, 1.08, 1.14, .88][V];
  const phase = A + .37 * V;
  if (L === 2) {
    for (let i = 0; i < 6; i++) {
      const a = phase + i * PI / 3, d = dir(a);
      const normal = d.clone().multiplyScalar(.48).addScaledVector(up, .88).normalize();
      const point = (r, y, u, v, shade) => [
        crown.clone().addScaledVector(d, r * scale).addScaledVector(up, y * scale),
        normal, u, v, shade
      ];
      leaves.quad(
        point(-.08, -1.05, 0, 0, .54),
        point(-.08, 1.95, 1, 0, .77),
        point(3.05, .28, 1, 1, 1),
        point(2.62, -1.24, 0, 1, .89)
      );
    }
  } else {
    const count = L ? 14 : 23, steps = L ? 3 : 6;
    const dryCount = L ? 2 : 4, green = count - dryCount;
    for (let i = 0; i < count; i++) {
      const dry = i >= green, f = dry ? (i - green) / dryCount : i / (green - 1);
      const a = phase + i * 2.39996323 + .23 * (hash(i + 8) - .5);
      const d = dir(a), w = dir(a + PI / 2);
      const reach = scale * (dry ? .85 + .48 * hash(i + 21)
        : 1.12 + 1.93 * sin(1.86 * f) + .24 * hash(i + 21));
      const rise = scale * (dry ? .32 : 2.48 - 1.82 * f + .24 * hash(i + 54));
      const fall = scale * (dry ? 2.12 + .45 * hash(i + 17)
        : .48 + 1.48 * f + .25 * hash(i + 17));
      const width = scale * (dry ? .27 : .39 + .12 * hash(i + 33)) * (L ? 1.22 : 1);
      const sway = scale * (hash(i + 73) - .5) * .55;
      const root = crown.clone().addScaledVector(d, .055)
        .addScaledVector(up, dry ? -.19 : .06 - .19 * f);
      let last;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps, s = sin(PI * t);
        const radial = reach * (dry ? sin(t * 1.85) : t * (1.22 - .22 * t));
        const y = rise * t * (1.8 - .8 * t) - fall * pow(t, 2.45);
        const mid = root.clone().addScaledVector(d, radial)
          .addScaledVector(up, y).addScaledVector(w, sway * t * t);
        const half = width * (.075 + .925 * pow(Math.max(0, s), .69)) * (1.14 - .28 * t);
        const shade = (dry ? .69 : .98) * (.49 + .51 * Math.sqrt(t));
        const row = [];
        for (let k = -1; k <= 1; k++) {
          const p = mid.clone().addScaledVector(w, half * k)
            .addScaledVector(up, Math.abs(k) * half * .32 + k * half * .13 * sin(a + 3 * t));
          const n = d.clone().multiplyScalar(.32 + .68 * t + (dry ? .45 : 0))
            .addScaledVector(up, dry ? .15 - .39 * t : 1.05 - .58 * f - .36 * t)
            .addScaledVector(w, -.23 * k + .08 * sin(a + t)).normalize();
          row.push([p, n, .5 + .5 * k, t, shade * (k ? 1 : .93)]);
        }
        if (last) {
          leaves.quad(last[0], last[1], row[1], row[0]);
          leaves.quad(last[1], last[2], row[2], row[1]);
        }
        last = row;
      }
    }
  }
  return { tronco: trunk.finish(), fronde: leaves.finish() };
}