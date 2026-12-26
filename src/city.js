// Shaharning hamma geometriyasi kodda quriladi. O'lchov: 1 birlik = 10 metr.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const FH = 0.31; // qavat balandligi
export const HALF_X = 30, HALF_Z = 25;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pickOf = (a) => a[rnd() * a.length | 0];

/* ---------- reja: 12 kvartal, 10 tasi turar joy, 2 tasi ijtimoiy ---------- */
export const quarters = [];
const XS = [-21.5, -7.2, 7.2, 21.5], ZS = [-16.2, 0, 16.2], QW = 12, QD = 13.6;
export const buildings = [];
const TONES = ['#efe3d0', '#d9b48f', '#f5efe4', '#b9674a', '#d8d3c8', '#c98d62'];
{
  let n = 1;
  ZS.forEach((z, r) => XS.forEach((x, c) => {
    const social = r === 1 && (c === 1 || c === 2);
    quarters.push({ x, z, social, kind: social ? (c === 1 ? 'school' : 'kids') : 'home' });
    if (social) return;
    const add = (type, dx, dz, rot, floors) => buildings.push({ n: n++, type, x: x + dx, z: z + dz, rot, floors, tone: TONES[(n * 5 + r + c) % TONES.length] });
    const flip = (r + c) % 2 ? 1 : -1;
    add('slab', -1.6 * flip, -QD / 2 + 1.5, 0, pickOf([12, 14, 14]));
    add('slab', 1.6 * flip, QD / 2 - 1.5, 0, 9);
    add('slab', -QW / 2 * flip + 1.1 * flip, 1.2, 1, pickOf([9, 12, 12]));
    add('tower', QW / 2 * flip - 1.7 * flip, -3.6, 0, 16);
    if (r === 0 && c === 3) add('tower', 1.2, 0.8, 0, 16);
  }));
}

/* ---------- modul: bitta qavat ---------- */
const TYPES = { slab: [6, 1.5], tower: [2.5, 2.5] };
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.k = []; this.u = []; this.i = []; }
  quad(a, b, c, d, nor, col, kind = 0, win = 0) {
    const o = this.p.length / 3; const C = new THREE.Color(col);
    [a, b, c, d].forEach((v, j) => { this.p.push(...v); this.n.push(...nor); this.c.push(C.r, C.g, C.b); this.k.push(kind, win); this.u.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); });
    this.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  box(x0, x1, y0, y1, z0, z1, col, kind = 0) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, kind); this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, kind);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, kind); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, kind);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], col, kind); this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col, kind);
  }
  geo() {
    const g = new THREE.BufferGeometry(); const f = (a, s) => new THREE.Float32BufferAttribute(a, s);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('aKind', f(this.k, 2)); g.setAttribute('uv', f(this.u, 2)); g.setIndex(this.i); return g;
  }
}
// rang oq = bino rangi (instanceColor), aks holda o'z rangi bilan ko'payadi
function floorGeo([w, d], ground) {
  const b = new Builder(), hw = w / 2, hd = d / 2; let id = 1;
  b.box(-hw, hw, 0, FH, -hd, hd, ground ? '#8d8780' : '#ffffff');
  b.box(-hw - 0.018, hw + 0.018, FH - 0.035, FH, -hd - 0.018, hd + 0.018, '#f3efe8', 3);
  // har bir tomon: boshlanish nuqtasi, yo'nalish, normal
  for (const [len, half, ax] of [[w, hd, 0], [d, hw, 1], [w, hd, 2], [d, hw, 3]]) {
    const a = ax * Math.PI / 2, ux = Math.cos(a), uz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a);
    const P = (t, y, o) => [ux * t + nx * (half + o), y, uz * t + nz * (half + o)];
    const bays = Math.round(len / 0.36), bw = len / bays;
    for (let i = 0; i < bays; i++) {
      const t = -len / 2 + bw * (i + 0.5), wide = ground || (i % 4 === 1 || i % 4 === 2) ? bw * 0.43 : bw * 0.29;
      const y0 = ground ? 0.02 : i % 4 === 1 ? 0.03 : 0.085, y1 = FH - 0.055;
      b.quad(P(t - wide, y0, 0.004), P(t + wide, y0, 0.004), P(t + wide, y1, 0.004), P(t - wide, y1, 0.004), [nx, 0, nz], '#ffffff', 1, id++);
      if (!ground && len > 2 && i % 4 === 1 && i < bays - 1) {
        const l = t - bw * 0.46, r = t + bw * 1.46, o = 0.13;
        const S = (y, c, k) => { b.quad(P(l, y, o), P(r, y, o), P(r, y, 0), P(l, y, 0), [0, 1, 0], c, k); b.quad(P(l, y - 0.022, 0), P(r, y - 0.022, 0), P(r, y - 0.022, o), P(l, y - 0.022, o), [0, -1, 0], c, k); };
        S(0.012, '#f3efe8', 3); b.quad(P(l, -0.01, o), P(r, -0.01, o), P(r, 0.012, o), P(l, 0.012, o), [nx, 0, nz], '#f3efe8', 3);
        b.quad(P(l, 0.012, o), P(r, 0.012, o), P(r, 0.12, o), P(l, 0.12, o), [nx, 0, nz], '#7f97a3', 2);
        b.quad(P(l, 0.012, 0), P(l, 0.012, o), P(l, 0.12, o), P(l, 0.12, 0), [-ux, 0, -uz], '#7f97a3', 2); b.quad(P(r, 0.012, o), P(r, 0.012, 0), P(r, 0.12, 0), P(r, 0.12, o), [ux, 0, uz], '#7f97a3', 2);
      }
    }
  }
  return b.geo();
}
function roofGeo([w, d]) {
  const b = new Builder(), hw = w / 2, hd = d / 2;
  b.box(-hw, hw, 0, 0.012, -hd, hd, '#8b8f90', 3);
  for (const s of [-1, 1]) { b.box(-hw, hw, 0, 0.1, s * hd - 0.03, s * hd + 0.03, '#ffffff'); b.box(s * hw - 0.03, s * hw + 0.03, 0, 0.1, -hd, hd, '#ffffff'); }
  b.box(-0.45, 0.45, 0, 0.26, -0.35, 0.35, '#ffffff');
  for (let i = 0; i < (w > 4 ? 3 : 1); i++) { const x = w > 4 ? [-2.1, 1.5, 2.3][i] : 0.8; b.box(x - 0.16, x + 0.16, 0, 0.11, -0.3, 0.05, '#c9ccca', 3); }
  return b.geo();
}

