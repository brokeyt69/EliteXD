/* ===== EDIT ME ===== */
// Path to your own reel (e.g. 'reel.mp4'). It plays on the 3D camera's LCD. Serve the folder with a local
// server (VS Code Live Server, `npx serve`) so the browser lets WebGL read the video. Empty = generated footage.
const REEL_SRC = '';
// s = grid columns (of 12), r = frame ratio, a/b = thumbnail colors, u = link to the video
const WORK = [
  {t:'Neon Nights',c:'Music video for Halcyon Records',d:'03:42',n:'A014_C008',s:7,r:'16/9',a:'#ff5a4d',b:'#6f4cff',u:'#'},
  {t:'Born in Fire',c:'Brand film for Ember Coffee',d:'01:58',n:'A021_C002',s:5,r:'4/5',a:'#ffb02e',b:'#e060c0',u:'#'},
  {t:'Last Lap',c:'Sports edit for Tidal Cycles',d:'02:15',n:'B003_C019',s:4,r:'1/1',a:'#19c7d6',b:'#2e5bff',u:'#'},
  {t:'Pulse 30',c:'Thirty-second ad spot',d:'00:30',n:'B007_C011',s:4,r:'1/1',a:'#e060c0',b:'#19c7d6',u:'#'},
  {t:'Season Two',c:'YouTube series, 12 episodes',d:'10:21',n:'C002_C004',s:4,r:'1/1',a:'#46c35f',b:'#0f5c4a',u:'#'},
  {t:'Dust and Gold',c:'Short documentary',d:'12:04',n:'A033_C001',s:12,r:'21/9',a:'#d9a441',b:'#5a3318',u:'#'}
];
/* ===================== */

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const tcode = s => [s / 3600 | 0, s / 60 % 60 | 0, s % 60 | 0, s * 24 % 24 | 0].map(v => String(v).padStart(2, '0')).join(':');
const root = document.documentElement;

/* work contact sheet */
$('#sheet').innerHTML = WORK.map(w => `<a class="fr" href="${w.u}"${w.u === '#' ? '' : ' target="_blank" rel="noopener"'} style="--s:${w.s};--r:${w.r};--a:${w.a};--b:${w.b}"><div class="t"><b>${w.n}</b><span>${w.d}</span></div><h3>${w.t}</h3><p>${w.c}</p></a>`).join('');

/* film leader countdown */
let n = 3;
const cnt = $('#cnt'), iv = setInterval(() => { if (--n < 1) { clearInterval(iv); $('#leader').classList.add('out'); } else cnt.textContent = n; }, 600);

/* smooth scrolling (falls back to native if Lenis fails to load) */
const lenis = window.Lenis && !matchMedia('(prefers-reduced-motion:reduce)').matches ? new Lenis({ lerp: .085 }) : null;
$$('a[href^="#"]:not([href="#"])').forEach(a => a.addEventListener('click', e => {
  const t = $(a.getAttribute('href'));
  if (t && lenis) { e.preventDefault(); lenis.scrollTo(t, { offset: -60, duration: 1.4 }); }
}));

/* pointer, card tilt, before/after slider */
let tx = 0, ty = 0, mx = 0, my = 0;
addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
$$('.fr').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 14 + 'deg');
    c.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 10 + 'deg');
  });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
});
$('#rng').addEventListener('input', e => $('#cmp').style.setProperty('--x', e.target.value + '%'));

