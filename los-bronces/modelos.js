'use strict';
// Modelos 3D y dibujos (arboles, humo, fuego) hechos por codigo.
// Materiales: 0 mate, 1 pintura, 2 luz, 3 vidrio, 4 foto del PHANTOM, 5 tablas, 6 zinc, 7 tronco
if (MOTOR) (() => {
class Malla {
  constructor() { this.t = []; }
  tri(a, b, c, o, col, m) { // o = punto interior, para orientar la normal hacia afuera
    const u = b.map((x, i) => x - a[i]), v = c.map((x, i) => x - a[i]); let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const L = Math.hypot(...n); if (L < 1e-7) return this;
    n = n.map(x => x / L); if (n.reduce((s, x, i) => s + x * ((a[i] + b[i] + c[i]) / 3 - o[i]), 0) < 0) n = n.map(x => -x); this.t.push({ p: [a, b, c], n, col, m }); return this;
  }
  quad(a, b, c, d, o, col, m) { return this.tri(a, b, c, o, col, m).tri(a, c, d, o, col, m); }
  box(x, y, z, w, h, l, col, m = 0, f) { // centro y tamano; f deforma cada vertice
    const v = []; for (let i = 0; i < 8; i++) { let p = [x + (i & 1 ? w : -w) / 2, y + (i & 2 ? h : -h) / 2, z + (i & 4 ? l : -l) / 2]; v.push(f ? f(p, i) : p); } const o = v.reduce((s, p) => s.map((q, i) => q + p[i] / 8), [0, 0, 0]);
    for (const [a, b, c, d] of [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]]) this.quad(v[a], v[b], v[c], v[d], o, col, m); return this;
  }
  loft(rs, col, m, cap = true) {
    const cen = r => r.reduce((s, p) => s.map((q, i) => q + p[i] / r.length), [0, 0, 0]);
    for (let i = 0; i < rs.length - 1; i++) { const A = rs[i], B = rs[i + 1], ca = cen(A), cb = cen(B), o = ca.map((x, k) => (x + cb[k]) / 2); for (let j = 0; j < A.length; j++) { const k = (j + 1) % A.length; this.quad(A[j], A[k], B[k], B[j], o, col, m); } }
    if (cap) for (const [r, q] of [[rs[0], rs[1]], [rs[rs.length - 1], rs[rs.length - 2]]]) { const c = cen(r), o = cen(q); for (let j = 0; j < r.length; j++) this.tri(c, r[j], r[(j + 1) % r.length], o, col, m); } return this;
  }
  tubo(a, b, r1, r2, col, m = 0, N = 10) { const d = MOTOR.norm(b.map((x, i) => x - a[i])), e = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], c = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], u = MOTOR.norm(c(d, e)), v = c(d, u); const R = (p, r) => Array.from({ length: N }, (_, i) => { const t = i / N * 6.2832; return p.map((x, k) => x + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * r); }); return this.loft([R(a, r1), R(b, r2)], col, m); }
  esf(x, y, z, a, b, c, col, m = 0, N = 10) { const rs = []; for (let i = 0; i <= N; i++) { const t = -Math.PI / 2 + Math.PI * i / N, k = Math.max(.02, Math.cos(t)); rs.push(Array.from({ length: N + 2 }, (_, j) => { const s = j / (N + 2) * 6.2832; return [x + a * k * Math.cos(s), y + b * k * Math.sin(s), z + c * Math.sin(t)]; })); } return this.loft(rs, col, m); }
  data(ang = 42) { // normales suaves salvo en aristas marcadas
    const H = new Map(), key = p => p.map(x => Math.round(x * 500)).join(), cs = Math.cos(ang * Math.PI / 180), out = []; for (const t of this.t) for (const p of t.p) { const k = key(p); (H.get(k) || H.set(k, []).get(k)).push(t.n); }
    for (const t of this.t) for (const p of t.p) { let n = [0, 0, 0]; for (const q of H.get(key(p))) if (q[0] * t.n[0] + q[1] * t.n[1] + q[2] * t.n[2] > cs) n = n.map((x, i) => x + q[i]); const L = Math.hypot(...n) || 1; out.push(...p, ...n.map(x => x / L), ...t.col, t.m / 10); } return out;
  }
}
MOTOR.Malla = Malla;
const reg = (n, m, a) => MOTOR.mesh(n, m.data(a));
const esp = h => [...h, ...h.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z])];

// ---- PHANTOM X-01 (largo 4,95 m; el origen queda al centro, a nivel del suelo)
{
  const L = 2.475, neg = [.028, .025, .027], g = new Malla();
  const sec = (z, w, dk, lo = .30) => esp([[0, lo, z - L], [w * .88, lo, z - L], [w * .985, .42, z - L], [w, .60, z - L], [w * .985, .78, z - L], [w * .90, dk - .015, z - L], [w * .55, dk + .01, z - L], [0, dk + .015, z - L]]);
  g.loft([sec(-.02, .93, .885, .34), sec(.05, .985, .915), sec(.45, 1.03, .935), sec(1.0, 1.02, .955), sec(1.7, .975, .955), sec(2.6, .955, .945), sec(3.3, .985, .925), sec(4.0, 1.0, .885), sec(4.6, .955, .80), sec(4.93, .86, .70)], neg, 4);
  const cab = (z, wb, wt, top) => esp([[0, .90, z - L], [wb, .90, z - L], [wt + .03, top - .07, z - L], [wt - .07, top, z - L], [0, top + .025, z - L]]);
  g.loft([cab(.95, .76, .70, .955), cab(1.85, .82, .63, 1.33), cab(2.5, .82, .64, 1.36), cab(3.25, .80, .72, .95)], neg, 4);
  for (const s of [-1, 1]) {
    g.quad([s * .80, .97, 1.55 - L], [s * .80, .97, 2.85 - L], [s * .675, 1.27, 2.55 - L], [s * .675, 1.27, 1.95 - L], [0, 1, 0], neg, 3);
    g.box(s * 1.0, .70, .72 - L, .10, .10, .95, [.02, .018, .02], 1); g.box(s * 1.0, .68, 4.0 - L, .10, .10, .9, [.02, .018, .02], 1);
    g.box(s * .98, .93, 2.75 - L, .16, .10, .14, neg, 1); // espejos
    g.box(s * .95, .92, 1.75 - L, .20, .16, .30, [.03, .03, .032], 1); // base de ametralladora
    g.tubo([s * 1.02, 1.04, 1.45 - L], [s * 1.02, 1.04, 2.05 - L], .075, .075, [.035, .035, .038], 1, 8);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; g.tubo([s * 1.02 + .035 * Math.cos(a), 1.04 + .035 * Math.sin(a), 2.0 - L], [s * 1.02 + .035 * Math.cos(a), 1.04 + .035 * Math.sin(a), 2.75 - L], .018, .018, [.07, .065, .06], 1, 6); }
    g.box(s * .62, .66, 4.90 - L, .34, .10, .08, [.35, .75, 1], 2); // luces azules al frente
    g.tubo([s * .5, .27, -.06 - L], [s * .5, .27, .3 - L], .055, .055, [.09, .08, .08], 1, 8);
  }
  g.box(0, .16 + .06, 2.4 - L, 1.7, .16, 4.3, [.012, .012, .012], 0);
  g.box(0, 1.435, 2.03 - L, 1.36, .10, .20, [.03, .028, .03], 1); g.box(0, 1.44, 1.925 - L, .50, .055, .03, [1, .34, .06], 2);
  g.box(-.45, 1.38, 2.03 - L, .06, .08, .1, neg, 0); g.box(.45, 1.38, 2.03 - L, .06, .08, .1, neg, 0);
  reg('phantom', g, 38);
}
// rueda (radio 1, ancho 1)
{ const g = new Malla(); g.tubo([-.5, 0, 0], [.5, 0, 0], 1, 1, [.018, .017, .017], 0, 18); for (const s of [-1, 1]) { g.tubo([s * .5, 0, 0], [s * .53, 0, 0], .62, .58, [.09, .085, .08], 1, 12); for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.box(s * .54, .30 * Math.cos(a), .30 * Math.sin(a), .05, .2, .2, [.015, .014, .014], 0); } } reg('rueda', g, 40); }

