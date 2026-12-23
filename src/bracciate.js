// Assi anatomici: X destra, Y testa, F petto. Angoli in radianti.
export const RITMO = { crawl: 0.72, rana: 0.55, galla: 0.68, fermo: 0.19 };

const { sin, cos, sqrt, PI, floor } = Math;
const TAU = 2 * PI;
const fase = t => t - floor(t);
const dolce = u => u * u * (3 - 2 * u);

function unita(x, y, f) {
  const k = 1 / (sqrt(x*x + y*y + f*f) || 1);
  return [x*k, y*k, f*k];
}

// Interpolazione ciclica con tangente nulla ai nodi.
function intervallo(tab, t) {
  let i = 1;
  while (i < tab.length - 1 && t > tab[i][0]) i++;
  return i;
}

function valore(a, b, u, i) {
  return a[i] + (b[i] - a[i]) * u;
}

// Direzione del braccio, piano di flessione, angolo del gomito,
// flessione del polso. Il piano segue la rotazione della spalla.
const CRAWL = [
  // fase    X     Y     F      X     Y     F    gomito polso
  [0,      .12,  .98,  .12,   -.1,   0,   1,    .12,  .10],
  [.10,    .08,  1,    .06,   -.2,   0,   1,    .08,  .12],
  [.21,    .36,  .89,  .26,   -.5,  -.2,  1,    .76,  .20],
  [.32,    .69,  .43,  .58,   -.9, -1,   .5,   1.52,  .12],
  [.42,    .62, -.20,  .76,   -.8, -1,   .1,   1.40, -.10],
  [.53,    .38, -.79,  .48,   -.7, -1,  -.3,    .83, -.17],
  [.62,    .20, -.97,  .05,   -.5,  0,   1,     .22, -.12],
  [.69,    .40, -.84, -.36,   -.2,  .2,  1,     .68,  .18],
  [.77,    .78, -.37, -.51,   -.6,  .7,  1,    1.68,  .30],
  [.85,    .84,  .34, -.42,   -.7,  .8,  1,    1.79,  .26],
  [.93,    .52,  .83, -.18,   -.8,  .5,  1,     .90,  .20],
  [1,      .12,  .98,  .12,   -.1,  0,   1,     .12,  .10]
];

const RANA = [
  [0,      .04, 1,    .02,   -.3,  0,   1,    .07,  .04],
  [.17,    .09, 1,    .04,   -.3,  0,   1,    .09,  .08],
  [.29,    .65, .75,  .10,   -.1, -.2,  1,    .34,  .19],
  [.39,    .94, .29,  .17,   -.4, -.4,  1,   1.10,  .21],
  [.49,    .81, .10,  .57,   -1,   .3,  .5,  1.69,  .12],
  [.57,    .44, .14,  .89,   -1,   1,   .1,  1.78, -.08],
  [.65,    .27, .68,  .68,   -.8,  1,  -.5,   .99, -.14],
  [.77,    .06, .99,  .12,   -.5,  1,  -.5,   .18, -.07],
  [.86,    .04, 1,    .02,   -.3,  0,   1,    .07,  .04],
  [1,      .04, 1,    .02,   -.3,  0,   1,    .07,  .04]
];

// Base ortonormale locale: la flessione resta sempre positiva.
function braccia(o, s, x, y, f, px, py, pf, ang, polso) {
  const b = o.braccio = unita(s*x, y, f);
  px *= s;
  const d = px*b[0] + py*b[1] + pf*b[2];
  px -= d*b[0];
  py -= d*b[1];
  pf -= d*b[2];
  const k = 1 / (sqrt(px*px + py*py + pf*pf) || 1);
  let c = cos(ang), h = sin(ang)*k;
  o.avambraccio = [c*b[0]+h*px, c*b[1]+h*py, c*b[2]+h*pf];
  c = cos(ang+polso);
  h = sin(ang+polso)*k;
  o.mano = [c*b[0]+h*px, c*b[1]+h*py, c*b[2]+h*pf];
}

function gesto(o, s, tab, t) {
  const i = intervallo(tab, t), a = tab[i-1], b = tab[i];
  const u = dolce((t-a[0])/(b[0]-a[0]));
  braccia(o, s,
    valore(a,b,u,1), valore(a,b,u,2), valore(a,b,u,3),
    valore(a,b,u,4), valore(a,b,u,5), valore(a,b,u,6),
    valore(a,b,u,7), valore(a,b,u,8));
}