/* 3D scene: cinema camera seen from its left side, live footage on the LCD */
let draw3D = () => {};
try { (() => {
  const cv = $('#gl'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }),
    S = new THREE.Scene(), C = new THREE.PerspectiveCamera(32, 1, .1, 100), Q = Math.PI / 2;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  const size = () => { R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(innerWidth, innerHeight, false); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
  addEventListener('resize', size); size();

  /* footage canvas -> texture */
  const vc = document.createElement('canvas'); vc.width = 640; vc.height = 360;
  const g = vc.getContext('2d'), tex = new THREE.CanvasTexture(vc); tex.anisotropy = R.capabilities.getMaxAnisotropy();
  let vid;
  if (REEL_SRC) { vid = Object.assign(document.createElement('video'), { src: REEL_SRC, muted: true, loop: true, playsInline: true }); vid.play().catch(() => {}); }
  const footage = t => {
    const W = 640, H = 360, k = (Math.sin(t * .35) + 1) / 2;
    if (vid && vid.readyState > 1) g.drawImage(vid, 0, 0, W, H);
    else {
      const s = g.createLinearGradient(0, 0, 0, H);
      s.addColorStop(0, `hsl(${215 - k * 30},45%,${18 + k * 8}%)`); s.addColorStop(.62, `hsl(${14 + k * 18},85%,${52 + k * 8}%)`); s.addColorStop(1, '#120d18');
      g.fillStyle = s; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,228,175,.95)'; g.beginPath(); g.arc(W * (.3 + .4 * k), H * .52 - k * 34, 34 + k * 8, 0, 7); g.fill();
      for (let l = 0; l < 3; l++) {
        g.fillStyle = `hsl(255,${32 - l * 8}%,${13 - l * 3}%)`; g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W; x += 16) g.lineTo(x, H * (.62 + l * .1) - Math.sin(x * .012 * (l + 1) + t * .3 * (l + 1)) * (26 - l * 5));
        g.lineTo(W, H); g.fill();
      }
      g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 80; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; g.strokeRect(24, 24, W - 48, H - 48); g.beginPath();
    for (let i = 1; i < 3; i++) { g.moveTo(24 + (W - 48) * i / 3, 24); g.lineTo(24 + (W - 48) * i / 3, H - 24); g.moveTo(24, 24 + (H - 48) * i / 3); g.lineTo(W - 24, 24 + (H - 48) * i / 3); }
    g.stroke();
    g.font = '700 17px Archivo,sans-serif'; g.fillStyle = '#fff'; g.fillText('REC', 62, 52); g.fillText(tcode(t), W - 168, 52);
    g.font = '600 13px Archivo,sans-serif'; g.fillText('4K  24 FPS  S-LOG3', 34, H - 34); g.fillText('ISO 800  T2.8  5600K', W - 214, H - 34);
    if (t % 1 < .6) { g.fillStyle = '#ff3b2e'; g.beginPath(); g.arc(45, 46, 7, 0, 7); g.fill(); }
    tex.needsUpdate = true;
  };

  /* camera model built from primitives (lens points to -Z, LCD faces -X) */
  const M = (c, m = .4, r = .5, o = {}) => new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r, ...o });
  const body = M(0x2b2e36), dark = M(0x121317, .3, .6), steel = M(0xaab0ba, .55, .3), red = M(0xff5a4d, .2, .4), yel = M(0xf4d000, .2, .4),
    glass = M(0x081426, .9, .05, { emissive: 0x0d4a66, emissiveIntensity: .7 }), mbox = M(0x0e0f12, .3, .6, { side: THREE.DoubleSide });
  const rig = new THREE.Group(); S.add(rig);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, par = rig) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); par.add(m); return m; };
  const Bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 40, o) => new THREE.CylinderGeometry(a, b, h, n, 1, o);
  add(Bx(1.1, 1.3, 2.2), body, 0, 0, 0); add(Bx(1.12, .07, 1), red, 0, .3, .45); add(Bx(1, .14, 1.8), dark, 0, -.72, .1);
  add(Cy(.04, .04, 1.7, 12), steel, -.3, -.9, -.3, Q); add(Cy(.04, .04, 1.7, 12), steel, .3, -.9, -.3, Q);
  add(Bx(.14, .1, 1.3), dark, 0, 1.08, 0); add(Bx(.12, .4, .12), dark, 0, .86, .55); add(Bx(.12, .4, .12), dark, 0, .86, -.55);
  add(Cy(.6, .6, .22), dark, 0, 0, -1.21, Q); add(Cy(.5, .5, 1.1), body, 0, 0, -1.9, Q); add(Cy(.55, .55, .34), dark, 0, 0, -1.75, Q);
  add(Cy(.505, .505, .05), yel, 0, 0, -2.1, Q); add(Cy(.52, .52, .08), steel, 0, 0, -2.48, Q);
  add(new THREE.CircleGeometry(.42, 40), glass, 0, 0, -2.53, 0, Math.PI);
  add(Cy(.7, .98, .6, 4, true), mbox, 0, 0, -2.75, Q, Math.PI / 4);
  add(Bx(1, 1, .3), dark, 0, 0, 1.25); add(Bx(.7, .35, .1), steel, 0, .1, 1.45); add(Bx(.3, .08, .12), red, 0, -.2, 1.46);
  add(Bx(.4, .1, .26), steel, -.73, .45, -.1); add(Bx(.4, .1, .26), steel, -.73, -.1, -.1); add(Bx(.14, 1, 1.75), dark, -.98, .17, -.1);
  add(new THREE.PlaneGeometry(1.55, .87), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), -1.052, .17, -.1, 0, -Q); /* the LCD */
  const lamp = add(new THREE.SphereGeometry(.055, 16, 16), M(0xff2a1a, 0, .3, { emissive: 0xff2a1a, emissiveIntensity: 2 }), -.4, .62, -1.1);
  [2.6, 3.9].forEach((r, i) => add(new THREE.RingGeometry(r, r + .03, 120), new THREE.MeshBasicMaterial({ color: 0x141414, transparent: true, opacity: .4 - i * .2, side: 2 }), 0, -1.6, 0, -Q, 0, S));

  /* ring of film frames showing the same live footage, plus dust */
  const fr = new THREE.Group(), fm = new THREE.MeshBasicMaterial({ map: tex, side: 2, transparent: true, opacity: .55, toneMapped: false }), pg = new THREE.PlaneGeometry(1, .56);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, m = new THREE.Mesh(pg, fm);
    m.position.set(Math.cos(a) * 4.4, Math.sin(a * 3) * .5, Math.sin(a) * 4.4); m.lookAt(m.position.x * 2, m.position.y, m.position.z * 2); fr.add(m);
  }
  fr.rotation.x = .5; S.add(fr);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(1200).map(() => (Math.random() - .5) * 18), 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .035, color: 0x111111, transparent: true, opacity: .4, depthWrite: false })); S.add(dust);

  /* lights */
  S.add(new THREE.AmbientLight(0xffffff, .8));
  const L = (c, i, x, y, z, d) => { const l = d ? new THREE.PointLight(c, i, d) : new THREE.DirectionalLight(c, i); l.position.set(x, y, z); S.add(l); };
  L(0xffffff, 1.4, -4, 6, -3); L(0x19c7d6, 2.4, 4, 2, -5, 26); L(0xe060c0, 2.2, -6, -1, 5, 26); L(0xfff1dd, 1.3, -7, 1, -2, 22);

  draw3D = (p, t) => {
    footage(t);
    lamp.material.emissiveIntensity = t % 1 < .6 ? 2.5 : .15;
    rig.position.y = Math.sin(t * .9) * .06; rig.rotation.y = Math.sin(t * .45) * .05;
    fr.rotation.y = t * .1 + p * 5; dust.rotation.y = t * .01 + p;
    const asp = C.aspect, w = innerWidth, h = innerHeight, k = clamp(1 - p * 8);
    const a = -Q - .35 + p * Math.PI * 1.7 + mx * .45, rad = (10.5 + Math.sin(p * Math.PI) * 3) * Math.max(1, 1.1 / asp);
    C.position.set(Math.sin(a) * rad, 1.4 - my * .8 - p * 1.3, Math.cos(a) * rad); C.lookAt(0, 0, -.5);
    C.setViewOffset(w, h, asp > 1 ? -w * .2 * k : 0, asp > 1 ? 0 : h * .12 * k, w, h);
    cv.style.opacity = 1 - clamp(p * 5) * .65;
    R.render(S, C);
  };
})(); } catch (e) { console.warn('3D disabled:', e); }

