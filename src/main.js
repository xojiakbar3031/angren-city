import * as THREE from 'three';
import { buildings, FH, U, places, makeHomes, makeSocial, makeGround, makeTrees, makeLand, makeSky, makeLife } from './city.js';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body, stage = $('.stage'), pin = $('.pin'), canvas = $('#gl');
const range = () => stage.offsetHeight - pin.offsetHeight, target = () => clamp((scrollY - stage.offsetTop) / range());
const PICK = 0.9;
$$('[data-go]').forEach((b) => { b.onclick = () => scrollTo({ top: stage.offsetTop + range() * 0.96, behavior: calm ? 'auto' : 'smooth' }); });

/* ---------- kun vaqti ---------- */
const K = (zen, hor, sun, si, sky, gr, hi, fog, fd, az, el, night, exp) => ({ zen: new THREE.Color(zen), hor: new THREE.Color(hor), sun: new THREE.Color(sun), si, sky: new THREE.Color(sky), gr: new THREE.Color(gr), hi, fog: new THREE.Color(fog), fd, dir: new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)), night, exp });
const TIMES = [
  K('#6fa3c7', '#ffd9ae', '#ffb877', 3.6, '#bcd3e6', '#8d6b4c', 1.25, '#f3cfa9', 0.0032, 0.35, 0.3, 0, 0.92),
  K('#3f86c4', '#cfe2ec', '#fff0d8', 3.7, '#bcd9f0', '#8b8460', 1.35, '#cbdde6', 0.0021, 0.95, 0.85, 0, 0.88),
  K('#3d6a94', '#ffc08a', '#ffa05c', 2.7, '#93aecb', '#5a4a3a', 1.05, '#d8ab86', 0.003, 2.65, 0.17, 0.34, 0.95),
  K('#12304d', '#5f8596', '#a9c0cc', 0.45, '#4d7088', '#24303a', 0.8, '#3d5a6b', 0.0034, 2.4, 0.4, 0.8, 1.0),
  K('#030b16', '#14303f', '#9cc0dc', 0.6, '#3d6480', '#232c30', 0.95, '#10252f', 0.0036, 2.2, 0.75, 1, 1.05),
];

