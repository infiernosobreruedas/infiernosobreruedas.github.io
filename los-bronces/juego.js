'use strict';
// Mision 1: La emboscada en el campo.
(() => {
const $ = i => document.getElementById(i), E = MOTOR; function E_ENT() { return MOTOR ? MOTOR.ENT : 0; }
if (!E) { $('carga').textContent = 'Este dispositivo no puede mostrar gráficos 3D (WebGL2).'; return; }
const { bend, hgt, terr, sp, put, M } = E, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), cl = (x, a, b) => x < a ? a : x > b ? b : x, dyaw = z => Math.atan((bend(z + 1) - bend(z - 1)) / 2);
const wx = (u, z) => u + bend(z), FIN = 1e9;
let modo = 'carga', t = 0, W = 1280, H = 720, esc = 1, sac = 0, lento = 1, fogo = 0, veloz = 0;
let mision = 1, parte = 1, olz = 0, roc = [], intro = 0, T6 = null; const Z6 = 1300, F6 = 6200, urb = () => mision === 7 && parte === 1, vue = () => mision === 8 && parte === 1, mon = () => mision === 3 || (mision === 6 && parte === 2) || urb() || vue(), pie_ = () => mision === 2 || (mision >= 4 && !mon()); let ray = [], gente = [], sigue2 = null; const F7 = 4700, F8 = 2950, alt8 = z => 14 + cl(z / F8, 0, 1) * 95; let sigue = null, dro = [], tq = null, relo = 0, verde = 0; const LARGO = E_ENT(), KM = 12.4; let cT = 0;
let pl, ene, age, pe, deb, mis, coh, heli, luces, st, fase, ft, hw, avisoT = 0, dialogo = [], dlT = 0;

// ---------- escenario por tramos de 80 m
const TR = 80, tramos = new Map(); let t0 = null;
function tramoM(i) { // carretera de cordillera
  if (tramos.has(i)) return tramos.get(i); let s = (i * 6151 + 977) % 2147483647; if (s <= 0) s += 2147483646; for (let k = 0; k < 4; k++) s = s * 16807 % 2147483647; const R = (a = 1, b) => { s = s * 16807 % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const o = { a: [], m: {}, luz: [] }, z0 = i * TR, ad = (n, u, z, y = 0, yaw = 0, k = 1, q = 1) => put(o.m[n] = o.m[n] || [], wx(u, z), (Math.abs(u) < 9 ? hgt(z) : terr(u, z)) + y, z, yaw + dyaw(z), 0, 0, k, k, k, q, q, q), ar = (c, u, z, w, h, q, mu) => o.a.push(wx(u, z), terr(u, z) - .3, z, 0, w, h, 0, c, q * .8, q * .95, q, mu ? -1 : 1);
  const am = R() < .35, cerca = z0 > LARGO - 900; for (let z = z0 + 1.5; z < z0 + TR; z += 3) { if (z > LARGO - 14) { ad('muroA', 7.6, z, 0, 0, 1, R(.75, 1.1)); if (z < LARGO - 3 || z > LARGO + 6) for (const k of [0, 1.5]) ad('muro', -7.7, z + k, 0, 0, .52, R(.75, 1.1)); continue; } ad((am || cerca) && (z / 3 | 0) % (cerca ? 2 : 4) === 0 ? 'muroA' : 'muro', 7.45, z, 0, 0, 1, R(.75, 1.1)); if (z > LARGO - 95) { for (const k of [0, 1.5]) ad('muroA', -7.7, z + k, -.02, 0, .52, R(.75, 1.1)); continue; } if (i % 5 === 2) ad('muro', -7.6, z, 0, 0, 1, R(.75, 1.1)); }
  if (z0 < LARGO - 60) for (const zf of cerca ? [z0 + 20, z0 + 60] : [z0 + 40]) { ad('farol', 8.15, zf); o.luz.push([wx(6.5, zf), hgt(zf) + 5.4, zf]); }
  if (z0 + TR > LARGO - 130) { for (let k = 0; k < 16; k++) { const z = z0 + R(TR), h = R(6, 12); ar(3, (R() < .7 ? -1 : 1) * R(42, 80), z, h * .5, h, R(.45, .8), R() < .5); } tramos.set(i, o); return o; } const cv_ = bend(z0 + 60) - 2 * bend(z0 + 30) + bend(z0); if (Math.abs(cv_) > 1.6) for (const k of [12, 34, 56]) ad('flecha', cv_ < 0 ? 8.3 : -8.4, z0 + k, 0, 0, 1);
  for (let k = 0; k < 26; k++) { const u = -11 - Math.pow(R(), 1.5) * 62, z = z0 + R(TR), h = R(6, 13); if (R() < .72) ar(3, u, z, h * .5, h, R(.45, .8), R() < .5); else ar(6, u, z, R(2, 4), R(1.2, 2.4), R(.5, .8)); } for (let k = 0; k < 9; k++) { const z = z0 + R(TR), h = R(6, 11); ar(3, R(12, 34), z, h * .5, h, R(.4, .7), R() < .5); }
  for (let k = 0; k < 10; k++) { const l = R() < .75; ad('piedra', l ? -R(8.3, 26) : R(9, 20), z0 + R(TR), 0, R(6), R(.5, l ? 2.4 : 1.2), R(.9, 1.6)); }
  tramos.set(i, o); return o;
}
const CST = [62, 1560], MON = [25, 3070], ENT_ = [-62, 3330], CONTR = 3010, LUGS = [['Costanera Center', CST[0], CST[1], 70], ['La Moneda', MON[0] - 3, MON[1], 11], ['Torre de la Alameda', ENT_[0], ENT_[1], 70]];
function tramoU(i) { // cuadra de Santiago: dos calzadas, arboles, tráfico y los lugares
  if (tramos.has(i)) return tramos.get(i); let s = (i * 7411 + 331) % 2147483647; if (s <= 0) s += 2147483646; for (let k = 0; k < 4; k++) s = s * 16807 % 2147483647; const R = (a = 1, b) => { s = s * 16807 % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const o = { a: [], m: {}, luz: [] }, z0 = i * TR, ad = (n, u, z, y = 0, yaw = 0, k = 1, q = 1, q2 = q, q3 = q) => put(o.m[n] = o.m[n] || [], wx(u, z), hgt(z) + y, z, yaw + dyaw(z), 0, 0, k, k, k, q, q2, q3), cr = ((i % 2) + 2) % 2 === 0, cerca = (c, a) => Math.abs(z0 + 40 - c) < a, mon_ = cerca(MON[1], 120), cst = cerca(CST[1], 100), ent = cerca(ENT_[1], 90);
  const arbol = (u, z, h) => o.a.push(wx(u, z), hgt(z) - .1, z, 0, h * .95, h, 0, [0, 1, 1][R(3) | 0], R(.75, 1.15), R(.72, .95), R(.35, .55), R() < .5 ? -1 : 1);
  for (const l of [-1, 1]) for (let z = z0 + (cr ? 26 : 10); z < z0 + TR - 6; z += 21) { if ((l > 0 && (mon_ || cst)) || (l < 0 && ent)) continue; const v = R(), ab = l > 0 && z > 250 && z < 1500, u = l > 0 ? ab ? 50 : 41 : -48; if (R() > (ab ? .45 : .82)) continue; ad(ab ? 'edC' : v < .34 ? 'edA' : v < .58 ? 'edB' : v < .86 ? 'edC' : 'edD', u, z, -1.5, 0, 1, R(.8, 1.3), R(.9, 1.4), R(1.0, 1.7)); if (R() < .35 && !ab) ad(R() < .4 ? 'edD' : 'edB', u + l * 34, z + 6, -2, 0, 1.25, R(.7, 1), R(.8, 1.2), R(1, 1.6)); }
  if (i === Math.floor(MON[1] / TR)) ad('moneda', ...MON, .02);
  for (const l of [-1, 1]) for (let z = z0 + (cr ? 16.5 : 1.5); z < z0 + TR; z += 3) { if (l > 0 && mon_ && z > 2985 && z < 3150) { ad('bolardo', 7.6, z); ad('bolardo', 7.6, z + 1.5); continue; } ad((z / 3 | 0) % 7 === 0 ? 'muroA' : 'muro', l * 7.45, z, 0, 0, 1, R(.7, 1.05)); }
  for (let z = z0 + (cr ? 20 : 6); z < z0 + TR - 2; z += 10.5) { if (!(mon_ && z > 2980 && z < 3155)) arbol(12.4 + R(-.5, .5), z, R(8, 11.5)); arbol(-23.6 + R(-.6, .6), z + 4, R(8.5, 12)); } for (const zf of [z0 + 22, z0 + 62]) { if (mon_ && zf > 2985 && zf < 3150) { ad('pendon', 10.4, zf); continue; } ad('farol', 8.15, zf); o.luz.push([wx(6.5, zf), hgt(zf) + 5.4, zf]); ad('pendon', 9.2, zf + 9); }
  if (R() < .22) o.fue = [9.9, z0 + R(26, 74)]; tramos.set(i, o); return o;
}
function tramoV(i) { // la ciudad queda abajo
  if (tramos.has(i)) return tramos.get(i); let s = (i * 5417 + 77) % 2147483647; if (s <= 0) s += 2147483646; for (let k = 0; k < 4; k++) s = s * 16807 % 2147483647; const R = (a = 1, b) => { s = s * 16807 % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const o = { a: [], m: {}, luz: [] }, z0 = i * TR; for (const l of [-1, 1]) for (let z = z0 + 9; z < z0 + TR; z += 26) for (const u of [24, 52, 84]) { const v = R(), n = v < .3 ? 'edA' : v < .6 ? 'edB' : v < .72 ? 'edC' : 'edD', k = R(.9, 1.3); put(o.m[n] = o.m[n] || [], wx(l * (u + R(8)), z + R(10)), hgt(z) - alt8(z) - R(10, 26), z, dyaw(z), 0, 0, k, k, k, R(.8, 1.3), R(.8, 1.3), R(.9, 1.4)); }
  tramos.set(i, o); return o;
}
function tramo(i) {
  if (vue()) return tramoV(i); if (urb()) return tramoU(i); if (mon()) return tramoM(i); if (tramos.has(i)) return tramos.get(i);
  let s = (i * 7919 + 1237) % 2147483647; if (s <= 0) s += 2147483646; for (let k = 0; k < 4; k++) s = s * 16807 % 2147483647; const R = (a = 1, b) => { s = s * 16807 % 2147483647; const v = s / 2147483647; return b === undefined ? v * a : a + v * (b - a); };
  const o = { a: [], m: {} }, z0 = i * TR, ad = (n, u, z, y = 0, yaw = 0, k = 1, q = 1, rol = 0) => put(o.m[n] = o.m[n] || [], wx(u, z), terr(u, z) + y, z, yaw + dyaw(z), 0, rol, k, k, k, q, q, q);
  const ar = (c, u, z, w, h, q, mu) => o.a.push(wx(u, z), terr(u, z) - .12, z, 0, w, h, 0, c, q * 1.05, q, q * .92, mu ? -1 : 1);
  const casa = i === 0 ? [-19, 44, 'casa', 1.95] : R() < .30 ? [R() < .5 ? -1 : 1, z0 + R(18, 60), R() < .45 ? 'galpon' : 'casa2', 0] : null, ruta = z0 >= hw - 20;
  if (casa) { if (i) { const l = casa[0]; casa[0] = l * R(21, 34); casa[3] = -l * 1.5708 + R(-.3, .3); } ad(casa[2], casa[0], casa[1], -.05, casa[3]); if (i === 0) { const g = casa[3] + dyaw(casa[1]), lx = 5.05, lz = 5.4; o.bandera = [wx(casa[0], casa[1]) + lx * Math.cos(g) + lz * Math.sin(g), terr(casa[0], casa[1]) + 4.1, casa[1] - lx * Math.sin(g) + lz * Math.cos(g)]; } }
  const libre = (u, z, r = 9) => !casa || Math.hypot(u - casa[0], z - casa[1]) > r;
  if (!ruta) for (const l of [-1, 1]) if (R() < .93) for (let z = z0 + 1.5; z < z0 + TR; z += 3) if (R() < .965) ad('cerco', l * 7.6, z, 0, 0, 1, R(.7, 1.15), R(-.05, .05));
  for (let z = z0 + 10; z < z0 + TR; z += 40) ad('poste', -10.6, z, 0, 0, 1, 1, R(-.04, .04));
  const fila = R(); if (i > 0 && fila < .42) { const l = fila < .21 ? 1 : -1, c = fila % .1 < .06 ? 2 : 1; for (let z = z0; z < z0 + TR; z += c === 2 ? 6.5 : 10) if (libre(l * 13, z)) ar(c, l * R(12, 13.5), z, c === 2 ? 7 : 12, R(13, 18), R(.8, 1.1), R() < .5); }
  for (let k = 0; k < 17; k++) { const l = R() < .5 ? -1 : 1, u = l * (11.5 + Math.pow(R(), 1.6) * 90), z = z0 + R(TR), c = [0, 0, 1, 1, 3, 0][R(6) | 0]; if (!libre(u, z) || (i === 0 && u < 0 && u > -18 && z < 60)) continue; const h = R(8, 16) * (c === 3 ? 1.25 : 1); ar(c, u, z, h * (c === 3 ? .52 : .95), h, R(.7, 1.15), R() < .5); }
  for (let k = 0; k < 12; k++) { const u = (R() < .5 ? -1 : 1) * R(9, 40), z = z0 + R(TR); if (libre(u, z)) ar(6, u, z, R(2.4, 4.6), R(1.5, 3), R(.7, 1.1), 1); }
  for (let k = 0; k < 150; k++) { const l = R() < .5 ? -1 : 1, u = l * (6.1 + Math.pow(R(), 2.2) * 24), z = z0 + R(TR); if (libre(u, z, 6)) ar(R() < .72 ? 4 : 5, u, z, R(1, 1.9), R(.45, 1.15), R(.75, 1.35), R() < .5); }
  if (R() < .5) { const l = R() < .5 ? -1 : 1, u = l * R(15, 28), z = z0 + R(10, 60); for (let k = 0; k < 5; k++) if (libre(u, z)) ad('fardo', u + R(-7, 7), z + R(-9, 9), 0, R(3)); }
  for (let k = 0; k < 5; k++) { const u = (R() < .5 ? -1 : 1) * R(6.6, 20); ad('piedra', u, z0 + R(TR), 0, R(6), R(.3, .9)); }
  tramos.set(i, o); return o;
}
function escenario(z) {
  const i0 = Math.floor((z - 30) / TR); if (i0 === t0) return; t0 = i0; const a = [], m = {};
  for (let i = i0; i < i0 + 6; i++) { const q = tramo(i); for (const v of q.a) a.push(v); for (const k in q.m) { const d = m[k] = m[k] || []; for (const v of q.m[k]) d.push(v); } }
  E.setTrees(a); for (const k of ['casa', 'casa2', 'galpon', 'cerco', 'poste', 'fardo', 'piedra', 'muro', 'muroA', 'farol', 'flecha', 'edA', 'edB', 'edC', 'edD', 'auto', 'costanera', 'moneda', 'entel', 'pendon', 'bolardo']) E.setStatic(k, m[k] || []); for (const k of tramos.keys()) if (k < i0 - 1) tramos.delete(k);
}

// ---------- inicio
const ESC = [1, .8, .64, .5]; const TELE = window.TV && (!TV.tele || TV.tele()); let iq = TELE ? 1 : 0; // en la app de TV parte mas liviano
function tam() {
  const w = innerWidth, h = innerHeight, v = h > w; W = v ? h : w; H = v ? w : h; const s = $('juego'); s.style.width = W + 'px'; s.style.height = H + 'px'; s.style.transform = v ? `translateX(${w}px) rotate(90deg)` : ''; s.style.setProperty('--u', cl(H / 720, .45, 2) + 'px');
  esc = Math.min(1, 900 / H * 1, (devicePixelRatio || 1) * H > 800 ? 800 / H : (devicePixelRatio || 1)) * ESC[iq]; E.resize(Math.max(320, W * esc | 0), Math.max(180, H * esc | 0));
}
function nuevo(desde) {
  pl = { u: 0, z: 4, v: 0, lat: 0, hp: 100, en: 100, turbo: false, mis: 3, med: desde ? Math.max(2, desde.med || 0) : 3, g: 0, lado: 1, rol: 0, pit: 0, inv: 0, cerca: 0, rueda: 0 };
  cT = 0; document.body.classList.remove('cine'); dro = []; verde = 0; ene = []; age = []; pe = []; deb = []; mis = []; coh = []; heli = null; luces = []; lento = 1; veloz = 0; dialogo = []; dlT = 0; $('dial').hidden = true; $('proto').hidden = true;
  roc = []; ray = []; gente = []; contra = []; sobre = null; intro = 0; if (mision === 7 || mision === 8) { st = { cam: 0, age: 0, cho: 0, t: 0, muertes: 0, dro: 0 }; tramos.clear(); hw = 3600; pl.z = desde ? desde.z : 70; pl.v = 32; relo = 0; if (desde) { pl.mis = Math.max(2, desde.mis); } (mision === 8 ? paso8 : paso7)(desde ? desde.f : 0); t0 = null; cam.z = null; return; }
  if (mision === 6) { st = { cam: 0, age: 0, cho: 0, t: 0, muertes: 0, dro: 0 }; tramos.clear(); hw = 3600; pl.z = desde ? desde.z : Z6; pl.v = 34; olz = pl.z - 85; relo = 0; if (!desde) intro = 3.6; paso6(desde ? desde.f : 0); t0 = null; cam.z = null; return; }
  if (mon()) { if (!desde) st = { cam: 0, age: 0, cho: 0, t: 0, muertes: 0, dro: 0 }; tramos.clear(); hw = 3600; pl.z = desde ? desde.z : 4; pl.v = desde ? 38 : 20; if (desde) pl.mis = Math.max(2, desde.mis); relo = desde ? Math.max(desde.relo, (LARGO - pl.z) / 32 + 14) : 225; paso3(desde ? desde.f : 0); t0 = null; cam.z = null; return; }
  if (!desde) { st = { cam: 0, age: 0, cho: 0, t: 0, muertes: 0, ref: 0 }; hw = FIN; tramos.clear(); fase = -1; paso(0); } else { pl.z = desde.z; pl.v = 38; pl.mis = Math.max(2, desde.mis); hw = desde.hw; tramos.clear(); fase = desde.f - 1; paso(desde.f); }
  t0 = null; cam.z = null; if (desde) st.ref = fase >= 5 ? 1 : 0;
}
let punto;
const ET = [0, 480, 1750, 3100, 4000, 5900, LARGO - 900], TORRES = [[-12.6, LARGO - 455], [-12.8, LARGO - 250], [13.5, LARGO - 58], [-13.2, LARGO - 48]], PUAS = [[LARGO - 505, -6.2, -.4], [LARGO - 330, .4, 6.2], [LARGO - 288, -6.2, -.4]], LETR = [[2300, 15], [5000, 16], [LARGO - 1000, 17], [LARGO - 640, 18]];
function dronf(dz, u) { dro.push({ dr: 1, u, z: pl.z + 95 + dz, y: hgt(pl.z) + 16, dz, hp: 130, ti: rnd(1.4, 2.6), on: false, rol: 0, lat: 0, c: 0, fa: rnd(6) }); }
function paso3(f) {
  fase = f; ft = 0; punto = { f, z: pl.z, mis: pl.mis, med: pl.med, hw, relo }; const O = ['Llega al tranque Los Bronces', 'Evita a los drones de fumigación', 'Destruye o esquiva las camionetas', 'No dejes que te detengan']; objetivo('Hacia Los Bronces', O);
  if (f === 0) { decir('Riley', 'Ahí está el tranque. Aguanta, viejo, ya casi llego.', 3.4, 1.2); decir('Richard', 'Van a abrir las compuertas esta noche, hija. No te detengas por nada.', 4, .4); }
  if (f === 1) { aviso('DRONES FUMIGADORES'); dronf(8, -3); dronf(12, 3); decir('Riley', '¿Líquido verde? Qué asco. Me van a arruinar la pintura.', 3.2, .5); }
  if (f === 2) { aviso('CAMIONETAS BLINDADAS'); for (let i = 0; i < 3; i++) camioneta([-3.4, 3.4, 0][i], pl.z - 26 - i * 13, 14 + i * 11); dronf(10, 0); }
  if (f === 3) { aviso('BARRICADA ADELANTE'); const z = pl.z + 360; for (const [a, b] of [[-4.2, 0], [4.3, 6]]) parada(a, z + b); for (let i = 0; i < 9; i++) agente(rnd(-5, 5), z - 16 + rnd(-13, 9)); decir('Riley', 'Otra barricada. No aprenden.', 2.6, .4); }
  if (f === 4) { aviso('TE CIERRAN EL PASO'); for (let i = 0; i < 3; i++) { camioneta([-3.4, 3.4, 0][i], pl.z - 26 - i * 13, [11, 20, 32][i]); const e = ene[ene.length - 1]; e.hp = 420; e.bl = i < 2; } dronf(8, 2); dronf(12, -2); }
  if (f === 5) { aviso('¡ÚLTIMO TRAMO!'); pl.en = 100; pl.mis = Math.max(pl.mis, 3); camioneta(3.4, pl.z - 26, 16); camioneta(-3.4, pl.z - 42, 30); dronf(8, 0); dronf(12, 3); dronf(15, -3); const z = pl.z + 1150; parada(-4.2, z); parada(0, z + 9); parada(4.4, z); for (let i = 0; i < 8; i++) agente(rnd(-5, 5), z - 15 + rnd(-10, 5)); decir('Riley', 'Mira ese color en el agua… Esto se acaba hoy.', 3.2, .8); }
  if (f === 6) { // resguardo de la entrada: tres controles, torres, miguelitos y helicoptero
    objetivo('Camino a Los Bronces', ['Resiste el ataque de los drones', 'Evita los bloqueos en la carretera', 'Rompe los controles y cruza la entrada'], 2); aviso('ZONA RESTRINGIDA'); SON.alarma(); st.ctl = 0; pl.en = 100; pl.mis = Math.max(pl.mis, 4);
    decir('Altavoz', 'Vehículo no autorizado. Deténgase o abriremos fuego.', 3.2, .3); decir('Riley', '¿Todo esto para mí? Me siento importante.', 3, .3); dronf(11, -3); dronf(14, 3); if (!heli) { helic(); heli.ata = true; heli.hp = 560; heli.ti = 5; } camioneta(3.4, pl.z - 30, 24);
    const C = (d, a, b, n) => { for (const [u, k] of a) parada(u, LARGO - d + k); for (let i = 0; i < n; i++) agente(rnd(-5.4, 5.4), LARGO - d - 12 + rnd(-10, 8)); for (let i = 0; i < b; i++) agente([-6.6, 6.6][i % 2], LARGO - d + 6 + i * 5); };
    C(600, [[-4.3, 0], [4.4, 5]], 2, 6); C(400, [[-4.6, 0], [.4, 9], [5, 1]], 4, 7); C(190, [[-4.5, 0], [4.5, 4]], 4, 8); parada(-4.9, LARGO - 32); parada(4.9, LARGO - 30); for (let i = 0; i < 12; i++) agente([-6, 6, -3.4, 3.4, -1.2, 1.4][i % 6], LARGO - 44 - (i / 6 | 0) * 11 + rnd(-2, 2));
    for (const [u, z] of TORRES) { agente(u, z); age[age.length - 1].alt = 6.1; age[age.length - 1].hp = 40; } agente(15, LARGO + 5); age[age.length - 1].alt = 7.5;
  }
}
// ---------- mision 6, tramo en auto: la ola viene detras
function zombiR(u, z) { age.push({ u, z, hp: 18, ti: 1e9, luz: 0, vol: null, zo: 1 + (Math.random() * 4 | 0), c: rnd(6), vel: rnd(.6, 1.7) }); }
function paso6(f) {
  fase = f; ft = 0; punto = { f, z: pl.z, mis: pl.mis, med: pl.med }; objetivo('Que no llegue al Mapocho', ['Sal de la caverna', 'Gánale a la ola', 'Cierra las compuertas'], 1);
  if (f === 0) { decir('Riley', '¡Vamos, preciosura, vamos, vamos!', 2.6, 1); decir('Richard', 'Hija, olvida la nave. Salva el río.', 3, .4); decir('Richard', 'Hay unas compuertas más abajo. Son lo último antes del Mapocho.', 3.6, .3); }
  if (f === 1) { aviso('CAMIONETAS'); for (let i = 0; i < 2; i++) camioneta([-3.4, 3.4][i], pl.z - 24 - i * 12, 14 + i * 11); }
  if (f === 2) { aviso('MUTANTES EN LA RUTA'); for (let i = 0; i < 34; i++) zombiR(rnd(-5.6, 5.6), pl.z + 150 + i * 19); pl.mis = Math.max(pl.mis, 3); decir('Riley', 'No me puedo detener. Perdón, muchachos.', 2.8, .6); }
  if (f === 3) { aviso('BARRICADA ADELANTE'); pl.en = 100; pl.hp = Math.min(100, pl.hp + 25); const z = pl.z + 330; parada(-4.4, z); parada(4.5, z + 5); for (let i = 0; i < 6; i++) agente(rnd(-5, 5), z - 14 + rnd(-8, 6)); dronf(9, -3); dronf(12, 3); decir('Riley', '¿No ven lo que viene atrás? ¡Corran!', 2.8, .4); }
  if (f === 4) { aviso('¡ÚLTIMO TRAMO!'); pl.en = 100; camioneta(3.4, pl.z - 26, 18); for (let i = 0; i < 10; i++) zombiR(rnd(-5.4, 5.4), pl.z + 260 + i * 24); }
}
const ET6 = [0, 700, 1700, 2900, 3900];
function guion6(dt) {
  if (parte !== 2) return;
  if (intro > 0) { intro -= dt; pl.v = Math.max(pl.v, 40); olz = pl.z - 17 - (3.6 - intro) * 4; if (intro <= 0) { olz = pl.z - 62; cam.z = null; document.body.classList.remove('cine'); aviso('¡LA OLA VIENE DETRÁS!'); } return; }
  if (fase < 4 && pl.z - Z6 > ET6[fase + 1]) paso6(fase + 1);
  const d = pl.z - olz; olz += (44 + cl((d - 46) * .24, -5, 25)) * dt; if (d < 9) { olz = Math.min(olz, pl.z - 3); pl.hp -= 15 * dt; verde = Math.min(1, verde + dt * 3); pl.v = Math.max(pl.v, 30); sac = Math.max(sac, .35); if (pl.hp <= 0) { pl.hp = 0; st.tx = 'La ola alcanzó al PHANTOM'; morir(); return; } } else st.tx = '';
  if (d < 26) { for (let i = 0; i < 2; i++) { const p = local(rnd(-4, 4), rnd(.2, 2.2), -rnd(3, 5)); pa(p[0], p[1], p[2], rnd(-2, 2), rnd(2, 5), pl.v + rnd(-2, 6), .5, rnd(.3, .9), 2, 7, .2, 1.1, .15, .5 * (1 - d / 30)); } }
  st.ro = (st.ro || 1) - dt; if (st.ro < 0 && pl.z < F6 - 260) { st.ro = rnd(.8, 1.7) * (fase === 0 ? 1 : 1.5); const T = rnd(1.5, 2.1); roc.push({ u: Math.random() < .55 ? cl(pl.u + rnd(-1.5, 1.5), -5.4, 5.4) : rnd(-5.6, 5.6), z: pl.z + pl.v * (T + .55), t: T, s: rnd(1.0, 1.9), a: rnd(6) }); }
  const f = Math.max(0, F6 - pl.z); $('meta').textContent = 'Ola a ' + Math.max(0, Math.round(d - 5)) + ' m'; $('meta').classList.toggle('ur', d < 35); $('disK').textContent = (f / 1000).toFixed(1).replace('.', ',') + ' km';
  if (pl.z > F6) { T6.cam += st.cam; T6.t += st.t; T6.age += st.age; T6.hp = Math.ceil(pl.hp); jugar6({ parte: 3 }); }
}
// ---------- mision 7, tramo en auto: Santiago bajo ataque
function choqueC(u, z) { ene.push({ u, z, v: 0, lat: 0, hp: 60, fija: true, au: 1 + (Math.random() * 4 | 0), ti: 1e9, raf: 0, inv: 0, luz: 0, yaw: rnd(-1.4, 1.4), rol: 0, hu: 0, rueda: 0 }); }
function trafico(u, z) { choqueC(u, z); const e = ene[ene.length - 1]; e.yaw = 0; e.mv = rnd(15, 21); if (Math.random() < .22) { e.mic = 1; e.mv = 14; } }
const COL = [[1, 1, 1], [.62, .08, .06], [.10, .16, .34], [.85, .84, .82], [.13, .13, .14]];
let sobre = null, contra = [];
function paso7(f) {
  fase = f; ft = 0; punto = { f, z: pl.z, mis: pl.mis, med: pl.med }; sobre = null; objetivo('Santiago bajo control', ['Llega a La Moneda', 'Evita los puntos de control de Alto American', 'Obtén la evidencia del Proyecto Origen', 'Escapa del centro de Santiago'], f > 3 ? 3 : 0); const Z = pl.z;
  const at = (d, n, p) => { for (let i = 0; i < n; i++) trafico([-4.4, 4.3, 0, 4.4, -4.2][(i + (d / 50 | 0)) % 5], Z + d + i * p + rnd(0, 18)); }, control = (z, n) => { parada(-4.6, z); parada(4.5, z + 5); for (let i = 0; i < n; i++) agente(rnd(-5.4, 5.4), z - 13 + rnd(-9, 7)); for (let i = 0; i < 3; i++) agente(8.6 + i * .5, z - 8 + i * 9); };
  if (f < 4 && !heli) { helic(); heli.ti = 9; } if (heli && f < 4) heli.ata = false;
  if (f === 0) { decir('Riley', 'Santiago... Alto American tiene tomada la ciudad.', 3, .8); decir('Richard', 'La evidencia está en La Moneda, hija. Después sigue mi señal hasta la torre.', 4, .4); at(120, 7, 80); }
  if (f === 1) { aviso('PUNTO DE CONTROL'); control(Z + 340, 6); at(480, 4, 95); decir('Altavoz', 'Control de Alto American. Detenga el vehículo.', 2.8, .3); decir('Riley', 'Sí, claro. Con las manos arriba y todo.', 2.4, .3); }
  if (f === 2) { aviso('¡LA NAVE DISPARA!'); SON.alien(); decir('Riley', 'Los círculos verdes. Ahí van a caer los rayos.', 3, .3); for (let i = 0; i < 14; i++) zombiR(rnd(-5.6, 5.6), Z + 170 + i * 42); at(260, 4, 130); for (let i = 0; i < 2; i++) camioneta([-3.4, 3.4][i], pl.z - 26 - i * 13, 14 + i * 11); }
  if (f === 3) { aviso('LA MONEDA'); pl.en = 100; pl.mis = Math.max(pl.mis, 3); control(Math.max(CONTR, Z + 150), 7); for (let i = 0; i < 9; i++) agente(9.4 + (i % 2) * 1.6, 3000 + i * 17); sobre = { u: 2.6, z: Math.max(3085, Z + 235) }; decir('Riley', 'Ahí está. Agarro la evidencia y me voy.', 2.6, .4); }
  if (f === 4) { aviso('ESCAPA DEL CENTRO'); pl.en = 100; if (!heli) helic(); heli.ata = true; heli.hp = 480; heli.ti = 2.5; for (let i = 0; i < 3; i++) camioneta([-3.4, 3.4, 0][i], pl.z - 26 - i * 13, 14 + i * 11); dronf(10, 0); at(260, 5, 120); decir('Altavoz', '¡Tiene los documentos! ¡Deténganla!', 2.4, .3); decir('Riley', 'Vengan a quitármelos.', 1.8, .3); }
}
const ET7 = [0, 700, 1500, 2690, 1e9];
function rayos(dt) {
  for (const q of ray) { const a = q.t; q.t -= dt; if (a > 0 && q.t <= 0) { const x = wx(q.u, q.z), y = hgt(q.z); explo(x, y + .3, q.z, 0, .55); SON.fumiga(); for (let i = 0; i < 10; i++) pa(x, y + .3, q.z, rnd(-6, 6), rnd(2, 9), rnd(-4, 8), .7, rnd(.5, 1.2), 2, 8, .3, 1.8, .4, 1, 2, 9); luz(x, y + 3, q.z, 70, .3, 1.7, .4, .5); if (Math.abs(q.u - pl.u) < 1.9 && Math.abs(q.z - pl.z) < 3.4) { dano(13); pl.lat += (Math.sign(pl.u - q.u) || 1) * 6; sac = 1.3; popup('¡RAYO!'); } for (const e of ene) if (!e.w && Math.abs(e.u - q.u) < 2.4 && Math.abs(e.z - q.z) < 4) { e.hp -= 160; if (e.hp <= 0) baja(e); } } } ray = ray.filter(q => q.t > -.45 && q.z > pl.z - 14);
}
function dibRayos() {
  for (const q of ray) { const x = wx(q.u, q.z), y = hgt(q.z); if (q.t > 0) { const g = 3.2 + q.t * 2.2; sp(x, y + .09, q.z, 3, g, g, t * 3, 13, .4, 2.4, .5, .9); sp(x, y + .08, q.z, 3, 3.6, 3.6, 0, 8, .1, 1.4, .25, .7 - q.t * .3); } else { const g = 1 + q.t / .45; for (const w of [3.4, 1.5]) sp(x, y + 30, q.z, 5, w * g + .3, 64, 0, 8, .5, 2.6, .8, g); } }
}
function guion7(dt) {
  if (parte !== 1) return; if (fase < 3 && pl.z - 70 > ET7[fase + 1]) paso7(fase + 1);
  if (sobre && sobre.z - pl.z < 60 && sobre.z > pl.z) sobre.u += cl(pl.u - sobre.u, -1, 1) * 2.2 * dt;
  if (sobre && pl.z > sobre.z - 1.5) { if (Math.abs(pl.u - sobre.u) < 2.9) { sobre = null; SON.bien(); popup('EVIDENCIA RECUPERADA'); paso7(4); } else if (pl.z > sobre.z + 4) { sobre = { u: rnd(-4, 4), z: pl.z + 190 }; popup('SE TE PASÓ: HAY OTRA COPIA ADELANTE'); } }
  for (const c of contra) c.z -= c.v * dt; contra = contra.filter(c => c.z > pl.z - 12); if (contra.length < 11 && Math.random() < dt * 3.2) { const c = { u: Math.random() < .5 ? -10.6 : Math.random() < .5 ? -14.8 : -19, z: pl.z + rnd(230, 330), v: rnd(11, 17), m: Math.random() < .28 ? 1 : 0, k: 1 + (Math.random() * 4 | 0) }; if (!contra.some(q => q.u === c.u && Math.abs(q.z - c.z) < 20)) contra.push(c); }
  if (fase === 2 || fase === 4) { st.ra = (st.ra || 2.5) - dt; if (st.ra < 0 && pl.z < F7 - 200) { st.ra = rnd(1.5, 2.7) * (fase === 2 ? 1.5 : 1); const n = fase === 2 && Math.random() < .5 ? 2 : 1; for (let i = 0; i < n; i++) { const T = 1.55 + i * .3; ray.push({ u: i ? rnd(-5.4, 5.4) : cl(pl.u + pl.lat * .5, -5.4, 5.4), z: pl.z + pl.v * T + 2, t: T }); } } }
  rayos(dt);
  if (gente.length < 9 && Math.random() < dt * 1.6) gente.push({ u: (Math.random() < .5 ? -1 : 1) * rnd(8.7, 11.5), z: pl.z + rnd(90, 170), v: Math.random() < .5 ? -4.6 : 4.6, c: rnd(6), k: Math.random() * 3 | 0 }); for (const q of gente) { q.z += q.v * dt; q.c += dt * 9; } gente = gente.filter(q => q.z > pl.z - 6 && q.z < pl.z + 200);
  const f = Math.max(0, F7 - pl.z); const mo = Math.max(0, MON[1] - pl.z); $('meta').textContent = fase < 4 ? 'La Moneda a ' + (mo > 999 ? (mo / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(mo) + ' m') : 'Sigue la señal de Richard'; $('disK').textContent = (f / 1000).toFixed(1).replace('.', ',') + ' km'; if (pl.z > F7) { T6 = { cam: st.cam, age: st.age, zo: 0, gu: 0, t: st.t, hp: Math.ceil(pl.hp) }; jugar7({ parte: 2 }); }
}
// ---------- mision 8, tramo en auto: el puente de luz hasta la nave
function paso8(f) {
  fase = f; ft = 0; punto = { f, z: pl.z, mis: pl.mis, med: pl.med }; objetivo('El legado de Carter', ['Sube por el puente de luz', 'Esquiva los rayos', 'Entra a la nave']); const Z = pl.z, at = (d, n, p) => { for (let i = 0; i < n; i++) choqueC([-4.4, 4.2, 0, -2, 2.6][i % 5] + rnd(-.6, .6), Z + d + i * p + rnd(0, 16)); };
  if (f === 0) { decir('Riley', 'El PHANTOM hizo un puente de luz. Papá, ¿qué construiste?', 3.2, .6); decir('Richard', 'Hija, vuelven a Los Bronces, donde empezó todo. Y él ya se inyectó.', 3.6, .4); at(330, 4, 95); }
  if (f === 1) { aviso('TE DESCUBRIERON'); SON.alien(); dronf(10, -3); dronf(13, 3); at(260, 4, 110); }
  if (f === 2) { aviso('¡LA NAVE DISPARA!'); pl.en = 100; pl.mis = Math.max(pl.mis, 3); dronf(9, 0); dronf(12, -4); dronf(15, 4); at(240, 5, 95); decir('Máximo Alder', 'Llegas tarde, Riley. Ya soy el futuro.', 2.8, .5); }
}
const ET8 = [0, 850, 1800];
function guion8(dt) {
  if (parte !== 1) return; if (fase < 2 && pl.z - 70 > ET8[fase + 1]) paso8(fase + 1);
  st.ra = (st.ra || 5) - dt; if (st.ra < 0 && pl.z < F8 - 180) { st.ra = rnd(1.3, 2.3) * (fase ? 1 : 1.6); const n = fase > 1 ? 2 : 1; for (let i = 0; i < n; i++) { const T = 1.55 + i * .3; ray.push({ u: i ? rnd(-5.4, 5.4) : cl(pl.u + pl.lat * .5, -5.4, 5.4), z: pl.z + pl.v * T + 2, t: T }); } } rayos(dt);
  const f = Math.max(0, F8 - pl.z); $('meta').textContent = 'Altura: ' + Math.round(alt8(pl.z) * 2.7) + ' m'; $('disK').textContent = (f / 1000).toFixed(1).replace('.', ',') + ' km'; if (pl.z > F8) { T6 = { cam: st.cam, age: 0, zo: 0, gu: 0, t: st.t, hp: Math.ceil(pl.hp), dro: st.dro }; jugar8({ parte: 2 }); }
}
function dibujaV() {
  const k = cl(pl.z / F8, 0, 1), D = 330 - 285 * k, a = Math.atan((bend(pl.z + D * .8) - bend(pl.z)) / (D * .8)), X = cam.x + Math.sin(a) * D, Z = pl.z + Math.cos(a) * D, Y = 62 - 48 * k + Math.sin(t * .5), S = 3.4, pu = 1 + .3 * Math.sin(t * 3); put(M.nave.D, X, Y, Z, t * .05, -.20 * (1 - k * .6), 0, S, S, S); put(M.naveL.D, X, Y, Z, t * .05, -.20 * (1 - k * .6), 0, S, S, S, pu, pu, pu); sp(X, Y - 13, Z - 26, 2, 110 + 60 * k, 46 + 30 * k, 0, 8, .07, .75, .22, .7);
  dibRayos(); for (let i = 0; i < 16; i++) { const z = Math.floor(pl.z / 60) * 60 + i * 22 - 20, l = i % 2 ? 1 : -1, u = l * (17 + (i * 37 + Math.floor(pl.z / 60) * 13) % 46); if (z < pl.z + 6) continue; sp(wx(u, z), hgt(z) - 9 - (i * 7 % 9), z, 1, 44, 15, 0, 7, .34, .24, .34, .20); }
  for (let i = 0; i < 9; i++) { const q = (i / 9 + 1 - (pl.z * .02) % 1) % 1, z = pl.z + q * 150; for (const l of [-1, 1]) sp(wx(l * 6.9, z), hgt(z) + .5, z, 2, 1.1, 1.1, 0, 8, .3, 1.8, .7, .8 * (1 - q * .5)); }
  luces.push({ x: wx(pl.u, pl.z), y: hgt(pl.z) + 6, z: pl.z + 16, f: 40, r: .3, g: 1.3, b: .6, v: .001, m: .001 });
}
function dibujaU() { // trafico, nave lejana, evidencia y nombres de los lugares
  const sombra = (X, Z, w, l, gi, a = .85) => sp(X, hgt(Z) + .05, Z, 3, w, l, gi, 12, 1, 1, 1, a);
  const k = cl(pl.z / F7, 0, 1), D = 430 - 170 * k, a = Math.atan((bend(pl.z + 170) - bend(pl.z)) / 170) - .20 + .05 * Math.sin(t * .08), X = cam.x + Math.sin(a) * D, Z = pl.z + Math.cos(a) * D, Y = 118 - 16 * k + Math.sin(t * .5) * 2, S = 2.4, pu = .9 + .25 * Math.sin(t * 3); put(M.nave.D, X, Y, Z, t * .06, -.12, 0, S, S, S); put(M.naveL.D, X, Y, Z, t * .06, -.12, 0, S, S, S, pu, pu, pu); sp(X, Y - 10, Z - 20, 2, 80, 34, 0, 8, .08, .8, .22, .6);
  for (const [n, [u, z], h] of [['costanera', CST, -2], ['entel', ENT_, -1]]) { const dz = z - pl.z; if (dz < -120 || dz > 2400) continue; const x = wx(u, z), dx = x - cam.x, L = Math.hypot(dx, z - cam.z), f = L > 760 ? 760 / L : 1; put(M[n].D, cam.x + dx * f, cam.y + (hgt(z) + h - cam.y) * f, cam.z + (z - cam.z) * f, .35, 0, 0, f, f, f); if (n === 'costanera') { const y = cam.y + (hgt(z) + 196 - cam.y) * f; sp(cam.x + dx * f, y, cam.z + (z - cam.z) * f - 4, 2, 70 * f, 60 * f, 0, 8, .9, .7, .4, .5); } }
  for (const c of contra) { const x = wx(c.u, c.z), y = hgt(c.z), gi = dyaw(c.z) + Math.PI; put(c.m ? M.micro.D : M.auto.D, x, y + .02, c.z, gi, 0, 0, 1, 1, 1, ...(c.m ? [1, 1, 1] : COL[c.k])); sombra(x, c.z, c.m ? 3 : 2.3, c.m ? 12 : 5, gi); const q = c.m ? 5.8 : 2.2; for (const l of [-.62, .62]) sp(x + l * (c.m ? 1.45 : 1), y + (c.m ? .85 : .66), c.z - q, 2, 2.0, 1.5, 0, 8, 1.7, 1.45, 1.05, .85); sp(x, y + .06, c.z - q - 4.5, 3, 2.2, 8, gi, 8, .95, .72, .45, .45); }
  if (pl.z > MON[1] - 420 && pl.z < MON[1] + 60) { const z = MON[1], x = wx(MON[0], z), y = hgt(z); sp(x, y + 29.6 + .0, z, 4, 7.4, 5.0, 1.5 + .16 * Math.sin(t * 2.4), 11, 1.15, 1.1, 1.1, 1); for (let i = -5; i < 6; i++) { sp(x - 1.4, y + 3.2, z + i * 11, 2, 5, 9, 0, 8, 1.0, .60, .24, .28); if (Math.abs(z + i * 11 - pl.z) < 70) luces.push({ x: x - 6, y: y + 3, z: z + i * 11, f: 16, r: 1, g: .66, b: .32, v: .0009, m: .001 }); } for (const [u, zz, a] of [[15.5, 3042, .5], [14.6, 3108, 2.6]]) { const X2 = wx(u, zz); put(M.camioneta.D, X2, hgt(zz) + .02, zz, a); sombra(X2, zz, 3, 6, a); if (Math.sin(t * 11 + zz) > 0) sp(X2, hgt(zz) + 2.1, zz, 2, 2.4, 1.5, 0, 8, 1.8, .12, .06, .9); } }
  if (sobre) { const x = wx(sobre.u, sobre.z), y = hgt(sobre.z), b = Math.sin(t * 4) * .12; put(M.cubo.D, x, y + 1.3 + b, sobre.z, t * 2, 0, .1, .9, .65, .16, .62, .46, .24); put(M.luz.D, x, y + 1.3 + b, sobre.z, t * 2, 0, .1, .5, .12, .18, .8, .06, .04); sp(x, y + 1.3, sobre.z, 2, 4, 4, 0, 8, 1.6, 1.1, .3, .8); sp(x, y + .08, sobre.z, 3, 5, 5, t * 2, 13, 2, 1.4, .3, .9); for (let i = 0; i < 3; i++) sp(x, y + 9, sobre.z, 5, 1.6 - i * .4, 18, 0, 8, 1.2, .85, .25, .35); }
  dibRayos();
  const i0 = Math.floor(pl.z / TR); for (let i = i0; i < i0 + 4; i++) { const q = tramos.get(i); if (!q || !q.fue) continue; const [u, z] = q.fue, x = wx(u, z), y = hgt(z); for (let j = 0; j < 4; j++) { const f = (t * .9 + j * .25) % 1; sp(x + Math.sin(j * 4 + t * 3) * .4, y + 1 + f * 2.2, z, 2, 2.4 - f * 1.4, 2.8 - f, j, 9, 1.8, 1.2, .8, 1 - f); sp(x + f * 1.5, y + 3 + f * 8, z, 1, 2 + f * 5, 2 + f * 5, j + t * .3, 7, .07, .06, .07, .6 * (1 - f)); } luces.push({ x, y: y + 2, z, f: 24 + 6 * Math.sin(t * 17 + i), r: 1.4, g: .6, b: .2, v: .001, m: .001 }); }
  for (const q of gente) PIE.civil(q.k, wx(q.u, q.z), hgt(q.z) + .06, q.z, (q.v > 0 ? 0 : Math.PI) + dyaw(q.z), q.c, 1);
}
function rocas(dt) {
  for (const o of roc) { if (o.t > 0) { o.t -= dt; if (o.t <= 0) { const x = wx(o.u, o.z); for (let i = 0; i < 8; i++) polvo(x + rnd(-1.5, 1.5), hgt(o.z), o.z + rnd(-1.5, 1.5), 0, 2, .6); SON.choque(.5); sac = Math.max(sac, .45); } } else if (o.vx) { o.u += o.vx * dt; o.z += pl.v * .7 * dt; o.a += 9 * dt; }
    if (o.t < .12 && !o.h && Math.abs(o.u - pl.u) < .8 + o.s * .85 && Math.abs(o.z - pl.z) < 2.3 + o.s && modo === 'juego') { o.h = 1; o.vx = (Math.sign(o.u - pl.u) || 1) * 9; dano(pl.turbo ? 5 : 8); pl.v *= .72; sac = 1.2; SON.choque(1); const p = local(0, .8, 2.4); chispas(p[0], p[1], p[2], 14, pl.v * .6); popup('¡CUIDADO CON LAS ROCAS!'); } }
  roc = roc.filter(o => o.z > pl.z - 20);
}
function guion3(dt) {
  if (fase === 6) { const q = [[690, 'PRIMER CONTROL'], [485, 'SEGUNDO CONTROL'], [285, 'ÚLTIMO CONTROL'], [120, '¡ROMPE LA BARRERA!']][st.ctl || 0]; if (q && pl.z > LARGO - q[0]) { st.ctl = (st.ctl || 0) + 1; aviso(q[1]); if (st.ctl > 1) { pl.hp = Math.min(100, pl.hp + 15); pl.en = Math.min(100, pl.en + 40); popup('CONTROL SUPERADO: PHANTOM +15'); } } }
  for (const [z, a, b] of PUAS) if (pl.z + 2 > z && pl.z + 2 - pl.v * dt <= z && pl.u > a - .9 && pl.u < b + .9 && fase === 6) { pl.v *= .5; dano(9); popup('¡MIGUELITOS!'); SON.choque(.9); sac = 1; for (const l of [-.9, .9]) { const p = local(l, .2, 1.5); chispas(p[0], p[1], p[2], 14, pl.v); } }
  relo -= dt; if (relo <= 0) { relo = 0; modo = 'muerto'; $('mT').textContent = 'Activaron el vertimiento'; ver('muerto'); return; }
  if (fase > 0 && ft > 7 && (st.rf = (st.rf || 0) + dt) > 6.5 && pl.z < LARGO - 1200) { st.rf = 0; if (dro.filter(d => !d.c).length < (fase > 3 ? 2 : 1)) dronf(rnd(8, 13), rnd(-4, 4)); else if (fase > 1 && ene.filter(e => !e.w && !e.fija).length < 2) { camioneta(rnd(-4, 4), pl.z - 28, rnd(12, 30)); if (fase > 3) ene[ene.length - 1].bl = Math.random() < .5; } }
  if (fase < 6 && pl.z > ET[fase + 1]) paso3(fase + 1); $('meta').textContent = 'Vertimiento en ' + Math.floor(relo / 60) + ':' + String(Math.floor(relo % 60)).padStart(2, '0'); $('meta').classList.toggle('ur', relo < 30);
  if (pl.z > LARGO - 2.6 && !cT) cruzar();
}
function cruzar() { // rompe la barrera y entra a la faena
  modo = 'cruce'; cT = .001; const z = LARGO; for (let i = 0; i < 20; i++) deb.push({ x: wx(-6 + i * .62, z), y: hgt(z) + 1.05, z, vx: rnd(-6, 6), vy: rnd(2, 8), vz: pl.v * rnd(.5, 1.1), a: rnd(6), b: rnd(6), va: rnd(-9, 9), vb: rnd(-9, 9), s: [rnd(.4, 1), .12, .1], v: 3, ro: i % 2 }); chispas(wx(pl.u, z), hgt(z) + 1, z, 26, pl.v * .6); SON.choque(1); sac = .9; lento = .35; for (const d of dro) d.on = false; $('dial').hidden = true; dialogo = []; dlT = 0; document.body.classList.add('cine'); decir('Riley', 'Ya estoy adentro, papá.', 3.4, 1.4);
}
function llegada() {
  { modo = 'final'; $('rL').innerHTML = [['Drones derribados', st.dro], ['Camionetas destruidas', st.cam], ['Agentes atropellados', st.age], ['Tiempo', Math.floor(st.t / 60) + ':' + String(Math.floor(st.t % 60)).padStart(2, '0')], ['Vida del PHANTOM', Math.ceil(pl.hp) + ' %']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join(''); $('gT').textContent = 'Entraste a Los Bronces'; $('gX').textContent = 'Riley cruzó la entrada. Del otro lado hay algo peor que los guardias.'; $('bG').textContent = 'Misión 4'; ver('ganaste'); }
}
function simDrones(dt) {
  const fuera = cT > 0 || (fase === 6 && pl.z > LARGO - 215); if (fuera) { if (heli && !heli.caida) { heli.ata = false; heli.sube = (heli.sube || 0) + dt; heli.y += heli.sube * 9 * dt; heli.z += heli.sube * 14 * dt; if (heli.sube > 4) heli = null; } for (const d of dro) { d.on = false; d.ti = 9; d.sube = (d.sube || 0) + dt; d.y += d.sube * 11 * dt; d.u += (d.u < 0 ? -1 : 1) * d.sube * 9 * dt; if (d.sube > 3.5) d.fin = 1; } for (const e of ene) if (!e.w && !e.fija) e.dz = -60; }
  if (modo === 'cruce') { cT += dt; if (cT > 6.4) llegada(); }
  verde = Math.max(0, verde - dt * .7); const vivo = modo === 'juego'; for (const d of dro) {
    const X = wx(d.u, d.z), dz = d.z - pl.z; if (d.c) { d.c += dt; d.y -= (2 + d.c * 14) * dt; d.z += pl.v * .8 * dt; d.rol += 7 * dt; if (Math.random() < dt * 40) pa(X, d.y, d.z, 0, 2, pl.v * .5, 1, .9, 2, 7, .1, .12, .1, .6); if (d.y < hgt(d.z) + .3) { explo(X, hgt(d.z) + .3, d.z, pl.v * .4, .7); d.fin = 1; } continue; }
    d.z += (vivo ? pl.v : 0) * dt + (d.dz - dz) * 1.5 * dt; d.y += (hgt(d.z) + 5 + Math.sin(t * 1.7 + d.fa) * .35 + (d.dz - 8) * .12 - d.y) * 1.8 * dt; let q = cl((pl.u + (d.dz - 9) * .25 * Math.sin(t * .8 + d.fa) - d.u) * 1.6, -1, 1) * (d.on ? 3.1 : 5); for (const o of dro) if (o !== d && !o.c && Math.abs(o.u - d.u) < 2.6 && Math.abs(o.z - d.z) < 3) q += Math.sign(d.u - o.u || 1) * 3; d.lat += (q - d.lat) * 3 * dt; d.u = d.sube ? d.u : cl(d.u + d.lat * dt, -5.8, 5.8); d.rol = -d.lat * .05;
    d.ti -= dt; if (d.ti < 0) { d.on = !d.on && dz < 30; d.ti = d.on ? rnd(2.2, 3.2) : rnd(1.5, 2.8); if (d.on) SON.fumiga(); }
    if (d.on) { for (let i = 0; i < 3; i++) { const k = Math.random(); pa(X + rnd(-.1, .1), d.y - .5, d.z, rnd(-1.7, 1.7), -rnd(6, 10), pl.v - rnd(6, 11), rnd(.55, .85), .25, rnd(1.6, 2.8), 7, .30 + k * .2, 1.25, .10, .42); } pa(X, d.y - .5, d.z, rnd(-1.6, 1.6), -rnd(6, 10), pl.v - rnd(5, 10), .7, rnd(.07, .16), 0, 8, .8, 3.2, .4, 1, 2, 3); luz(X, d.y - 2.6, d.z - 2, 5, .25, 1.2, .15, .02);
      if (vivo && dz < 16 && dz > 0 && Math.abs(d.u - pl.u) < 1.65) { const f = 6.2 * dt; pl.hp -= f; verde = Math.min(1, verde + dt * 2.6); if (Math.random() < dt * 14) { const p = local(rnd(-.9, .9), rnd(.8, 1.3), rnd(-2, 1.5)); pa(p[0], p[1], p[2], rnd(-3, 3), rnd(1, 4), pl.v - rnd(2, 8), .5, rnd(.2, .5), 1.6, 7, .35, 1.3, .12, .6); } if (pl.hp <= 0) { pl.hp = 0; morir(); } } }
    if (d.hp < 60 && Math.random() < dt * 18) pa(X, d.y, d.z, 0, 1, pl.v * .8, .7, .5, 1.6, 7, .1, .1, .1, .5);
  } dro = dro.filter(d => !d.fin && d.z > pl.z - 40);
}
function paso(f) {
  fase = f; ft = 0; punto = { f, z: pl.z, mis: pl.mis, med: pl.med, hw };
  if (f === 0) { objetivo('El legado de Carter', ['Prueba el PHANTOM X-01']); decir('Riley', 'A ver qué sabes hacer, preciosura.', 3.4, 1.2); }
  if (f === 1) { aviso('¡EMBOSCADA!'); helic(); for (let i = 0; i < 3; i++) camioneta([-3.4, 3.4, 0][i], pl.z - 26 - i * 13, 15 + i * 11); objetivo('Emboscada en el campo', ['Escapa de los agentes', 'Protege el auto (X-01)', 'Destruye las camionetas']); decir('Riley', '¿Visitas? Yo no invité a nadie.', 3); decir('Riley', 'Papá le puso ametralladoras. Obvio que le puso ametralladoras.', 3.6); }
  if (f === 2) { aviso('BARRICADA ADELANTE'); const z = pl.z + 330; for (const [a, b] of [[-4.2, 0], [4.3, 5]]) parada(a, z + b); for (let i = 0; i < 9; i++) agente(rnd(-5, 5), z - 16 + rnd(-13, 9)); for (let i = 0; i < 4; i++) agente(rnd(-5, 5), z + 60 + i * 5); objetivo('Emboscada en el campo', ['Atraviesa la barricada', 'Protege el auto (X-01)']); decir('Riley', 'Mala idea pararse en mi camino.', 3); }
  if (f === 3) { aviso('HELICÓPTERO ATACANDO'); if (!heli) helic(); heli.ata = true; camioneta(3.4, pl.z - 26, 20); camioneta(-3.4, pl.z - 40, 32); objetivo('Emboscada en el campo', ['Esquiva los cohetes', 'Derriba el helicóptero', 'Protege el auto (X-01)']); decir('Riley', 'Al de arriba le reservo un misil.', 3); }
  if (f === 4) { objetivo('Protocolo Carter', ['Señal desconocida…']); pl.en = 100; pl.mis = Math.max(pl.mis, 3); }
  if (f === 5) { hw = pl.z + 2700; t0 = null; for (const k of [...tramos.keys()]) if ((k + 1) * TR > pl.z + 380) tramos.delete(k); objetivo('Protocolo Carter', ['Activa el turbo y escapa', 'Toma la carretera a Santiago']); aviso('¡ACTIVA EL TURBO!'); for (let i = 0; i < 3; i++) camioneta([-3.4, 3.4, 0][i], pl.z - 24 - i * 12, 18 + i * 12); const z = pl.z + 640; parada(-4.4, z); parada(0, z + 9); parada(4.4, z); for (let i = 0; i < 7; i++) agente(rnd(-5, 5), z - 14 + rnd(-10, 4)); for (let i = 0; i < 6; i++) agente(rnd(-5, 5), z + 330 + i * 5); { const y = pl.z + 1750; parada(-2.2, y); parada(2.6, y + 8); for (let i = 0; i < 8; i++) agente(rnd(-5, 5), y - 16 + rnd(-10, 6)); } decir('Riley', '¿Los Bronces? ¿Qué hiciste ahí, papá?', 3.4); }
}
function camioneta(u, z, dz) { ene.push({ u, z, v: pl.v + 8, lat: 0, hp: 320, dz, tu: rnd(-4, 4), ct: rnd(2), ti: rnd(1.5, 3), raf: 0, inv: 0, luz: 0, yaw: 0, rol: 0, hu: 0, rueda: 0 }); }
function parada(u, z) { ene.push({ u, z, v: 0, lat: 0, hp: 90, fija: true, ti: 9, raf: 0, inv: 0, luz: 0, yaw: rnd(1.2, 1.9) * (u > 0 ? -1 : 1), rol: 0, hu: 0, rueda: 0 }); }
function agente(u, z) { age.push({ u, z, hp: 22, ti: rnd(.5, 2), luz: 0, vol: null }); }
function helic() { heli = { u: 30, z: pl.z + 150, y: 34, hp: 620, ti: 3.5, ata: false, yaw: 3, rol: 0, caida: 0, luz: 0 }; }

// ---------- efectos
function pa(x, y, z, vx, vy, vz, vida, tam, cre, cell, r, g, b, a, modoS = 1, gr = 0, rot = rnd(6), vr = 0) { if (pe.length < 760) pe.push({ x, y, z, vx, vy, vz, v: vida, m: vida, t: tam, c: cre, cell, r, g, b, a, q: modoS, gr, rot, vr }); }
function chispas(x, y, z, n, vz = 0) { for (let i = 0; i < n; i++) pa(x, y, z, rnd(-7, 7), rnd(1, 8), vz + rnd(-8, 5), rnd(.25, .7), rnd(.10, .22), 0, 8, 6, 2.4, .7, 1, 2, 14); }
function polvo(x, y, z, vz, k = 1, a = .30) { if (mon()) { pa(x + rnd(-.3, .3), y + .15, z, rnd(-1.6, 1.6), rnd(1, 2.6), vz, rnd(.35, .7), rnd(.4, .8) * k, 2.6 * k, 7, .62, .68, .78, a * .8, 1, 4); return; } pa(x + rnd(-.3, .3), y + .25, z, rnd(-1, 1), rnd(.4, 1.6), vz, rnd(.7, 1.3), rnd(.8, 1.3) * k, 3.2 * k, 7, .42, .29, .22, a, 1, 0, rnd(6), rnd(-1, 1)); }
function escombro(x, y, z, vz, n) { for (let i = 0; i < n && deb.length < 90; i++) { const s = rnd(.12, .5); deb.push({ x, y, z, vx: rnd(-9, 9), vy: rnd(3, 13), vz: vz + rnd(-8, 9), a: rnd(6), b: rnd(6), va: rnd(-12, 12), vb: rnd(-12, 12), s: [s, s * rnd(.2, .7), s * rnd(.5, 1.6)], v: rnd(1.4, 2.8) }); } }
function luz(x, y, z, f, r, g, b, d) { luces.push({ x, y, z, f, r, g, b, v: d, m: d }); }
function explo(x, y, z, vz = 0, k = 1) {
  for (let i = 0; i < 16 * k; i++) pa(x + rnd(-1, 1), y + rnd(1.2), z + rnd(-1, 1), rnd(-6, 6), rnd(1, 9), vz + rnd(-6, 6), rnd(.35, .85), rnd(1.6, 3) * k, 5, 9, 2.2, 1.6, 1.2, .95, 2, 0, rnd(6), rnd(-3, 3));
  for (let i = 0; i < 12 * k; i++) pa(x + rnd(-1.2, 1.2), y + rnd(1.5), z + rnd(-1, 1), rnd(-3, 3), rnd(2, 6), vz * .5 + rnd(-3, 3), rnd(1.2, 2.4), rnd(1.5, 3) * k, 4, 7, .10, .085, .09, .75, 1, 0, rnd(6), rnd(-1, 1));
  pa(x, y + .8, z, 0, 0, vz, .16, 15 * k, 10, 8, 4, 2.6, 1.4, 1, 2); chispas(x, y + .5, z, 22, vz); luz(x, y + 2, z, 90 * k, 1.6, .75, .28, .8); escombro(x, y + .8, z, vz, 11 * k); const d = Math.abs(z - pl.z); sac = Math.max(sac, 1.3 * k / (1 + d * .035)); SON.explo(1 / (1 + d * .012));
}
const aire = o => o === heli || o.dr;
function volcar(e, vx, vy, vz) { if (e.w) return; e.w = { x: wx(e.u, e.z), y: hgt(e.z), vx, vy, vz, r: e.rol, p: 0, vr: (vx > 0 ? -1 : 1) * rnd(3.5, 7), vp: rnd(-1.5, 1.5), vy2: rnd(-1.2, 1.2), n: 0, t: 0 }; e.yw = dyaw(e.z) + e.yaw; explo(e.w.x, e.w.y + .8, e.z, vz * .8); st.cam++; pl.hp = Math.min(100, pl.hp + 9); pl.en = Math.min(100, pl.en + 22); if (st.cam % 3 === 0) pl.mis = Math.min(5, pl.mis + 1); popup(e.au ? '¡CAMINO ABIERTO!' : e.fija ? '¡CAMIONETA DESTROZADA!' : ['¡CAMIONETA ELIMINADA!', '¡CHOQUE ESPECTACULAR!', '¡FUERA DEL CAMINO!'][st.cam % 3]); }
function dano(d) { if (modo !== 'juego' || pl.inv > 0) return; pl.hp -= d; fogo = Math.min(.6, fogo + d * .05); if (pl.hp <= 0) { pl.hp = 0; morir(); } }
function morir() { modo = 'muerto'; st.muertes++; explo(wx(pl.u, pl.z), hgt(pl.z) + .8, pl.z, pl.v * .3, 1.3); lento = .35; setTimeout(() => { if (modo === 'muerto') { $('mT').textContent = st.tx || 'Destruyeron el PHANTOM'; ver('muerto'); } }, 1900); }

// ---------- cabina en primera persona
const CB = { on: false, listo: 0, a: 0, sc: 1, ox: 0, oy: 0, hor: .31, tx: '', tt: 0, n: 0 }; try { CB.on = localStorage.getItem('bronces-cabina') === 'si'; if (localStorage.getItem('bronces-cabina') === null) $('bCam').classList.add('nue'); } catch (_) { }
for (const [i, f] of [['cabT', 'cabina'], ['cabM', 'manubrio']]) { $(i).onload = () => { CB.listo++; }; $(i).src = 'arte/' + f + '.webp'; }
function cli0(id, f) { $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); f(); }); }
const enCab = () => CB.on && CB.listo > 1 && !pie_() && (modo === 'juego' || modo === 'pausa') && intro <= 0 && !cT;
function camara() { if (modo !== 'juego' || pie_()) return; CB.on = !CB.on; $('bCam').classList.remove('nue'); try { localStorage.setItem('bronces-cabina', CB.on ? 'si' : 'no'); } catch (_) { } SON.boton(); }
function tamCab() { const s = CB.sc = Math.max(W / 1672, H / 941); CB.ox = (W - 1672 * s) / 2; CB.oy = (H - 941 * s) * .52; CB.hor = (290 * s + CB.oy) / H; }
// boton, x, y, radio sobre la foto de la cabina; todos giran con el manubrio
const BOT = [['bF', 552, 776, 58], ['bM', 684, 738, 43], ['bT', 1060, 778, 58], ['bR', 930, 738, 43], ['bI', 392, 620, 55], ['bD', 1222, 668, 55]];
function mueveCab(dt) {
  if (CB.w !== W || CB.h !== H) { CB.w = W; CB.h = H; tamCab(); for (const [id, , , q] of BOT) $(id).style.setProperty('--d', Math.max(40, q * 2 * CB.sc) + 'px'); const k = $('bK').style; k.setProperty('--dw', 172 * CB.sc + 'px'); k.setProperty('--dh', 40 * CB.sc + 'px'); k.setProperty('--d', 40 * CB.sc + 'px'); }
  CB.a += (cl(pl.lat / 13.5, -1, 1) * 10.5 - CB.a) * Math.min(1, 14 * dt); CB.tt -= dt; const v = sac * 3.2 + (pl.turbo ? 1.1 : 0) + pl.v / 46 * .25, dx = CB.ox + rnd(-v, v) * .5, dy = CB.oy + rnd(-v, v), s = CB.sc, r = CB.a / 57.296, c = Math.cos(r), n = Math.sin(r);
  $('cab').style.transform = `translate(${dx}px,${dy}px) scale(${s})`; $('cabM').style.transform = `rotate(${CB.a}deg)`;
  for (const [id, x, y] of BOT) { const X = 806 + (x - 806) * c - (y - 815) * n, Y = 815 + (x - 806) * n + (y - 815) * c; $(id).style.setProperty('--tr', `translate(${dx + X * s}px,${dy + Y * s}px) translate(-50%,-50%) rotate(${CB.a}deg)`); }
  $('bK').style.setProperty('--tr', `translate(${dx + 1492 * s}px,${dy + 714 * s}px)`);
  const e = (id, k) => $(id).classList.toggle('enc', !!k); e('bF', ap('fuego')); e('bT', pl.turbo); e('bR', ap('freno')); e('bI', CB.a < -4); e('bD', CB.a > 4); if (CB.n++ % 2 === 0) reloj_();
}
const cr = $('cabR').getContext('2d');
function reloj_() { // agujas, velocidad y pantalla del PHANTOM
  const x = cr, F = '"Barlow Condensed","Arial Narrow",sans-serif'; x.setTransform(1, 0, 0, 1, -560, -495); x.clearRect(560, 495, 1112, 275);
  const ag = (cx, cy, r, k) => { const a = (150 + 240 * cl(k, 0, 1.02)) / 57.296, c = Math.cos(a), s = Math.sin(a); x.strokeStyle = '#ff2e1c'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - c * 13, cy - s * 13); x.lineTo(cx + c * (r - 20), cy + s * (r - 20)); x.stroke(); x.fillStyle = '#2a2525'; x.strokeStyle = '#6a6060'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, 9, 0, 6.3); x.fill(); x.stroke(); };
  const k = Math.round(pl.v * 3.6), m = pl.v < 2 ? 0 : pl.v / 11.5 % 1; CB.rpm = (CB.rpm || 1) + ((pl.v < 2 ? .9 : 2.6 + m * 3.6 + (pl.turbo ? 1.5 : 0)) - (CB.rpm || 1)) * .25;
  ag(636, 627, 73, pl.en / 100); ag(805, 592, 94, CB.rpm / 8 + Math.sin(t * 40) * .004); ag(1146, 562, 46, .35 + k / 700); ag(987, 628, 85, k / 300); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = '700 36px ' + F; x.fillText(k, 987, 671);
  // pantalla
  const men = CB.tt > 0 && CB.tx, oj = $('oL').querySelector('div:not(.ok)'), ti = men ? CB.tx : $('meta').textContent || (oj ? oj.textContent : 'PHANTOM X-01'); if (men) { x.fillStyle = '#a3171a'; x.fillRect(1296, 548, 376, 46); } x.fillStyle = men ? '#fff' : '#f0b429'; x.font = '700 32px ' + F; x.fillText(ti, 1484, 573, 356);
  x.save(); x.beginPath(); x.rect(1306, 600, 176, 154); x.clip(); x.fillStyle = '#1d1f16'; x.fillRect(1306, 600, 176, 154); x.drawImage($('mapa'), 1294, 582, 200, 200); x.restore(); x.strokeStyle = '#5a6268'; x.lineWidth = 1.5; x.strokeRect(1306, 600, 176, 154);
  const li = mision === 3 ? $('disK').textContent : $('sitio').hidden ? '' : $('sitio').lastChild.textContent; if (li) { x.fillStyle = '#000a'; x.fillRect(1306, 728, 176, 26); x.fillStyle = '#fff'; x.font = '600 22px ' + F; x.fillText(li, 1394, 742); }
  x.textAlign = 'left'; const ba = (y, n, v, c) => { x.fillStyle = '#e6e8ea'; x.font = '600 21px ' + F; x.fillText(n, 1492, y); x.fillStyle = '#2a2e34'; x.fillRect(1492, y + 13, 172, 10); x.fillStyle = c; x.fillRect(1492, y + 13, 172 * cl(v, 0, 1), 10); }; ba(612, 'BLINDAJE', pl.hp / 100, pl.hp < 30 ? (t * 4 % 1 < .5 ? '#ff3a2a' : '#7a1710') : '#5bd12f'); ba(652, 'TURBO', pl.en / 100, '#46a8ff');
  x.fillStyle = '#e6e8ea'; x.font = '600 21px ' + F; x.fillText('MISILES', 1492, 694, 74); for (let i = 0; i < 5; i++) { x.fillStyle = i < pl.mis ? '#ff5a3c' : '#33373d'; x.fillRect(1574 + i * 18, 684, 12, 18); }
}

// ---------- textos
function objetivo(tt, l, ok = 0) { $('oT').textContent = tt; $('oL').innerHTML = ''; for (const x of l) { const d = document.createElement('div'); d.textContent = x; if (ok-- > 0) d.className = 'ok'; $('oL').append(d); } }
function aviso(x) { CB.tx = x; CB.tt = 3; const a = $('aviso'); a.textContent = x; a.classList.remove('v'); void a.offsetWidth; a.classList.add('v'); SON.alarma(); }
function popup(x) { CB.tx = x; CB.tt = 1.8; const a = $('pop'); a.textContent = x; a.classList.remove('v'); void a.offsetWidth; a.classList.add('v'); }
function decir(n, x, d, esp = 0) { dialogo.push({ n, x, d, esp }); }
function hablar(dt) { if (dlT > 0) { dlT -= dt; if (dlT <= 0) $('dial').hidden = true; return; } const d = dialogo[0]; if (!d) return; if ((d.esp -= dt) > 0) return; dialogo.shift(); $('dN').textContent = d.n === 'Richard Carter' ? 'Richard Carter (archivo)' : d.n; $('dF').hidden = d.n !== 'Richard Carter' && !(mision === 8 && d.n === 'Richard') && d.n !== 'Máximo Alder'; if (!$('dF').hidden) $('dF').src = d.n === 'Máximo Alder' ? 'arte/alder.jpg' : mision === 8 ? 'arte/richard2.jpg' : 'arte/richard.jpg'; $('dX').textContent = d.x; $('dial').hidden = false; dlT = Math.max(d.d, VOZ.di(d.x) + .25); }

// ---------- controles: tactil, teclado, control remoto y joystick
const tc = {}, bo = {}; let gp = {}, gpA = {};
for (const [id, k] of [['bI', 'izq'], ['bD', 'der'], ['bF', 'fuego'], ['bM', 'misil'], ['bT', 'turbo'], ['bR', 'freno']]) { const b = $(id), on = e => { e.preventDefault(); if (!bo[k] || bo[k] === 2) { bo[k] = 1; if (k === 'misil') lanzar(); } b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) { } }, off = () => { if (k === 'fuego' && bo[k] && lado === 'izquierda') { clearTimeout(b.fin); bo[k] = 2; b.fin = setTimeout(() => { if (bo[k] === 2) bo[k] = 0; }, 1000); } else if (bo[k] !== 2) bo[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', on); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, off); b.addEventListener('contextmenu', e => e.preventDefault()); }
const TE = { ArrowLeft: 'izq', a: 'izq', ArrowRight: 'der', d: 'der', ArrowUp: 'turbo', w: 'turbo', Shift: 'turbo', ArrowDown: 'freno', s: 'freno', ' ': 'fuego', Enter: 'fuego', j: 'fuego' };
addEventListener('keydown', e => { if (pie_() && modo === 'juego') { if (/^(Escape|p|GoBack|BrowserBack)$/i.test(e.key)) pausa(); else { document.body.classList.add('sinT'); PIE.tecla(e, true); } return; } const k = TE[e.key] || TE[e.key.toLowerCase()]; if (modo === 'juego') { if (k) { tc[k] = 1; e.preventDefault(); document.body.classList.add('sinT'); } else if (/^[mk]$/i.test(e.key)) lanzar(); else if (/^h$/i.test(e.key)) curar(); else if (/^[vc]$/i.test(e.key) && !e.repeat) camara(); else if (/^(Escape|p|GoBack|BrowserBack)$/i.test(e.key)) pausa(); } else if (e.key === 'Escape' && modo === 'pausa') seguir(); });
addEventListener('keyup', e => { if (pie_()) PIE.tecla(e, false); const k = TE[e.key] || TE[e.key.toLowerCase()]; if (k) tc[k] = 0; });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') document.body.classList.remove('sinT'); });
addEventListener('blur', () => { PIE.suelta(); for (const k in tc) tc[k] = 0; if (modo === 'juego') pausa(); });
let navK = '0,0', joyTV = null;
// app de Android TV: la app avisa aqui las teclas del control remoto y el joystick
window.tvJoy = (ax, bt) => { joyTV = ax ? { connected: true, axes: ax, buttons: bt.map(v => ({ pressed: v > .3, value: v })) } : null; if (joyTV) document.body.classList.add('sinT'); };
window.tvTecla = (k, baja, rep) => {
  const manda = (q, ab) => dispatchEvent(new KeyboardEvent(ab ? 'keydown' : 'keyup', { key: q, repeat: !!rep, cancelable: true })), J = modo === 'juego';
  if (k === 'Escape') { if (!baja || rep) return; if (J || modo === 'pausa') manda('Escape', true); else if (modo === 'video') trasV(); else if (modo === 'llamada') { modo = 'menu'; ver('menu'); } else if (modo === 'menu' && !atras() && window.TV && TV.salir) TV.salir(); return; }
  if (k === 'MediaPlayPause') { if (baja && !rep) { if (J) manda('p', true); else if (modo === 'pausa') seguir(); } return; }
  const d = { KeyC: ['m', 'q'], Digit1: ['m', 'q'], Digit2: ['h', 'h'], Digit3: ['v', 'c'], Digit4: ['', 'g'], Digit5: ['', 'r'] }[k]; if (d) k = d[pie_() ? 1 : 0]; if (!k || d && !J) return;
  if (k === 'Enter' && !J) { if (!baja || rep || performance.now() - verT < 450) return; const L = botones(), b = L.includes(document.activeElement) ? document.activeElement : L.find(q => q.classList.contains('pri')) || L[0]; if (b) b.click(); return; }
  manda(k, baja);
};
function mando() {
  const g = joyTV || [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(x => x && x.connected && x.buttons.length > 3); const p = i => g && g.buttons[i] && g.buttons[i].value > .3; gpA = gp; gp = {}; if (pie_()) PIE.mando(g); if (!g) return;
  const ax = g.axes[0] || 0; gp = { x: Math.abs(ax) > .16 ? ax : (p(14) ? -1 : 0) + (p(15) ? 1 : 0), fuego: p(0) || p(7), misil: p(1) || p(3), turbo: p(2) || p(5), freno: p(6) || p(4) || p(13), cura: p(12), cam: p(8) || p(10) || p(11), ini: p(9), ok: p(0) }; const ya = k => gp[k] && !gpA[k];
  if (gp.x || gp.ok) document.body.classList.add('sinT'); if (modo === 'juego') { if (pie_()) { if (ya('ini')) pausa(); return; } if (ya('misil')) lanzar(); if (ya('cura')) curar(); if (ya('cam')) camara(); if (ya('ini')) pausa(); } else if (ya('ok') || ya('ini')) { const L = botones(), b = L.includes(document.activeElement) ? document.activeElement : L.find(q => q.classList.contains('pri')); if (b && performance.now() - verT > 450) b.click(); } else if (ya('misil')) atras(); if (modo !== 'juego') { const y = g.axes[1] || 0, dx = gp.x > .5 ? 1 : gp.x < -.5 ? -1 : 0, dy = y > .5 || p(13) ? 1 : y < -.5 || p(12) ? -1 : 0, k = dx + ',' + dy; if (k !== navK) { navK = k; if (dy) mueve(0, dy); else if (dx) mueve(dx, 0); } } else navK = '0,0';
}
const ap = k => !!(bo[k] || tc[k] || gp[k]);

// ---------- armas
function blanco(lar = 125) { let m = null, md = 1e9; const v = (o, x, y, z, k) => { const dz = z - pl.z, dx = x - wx(pl.u, pl.z) - Math.tan(dyaw(pl.z)) * dz * .6; if (dz < (o.dr ? 3 : 5) || dz > lar || Math.abs(dx) / dz > (o.dr ? .7 : .42)) return; const d = dz + Math.abs(dx) * 2.5; if (d * k < md) { md = d * k; m = { o, x, y, z, dz }; } }; for (const e of ene) if (!e.w) v(e, wx(e.u, e.z), hgt(e.z) + 1.1, e.z, 1); for (const a of age) if (!a.vol) v(a, wx(a.u, a.z), hgt(a.z) + 1.1 + (a.alt || 0), a.z, a.alt ? 1.1 : 1.25); for (const d of dro) if (!d.c) v(d, wx(d.u, d.z), d.y, d.z, .75); if (heli && !heli.caida) v(heli, wx(heli.u, heli.z), heli.y, heli.z, heli.ata ? .8 : 2.2); return m; }
function local(lx, ly, lz) { const g = yawP(), c = Math.cos(g), s = Math.sin(g); return [wx(pl.u, pl.z) + lx * c + lz * s, hgt(pl.z) + ly, pl.z - lx * s + lz * c]; }
const yawP = () => dyaw(pl.z) + Math.atan2(pl.lat, Math.max(14, pl.v)) * .8;
const traz = [];
function trazo(a, b, ene_) { traz.push({ a, b, t: 0, d: Math.max(.05, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 300), e: ene_ }); }
function disparar(dt) {
  pl.g -= dt; if (!ap('fuego') || pl.g > 0) return; pl.g = .068; pl.lado *= -1; const cb = enCab(), p = cb ? local(pl.lado < 0 ? -.66 : 1.42, 1.0, 2.75) : local(1.02 * pl.lado, 1.05, .45), b = blanco(); pl.luz = .05; SON.tiro(); sac = Math.max(sac, cb ? .05 : .10);
  pa(p[0], p[1], p[2], 0, 0, pl.v, .045, rnd(.9, 1.4) * (cb ? .42 : 1), 0, 10, 3, 2.2, 1.3, 1, 2); luz(p[0], p[1] + .3, p[2], 10, 1.5, .8, .35, .06); pa(p[0], p[1], p[2] - .7, pl.lado * rnd(2, 4), rnd(1, 3), pl.v - 2, .5, .07, 0, 8, 3, 2, .6, 1, 2, 9);
  let q; if (b && Math.random() < .84) { q = [b.x + rnd(-.6, .6), b.y + rnd(-.5, .5), b.z]; b.o.hp -= b.o === heli ? 5 : 9; if (Math.random() < .5) SON.impacto(); chispas(q[0], q[1], q[2] - (aire(b.o) ? 0 : 2.3), 2, pl.v * .6); if (b.o.hp <= 0) baja(b.o); } else { const g = yawP() + rnd(-.03, .03), d = rnd(70, 110); q = [p[0] + Math.sin(g) * d, p[1] - rnd(.2, 1), p[2] + Math.cos(g) * d]; polvo(q[0], hgt(q[2]), q[2], 0, .8, .4); } trazo(p, q);
}
function baja(o) { if (o.dr) { if (!o.c) { o.c = .01; st.dro++; explo(wx(o.u, o.z), o.y, o.z, pl.v, .5); popup('¡DRON DERRIBADO!'); pl.en = Math.min(100, pl.en + 15); pl.hp = Math.min(100, pl.hp + 5); if (st.dro % 3 === 0) pl.mis = Math.min(5, pl.mis + 1); } return; } if (o === heli) { if (!heli.caida) { heli.caida = .01; explo(wx(heli.u, heli.z), heli.y, heli.z, pl.v); popup('¡HELICÓPTERO DERRIBADO!'); } } else if (age.includes(o)) { if (!o.vol) { o.vol = { vx: rnd(-1, 1), vy: 2, vz: o.alt ? -4 : 3, a: 0, va: -4 }; o.y = o.alt || 0; if (o.alt) popup('¡TIRADOR ELIMINADO!'); st.age++; } } else volcar(o, o.lat + rnd(-6, 6), rnd(6, 10), o.v * .8); }
function curar() { if (modo !== 'juego' || mision !== 1 && !mon() || !(pl.med > 0) || pl.hp >= 100 || pl.hp <= 0) return; pl.med--; pl.hp = Math.min(100, pl.hp + 45); SON.bien(); popup('BOTIQUÍN: PHANTOM +45'); }
$('bK').addEventListener('pointerdown', e => { e.preventDefault(); curar(); }); cli0('bCam', () => camara());
function lanzar() { if (modo !== 'juego' || pl.mis <= 0 || pl.rm > 0) return; pl.mis--; pl.rm = .7; const p = local(0, 1.55, .5), b = blanco(190); mis.push({ x: p[0], y: p[1], z: p[2], vx: Math.sin(yawP()) * 60, vy: 2, vz: pl.v + 55, o: b && b.o, t: 0 }); SON.misil(); sac = Math.max(sac, .4); }

// ---------- simulacion
function sim(dt) {
  t += dt; ft += dt; fogo = Math.max(0, fogo - dt * 1.6); const vivo = modo === 'juego'; if (vivo) st.t += dt;
  // auto
  const dir = vivo ? cl((ap('der') ? 1 : 0) - (ap('izq') ? 1 : 0) + (gp.x || 0), -1, 1) : 0, fr = vivo && ap('freno'), tq = vivo && ap('turbo') && pl.en > (pl.turbo ? 0 : 12) && !fr;
  if (tq && !pl.turbo) SON.turbo(); pl.turbo = tq; pl.en = cl(pl.en + (tq ? -21 : 8.5) * dt, 0, 100); const vm = !vivo ? (modo === 'cruce' && cT < 1.6 ? 24 : 0) : fr ? 13 : tq ? 66 : mon() && fase === 6 ? 35 : 46.5; if (modo === 'cruce') pl.u += -pl.u * .9 * dt; pl.v += (vm - pl.v) * (fr ? 2.4 : tq ? 1.5 : vivo ? .75 : 1.2) * dt;
  pl.lat += (dir * Math.min(pl.v * .42, 13.5) - pl.lat) * Math.min(1, 6.5 * dt); pl.u += pl.lat * dt; pl.z += pl.v * dt; pl.rueda += pl.v * dt / .36; pl.rol += (pl.lat * .007 - pl.rol) * 7 * dt; pl.pit += ((tq ? .022 : fr ? -.03 : 0) - pl.pit) * 5 * dt; pl.inv -= dt; pl.rm = (pl.rm || 0) - dt; pl.cerca -= dt; veloz += ((tq ? 1 : pl.v / 46 * .32) - veloz) * 4 * dt;
  if (Math.abs(pl.u) > 6.35) { const s = Math.sign(pl.u); pl.u = s * 6.35; pl.lat *= -.35; pl.v *= .97; const p = local(s * 1.05, .7, rnd(-1.5, 2)); chispas(p[0], p[1], p[2], 3, pl.v * .7); if (pl.cerca < 0) { pl.cerca = .3; SON.cerca(); dano(1.2); sac = Math.max(sac, .3); if (!mon() && pl.z < hw) for (let i = 0; i < 4; i++) deb.push({ x: p[0], y: p[1], z: p[2], vx: s * rnd(2, 7), vy: rnd(2, 6), vz: pl.v * rnd(.6, 1), a: rnd(6), b: rnd(6), va: rnd(-9, 9), vb: rnd(-9, 9), s: [.08, .12, rnd(.5, 1.6)], v: 1.6, ma: 1 }); } }
  if (Math.random() < dt * pl.v * (mon() ? 1.6 : 1.1) && (mon() || pl.z < hw)) for (const s of [-1, 1]) { const p = local(s * .8, 0, -2.3); polvo(p[0], p[1], p[2], pl.v * .35, 1, .22); }
  if (tq) for (const s of [-1, 1]) { const p = local(s * .5, .28, -2.6); pa(p[0], p[1], p[2], 0, 0, pl.v - 4, .10, rnd(.5, .9), 1, 9, .5, 1.5, 4, 1, 2); pa(p[0], p[1], p[2], 0, 0, pl.v - 9, .16, rnd(.35, .6), .5, 8, .4, 1.1, 3.6, .8, 2); }
  if (vivo) disparar(dt);
  const X = wx(pl.u, pl.z);
  // camionetas
  for (const e of ene) {
    if (e.w) { const w = e.w; w.t += dt; w.vy -= 17 * dt; w.x += w.vx * dt; w.y += w.vy * dt; e.z += w.vz * dt; w.r += w.vr * dt; w.p += w.vp * dt; e.yw += w.vy2 * dt; const u = w.x - bend(e.z), g = terr(u, e.z) + .95 * Math.abs(Math.sin(w.r)); if (w.y < g) { w.y = g; if (w.vy < -3) { chispas(w.x, g + .3, e.z, 10, w.vz * .6); for (let i = 0; i < 4; i++) polvo(w.x + rnd(-1, 1), g, e.z + rnd(-2, 2), w.vz * .3, 1.6, .4); SON.choque(.7 / (1 + Math.abs(e.z - pl.z) * .03)); } w.vy *= -.36; w.vx *= .72; w.vz *= .74; w.vr *= .66; w.vp *= .4; w.vy2 *= .6; } if (Math.random() < dt * 26) { pa(w.x + rnd(-.8, .8), w.y + 1, e.z + rnd(-1.5, 1.5), 0, rnd(2, 4), w.vz * .6, rnd(.4, .7), rnd(1, 2), 1, 9, 2, 1.4, 1, .8, 2); pa(w.x, w.y + 1.8, e.z, rnd(-1, 1), rnd(3, 5), w.vz * .4, rnd(1.2, 2.2), 1.6, 3, 7, .08, .07, .075, .6); } if (w.t < 2 && Math.abs(e.z - pl.z) < 4 && Math.abs(u - pl.u) < 2.1 && w.y < hgt(e.z) + 1.6 && e.inv <= 0) { e.inv = 1; w.vx += Math.sign(u - pl.u || 1) * 8; w.vy = 5; w.vz = pl.v * .9; dano(4); SON.choque(); sac = Math.max(sac, .7); } e.inv -= dt; continue; }
    const dz = e.z - pl.z; e.inv -= dt;
    if (e.mv && modo === 'juego') { let v = e.mv; for (const o of ene) if (o !== e && !o.w && Math.abs(o.u - e.u) < 2.4 && o.z > e.z && o.z - e.z < 14) v = o.mv ? Math.min(v, o.mv) : 0; e.v += (v - e.v) * dt * 2; e.z += e.v * dt; }
    if (!e.fija) {
      let vq = pl.v + cl((e.dz - dz) * .75, -15, 24); if (!vivo) vq = pl.v + 6; e.v += (Math.max(0, vq) - e.v) * 2.2 * dt; e.ct -= dt; if (e.ct < 0) { e.ct = rnd(1.4, 3.2); e.tu = rnd(-4.6, 4.6); if (dz > 6 && Math.random() < .3) e.dz = rnd(13, 42); if (Math.abs(dz) < 14 && Math.random() < .4) e.tu = pl.u; }
      if (e.bl && dz > 5) { e.dz = 9 + 5 * Math.sin(t * .9 + e.ti); e.tu = pl.u; e.ct = .4; }
      let tu = e.tu; if (dz > -22 && dz < 6 && e.dz > 8) { const s = Math.sign(e.u - pl.u) || 1; tu = cl(pl.u + s * 3.5, -5.4, 5.4); if (Math.abs(tu - pl.u) < 2.6) tu = pl.u - s * 3.6; } for (const o of ene) if (o !== e && !o.w && Math.abs(o.z - e.z) < 7 && Math.abs(o.u - e.u) < 2.8) tu += Math.sign(e.u - o.u || (e.dz - o.dz)) * 3;
      const lq = cl((cl(tu, -5.6, 5.6) - e.u) * 2.1, -7, 7); e.lat += (lq - e.lat) * Math.min(1, 3.2 * dt); e.u += e.lat * dt; e.yaw = Math.atan2(e.lat, Math.max(12, e.v)) * .9; e.rol += (e.lat * .012 - e.rol) * 5 * dt; e.z += e.v * dt; e.rueda += e.v * dt / .42;
      if (Math.random() < dt * 22 && (mon() || e.z < hw)) polvo(wx(e.u + rnd(-.9, .9), e.z - 2.4), hgt(e.z), e.z - 2.4, e.v * .4, 1.25, .30);
      if (Math.abs(e.u) > 6.4) { SON.cerca(); volcar(e, Math.sign(e.u) * 8, 8, e.v * .75); popup('¡FUERA DEL CAMINO!'); continue; }
    }
    // fuego enemigo
    e.ti -= dt; if (vivo && e.ti < 0 && dz > -30 && dz < 75 && !(Math.abs(dz) < 5)) { if (e.raf <= 0) e.raf = 5; e.raf--; e.ti = e.raf > 0 ? .11 : rnd(1.6, 3.4); tiroDe(wx(e.u + (e.u > pl.u ? -1 : 1) * 1.05, e.z), hgt(e.z) + 1.5, e.z + (dz > 0 ? -.3 : .8), e.v, .42, 1.25); e.luz = .05; }
    if (e.hp < 150 && Math.random() < dt * 16) pa(wx(e.u, e.z + 1.6), hgt(e.z) + 1.3, e.z + 1.6, rnd(-1, 1), rnd(1, 3), e.v * .75, rnd(.6, 1.2), .8, 2.4, 7, .10, .09, .09, .55);
    // choques contra el PHANTOM
    const du = e.u - pl.u, lx = e.mic ? 2.35 : e.au ? 2.0 : e.fija ? 2.9 : 2.03, lz = e.mic ? 8 : e.au ? 4.4 : e.fija ? 3.7 : 4.95; if (Math.abs(du) < lx && Math.abs(dz) < lz && modo !== 'muerto') {
      const px = lx - Math.abs(du), pz = lz - Math.abs(dz), s = Math.sign(du) || 1, p = local(s * .95, .8, cl(dz, -2.2, 2.4));
      if (e.fija) { st.cho++; dano(e.au ? pl.turbo ? 3 : 6 : pl.turbo ? 5 : 12); volcar(e, s * rnd(5, 9), rnd(8, 12), pl.v * .85); pl.v *= pl.turbo ? .88 : .62; sac = 1.6; SON.choque(1.2); lento = .4; pl.inv = .5; continue; }
      if (px < pz * .8 || Math.abs(dz) < 3.2) { const im = Math.abs(pl.lat - e.lat); e.u += s * px * .7; pl.u -= s * px * .3; if (e.inv <= 0) { e.inv = .32; e.hp -= 16 + im * 5 + (pl.turbo ? 30 : 0); dano(1 + im * .12); st.cho++; chispas(p[0], p[1], p[2], 16, pl.v * .8); SON.choque(.8); sac = Math.max(sac, .7); } e.lat = pl.lat + s * (5 + im * .5); e.ct = .5; e.tu = e.u + s * 3; pl.lat *= .4; }
      else { const re = pl.v - e.v, d = Math.sign(dz); e.z += d * pz * .8; if (e.inv <= 0) { e.inv = .32; const im = Math.abs(re); e.hp -= d > 0 ? 20 + im * 6 + (pl.turbo ? 170 : 0) : 15; dano(1 + im * .16); st.cho++; chispas(p[0], p[1], p[2], 18, pl.v * .8); SON.choque(); sac = Math.max(sac, .9); e.v += d * Math.max(5, im * .9); e.lat += rnd(-4, 4); if (d > 0) pl.v -= Math.min(9, im * .5); else pl.v += 3; } }
      if (e.hp <= 0) { lento = .4; volcar(e, s * rnd(5, 9) + e.lat, rnd(8, 12), pl.v * .95); }
    } else if (e.hp <= 0) baja(e);
  }
  if (mon()) simDrones(dt);
  // agentes a pie
  for (const a of age) {
    if (a.vol) { const w = a.vol; w.vy -= 16 * dt; a.y = (a.y || 0) + w.vy * dt; a.u += w.vx * dt; a.z += w.vz * dt; w.a += w.va * dt; if (a.y < 0) { a.y = 0; if (w.vy < -3) polvo(wx(a.u, a.z), hgt(a.z), a.z, 0, 1, .4); w.vy *= -.25; w.vx *= .5; w.vz *= .45; w.va *= .3; if (Math.abs(w.va) < 1) { w.va = 0; w.a += (-1.45 - w.a) * .3; } } continue; }
    const dz = a.z - pl.z, du = a.u - pl.u; if (a.zo) { a.c += dt * 5; if (dz < 70) { a.u += cl(pl.u - a.u, -1, 1) * a.vel * dt; a.z -= a.vel * dt; } } a.ti -= dt; if (!a.zo && !a.alt && dz < 26 && dz > 0 && Math.abs(du) < 2.4) a.u += (Math.sign(du) || 1) * 2.0 * dt; if (vivo && a.ti < 0 && dz > 6 && dz < 95) { a.ti = rnd(.35, 1.3); tiroDe(wx(a.u, a.z) - .1, hgt(a.z) + 1.35 + (a.alt || 0), a.z - 1, 0, mon() && fase === 6 ? .14 : .2, 1); a.luz = .05; }
    if (Math.abs(du) < 1.45 && dz < 2.9 && dz > -2.6 && pl.v > 5) { a.vol = { vx: (Math.sign(du) || 1) * rnd(2, 7) + pl.lat * .5, vy: rnd(5, 10), vz: pl.v * rnd(.75, 1.1), a: 0, va: rnd(-13, -6) }; a.y = .3; st.age++; SON.golpe(); sac = Math.max(sac, .5); pl.v *= .985; for (let i = 0; i < 4; i++) polvo(wx(a.u, a.z), hgt(a.z) + .8, a.z, pl.v * .6, .9, .4); pl.en = Math.min(100, pl.en + 5); if (st.age % 3 === 0) popup(st.age + (a.zo ? ' ENEMIGOS ATROPELLADOS' : ' AGENTES ATROPELLADOS')); }
  }
  // helicoptero
  if (heli) {
    const h = heli, dz = h.z - pl.z;
    if (h.caida) { h.caida += dt; h.y -= (3 + h.caida * 13) * dt; h.z += pl.v * .9 * dt; h.u += 9 * dt; h.yaw += 5 * dt; h.rol += 1.1 * dt; const x = wx(h.u, h.z); if (Math.random() < dt * 40) { pa(x, h.y, h.z, 0, 2, pl.v * .5, 1.8, 2.4, 3, 7, .08, .07, .07, .7); pa(x, h.y, h.z, 0, 2, pl.v * .7, .5, 2, 2, 9, 2, 1.4, 1, .8, 2); } if (h.y < terr(h.u, h.z) + 1) { explo(x, h.y + 1, h.z, 0, 1.7); st.heli = 1; heli = null; pl.hp = Math.min(100, pl.hp + 20); } }
    else {
      const ob = h.ata ? [Math.sin(t * .55) * 8, 48 + Math.sin(t * .37) * 9, 13.5 + Math.sin(t * .8) * 1.6] : [17 + Math.sin(t * .4) * 9, 72 + Math.sin(t * .3) * 15, 23]; h.u += (ob[0] - h.u) * .9 * dt; h.z += (vivo ? pl.v : 0) * dt + (ob[1] - dz) * .8 * dt; h.y += (hgt(h.z) + ob[2] - h.y) * .9 * dt; const g = Math.atan2(X - wx(h.u, h.z), pl.z - h.z); h.yaw += Math.atan2(Math.sin(g - h.yaw), Math.cos(g - h.yaw)) * 2 * dt; h.rol = Math.sin(t * .8) * .10; h.ti -= dt;
      if (vivo && h.ata && h.ti < 0) { h.ti = rnd(2.7, 3.8); const n = 3; for (let i = 0; i < n; i++) coh.push({ u: cl(pl.u + pl.lat * .5 + (i === 0 ? 0 : rnd(-5, 5)), -5.6, 5.6), z: pl.z + pl.v * 1.75 + i * 11, t: 1.65 + i * .22, m: 1.65 + i * .22, x: wx(h.u, h.z), y: h.y, hz: h.z }); SON.misil(); SON.alarma(); }
      else if (vivo && !h.ata && h.ti < 0) { h.ti = h.raf > 0 ? .1 : rnd(2.5, 4.5); h.raf = h.raf > 0 ? h.raf - 1 : 5; tiroDe(wx(h.u, h.z), h.y - 1, h.z, pl.v, .13, .7); }
      if (h.hp < 300 && Math.random() < dt * 20) pa(wx(h.u, h.z), h.y + 1, h.z, 0, 2, pl.v * .7, 1.3, 1.3, 2.4, 7, .1, .09, .09, .6);
    }
  }
  for (const c of coh) { c.t -= dt; const k = 1 - c.t / c.m, x = wx(c.u, c.z), px = c.x + (x - c.x) * k, py = c.y + (hgt(c.z) - c.y) * k * k, pz = c.hz + (c.z - c.hz) * k; c.p = [px, py, pz]; pa(px, py, pz, 0, .5, 0, .7, .5, 1.6, 7, .55, .5, .48, .5); pa(px, py, pz, 0, 0, 0, .07, 1.4, 0, 8, 4, 2, .8, 1, 2); if (c.t <= 0) { explo(x, hgt(c.z), c.z, 0, .9); const d = Math.hypot(c.u - pl.u, (c.z - pl.z) * .8); if (d < 4.4) { dano(13); pl.lat += Math.sign(pl.u - c.u || 1) * 6; } for (const a of age) if (!a.vol && Math.hypot(a.u - c.u, a.z - c.z) < 5) baja(a); } } coh = coh.filter(c => c.t > 0);
  // misiles propios
  for (const m of mis) { m.t += dt; let q; if (m.o && !m.o.w && !m.o.c && (m.o !== heli || !heli.caida)) { const e = m.o; q = aire(e) ? [wx(e.u, e.z), e.y, e.z] : [wx(e.u, e.z), hgt(e.z) + 1, e.z]; const d = Math.hypot(q[0] - m.x, q[1] - m.y, q[2] - m.z), v = pl.v + 72, k = Math.min(1, dt * 7); m.vx += ((q[0] - m.x) / d * v - m.vx) * k; m.vy += ((q[1] - m.y) / d * v - m.vy) * k; m.vz += ((q[2] - m.z) / d * v - m.vz) * k; if (d < 4) { m.f = 1; e.hp -= e === heli ? 210 : 999; if (e.hp <= 0) baja(e); explo(m.x, m.y, m.z, pl.v * .6); } } m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; if (m.y < hgt(m.z) + .2 || m.t > 3) { m.f = 1; explo(m.x, hgt(m.z), m.z, 0); } for (let i = 0; i < 2; i++) pa(m.x, m.y, m.z - .6 - i, rnd(-.5, .5), rnd(.6), m.vz * .2, .9, .5, 2, 7, .6, .55, .52, .5); pa(m.x, m.y, m.z - .7, 0, 0, m.vz, .06, 1.7, 0, 8, 4, 2.2, 1, 1, 2); } mis = mis.filter(m => !m.f);
  ene = ene.filter(e => e.z - pl.z > (e.w || e.fija ? -45 : -90) && !(e.w && e.w.t > 9)); age = age.filter(a => a.z - pl.z > -25);
  for (const d of deb) { d.v -= dt; d.vy -= 18 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.a += d.va * dt; d.b += d.vb * dt; const g = terr(d.x - bend(d.z), d.z) + .08; if (d.y < g) { d.y = g; d.vy *= -.35; d.vx *= .6; d.vz *= .6; d.va *= .5; d.vb *= .5; } } deb = deb.filter(d => d.v > 0 && d.z > pl.z - 20);
  for (const p of pe) { p.v -= dt; p.vy -= p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.cell === 7) { const k = 1 - 1.5 * dt; p.vx *= k; p.vy *= k; p.vz *= k; } p.t += p.c * dt; p.rot += p.vr * dt; } pe = pe.filter(p => p.v > 0);
  for (const l of luces) l.v -= dt; luces = luces.filter(l => l.v > 0); for (const q of traz) q.t += dt; for (let i = traz.length; i--;) if (traz[i].t > traz[i].d) traz.splice(i, 1);
  if (mision === 6) rocas(dt); if (modo === 'juego') mision === 8 ? guion8(dt) : mision === 7 ? guion7(dt) : mision === 6 ? guion6(dt) : mon() ? guion3(dt) : guion(dt); hablar(dt);
}
function tiroDe(x, y, z, vz, pr, d) { pa(x, y, z, 0, 0, vz, .05, rnd(.9, 1.4), 0, 10, 3, 2, 1.1, 1, 2); luz(x, y, z, 8, 1.4, .7, .3, .06); const k = Math.random() < pr, p = local(rnd(-1, 1) * (k ? .8 : 2.6), rnd(.4, 1.3), rnd(-1, 2)); trazo([x, y, z], p, 1); SON.tiroEne(1 / (1 + Math.abs(z - pl.z) * .02)); if (k) { chispas(p[0], p[1], p[2], 4, pl.v); if (!pl.turbo || Math.random() < .5) dano(d); } }

// ---------- guion de la mision
function guion() {
  const v = ene.filter(e => !e.w && !e.fija).length;
  if (fase === 0 && ft > 2 && pl.z > 420) paso(1);
  else if (fase === 1 && ft > 3 && !v) paso(2);
  else if (fase === 2 && ft > 3 && !age.some(a => !a.vol && a.z > pl.z) && !ene.some(e => e.fija && !e.w && e.z > pl.z)) paso(3);
  else if (fase === 3 && ft > 26 && !st.ref) { st.ref = 1; camioneta(3.4, pl.z - 26, 18); camioneta(-3.4, pl.z - 42, 34); aviso('LLEGAN REFUERZOS'); }
  else if (fase === 3 && ft > 5 && !heli && !v) paso(4);
  else if (fase === 3 && heli && !heli.caida && ft > 75) { heli.ata = false; heli.hp = 1; baja(heli); }
  else if (fase === 4) { if (ft > 1.6 && $('proto').hidden && ft < 6) { $('proto').hidden = false; SON.alien(); lento = .5; } if (ft > 7.2) { $('proto').hidden = true; paso(5); } }
  else if (fase === 5 && pl.z > hw + 190) ganar();
  else if (fase === 5 && ft > 17 && st.ref < 2) { st.ref = 2; camioneta(3.4, pl.z - 26, 16); camioneta(-3.4, pl.z - 42, 30); aviso('NO TE SUELTAN'); }
  if (fase === 5) { const d = Math.max(0, hw - pl.z); $('meta').textContent = d > 1 ? 'Carretera a ' + (d > 999 ? (d / 1000).toFixed(1).replace('.', ',') + ' km' : Math.ceil(d / 10) * 10 + ' m') : '¡En la carretera!'; } else $('meta').textContent = fase === 1 || fase === 3 ? (v ? 'Camionetas: ' + v : '') : '';
}
function letreros(x) { // letras del muro, portal, banderas y kilometros
  const F = '"Barlow Condensed","Arial Narrow",sans-serif', em = (cx, cy, r, sy) => { x.save(); x.translate(cx, cy); x.scale(1, sy); x.lineWidth = r * .16; x.strokeStyle = '#fff'; x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.stroke(); x.fillStyle = '#e0251c'; x.beginPath(); for (const [a, b] of [[-.62, .42], [-.12, -.48], [.12, -.08], [.28, -.28], [.64, .42]]) x.lineTo(a * r, b * r); x.fill(); x.restore(); };
  x.clearRect(0, 0, 1024, 512); x.clearRect(0, 512, 512, 256); x.clearRect(768, 768, 1280, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; let k = 512 / (508 * 2.5 / 19); x.save(); x.scale(1, k); x.fillStyle = '#fff'; x.font = '800 80px Barlow,Arial,sans-serif'; x.fillText('LOS BRONCES', 256, 256 / k + 3, 496); x.restore();
  k = 512 / (508 * 2.5 / 17.6); em(512 + 66, 256, 30, k); x.save(); x.scale(1, k); x.fillStyle = '#fff'; x.font = '600 46px ' + F; x.fillText('Alto American', 512 + 288, 256 / k - 12, 350); x.font = '500 25px ' + F; x.fillText('LOS BRONCES', 512 + 288, 256 / k + 22); x.restore();
  x.fillStyle = '#eceef2'; x.fillRect(8, 512 + 40, 240, 176); em(128, 512 + 128, 62, 1); x.fillStyle = '#1b2c62'; x.fillRect(256 + 8, 512 + 40, 240, 176); x.fillStyle = '#fff'; x.beginPath(); x.arc(384, 640, 44, 0, 6.3); x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke();
  [['LOS BRONCES', '9 km'], ['LOS BRONCES', '5 km'], ['LOS BRONCES', '1 km'], ['FAENA MINERA', 'Reduzca velocidad']].forEach(([a, b], i) => { const cx = 768 + i * 256 + 128; x.fillStyle = '#fff'; x.font = '600 43px ' + F; x.fillText(a, cx, 768 + 88, 228); x.font = (i < 3 ? '700 84px ' : '600 36px ') + F; x.fillText(b, cx, 768 + 172, 228); });
}
function ganar() { modo = 'final'; const m = Math.floor(st.t / 60), s = Math.floor(st.t % 60); $('rL').innerHTML = [['Camionetas destruidas', st.cam], ['Agentes atropellados', st.age], ['Choques', st.cho], ['Tiempo', m + ':' + String(s).padStart(2, '0')], ['Vida del PHANTOM', Math.ceil(pl.hp) + ' %']].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join(''); $('gT').textContent = 'Escapaste de la emboscada'; $('gX').textContent = 'Riley toma la carretera hacia Santiago. Próxima parada: la sede de Alto American.'; $('bG').textContent = 'Misión 2'; setTimeout(() => ver('ganaste'), 2200); }

// ---------- dibujo
const cam = { x: 0, y: 3, z: null };
function dibujar(dt) {
  E.begin(); const g = yawP(), x = wx(pl.u, pl.z), y = hgt(pl.z), pend = Math.atan((hgt(pl.z + 3) - hgt(pl.z - 3)) / 6), vis = modo !== 'muerto';
  sac = Math.max(0, sac - dt * 2.4); const s = sac * .22, dist = 5.25 + veloz * .7 + (cT ? 5.5 * E.ss(0, 4.5, cT) : 0); const gc = dyaw(pl.z + 4) + pl.lat * .004, cu = pl.u * .86, cz = pl.z - dist * Math.cos(gc), cx = wx(cu, pl.z) - Math.sin(gc) * dist;
  const cy = Math.max(hgt(cz), y) + 1.9 + (cT ? 3.4 * E.ss(.4, 5, cT) : 0); if (cam.z === null) { cam.x = cx; cam.y = cy; cam.z = cz; } cam.x += (cx - cam.x) * Math.min(1, 14 * dt); cam.y += (cy - cam.y) * Math.min(1, 9 * dt); cam.z = cz;
  const pos = [cam.x + rnd(-s, s), cam.y + rnd(-s, s), cam.z], cabina = enCab(), dirC = [Math.sin(gc) + (x - cx - Math.sin(gc) * dist) * .02, Math.sin(pend) * .8 - .075 - (cT ? .24 * E.ss(.4, 5, cT) : 0) + rnd(-s, s) * .05, Math.cos(gc)]; if (intro > 0) { const k = 1 - intro / 3.6, q = local(4.2 - k * 2.2, 1.5 + k * .5, 13 - k * 3.5); pos[0] = q[0] + rnd(-.03, .03); pos[1] = q[1] + rnd(-.03, .03); pos[2] = q[2]; const a = [x - q[0], y + 1.9 - q[1], pl.z - 4 - q[2]], l = Math.hypot(...a); for (let i = 0; i < 3; i++) dirC[i] = a[i] / l; } const fov = (cabina ? 1.0 + veloz * .14 : .98 + veloz * .26);
  if (cabina) { const q = local(0, 1.22, .5), yw = dyaw(pl.z + 5) * .5 + dyaw(pl.z) * .5 + (g - dyaw(pl.z)) * .55; pos[0] = q[0] + rnd(-s, s) * .25; pos[1] = q[1] + rnd(-s, s) * .25 + Math.sin(t * 31) * .004 * (pl.v / 46); pos[2] = q[2]; dirC[0] = Math.sin(yw); dirC[2] = Math.cos(yw); dirC[1] = Math.sin(pend) * .9 - (.5 - CB.hor) * 2 * Math.tan(fov / 2) + rnd(-s, s) * .03; }
  const C = E.camera(pos, dirC, -pl.lat * .0025 + rnd(-s, s) * .06, fov, W / H); cam.C = C; if (cabina !== document.body.classList.contains('cab')) document.body.classList.toggle('cab', cabina); if (cabina) mueveCab(dt);
  escenario(pl.z);
  const sombra = (X, Z, w, l, gi, a = .85, Y) => sp(X, (Y === undefined ? hgt(Z) : Y) + .05, Z, 3, w, l, gi, 12, 1, 1, 1, a), rueda = (X, Y, Z, gi, p, r, an, q) => put(M.rueda.D, X, Y, Z, gi, p, 0, an, r, r, 1, 1, 1, q || 0);
  if (!cabina) { const q = vis ? 0 : .8, tq = pl.turbo ? .012 : 0; put(M.phantom.D, x, y + .03 + Math.sin(t * 31) * .006 * (pl.v / 46), pl.z, g, pl.pit + pend + rnd(-tq, tq), -pl.rol, 1, 1, 1, 1, 1, 1, q); for (const [a, b] of [[-.88, -1.62], [.88, -1.62], [-.88, 1.55], [.88, 1.55]]) { const p = local(a, .36, b); rueda(p[0], hgt(p[2]) + .36, p[2], g + (b > 0 ? pl.lat * .02 : 0), -pl.rueda, .36, .27, q); } sombra(x, pl.z, 2.7, 5.8, g); }
  if (vis && !cabina) for (const l of [-.62, .62]) { const p = local(l, .72, -2.55); sp(p[0], p[1], p[2], 2, 1.9, .9, 0, 8, 1.5, .10, .05, .42 + (ap('freno') ? .5 : 0)); const q = local(l, .1, -3.6); sp(q[0], hgt(q[2]) + .06, q[2], 3, 2.6, 3, g, 8, .9, .06, .03, .35); }
  for (const e of ene) {
    { const ex = e.w ? e.w.x : wx(e.u, e.z), dzc = e.z - pos[2], dxc = Math.abs(ex - pos[0]); if ((Math.abs(dzc) < 3.4 && dxc < 2.1) || (dzc > 0 && dzc < 5 && dxc < 1.3 && e.z < pl.z - 2)) continue; }
    const au = e.au ? COL[e.au] : null; if (e.w) { const w = e.w; put(au ? e.mic ? M.micro.D : M.auto.D : M.camioneta.D, w.x, w.y, e.z, e.yw, w.p, w.r, 1, 1, 1, 1, 1, 1, .82); sombra(w.x, e.z, 3, 5.5, e.yw, .6, terr(w.x - bend(e.z), e.z)); continue; }
    const X = wx(e.u, e.z), gi = dyaw(e.z) + e.yaw, c = Math.cos(gi), q = Math.sin(gi), Y = hgt(e.z), P = (lx, lz) => [X + lx * c + lz * q, e.z - lx * q + lz * c]; if (au) { put(e.mic ? M.micro.D : M.auto.D, X, Y + .02, e.z, gi, 0, 0, 1, 1, 1, ...(e.mic ? [1, 1, 1] : au), e.mv ? 0 : .15); if (e.mv) { sombra(X, e.z, e.mic ? 3 : 2.3, e.mic ? 12 : 5, gi); for (const l of [-.62, .62]) sp(X + l * (e.mic ? 1.5 : 1), Y + (e.mic ? .95 : .68), e.z - (e.mic ? 5.8 : 2.2), 2, 1.3, .8, 0, 8, 1.4, .10, .05, .7); sp(X, Y + .06, e.z - (e.mic ? 9 : 5), 3, 1.8, 6, gi, 8, 1.1, .08, .04, .35); continue; } sombra(X, e.z, 2.3, 5, gi); if (e.au % 2) { sp(X, Y + 1.6, e.z + 1.4, 1, 2.6, 3, t, 7, .1, .1, .11, .4); } continue; } put(M.camioneta.D, X, Y + .02 + (e.fija ? 0 : Math.sin(t * 27 + e.dz) * .012), e.z, gi, 0, -e.rol); sombra(X, e.z, 2.9, 6, gi);
    for (const [a, b] of [[-.88, -1.55], [.88, -1.55], [-.88, 1.62], [.88, 1.62]]) { const p = P(a, b); rueda(p[0], Y + .42, p[1], gi, -e.rueda, .42, .30); }
    const at = Math.sin(t * 13 + e.u) > 0; { const p = P(at ? -.4 : .4, -.05); sp(p[0], Y + 2.05, p[1], 2, 1.7, 1.1, 0, 8, 1.6, at ? .12 : .4, .06, .8); }
    const fr = (pos[0] - X) * q + (pos[2] - e.z) * c > 0; for (const l of [-.70, .70]) { const p = P(l, fr ? 2.62 : -2.6); fr ? sp(p[0], Y + .9, p[1], 2, 2.6, 2.2, 0, 8, 1.7, 1.15, .6, .9) : sp(p[0], Y + .98, p[1], 2, 1.2, .9, 0, 8, 1.4, .08, .04, .55); }
    if (!e.fija) { const l = e.u > pl.u ? -1 : 1, p = P(l * .98, -.15), a = Math.atan2(x - X, pl.z - e.z); put(M.agente.D, p[0], Y + .52, p[1], a); }
  }
  for (const a of age) { const X = wx(a.u, a.z), Y = hgt(a.z); if (a.zo) { if (a.z < pl.z + 190) PIE.zombi(a.zo, X, Y + (a.vol ? a.y + .3 : 0), a.z, a.vol ? 3.14 : Math.atan2(x - X, pl.z - a.z), a.c, a.vol ? -a.vol.a : 0, a.z - pl.z > 24); sombra(X, a.z, 1.1, 1.1, 0, .6); continue; } if (a.vol) put(M.agente.D, X, Y + a.y + .15, a.z, 3.14, a.vol.a, a.vol.a * .3); else put(M.agente.D, X, Y + (a.alt || 0), a.z, Math.atan2(x - X, pl.z - a.z), 0, 0); if (!a.alt) sombra(X, a.z, 1.1, 1.1, 0, .6); }
  if (heli) { const h = heli, X = wx(h.u, h.z); put(M.heli.D, X, h.y, h.z, h.yaw, .10, h.rol); put(M.rotor.D, X, h.y + 2.35, h.z, t * 24, 0, h.rol); put(M.rotor.D, X + Math.sin(h.yaw) * -6.5, h.y + 2.2, h.z + Math.cos(h.yaw) * -6.5, h.yaw, t * 30, 1.5708, .22, 1, .22); if (Math.sin(t * 9) > .6) sp(X, h.y + 2.6, h.z, 2, 1.6, 1.6, 0, 8, 2, .1, .05, 1);
    if (!h.caida) { const a = [X + Math.sin(h.yaw) * 2.3, h.y - .7, h.z + Math.cos(h.yaw) * 2.3], b = [x + Math.sin(t * .9) * 2, y, pl.z + 6 + Math.cos(t * .7) * 4]; sp(a[0], a[1], a[2], 2, 4.5, 4.5, 0, 8, 1.5, 1.4, 1.2, 1); for (let i = 1; i < 22; i++) { const k = i / 22; sp(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, 2, 1.4 + k * 5.4, 1.4 + k * 5.4, 0, 8, .85, .85, .95, .055); } sp(b[0], hgt(b[2]) + .07, b[2], 3, 9, 9, 0, 8, .75, .72, .7, .5); luces.push({ x: b[0], y: b[1] + 5, z: b[2], f: 9, r: .8, g: .78, b: .75, v: .001, m: .001 }); } }
  for (const c of coh) { sp(wx(c.u, c.z), hgt(c.z) + .09, c.z, 3, 7.5, 7.5, t * 2, 13, 1.6, 1, 1, .6 + .4 * Math.sin(t * 20)); if (c.p) put(M.misil.D, c.p[0], c.p[1], c.p[2], 3, -.5, 0, 1.4, 1.4, 1.4); }
  for (const m of mis) put(M.misil.D, m.x, m.y, m.z, Math.atan2(m.vx, m.vz), Math.atan2(m.vy, m.vz), 0, 1.3, 1.3, 1.3);
  for (const d of deb) put(M.cubo.D, d.x, d.y, d.z, d.a, d.b, 0, d.s[0], d.s[1], d.s[2], d.ro === undefined ? d.ma ? .16 : .05 : d.ro ? .7 : .75, d.ro === undefined ? d.ma ? .11 : .045 : d.ro ? .04 : .73, d.ro === undefined ? d.ma ? .07 : .045 : d.ro ? .03 : .7);
  for (const q of traz) { const k = q.t / q.d, d = [0, 1, 2].map(i => q.b[i] - q.a[i]), L = Math.hypot(...d) || 1, l = Math.min(7, L * .5), c = Math.min(1, k + .02); put(M.luz.D, q.a[0] + d[0] * c, q.a[1] + d[1] * c, q.a[2] + d[2] * c, Math.atan2(d[0], d[2]), Math.asin(cl(d[1] / L, -1, 1)), 0, .035, .035, l, 1.5, q.e ? .45 : .95, q.e ? .2 : .35); }
  if (mision === 6) { // la ola y las rocas
    for (const o of roc) { const X = wx(o.u, o.z), Y = hgt(o.z), y0 = Math.max(0, o.t); put(M.piedra.D, X + y0 * y0 * -9, Y + y0 * 22 + (o.vx ? .3 : 0), o.z, o.a + y0 * 3, y0 * 4 + (o.vx ? o.a : 0), 0, o.s, o.s, o.s, 1.5, 1.45, 1.4); if (o.t > 0) sp(X, Y + .08, o.z, 3, o.s * 3.4, o.s * 3.4, t * 2, 13, 1.8, .9, .3, .5 + .4 * Math.sin(t * 18)); else sombra(X, o.z, o.s * 2.4, o.s * 2.4, 0, .8); }
    const z = olz, X = wx(0, z), Y = hgt(z), d = pl.z - z, gi = dyaw(z); if (intro > 0) { put(M.luz.D, X, Y + 1.5, z - 11, gi, 0, 0, 90, 13, 5, .006, .045, .014); for (let k = 0; k < 96; k++) { const n = k % 8, u = -30 + (k * 7.31) % 60, q = Math.sin(k * 7.3 + t * 6), l = .20 + n * n * .013 + (k * 13 % 10) * .02, a = n > 5 ? .75 : .9; sp(wx(u, z), Y + .4 + n * 1.15 + q * .5 + Math.sin(u * .35 + t * 2) * .9, z + 2 - n * .9, 1, 9 + (k % 3), 6 + (k % 2), k * 1.7 + t * (1 + n * .15), 7, .22 * l + (n > 6 ? .10 : 0), 1.15 * l, .32 * l, a); } for (let k = 0; k < 24; k++) { const q = (t * 1.3 + k * .37) % 1; sp(wx(-26 + (k * 9.7) % 52, z), Y + 8 + q * 5 - q * q * 7, z + q * 6, 1, 1.6 + q * 2, 1.4 + q * 2, k, 7, .25, .85, .35, .5 * (1 - q)); } for (const l of [-.68, .68]) { const q = local(l, .72, 2.55); sp(q[0], q[1], q[2], 2, 3, 2.2, 0, 8, 1.7, 1.6, 1.35, 1); const w = local(l, .1, 6); sp(w[0], hgt(w[2]) + .06, w[2], 3, 3, 8, gi, 8, .8, .76, .62, .6); } { const q = local(2.5, 2.4, 6.5); luces.push({ x: q[0], y: q[1], z: q[2], f: 34, r: .85, g: .95, b: 1, v: .001, m: .001 }); } sp(X, Y + 6, z - 2, 2, 90, 26, 0, 8, .05, .42, .11, .6); }
    const cz_ = cl(1 - (d - 8) / 70, 0, 1), p = local(0, 1.5, -5.5); luces.push({ x: p[0], y: p[1] + 1, z: p[2], f: 10 + 40 * cz_, r: .15, g: 1.5, b: .3, v: .001, m: .001 }); if (cz_ > .1) sp(x, y + .07, pl.z - 2, 3, 13, 12, 0, 8, .06, .9, .14, cz_ * .9);
  }
  if (vue()) dibujaV(); if (urb()) dibujaU();
  if (mon()) {
    for (const d of dro) { const X = wx(d.u, d.z), k = 1.35, gi = Math.PI + dyaw(d.z), cg = Math.cos(gi), sg = Math.sin(gi); put(M.dronf.D, X, d.y, d.z, gi, .10, d.rol, k, k, k); for (const [a, b] of [[-1, -.82], [1, -.82], [-1, .82], [1, .82]]) { const lx = a * k, lz = b * k; put(M.rotor.D, X + lx * cg + lz * sg, d.y + .32 * k - lx * Math.sin(d.rol) * -1, d.z - lx * sg + lz * cg, t * 37 + a, 0, 0, .145, .5, .145); sp(X + lx * cg + lz * sg, d.y + .06, d.z - .3, 2, .55, .55, 0, 8, 1.6, .1, .05, .8); } sp(X, d.y - .72, d.z - .1, 2, d.on ? 2 : .8, d.on ? 2 : .8, 0, 8, .3, 1.7, .15, .9); if (d.on) { for (let i = 1; i < 9; i++) { const q = i / 9; sp(X, d.y - .6 - q * 4.6, d.z - q * q * 5, 1, .6 + q * 2.6, 1.2 + q, i, 7, .25, 1.05, .08, .30 * (1 - q * .5)); } sp(X, hgt(d.z) + .06, d.z - 4.5, 3, 4, 7, 0, 8, .15, 1.1, .1, .55); } }
    for (const e of ene) if (!e.w) { const X = wx(e.u, e.z), s = e.z > pl.z ? -1 : 1; sp(X, hgt(e.z) + .05, e.z - 4.2, 3, 1.8, 6, dyaw(e.z), 8, 1.3, .12, .06, .38); }
    { const i0 = Math.floor(pl.z / TR); for (let i = i0; i < i0 + 5; i++) { const q = tramos.get(i); if (q && q.luz) for (const l of q.luz) { sp(l[0], l[1], l[2], 2, 3.4, 3.4, 0, 8, 1.7, .95, .36, .8); if (l[2] > pl.z - 15 && l[2] < pl.z + 170) luces.push({ x: l[0], y: l[1], z: l[2], f: 26, r: 1, g: .58, b: .24, v: .0009, m: .001 }); } } }
    if (mision === 3) for (const [z, c] of LETR) if (z > pl.z - 5 && z < pl.z + 320) { const gi = dyaw(z), X = wx(-9.6, z), Y = hgt(z), cg = Math.cos(gi), sg = Math.sin(gi); for (const l of [-1.3, 1.3]) put(M.cubo.D, X + l * cg, Y + 1.5, z - l * sg, gi, 0, 0, .12, 3.4, .12, .3, .3, .31); put(M.cubo.D, X, Y + 3.3, z, gi, 0, 0, 3.9, 1.9, .08, .02, .13, .07); sp(X - sg * .08, Y + 2.35, z - .08 * cg, 4, 3.8, 1.9, gi, c, 1.5, 1.5, 1.5, 1); }
    if (pl.z > LARGO - 900) { // torres con foco y miguelitos
      TORRES.forEach(([u, z], i) => { if (z < pl.z - 8 || z > pl.z + 420) return; const X = wx(u, z), Y = hgt(z); put(M.torre.D, X, Y, z, dyaw(z)); const a = [X, Y + 7.95, z - 1.9]; sp(a[0], a[1], a[2], 2, 3.4, 3.4, 0, 8, 1.6, 1.5, 1.3, 1); if (Math.sin(t * 5 + i) > 0) sp(X, Y + 8.6, z, 2, 1.8, 1.8, 0, 8, 2, .1, .05, .9); const dz = z - pl.z; if (dz > 6 && dz < 210 && !cT) { const b = [x + Math.sin(t * 1.1 + i * 2) * 2.4, y, pl.z + 9 + Math.cos(t * .8 + i) * 5]; for (let k = 1; k < 16; k++) { const q = k / 16; sp(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, a[2] + (b[2] - a[2]) * q, 2, 1.2 + q * 5, 1.2 + q * 5, 0, 8, .8, .8, .85, .05); } sp(b[0], hgt(b[2]) + .07, b[2], 3, 7, 7, 0, 8, .7, .68, .62, .4); } });
      for (const [z, a, b] of PUAS) if (z > pl.z - 6 && z < pl.z + 260) { const gi = dyaw(z), Y = hgt(z); for (let u = a; u <= b; u += .42) for (const k of [0, .5]) put(M.cubo.D, wx(u + k * .4, z + k), Y + .09, z + k, gi + u * 3, .8, .8, .05, .05, .34, .55, .55, .6); put(M.cubo.D, wx((a + b) / 2, z + .25), Y + .03, z + .25, gi, 0, 0, b - a + .4, .05, .8, .05, .05, .055); sp(wx((a + b) / 2, z), Y + .25, z, 2, b - a + 2, 1, 0, 8, 1.4, .25, .08, .35 + .25 * Math.sin(t * 8)); }
    }
    if (pl.z > LARGO - 520) { // entrada
      const z = LARGO, gi = dyaw(z), cg = Math.cos(gi), sg = Math.sin(gi), X0 = wx(0, z), Y0 = hgt(z), G = (x, y, w) => [X0 + x * cg + w * sg, Y0 + y, z - x * sg + w * cg]; put(M.entrada.D, X0, Y0, z, gi);
      for (let i = 6; i >= 0; i--) { const q = G(-24, 1.12, -15.78 - (6 - i) * .055), k = i ? .16 : .62; sp(q[0], q[1], q[2], 4, 19, 2.5, gi, 0, k, k * .97, k * .93, 1); }
      { const q = G(0, 6.62, -.62); sp(q[0], q[1], q[2], 4, 17.6, 2.5, gi, 1, 1.35, 1.4, 1.5, 1); const h = G(0, 7.8, -.9); sp(h[0], h[1], h[2], 2, 22, 5, 0, 8, .4, .5, .8, .35); }
      for (const x of [-31.5, -24, -16.5]) { const q = G(x, .4, -17.2), h = G(x, 1.6, -16); sp(q[0], q[1], q[2], 2, 1.8, 1.8, 0, 8, 1.8, 1.05, .4, .8); sp(h[0], h[1], h[2], 2, 5, 4, 0, 8, .8, .42, .13, .28); luces.push({ x: q[0], y: q[1] + .4, z: q[2] - .6, f: 5.5, r: 1, g: .62, b: .28, v: .0009, m: .001 }); }
      const on = Math.sin(t * 4) * .13; for (const [x, c, r, g, b] of [[-17.6, 4, .85, .85, .88], [-20.4, 11, .8, .75, .78], [-23.2, 5, .7, .75, 1]]) { const q = G(x + 1.2, 7.4, -11.5); sp(q[0], q[1], q[2], 4, 2.4, 1.9 + .1 * on, gi + on + x, c, r, g, b, 1); }
      for (const [x, y, w] of [[-10.3, 7, -30], [10.3, 7, -42], [-10, 7, 24], [10, 7, 30], [-10, 7, 58], [10, 7, 66], [15, 9.6, 2.8]]) { const q = G(x, y, w); sp(q[0], q[1], q[2], 2, 3.6, 3.6, 0, 8, 1.7, y > 9 ? .3 : 1, y > 9 ? .1 : .42, .8); } for (const [x, w] of [[-8, -30], [8, -42], [0, 8], [0, 40]]) { const q = G(x, 6.4, w); luces.push({ x: q[0], y: q[1], z: q[2], f: 30, r: 1, g: .74, b: .46, v: .0009, m: .001 }); }
      if (!cT) for (let i = 0; i < 13; i++) { const q = G(-6.4 + i * 1.02, 1.08, 0); put(M.cubo.D, q[0], q[1], q[2], gi, 0, 0, 1.02, .13, .10, i % 2 ? .7 : .75, i % 2 ? .04 : .73, i % 2 ? .03 : .7); }
      for (const [x, w, a] of [[11.4, 14, 3.0], [-11.2, 22, 2.9], [11.6, 40, 3.3]]) { const q = G(x, 0, w), f = gi + a, C2 = Math.cos(f), S2 = Math.sin(f); put(M.camioneta.D, q[0], q[1] + .02, q[2], f); for (const [m, n] of [[-.88, -1.55], [.88, -1.55], [-.88, 1.62], [.88, 1.62]]) put(M.rueda.D, q[0] + m * C2 + n * S2, q[1] + .42, q[2] - m * S2 + n * C2, f, 0, 0, .3, .42, .42); const p2 = Math.sin(t * 11 + x) > 0; sp(q[0], q[1] + 2.05, q[2], 2, 2.6, 1.6, 0, 8, p2 ? 1.8 : .2, .15, p2 ? .1 : 1.9, .9); sp(q[0], q[1] + .05, q[2] - 5, 3, 2, 8, gi, 8, p2 ? 1.2 : .1, .1, p2 ? .08 : 1.3, .35); }
      { const q = G(15, 7.55, 5); put(M.agente.D, q[0], q[1], q[2], gi + Math.PI); }
    }
    if (mision === 3) { const pr = cl(pl.z / LARGO, 0, 1), D = 330, a = .30 - .16 * pr, w = 125 + 150 * pr * pr, X = pos[0] + Math.sin(a) * D, Z = pos[2] + Math.cos(a) * D; sp(X, pos[1] - 22 - 30 * pr * pr, Z, 5, w * 1.12, w, a, 2, 1, 1, 1, .96); }
    for (let i = 0; i < 80; i++) { const a = i * 2.4, r = 2 + (i * 37 % 100) * .13, X = pos[0] + Math.sin(a) * r + Math.sin(gc) * 7, Z = pos[2] + Math.cos(a) * r + 7, Y = pos[1] + 3.4 - ((t * 12 + i * .73) % 6); sp(X, Y, Z, 1, .02, .8, .10 * Math.sin(a) * (1 + veloz * 2), 8, .55, .62, .75, .42); }
  }
  const ban = mision === 1 && tramos.get(0) && tramos.get(0).bandera; if (ban && pl.z < 80) sp(ban[0], ban[1] - .75, ban[2] - 1.1, 4, 2.3, 1.75 + .08 * Math.sin(t * 5), 1.4 + .16 * Math.sin(t * 3), 11, .75, .66, .7, 1);
  if (mision === 1 && hw < FIN) { const z = hw + 70, gi = dyaw(z), X = wx(0, z); put(M.letrero.D, X, hgt(z), z, gi); sp(X + .6 * Math.cos(gi), hgt(z) + 5.05, z - .12, 4, 6.4, 3.4, gi, 14, 1.4, 1.4, 1.4, 1); }
  for (const p of pe) { const k = p.v / p.m; sp(p.x, p.y, p.z, p.q, p.t, p.t, p.rot, p.cell, p.r, p.g, p.b, p.a * (p.cell === 7 ? Math.min(1, k * 1.4) * Math.min(1, (1 - k) * 8 + .15) : Math.min(1, k * 2))); }
  luces.sort((a, b) => b.f * b.v / b.m - a.f * a.v / a.m); const L = luces.slice(0, mon() ? 8 : 4).map(l => { const k = l.v / l.m; return [l.x, l.y, l.z, l.f * k, l.r, l.g, l.b]; });
  const f = local(0, .7, 2.5); E.render(C, { t, lights: L, hp: f, hd: E.norm([Math.sin(g), Math.sin(pend) - .06, Math.cos(g)]), hw, monte: mon() && !urb() && !vue(), urbe: urb() || vue(), de: urb() || vue() ? [1e6, .1, 1e6, 1e6] : undefined, blur: cl(veloz * .85 - .1, 0, 1) }); luces = luces.filter(l => l.m > .002); $('verde').style.opacity = verde * .5;
}

// ---------- tablero
function brujula(g) { const gr = (g % 360 + 360) % 360, NN = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }; br.clearRect(0, 0, 640, 46); br.textAlign = 'center'; for (let a = Math.ceil((gr - 62) / 15) * 15; a <= gr + 62; a += 15) { const q = ((a % 360) + 360) % 360, x = 320 + (a - gr) * 5, n = NN[q]; br.globalAlpha = 1 - Math.pow(Math.abs(a - gr) / 66, 3); br.fillStyle = n ? '#fff' : '#c9c6c1'; br.font = (n ? '600 27px' : '500 21px') + ' "Barlow Condensed",sans-serif'; br.fillText(n || q, x, 38); br.fillRect(x - 1, 2, 2, 8); } br.globalAlpha = 1; br.fillStyle = '#f0b429'; br.beginPath(); br.moveTo(313, 0); br.lineTo(327, 0); br.lineTo(320, 10); br.fill(); }
const mp = $('mapa').getContext('2d'), br = $('bruj').getContext('2d'); let hudN = 0;
function tablero() {
  if (hudN++ % 2) return; $('vida').style.width = pl.hp + '%'; $('vida').style.background = pl.hp < 30 ? '#ff3a2a' : '#5bd12f'; $('vN').textContent = Math.ceil(pl.hp); $('ener').style.width = pl.en + '%'; const k = Math.round(pl.v * 3.6); $('kmh').textContent = k; $('marcha').textContent = pl.v < 2 ? 'N' : Math.min(6, 1 + pl.v / 11.5 | 0); if (mision === 3) $('disK').textContent = (Math.max(0, LARGO - pl.z) / LARGO * KM).toFixed(1).replace('.', ',') + ' km'; $('nM2').textContent = pl.mis; $('arco').style.strokeDashoffset = 100 - cl(k / 240, 0, 1) * 100; $('nM').textContent = pl.mis; $('nB').textContent = pl.med; $('bK').classList.toggle('vac', !pl.med); $('bK').classList.toggle('urg', pl.hp < 40 && pl.med > 0); $('bM').classList.toggle('vac', !pl.mis); $('rojo').style.opacity = fogo; $('bT').classList.toggle('vac', pl.en < 12);
  // minimapa
  const S = 200, c = 100, es = .72; mp.clearRect(0, 0, S, S); mp.save(); mp.beginPath(); mp.arc(c, c, 97, 0, 6.3); mp.clip(); mp.fillStyle = '#1d1f16'; mp.fillRect(0, 0, S, S); mp.translate(c, 130); const g = dyaw(pl.z); mp.rotate(-g); mp.scale(es, -es); const X = wx(pl.u, pl.z); mp.fillStyle = '#282b1d'; for (let i = Math.floor((pl.z - 90) / 50); i < (pl.z + 220) / 50; i++) { mp.fillRect(-160 + (i * 37 % 60), i * 50 - pl.z, 90, 36); mp.fillRect(60 + (i * 53 % 50), i * 50 - pl.z + 12, 80, 30); } mp.lineWidth = 11; mp.strokeStyle = '#f0b429'; mp.lineCap = 'round'; mp.beginPath(); for (let z = pl.z - 90; z < pl.z + 210; z += 12) mp.lineTo(bend(z) - X, z - pl.z); mp.stroke(); mp.fillStyle = '#ff2a1c'; const p = (x, z, r) => { mp.beginPath(); mp.arc(x - X, z - pl.z, r, 0, 6.3); mp.fill(); }; for (const e of ene) if (!e.w) p(wx(e.u, e.z), e.z, 7.5); for (const a of age) if (!a.vol) p(wx(a.u, a.z), a.z, 4); if (heli) p(wx(heli.u, heli.z), heli.z, 10); mp.fillStyle = '#54f03a'; for (const d of dro) if (!d.c) p(wx(d.u, d.z), d.z, 8); mp.restore(); mp.save(); mp.translate(c, 130); mp.fillStyle = '#fff'; mp.strokeStyle = '#000'; mp.lineWidth = 2; mp.beginPath(); mp.moveTo(0, -15); mp.lineTo(11, 12); mp.lineTo(0, 6); mp.lineTo(-11, 12); mp.closePath(); mp.stroke(); mp.fill(); mp.restore();
  brujula(345 + yawP() * 57.3); lugar_();
  const b = modo === 'juego' && blanco(), m = $('mira'); if (b) { const q = E.project(cam.C, [b.x, b.y, b.z]); m.hidden = false; m.style.transform = `translate(${(q[0] * .5 + .5) * W}px,${(.5 - q[1] * .5) * H}px)`; } else m.hidden = true;
}

function lugar_() { // nombre del lugar mas cercano, chico y bajo el mapa para no tapar la calle
  const e = $('sitio'); let b = null; if (urb() && modo === 'juego') { if (sobre && sobre.z - pl.z < 260) b = ['Evidencia', 0, sobre.z]; else for (const l of LUGS) if (l[2] > pl.z + 12 && l[2] - pl.z < 1300) { b = l; break; } }
  e.hidden = !b; if (b) { e.firstChild.textContent = b[0]; e.lastChild.textContent = Math.max(0, Math.round(b[2] - pl.z)) + ' m'; }
}

// ---------- pantallas
let verT = 0; addEventListener('click', e => { if (e.isTrusted && performance.now() - verT < 450 && e.target.closest && e.target.closest('.pan')) { e.stopPropagation(); e.preventDefault(); } }, true); // el toque que abre un panel no aprieta sus botones
const REC = (() => { try { return JSON.parse(localStorage.getItem('bronces-datos')) || {}; } catch (_) { return {}; } })(), mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function registra(l) { let s = 0, n = 0; for (const f of $(l).children) { const a = f.firstChild.textContent, b = f.lastChild.textContent; if (/^Tiempo/.test(a)) { const q = b.split(':'); s = q[0] * 60 + +q[1]; } else if (/eliminad|atropellad|destruid|derribad/i.test(a)) n += parseInt(b) || 0; } const r = REC[mision] || { n: 0, e: 0 }; r.n++; r.e += n; if (s && (!r.s || s < r.s)) r.s = s; REC[mision] = r; try { localStorage.setItem('bronces-datos', JSON.stringify(REC)); } catch (_) { } }
// candados: cada mision se abre al terminar la anterior. Mantener apretado el logo 3 segundos abre o cierra todas (para probar)
let llave = false; try { llave = localStorage.getItem('bronces-llave') === 'si'; } catch (_) { }
const CAND = '<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="4.5" y="11" width="15" height="10.500" rx="1.5" fill="currentColor" stroke="none"/>', ICO = {}, abierta = m => llave || m === 1 || !!REC[m] || !!REC[m - 1];
function candados() { for (let m = 1; m <= 8; m++) { const b = $('b' + (m + 1)), s = b.querySelector('svg'), c = !abierta(m); ICO[m] = ICO[m] || s.innerHTML; b.classList.toggle('cer', c); s.innerHTML = c ? CAND : ICO[m]; b.setAttribute('aria-disabled', c); } }
const PISTA = $('carga').textContent; let pistaT = 0; function pista(x) { const e = $('carga'); e.textContent = x; e.classList.add('oj'); clearTimeout(pistaT); pistaT = setTimeout(() => { e.textContent = PISTA; e.classList.remove('oj'); }, 3500); }
$('lis').addEventListener('click', e => { const b = e.target.closest('.cer'); if (!b) return; e.stopPropagation(); e.preventDefault(); const m = +b.id.slice(1) - 1; let f = m - 1; while (f > 1 && !abierta(f)) f--; pista('Primero termina la misión ' + f + ' para seguir.'); }, true);
{ let h = 0; const l = $('logo'), fin = () => clearTimeout(h); l.addEventListener('pointerdown', () => { fin(); h = setTimeout(() => { llave = !llave; try { localStorage.setItem('bronces-llave', llave ? 'si' : 'no'); } catch (_) { } candados(); pista(llave ? 'Todas las misiones abiertas.' : 'Misiones con candado.'); }, 3000); }); for (const v of ['pointerup', 'pointercancel', 'pointerleave']) l.addEventListener(v, fin); l.addEventListener('contextmenu', e => e.preventDefault()); }
candados();
function datos() { const f = (a, b, c, k) => { const d = document.createElement('div'); if (k) d.className = k; for (const x of [a, b, c]) { const e = document.createElement('span'); e.textContent = x; d.append(e); } return d; }, L = [f('Misión', 'Mejor tiempo', 'Enemigos', 't')]; let e = 0, n = 0; for (let i = 1; i <= 8; i++) { const r = REC[i]; if (r) { n++; e += r.e; } L.push(f(i + '. ' + $('b' + (i + 1)).querySelector('small').textContent, r ? r.s ? mmss(r.s) : 'Lista' : 'Sin terminar', r ? r.e : '–')); } L.push(f('Terminadas: ' + n + ' de 8', '', e, 't')); $('tD').replaceChildren(...L); ver('datos'); }
const botones = () => [...document.querySelectorAll('.pan:not([hidden]) button')].filter(b => !b.disabled && b.offsetParent);
function mueve(dx, dy) { const L = botones(), a = document.activeElement; if (!L.length) return; if (!L.includes(a)) { (L.find(b => b.classList.contains('pri')) || L[0]).focus({ preventScroll: true }); return; } const c = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(a); let m = null, md = 1e9; for (const b of L) { if (b === a) continue; const [u, v] = c(b), k = (u - x) * dx + (v - y) * dy, o = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (k > 4 && k + o * 2 < md) { md = k + o * 2; m = b; } } if (m) m.focus({ preventScroll: true }); }
const atras = () => { const v = !$('ajustes').hidden || !$('datos').hidden; if (v) ver('menu'); return v; };
addEventListener('keydown', e => { if (modo === 'juego') return; const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d && botones().length) { document.body.classList.add('sinT'); mueve(...d); e.preventDefault(); } else if (/^(Escape|GoBack|BrowserBack)$/.test(e.key) && atras()) e.preventDefault(); });
function ver(id) { VOZ.para(); if (id === 'menu') candados(); if (id === 'muerto') VOZ.lista([95]); if (id === 'ganaste') registra('rL'); if (id === 'fin') registra('fL'); if (id && document.body.classList.contains('jugando')) verT = performance.now(); for (const p of document.querySelectorAll('.pan')) p.hidden = p.id !== id; document.body.classList.toggle('jugando', !id); const b = id && $(id).querySelector('.pri'); if (b) b.focus({ preventScroll: true }); }
const LIN = [['Richard', '«Lo construí para que nadie pudiera detenerme. Pero ahora quiero que lo uses tú».'], ['Riley', '«Papá… ¿qué clase de automóvil construiste?»'], ['Richard', '«Uno que ellos no quieren que salga de esa cochera».'], ['Riley', '«Papá… ¿qué demonios construiste?»']]; let li = 0;
let tV = 0; // video: Riley destapa el PHANTOM
function destapa() { const v = $('vid'); if (v.error) return jugar(); modo = 'video'; ver('video'); v.muted = !SON.activo; try { v.currentTime = 0; } catch (_) { } v.play().catch(trasV); clearTimeout(tV); tV = setTimeout(() => { if (v.currentTime < .05) trasV(); }, 6000); }
function trasV() { if (modo !== 'video') return; clearTimeout(tV); modo = 'cochera'; $('vid').pause(); jugar(); }
function linea() { const l = LIN[li]; $('cN').textContent = l[0]; $('cX').textContent = l[1]; VOZ.di(l[1]); $('bC').textContent = li < LIN.length - 1 ? 'Siguiente' : 'Destapar el PHANTOM'; }
function jugar6(d) { // tres partes: caverna, ruta y compuertas
  mision = 6; parte = d ? d.parte : 1; if (!d) T6 = { cam: 0, age: 0, zo: 0, gu: 0, t: 0, hp: 100 }; if (!T6) T6 = { cam: 0, age: 0, zo: 0, gu: 0, t: 0, hp: 100 };
  if (parte === 2) { E.setTema(2); clase(); ver(null); nuevo(d && d.p); entrar(); if (intro > 0) { document.querySelector('#cine b').textContent = ''; document.body.classList.add('cine'); } $('lugar').textContent = 'Compuertas'; return; }
  E.setTema(0); clase(); ver(null); dialogo = []; dlT = 0; cT = 0; document.body.classList.remove('cine'); $('dial').hidden = $('proto').hidden = true; lento = 1; PIE.iniciar(d && d.p, parte === 1 ? 6 : 7); entrar();
}
function jugar7(d) { // avenida y torre
  mision = 7; parte = d ? d.parte : 1; if (!T6) T6 = { cam: 0, age: 0, zo: 0, gu: 0, t: 0, hp: 100 };
  if (parte === 1) { E.setTema(3); clase(); ver(null); nuevo(d && d.p); entrar(); $('lugar').textContent = 'Torre'; return; }
  E.setTema(0); clase(); ver(null); dialogo = []; dlT = 0; cT = 0; document.body.classList.remove('cine'); $('dial').hidden = $('proto').hidden = true; lento = 1; PIE.iniciar(d && d.p, 8); entrar();
}
function jugar8(d) { // puente de luz y combate final
  mision = 8; parte = d ? d.parte : 1; if (!T6 || !d) T6 = { cam: 0, age: 0, zo: 0, gu: 0, t: 0, hp: 100 };
  if (parte === 1) { E.setTema(4); clase(); ver(null); nuevo(d && d.p); entrar(); $('lugar').textContent = 'Nave'; return; }
  E.setTema(0); clase(); ver(null); dialogo = []; dlT = 0; cT = 0; document.body.classList.remove('cine'); $('dial').hidden = $('proto').hidden = true; lento = 1; PIE.iniciar(d && d.p, 9); entrar();
}
function presenta8() { document.body.classList.remove('cine'); modo = 'cochera'; ver('intro8'); }
function presenta7() { document.body.classList.remove('cine'); modo = 'cochera'; ver('intro7'); }
function presenta6() { document.body.classList.remove('cine'); modo = 'cochera'; ver('intro6'); }
function jugar3(d) { $('lugar').textContent = 'Los Bronces'; mision = 3; E.setTema(2); clase(); ver(null); nuevo(d); entrar(); }
function jugar4(d, m = 4) { mision = m; E.setTema(0); clase(); ver(null); dialogo = []; dlT = 0; cT = 0; document.body.classList.remove('cine'); $('dial').hidden = $('proto').hidden = true; lento = 1; PIE.iniciar(d, m); entrar(); }
function jugar5(d) { jugar4(d, 5); }
function presenta5() { document.body.classList.remove('cine'); modo = 'cochera'; ver('intro5'); }
function presenta4() { document.body.classList.remove('cine'); modo = 'cochera'; ver('intro4'); }
function presenta3() { modo = 'cochera'; ver('intro3'); }
function jugar(d) { mision = 1; E.setTema(0); clase(); ver(null); nuevo(d); entrar(); }
function jugar2(d) { mision = 2; E.setTema(0); clase(); ver(null); dialogo = []; dlT = 0; $('dial').hidden = $('proto').hidden = true; lento = 1; PIE.iniciar(d); entrar(); }
function clase() { verde = 0; fogo = 0; $('verde').style.opacity = 0; $('rojo').style.opacity = 0; document.body.classList.toggle('m2', pie_()); document.body.classList.toggle('m3', mon()); $('meta').classList.remove('ur'); }
function entrar() { modo = 'juego'; try { const r = document.documentElement; if (matchMedia('(pointer:coarse)').matches && r.requestFullscreen) r.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (_) { } }
function pausa() { if (modo !== 'juego') return; modo = 'pausa'; VOZ.pausa(); PIE.suelta(); if (document.pointerLockElement) document.exitPointerLock(); $('ay1').hidden = pie_(); $('ay2').hidden = !pie_(); $('bS').textContent = SON.activo ? 'Sonido: sí' : 'Sonido: no'; ver('pausa'); }
function seguir() { ver(null); modo = 'juego'; VOZ.sigue(); }
const cli = (id, f) => $(id).addEventListener('click', () => { SON.iniciar(); SON.boton(); f(); });
if (window.TV && TV.salir) { document.body.classList.add('tv'); $('bSal').hidden = false; cli('bSal', () => TV.salir()); } // solo en la app
cli('b1', () => { $('vid').preload = 'auto'; $('vid').load(); modo = 'llamada'; ver('llamada'); VOZ.lista([1]); }); cli('b2', () => jugar()); cli('bL', () => destapa()); // de la llamada directo al video de la cochera
 cli('bC', () => { if (++li < LIN.length) linea(); else destapa(); }); cli('bVi', () => trasV());
$('vid').addEventListener('ended', () => trasV()); $('vid').addEventListener('error', () => trasV()); document.addEventListener('visibilitychange', () => { if (modo === 'video') { if (document.hidden) $('vid').pause(); else $('vid').play().catch(trasV); } });
let lado = 'izquierda'; try { lado = localStorage.getItem('mapocho-armas') === 'derecha' ? 'derecha' : 'izquierda'; } catch (_) { }
const ponLado = () => { document.body.classList.toggle('izq', lado === 'izquierda'); $('bAr').textContent = $('bAr2').textContent = 'Armas: ' + lado; }; ponLado();
cli('bAr', () => { lado = lado === 'izquierda' ? 'derecha' : 'izquierda'; try { localStorage.setItem('mapocho-armas', lado); } catch (_) { } ponLado(); });
const vozT = () => { $('bVo').textContent = $('bVo2').textContent = VOZ.on ? 'Voces: sí' : 'Voces: no'; }; vozT(); for (const b of ['bVo', 'bVo2']) cli(b, () => { VOZ.cambia(); vozT(); });
setTimeout(VOZ.trae, 1200);
const sonT = () => { $('bS').textContent = $('bS2').textContent = SON.activo ? 'Sonido: sí' : 'Sonido: no'; };
cli('bAj', () => { sonT(); ver('ajustes'); }); cli('bDa', datos); cli('bAv', () => ver('menu')); cli('bDv', () => ver('menu')); cli('bS2', () => { SON.mudo(); sonT(); }); cli('bAr2', () => $('bAr').click());
cli('bP', pausa); cli('bV', seguir); cli('bRe', () => mision === 8 ? jugar8() : mision === 7 ? jugar7() : mision === 6 ? jugar6() : mision === 5 ? jugar5() : mision === 4 ? jugar4() : mision === 3 ? jugar3() : mision === 2 ? jugar2() : jugar()); cli('bS', () => { $('bS').textContent = SON.mudo() ? 'Sonido: sí' : 'Sonido: no'; }); cli('bSa', menu); cli('bO', () => mision === 8 ? jugar8({ parte, p: parte === 1 ? punto : PIE.punto }) : mision === 7 ? jugar7({ parte, p: parte === 1 ? punto : PIE.punto }) : mision === 6 ? jugar6({ parte, p: parte === 2 ? punto : PIE.punto }) : mision >= 4 ? jugar4(PIE.punto, mision) : mision === 3 ? jugar3(punto) : mision === 2 ? jugar2(PIE.punto) : jugar(punto)); cli('bO2', menu); cli('bG', () => mision === 1 ? presenta2() : mision === 2 ? presenta3() : mision === 3 ? presenta4() : mision === 4 ? presenta5() : mision === 5 ? presenta6() : mision === 6 ? presenta7() : mision === 7 ? presenta8() : jugar8()); cli('b9', presenta8); cli('bI8', () => jugar8()); cli('bF2', () => jugar8({ parte: 2, p: PIE.punto })); cli('bF3', menu); cli('bDo2', () => { const f = sigue2; sigue = sigue2 = null; ver(null); modo = 'juego'; if (f) f(); }); cli('b8', presenta7); cli('bI7', () => jugar7()); cli('b7', presenta6); cli('bI6', () => jugar6()); cli('b6', presenta5); cli('bI5', () => jugar5()); cli('b5', presenta4); cli('bI4', () => jugar4()); cli('b4', presenta3); cli('bI3', () => jugar3()); cli('b3', presenta2); cli('bI2', () => jugar2()); cli('bDo', () => { const f = sigue; sigue = null; ver(null); modo = 'juego'; if (f) f(); }); cli('bG2', menu);
function presenta2() { modo = 'cochera'; ver('intro2'); }
function menu() { mision = 1; E.setTema(0); clase(); nuevo(); modo = 'menu'; ver('menu'); }

// ---------- ciclo
let ult = 0, acu = 0, cua = 0, tf = 0;
function ciclo(n) {
  requestAnimationFrame(ciclo); const dr = Math.min(.05, (n - ult) / 1000 || .016); ult = n; mando(); if (modo === 'pausa' || modo === 'carga' || modo === 'menu' || modo === 'llamada' || modo === 'video' || modo === 'cochera') { SON.cuadro(0, 0, 999, modo === 'pausa' || modo === 'video' || modo === 'carga' ? 0 : .5, false); return; }
  lento += (1 - lento) * Math.min(1, dr * 1.6); if (pie_()) { if (modo !== 'doc') { let d = modo === 'muerto' ? dr * .6 : dr; while (d > 1e-5) { const q = Math.min(d, 1 / 50); if (modo !== 'doc') { PIE.sim(q); hablar(q); } d -= q; } } PIE.dibujar(dr, W, H); PIE.tablero(W, H, mp, br); SON.cuadro(0, 0, 999, modo === 'juego' ? PIE.nivel : .4, false); medir(dr); return; } let d = dr * (modo === 'muerto' ? .5 : lento > .97 ? 1 : lento); while (d > 1e-5) { const q = Math.min(d, 1 / 50); sim(q); d -= q; }
  dibujar(dr); tablero(); SON.cuadro(pl.v, pl.turbo, heli ? Math.abs(heli.z - pl.z) : 999, modo === 'juego' ? (fase === 0 ? .6 : fase === 4 && mision === 1 ? .7 : 2) : .4, modo === 'juego');
  medir(dr);
}
let mA = 0;
function medir() { const n = performance.now(), d = (n - mA) / 1000; mA = n; if (d > 3) { cua = tf = 0; return; } cua++; tf += d; if (tf > (TELE ? 1.5 : 3)) { const f = cua / tf; cua = 0; tf = 0; if (f < 40 && iq < (TELE ? 3 : 2)) { iq++; tam(); } } }
PIE.enlace({ fin(k, l) { modo = 'final'; document.body.classList.remove('cine'); $('fT').textContent = k ? 'El Mapocho vuelve a correr limpio' : 'Santiago vuelve a respirar'; $('fX').innerHTML = (k ? ['La sangre de Richard sanó a los mutantes. Los trabajadores volvieron a sus casas y el río amaneció transparente.', 'Riley: «Lo logramos, papá».'] : ['La nave explotó sobre la cordillera y se llevó el líquido verde para siempre. Alto American cerró sus puertas.', 'Riley: «Vámonos a casa, papá».']).map(x => '<p>' + x + '</p>').join(''); $('fL').innerHTML = l.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join(''); $('bF2').textContent = k ? 'Ver el otro final: destruir' : 'Ver el otro final: la cura'; ver('fin'); setTimeout(() => { if (!$('fin').hidden) VOZ.lista([k ? 93 : 94]); }, 900); }, parte(n, q) { T6.zo += q.zo || 0; T6.gu += q.gu || 0; T6.t += q.t || 0; if (n) jugar6({ parte: n }); return T6; }, cine(on, tx) { document.body.classList.toggle('cine', on); document.querySelector('#cine b').textContent = on ? tx === undefined ? 'LA NAVE DESPIERTA' : tx : 'LOS BRONCES'; $('dial').hidden = true; dialogo = []; dlT = 0; }, SON, aviso, popup, decir, brujula, pausa, activo: () => pie_() && modo === 'juego', morir(tx) { modo = 'muerto'; setTimeout(() => { if (modo === 'muerto') { $('mT').textContent = tx || 'Riley cayó'; ver('muerto'); } }, 1900); }, doc(d, f) { PIE.suelta(); modo = 'doc'; if (document.pointerLockElement) document.exitPointerLock(); $('dI').src = d.img; $('doc').classList.toggle('an', !!d.an); $('dT').textContent = d.t; $('dP').innerHTML = ''; for (const x of d.x) { const e = document.createElement('p'); e.textContent = x; $('dP').append(e); } $('bDo').textContent = d.b; sigue = f; $('bDo2').hidden = !d.b2; $('bDo2').textContent = d.b2 || ''; sigue2 = d.f2 || null; ver('doc'); { const v = { 'Lo que le ocultaron': [20], 'Qué creó a los mutantes': [36], 'Grabación de Richard Carter': [45, 46, 47], 'Papá': [90, 91, 92] }[d.t]; if (v) setTimeout(() => { if (!$('doc').hidden && $('dT').textContent === d.t) VOZ.lista(v); }, 500); } }, ganar(l) { modo = 'final'; $('rL').innerHTML = l.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join(''); if (mision === 4) { $('gT').textContent = 'Proyecto Origen al descubierto'; $('gX').textContent = 'El vertimiento se detuvo y Riley tiene las pruebas. Pero la nave sigue ahí abajo.'; $('bG').textContent = 'Misión 5'; ver('ganaste'); return; } if (mision === 7) { $('gT').textContent = 'Escapaste con la evidencia'; $('gX').textContent = 'Las pruebas y la gente están a salvo. Richard está dentro de la nave, y el dueño de Alto American también.'; $('bG').textContent = 'Misión 8'; ver('ganaste'); return; } if (mision === 6) { $('gT').textContent = 'El Mapocho se salvó'; $('gX').textContent = 'El agua verde se detuvo y el PHANTOM volvió a encender. Pero la nave va hacia Santiago.'; $('bG').textContent = 'Misión 7'; ver('ganaste'); return; } if (mision === 5) { $('gT').textContent = 'La nave acaba de despertar'; $('gX').textContent = 'Riley tiene los archivos de su padre. Pero la nave ya sabe quién es ella.'; $('bG').textContent = 'Misión 6'; ver('ganaste'); return; } $('gT').textContent = 'La verdad salió a la luz'; $('gX').textContent = 'Riley ya tiene los mapas y las pruebas. Próximo destino: el tranque Los Bronces.'; $('bG').textContent = 'Misión 3'; ver('ganaste'); } });
addEventListener('resize', () => { tam(); });
const img = new Image(); img.onload = () => { $('b1').disabled = $('b2').disabled = false; E.setFoto(img); { const i3 = new Image(); i3.onload = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); x.drawImage(E.atlas, 0, 0); x.clearRect(1024, 0, 512, 512); x.drawImage(i3, 1026, 2, 508, 508); letreros(x); E.setAtlas3(c); $('b4').disabled = false; }; i3.src = 'arte/tranque.webp'; } PIE.cargar().then(() => { $('b3').disabled = $('b5').disabled = $('b6').disabled = $('b7').disabled = $('b8').disabled = $('b9').disabled = false; }).catch(() => { $('carga').textContent = 'No se pudieron cargar las misiones 2 y 4. Recarga la página.'; $('carga').classList.add('oj'); }); tam(); nuevo(); modo = 'menu'; ver('menu'); requestAnimationFrame(ciclo); }; img.onerror = () => { $('carga').textContent = 'No se pudo cargar el juego. Recarga la página.'; }; img.src = 'arte/phantom.jpg';
window.PRUEBA = { get pl() { return pl; }, get st() { return st; }, get fase() { return fase; }, get modo() { return modo; }, get ene() { return ene; }, get age() { return age; }, get heli() { return heli; }, tc, paso, sim, dibujar, tablero, jugar, jugar2, jugar3, jugar4, jugar5, jugar6, jugar7, jugar8, get sobre() { return sobre; }, get ray() { return ray; }, curar, get parte() { return parte; }, get olz() { return olz; }, get roc() { return roc; }, get intro() { return intro; }, set intro(v) { intro = v; }, paso3, get dro() { return dro; }, get relo() { return relo; }, get W() { return W; }, get H() { return H; }, mp, br, fijo(m) { modo = m; }, lanzar };
})();
