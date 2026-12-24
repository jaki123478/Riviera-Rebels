// cespugli · modello 3D di ChatGPT Astra
// astra
import { BufferGeometry, Float32BufferAttribute } from "three";

const specie = [
  [1.9, .88, .68, .47, .83, 8],
  [1.3, .92, .91, .55, .57, 7],
  [.8, .59, .77, .31, .48, 7],
  [.7, .48, .65, .25, .48, 6],
  [1.5, .76, .81, .43, .69, 8],
  [.6, .39, .48, .23, .53, 6]
];

const { sin, cos, sqrt, max, min, hypot } = Math;
const tau = Math.PI * 2;

function archivio() {
  return { p: [], n: [], u: [], c: [] };
}

function geometria(a) {
  const g = new BufferGeometry();
  for (const [name, data, size] of [
    ["position", a.p, 3], ["normal", a.n, 3],
    ["uv", a.u, 2], ["color", a.c, 3]
  ]) g.setAttribute(name, new Float32BufferAttribute(data, size));
  return g;
}

function vertice(a, v) {
  const [x,y,z,nx,ny,nz,u,w,c] = v;
  const k = 1 / (hypot(nx,ny,nz) || 1);
  a.p.push(x,y,z);
  a.n.push(nx*k,ny*k,nz*k);
  a.u.push(u,w);
  a.c.push(c,c,c);
}

function quadro(a, b, c, d, e) {
  for (const v of [b,c,d,b,d,e]) vertice(a,v);
}

function ramo(a, x, z, X, Y, Z, r, sides) {
  const dx = X-x, dz = Z-z;
  const len = hypot(dx,Y,dz);
  const ax = dx/len, ay = Y/len, az = dz/len;
  const k = 1/hypot(ay,ax);
  const ux = ay*k, uy = -ax*k;
  const vx = -az*uy, vy = az*ux, vz = ax*uy-ay*ux;
  const slope = .78*r/len;
  function punto(i,t) {
    const angle = tau*i/sides;
    const c = cos(angle), s = sin(angle);
    const nx = ux*c+vx*s, ny = uy*c+vy*s, nz = vz*s;
    const radius = r*(1-.78*t);
    return [
      x+dx*t+nx*radius, max(0,Y*t+ny*radius), z+dz*t+nz*radius,
      nx+ax*slope,ny+ay*slope,nz+az*slope,
      tau*r*i/sides,len*t,.61+.29*t
    ];
  }
  for (let i=0;i<sides;i++)
    quadro(a,punto(i,0),punto(i+1,0),punto(i+1,1),punto(i,1));
}

export function cespuglio(tipo=0, livello=0) {
  tipo = min(5,max(0,tipo|0));
  livello = min(2,max(0,livello|0));
  const [H,R,dome,W,L,branches] = specie[tipo];
  const foglie = archivio(), legno = archivio();
  let seed = (0x9e3779b9 ^ Math.imul(tipo+1,0x85ebca6b)) >>> 0;
  function rnd() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0)/4294967296;
  }

  const grass = tipo===5;
  const narrow = tipo===2 || tipo===3 || grass;
  const phase = rnd()*tau;
  const count = [48,20,6][livello];
  const strips = livello===0 ? 3 : 2;
  const scale = [1,1.43,2.25][livello];
  const depth = .83+.13*rnd();
  let peak = 0;

  // Curved foliage cards: 288 / 80 / 24 triangles.
  for (let i=0;i<count;i++) {
    const q = (i+.18+.58*rnd())/count;
    const a = phase+i*2.39996323+.29*(rnd()-.5);
    const sx = sin(a), sz = cos(a);
    const irregular = 1+.08*sin(3*a+phase)+.055*cos(5*a-phase);
    const radius = sqrt(q)*irregular;
    const top = H*(.96-.015*rnd())*
      (.28+.72*Math.pow(max(.01,1-q),.5*dome))*
      (1+.045*sin(3*a+phase)+.05*(rnd()-.5));
    const length = min(top,L*(.8+.35*rnd())*(1+.19*livello));
    const bottom = grass ? 0 : max(0,top-length);
    const width = W*scale*(.78+.38*rnd());
    const reach = R*radius*(grass ? .95 : .87);
    const spread = grass ? .12 : narrow ? .49 : .67;
    const yaw = a+(rnd()-.5)*(narrow ? 1.65 : 2.15);
    const tx = cos(yaw), tz = -sin(yaw);
    const fx = sin(yaw), fz = cos(yaw);
    const bend = width*(.10+.085*rnd());
    const lean = (rnd()-.5)*width*.32;
    const tilt = (rnd()-.5)*min(length,width)*.26;
    const shade = .86+.13*rnd();

    function punto(j,t) {
      const u = j/strips;
      const s = 2*u-1;
      const h = bottom+(top-bottom)*t;
      const y = max(0,h+tilt*s*(.25+.75*t));
      const w = width*.5*s*(t ? .91 : grass ? .38 : 1);
      const arc = bend*(1-s*s);
      const radial = reach*(spread+(1-spread)*t);
      const lateral = w+lean*t;
      const x = sx*radial+tx*lateral+fx*arc;
      const z = (sz*radial+tz*lateral+fz*arc)*depth;
      const out = min(1,hypot(x,z/depth)/R);
      const up = y/H;
      const light = min(1,shade*(.43+.31*out+.30*up));
      peak = max(peak,y);
      return [
        x,y,z,
        x/R+.19*fx+.13*s*tx,
        max(.08,(up-.22)*1.32+.14),
        z/(R*depth)+.19*fz+.13*s*tz,
        u,t,light
      ];
    }

    let b = punto(0,0), c = punto(0,1);
    for (let j=1;j<=strips;j++) {
      const d = punto(j,0), e = punto(j,1);
      quadro(foglie,b,d,e,c);
      b=d;
      c=e;
    }
  }

  const vertical = H/peak;
  for (let i=1;i<foglie.p.length;i+=3) foglie.p[i] *= vertical;

  // Tapered stems: at most 96 / 32 / 0 triangles.
  if (livello<2) {
    const n = livello===0 ? branches : 4;
    const sides = livello===0 ? 6 : 4;
    for (let i=0;i<n;i++) {
      const a = phase+tau*i/n+.25*(rnd()-.5);
      const d = R*(.29+.28*rnd());
      const root = R*(.035+.085*rnd());
      const y = H*(.46+.22*rnd());
      ramo(legno,
        sin(a)*root,cos(a)*root*depth,
        sin(a)*d,y,cos(a)*d*depth,
        H*(grass ? .004 : narrow ? .008 : .012)*(.72+.5*rnd()),
        sides
      );
    }
  }

  return { foglie: geometria(foglie), legno: geometria(legno) };
}

export function vento() {
  return `vec3 vento(vec3 p, vec3 base, float t) {
    vec3 d = p - base;
    float h = max(d.y, 0.0);
    float phase = dot(base.xz, vec2(0.71, 0.43));
    float gust = sin(t * 1.37 + phase);
    float ripple = sin(t * 2.83 + phase * 1.61 + dot(d.xz, vec2(2.1, 1.4)) + h);
    float sway = h * min(h, 1.0) * (0.027 * gust + 0.009 * ripple);
    return p + vec3(sway, -0.35 * sway * sway, 0.53 * sway);
  }`;
}