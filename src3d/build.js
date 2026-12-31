import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const col = c => new THREE.Color(c);
const shade = (hex, f) => { const c = col(hex); if (f > 0) c.lerp(new THREE.Color(1,1,1), f); else c.lerp(new THREE.Color(0,0,0), -f); return '#' + c.getHexString(); };
export function mat(c, o = {}) {
  return new THREE.MeshPhysicalMaterial({ color: col(c), roughness: o.r ?? .5, clearcoat: o.cc ?? .3, clearcoatRoughness: .4,
    metalness: o.m ?? 0, transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, side: o.side ?? THREE.FrontSide, sheen: o.sheen ?? .3, sheenColor: col('#ffffff'), sheenRoughness: .6 });
}
function put(parent, mesh, x = 0, y = 0, z = 0) { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; }
const rb = (w, h, d, c, r = .12, o) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001)), mat(c, o));
const sp = (r, c, o, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat(c, o)); m.scale.set(sx, sy, sz); return m; };
const cap = (r, len, c, o) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 24), mat(c, o));
const cone = (r, h, c, o, seg = 32) => new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(c, o));
const cyl = (rt, rb_, h, c, o, seg = 40) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb_, h, seg), mat(c, o));
const tor = (R, r, c, o) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 20, 48), mat(c, o)); return m; };
function starShape(R = .2, r = .09) { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; const x = Math.cos(a) * rad, y = Math.sin(a) * rad; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; }
const star = (R, c) => new THREE.Mesh(new THREE.ExtrudeGeometry(starShape(R, R * .45), { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3 }), mat(c, { r: .35, cc: .6 }));

const IRIS = ['#3f8fd0', '#2fa7a0', '#7a5ac8', '#5f9a4a', '#8a5a2b', '#c0507a'];