/* main loop */
const tl = $('#tl'), tc = $('#tc'), name = $('#name'), fine = matchMedia('(pointer:fine)').matches;
const clips = $$('.clip', tl).map(c => [c, parseFloat(c.style.getPropertyValue('--l')) / 100, parseFloat(c.style.getPropertyValue('--w')) / 100]);
let sy = 0; const t0 = performance.now();
function tick(now) {
  if (lenis) lenis.raf(now);
  mx = lerp(mx, tx, .05); my = lerp(my, ty, .05); sy = lerp(sy, scrollY, .1);
  const max = root.scrollHeight - innerHeight, p = max > 0 ? clamp(sy / max) : 0, t = (now - t0) / 1000;
  root.style.setProperty('--p', p.toFixed(4)); tc.textContent = tcode(p * 180);
  /* the name stretches like a clip being time-remapped: cursor X on desktop, scroll on touch */
  const wmax = innerWidth < 700 || innerHeight > innerWidth ? 82 : 112;
  name.style.setProperty('--w', (62 + (wmax - 62) * (fine ? (mx + 1) / 2 : clamp(sy / innerHeight))).toFixed(1));
  /* timeline playhead follows scroll */
  const r = tl.getBoundingClientRect(), pr = clamp((innerHeight * .85 - r.top) / (innerHeight * .6 + r.height));
  tl.style.setProperty('--pp', pr.toFixed(3)); clips.forEach(([c, l, w]) => c.classList.toggle('on', pr >= l && pr <= l + w));
  draw3D(p, t);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