// ---- camioneta de los agentes
{
  const g = new Malla(), n = [.040, .038, .042], ne = [.015, .015, .017];
  const c = (z, w, lo, hi) => esp([[0, lo, z], [w, lo, z], [w * 1.02, lo + .35, z], [w, hi - .08, z], [w * .93, hi, z], [0, hi + .02, z]]);
  g.loft([c(-2.5, .97, .52, 1.13), c(-2.3, 1.0, .48, 1.16), c(.9, 1.0, .48, 1.16), c(1.2, 1.0, .48, 1.19), c(2.2, .98, .50, 1.13), c(2.5, .93, .55, 1.02)], n, 1);
  const k = (z, wb, wt, top) => esp([[0, 1.1, z], [wb, 1.1, z], [wt, top - .05, z], [wt - .1, top, z], [0, top + .02, z]]);
  g.loft([k(-2.46, .95, .86, 1.80), k(-2.2, .95, .87, 1.88), k(.35, .95, .86, 1.88), k(1.15, .93, .85, 1.18)], n, 1);
  g.quad([-.80, 1.24, 1.115], [.80, 1.24, 1.115], [.74, 1.78, .50], [-.74, 1.78, .50], [0, 1.2, 0], ne, 3); g.quad([-.78, 1.25, -2.50], [.78, 1.25, -2.50], [.74, 1.72, -2.485], [-.74, 1.72, -2.485], [0, 1.4, 0], ne, 3);
  for (const s of [-1, 1]) {
    for (const [a, b, d, e] of [[-2.2, -1.35, -1.4, -2.15], [-1.2, -.3, -.3, -1.2], [-.18, .72, .28, -.18]]) g.quad([s * .955, 1.22, a], [s * .955, 1.22, b], [s * .885, 1.74, d], [s * .885, 1.74, e], [0, 1.4, 0], ne, 3);
    g.box(s * .70, .90, 2.50, .36, .20, .10, [1, .80, .42], 2); g.box(s * .92, .98, -2.52, .13, .34, .06, [1, .05, .03], 2);
    g.box(s * 1.0, .60, 1.62, .12, .16, 1.15, ne, 0); g.box(s * 1.0, .60, -1.55, .12, .16, 1.15, ne, 0); g.box(s * 1.0, .45, .05, .16, .07, 1.7, ne, 0); g.box(s * 1.03, 1.28, .85, .16, .18, .10, n, 1);
    g.box(s * .56, .82, 2.72, .07, .62, .08, ne, 1);
  }
  g.box(0, .90, 2.51, .95, .24, .06, ne, 0); g.box(0, .64, 2.62, 1.96, .24, .26, ne, 1); g.box(0, 1.10, 2.72, 1.5, .07, .08, ne, 1); g.box(0, .86, 2.72, 1.5, .06, .08, ne, 1); g.box(0, .60, -2.6, 1.9, .2, .2, ne, 1);
  g.box(0, .40, 0, 1.6, .24, 4.4, [.01, .01, .01], 0);
  g.tubo([0, 1.165, 1.75], [0, 1.195, 1.75], .30, .30, [.55, .02, .02], 0, 14); g.tubo([0, 1.195, 1.75], [0, 1.205, 1.75], .19, .19, [.05, .045, .05], 0, 12); // emblema rojo sin marca
  g.box(0, 2.0, -.2, 1.45, .10, .28, ne, 1); for (let i = 0; i < 5; i++) g.box(-.56 + i * .28, 2.0, -.05, .2, .06, .03, i % 2 ? [1, .28, .05] : [1, .10, .04], 2);
  reg('camioneta', g, 38);
}
// ---- agente armado con visor rojo
{
  const g = new Malla(), t = [.05, .052, .058], v = [.028, .03, .033], q = [.018, .018, .02];
  g.tubo([-.13, .08, -.05], [-.12, .48, 0], .075, .09, t, 0, 8).tubo([-.12, .48, 0], [-.09, .92, 0], .09, .12, t, 0, 8).tubo([.16, .08, .14], [.13, .48, .12], .075, .09, t, 0, 8).tubo([.13, .48, .12], [.09, .92, .02], .09, .12, t, 0, 8);
  g.box(-.13, .06, 0, .13, .12, .30, q).box(.16, .06, .19, .13, .12, .30, q); g.box(-.13, .5, .08, .13, .15, .07, q).box(.14, .5, .20, .13, .15, .07, q);
  g.loft([[-.17, .90], [-.21, 1.10], [-.25, 1.36], [-.16, 1.50]].map(([x, y]) => [[x, y, -.12], [-x, y, -.12], [-x, y, .13], [x, y, .13]]), v, 0); g.box(0, 1.18, .15, .36, .36, .10, q).box(0, 1.2, -.18, .34, .42, .14, q); g.box(0, .95, 0, .42, .10, .30, q);
  g.tubo([-.27, 1.42, 0], [-.30, 1.18, .18], .07, .06, t, 0, 7).tubo([-.30, 1.18, .18], [-.06, 1.28, .42], .06, .05, t, 0, 7).tubo([.27, 1.42, 0], [.28, 1.18, .25], .07, .06, t, 0, 7).tubo([.28, 1.18, .25], [.05, 1.30, .62], .06, .05, t, 0, 7);
  g.esf(0, 1.66, 0, .125, .15, .15, q, 1, 8); g.box(0, 1.65, .13, .19, .06, .05, [1, .06, .03], 2); g.box(0, 1.56, .10, .13, .10, .08, q);
  g.box(0, 1.34, .45, .05, .09, .62, q, 1).tubo([0, 1.35, .7], [0, 1.35, 1.02], .015, .015, q, 1, 6).box(0, 1.24, .42, .04, .16, .07, q);
  reg('agente', g, 45);
}
// ---- helicoptero
{
  const g = new Malla(), n = [.035, .037, .04], q = [.018, .018, .02]; const r = (z, w, h, y) => Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832; return [w * Math.cos(a), y + h * Math.sin(a), z]; });
  g.loft([r(-6.6, .10, .14, 1.0), r(-3.0, .28, .34, .75), r(-1.9, .75, .80, .55), r(-.8, 1.0, 1.02, .4), r(1.4, 1.0, 1.0, .35), r(2.6, .82, .72, .15), r(3.5, .35, .30, 0), r(3.7, .05, .05, 0)], n, 1);
  g.box(0, 1.55, -.3, .9, .5, 2.6, n, 1).tubo([0, 1.7, 0], [0, 2.35, 0], .12, .1, q); g.box(0, 1.75, -6.5, .12, 1.7, .8, n, 1).box(0, .95, -6.1, 2.4, .08, .5, n, 1);
  for (const s of [-1, 1]) { g.quad([s * .30, .95, 2.4], [s * .93, .55, 1.7], [s * .72, .02, 2.85], [s * .2, .02, 3.25], [0, .2, 1], q, 3); g.box(s * 1.35, .1, -.1, .9, .10, .7, n, 1); g.tubo([s * 1.65, -.12, -.9], [s * 1.65, -.12, .9], .2, .2, q, 1, 10); g.tubo([s * .85, -1.0, -1.6], [s * .85, -1.0, 2.0], .05, .05, q); g.tubo([s * .85, -1.0, -.8], [s * .6, -.4, -.8], .04, .04, q).tubo([s * .85, -1.0, 1.1], [s * .6, -.4, 1.1], .04, .04, q); g.box(s * 1.01, .5, -.4, .04, .22, .5, [.6, .03, .02], 0); }
  g.esf(0, -.72, 2.2, .22, .22, .22, [1, .95, .85], 2, 6); g.box(0, 2.65, -6.6, .1, .1, .1, [1, .05, .05], 2); reg('heli', g, 45);
  const h = new Malla(); for (let i = 0; i < 4; i++) { const a = i * 1.5708, c = Math.cos(a), s = Math.sin(a); h.box(0, 0, 2.9, .30, .03, 5.4, q, 0, ([x, y, z]) => [x * c + z * s, y, -x * s + z * c]); } reg('rotor', h);
}
// ---- casas de campo
{
  const casa = (w, d, col, flag) => {
    const g = new Malla(), H = 2.7, z = [.16, .16, .19], ma = [.13, .085, .055]; g.box(0, H / 2, 0, w, H, d, col, 5);
    const R = w / 2 + .5, D = d / 2 + .6, T = 1.75; for (const s of [-1, 1]) { g.quad([-R, H - .1, s * D], [R, H - .1, s * D], [R, H + T, 0], [-R, H + T, 0], [0, 0, 0], z, 6); g.quad([-R, H - .25, s * D], [R, H - .25, s * D], [R, H - .1, s * D], [-R, H - .1, s * D], [0, 0, 0], ma, 0); g.tri([s * w / 2, H, -d / 2], [s * w / 2, H, d / 2], [s * w / 2, H + T - .2, 0], [0, H, 0], col, 5); }
    // corredor al frente (hacia +z local)
    g.box(0, .16, d / 2 + 1.1, w, .16, 2.2, ma, 0); g.quad([-R, H - .15, d / 2 + .3], [R, H - .15, d / 2 + .3], [R, H - .65, d / 2 + 2.5], [-R, H - .65, d / 2 + 2.5], [0, 0, 0], z, 6);
    for (let i = 0; i < 5; i++) { const x = -w / 2 + .15 + i * (w - .3) / 4; g.box(x, 1.15, d / 2 + 2.15, .13, 2.1, .13, ma, 0); if (i < 4 && i !== 2) g.box(x + (w - .3) / 8, .75, d / 2 + 2.15, (w - .3) / 4, .07, .07, ma, 0); }
    const lu = [1, .56, .16], vent = (x, y, zz, rot) => { const f = rot ? ([a, b, c]) => [zz + (c), b, x + a] : ([a, b, c]) => [x + a, b, zz + c]; g.box(0, y, 0, 1.05, 1.1, .10, ma, 0, f); g.box(0, y, .04 * Math.sign(zz), .85, .9, .10, lu, 2, f); g.box(0, y, .07 * Math.sign(zz), .06, .95, .10, ma, 0, f); g.box(0, y, .07 * Math.sign(zz), .9, .06, .10, ma, 0, f); };
    vent(-w * .30, 1.5, d / 2); vent(w * .34, 1.5, d / 2); vent(-d * .15, 1.5, -w / 2, 1); vent(d * .2, 1.5, w / 2, 1); vent(-d * .2, 1.5, w / 2, 1);
    g.box(w * .06, 1.15, d / 2 + .02, .95, 2.1, .1, [.10, .05, .035], 0); g.box(w * .19, 1.9, d / 2 + .12, .14, .2, .14, [1, .62, .2], 2); g.box(w * .25, H + 1.6, -d * .2, .5, 1.7, .5, [.12, .08, .07], 0);
    for (let i = 0; i < 12; i++) g.tubo([-w * .28 + (i % 6) * .24, .38 + (i / 6 | 0) * .2, d / 2 + .15], [-w * .28 + (i % 6) * .24, .38 + (i / 6 | 0) * .2, d / 2 + .75], .11, .11, [.16, .10, .06], 0, 6);
    if (flag) g.tubo([w / 2 + .3, 0, d / 2 + 2.4], [w / 2 + .3, 4.6, d / 2 + 2.4], .05, .04, [.3, .28, .25], 0, 6); return g;
  };
  reg('casa', casa(9.5, 6, [.12, .078, .052], 1)); reg('casa2', casa(7, 5, [.10, .085, .072]));
  const g = new Malla(); g.box(0, 2.4, 0, 9, 4.8, 13, [.13, .055, .04], 5); for (const s of [-1, 1]) { g.quad([s * 5, 4.6, -7], [s * 5, 4.6, 7], [0, 7.6, 7], [0, 7.6, -7], [0, 0, 0], [.17, .165, .19], 6); g.tri([-4.5, 4.8, s * 6.5], [4.5, 4.8, s * 6.5], [0, 7.4, s * 6.5], [0, 4, 0], [.13, .055, .04], 5); } g.box(0, 1.8, 6.52, 3.4, 3.6, .1, [.05, .03, .025], 5); reg('galpon', g);
}
// ---- cercos, postes, fardos, piedras, letrero, cubo
{
  const ma = [.17, .115, .078]; let g = new Malla(); g.box(0, .62, -1.5, .15, 1.35, .15, ma, 7); for (const y of [.42, .78, 1.12]) g.box((y - .7) * .04, y, 0, .055, .13, 3.0, ma, 7); reg('cerco', g);
  g = new Malla(); g.tubo([0, 0, 0], [0, 8, 0], .15, .10, [.11, .08, .06], 7, 8).box(0, 7.3, 0, 1.9, .11, .11, ma, 0); for (const x of [-.8, 0, .8]) g.tubo([x, 7.35, 0], [x, 7.55, 0], .05, .04, [.2, .22, .24], 0, 6); reg('poste', g);
  g = new Malla(); g.tubo([-.75, .72, 0], [.75, .72, 0], .72, .72, [.36, .25, .10], 7, 14); reg('fardo', g);
  g = new Malla(); g.esf(0, .2, 0, .8, .5, .65, [.12, .10, .10], 0, 5); reg('piedra', g, 20);
  g = new Malla(); g.box(0, 0, 0, 1, 1, 1, [1, 1, 1], 0); reg('cubo', g); g = new Malla(); g.box(0, 0, 0, 1, 1, 1, [1, 1, 1], 2); reg('luz', g);
  g = new Malla(); g.tubo([-5.9, 0, 0], [-5.9, 7, 0], .16, .16, [.2, .2, .2], 1, 8).tubo([7.2, 0, 0], [7.2, 7, 0], .16, .16, [.2, .2, .2], 1, 8).box(.6, 6.4, 0, 9.6, 2.3, .12, [.015, .11, .055], 1); reg('letrero', g);
  g = new Malla(); g.tubo([0, 0, -.5], [0, 0, .4], .09, .09, [.18, .17, .16], 1, 8).tubo([0, 0, .4], [0, 0, .7], .09, .01, [.5, .05, .03], 1, 8); reg('misil', g);
}