// Flessione dell'anca, abduzione, flessione del ginocchio,
// apertura della tibia, estensione della caviglia, rotazione del piede.
const FRUSTA = [
  [0,    .01, .025, .04, .015, .18, .04],
  [.34,  .02, .035, .07, .025, .20, .04],
  [.47,  .25, .20,  .82, .09,  .35, .15],
  [.59,  .61, .38, 1.93, .12,  .95, .75],
  [.66,  .65, .43, 2.15, .31, 1.24, 1.02],
  [.73,  .36, .44, 1.39, .62, 1.12, .87],
  [.81,  .10, .23, .42, .38,  .55, .46],
  [.89,  .01, .025,.04, .015, .18, .04],
  [1,    .01, .025,.04, .015, .18, .04]
];

function segmento(s, a, l) {
  const c = cos(l);
  return [s*sin(l), -cos(a)*c, sin(a)*c];
}

function gambe(o, s, anca, lato, piega, apertura, caviglia, punta) {
  const tibia = anca - piega;
  o.coscia = segmento(s, anca, lato);
  o.gamba = segmento(s, tibia, apertura);
  o.piede = segmento(s, tibia+caviglia, punta);
}

function lato(stile, s, t, e) {
  const o = {};
  const p = fase(t + (s < 0 ? .5 : 0));
  const w = TAU*p;
  if (stile === 'crawl') {
    gesto(o, s, CRAWL, p);
    // Tre battute per gamba, con ritardo elastico della tibia.
    const k = 3*w, amp = .12 + .14*e;
    const anca = .035 + amp*sin(k);
    const piega = .055 + (.09+.09*e)*(1+sin(k+.85));
    gambe(o,s,anca,.055+.018*cos(k),piega,.045,
      .16+.06*cos(k-.65),.035);
  } else if (stile === 'rana') {
    const q = fase(t);
    gesto(o,s,RANA,q);
    const i = intervallo(FRUSTA,q), a = FRUSTA[i-1], b = FRUSTA[i];
    const u = dolce((q-a[0])/(b[0]-a[0]));
    gambe(o,s,valore(a,b,u,1),valore(a,b,u,2),
      valore(a,b,u,3),valore(a,b,u,4),
      valore(a,b,u,5),valore(a,b,u,6));
  } else if (stile === 'galla') {
    // Remata a otto: seconda armonica verticale e palmo inclinato.
    const a = TAU*t, r = .7+.3*e;
    braccia(o,s,.86,-.35+.065*sin(2*a),.37+.27*r*sin(a),
      -.45,.16+.12*cos(2*a),1,1.02+.32*r*cos(a),.24*sin(a));
    // Pedalata alternata con recupero del tallone e spinta esterna.
    gambe(o,s,.76+.29*sin(w),.45+.19*cos(w),
      1.29+.48*sin(w+.72),.22+.39*cos(w-.58),
      1.08+.22*sin(w-.4),.49+.32*cos(w-.58));
  } else {
    const a = TAU*t;
    braccia(o,s,1,-.28+.025*sin(a),.18+.04*cos(a),
      -.2,.12,1,.35+.045*sin(a+.7),.08*cos(a));
    gambe(o,s,.035+.009*sin(a),.085,.065,.065,1.55,.14);
  }
  return o;
}

export function bracciata(stile, t, e=1) {
  e = Math.max(0,Math.min(1,e));
  const q = fase(t), a = TAU*q;
  let rollio = 0, becco = 0, su = 0, testa, schiena;
  if (stile === 'crawl') {
    const r = .67+.33*e;
    rollio = -.6*r*sin(a);
    becco = .025+.018*cos(2*a);
    su = .015*r*sin(2*a-.4);
    // Respiro a destra ogni due cicli, durante il recupero.
    const h = fase(t*.5)*2;
    const respiro = h > .51 && h < .99
      ? .5-.5*cos(TAU*(h-.51)/.48) : 0;
    testa = unita(.46*respiro-.08*sin(rollio),1,
      -.09-.17*respiro);
    schiena = unita(.035*sin(a+.3),1,-.045+.018*cos(2*a));
  } else if (stile === 'rana') {
    const salita = q > .22 && q < .76
      ? .5-.5*cos(TAU*(q-.22)/.54) : 0;
    const r = salita*(.72+.28*e);
    becco = -.025+.34*r;
    su = .115*r-.018*cos(a);
    testa = unita(0,1,-.06-.49*r);
    schiena = unita(0,1,-.035-.19*r);
  } else if (stile === 'galla') {
    rollio = .045*sin(a);
    becco = .045+.018*cos(2*a);
    su = .03*sin(2*a-.45);
    testa = unita(-.025*sin(a),1,-.065);
    schiena = unita(.025*sin(a),1,.075+.015*cos(2*a));
  } else {
    rollio = .009*sin(a);
    becco = .008*cos(a);
    su = .004*sin(a);
    testa = unita(.012*sin(a),1,-.025+.012*cos(a));
    schiena = unita(.006*sin(a),1,.018);
  }
  return {rollio,becco,su,testa,schiena,
    Left:lato(stile,-1,t,e),Right:lato(stile,1,t,e)};
}