/* ---------- umumiy uniformlar ---------- */
export const U = {
  uZen: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSunC: { value: new THREE.Color() }, uSunD: { value: new THREE.Vector3(0, 1, 0) },
  uNight: { value: 0 }, uTime: { value: 0 }, uSel: { value: new THREE.Vector2(-1, -1) }, uMine: { value: new THREE.Vector3(-1, -1, 0) }, uHover: { value: -1 }, uPlan: { value: 0 }, uLeaf: { value: 1 },
};
export const SKY = /* glsl */`
  uniform vec3 uZen,uHor,uSunC,uSunD; uniform float uNight;
  vec3 skyCol(vec3 d){ float h=clamp(d.y,0.,1.); vec3 c=mix(uHor,uZen,pow(smoothstep(-.02,.72,h),.62)); float s=max(dot(d,uSunD),0.);
    c+=uSunC*(pow(s,7.)*.2+pow(s,90.)*.35)*(1.-uNight*.8); return c; }`;

// Yer va atrof 'reja' sahnasida ko'k chizmaga aylanadi
const blueprint = (m) => { m.onBeforeCompile = (s) => {
  s.uniforms.uPlan = U.uPlan; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vPW;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform float uPlan; varying vec3 vPW;')
    .replace('#include <opaque_fragment>', `float lum=dot(diffuseColor.rgb,vec3(.3,.59,.11)); vec2 gr=abs(fract(vPW.xz/2.-.5)-.5)/fwidth(vPW.xz/2.); float ln=1.-min(min(gr.x,gr.y),1.);
      float ed=smoothstep(.03,.16,fwidth(lum)*2.2); vec3 bp=mix(vec3(.012,.075,.16),vec3(.03,.15,.28),smoothstep(.08,.5,lum))+ln*.035+ed*vec3(.35,.55,.7);
      outgoingLight=mix(outgoingLight,bp,uPlan);\n #include <opaque_fragment>`); }; return m; };