// ---------------- face texture ----------------
function faceCanvas(ch, expr, style, idx) {
  const cute = style === 'cute';
  const W = cute ? 768 : 640, H = cute ? 512 : 576;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const kind = ch.eyes || 'normal';
  const cx = W / 2, ey = cute ? H * .5 : H * .43, dx = cute ? 150 : 150;
  let rx = cute ? 62 : 62, ry = cute ? 78 : 78;
  if (expr === 'surprised') { rx *= 1.18; ry *= 1.2; } if (expr === 'angry') ry *= .82; if (expr === 'sad') ry *= 1.0;
  const my = cute ? H * .8 : H * .83;
  const iris = ch.eye || IRIS[idx % IRIS.length];
  const ink = '#2a1a18';
  g.lineCap = 'round'; g.lineJoin = 'round';
  const hairC = ch.hair && !['#d9dde3', '#e6e8ee', '#cfd3d9', '#cfd9f5', '#e9b44c', '#f1d36a'].includes(ch.hair) ? shade(ch.hair, -.35) : '#7b6a5a';
  if (kind === 'robot') {
    const glow = { happy: ch.eye, sad: '#6a8cff', surprised: '#ffe14d', angry: '#ff4040' }[expr];
    for (const s of [-1, 1]) {
      const x = cx + s * dx; g.fillStyle = '#16202b'; rr(g, x - rx - 10, ey - ry - 8, 2 * rx + 20, 2 * ry + 16, 22); g.fill();
      const gr = g.createLinearGradient(0, ey - ry, 0, ey + ry); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, glow); gr.addColorStop(1, shade(glow, -.3));
      g.fillStyle = gr; rr(g, x - rx, ey - ry, 2 * rx, 2 * ry, 16); g.fill();
      g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, x - rx + 8, ey - ry + 8, rx * .7, ry * .35, 6); g.fill();
    }
    g.strokeStyle = '#16202b'; g.lineWidth = 14; g.fillStyle = '#16202b';
    g.beginPath();
    if (expr === 'happy') { g.moveTo(cx - 70, my - 20); g.quadraticCurveTo(cx, my + 50, cx + 70, my - 20); g.stroke(); }
    else if (expr === 'sad') { g.moveTo(cx - 70, my + 10); g.quadraticCurveTo(cx, my - 40, cx + 70, my + 10); g.stroke(); }
    else if (expr === 'surprised') { rr(g, cx - 24, my - 30, 48, 62, 16); g.fill(); }
    else { g.moveTo(cx - 80, my); for (let i = 0; i < 4; i++) g.lineTo(cx - 80 + 40 * (i + 1), my + (i % 2 ? 0 : -22)); g.stroke(); }
    return c;
  }
  // brows
  const bw = cute ? 15 : 17; const by = ey - ry - (cute ? 38 : 34);
  if (kind !== 'alien') for (const s of [-1, 1]) {
    const x = cx + s * dx, bl = rx + 18; let yin = by, yout = by;
    if (expr === 'sad') { yin = by - 16; yout = by + 12; } if (expr === 'angry') { yin = by + 20; yout = by - 14; } if (expr === 'surprised') { yin = by - 22; yout = by - 22; }
    g.strokeStyle = kind === 'ghost' ? '#8a97bd' : hairC; g.lineWidth = bw;
    g.beginPath(); g.moveTo(x - s * -bl, yin); g.quadraticCurveTo(x, (yin + yout) / 2 - 12, x + s * bl, yout); g.stroke();
  }
  for (const s of [-1, 1]) {
    const x = cx + s * dx;
    if (kind === 'alien') {
      g.save(); g.translate(x, ey + 6); g.rotate(-s * .28); g.fillStyle = '#0b0b12'; g.beginPath(); g.ellipse(0, 0, rx * 1.5, ry * 1.55, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-rx * .4, -ry * .5, rx * .35, ry * .3, 0, 0, 7); g.fill(); g.restore(); continue;
    }
    // sclera
    const sg = g.createLinearGradient(0, ey - ry, 0, ey + ry); sg.addColorStop(0, '#d9dde8'); sg.addColorStop(.35, '#ffffff'); sg.addColorStop(1, '#f4f6fb');
    g.fillStyle = sg; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill();
    // iris
    const ir = rx * .86, iy = ey + ry * .08;
    const ig = g.createRadialGradient(x, iy + ry * .18, ir * .1, x, iy, ir * 1.15); ig.addColorStop(0, shade(iris, .45)); ig.addColorStop(.55, iris); ig.addColorStop(1, shade(iris, -.45));
    g.save(); g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.clip();
    g.fillStyle = kind === 'ghost' ? '#1c2233' : ig; g.beginPath(); g.ellipse(x, iy, ir, Math.min(ry * .92, ir * 1.25), 0, 0, 7); g.fill();
    g.fillStyle = '#10121c'; g.beginPath(); g.ellipse(x, iy, ir * .42, ir * .52, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - rx, ey - ry, 2 * rx, ry * .35); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - rx * .32, ey - ry * .32, rx * .24, rx * .24, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(x + rx * .3, ey + ry * .34, rx * .11, rx * .11, 0, 0, 7); g.fill();
    // lid line
    g.strokeStyle = ink; g.lineWidth = cute ? 12 : 11; g.beginPath(); g.ellipse(x, ey, rx + 3, ry + 3, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    if (expr === 'angry') { g.fillStyle = 'rgba(0,0,0,0)'; }
    if (ch.lashes && cute) { g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * rx, ey - ry * .55); g.lineTo(x + s * (rx + 26), ey - ry * .85); g.moveTo(x + s * rx * .95, ey - ry * .25); g.lineTo(x + s * (rx + 24), ey - ry * .38); g.stroke(); }
    if (expr === 'sad' && s > 0) { g.fillStyle = 'rgba(120,200,255,.85)'; g.beginPath(); g.moveTo(x + rx * .4, ey + ry + 6); g.quadraticCurveTo(x + rx * .9, ey + ry + 50, x + rx * .4, ey + ry + 62); g.quadraticCurveTo(x - rx * .1, ey + ry + 40, x + rx * .4, ey + ry + 6); g.fill(); }
    if (expr === 'angry') { g.fillStyle = 'rgba(0,0,0,.0)'; }
  }
  // blush
  if (cute && kind !== 'alien') for (const s of [-1, 1]) { const gr = g.createRadialGradient(cx + s * (dx + 70), my - 70, 4, cx + s * (dx + 70), my - 70, 56); gr.addColorStop(0, expr === 'angry' ? 'rgba(255,90,100,.25)' : 'rgba(255,110,130,.5)'); gr.addColorStop(1, 'rgba(255,110,130,0)'); g.fillStyle = gr; g.fillRect(cx + s * (dx + 70) - 60, my - 130, 120, 120); }
  else if (!cute) for (const s of [-1, 1]) { const gr = g.createRadialGradient(cx + s * (dx + 20), my - 40, 2, cx + s * (dx + 20), my - 40, 36); gr.addColorStop(0, 'rgba(255,110,120,.3)'); gr.addColorStop(1, 'rgba(255,110,120,0)'); g.fillStyle = gr; g.fillRect(cx + s * (dx + 20) - 40, my - 80, 80, 80); }
  if (ch.role === 'ninja') return c;
  // mouth
  const mw = cute ? 62 : 70; const dark = '#4a1218';
  g.strokeStyle = dark; g.lineWidth = 11;
  if (expr === 'happy') {
    g.fillStyle = '#9c2a3a'; g.beginPath(); g.moveTo(cx - mw, my - 28); g.quadraticCurveTo(cx, my + 100, cx + mw, my - 28); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - mw, my - 30, 2 * mw, 24); g.fillStyle = '#e8606e'; g.beginPath(); g.ellipse(cx, my + 44, 34, 24, 0, 0, 7); g.fill(); g.restore();
  } else if (expr === 'sad') { g.beginPath(); g.moveTo(cx - mw * .8, my + 28); g.quadraticCurveTo(cx, my - 36, cx + mw * .8, my + 28); g.stroke(); }
  else if (expr === 'surprised') { g.fillStyle = '#7a1c2a'; g.beginPath(); g.ellipse(cx, my + 14, 26, 36, 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - mw * .75, my + 26); g.lineTo(cx - mw * .25, my + 4); g.lineTo(cx + mw * .25, my + 22); g.lineTo(cx + mw * .75, my); g.stroke(); }
  if (ch.role === 'villain' && expr === 'happy') { g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 40 - 12, my - 24); g.lineTo(cx + s * 40 + 12, my - 24); g.lineTo(cx + s * 40, my + 8); g.fill(); } }
  return c;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ---------------- builder ----------------
