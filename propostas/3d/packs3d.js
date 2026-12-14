// Cena 3D de cada proposta: pacote com volume, material por estilo, brilho no hover,
// varredura de luz e partículas (VFX). Um canvas/renderer por cartão.
import * as THREE from '../../vendor/three/three.module.min.js';
import { TW, TH, BODY } from './textures.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PW = 2, PH = 3;                          // plano do pacote (mesma proporção da arte)
const U0 = BODY.l / TW, U1 = BODY.r / TW, V0 = 1 - BODY.b / TH, V1 = 1 - BODY.t / TH;
const CR = 96 / TH;                            // altura do selo em v

/* ---------------------------------------------------------- geometria */
function pouchGeometry(back = false) {
  const geo = new THREE.PlaneGeometry(PW, PH, 72, 108);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = uv.getY(i);
    const su = Math.min(1, Math.max(0, (u - U0) / (U1 - U0)));
    const sv = Math.min(1, Math.max(0, (v - V0) / (V1 - V0)));
    const inCrimp = v < V0 + CR || v > V1 - CR;
    const bodyV = Math.min(1, Math.max(0, (Math.min(v - V0 - CR, V1 - CR - v)) / .09));   // sobe saindo do selo
    const bulge = Math.pow(Math.max(0, 1 - (2 * su - 1) ** 2), .55) * (bodyV * bodyV * (3 - 2 * bodyV));
    let z = .17 * bulge * Math.pow(Math.max(0, 1 - (2 * sv - 1) ** 6), .5);
    if (inCrimp) z = .006 * Math.sin(u * TW / 12 * Math.PI);                              // frisos do selo
    pos.setZ(i, z);                     // o verso ganha o volume para fora ao girar 180°
  }
  if (back) { geo.rotateY(Math.PI); }
  geo.computeVertexNormals();
  return geo;
}

/* --------------------------------------------------------- ambiente */
function studioEnv(renderer, tint) {
  const scene = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { top: { value: new THREE.Color('#ffffff') }, mid: { value: new THREE.Color(tint).multiplyScalar(.5) }, bot: { value: new THREE.Color('#05060c') } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 top,mid,bot; varying vec3 p; void main(){ float h = normalize(p).y; vec3 c = h > 0. ? mix(mid, top, pow(h,.7)) : mix(mid, bot, pow(-h,.6)); gl_FragColor = vec4(c,1.); }',
  }));
  scene.add(sky);
  const box = (w, h, x, y, z, k = 4) => {          // softboxes que viram reflexos no metal
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); scene.add(m);
  };
  box(6, 1.4, 0, 5, 3); box(1.2, 5, -6, 1, 2, 3); box(1.2, 5, 6, 0, 2, 2); box(3, 3, 0, -2, -6, 1.5);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(scene, .03).texture;
  pm.dispose();
  return env;
}