export function facadeMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aKind; attribute vec2 aBF; varying vec2 vKind; varying vec2 vBF; varying vec2 vQ; varying vec3 vW; varying vec3 vWN;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vKind=aKind; vBF=aBF; vQ=uv; vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; vWN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);`)
      // o'z rangi oq bo'lmagan qismlar bino rangini olmaydi
      .replace('#include <color_vertex>', `vColor=vec4(color,1.);
      #ifdef USE_INSTANCING_COLOR
        if(aKind.x<.5) vColor.rgb*=instanceColor.rgb;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      ${SKY}
      uniform float uTime,uHover; uniform vec2 uSel; uniform vec3 uMine; varying vec2 vKind; varying vec2 vBF; varying vec2 vQ; varying vec3 vW; varying vec3 vWN;
      float h1(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 addE=vec3(0.); float k=vKind.x; vec3 Vw=normalize(vW-cameraPosition);
      if(k<.5){ float n=h1(floor(vW.xz*60.)+floor(vW.y*110.)); diffuseColor.rgb*=.95+.07*n; }
      if(k>.5&&k<2.5){ vec3 R=reflect(Vw,vWN); R.y=abs(R.y); float f=.2+.8*pow(1.-abs(dot(Vw,vWN)),3.); vec3 sk=skyCol(normalize(R+vec3(0.,.04*sin(vW.x*40.+vW.y*23.),0.)));
        if(k<1.5){ vec2 q=vQ; vec2 fw=fwidth(q)*.7; float fr=1.-smoothstep(.07-fw.x,.07+fw.x,min(q.x,1.-q.x)); fr=max(fr,1.-smoothstep(.055-fw.y,.055+fw.y,min(q.y,1.-q.y))); fr=max(fr,1.-smoothstep(.028,.028+fw.x*1.4,abs(q.x-.5)));
          float r=h1(vec2(vKind.y,vBF.x*17.+vBF.y)); float cur=smoothstep(.30+r*.18,.0,min(q.x,1.-q.x))*step(.45,fract(r*7.));
          vec3 g=mix(vec3(.035,.05,.06),vec3(.45,.42,.37),cur*.55); g*=.55+.45*(1.-smoothstep(.72,1.,q.y));
          diffuseColor.rgb=mix(g,vec3(.86,.85,.82),fr);
          addE+=sk*f*(1.-fr)*(1.-uNight*.55);
          float lit=smoothstep(r-.015,r+.015,uNight*.66-.03);
          vec3 lc=mix(vec3(1.,.62,.28),vec3(1.,.83,.58),fract(r*13.)); if(fract(r*31.)>.9) lc=vec3(.62,.8,1.);
          addE+=lit*lc*(1.-fr*.75)*(.55+.75*fract(r*5.))*(.75+.4*q.y)*(1.-cur*.35)*1.35;
          if(uMine.z>.0&&abs(vBF.x-uMine.x)<.5&&abs(vBF.y-uMine.y)<.5&&abs(vKind.y-7.)<.5) { addE=mix(addE,vec3(1.,.4,.0)*1.5*(1.-fr*.6),uMine.z); diffuseColor.rgb*=1.-uMine.z; }
        } else { diffuseColor.rgb=mix(diffuseColor.rgb,sk,.35)*.7; addE+=sk*f*.4*(1.-uNight*.6); }
      }
      if(abs(vBF.x-uSel.x)<.5){ float on=step(abs(vBF.y-uSel.y),.5); addE+=vec3(1.,.6,.06)*on*.75; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.72,.15),on*.75); }
      if(abs(vBF.x-uHover)<.5) addE+=vec3(.16,.13,.07);
      `)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=addE;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if(k>.5&&k<2.5) roughnessFactor=.25;');
  };
  return m;
}

/* ---------- uylar ---------- */
export function makeHomes(scene) {
  const mat = facadeMaterial(), sets = {}, dummy = new THREE.Object3D(), parts = [];
  for (const t of Object.keys(TYPES)) {
    const list = buildings.map((b, i) => [b, i]).filter(([b]) => b.type === t);
    const jobs = { base: [], floor: [], roof: [] };
    for (const [b, i] of list) for (let f = 0; f <= b.floors; f++) jobs[f === 0 ? 'base' : f === b.floors ? 'roof' : 'floor'].push([b, i, f]);
    for (const [kind, arr] of Object.entries(jobs)) {
      const g = kind === 'roof' ? roofGeo(TYPES[t]) : floorGeo(TYPES[t], kind === 'base');
      const mesh = new THREE.InstancedMesh(g, mat, arr.length); const bf = new Float32Array(arr.length * 2);
      arr.forEach(([b, i, f], j) => { bf[j * 2] = i; bf[j * 2 + 1] = f; mesh.setColorAt(j, new THREE.Color(b.tone)); });
      g.setAttribute('aBF', new THREE.InstancedBufferAttribute(bf, 2));
      mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); parts.push([mesh, arr]);
    }
    sets[t] = list;
  }
  buildings.forEach((b, i) => {
    const [w, d] = TYPES[b.type], hx = (b.rot ? d : w) / 2, hz = (b.rot ? w : d) / 2;
    b.i = i; b.h = b.floors * FH; b.hx = hx; b.hz = hz; b.box = new THREE.Box3(new THREE.Vector3(b.x - hx - 0.15, 0, b.z - hz - 0.15), new THREE.Vector3(b.x + hx + 0.15, b.h + 0.2, b.z + hz + 0.15));
    b.start = clamp01((b.x + HALF_X) / (HALF_X * 2) * 0.55 + (b.z + HALF_Z) / (HALF_Z * 2) * 0.12 + (i * 7 % 5) * 0.018);
  });
  let was = -1;
  /** g: 0 = bo'sh yer, 1 = hammasi qurilgan. O'zgargan bo'lsa true qaytaradi. */
  const grow = (g) => {
    if (Math.abs(g - was) < 1e-5) return false; was = g;
    for (const [mesh, arr] of parts) {
      arr.forEach(([b, , f], j) => {
        const s = b.start + f * 0.0155, e = clamp01((g - s) / 0.055), k = 1 - (1 - e) ** 3;
        dummy.position.set(b.x, f * FH + (1 - k) * 3.4, b.z); dummy.rotation.y = b.rot ? Math.PI / 2 : 0;
        const q = e <= 0 ? 0 : 0.55 + 0.45 * k; dummy.scale.set(q, e <= 0 ? 0 : 1, q); dummy.updateMatrix(); mesh.setMatrixAt(j, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    return true;
  };
  const all = buildings.reduce((s, b) => s + b.floors, 0);
  return { grow, built: (g) => buildings.filter((b) => g > b.start + b.floors * 0.011).length, share: (g) => buildings.reduce((s, b) => s + Math.min(b.floors, Math.max(0, (g - b.start - 0.03) / 0.0155)), 0) / all };
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));

/* ---------- maktab, bog'cha, klinika ---------- */
export const places = [];
export function makeSocial(scene) {
  const mat = facadeMaterial(), q = quarters.filter((k) => k.social);
  const put = (w, d, floors, x, z, tone, rot = 0) => {
    const f = new THREE.InstancedMesh(floorGeo([w, d], false), mat, floors), r = new THREE.InstancedMesh(roofGeo([w, d]), mat, 1), o = new THREE.Object3D(); const bf = [];
    for (let i = 0; i < floors; i++) { o.position.set(x, i * FH, z); o.rotation.y = rot; o.updateMatrix(); f.setMatrixAt(i, o.matrix); f.setColorAt(i, new THREE.Color(tone)); bf.push(100 + x, i); }
    o.position.y = floors * FH; o.updateMatrix(); r.setMatrixAt(0, o.matrix); r.setColorAt(0, new THREE.Color(tone));
    f.geometry.setAttribute('aBF', new THREE.InstancedBufferAttribute(new Float32Array(bf), 2)); r.geometry.setAttribute('aBF', new THREE.InstancedBufferAttribute(new Float32Array([100, 0]), 2));
    for (const m of [f, r]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); meshes.push(m); }
  };
  const meshes = []; const a = q[0], b = q[1];
  put(7.6, 1.7, 3, a.x, a.z - 3.9, '#f2e2c4'); put(1.7, 4.2, 3, a.x - 2.95, a.z - 1.1, '#c9704c'); put(2.6, 2.2, 2, a.x + 2.6, a.z - 1.9, '#c9704c');
  put(4.4, 1.7, 2, b.x - 2.2, b.z - 3.6, '#f1c75b'); put(1.7, 2.8, 2, b.x - 3.55, b.z - 1.4, '#f5efe4');
  put(4.6, 2.2, 4, b.x + 1.6, b.z + 4.0, '#f4f4f0');
  places.push(['Maktab', new THREE.Vector3(a.x, 1.7, a.z - 2.6)], ['Bog‘cha', new THREE.Vector3(b.x - 2.6, 1.3, b.z - 2.8)], ['Klinika', new THREE.Vector3(b.x + 1.6, 1.9, b.z + 4.0)]);
  return (k) => meshes.forEach((m) => { m.scale.y = Math.max(0.001, k); m.visible = k > 0.002; });
}

/* ---------- yer: yo'llar, hovlilar, stadion ---------- */
export const lamps = [], roads = [];
export function makeGround(scene, aniso) {
  const W = 2 * HALF_X + 8, D = 2 * HALF_Z + 8, S = 4096 / W, w = 4096, h = Math.round(D * S);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.scale(S, S); k.translate(W / 2, D / 2); return [c, k]; };
  const [c, k] = mk(), [ce, e] = mk();
  k.fillStyle = '#6f8a4c'; k.fillRect(-W / 2, -D / 2, W, D);
  for (let i = 0; i < 9000; i++) { k.fillStyle = rnd() > 0.5 ? 'rgba(255,240,170,.05)' : 'rgba(20,50,20,.07)'; const r = 0.1 + rnd() * 0.5; k.beginPath(); k.arc((rnd() - 0.5) * W, (rnd() - 0.5) * D, r, 0, 7); k.fill(); }
  const vx = [-29, -14.35, 0, 14.35, 29], hz = [-24.4, -8.1, 8.1, 24.4];
  const line = (x0, z0, x1, z1, wd, col, dash) => { k.strokeStyle = col; k.lineWidth = wd; k.setLineDash(dash || []); k.beginPath(); k.moveTo(x0, z0); k.lineTo(x1, z1); k.stroke(); };
  for (const [wd, col] of [[2.0, '#cfc7b8'], [1.25, '#4a4d50']]) { for (const x of vx) line(x, -D / 2, x, D / 2, wd, col); for (const z of hz) line(-W / 2, z, W / 2, z, wd, col); }
  for (const x of vx) { line(x, -D / 2, x, D / 2, 0.03, '#f2efe6', [0.4, 0.4]); roads.push(['z', x]); } for (const z of hz) { line(-W / 2, z, W / 2, z, 0.03, '#f2efe6', [0.4, 0.4]); roads.push(['x', z]); }
  k.setLineDash([]);
  for (const x of vx) for (const z of hz) { k.fillStyle = '#4a4d50'; k.fillRect(x - 0.625, z - 0.625, 1.25, 1.25); k.fillStyle = '#eeeae0'; for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) { k.fillRect(x + i * 0.11 - 0.03, z + s * 0.82 - 0.14, 0.06, 0.28); k.fillRect(x + s * 0.82 - 0.14, z + i * 0.11 - 0.03, 0.28, 0.06); } }
  const glow = (x, z, r, a = 0.8) => { const g = e.createRadialGradient(x, z, 0, x, z, r); g.addColorStop(0, `rgba(255,190,110,${a})`); g.addColorStop(1, 'rgba(255,170,80,0)'); e.fillStyle = g; e.fillRect(x - r, z - r, 2 * r, 2 * r); };
  e.fillStyle = '#000'; e.fillRect(-W / 2, -D / 2, W, D); e.globalCompositeOperation = 'lighter';
  const lamp = (x, z) => { lamps.push([x, z]); glow(x, z, 1.5); };
  for (const x of vx) for (let z = -23; z <= 23; z += 2.9) lamp(x + 0.85, z); for (const z of hz) for (let x = -27.5; x <= 28; x += 2.9) lamp(x, z + 0.85);
  const rr = (x, z, a, b, r, col) => { k.fillStyle = col; k.beginPath(); k.roundRect(x - a / 2, z - b / 2, a, b, r); k.fill(); };
  for (const q of quarters) {
    if (q.social) continue;
    rr(q.x, q.z, 11.2, 12.8, 0.8, '#b8b2a4'); rr(q.x, q.z + 0.2, 6.6, 8.2, 1.6, '#7f9c58');
    k.strokeStyle = '#ddd3bf'; k.lineWidth = 0.28; k.beginPath(); k.ellipse(q.x, q.z + 0.2, 2.5, 3.2, 0, 0, 7); k.moveTo(q.x - 3.2, q.z - 3.6); k.bezierCurveTo(q.x, q.z - 1, q.x, q.z + 1.6, q.x + 3.2, q.z + 4); k.stroke();
    rr(q.x - 0.9, q.z + 1.2, 1.7, 1.7, 0.85, '#d9764a'); rr(q.x + 0.9, q.z - 0.9, 1.9, 1.3, 0.3, '#3f7f93'); k.fillStyle = '#f3c14e'; k.beginPath(); k.arc(q.x - 0.9, q.z + 1.2, 0.42, 0, 7); k.fill();
    k.strokeStyle = '#ffffffb0'; k.lineWidth = 0.03; k.strokeRect(q.x + 0.05, q.z - 1.45, 1.7, 1.1);
    k.fillStyle = '#5b5e60'; k.fillRect(q.x - 3.2, q.z - 5.0, 6.4, 0.75); k.fillStyle = '#ffffffa0'; for (let i = 0; i <= 22; i++) k.fillRect(q.x - 3.2 + i * 0.29, q.z - 5.0, 0.02, 0.45);
    for (const [x, z] of [[-2.6, -2.4], [2.6, -2.4], [-2.6, 3], [2.6, 3], [0, 0.2]]) lamp(q.x + x, q.z + z);
  }
  const s = quarters.find((q) => q.kind === 'school'), g = quarters.find((q) => q.kind === 'kids');
  rr(s.x, s.z, 11.4, 13, 0.8, '#c8bfae'); rr(s.x + 0.2, s.z + 3.2, 9.4, 5.2, 2.6, '#b9563b'); rr(s.x + 0.2, s.z + 3.2, 7.6, 3.6, 1.7, '#4f8a45');
  k.strokeStyle = '#ffffffc8'; k.lineWidth = 0.05; for (let i = 1; i < 4; i++) { k.beginPath(); k.roundRect(s.x + 0.2 - 4.7 + i * 0.22, s.z + 3.2 - 2.6 + i * 0.22, 9.4 - i * 0.44, 5.2 - i * 0.44, 2.6 - i * 0.22); k.stroke(); }
  k.strokeRect(s.x - 2.6, s.z + 1.7, 5.6, 3); k.beginPath(); k.moveTo(s.x + 0.2, s.z + 1.7); k.lineTo(s.x + 0.2, s.z + 4.7); k.stroke(); k.beginPath(); k.arc(s.x + 0.2, s.z + 3.2, 0.6, 0, 7); k.stroke();
  rr(g.x, g.z, 11.4, 13, 0.8, '#7f9c58'); rr(g.x + 1.6, g.z + 4, 7.6, 4.4, 0.4, '#c8bfae'); rr(g.x - 0.6, g.z - 0.9, 2.6, 2.6, 1.3, '#e08a4e'); rr(g.x + 1.6, g.z - 2.4, 2.4, 2.4, 1.2, '#4b94a8'); rr(g.x + 3.6, g.z - 0.2, 1.8, 1.8, 0.9, '#f0c251');
  k.strokeStyle = '#e4dac6'; k.lineWidth = 0.32; k.beginPath(); k.moveTo(g.x + 5.6, g.z - 5.6); k.bezierCurveTo(g.x, g.z - 3, g.x + 3, g.z + 1, g.x - 5.6, g.z + 1.6); k.stroke();
  for (const q of [s, g]) for (const [x, z] of [[-4.8, -1], [4.8, -1], [-4.8, 5.6], [4.8, 5.6], [0, 0.6]]) lamp(q.x + x, q.z + z);
  const T = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const mat = blueprint(new THREE.MeshStandardMaterial({ map: T(c), emissiveMap: T(ce), emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.95 }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), mat); m.position.y = 0.012; m.receiveShadow = true; scene.add(m);
  return mat;
}

/* ---------- daraxtlar ---------- */
export function makeTrees(scene) {
  const blob = (sx, sy, y, col) => { const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), n = 0.86 + 0.24 * Math.abs(Math.sin(v.x * 9.1 + v.y * 5.3) * Math.cos(v.z * 7.7 + v.y * 3.1)); p.setXYZ(i, v.x * n * sx, v.y * n * sy + y, v.z * n * sx); const s = 0.55 + 0.5 * (v.y * 0.5 + 0.5), q = new THREE.Color(col).multiplyScalar(s); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); g.deleteAttribute('uv'); return g; };
  const trunk = (h) => { const g = new THREE.CylinderGeometry(0.02, 0.035, h, 5).toNonIndexed().translate(0, h / 2, 0); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0).map((_, i) => [0.2, 0.13, 0.08][i % 3]), 3)); g.deleteAttribute('uv'); return g; };
  const kinds = [mergeGeometries([blob(0.36, 0.34, 0.62, '#6f9440'), trunk(0.4)]), mergeGeometries([blob(0.17, 0.78, 0.98, '#5d8a3c'), trunk(0.3)])];
  const spots = [[], []];
  const free = (x, z) => !buildings.some((b) => Math.abs(x - b.x) < b.hx + 0.42 && Math.abs(z - b.z) < b.hz + 0.42);
  const vx = [-29, -14.35, 0, 14.35, 29], hz = [-24.4, -8.1, 8.1, 24.4];
  for (const x of vx) for (let z = -23.4; z < 24; z += 1.15) for (const s of [-1, 1]) if (hz.every((q) => Math.abs(z - q) > 1.3) && free(x + s * 1.1, z)) spots[1].push([x + s * 1.1, z]);
  for (const z of hz) for (let x = -28; x < 28; x += 1.35) for (const s of [-1, 1]) if (vx.every((q) => Math.abs(x - q) > 1.4) && free(x, z + s * 1.12)) spots[0].push([x, z + s * 1.12]);
  for (const q of quarters) for (let i = 0; i < (q.social ? 20 : 30); i++) { const a = rnd() * 6.28, r = q.social ? 0.95 : 0.72 + rnd() * 0.3, x = q.x + Math.cos(a) * 4.9 * r * (q.social ? 1.08 : 0.72), z = q.z + 0.2 + Math.sin(a) * 6 * r * (q.social ? 1 : 0.72); if (free(x, z) && !(q.kind === 'school' && z > q.z + 0.3) && !(q.social && Math.abs(z - q.z + 3.4) < 1.6 && Math.abs(x - q.x) < 4.6)) spots[0].push([x, z]); }
  for (let i = 0; i < 420; i++) { const a = rnd() * 6.28, r = 40 + rnd() * 26; spots[i % 3 ? 0 : 1].push([Math.cos(a) * r * 1.15, Math.sin(a) * r]); }
  const o = new THREE.Object3D();
  const leaf = (m) => { m.onBeforeCompile = (s) => { s.uniforms.uLeaf = U.uLeaf; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform float uLeaf;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed*=uLeaf;'); }; return m; };
  kinds.forEach((g, i) => {
    const m = new THREE.InstancedMesh(g, leaf(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })), spots[i].length); m.customDepthMaterial = leaf(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })); const c = new THREE.Color();
    spots[i].forEach(([x, z], j) => { const s = 0.75 + rnd() * 0.55; o.position.set(x, 0, z); o.rotation.y = rnd() * 6; o.scale.set(s, s * (0.9 + rnd() * 0.3), s); o.updateMatrix(); m.setMatrixAt(j, o.matrix); m.setColorAt(j, c.setHSL(0.2 + rnd() * 0.06, 0.25, 0.72 + rnd() * 0.22)); });
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m);
  });
}

/* ---------- vodiy va tog'lar ---------- */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(X, Y) * (1 - a) + hash(X + 1, Y) * a) * (1 - b) + (hash(X, Y + 1) * (1 - a) + hash(X + 1, Y + 1) * a) * b; };
const ridge = (x, y) => { let s = 0, a = 0.5, f = 1; for (let i = 0; i < 6; i++) { const n = 1 - Math.abs(noise(x * f, y * f) * 2 - 1); s += n * n * a; a *= 0.48; f *= 2.07; } return s; };
export function makeLand(scene) {
  const g = new THREE.PlaneGeometry(1100, 1100, 260, 260).rotateX(-Math.PI / 2), p = g.attributes.position, c = [], col = new THREE.Color();
  const low = new THREE.Color('#6f8a48'), dry = new THREE.Color('#98915e'), rock = new THREE.Color('#7b6a5a'), snow = new THREE.Color('#f4f6f8');
  const H = (x, z) => { const v = Math.abs(z + 14 * Math.sin(x * 0.006)); const m = THREE.MathUtils.smoothstep(v, 95, 330), side = z < 0 ? 1.25 : 0.7, ends = THREE.MathUtils.smoothstep(Math.abs(x), 330, 560) * 0.5; return (ridge(x * 0.0065 + 3, z * 0.0065 + 9) * 105 + 10) * Math.min(1, m + ends) * side + noise(x * 0.03, z * 0.03) * 3.2 * THREE.MathUtils.smoothstep(Math.hypot(x, z), 62, 130) - 0.03; };
  for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = p.getX(i), z = p.getZ(i), st = 1 - n.getY(i), w = noise(x * 0.05, z * 0.05);
    const cell = hash(Math.floor((x + z * 0.25) / 17), Math.floor((z - x * 0.12) / 11)), field = 1 - THREE.MathUtils.smoothstep(y, 2, 9);
    col.copy(low).lerp(dry, THREE.MathUtils.clamp(w * 0.9 + y * 0.012, 0, 1)).lerp(rock, THREE.MathUtils.smoothstep(st + y * 0.002, 0.16, 0.42)); col.multiplyScalar(1 + (cell - 0.5) * 0.42 * field); if (cell > 0.72) col.lerp(new THREE.Color('#b5a463'), 0.45 * field); col.lerp(snow, THREE.MathUtils.smoothstep(y + w * 16 - st * 26, 58, 76)); c.push(col.r, col.g, col.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const m = new THREE.Mesh(g, blueprint(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); m.receiveShadow = true; scene.add(m);
  // atrofdagi past uylar: miqyosni his qilish uchun
  const b = new THREE.BoxGeometry(1, 0.32, 0.8).translate(0, 0.16, 0).toNonIndexed(), r = new THREE.CylinderGeometry(0.001, 0.62, 0.26, 4, 1).rotateY(Math.PI / 4).scale(1.2, 1, 0.98).translate(0, 0.45, 0).toNonIndexed();
  const paint = (q, h) => { const z = new THREE.Color(h), a = []; for (let i = 0; i < q.attributes.position.count; i++) a.push(z.r, z.g, z.b); q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return q; };
  const hg = mergeGeometries([paint(b, '#e6dccb'), paint(r, '#8f5a45')]), o = new THREE.Object3D(), list = [];
  for (let i = 0; i < 900 && list.length < 620; i++) { const x = (rnd() - 0.5) * 260, z = (rnd() - 0.5) * 150; if (Math.abs(x) < 37 && Math.abs(z) < 32) continue; list.push([Math.round(x / 2.2) * 2.2, Math.round(z / 2.6) * 2.6]); }
  const im = new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), list.length);
  list.forEach(([x, z], i) => { o.position.set(x, Math.max(0, H(x, z)), z); o.rotation.y = rnd() > 0.5 ? 0 : Math.PI / 2; o.scale.setScalar(0.8 + rnd() * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; scene.add(im);
}

/* ---------- osmon ---------- */
export function makeSky(scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vD; ${SKY} uniform float uTime;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
      void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=max(dot(d,uSunD),0.);
        if(d.y>.01){ vec2 p=d.xz/(d.y+.16)*1.5+uTime*.004; float cl=smoothstep(.5,.86,fb(p*vec2(1.,1.8)))*smoothstep(.02,.2,d.y); vec3 cc=mix(uHor,vec3(1.),.45)*(1.-uNight*.86)+uSunC*pow(s,6.)*.35*(1.-uNight); c=mix(c,cc,cl*.62*(1.-uNight*.6)); }
        c+=uSunC*smoothstep(.9994,.9998,s)*4.*(1.-uNight*.4);
        vec2 g=floor(d.xz/(d.y+.5)*260.); c+=step(.9965,h(g))*uNight*smoothstep(.1,.5,d.y)*.8*h(g+3.);
        gl_FragColor=vec4(c,1.); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('gl_FragColor=vec4(c,1.); #include', 'gl_FragColor=vec4(c,1.);\n#include') }));
  m.renderOrder = -1; scene.add(m); return m;
}

/* ---------- mashinalar, chiroqlar, kranlar ---------- */
export function makeLife(scene) {
  const car = mergeGeometries([new THREE.BoxGeometry(0.42, 0.07, 0.18).translate(0, 0.07, 0), new THREE.BoxGeometry(0.22, 0.06, 0.155).translate(-0.02, 0.13, 0)]);
  const N = 64, cars = new THREE.InstancedMesh(car, new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.2 }), N), o = new THREE.Object3D(), data = [];
  const pal = ['#f4f4f2', '#e9e9e6', '#24282c', '#8d1f1f', '#8b9298', '#f4f4f2', '#2b4a6b'];
  const pts = new Float32Array(N * 6), pc = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) { data.push({ r: roads[i % roads.length], dir: i % 2 ? 1 : -1, s: rnd(), v: 0.9 + rnd() * 0.8 }); cars.setColorAt(i, new THREE.Color(pal[i % pal.length])); pc.set([1, 0.92, 0.75, 1, 0.12, 0.05], i * 6); }
  cars.frustumCulled = false; scene.add(cars);
  const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const k = c.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const P = (pos, col, size) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: spr, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.frustumCulled = false; scene.add(m); return m; };
  const beams = P(pts, pc, 0.5), lp = new Float32Array(lamps.length * 3), lc = new Float32Array(lamps.length * 3); lamps.forEach(([x, z], i) => { lp.set([x, 0.62, z], i * 3); lc.set([1, 0.72, 0.4], i * 3); });
  const glow = P(lp, lc, 0.85);
  const post = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.016, 0.62, 5).translate(0, 0.31, 0), new THREE.MeshStandardMaterial({ color: '#3b4044' }), lamps.length); lamps.forEach(([x, z], i) => { o.position.set(x, 0, z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); post.setMatrixAt(i, o.matrix); }); post.frustumCulled = false; scene.add(post);
  /* minorali kranlar */
  const steel = new THREE.MeshStandardMaterial({ color: '#f2b322', roughness: 0.6 }), cranes = [];
  const lattice = (len, w) => { const a = [], bar = (p, q, r = 0.018) => { const d = new THREE.Vector3().subVectors(q, p), g = new THREE.BoxGeometry(r, d.length(), r); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); g.translate(...p.clone().add(q).multiplyScalar(0.5).toArray()); a.push(g); }; const V = (x, y, z) => new THREE.Vector3(x, y, z), C = [[-w, -w], [w, -w], [w, w], [-w, w]]; C.forEach(([x, z]) => bar(V(x, 0, z), V(x, len, z), 0.026)); for (let y = 0, i = 0; y < len - 0.01; y += w * 2.4, i++) for (let s = 0; s < 4; s++) { const [x, z] = C[s], [x2, z2] = C[(s + 1) % 4]; bar(V(x, y, z), V(x2, Math.min(len, y + w * 2.4), z2)); } return mergeGeometries(a); };
  for (const [x, z, h] of [[-13.2, -12, 6.6], [8.4, 11.2, 5.9], [20, -10.5, 6.9], [-22.6, 13, 5.6]]) {
    const g = new THREE.Group(), mast = new THREE.Mesh(lattice(h, 0.09), steel), top = new THREE.Group(), jib = new THREE.Mesh(lattice(4.6, 0.07).rotateZ(-Math.PI / 2), steel), tail = new THREE.Mesh(lattice(1.3, 0.07).rotateZ(Math.PI / 2), steel), wgt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.26), new THREE.MeshStandardMaterial({ color: '#8b8f90' })), cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.2, 4), new THREE.MeshBasicMaterial({ color: '#222' }));
    wgt.position.set(-1.2, -0.1, 0); cable.position.set(3.2, -1.1, 0); top.position.y = h; top.add(jib, tail, wgt, cable); g.add(mast, top); g.position.set(x, 0, z); g.traverse((q) => { q.castShadow = true; }); scene.add(g); cranes.push([g, top, h]);
  }
  return (time, night, crane) => {
    data.forEach((d, i) => { const half = d.r[0] === 'z' ? HALF_Z + 4 : HALF_X + 4, s = (((d.s * 2 * half + time * d.v) % (2 * half)) - half) * d.dir, lane = 0.3 * d.dir * (d.r[0] === 'z' ? -1 : 1); if (d.r[0] === 'z') { o.position.set(d.r[1] + lane, 0.02, s); o.rotation.set(0, d.dir > 0 ? -Math.PI / 2 : Math.PI / 2, 0); } else { o.position.set(s, 0.02, d.r[1] + lane); o.rotation.set(0, d.dir > 0 ? 0 : Math.PI, 0); } o.scale.setScalar(1); o.updateMatrix(); cars.setMatrixAt(i, o.matrix); const f = new THREE.Vector3(0.23, 0.08, 0).applyMatrix4(o.matrix), b = new THREE.Vector3(-0.23, 0.08, 0).applyMatrix4(o.matrix); pts.set([f.x, f.y, f.z, b.x, b.y, b.z], i * 6); });
    cars.instanceMatrix.needsUpdate = true; beams.geometry.attributes.position.needsUpdate = true; beams.material.opacity = night * 0.9; glow.material.opacity = night * 0.9; beams.visible = glow.visible = night > 0.02;
    cranes.forEach(([g, top, h], i) => { g.visible = crane > 0.01; g.position.y = (crane - 1) * (h + 1); top.rotation.y = i * 1.7 + Math.sin(time * 0.16 + i) * 1.3; });
  };
}