export function buildCharacter(ch, style, expr, idx = 0) {
  const G = new THREE.Group(); const cute = style === 'cute';
  const sk = ch.skin, top = ch.top, top2 = ch.top2, bot = ch.bottom, shoes = ch.shoes, hc = ch.hair, out = ch.outfit, acc = ch.acc || [];
  const ghost = !!ch.ghost;
  const SK = { r: .55, cc: .25 }; const GL = { r: .35, cc: .6 };
  const gop = ghost ? { op: .93 } : {};
  const has = a => acc.includes(a);
  // ---- dimensions ----
  let D;
  if (!cute) D = { shoeH: .3, legH: 1.45, legW: .62, legX: .33, torsoW: 1.5, torsoH: 1.6, torsoD: .85, armW: .5, armH: 1.5, armX: .99,
    head: { y: 4.22, w: 1.55, h: 1.55, d: 1.55 } };
  else D = { shoeH: .3, legH: .95, legW: .4, legX: .3, torsoW: 1.15, torsoH: 1.25, torsoD: .8, armW: .3, armH: 1.15, armX: .78,
    head: { y: 3.5, w: 2.3, h: 2.0, d: 2.1 } };
  const legTop = D.shoeH + D.legH, torsoBot = legTop - .02, torsoTop = torsoBot + D.torsoH;
  const torsoY = torsoBot + D.torsoH / 2;
  D.head.y = cute ? torsoTop + 1.12 : torsoTop + .06 + D.head.h / 2;
  const H = D.head;
  const bodyG = new THREE.Group(); G.add(bodyG);
  const dressLike = ['dress', 'gown', 'robe', 'ghost'].includes(out);

  // ---- behind: capes, wings, tails ----
  for (const a of acc) {
    if (a === 'cape_red' || a === 'cape_dark') {
      const c = a === 'cape_red' ? '#c8323a' : '#4b1e78';
      const m = rb(D.torsoW + .5, D.torsoH + 1.35, .12, c, .06, { r: .7, cc: .1 }); put(bodyG, m, 0, torsoTop - (D.torsoH + 1.35) / 2 + .05, -D.torsoD / 2 - .12); m.rotation.x = .07;
    }
    if (a === 'fairywings') for (const s of [-1, 1]) {
      const w1 = sp(1, '#bfeeff', { op: .72, r: .2, cc: 1 }, .85, 1.25, .08); put(bodyG, w1, s * 1.05, torsoTop - .1, -D.torsoD / 2 - .1); w1.rotation.z = -s * .55;
      const w2 = sp(1, '#d9f7e8', { op: .72, r: .2, cc: 1 }, .6, .85, .08); put(bodyG, w2, s * .85, torsoTop - 1.05, -D.torsoD / 2 - .08); w2.rotation.z = s * .5;
    }
    if (a === 'dragonwings') for (const s of [-1, 1]) {
      const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 1.4, .9); sh.lineTo(s * 1.15, .3); sh.lineTo(s * 1.5, -.2); sh.lineTo(s * 1.0, -.25); sh.lineTo(s * .8, -.8); sh.lineTo(0, -.4); sh.closePath();
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .08, bevelEnabled: true, bevelSize: .05, bevelThickness: .04, bevelSegments: 3 }), mat('#c9452c', { r: .5 }));
      put(bodyG, m, s * .3, torsoTop - .35, -D.torsoD / 2 - .15);
    }
    if (a === 'dragontail') {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(.2, legTop + .2, -.4), new THREE.Vector3(.8, legTop - .1, -.7), new THREE.Vector3(1.35, legTop + .35, -.5), new THREE.Vector3(1.55, legTop + 1.0, -.3)]);
      const t = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, .14, 16), mat('#e8552a', { r: .5 })); t.castShadow = true; bodyG.add(t);
      const tip = cone(.2, .4, '#ffd447', GL); put(bodyG, tip, 1.55, legTop + 1.25, -.3); 
    }
  }
  // ---- legs ----
  if (!ghost) for (const s of [-1, 1]) {
    const lc = (out === 'dress' || out === 'gown' || out === 'robe') ? sk : bot;
    if (cute) { const l = cap(D.legW / 2, D.legH - D.legW, lc, SK); put(bodyG, l, s * D.legX, D.shoeH + D.legH / 2, 0); }
    else { const l = rb(D.legW, D.legH + .1, D.legW + .08, lc, .12, SK); put(bodyG, l, s * D.legX, D.shoeH + D.legH / 2 - .02, 0); }
    // sock/shoe
    if (cute) { const sh = sp(.34, shoes, GL, 1, .62, 1.35); put(bodyG, sh, s * D.legX, .2, .1); }
    else { const sh = rb(D.legW + .08, D.shoeH + .12, D.legW + .45, shoes, .13, GL); put(bodyG, sh, s * D.legX, D.shoeH / 2 + .02, .14); const sole = rb(D.legW + .1, .08, D.legW + .47, shade(shoes, .5), .04, { r: .6 }); put(bodyG, sole, s * D.legX, .04, .14); }
  }
  // ---- torso ----
  const topM = ghost ? '#eef3ff' : top;
  if (cute) { const t = rb(D.torsoW, D.torsoH, D.torsoD, topM, .42, { r: .55, ...gop }); put(bodyG, t, 0, torsoY, 0); }
  else { const t = rb(D.torsoW, D.torsoH, D.torsoD, topM, .16, { r: .55, ...gop }); put(bodyG, t, 0, torsoY, 0); }
  const fz = D.torsoD / 2;
  const front = (m, x, y, z = 0) => put(bodyG, m, x, y, fz + z);
  // skirt / robe
  if (dressLike) {
    const hem = out === 'dress' ? legTop - (cute ? .55 : .6) : out === 'gown' ? .28 : out === 'robe' ? .22 : 0.02;
    const waist = torsoBot + .35, wR = D.torsoW / 2 + .02, hR = out === 'dress' ? wR + (cute ? .35 : .4) : out === 'gown' ? wR + .85 : out === 'robe' ? wR + .55 : wR + .55;
    const pts = []; const n = 14;
    for (let i = 0; i <= n; i++) { const t = i / n; let r = wR + (hR - wR) * Math.pow(t, 1.3); let y = waist + (hem - waist) * t; if (out === 'ghost') r += Math.sin(t * 3) * .05; pts.push(new THREE.Vector2(r, y)); }
    const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 56), mat(out === 'ghost' ? '#eef3ff' : bot, { r: .6, cc: .2, side: THREE.DoubleSide, ...gop }));
    if (ghost) { /* wavy hem */ const pos = lathe.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); if (y < hem + .02) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); pos.setY(i, y + Math.sin(a * 6) * .09); } } lathe.geometry.computeVertexNormals(); }
    lathe.scale.set(1, 1, D.torsoD / D.torsoW + .35); put(bodyG, lathe, 0, 0, 0);
    if (out !== 'ghost') { const belt = tor(wR + .01, .07, top2, GL); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 1.0, 1); belt.scale.y = D.torsoD / D.torsoW + .35; put(bodyG, belt, 0, waist + .02, 0); }
  }
  // outfit details
  detail();
  function detail() {
    if (out === 'blazer' || out === 'blazer2') {
      const sh = new THREE.Shape(); sh.moveTo(-.34, 0); sh.lineTo(.34, 0); sh.lineTo(0, -.8); sh.closePath();
      const w = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), mat('#ffffff', { r: .6 })); front(w, 0, torsoTop - .04, -.0);
      if (out === 'blazer') { const t = new THREE.Shape(); t.moveTo(-.1, 0); t.lineTo(.1, 0); t.lineTo(.14, -.65); t.lineTo(0, -.8); t.lineTo(-.14, -.65); t.closePath(); const tm = new THREE.Mesh(new THREE.ExtrudeGeometry(t, { depth: .05, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2 }), mat(top2, GL)); front(tm, 0, torsoTop - .12, .03); }
      else { front(sp(.1, top2, GL), 0, torsoTop - .22, .06); }
      for (let i = 0; i < 2; i++) front(sp(.07, '#ffd447', { r: .25, cc: .9, m: .5 }), 0, torsoTop - .95 - i * .27, .02);
      if (out === 'blazer' && !cute) { const e = rb(.28, .32, .04, '#ffd447', .08, GL); front(e, -.42, torsoTop - .75, .0); }
    }
    if (out === 'apron') {
      front(rb(D.torsoW - .25, D.torsoH - .35, .06, '#ffffff', .12, { r: .5 }), 0, torsoY - .15, .03);
      front(rb(.55, .32, .05, '#ececec', .08), 0, torsoBot + .55, .08);
      front(rb(.42, .28, .05, '#ffffff', .06), 0, torsoTop - .08, .02);
    }
    if (out === 'armor') {
      front(rb(D.torsoW - .3, D.torsoH * .55, .14, shade(top, .2), .1, { r: .3, cc: .8, m: .4 }), 0, torsoY + .2, .02);
      front(rb(D.torsoW + .02, .2, .08, '#8a5a2b', .04), 0, torsoBot + .4, .02); front(rb(.3, .24, .1, '#ffd447', .05, { r: .25, cc: .9, m: .6 }), 0, torsoBot + .4, .06);
      for (const s of [-1, 1]) put(bodyG, sp(.34, shade(top, .12), { r: .3, cc: .8, m: .4 }, 1, .7, 1), s * (D.torsoW / 2 + .16), torsoTop - .1, 0);
    }
    if (out === 'robe') {
      front(rb(.08, D.torsoH - .1, .05, top2, .02), 0, torsoY, .03); 
      front(star(.22, top2), -.2, torsoY + .05, .03).rotation.z = 0;
      const col2 = tor(.5, .1, top2, GL); col2.rotation.x = Math.PI / 2; col2.scale.y = .7; put(bodyG, col2, 0, torsoTop - .02, 0);
    }
    if (out === 'stripes') for (let i = 0; i < 4; i++) { put(bodyG, rb(D.torsoW + .03, .2, D.torsoD + .03, top2, .08, { r: .5 }), 0, torsoBot + .22 + i * .36, 0); }
    if (out === 'hoodie') {
      const hd = tor(.5, .22, shade(top, -.1), { r: .55 }); hd.rotation.x = Math.PI / 2 - .35; hd.scale.set(1.1, 1, 1); put(bodyG, hd, 0, torsoTop + .02, -.05);
      front(rb(1.0, .42, .06, shade(top, -.1), .12), 0, torsoBot + .42, .03);
      for (const s of [-1, 1]) front(cap(.035, .55, top2, GL), s * .18, torsoTop - .5, .05);
    }
    if (out === 'plaid') {
      for (let i = -2; i <= 2; i++) front(rb(.1, D.torsoH - .05, .03, top2, .02, { r: .6 }), i * .28, torsoY, .005);
      for (let i = 0; i < 4; i++) front(rb(D.torsoW - .06, .1, .03, top2, .02, { r: .6 }), 0, torsoBot + .22 + i * .38, .02);
      front(rb(.34, .14, .06, shade(top, .3), .05), 0, torsoTop - .02, .0);
    }
    if (out === 'cardigan') { front(rb(.7, D.torsoH - .05, .05, top2, .04), 0, torsoY, .03); for (let i = 0; i < 3; i++) front(sp(.055, '#3a2a1c', GL), 0, torsoY + .4 - i * .38, .08); }
    if (out === 'tshirt') {
      if (ch.id === 'rex' || ch.id === 'mia') { const s = star(.3, ch.id === 'mia' ? '#e8552a' : '#ffd447'); front(s, 0, torsoY + .05, .04); s.position.x = 0; }
      if (ch.id === 'bobo') { front(sp(.22, '#ffd447', GL, 1, 1, .3), 0, torsoY, .04); }
    }
    if (out === 'dress' || out === 'gown') { const col2 = tor(.28, .06, top2, GL); col2.rotation.x = Math.PI / 2 - .2; put(bodyG, col2, 0, torsoTop - .05, .12); if (ch.id === 'luna') front(sp(.16, '#ffd447', GL, 1, 1, .4), 0, torsoY + .1, .04); }
    if (out === 'robot') {
      front(rb(.9, .7, .08, '#2b3643', .08, { r: .4, m: .3 }), 0, torsoY + .12, .03);
      ['#35e0ff', '#ffe14d', '#ff5d5d'].forEach((c, i) => front(sp(.09, c, { r: .2, cc: 1 }), -.27 + i * .27, torsoY + .12, .1));
      front(rb(D.torsoW - .2, .1, .06, '#5d6a79', .03, { m: .5 }), 0, torsoBot + .22, .03);
    }
    if (out === 'ninja') { const sash = tor(D.torsoW / 2 - .02, .11, top2, { r: .55 }); sash.rotation.x = Math.PI / 2; sash.scale.y = D.torsoD / D.torsoW + .05; put(bodyG, sash, 0, torsoBot + .32, 0); put(bodyG, rb(.14, .7, .06, top2, .03), .25, torsoBot - .05, D.torsoD / 2 + .08); put(bodyG, rb(.14, .55, .06, top2, .03), -.05, torsoBot - .0, D.torsoD / 2 + .08); }
    if (out === 'suit') front(rb(.7, D.torsoH * .5, .06, top2, .1, { r: .4, cc: .6 }), 0, torsoY + .1, .03);
  }
  // ---- arms ----
  const slong = ch.sleeve === 'long';
  for (const s of [-1, 1]) {
    const arm = new THREE.Group(); const sy = torsoTop - (cute ? .22 : .2);
    arm.position.set(s * D.armX, sy, 0); arm.rotation.z = s * (cute ? .32 : .1); bodyG.add(arm);
    if (cute) {
      const r = D.armW / 2, L = D.armH;
      const fore = cap(r, L - 2 * r, sk, SK); put(arm, fore, 0, -L / 2, 0);
      const slL = slong ? L * .7 : L * .38; const sl = cap(r * 1.14, slL - 2 * r * 1.14, ghost ? top : top, { r: .55, ...gop }); put(arm, sl, 0, -slL / 2 + .02, 0);
      put(arm, sp(r * 1.25, sk, SK), 0, -L - .02, 0);
    } else {
      const L = D.armH, w = D.armW;
      const hand = rb(w - .06, .5, w - .06, sk, .15, SK); put(arm, hand, 0, -L + .25, 0);
      const slL = slong ? L - .42 : L * .42; const sl = rb(w, slL, w, top, .17, { r: .55, ...gop }); put(arm, sl, 0, -slL / 2, 0);
      const cuff = rb(w + .04, .16, w + .04, shade(slong ? top : top, -.12), .08, { r: .55 }); if (slong) put(arm, cuff, 0, -slL + .05, 0);
      if (out === 'armor') put(arm, rb(w + .08, .28, w + .08, shade(top, .12), .1, { r: .3, m: .4 }), 0, -.1, 0);
    }
  }
  put(bodyG, cyl(cute ? .22 : .3, cute ? .26 : .34, .3, ghost ? '#f2f6ff' : sk, SK), 0, torsoTop + .02, 0);
  // ---- head ----
  const headG = new THREE.Group(); headG.position.set(0, H.y, 0); G.add(headG);
  const skinM = ghost ? '#f2f6ff' : sk;
  let hm;
  if (cute) { hm = sp(1, skinM, { r: .55, cc: .25, ...gop }, H.w / 2, H.h / 2, H.d / 2); }
  else hm = rb(H.w, H.h, H.d, skinM, .3, { r: .55, cc: .25, ...gop });
  put(headG, hm, 0, 0, 0);
  // ears
  if (ch.hairstyle !== 'hood') for (const s of [-1, 1]) {
    const e = cute ? sp(.2, sk, SK, .7, 1, .6) : sp(.17, sk, SK, .65, 1, 1);
    if (ghost) e.material = mat('#f2f6ff', gop);
    put(headG, e, s * (H.w / 2 - .01), -.05, 0);
  }
  // nose
  if ((!ch.eyes || ch.eyes === 'normal' || ch.eyes === 'ghost') && ch.role !== 'ninja') { const n = sp(.09, shade(skinM, -.04), SK, 1, .8, .8); put(headG, n, 0, cute ? -.12 : -.2, H.d / 2 + (cute ? -.02 : .0)); n.position.z = cute ? H.d / 2 * .985 : H.d / 2 + .02; }
  // face decal
  const idx0 = ROSTER_INDEX[ch.id] ?? 0;
  const cv = faceCanvas(ch, expr, style, idx0); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const fm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  fm.toneMapped = false;
  if (cute) {
    const dphi = 1.78, dth = 1.18; const g = new THREE.SphereGeometry(1.004, 64, 40, Math.PI / 2 - dphi / 2, dphi, Math.PI / 2 - dth / 2 + .06, dth);
    const m = new THREE.Mesh(g, fm); m.scale.set(H.w / 2, H.h / 2, H.d / 2); headG.add(m);
  } else {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.22), fm); m.position.set(0, -.1, H.d / 2 + ((has('beard') || has('longbeard')) ? .11 : .004)); headG.add(m);
  }
  hairAndHats(headG, H);
  function hairAndHats(hg, H) {
    const hs = ch.hairstyle; const hm_ = { r: .45, cc: .55 }; const hcl = ghost ? '#cfd9f5' : hc;
    const top_ = H.h / 2;
    if (hs && hs !== 'none') {
      if (!cute) {
        // blocky hair
        const capH = hs === 'hood' ? H.h * .5 : hs === 'tuft' ? H.h * .22 : H.h * .3;
        if (hs !== 'bald') { put(hg, rb(H.w * 1.07, capH, H.d * 1.07, hcl, .38, hm_), 0, top_ - capH / 2 + .02, -.02); }
        if (hs === 'bald') for (const s of [-1, 1]) put(hg, sp(.16, hcl, hm_, .7, 1.4, 1), s * (H.w / 2 + .02), .1, 0);
        // fringe bumps
        if (!['hood', 'tuft', 'bald', 'spiky'].includes(hs)) { put(hg, rb(H.w * 1.0, .26, .3, hcl, .12, hm_), 0, top_ - capH + .1, H.d / 2 - .04).rotation.x = .06; for (const s2 of [-1, 1]) put(hg, rb(.3, .42, .3, hcl, .12, hm_), s2 * (H.w / 2 - .1), top_ - capH - .03, H.d / 2 - .12); }
        if (hs === 'spiky') put(hg, rb(H.w * 1.0, .32, .3, hcl, .14, hm_), 0, top_ - capH + .1, H.d / 2 - .02);
        if (hs === 'long') { put(hg, rb(H.w * 1.12, H.h * 1.25, .5, hcl, .25, hm_), 0, -.1, -H.d / 2 + .1); for (const s of [-1, 1]) put(hg, rb(.28, H.h * 1.0, H.d * .85, hcl, .12, hm_), s * (H.w / 2 + .08), -.12, -.1); }
        if (hs === 'bob') { put(hg, rb(H.w * 1.12, H.h * .8, .6, hcl, .25, hm_), 0, .05, -H.d / 2 + .1); for (const s of [-1, 1]) put(hg, rb(.26, H.h * .6, H.d * .8, hcl, .12, hm_), s * (H.w / 2 + .08), .1, -.1); }
        if (hs === 'ponytail') { put(hg, sp(.3, hcl, hm_), H.w / 2 + .12, .55, -.35); const tl = cap(.2, .9, hcl, hm_); put(hg, tl, H.w / 2 + .3, -.05, -.4).rotation.z = .25; }
        if (hs === 'bun') put(hg, sp(.42, hcl, hm_), 0, top_ + .38, -.1);
        if (hs === 'pigtails') for (const s of [-1, 1]) { put(hg, sp(.34, hcl, hm_), s * (H.w / 2 + .3), .2, -.1); put(hg, cap(.2, .75, hcl, hm_), s * (H.w / 2 + .38), -.5, -.1); }
        if (hs === 'tuft') { const t = cone(.14, .4, hcl, hm_); put(hg, t, .05, top_ + .22, .1).rotation.z = -.3; }
        if (hs === 'spiky') {
          const n = 5; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2; const x = a * .55, h = .85 - Math.abs(a) * .25 + (i % 2) * .12; const c = cone(.3, h, hcl, hm_); put(hg, c, x, top_ + h / 2 - .02, -.05).rotation.z = -a * .4; put(hg, sp(.1, hcl, hm_), x + Math.sin(a * .4) * h / 2 * .92, top_ + h - .05, -.05); }
          for (const [x, z] of [[-.3, -.4], [.3, -.4], [0, -.55]]) { const c = cone(.22, .7, hcl, hm_); put(hg, c, x, top_ + .3, z).rotation.x = -.5; }
        }
        if (hs === 'hood') { put(hg, rb(H.w * 1.18, H.h * 1.35, H.d * .75, hcl, .4, { r: .6, cc: .15 }), 0, -.1, -H.d * .25); put(hg, rb(H.w * 1.0, .2, .2, shade(hcl, .1), .08), 0, top_ - capH + .18, H.d / 2 + .1); }
      } else {
        // cute hair: shell
        if (hs !== 'bald') {
          const shellH = hs === 'hood' ? 1.75 : hs === 'tuft' ? 0.6 : 1.45;
          const g = new THREE.SphereGeometry(1, 56, 36, 0, Math.PI * 2, 0, shellH);
          const shell = new THREE.Mesh(g, mat(hcl, { ...hm_, side: THREE.DoubleSide })); shell.scale.set(H.w / 2 * 1.045, H.h / 2 * 1.05, H.d / 2 * 1.05); shell.rotation.x = -.38; shell.castShadow = true; hg.add(shell);
        } else for (const s of [-1, 1]) put(hg, sp(.2, hcl, hm_, .7, 1.4, 1), s * (H.w / 2 + .02), .15, 0);
        if (!['hood', 'tuft', 'bald'].includes(hs)) for (let i = -4; i <= 4; i++) { const x = i * .24; put(hg, sp(.3, hcl, hm_, 1, .75, .5), x, top_ * .8 - Math.abs(i) * .06, H.d / 2 * .9 - Math.abs(i) * .075); }
        if (hs === 'long') { put(hg, sp(1, hcl, hm_, 1.12, 1.45, .55), 0, -.55, -.62); for (const s of [-1, 1]) put(hg, cap(.3, 1.4, hcl, hm_), s * (H.w / 2 - .05), -.9, .05); }
        if (hs === 'bob') { put(hg, sp(1, hcl, hm_, 1.12, 1.0, .6), 0, -.2, -.6); for (const s of [-1, 1]) put(hg, cap(.28, .8, hcl, hm_), s * (H.w / 2 - .03), -.45, .05); }
        if (hs === 'ponytail') { put(hg, sp(.34, hcl, hm_), H.w / 2 + .05, .85, -.4); const tl = cap(.24, 1.1, hcl, hm_); put(hg, tl, H.w / 2 + .35, .1, -.45).rotation.z = .3; }
        if (hs === 'bun') put(hg, sp(.5, hcl, hm_), 0, top_ + .35, -.15);
        if (hs === 'pigtails') for (const s of [-1, 1]) { put(hg, sp(.42, hcl, hm_), s * (H.w / 2 + .35), .45, -.1); put(hg, cap(.26, .9, hcl, hm_), s * (H.w / 2 + .45), -.35, -.1); }
        if (hs === 'tuft') { const t = cone(.16, .5, hcl, hm_); put(hg, t, .05, top_ + .2, .15).rotation.z = -.3; }
        if (hs === 'spiky') { const n = 5; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2; const h = .95 - Math.abs(a) * .3 + (i % 2) * .15; const c = cone(.36, h, hcl, hm_); put(hg, c, a * .75, top_ + h / 2 - .22 - Math.abs(a) * .18, -.1).rotation.z = -a * .6; put(hg, sp(.12, hcl, hm_), a * .75 + Math.sin(a * .6) * h / 2 * .95, top_ + h - .26 - Math.abs(a) * .18, -.1); } }
        if (hs === 'hood') { put(hg, sp(1, hcl, { r: .6, cc: .15 }, 1.25, 1.6, 1.1), 0, -.35, -.35); }
      }
    }
    // accessories on head
    const topY = H.h / 2;
    for (const a of acc) {
      if (a === 'glasses') for (const s of [-1, 1]) { const t = tor(cute ? .42 : .3, .045, '#3a3a46', { r: .3, m: .4 }); put(hg, t, s * (cute ? .46 : .36), cute ? .02 : .14, H.d / 2 + (cute ? .02 : .03)); }
      if (a === 'glasses') put(hg, rb(cute ? .1 : .1, .05, .05, '#3a3a46', .02), 0, cute ? .03 : .15, H.d / 2 + .04);
      if (a === 'beard') { const b = sp(1, hc, hm_, H.w / 2 * .92, .62, H.d / 2 * .82); put(hg, b, 0, -H.h / 2 + .38, cute ? .06 : .24); }
      if (a === 'longbeard') { const b = cone(H.w * .46, 2.1, hc, hm_, 40); b.rotation.x = Math.PI; put(hg, b, 0, -H.h / 2 - .45, cute ? .2 : .42); b.scale.z = .55; put(hg, sp(.5, hc, hm_, 1.2, .8, .7), 0, -H.h / 2 + .45, cute ? .25 : .5); }
      if (a === 'mustache') for (const s of [-1, 1]) { const m = cap(.075, .38, ch.hair === '#cfd3d9' ? '#aeb3bb' : hc, hm_); m.rotation.z = Math.PI / 2 + s * .25; put(hg, m, s * .2, cute ? -.35 : -.32, H.d / 2 + (cute ? -.08 : .06)); }
      if (a === 'crown') { const base = cyl(.62, .58, .22, '#ffd447', { r: .25, cc: .9, m: .6 }); put(hg, base, 0, topY + .1, -.02); for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2; const c = cone(.1, .34, '#ffd447', { r: .25, cc: .9, m: .6 }, 16); put(hg, c, Math.sin(t) * .56, topY + .38, Math.cos(t) * .56 - .02); put(hg, sp(.06, i % 2 ? '#e8403a' : '#3fa0ff', { r: .15, cc: 1 }), Math.sin(t) * .56, topY + .58, Math.cos(t) * .56 - .02); } }
      if (a === 'wizardhat') { const brim = cyl(1.25, 1.25, .1, ch.top, { r: .5 }); put(hg, brim, 0, topY - .05 + .12, 0); const c = cone(.78, 1.9, ch.top, { r: .5 }); put(hg, c, 0, topY + 1.0, 0).rotation.z = .12; put(hg, tor(.7, .07, '#ffd447', GL), 0, topY + .22, 0).rotation.x = Math.PI / 2; put(hg, star(.2, '#ffd447'), .12, topY + .8, .7); }
      if (a === 'chefhat') { put(hg, cyl(.72, .68, .5, '#ffffff', { r: .6 }), 0, topY + .05, 0); for (const [x, z, y] of [[-.4, 0, .65], [.4, 0, .65], [0, .0, .85], [0, .38, .6], [0, -.38, .6]]) put(hg, sp(.46, '#ffffff', { r: .6 }), x, topY + y, z); }
      if (a === 'helmet') { const g = new THREE.SphereGeometry(1, 48, 28, 0, Math.PI * 2, 0, 1.55); const m = new THREE.Mesh(g, mat('#aab3c0', { r: .25, cc: .9, m: .6, side: THREE.DoubleSide })); m.scale.set(H.w / 2 * 1.08, H.h / 2 * 1.06, H.d / 2 * 1.08); m.castShadow = true; hg.add(m); put(hg, rb(H.w * 1.1, .14, H.d * 1.1, '#8d96a4', .06, { m: .6, r: .3 }), 0, topY * .35, 0); const pl = cone(.2, .9, '#d33a3a', { r: .5 }); put(hg, pl, 0, topY + .55, -.1).rotation.x = -.3; }
      if (a === 'piratehat') { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 28), mat('#1e1e26', { r: .5 })); m.scale.set(1.6, .45, 1.2); put(hg, m, 0, topY + .05, 0); put(hg, sp(1, '#1e1e26', { r: .5 }, .85, .55, .8), 0, topY + .35, -.05); put(hg, sp(.2, '#f4f4f4', GL, 1, 1, .4), 0, topY + .3, .7); }
      if (a === 'eyepatch') { put(hg, sp(.3, '#1e1e26', GL, 1, 1, .35), cute ? .46 : .36, cute ? .02 : .14, H.d / 2 + .03); const st = rb(H.w * 1.02, .06, H.d * 1.02, '#1e1e26', .03); st.rotation.z = .3; put(hg, st, 0, .22, 0); }
      if (a === 'ninjahood') {
        const dk = mat('#26262e', { r: .6, cc: .1 });
        if (!cute) { const t1 = new THREE.Mesh(new RoundedBoxGeometry(H.w * 1.07, H.h * .36, H.d * 1.07, 6, .28), dk); put(hg, t1, 0, topY - .18, 0); const t2 = new THREE.Mesh(new RoundedBoxGeometry(H.w * 1.07, H.h * .36, H.d * 1.07, 6, .28), dk); put(hg, t2, 0, -topY + .17, 0); }
        else { const g1 = new THREE.SphereGeometry(1, 56, 30, 0, Math.PI * 2, 0, 1.02); const m1 = new THREE.Mesh(g1, mat('#26262e', { r: .6, cc: .1, side: THREE.DoubleSide })); m1.scale.set(H.w / 2 * 1.05, H.h / 2 * 1.05, H.d / 2 * 1.05); m1.castShadow = true; hg.add(m1); const g2 = new THREE.SphereGeometry(1, 56, 30, 0, Math.PI * 2, 1.95, Math.PI - 1.95); const m2 = new THREE.Mesh(g2, mat('#26262e', { r: .6, cc: .1, side: THREE.DoubleSide })); m2.scale.set(H.w / 2 * 1.05, H.h / 2 * 1.05, H.d / 2 * 1.05); m2.castShadow = true; hg.add(m2); }
        const band = tor(H.w / 2 * 1.04, .1, '#c0242e', { r: .5 }); band.rotation.x = Math.PI / 2; band.scale.y = H.d / H.w; put(hg, band, 0, topY * (cute ? .52 : .5), 0);
        put(hg, rb(.8, .2, .06, '#c0242e', .04), -.55, topY * .5, -H.d / 2 * 1.05); put(hg, rb(.7, .2, .06, '#c0242e', .04), -.35, topY * .4 - .15, -H.d / 2 * 1.08).rotation.z = .3; }
      if (a === 'horns') for (const s of [-1, 1]) { const c = cone(.14, .6, '#ffe4a8', GL); put(hg, c, s * .5, topY + .1, .05).rotation.z = -s * .35; }
      if (a === 'antenna') { put(hg, cyl(.05, .05, .6, '#6d7a88', { m: .5 }), 0, topY + .3, 0); put(hg, sp(.14, '#ff5d5d', { r: .2, cc: 1 }), 0, topY + .65, 0); for (const s of [-1, 1]) put(hg, rb(.18, .5, .5, '#6d7a88', .08, { m: .5 }), s * (H.w / 2 + .05), -.05, 0); }
      if (a === 'antennaballs') for (const s of [-1, 1]) { const c = cap(.04, .6, '#6bb84c', hm_); put(hg, c, s * .4, topY + .35, 0).rotation.z = -s * .35; put(hg, sp(.14, '#c9ff7a', { r: .2, cc: 1 }), s * .58, topY + .72, 0); }
      if (a === 'hairclip') put(hg, rb(.3, .1, .08, '#ff7bb0', .04, GL), cute ? -.55 : -.45, topY * (cute ? .55 : .62), H.d / 2 * (cute ? .8 : 1) + .04);
      if (a === 'earrings') for (const s of [-1, 1]) put(hg, sp(.07, '#ffd447', { r: .2, cc: 1, m: .7 }), s * (H.w / 2 + .0), -.35, .05);
      if (a === 'pacifier') put(hg, sp(.13, '#ff7bb0', GL, 1, 1, .5), 0, cute ? -.58 : -.52, H.d / 2 + .03);
    }
  }
  // lower body group to character scale
  G.scale.setScalar(ch.scale || 1);
  return G;
}
let ROSTER_INDEX = {};
export function setIndex(m) { ROSTER_INDEX = m; }