/* ---------------------------------------------------- texturas aux. */
function canvasTex(canvas, { srgb = true, pixel = false } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (pixel) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; }
  return t;
}
// mapa de normais a partir de um mapa de altura (relevo do cromado)
function normalFromHeight(src, strength = 3) {
  const w = 512, h = 768, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.filter = 'blur(2px)'; g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h), o = g.createImageData(w, h), a = d.data;
  const H = (x, y) => a[((Math.min(h - 1, Math.max(0, y)) * w) + Math.min(w - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const n = new THREE.Vector3(-dx, dy, 1).normalize(), i = (y * w + x) * 4;
    o.data[i] = (n.x * .5 + .5) * 255; o.data[i + 1] = (n.y * .5 + .5) * 255; o.data[i + 2] = (n.z * .5 + .5) * 255; o.data[i + 3] = 255;
  }
  g.filter = 'none'; g.putImageData(o, 0, 0);
  return canvasTex(c, { srgb: false });
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, '#ffffffcc'); r.addColorStop(.35, '#ffffff55'); r.addColorStop(1, '#ffffff00');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* -------------------------------------------------------- partículas */
// shape: 0 quadrado (pixel) · 1 ponto suave · 2 estrela 4 pontas · 3 confete
const particleShader = {
  vertexShader: `
    attribute float size; attribute float phase; attribute vec3 color; attribute float spin;
    uniform float time, boost, pr; varying vec3 vColor; varying float vAlpha; varying float vSpin;
    void main(){
      vColor = color; vSpin = spin + time * 2.;
      vAlpha = (.55 + .45 * sin(time * 3. + phase)) * (.6 + .4 * boost);
      vec4 mv = modelViewMatrix * vec4(position, 1.);
      gl_PointSize = size * pr * (1. + .35 * boost) * (6. / -mv.z);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform int shape; varying vec3 vColor; varying float vAlpha; varying float vSpin;
    void main(){
      vec2 p = gl_PointCoord * 2. - 1.; float a = 1.;
      if (shape == 1) a = smoothstep(1., 0., length(p));
      else if (shape == 2) { float s = abs(p.x) * abs(p.y); a = smoothstep(.06, 0., s) * smoothstep(1., .2, length(p)); }
      else if (shape == 3) { float c = cos(vSpin), s = sin(vSpin); vec2 q = vec2(c*p.x - s*p.y, s*p.x + c*p.y);
        a = step(abs(q.x), .75) * step(abs(q.y), .38 + .3 * abs(sin(vSpin * .7))); }
      if (a < .02) discard;
      gl_FragColor = vec4(vColor, a * vAlpha);
    }`,
};

function makeParticles(kind, count, colors) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3);
  const size = new Float32Array(count), phase = new Float32Array(count), spin = new Float32Array(count);
  const state = [];
  const palette = colors.map(c => new THREE.Color(c));
  for (let i = 0; i < count; i++) {
    const c = palette[i % palette.length];
    col.set([c.r, c.g, c.b], i * 3);
    phase[i] = Math.random() * 6.28; spin[i] = Math.random() * 6.28;
    size[i] = kind === 'confetti' ? 14 + Math.random() * 10 : kind === 'stars' ? 14 + Math.random() * 18 : kind === 'pixels' ? 6 + Math.round(Math.random()) * 6 : 5 + Math.random() * 7;
    state.push(spawn(kind, {}, true));
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  geo.setAttribute('phase', new THREE.BufferAttribute(phase, 1));
  geo.setAttribute('spin', new THREE.BufferAttribute(spin, 1));
  const shape = { pixels: 0, embers: 1, orbits: 1, stars: 2, confetti: 3 }[kind];
  const mat = new THREE.ShaderMaterial({
    ...particleShader, transparent: true, depthWrite: false,
    blending: kind === 'confetti' ? THREE.NormalBlending : THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, boost: { value: 0 }, pr: { value: Math.min(devicePixelRatio, 2) }, shape: { value: shape } },
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;

  function spawn(k, s, initial) {
    const R = Math.random;
    if (k === 'pixels') Object.assign(s, { x: (R() - .5) * 3.4, y: initial ? (R() - .5) * 4 : -2.3, z: (R() - .5) * 1.6, vy: .25 + R() * .35 });
    if (k === 'embers') Object.assign(s, { a: R() * 6.28, r: 1.2 + R() * .9, y: initial ? (R() - .5) * 4 : -2.2, vy: .2 + R() * .3, va: .4 + R() * .5 });
    if (k === 'stars') Object.assign(s, { x: (R() - .5) * 3.6, y: (R() - .5) * 4.2, z: (R() - .2) * 1.2, life: initial ? R() * 3 : 0, max: 1.5 + R() * 2 });
    if (k === 'orbits') Object.assign(s, { a: R() * 6.28, ring: Math.floor(R() * 3), va: (.5 + R() * .4) * (R() > .5 ? 1 : -1), jitter: (R() - .5) * .08 });
    if (k === 'confetti') Object.assign(s, { x: (R() - .5) * 2.6, y: initial ? -3 - R() * 6 : 2.1 + R() * .4, z: .4 + R() * .6, vx: (R() - .5) * 1.2, vy: R() * 1.5, active: false });
    return s;
  }
  function burst() {
    if (kind !== 'confetti') return;
    state.forEach(s => { spawn('confetti', s); s.active = true; s.y = 1.4 + Math.random() * .8; s.vy = 1 + Math.random() * 2; });
  }
  function update(dt, t, boost) {
    mat.uniforms.time.value = t; mat.uniforms.boost.value = boost;
    const speed = 1 + boost * 1.8;
    state.forEach((s, i) => {
      let x = 0, y = 0, z = 0;
      if (kind === 'pixels') {
        s.y += s.vy * dt * speed; if (s.y > 2.4) spawn('pixels', s);
        x = Math.round(s.x * 12) / 12; y = Math.round(s.y * 12) / 12; z = s.z;     // anda em degraus, como pixel
      } else if (kind === 'embers') {
        s.y += s.vy * dt * speed; s.a += s.va * dt * speed; if (s.y > 2.4) spawn('embers', s);
        x = Math.cos(s.a) * s.r; z = Math.sin(s.a) * s.r * .6; y = s.y;
      } else if (kind === 'stars') {
        s.life += dt * (1 + boost); if (s.life > s.max) spawn('stars', s);
        x = s.x; y = s.y; z = s.z;
        size_(i, Math.sin(Math.PI * s.life / s.max) * (16 + boost * 10));
      } else if (kind === 'orbits') {
        s.a += s.va * dt * speed;
        const r = [1.45, 1.75, 2.05][s.ring], tilt = [.35, -.25, .1][s.ring];
        x = Math.cos(s.a) * r; z = Math.sin(s.a) * r * .45; y = Math.sin(s.a) * r * tilt + s.jitter;
      } else if (kind === 'confetti') {
        if (s.active) { s.vy -= 4.5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < -3) s.active = false; }
        x = s.x; y = s.active ? s.y : -50; z = s.z;
      }
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    });
    geo.attributes.position.needsUpdate = true;
    if (kind === 'stars') geo.attributes.size.needsUpdate = true;
  }
  function size_(i, v) { size[i] = Math.max(0, v); }
  return { points, update, burst, dispose() { geo.dispose(); mat.dispose(); } };
}