/* ---------- xona rejalari (namunaviy) ---------- */
const PLANS = { // [nom, x, y, w, h], eshiklar: [x, y, uzunlik, v|h]
  1: { m: 42, w: 64, h: 66, r: [['Zal', 0, 0, 38, 40], ['Oshxona', 38, 0, 26, 30], ['Dahliz', 38, 30, 26, 36], ['Hammom', 0, 40, 38, 26]], d: [[38, 31, 7, 'v'], [46, 30, 8, 'h'], [38, 48, 7, 'v']], o: [[6, 0, 26], [44, 0, 14]] },
  2: { m: 64, w: 92, h: 70, r: [['Zal', 0, 0, 38, 42], ['Oshxona', 38, 0, 24, 30], ['Yotoqxona', 62, 0, 30, 42], ['Dahliz', 38, 30, 24, 40], ['Hammom', 62, 42, 30, 28], ['Kiyimxona', 0, 42, 38, 28]], d: [[38, 32, 7, 'v'], [46, 30, 8, 'h'], [62, 33, 7, 'v'], [62, 52, 7, 'v'], [38, 52, 7, 'v']], o: [[6, 0, 26], [43, 0, 14], [67, 0, 20]] },
  3: { m: 86, w: 118, h: 72, r: [['Zal', 0, 0, 40, 42], ['Oshxona', 40, 0, 24, 30], ['Yotoqxona', 64, 0, 27, 42], ['Bolalar', 91, 0, 27, 42], ['Dahliz', 40, 30, 24, 42], ['Hammom', 64, 42, 27, 30], ['Kiyimxona', 91, 42, 27, 30], ['Kabinet', 0, 42, 40, 30]], d: [[40, 32, 7, 'v'], [48, 30, 8, 'h'], [64, 33, 7, 'v'], [64, 52, 7, 'v'], [91, 33, 7, 'v'], [91, 52, 7, 'v'], [40, 52, 7, 'v']], o: [[6, 0, 28], [45, 0, 14], [68, 0, 19], [95, 0, 19]] },
};
function plan(n) {
  const p = PLANS[n], out = [];
  out.push(...p.r.map(([t, x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${t === 'Zal' ? '#ffe7ab' : '#fff'}" stroke="#10202c" stroke-width="1.4"/><text x="${x + w / 2}" y="${y + h / 2 + 1.6}" text-anchor="middle" font-size="5" fill="#10202c">${t}</text>`));
  out.push(...p.d.map(([x, y, l, k]) => `<rect ${k === 'v' ? `x="${x - 1}" y="${y}" width="2" height="${l}"` : `x="${x}" y="${y - 1}" width="${l}" height="2"`} fill="#fff"/>`));
  out.push(`<rect x="0" y="0" width="${p.w}" height="${p.h}" fill="none" stroke="#10202c" stroke-width="2.6"/>`, ...p.o.map(([x, y, w]) => `<rect x="${x}" y="${y - 1.5}" width="${w}" height="3" fill="#9fd0ea" stroke="#10202c" stroke-width=".5"/>`));
  $('#planSvg').innerHTML = `<svg viewBox="-2 -3 ${p.w + 4} ${p.h + 5}" role="img" aria-label="${n} xonali xonadon rejasi">${out.join('')}</svg>`;
  $('#area').textContent = `Taxminan ${p.m} m², namunaviy reja`;
  $$('#rm button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.r === n));
}
$$('#rm button').forEach((b) => { b.onclick = () => { plan(+b.dataset.r); $('.note').textContent = ''; }; }); plan(2);
$('#ask').onclick = () => { $('.note').textContent = 'Bu konsept: savdo bo‘limining manzili hali ulanmagan.'; };

function boot() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, 1.5); renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#fff', 0.003);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 1800);
  const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#888', 1); scene.add(sun, sun.target, hemi);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 32, bottom: -32, near: 1, far: 170 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.5;
  const sky = makeSky(scene), ground = makeGround(scene, Math.min(8, renderer.capabilities.getMaxAnisotropy())), homes = makeHomes(scene), social = makeSocial(scene); makeLand(scene); makeTrees(scene); const life = makeLife(scene);

  /* yorliqlar */
  const labels = places.map(([t, v]) => { const b = document.createElement('b'); b.textContent = t; $('.labels').append(b); return [b, v]; });

  /* kamera: [t, x,y,z, nishon x,y,z] */
  const MINE = buildings.find((b) => b.type === 'slab' && !b.rot && b.z > 15 && b.x > 0 && b.x < 14), mineF = 5;
  const mx = MINE.x - 3 + 6 / 17 * 6.5; let portrait = false, keys = [];
  const setKeys = () => {
    const f = portrait ? 1.42 : 1;
    keys = [[0, -30 * f, 9.5 * f, 44 * f, 2, portrait ? 7 : 5.5, 0], [0.05, -27 * f, 10 * f, 42 * f, 2, 5, 0], [0.16, 0, 74 * f, 16, 0, 0, 0.5], [0.2, 2, 66 * f, 26, 0, 0, 0], [0.31, 34 * f, 15 * f, 34 * f, -2, 1.5, 0], [0.45, 30 * f, 7.5 * f, 34 * f, -2, 3, -3],
      [0.525, -12.6, 6.4 * f, 9.2 * f, -6, 0.2, -0.6], [0.61, 1.6, 6.2 * f, 10 * f, 8, 0.2, 0.4], [0.71, -22 * f, 6 * f, 38 * f, 2, 3.4, 0], [0.76, -16 * f, 5.5 * f, 36 * f, 3, 3.2, 2], [0.82, mx - (portrait ? 0 : 0.9), mineF * FH + 0.4, MINE.z + (portrait ? 5.2 : 4), mx - (portrait ? 0 : 0.75), mineF * FH + (portrait ? -0.1 : 0.15), MINE.z], [PICK, -6 * f, 21 * f, 44 * f, portrait ? 0 : 3.5, portrait ? -4 : 0, 1], [1, 4 * f, 21 * f, 44 * f, portrait ? 0 : 4.5, portrait ? -4 : 0, 1]];
  };
  const cp = new THREE.Vector3(), ct = new THREE.Vector3(), tp = new THREE.Vector3(), tt = new THREE.Vector3(), sp = new THREE.Vector3(), st = new THREE.Vector3();
  const path = (t) => {
    let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)], u = clamp((t - b[0]) / (c[0] - b[0])), h = c[0] - b[0];
    // Hermit: kalitlar orasida to'xtamasdan silliq o'tadi, sakrash bo'lmasligi uchun qiyalik cheklangan
    const v = [1, 2, 3, 4, 5, 6].map((k) => { const s1 = (c[k] - b[k]) / h, s0 = i ? (b[k] - a[k]) / (b[0] - a[0]) : 0, s2 = d === c ? 0 : (d[k] - c[k]) / (d[0] - c[0]), lim = (p, q) => p * q <= 0 ? 0 : 2 * p * q / (p + q), m0 = lim(s0, s1) * h, m1 = lim(s1, s2) * h; return (2 * u ** 3 - 3 * u * u + 1) * b[k] + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * c[k] + (u ** 3 - u * u) * m1; });
    cp.set(v[0], v[1], v[2]); ct.set(v[3], v[4], v[5]);
  };
  const resize = () => { const w = pin.clientWidth, h = pin.clientHeight; portrait = w / h < 0.9; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = portrait ? 48 : 38; camera.updateProjectionMatrix(); setKeys(); };
  new ResizeObserver(resize).observe(pin); resize();

  /* vaqt aralashmasi */
  const cur = {}; let lastShadow = new THREE.Vector3();
  const setTime = (v) => {
    const i = Math.min(3, Math.floor(v)), f = v - i, a = TIMES[i], b = TIMES[i + 1];
    U.uZen.value.copy(a.zen).lerp(b.zen, f); U.uHor.value.copy(a.hor).lerp(b.hor, f); U.uSunC.value.copy(a.sun).lerp(b.sun, f); U.uSunD.value.copy(a.dir).lerp(b.dir, f).normalize(); U.uNight.value = mix(a.night, b.night, f);
    sun.color.copy(U.uSunC.value); sun.intensity = mix(a.si, b.si, f); sun.position.copy(U.uSunD.value).multiplyScalar(85); hemi.color.copy(a.sky).lerp(b.sky, f); hemi.groundColor.copy(a.gr).lerp(b.gr, f); hemi.intensity = mix(a.hi, b.hi, f);
    scene.fog.color.copy(a.fog).lerp(b.fog, f); scene.fog.density = mix(a.fd, b.fd, f); renderer.toneMappingExposure = mix(a.exp, b.exp, f); ground.emissiveIntensity = U.uNight.value * 0.85; cur.v = v;
    if (lastShadow.distanceToSquared(U.uSunD.value) > 0.00004) { lastShadow.copy(U.uSunD.value); renderer.shadowMap.needsUpdate = true; }
  };

  /* ---------- tanlash ---------- */
  const pick = $('.pick'), time = $('.time'), back = $('.back'), fR = $('#fR'); let sel = null, floor = 8, side = 0, view = false, selK = 0, dayT = 1, hover = null;
  const sides = (b) => b.rot ? [['Sharq', 1, 0], ['G‘arb', -1, 0]] : [['Tog‘ tomon', 0, -1], ['Janub', 0, 1]];
  const refresh = () => {
    $('#fO').textContent = floor; U.uSel.value.set(sel && !view ? sel.i : -1, floor - 1); $('.winlab').textContent = sel ? `${sel.n}-uy, ${floor}-qavat, ${sides(sel)[side][0].toLowerCase()}. Manzara namunaviy.` : '';
    $$('#side button').forEach((b, i) => b.setAttribute('aria-pressed', i === side)); $('.note').textContent = '';
  };
  const choose = (b) => {
    sel = b; side = 0; floor = Math.min(floor, b.floors); fR.max = b.floors; fR.value = floor; $('#bN').textContent = `${b.n}-uy`; $('#bF').textContent = `${b.floors} qavatli`;
    $('#side').replaceChildren(...sides(b).map(([t], i) => { const e = document.createElement('button'); e.textContent = t; e.onclick = () => { side = i; refresh(); }; return e; })); pick.classList.add('has'); refresh();
  };
  const setView = (v) => { view = v; body.classList.toggle('view', v); back.hidden = !v; refresh(); };
  fR.oninput = () => { floor = +fR.value; refresh(); }; $('#look').onclick = () => { setView(true); back.focus({ preventScroll: true }); }; back.onclick = () => setView(false);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && view) setView(false); });
  $$('.time button').forEach((b) => { b.onclick = () => { dayT = +b.dataset.t; $$('.time button').forEach((o) => o.setAttribute('aria-pressed', o === b)); }; });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(9, 9), hit = new THREE.Vector3(), ez = new THREE.Vector2();
  const under = () => { ray.setFromCamera(ptr, camera); let best = null, bd = 1e9; for (const b of buildings) if (ray.ray.intersectBox(b.box, hit)) { const d = hit.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = b; } } return best; };
  // barmoq uyning yoniga tegsa, ekrandagi eng yaqin uyni olamiz
  const nearest = () => {
    let best = null, bd = 44; const v = new THREE.Vector3(), W = pin.clientWidth / 2, H = pin.clientHeight / 2;
    for (const b of buildings) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.box.max.x : b.box.min.x, i & 2 ? b.box.max.y : 0, i & 4 ? b.box.max.z : b.box.min.z).project(camera); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const d = Math.hypot(Math.max(x0 - ptr.x, 0, ptr.x - x1) * W, Math.max(y0 - ptr.y, 0, ptr.y - y1) * H); if (v.z < 1 && d < bd) { bd = d; best = b; }
    }
    return best;
  };
  const at = (e) => { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  let mouse = false; canvas.addEventListener('pointermove', (e) => { mouse = e.pointerType === 'mouse'; at(e); }); canvas.addEventListener('pointerleave', () => { mouse = false; });
  canvas.addEventListener('click', (e) => { if (t < PICK - 0.01 || view) return; at(e); const b = under() || nearest(); if (b) choose(b); });

  /* ---------- kadr ---------- */
  const chs = $$('.ch').map((e) => [e, +e.dataset.a, +e.dataset.b]), cH = $('#cH'), cF = $('#cF'), cA = $('#cA'), fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ' ');
  let t = target(), last = performance.now(), on = true, slow = 0, tv = 0, first = true;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(pin);
  const proj = new THREE.Vector3();
  function frame(ms) {
    requestAnimationFrame(frame); const raw = ms - last, dt = Math.min(0.05, raw / 1000); last = ms; if (!on || document.hidden) return;
    // sekin qurilmada piksel zichligini tushiramiz
    if (raw < 200) { slow = mix(slow, raw, 0.03); if (slow > 30 && ratio > 0.8 && ms > 5000) { ratio = Math.max(0.8, ratio - 0.25); renderer.setPixelRatio(ratio); resize(); slow = 16; } }
    const goal = target(); t = calm || first ? goal : mix(t, goal, 1 - Math.exp(-dt * 5)); if (Math.abs(t - goal) < 1e-5) t = goal;
    const s = calm ? 0 : ms / 1000, inPick = smooth(PICK - 0.03, PICK, t); U.uTime.value = s;
    if (t < PICK - 0.02 && view) setView(false);

    /* qurilish */
    const down = 1 - smooth(0.055, 0.15, t), up = clamp((t - 0.19) / 0.25), g = t < 0.17 ? down : up;
    social(t < 0.17 ? smooth(0.0, 0.5, g) : smooth(0.02, 0.2, up)); U.uLeaf.value = t < 0.17 ? smooth(0, 0.6, g) : smooth(0.05, 0.6, up); U.uPlan.value = smooth(0.08, 0.13, t) * (1 - smooth(0.195, 0.25, t));
    if (homes.grow(g)) renderer.shadowMap.needsUpdate = true;
    const crane = smooth(0.16, 0.2, t) * (1 - smooth(0.42, 0.47, t)); if (crane > 0.01 && crane < 1 || crane === 1 && Math.floor(ms / 160) !== Math.floor((ms - raw) / 160)) renderer.shadowMap.needsUpdate = true;
    const scr = t < 0.05 ? 0 : t < 0.2 ? smooth(0.05, 0.2, t) : t < 0.62 ? 1 : t < 0.71 ? 1 + smooth(0.62, 0.71, t) : t < PICK - 0.06 ? 2 + 2 * smooth(0.69, 0.78, t) : 4;
    const want = mix(scr, dayT, smooth(PICK - 0.05, PICK, t)); tv = first || inPick === 0 ? want : mix(tv, want, 1 - Math.exp(-dt * 3)); setTime(tv);
    life(s, U.uNight.value, crane);
    U.uMine.value.set(MINE.i, mineF, smooth(0.73, 0.78, t) * (1 - smooth(0.85, 0.88, t)));

    /* kamera */
    path(t); ez.lerp(mouse ? ptr : ez.clone().multiplyScalar(0.98), 1 - Math.exp(-dt * 3));
    selK = mix(selK, sel && inPick > 0.5 ? 1 : 0, 1 - Math.exp(-dt * 2.4));
    if (sel) {
      const y = (floor - 0.5) * FH, [, nx, nz] = sides(sel)[side];
      if (view) { tp.set(sel.x + nx * (sel.hx + 0.2), y + 0.03, sel.z + nz * (sel.hz + 0.2)); tt.copy(tp).add(proj.set(nx * 10 - (nz ? 0 : 0) + ez.x * (nz ? -nz * -4 : 0) * 1, 0.1 - y * 0.1 + ez.y * 1.2, nz * 10 + ez.x * (nx ? nx * 4 : 0))); }
      else { const a = 0.35 + s * 0.02, r = portrait ? 17 : 12.5; tp.set(sel.x + Math.sin(a) * r, sel.h * 0.55 + 6.2, sel.z + Math.cos(a) * r); tt.set(sel.x, sel.h * 0.5, sel.z); if (portrait) tt.y -= 3.6; else { const k = 2.2; tt.x += Math.cos(a) * k; tt.z -= Math.sin(a) * k; } }
      if (selK < 0.02) { sp.copy(tp); st.copy(tt); } const q = 1 - Math.exp(-dt * (view ? 2.6 : 2.2)); sp.lerp(tp, q); st.lerp(tt, q); cp.lerp(sp, selK); ct.lerp(st, selK);
    }
    if (!view && !calm) { const d = cp.distanceTo(ct); cp.x += ez.x * d * 0.018; cp.y += ez.y * d * 0.01; if (t < 0.05) cp.x += Math.sin(s * 0.12) * 1.2; }
    camera.position.copy(cp); camera.position.y = Math.max(0.35, camera.position.y); camera.lookAt(ct); camera.updateMatrixWorld(); sky.position.copy(camera.position);
    const hv = mouse && inPick > 0.9 && !view ? under() : null; if (hv !== hover) { hover = hv; canvas.style.cursor = hv ? 'pointer' : ''; } U.uHover.value = hv && hv !== sel ? hv.i : -1;
    renderer.render(scene, camera);

    /* matn */
    for (const [e, a, b] of chs) { const o = smooth(a - 0.012, a + 0.012, t) * (1 - smooth(b - 0.012, b + 0.012, t)); e.style.opacity = o; e.style.visibility = o < 0.01 ? 'hidden' : ''; }
    $('.hero h1').style.transform = `translateY(${-smooth(0, 0.06, t) * 60}px)`;
    if (t > 0.17 && t < 0.5) { const n = homes.built(g); cH.textContent = n; cA.textContent = fmt(Math.round(2810 * (n === 41 ? 1 : homes.share(g)))); let mf = 0; for (const b of buildings) if (g > b.start) mf = Math.max(mf, Math.min(b.floors, Math.floor((g - b.start) / 0.0155))); cF.textContent = mf; }
    const lo = smooth(0.49, 0.51, t) * (1 - smooth(0.62, 0.64, t)); for (const [e, v] of labels) { proj.copy(v).project(camera); e.style.opacity = proj.z < 1 && Math.abs(proj.x) < (portrait ? 0.82 : 0.95) ? lo : 0; e.style.transform = `translate(${(proj.x + 1) / 2 * pin.clientWidth}px,${(1 - proj.y) / 2 * pin.clientHeight}px) translate(-50%,calc(-100% - 34px))`; }
    pick.style.opacity = time.style.opacity = inPick; pick.inert = time.inert = inPick < 0.5; pick.style.pointerEvents = 'none'; for (const c of pick.children) c.style.pointerEvents = inPick > 0.5 ? 'auto' : 'none'; time.style.pointerEvents = inPick > 0.5 ? 'auto' : 'none'; pick.style.visibility = time.style.visibility = inPick < 0.01 ? 'hidden' : '';
    body.classList.toggle('dark', U.uNight.value > 0.35 || (t > 0.09 && t < 0.48));
    if (first) { first = false; body.classList.add('ready'); }
  }
  setTime(0); requestAnimationFrame((ms) => { last = ms; frame(ms); });
}
try { boot(); } catch (e) { console.error(e); $('.load').textContent = 'Brauzeringiz 3D sahnani ocholmadi. Boshqa brauzerda urinib ko‘ring.'; }