// ---- cordillera: barrera de hormigon, farol, flecha de curva y dron fumigador
{
  let g = new Malla(); const h = [.27, .265, .26]; g.loft([-1.49, 1.49].map(z => esp([[0, 0, z], [.34, 0, z], [.34, .10, z], [.17, .34, z], [.11, .90, z], [0, .90, z]])), h, 0); reg('muro', g, 30);
  g = new Malla(); g.loft([-1.49, 1.49].map(z => esp([[0, 0, z], [.34, 0, z], [.34, .10, z], [.17, .34, z], [.11, .90, z], [0, .90, z]])), [.42, .28, .04], 0); for (let i = 0; i < 3; i++) g.box(0, .6, -1 + i, .32, .5, .42, [.03, .03, .03], 0); reg('muroA', g, 30);
  g = new Malla(); g.tubo([0, 0, 0], [0, 5.6, 0], .10, .07, [.09, .09, .1], 1, 8).box(-.8, 5.6, 0, 1.8, .08, .10, [.09, .09, .1], 1).box(-1.6, 5.53, 0, .7, .08, .26, [1, .60, .24], 2); reg('farol', g);
  g = new Malla(); g.tubo([0, 0, 0], [0, 2.6, 0], .05, .05, [.2, .2, .2], 1, 6).box(0, 2.2, 0, 1.0, 1.1, .06, [.60, .40, .02], 0); for (const s of [-1, 1]) g.box(0, 0, 0, .16, .62, .03, [.01, .01, .01], 0, ([x, y, z]) => { const a = s * .75; return [x * Math.cos(a) - y * Math.sin(a) + .02, 2.2 + s * .20 + x * Math.sin(a) + y * Math.cos(a), z - .05]; }); reg('flecha', g);
  g = new Malla(); const b = [.50, .50, .52], q = [.03, .03, .034]; g.loft([[-.62, .10, .08], [-.42, .30, .20], [.25, .34, .23], [.55, .20, .13], [.64, .05, .04]].map(([z, w, y]) => Array.from({ length: 10 }, (_, i) => { const a = i * .6283; return [w * Math.cos(a), y * Math.sin(a), z]; })), b, 1); g.box(0, -.24, 0, .34, .2, .4, q, 1).tubo([0, -.32, .05], [0, -.52, .05], .16, .09, [.05, .05, .05], 1, 10).tubo([0, -.52, .05], [0, -.55, .05], .085, .085, [.25, 1, .12], 2, 10); g.box(0, .17, -.15, .24, .06, .3, [.6, .04, .03], 0);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { g.tubo([x * .22, .05, z * .22], [x * 1.0, .16, z * .82], .055, .045, q, 1, 7).tubo([x * 1.0, .02, z * .82], [x * 1.0, .30, z * .82], .10, .08, q, 1, 8); g.box(x * 1.0, .02, z * .82 - .11, .10, .06, .03, [1, .06, .03], 2); g.tubo([x * .26, -.2, z * .22], [x * .48, -.72, z * .3], .025, .025, q, 0, 5); }
  reg('dronf', g, 40);
}
// ---- torre de vigilancia (base en el suelo, plataforma a 6 m)
{
  const g = new Malla(), me = [.12, .125, .135], os = [.04, .045, .06]; for (const a of [-1, 1]) for (const b of [-1, 1]) { g.tubo([a * 1.6, -2.5, b * 1.6], [a * 1.15, 6, b * 1.15], .10, .09, me, 14, 6).box(a * 1.6, 7.1, b * 1.6, .09, 2.2, .09, me, 14); } for (let y = .6; y < 5.6; y += 1.7) for (const b of [-1, 1]) g.tubo([-1.45, y, b * 1.4], [1.35, y + 1.5, b * 1.3], .04, .04, me, 14, 5).tubo([b * 1.4, y, -1.45], [b * 1.3, y + 1.5, 1.35], .04, .04, me, 14, 5);
  g.box(0, 6, 0, 3.6, .14, 3.6, me, 14).box(0, 8.25, 0, 4.2, .18, 4.2, os, 0); for (const s of [-1, 1]) g.box(s * 1.72, 6.45, 0, .06, .8, 3.5, os, 14).box(0, 6.45, s * 1.72, 3.5, .8, .06, os, 14); g.box(-1.2, 7.95, -1.7, .5, .4, .35, [1, .95, .82], 2).box(0, 8.42, 0, .22, .16, .22, [1, .08, .05], 2); reg('torre', g, 35);
}
// ---- entrada de la faena (origen: centro del portal, a nivel del camino)
{
  const g = new Malla(), pi = [.30, .29, .30], os = [.04, .045, .06], me = [.12, .125, .135], ho = [.27, .265, .26];
  g.box(-24, 1.9, -15, 24, 3.9, 1.2, pi, 15).box(-24, 1.02, -15.72, 22, .16, .35, os, 1).box(-24, 3.92, -15, 24.3, .14, 1.4, [.16, .155, .16], 0); for (const x of [-31.5, -24, -16.5]) g.box(x, .16, -17.2, .55, .22, .35, [1, .66, .28], 2);
  for (const s of [-1, 1]) { g.box(s * 9.2, 4.6, 0, .7, 9.2, .8, os, 14); for (let y = 1; y < 6; y += 1.3) g.box(s * 9.2, y, -.42, .72, .08, .06, me, 14); } g.box(0, 7.9, 0, 19.4, 2.7, 1.1, os, 14); for (let x = -8; x < 9; x += 2) g.box(x, 6.5, -.2, .5, .06, .3, [1, .82, .58], 2);
  g.box(-12.6, 1.6, 1.5, 4.4, 3.2, 3.6, [.30, .31, .33], 8).box(-12.6, 3.3, 1.5, 5, .22, 4.3, os, 0).box(-12.6, 1.95, -.32, 3.4, 1.2, .06, [1, .84, .56], 2).box(-10.37, 1.95, 1.5, .06, 1.2, 2.6, [1, .84, .56], 2); for (const x of [-13.7, -12.6, -11.5]) g.box(x, 1.95, -.36, .08, 1.25, .06, os, 0);
  const tx = 15, tz = 5; for (const a of [-1, 1]) for (const b of [-1, 1]) g.tubo([tx + a * 1.7, 0, tz + b * 1.7], [tx + a * 1.3, 7.4, tz + b * 1.3], .10, .09, me, 14, 6); for (let y = 1; y < 7; y += 2) for (const b of [-1, 1]) g.tubo([tx - 1.6, y, tz + b * 1.6], [tx + 1.5, y + 1.8, tz + b * 1.5], .04, .04, me, 14, 5);
  g.box(tx, 7.45, tz, 4, .14, 4, me, 14); for (const y of [7.95, 8.5]) for (const s of [-1, 1]) g.box(tx + s * 1.95, y, tz, .06, .06, 3.9, me, 14).box(tx, y, tz + s * 1.95, 3.9, .06, .06, me, 14); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(tx + a * 1.8, 8.6, tz + b * 1.8, .1, 2.3, .1, me, 14); g.box(tx, 9.9, tz, 4.8, .2, 4.8, os, 0).box(tx, 9.6, tz - 2.2, .5, .2, .2, [1, .30, .12], 2);
  for (const [x, z] of [[-11.5, -30], [11.5, -42], [-11, 24], [11, 30], [-11, 58], [11, 66]]) g.tubo([x, 0, z], [x, 7, z], .10, .08, me, 14, 6).box(x - Math.sign(x) * .7, 7, z, 1.6, .1, .3, [1, .76, .45], 2);
  for (const [x, z] of [[-17.6, -11.5], [-20.4, -11.5], [-23.2, -11.5]]) g.tubo([x, 0, z], [x, 9.4, z], .07, .05, [.6, .6, .62], 1, 6);
  g.box(-6.9, .55, -.1, .5, 1.1, .5, [.75, .5, .05], 0);
  // instalaciones adentro
  g.box(-26, 5, 52, 18, 10, 14, [.17, .17, .19], 8).box(-20, 9, 84, 14, 18, 14, [.14, .145, .16], 8).box(27, 4, 60, 18, 8, 20, [.16, .165, .18], 8).box(24, 11, 98, 10, 22, 10, [.13, .135, .15], 8); g.tubo([-34, 0, 26], [-34, 9, 26], 5, 5, [.34, .33, .32], 8, 18).tubo([33, 0, 32], [33, 8, 32], 4.5, 4.5, [.34, .33, .32], 8, 18); g.tubo([-20, 15, 80], [24, 20, 98], 1, 1, me, 14, 8);
  for (const [x, y, z, n] of [[-32, 6.5, 44.9, 6], [-25.5, 13, 76.9, 5], [19.5, 5.5, 49.9, 6], [20.5, 17, 92.9, 4]]) for (let i = 0; i < n; i++) g.box(x + i * 2.4, y, z, 1.3, .8, .1, [1, .74, .40], 2).box(x + i * 2.4, y - 3, z, 1.3, .8, .1, i % 2 ? [.5, .7, 1] : [1, .74, .4], 2); for (const [x, y, z] of [[-20, 18.4, 84], [24, 22.4, 98]]) g.box(x, y, z, .5, .5, .5, [1, .08, .05], 2);
  reg('entrada', g, 35);
}
// ---- atlas de dibujos 2048x1024
{
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); let sd = 99; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  const cel = (i, f) => { x.save(); if (i < 4) { x.translate(i * 512, 0); x.beginPath(); x.rect(2, 2, 508, 510); } else { x.translate((i - 4) % 8 * 256, 512 + ((i - 4) / 8 | 0) * 256); x.beginPath(); x.rect(2, 2, 252, 253); } x.clip(); f(); x.restore(); };
  const rama = (x0, y0, a, l, w, n, hoja) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; x.strokeStyle = '#2a1d17'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + x1) / 2 + (R() - .5) * l * .2, (y0 + y1) / 2, x1, y1); x.stroke(); if (n <= 0) { hoja(x1, y1); return; } const k = n > 2 ? 3 : 2; for (let i = 0; i < k; i++) rama(x1, y1, a + (i - (k - 1) / 2) * .62 + (R() - .5) * .35, l * (.68 + R() * .16), w * .62, n - 1, hoja); if (n < 4) hoja(x1, y1); };
  const mata = (cx, cy, r, n, s, h, l) => { for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * .75, li = l * (.55 + .75 * R()) * (1 - .35 * (py - cy) / r); x.fillStyle = `hsl(${h + R() * 26 - 13} ${26 + R() * 18}% ${li}%)`; x.beginPath(); x.ellipse(px, py, s * (.6 + R()), s * .42, R() * 3.14, 0, 6.3); x.fill(); } };
  cel(0, () => rama(256, 512, -1.57, 128, 26, 4, (a, b) => mata(a, b, 42, 70, 5, 78, 15)));             // roble
  cel(1, () => { rama(250, 512, -1.6, 168, 17, 3, (a, b) => mata(a, b - 10, 48, 105, 5, 86, 17)); });     // eucalipto
  cel(2, () => { x.fillStyle = '#2a1d17'; x.fillRect(249, 60, 14, 452); for (let i = 0; i < 2100; i++) { const t = R(), y = 14 + t * 430, w = 58 * Math.pow(Math.sin(Math.min(1, t * 1.02 + .03) * 2.6), .8); mata(256 + (R() + R() - 1) * w, y, 6, 1, 6, 76, 16); } }); // alamo
  cel(3, () => { x.fillStyle = '#241813'; x.fillRect(248, 40, 16, 472); for (let i = 0; i < 26; i++) { const y = 26 + i * 17, w = 14 + i * 6.8; for (let k = 0; k < 74; k++) { const s = R() * 2 - 1, px = 256 + s * w, py = y + Math.abs(s) * 20 + R() * 12; x.strokeStyle = `hsl(${96 + R() * 24} ${22 + R() * 14}% ${7 + R() * 9}%)`; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + s * 13, py + 9 + R() * 7); x.stroke(); } } }); // pino
  const pasto = (n, h, l0) => { for (let i = 0; i < n; i++) { const px = 20 + R() * 216, hh = h * (.4 + .6 * R()), dx = (R() - .5) * 70; x.strokeStyle = `hsl(${46 + R() * 34} ${32 + R() * 22}% ${l0 + R() * 17}%)`; x.lineWidth = 1.6 + R() * 2.6; x.beginPath(); x.moveTo(px, 256); x.quadraticCurveTo(px + dx * .2, 256 - hh * .6, px + dx, 256 - hh); x.stroke(); } };
  cel(4, () => pasto(150, 190, 12)); cel(5, () => { pasto(90, 235, 14); for (let i = 0; i < 26; i++) { x.fillStyle = `hsl(40 45% ${26 + R() * 16}%)`; x.beginPath(); x.ellipse(24 + R() * 208, 30 + R() * 90, 3.4, 11, R() - .5, 0, 6.3); x.fill(); } });
  cel(6, () => { for (let i = 0; i < 9; i++) mata(50 + R() * 156, 120 + R() * 90, 50, 190, 5, 80, 14); });
  const rg = (st, r = 126) => { const g = x.createRadialGradient(128, 128, 0, 128, 128, r); st.forEach(([p, s]) => g.addColorStop(p, s)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); };
  cel(7, () => { for (let i = 0; i < 60; i++) { const a = R() * 6.283, d = R() * 68, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, r = 20 + R() * 34, l = 120 + R() * 110 - (py - 128) * .5, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${l},${l},${l},.20)`); g.addColorStop(1, `rgba(${l},${l},${l},0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } }); // humo
  cel(8, () => rg([[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,255,255,.62)'], [.4, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']])); // resplandor
  cel(9, () => { for (let i = 0; i < 90; i++) { const a = R() * 6.283, d = Math.pow(R(), .8) * 78, px = 128 + Math.cos(a) * d, py = 128 + Math.sin(a) * d, r = 12 + R() * 30, h = 14 + (1 - d / 80) * 34, g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `hsla(${h},100%,${48 + (1 - d / 80) * 30}%,.36)`); g.addColorStop(1, `hsla(${h - 10},100%,30%,0)`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } }); // fuego
  cel(10, () => { x.translate(128, 128); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + R() * .3, l = 50 + R() * 74, w = .09 + R() * .06; x.fillStyle = i % 2 ? 'rgba(255,150,40,.8)' : 'rgba(255,215,110,.9)'; x.beginPath(); x.moveTo(Math.cos(a - w) * 16, Math.sin(a - w) * 16); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.lineTo(Math.cos(a + w) * 16, Math.sin(a + w) * 16); x.fill(); } const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, '#fffbe8'); g.addColorStop(.5, 'rgba(255,205,90,.9)'); g.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = g; x.fillRect(-60, -60, 120, 120); }); // fogonazo
  cel(11, () => { x.fillStyle = '#f4f1ea'; x.fillRect(8, 48, 240, 80); x.fillStyle = '#c81d25'; x.fillRect(8, 128, 240, 80); x.fillStyle = '#1b3f8f'; x.fillRect(8, 48, 80, 80); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.5708 + i * .6283, r = i % 2 ? 9.5 : 25; x.lineTo(48 + Math.cos(a) * r, 88 + Math.sin(a) * r); } x.fill(); }); // bandera
  cel(12, () => rg([[0, 'rgba(0,0,0,.92)'], [.55, 'rgba(0,0,0,.66)'], [1, 'rgba(0,0,0,0)']]));               // sombra
  cel(13, () => { x.translate(128, 128); x.strokeStyle = '#ff3020'; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 104, 0, 6.3); x.stroke(); x.lineWidth = 7; x.beginPath(); x.arc(0, 0, 62, 0, 6.3); x.stroke(); for (let i = 0; i < 4; i++) { x.rotate(1.5708); x.fillStyle = '#ff3020'; x.fillRect(-6, 74, 12, 46); } }); // marca de cohete
  cel(14, () => { x.fillStyle = '#eef3ec'; x.font = '700 52px "Barlow Condensed",Arial Narrow,sans-serif'; x.textAlign = 'center'; x.fillText('SANTIAGO', 128, 108); x.font = '600 34px "Barlow Condensed",Arial Narrow,sans-serif'; x.fillText('Ruta 5 Norte  ↑', 128, 158); }); // letrero
  MOTOR.setAtlas(c); MOTOR.atlas = c;
}
})();