/* -------------------------------------------------------------- cena */
export function mountPack(canvas, style, art) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.environment = studioEnv(renderer, style.glow);
  const camera = new THREE.PerspectiveCamera(30, 3 / 4, .1, 50);
  camera.position.set(0, 0, 7.2);

  // luzes: chave, contra-luz colorida e a "varredura" do hover
  scene.add(new THREE.AmbientLight('#ffffff', .25));
  const key = new THREE.DirectionalLight('#ffffff', 1.4); key.position.set(-2, 3, 5); scene.add(key);
  const rim = new THREE.PointLight(style.glow, 6, 12, 1.5); rim.position.set(2.2, 1.5, -1.5); scene.add(rim);
  const sweep = new THREE.PointLight('#ffffff', 0, 6, 1.6); sweep.position.set(-3, 0, 1.6); scene.add(sweep);

  // halo atrás do pacote
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: style.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .3 }));
  halo.scale.set(5.6, 6.4, 1); halo.position.z = -1.2; scene.add(halo);

  // materiais por estilo
  const front = canvasTex(art.front, { pixel: style.id === 'pixel' });
  const back = canvasTex(art.back, { pixel: style.id === 'pixel' });
  const base = { map: front, alphaTest: .5, side: THREE.FrontSide };
  let mat;
  if (style.id === 'holo') {
    mat = new THREE.MeshPhysicalMaterial({ ...base, metalness: .9, roughness: .22, iridescence: 1, iridescenceIOR: 1.6,
      iridescenceThicknessRange: [200, 900], clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.4 });
  } else if (style.id === 'neon') {
    mat = new THREE.MeshPhysicalMaterial({ ...base, metalness: .2, roughness: .35, clearcoat: 1, clearcoatRoughness: .08,
      emissive: '#ffffff', emissiveMap: canvasTex(art.emissive), emissiveIntensity: 1.1 });
  } else if (style.id === 'kraft') {
    mat = new THREE.MeshStandardMaterial({ ...base, metalness: 0, roughness: .95, envMapIntensity: .5 });
  } else if (style.id === 'chrome' || style.id === 'icon') {
    mat = new THREE.MeshPhysicalMaterial({ ...base, metalness: .95, roughness: .2, clearcoat: 1, clearcoatRoughness: .06,
      normalMap: normalFromHeight(art.height, 4), normalScale: new THREE.Vector2(1.2, 1.2), envMapIntensity: 1.6 });
  } else {
    mat = new THREE.MeshPhysicalMaterial({ ...base, metalness: .25, roughness: .4, clearcoat: .8, clearcoatRoughness: .15 });
  }
  const backMat = mat.clone(); backMat.map = back;
  backMat.normalMap = null;                                   // o relevo da frente não vale para o verso
  if (backMat.emissiveMap) backMat.emissiveMap = art.backEmissive ? canvasTex(art.backEmissive) : null;

  const pack = new THREE.Group();
  pack.add(new THREE.Mesh(pouchGeometry(false), mat));
  pack.add(new THREE.Mesh(pouchGeometry(true), backMat));
  scene.add(pack);

  const colors = style.colors || { pixels: ['#FFFFFF', '#B9E2FF', '#5AA6FF'], stars: ['#FFFFFF', '#FFD6F5', '#C6F3FF'],
    orbits: ['#FF38A4', '#2BE4FF', '#FFD23F'], confetti: ['#D2382B', '#1E3FD8', '#F3C94E', '#2F8C3B', '#FBF6EC'],
    embers: ['#FFE08A', '#D9B45A', '#FF9C3A'] }[style.vfx];
  const fx = makeParticles(style.vfx, style.vfx === 'confetti' ? 90 : style.vfx === 'orbits' ? 120 : 70, colors);
  scene.add(fx.points);

  // interação
  const st = { tx: 0, ty: 0, rx: 0, ry: 0, hover: 0, hoverT: 0, spin: null, sweepT: -1, visible: true };
  const onMove = e => {
    const r = canvas.getBoundingClientRect();
    st.ty = ((e.clientX - r.left) / r.width - .5) * .9;
    st.tx = -((e.clientY - r.top) / r.height - .5) * .6;
  };
  canvas.addEventListener('pointerenter', e => { st.hoverT = 1; st.sweepT = 0; fx.burst(); onMove(e); });
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', () => { st.hoverT = 0; st.tx = st.ty = 0; });
  // clique/Enter vira o pacote: frente ↔ verso
  st.face = 0; st.faceY = 0;
  const spin = () => { st.face = 1 - st.face; st.spin = { t: 0, from: st.faceY, to: st.face * Math.PI }; canvas.dataset.face = st.face ? 'back' : 'front'; };
  canvas.addEventListener('click', spin);
  canvas.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); } });
  canvas.addEventListener('focus', () => { st.hoverT = 1; st.sweepT = 0; fx.burst(); });
  canvas.addEventListener('blur', () => { st.hoverT = 0; });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();
  new IntersectionObserver(([en]) => { st.visible = en.isIntersecting; }).observe(canvas);

  const clock = new THREE.Clock();
  let t = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05);
    if (!st.visible) return;
    t += reduced ? 0 : dt;
    st.hover += (st.hoverT - st.hover) * (1 - Math.exp(-dt * 8));
    const k = 1 - Math.exp(-dt * 9);
    st.rx += (st.tx - st.rx) * k; st.ry += (st.ty - st.ry) * k;

    if (st.spin) {
      st.spin.t += dt / (reduced ? .2 : .9);
      const e = Math.min(1, st.spin.t), k2 = 1 - (1 - e) ** 3;
      st.faceY = st.spin.from + (st.spin.to - st.spin.from) * k2;
      if (e >= 1) st.spin = null;
    }
    const spinY = st.faceY;
    const idle = reduced ? 0 : 1;
    pack.rotation.x = st.rx + Math.sin(t * .8) * .03 * idle;
    pack.rotation.y = st.ry + spinY + Math.sin(t * .55) * .12 * idle * (1 - st.hover);
    pack.position.y = Math.sin(t * 1.1) * .06 * idle + st.hover * .08;
    pack.scale.setScalar(1 + st.hover * .04);

    // brilho no hover
    halo.material.opacity = .28 + st.hover * .55 + Math.sin(t * 2) * .04;
    halo.scale.set(5.6 + st.hover * .8, 6.4 + st.hover * .8, 1);
    rim.intensity = 6 + st.hover * 10;
    if (style.id === 'neon') mat.emissiveIntensity = 1.1 + st.hover * 1.4 + (st.hover > .5 && Math.random() > .96 ? -.8 : 0);
    if (style.id === 'holo') mat.iridescenceThicknessRange = [200 + st.ry * 300, 900 + st.rx * 400 + st.hover * 200];

    // varredura de luz atravessando a frente
    if (st.sweepT >= 0) {
      st.sweepT += dt / .9;
      sweep.position.x = -3 + st.sweepT * 6;
      sweep.intensity = Math.sin(Math.min(1, st.sweepT) * Math.PI) * 30;
      if (st.sweepT > 1) { st.sweepT = -1; sweep.intensity = 0; }
    }

    fx.update(reduced ? 0 : dt, t, st.hover);
    renderer.render(scene, camera);
  });
  return { flip: spin, get face() { return st.face; } };
}