{ // edificios de la avenida, autos civiles y personas
  const Malla = MOTOR.Malla, nuevo = (n, f, k = 35) => { const g = new Malla(); f(g); MOTOR.mesh(n, g.data(k)); };
  // frente a la calle: lados +x y -x. 18 vidrio, 19 muro con ventanas, 20 locales
  const base = (g, w, d, c) => g.box(0, 1.95, 0, d + .3, 3.9, w + .3, c, 20).box(0, 4.05, 0, d + 1.9, .22, w + .5, [.10, .10, .11], 0), techo = (g, h, w, d) => g.box(0, h + .45, 0, d + .2, .9, w + .2, [.20, .19, .18], 21).box(d * .12, h + 1.9, w * .15, d * .4, 2.6, w * .4, [.22, .21, .20], 8).box(-d * .25, h + 1.4, -w * .22, 2.2, 1.4, 2.6, [.30, .31, .32], 5).tubo([-d * .1, h + .9, -w * .1], [-d * .1, h + 6, -w * .1], .07, .03, [.3, .3, .3], 14, 4);
  nuevo('edA', g => { const w = 17, d = 16, h = 27.9, c = [.46, .41, .35], b = [.52, .49, .45]; base(g, w, d, [.24, .22, .20]); g.box(0, h / 2, 0, d, h, w, c, 19); for (const l of [-1, 1]) { for (let p = 2; p < 9; p++) { const y = p * 3.1; for (const z of [-5, 5]) g.box(l * (d / 2 + .7), y, z, 1.4, .18, 5, b, 21).box(l * (d / 2 + 1.36), y + .55, z, .05, .95, 5, p % 3 ? [.30, .34, .36] : b, p % 3 ? 14 : 21); } g.box(l * (d / 2 + .1), h / 2 + 2, 0, .5, h - 4, 1.5, [.30, .25, .21], 21); } techo(g, h, w, d); });
  nuevo('edB', g => { const w = 16, d = 16, h = 42.9, c = [.20, .22, .24]; base(g, w, d, [.26, .27, .28]); g.box(0, h / 2, 0, d, h, w, c, 18); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * d / 2, h / 2 + .6, z * w / 2, 1.1, h + 1.2, 1.1, [.44, .43, .41], 21); for (const l of [-1, 1]) for (const z of [-3.1, 0, 3.1]) g.box(l * (d / 2 + .16), h / 2 + 2, z, .34, h - 4, .22, [.36, .37, .38], 21); techo(g, h, w, d); });
  nuevo('edC', g => { const w = 18, d = 16, h = 15.5, c = [.56, .49, .39], q = [.64, .58, .48]; base(g, w, d, [.40, .35, .29]); g.box(0, h / 2, 0, d, h, w, c, 19).box(0, 4.2, 0, d + 1, .35, w + 1, q, 21).box(0, h - .2, 0, d + 1.5, .5, w + 1.5, q, 21).box(0, h - .7, 0, d + .8, .5, w + .8, q, 21).box(0, h + .6, 0, d + .3, 1.1, w + .3, q, 21); for (const l of [-1, 1]) for (let i = -3; i < 4; i++) g.box(l * (d / 2 + .12), 9.6, i * 2.5, .34, 10.6, .5, q, 21); for (const l of [-1, 1]) for (const y of [6.7, 9.8, 12.9]) for (let i = -3; i < 3; i++) g.box(l * (d / 2 + .16), y - 3.1 + 3.02, i * 2.5 + 1.25, .4, .16, 1.8, q, 21); g.box(0, h + 1.9, 0, d * .5, 1.6, w * .4, [.2, .2, .2], 8); });
  nuevo('edD', g => { const w = 17, d = 17, h = 52.8, c = [.15, .18, .21]; base(g, w, d, [.22, .23, .25]); g.box(0, h / 2, 0, d, h, w, c, 18).box(0, h + 6.6, 0, d * .74, 13.2, w * .74, c, 18).box(0, h + .3, 0, d + .5, .7, w + .5, [.34, .35, .36], 21); for (const y of [16.5, 33]) g.box(0, y, 0, d + .5, .5, w + .5, [.34, .35, .36], 21); for (const l of [-1, 1]) g.box(l * (d / 2 + .2), h / 2 + 2, w * .28, .5, h - 4, 2.2, [.40, .40, .40], 21); techo(g, h + 13.2, w * .74, d * .74); g.box(-d * .074, h + 19.4, -w * .074, .35, .35, .35, [1, .07, .05], 2); });
  nuevo('auto', g => { const c = [.6, .6, .6], v = [.02, .025, .03], n = [.015, .015, .016]; g.box(0, .58, 0, 1.76, .52, 4.3, c, 1).box(0, .32, 0, 1.70, .2, 4.1, n, 0); g.loft([[-.80, -1.35, 1.0], [-.62, -.95, .45]].map(([x, a, b], i) => { const y = i ? 1.42 : .84; return [[x, y, a], [-x, y, a], [-x, y, b + (i ? -.1 : .3)], [x, y, b + (i ? -.1 : .3)]]; }), v, 3); g.box(0, 1.43, -.28, 1.2, .05, 1.25, c, 1); for (const l of [-.62, .62]) g.box(l, .66, 2.15, .36, .16, .05, [.5, .5, .45], 2).box(l, .68, -2.15, .36, .14, .05, [.5, .02, .015], 2); for (const x of [-.82, .82]) for (const z of [-1.35, 1.35]) g.tubo([x - .1, .33, z], [x + .1, .33, z], .33, .33, n, 0, 12); });
  // lugares de Santiago, inspirados en los reales
  nuevo('costanera', g => { const L = 28, cu = (y, w, c) => { const q = w * c; return [[q, -w], [w, -q], [w, q], [q, w], [-q, w], [-w, q], [-w, -q], [-q, -w]].map(([x, z]) => [x, y, z]); }, P = [[0, 15, .72], [60, 14.4, .72], [120, 13.2, .70], [165, 11.4, .66], [186, 10, .60]]; g.loft(P.map(p => cu(...p)), [.16, .20, .26], 18); const az = [.12, .38, .95], en = y => { for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const t = (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 10; }; for (let y = 0; y < 180; y += 12) for (const l of [-1, 1]) for (const m of [-1, 1]) { const a = en(y) + .12, b = en(y + 11) + .12; g.tubo([l * a, y, m * a * .69], [l * b, y + 11, m * b * .69], .22, .22, az, 2, 4).tubo([l * a * .69, y, m * a], [l * b * .69, y + 11, m * b], .22, .22, az, 2, 4); } for (let i = 0; i < 16; i++) { const a = i * .3927, r = 9.4; g.tubo([Math.cos(a) * r, 184, Math.sin(a) * r], [Math.cos(a) * r * .86, 206 - (i % 4) * 1.2, Math.sin(a) * r * .86], .34, .22, [.42, .48, .55], 14, 4); } for (const y of [190, 196, 202]) for (let i = 0; i < 12; i++) { const a = i * .5236, r = 9.2 - (y - 184) * .06; g.tubo([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a + .5236) * r, y, Math.sin(a + .5236) * r], .2, .2, [.95, .82, .55], 2, 4); } g.tubo([0, 186, 0], [0, 200, 0], 6.5, 5.4, [.30, .30, .30], 9, 10).tubo([0, 200, 0], [0, 216, 0], .3, .06, [.5, .5, .5], 14, 6).box(0, 6, 0, 46, 12, 58, [.24, .25, .27], 18).box(0, 12.2, 0, 47, .5, 59, [.4, .4, .4], 11); }, 25);
  nuevo('moneda', g => { const P = [.40, .355, .29], Q = [.47, .42, .345], O = [.035, .035, .04], F = [.05, .05, .055], calida = [1, .66, .30]; const cu = (z0, z1, x, h, pis) => { const n = Math.max(1, Math.round((z1 - z0) / 4.4)), w = (z1 - z0) / n; g.box(x + 9, h / 2, (z0 + z1) / 2, 18, h, z1 - z0, P, 11).box(x - .25, .7, (z0 + z1) / 2, .9, 1.4, z1 - z0, Q, 11).box(x - .35, h * .52, (z0 + z1) / 2, 1.1, .45, z1 - z0, Q, 11).box(x - .5, h - .3, (z0 + z1) / 2, 1.5, .7, z1 - z0 + .6, Q, 11).box(x - .2, h + 1.25, (z0 + z1) / 2, .45, .18, z1 - z0, Q, 11); for (let i = 0; i < n; i++) { const z = z0 + (i + .5) * w; for (const m of [-.5, .5]) g.box(x - .22, h / 2, z + m * w * .93, .5, h, .5, Q, 11); for (let k = 0; k < pis; k++) { const y = h * (.27 + k * .47); g.box(x - .02, y, z, .12, h * .23, 1.5, O, 3).box(x - .2, y + h * .13, z, .5, .28, 2.2, Q, 11); if (k) { g.box(x - .55, y - h * .10, z, .9, .12, 2.3, Q, 11); for (let b = 0; b < 7; b++) g.box(x - .95, y - h * .055, z - 1.05 + b * .35, .05, h * .09, .05, F, 0); g.box(x - .95, y - h * .01, z, .06, .06, 2.2, F, 0); } else for (let b = -1; b < 2; b++) g.box(x - .12, y, z + b * .42, .05, h * .22, .05, F, 0); } g.box(x - .75, .35, z + w * .5, .22, .22, .5, calida, 2).box(x - .28, h * .16, z + w * .5, .03, h * .24, .34, [.5, .32, .14], 2); for (let b = 0; b < 5; b++) g.tubo([x - .2, h, z - w * .4 + b * w * .2], [x - .2, h + 1.2, z - w * .4 + b * w * .2], .13, .10, Q, 11, 5); if (i % 2) g.tubo([x - .2, h + 1.3, z + w * .5], [x - .2, h + 2.5, z + w * .5], .28, .05, Q, 11, 6); } };
    for (const m of [-1, 1]) { const Z = m * 62; for (let i = 0; i < 4; i++) { const x = 2.4 + i * 4.4; g.box(x - 2.2, 6.3, Z + m * .22, .5, 12.6, .5, Q, 11); for (const y of [3.4, 9.3]) g.box(x, y, Z + m * .02, 1.5, 2.9, .12, O, 3).box(x, y + 1.65, Z + m * .2, 2.2, .28, .5, Q, 11).box(x, y - 1.5, Z + m * .4, 2.3, .14, .7, Q, 11); g.box(x - 2.2, 2, Z + m * .27, .34, 3, .03, [.5, .32, .14], 2); g.tubo([x - 2.2, 13.9, Z + m * .2], [x - 2.2, 15.1, Z + m * .2], .28, .05, Q, 11, 6); for (let b = 0; b < 5; b++) g.tubo([x - 1.8 + b * .88, 12.6, Z + m * .2], [x - 1.8 + b * .88, 13.8, Z + m * .2], .13, .10, Q, 11, 5); } g.box(9, 6.55, Z + m * .3, 18, .45, .9, Q, 11).box(9, 12.3, Z + m * .4, 18, .7, 1.2, Q, 11).box(9, .7, Z + m * .2, 18, 1.4, .7, Q, 11).box(9, 13.85, Z + m * .2, 18, .18, .45, Q, 11); }
    cu(-62, -13, 0, 12.6, 2); cu(13, 62, 0, 12.6, 2); cu(-13, 13, -1.6, 15.6, 2); g.loft([[[-2.6, 15.9, -8.4], [-2.6, 15.9, 8.4], [2, 15.9, 8.4], [2, 15.9, -8.4]], [[-2.6, 20.2, -.3], [-2.6, 20.2, .3], [2, 20.2, .3], [2, 20.2, -.3]]], Q, 11); for (const z of [-7, -4.4, 4.4, 7]) g.tubo([-2.5, 0, z], [-2.5, 15.4, z], .62, .52, Q, 11, 10).box(-2.5, 15.2, z, 1.5, .5, 1.5, Q, 11); g.box(-1.75, 3.1, 0, .3, 6.2, 3.8, [.14, .08, .04], 10).tubo([-1.9, 6.2, 0], [-1.6, 6.2, 0], 1.9, 1.9, [.14, .08, .04], 10, 16).box(-1.9, 3.6, 0, .4, 7.2, .14, F, 14); for (const l of [-1, 1]) g.box(-1.9, 3.4, l * 2.2, .5, 6.8, .5, Q, 11).box(-2.2, .4, l * 3.2, .3, .3, .5, calida, 2); g.tubo([0, 20, 0], [0, 33, 0], .13, .07, [.75, .75, .72], 14, 6); }, 25);
  nuevo('entel', g => { const H = [.52, .49, .45], M_ = [.16, .20, .27], n = 18; g.tubo([0, 0, 0], [0, 62, 0], 5.2, 4.0, H, 11, n).tubo([0, 0, 0], [0, 7, 0], 9, 7, [.3, .3, .3], 9, n); for (let i = 0; i < 12; i++) { const a = i * .5236; g.tubo([Math.cos(a) * 5.15, 0, Math.sin(a) * 5.15], [Math.cos(a) * 4.0, 62, Math.sin(a) * 4.0], .32, .26, [.44, .41, .37], 11, 4); } g.tubo([0, 60, 0], [0, 64, 0], 4.2, 7.6, H, 11, n); for (let k = 0; k < 8; k++) { const y = 64 + k * 4.4, r = 7.4 - k * .30; g.tubo([0, y, 0], [0, y + 2.7, 0], r * .90, r * .90, k === 1 || k === 2 ? [.03, .12, .42] : M_, k === 1 || k === 2 ? 1 : 9, n).tubo([0, y + 2.7, 0], [0, y + 3.5, 0], r, r, H, 11, n).tubo([0, y + 3.5, 0], [0, y + 4.4, 0], r * .80, r * .80, [.10, .10, .11], 14, n); if (k % 2) for (let i = 0; i < 9; i++) { const a = i * .698; g.box(Math.cos(a) * r, y + 3.1, Math.sin(a) * r, .35, .3, .35, [1, .75, .4], 2); } } g.tubo([0, 99, 0], [0, 108, 0], 2.2, 1.4, [.35, .34, .33], 14, 10).tubo([0, 108, 0], [0, 128, 0], .5, .1, [.6, .15, .12], 14, 6).box(0, 128, 0, .7, .7, .7, [1, .06, .04], 2); }, 25);
  nuevo('micro', g => { const b = [.62, .63, .64], v = [.02, .025, .03], n = [.02, .02, .022]; g.box(0, 1.75, 0, 2.5, 2.6, 11.4, b, 1).box(0, .5, 0, 2.45, .5, 11.2, n, 0).box(0, 3.12, -.6, 2.1, .22, 9, b, 1).box(0, 2.05, 5.72, 2.3, 1.5, .06, v, 3).box(0, 2.98, 5.74, 1.7, .32, .05, [1, .52, .06], 2).box(0, 2.0, -5.72, 2.1, 1.1, .06, v, 3); for (const l of [-1, 1]) { g.box(l * 1.26, 2.12, -.3, .04, 1.05, 10.2, v, 3); for (let i = 0; i < 7; i++) g.box(l * 1.29, 2.12, -5 + i * 1.6, .05, 1.1, .12, b, 1); for (let i = 0; i < 6; i++) g.box(l * 1.275, 2.45, -4.2 + i * 1.6, .03, .16, 1.0, [.55, .52, .40], 2); g.box(l * .92, .85, 5.74, .42, .24, .06, [1, .95, .8], 2).box(l * 1.0, 1.0, -5.74, .28, .5, .05, [.7, .03, .02], 2); for (const z of [-3.4, 3.7]) g.tubo([l * 1.12, .5, z], [l * 1.27, .5, z], .5, .5, n, 0, 14); } });
  nuevo('pendon', g => { const P = [.10, .10, .11], az = [.015, .06, .30], bl = [.80, .80, .78], ro = [.60, .025, .03]; g.tubo([0, 0, 0], [0, 6.6, 0], .07, .05, P, 14, 6).box(-.68, 6.35, 0, 1.3, .06, .06, P, 14).box(-.98, 5.62, 0, .62, 1.3, .04, az, 0).box(-.37, 5.62, 0, .62, 1.3, .04, bl, 0).box(-.675, 3.65, 0, 1.23, 2.65, .04, ro, 0); for (const z of [-.03, .03]) { const e = []; for (let i = 0; i < 10; i++) { const a = i * .6283 + 1.5708, q = i % 2 ? .085 : .22; e.push([-.98 + Math.cos(a) * q, 5.68 + Math.sin(a) * q, z]); } for (let i = 0; i < 10; i++) g.tri([-.98, 5.68, z], e[i], e[(i + 1) % 10], [-.98, 5.68, 0], [.9, .9, .9], 0); } }, 10);
  nuevo('bolardo', g => g.tubo([0, 0, 0], [0, .95, 0], .16, .14, [.12, .12, .13], 14, 8).tubo([0, .95, 0], [0, 1.08, 0], .18, .06, [.12, .12, .13], 14, 8).tubo([0, .78, 0], [0, .84, 0], .165, .165, [.8, .8, .8], 1, 8));
  const pi = [.42, .27, .20]; [[[.42, .06, .05], [.04, .03, .03]], [[.10, .20, .42], [.10, .06, .04]], [[.50, .42, .12], [.02, .02, .02]], [[.42, .50, .52], [.36, .36, .36]]].forEach(([ro, pe], i) => nuevo('civ' + i, g => { g.loft([[.16, .88, .10], [.19, 1.12, .12], [.23, 1.38, .13], [.10, 1.50, .07]].map(([x, y, z]) => [[x, y, -z], [-x, y, -z], [-x, y, z], [x, y, z]]), ro, 0); g.tubo([0, 1.46, 0], [0, 1.56, 0], .055, .055, pi, 0, 7).esf(0, 1.66, .01, .10, .13, .115, pi, 0, 8).esf(0, 1.71, -.025, .115, .12, .12, pe, 0, 7); if (i % 2 === 0) g.esf(0, 1.56, -.09, .09, .16, .06, pe, 0, 6); for (const l of [-1, 1]) g.tubo([l * .22, 1.38, 0], [l * .30, 1.16, .10], .055, .05, ro, 0, 7).tubo([l * .30, 1.16, .10], [l * .20, 1.12, .36], .04, .035, pi, 0, 7); }));
  nuevo('civP', g => { const j = [.05, .06, .10]; g.tubo([0, 0, 0], [0, -.42, .01], .085, .065, j, 0, 7).tubo([0, -.42, .01], [0, -.84, -.02], .062, .05, j, 0, 7).box(0, -.87, .05, .10, .07, .24, [.02, .02, .02], 0); });
}
