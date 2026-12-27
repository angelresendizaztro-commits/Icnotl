// Playera 3D de ICNOTL. Este archivo es la fuente; la página usa js/playera3d.js, que se genera con:
//   npm i three@0.188.0 esbuild
//   npx esbuild fuente/playera3d.js --bundle --minify --format=esm --outfile=js/playera3d.js
// Medidas en centímetros, tomadas del molde: x = 0 al centro, y = 0 en el punto alto del hombro.
import {
  BufferAttribute, BufferGeometry, Color, DataTexture, DirectionalLight, DoubleSide,
  Group, HemisphereLight, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshDepthMaterial, MeshPhysicalMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, RGBADepthPacking, RepeatWrapping, RGBAFormat,
  Scene, SRGBColorSpace, TextureLoader, Vector4, WebGLRenderer
} from 'three';

const TAU = Math.PI * 2, ESPALDA = Math.PI, PECHO = 0;
let malla, ruido;

function leeMalla(url) {
  return malla ||= fetch(url).then(r => { if (!r.ok) throw Error('malla'); return r.arrayBuffer(); }).then(b => {
    const [n, m] = new Uint32Array(b, 0, 2); let o = 8;
    const toma = (T, k) => { const a = new T(b, o, n * k); o += a.byteLength; return a; };
    const pos = toma(Int16Array, 3), uv = toma(Int16Array, 2), nor = toma(Int8Array, 3), dat = toma(Uint8Array, 4), par = toma(Uint8Array, 1);
    o += (4 - o % 4) % 4;
    const g = new BufferGeometry(), cm = a => Float32Array.from(a, v => v / 400);
    g.setAttribute('position', new BufferAttribute(cm(pos), 3));
    g.setAttribute('normal', new BufferAttribute(Float32Array.from(nor, v => v / 127), 3));
    g.setAttribute('molde', new BufferAttribute(cm(uv), 2));
    g.setAttribute('datos', new BufferAttribute(new Uint8Array(dat), 4, true));
    g.setAttribute('parte', new BufferAttribute(Float32Array.from(par), 1));
    g.setIndex(new BufferAttribute(new Uint16Array(b, o, m), 1));
    return g;
  }).catch(e => { malla = null; throw e; });
}

// Ruido que se repite: R fino (tejido), G manchas grandes (deslavado).
function haceRuido() {
  if (ruido) return ruido;
  const N = 256, d = new Uint8Array(N * N * 4), f = new Float32Array(N * N), g = new Float32Array(N * N);
  let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  const capa = (out, k, peso) => {
    const q = Float32Array.from({ length: k * k }, r), e = t => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x * k / N, v = y * k / N, a = u | 0, b = v | 0, fu = e(u - a), fv = e(v - b), c = (a + 1) % k, h = (b + 1) % k;
      out[y * N + x] += peso * ((q[b * k + a] * (1 - fu) + q[b * k + c] * fu) * (1 - fv) + (q[h * k + a] * (1 - fu) + q[h * k + c] * fu) * fv);
    }
  };
  capa(f, 128, .6); capa(f, 256, .4);
  capa(g, 6, .3); capa(g, 14, .25); capa(g, 32, .2); capa(g, 80, .15); capa(g, 170, .1);
  for (let i = 0; i < N * N; i++) { d[i * 4] = f[i] * 255; d[i * 4 + 1] = g[i] * 255; d[i * 4 + 3] = 255; }
  ruido = new DataTexture(d, N, N, RGBAFormat);
  ruido.wrapS = ruido.wrapT = RepeatWrapping; ruido.minFilter = LinearMipmapLinearFilter; ruido.magFilter = LinearFilter;
  ruido.generateMipmaps = true; ruido.anisotropy = 4; ruido.needsUpdate = true;
  return ruido;
}

// La tela se queda atrás al girar: el bajo se tuerce respecto a los hombros.
const VERT_DEF = `uniform float uTuerce, uTiempo, uAire;
attribute vec2 molde; attribute vec4 datos; attribute float parte;
varying vec2 vMolde; varying vec4 vDatos; varying float vParte;
float suelto(vec3 p){ float k = clamp((30. - p.y) / 66., 0., 1.); return k * k; }
mat2 torcer(vec3 p){ float a = uTuerce * suelto(p), c = cos(a), s = sin(a); return mat2(c, s, -s, c); }`;
const VERT_POS = `
transformed.xz = torcer(position) * transformed.xz;
{ float k = suelto(position), a = atan(position.z, position.x);
  transformed += objectNormal * k * uAire * (sin(a * 3. + position.y * .07 + uTiempo * 1.1) * .55 + sin(a * 5. - uTiempo * 1.7) * .25); }`;

function material({ lavada }) {
  const u = {
    uTuerce: { value: 0 }, uTiempo: { value: 0 }, uAire: { value: 1 }, uRuido: { value: haceRuido() },
    uEsp: { value: null }, uPec: { value: null }, uCajaE: { value: new Vector4() }, uCajaP: { value: new Vector4() },
    uLavada: { value: lavada ? 1 : 0 }
  };
  const mat = new MeshPhysicalMaterial({ color: lavada ? 0x19191b : 0x19191c, roughness: .92, side: DoubleSide, sheen: 1, sheenRoughness: .55, sheenColor: new Color(lavada ? 0x2b2b2e : 0x3a3a40) });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_DEF}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nobjectNormal.xz = torcer(position) * objectNormal.xz; vMolde = molde; vDatos = datos; vParte = parte;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>${VERT_POS}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uRuido, uEsp, uPec; uniform vec4 uCajaE, uCajaP; uniform float uLavada;
varying vec2 vMolde; varying vec4 vDatos; varying float vParte;
float relieve = 0.; float tinta = 0.;
float raya(float d, float c, float w){ float a = fwidth(d) * .75; return 1. - smoothstep(w - a, w + a, abs(d - c)); }
float puntada(float d, float c, float a){ float f = fract(a / .42), k = clamp(fwidth(a) / .42 * 1.6, 0., 1.); return raya(d, c, .05) * mix(smoothstep(.1, .2, f) * smoothstep(.9, .8, f), .65, k); }
vec4 diseno(sampler2D t, vec4 c, float lado){
  vec2 q = vec2(.5 + lado * (vMolde.x - c.x) / c.z, 1. - (c.y - vMolde.y) / c.w);
  vec4 r = texture2D(t, q); vec2 b = step(vec2(0.), q) * step(q, vec2(1.)); r.a *= b.x * b.y; return r; }`)
      .replace('#include <map_fragment>', `
{ float dh = vDatos.z * 4.25, ds = vDatos.w * 4.25, cuerpo = step(vParte, 2.5), cuello = step(2.5, vParte) * step(vParte, 3.5);
  float fino = texture2D(uRuido, vMolde / 9.).r - .5, mancha = texture2D(uRuido, vMolde / 30. + vParte * .37).g;
  float hilo = cuerpo * max(max(puntada(dh, 2.15, vMolde.x), puntada(dh, 2.75, vMolde.x)), puntada(ds, .55, vMolde.x + vMolde.y));
  float union_ = cuerpo * raya(ds, 0., .09);
  float canal = cuello * sin(vMolde.x * 19.6) * (1. - clamp(fwidth(vMolde.x) * 3.2, 0., 1.));
  vec3 base = diffuseColor.rgb;
  float desgaste = uLavada * (smoothstep(.42, .74, mancha) * .65 + smoothstep(.45, .6, mancha) * (cuerpo * (smoothstep(1.3, .2, ds) + smoothstep(3.2, .3, dh)) + cuello * .8) * 1.6);
  base *= 1. + fino * .7 + desgaste + canal * .25;
  base = mix(base, base * .35, union_ * .8);
  base = mix(base, base * (1.7 + uLavada * 2.2) + .012, hilo * .8);
  float pec = step(vParte, .5), esp = step(.5, vParte) * step(vParte, 1.5);
  vec4 d = pec > .5 ? diseno(uPec, uCajaP, 1.) : diseno(uEsp, uCajaE, -1.);
  tinta = gl_FrontFacing ? d.a * max(pec, esp) : 0.;
  tinta *= 1. - uLavada * .16 * smoothstep(.5, .75, mancha);
  base = mix(base, d.rgb * (1. + fino * .16), tinta);
  diffuseColor.rgb = base;
  relieve = fino * .05 * (1. - tinta * .5) + hilo * .05 - union_ * .10 + canal * .06 + tinta * .012 - cuerpo * .05 * (raya(dh, 2.15, .16) + raya(dh, 2.75, .16));
}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(roughness, .72, tinta);`)
      .replace('#include <normal_fragment_maps>', `
{ vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx);
  float det = dot(sx, R1) * faceDirection; vec3 gr = sign(det) * (dFdx(relieve) * R1 + dFdy(relieve) * R2);
  normal = normalize(abs(det) * normal - gr); }`)
      .replace('#include <opaque_fragment>', `
{ float ao = gl_FrontFacing ? vDatos.x : vDatos.y * .75; ao = clamp(ao, 0., 1.); outgoingLight *= mix(.12, 1., pow(ao, 1.8)); }
#include <opaque_fragment>`);
  };
  const sombra = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide });
  sombra.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${VERT_DEF}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 objectNormal = normal;${VERT_POS}`);
  };
  return { mat, sombra, u };
}

const carga = url => new TextureLoader().loadAsync(url).then(t => { t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; });
// Ángulo equivalente a `a` más cercano a `b`.
const cerca = (a, b) => a + Math.round((b - a) / TAU) * TAU;
const suave = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

/** Monta una playera en `caja`. `d` = { base, espalda:{img,ancho,arriba}, pecho:{...}, lavada }. */
export async function monta(caja, d, { quieta = false, alGirar = () => {} } = {}) {
  const [geo, te, tp] = await Promise.all([leeMalla(d.base + 'playera.bin'), carga(d.base + d.espalda.img), carga(d.base + d.pecho.img)]);
  const lienzo = document.createElement('canvas');
  const r = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  const { mat, sombra, u } = material(d);
  const caja4 = (t, c) => new Vector4(c.x || 0, c.arriba, c.ancho, c.ancho * t.image.height / t.image.width);
  u.uEsp.value = te; u.uPec.value = tp; u.uCajaE.value = caja4(te, d.espalda); u.uCajaP.value = caja4(tp, d.pecho);
  const esc = new Scene(), cam = new PerspectiveCamera(22, 1, 50, 700), giro = new Group(), m = new Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true; m.customDepthMaterial = sombra; m.frustumCulled = false; giro.add(m); esc.add(giro);
  esc.add(new HemisphereLight(0xffffff, 0x6a6460, 1.1));
  const luz = (c, i, x, y, z) => { const l = new DirectionalLight(c, i); l.position.set(x, y, z); esc.add(l); return l; };
  const clave = luz(0xfff4e6, 5.4, -115, 80, 95); clave.castShadow = true; clave.shadow.mapSize.set(1024, 1024);
  Object.assign(clave.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 60, far: 300 }); clave.shadow.normalBias = .6; clave.shadow.bias = -.0008; clave.shadow.radius = 4;
  luz(0xffffff, 5, 120, 60, -70); luz(0xffffff, 4, -130, 30, -60); luz(0xffffff, .8, 60, -20, 120);

  let ang = quieta ? ESPALDA : PECHO - .4, vel = 0, meta = ESPALDA, tor = 0, vtor = 0, cab = .06, mcab = .06, t = 0, fase = 0, desde = 0;
  let auto = !quieta, jalando = false, suelto = 0, visible = false, id = 0, antes = 0, cara = null, vivo = true;
  const mide = () => {
    const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false);
    cam.aspect = w / h; const tg = Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(0, 0, Math.max(84 / 2 / tg, 90 / 2 / tg / cam.aspect) + 16); cam.lookAt(0, 0, 0);
    const alto = 2 * tg * cam.position.z, sube = .035; cam.setViewOffset(w, h, 0, sube * h, w, h);
    caja.style.setProperty('--piso', (50 + sube * 100 - 40.5 / alto * 100).toFixed(1) + '%'); caja.style.setProperty('--sombra', (62 / (alto * cam.aspect) * 100).toFixed(1) + '%'); cam.updateProjectionMatrix(); if (!id) pinta(0);
  };
  function paso(dt) {
    t += dt;
    if (auto && !jalando && (suelto -= dt) <= 0) {
      // Ciclo: espalda 3.4 s, gira, pecho 2.4 s, gira.
      fase += dt; const T = [3.4, 1.7, 2.4, 1.7]; let i = 0, f = fase % 9.2; while (f > T[i]) f -= T[i++];
      const v = Math.floor(fase / 9.2) * TAU + desde;
      meta = v + [0, Math.PI * suave(f / T[1]), Math.PI, Math.PI * (1 + suave(f / T[3]))][i];
      if (i % 2 === 0) meta += Math.sin(f / T[i] * TAU) * .16;
    }
    const va = vel;
    if (!jalando) { vel += ((meta - ang) * 34 - vel * 9.5) * dt; ang += vel * dt; }
    const ac = (vel - va) / dt;
    vtor += (-tor * 70 - vtor * 7 - ac * .75) * dt; tor = Math.max(-.5, Math.min(.5, tor + vtor * dt));
    cab += (mcab - cab) * Math.min(1, dt * 6);
  }
  function pinta(dt) {
    if (dt) for (let k = Math.ceil(dt / .009), i = 0; i < k; i++) paso(dt / k);
    giro.rotation.set(cab, ang, 0, 'XYZ'); u.uTuerce.value = tor; u.uTiempo.value = t; u.uAire.value = quieta ? 0 : 1;
    const c = Math.cos(ang) > 0 ? 'pecho' : 'espalda'; if (c !== cara) { cara = c; alGirar(c); }
    r.render(esc, cam);
  }
  const quieto = () => quieta && !jalando && Math.abs(vel) < .002 && Math.abs(meta - ang) < .002 && Math.abs(tor) < .001;
  function cuadro(ahora) {
    id = 0; const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora; pinta(dt);
    if (visible && vivo && !quieto()) id = requestAnimationFrame(cuadro);
  }
  const corre = () => { if (!id && visible && vivo) { antes = performance.now(); id = requestAnimationFrame(cuadro); } };
  desde = ESPALDA;

  let px, py, pt;
  lienzo.addEventListener('pointerdown', e => { if (e.button) return; jalando = true; px = e.clientX; py = e.clientY; pt = e.timeStamp; vel = 0; lienzo.setPointerCapture(e.pointerId); caja.classList.add('tomada'); corre(); });
  lienzo.addEventListener('pointermove', e => {
    if (!jalando) return; const dx = (e.clientX - px) * 6.4 / caja.clientWidth, dt = Math.max(4, e.timeStamp - pt) / 1000;
    ang += dx; vel = vel * .6 + dx / dt * .4; if (e.pointerType === 'mouse') mcab = Math.max(-.3, Math.min(.42, mcab + (e.clientY - py) * .004)); px = e.clientX; py = e.clientY; pt = e.timeStamp;
  });
  const suelta = () => {
    if (!jalando) return; jalando = false; caja.classList.remove('tomada'); vel = Math.max(-9, Math.min(9, vel));
    if (quieta) vel = 0;
    meta = ang + vel * .22; mcab = .06; suelto = 3.2; fase = 0;
    desde = cerca(ESPALDA, meta); if (Math.cos(meta) > 0) { fase = 5.1; desde = cerca(ESPALDA, meta - Math.PI); }
    corre();
  };
  lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); vivo = false; caja.classList.remove('lista'); caja.dispatchEvent(new Event('sin3d')); });

  caja.append(lienzo); new ResizeObserver(mide).observe(caja); mide();
  await r.compileAsync(esc, cam); pinta(0);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; corre(); }, { threshold: .05 }).observe(caja);
  return {
    ir(c) { auto = false; meta = cerca(c === 'pecho' ? PECHO : ESPALDA, ang); if (quieta) { ang = meta; pinta(0); } corre(); },
    gira(si) { auto = si; if (si) { suelto = 0; fase = Math.cos(ang) > 0 ? 5.1 : 0; desde = cerca(ESPALDA, ang - (fase ? Math.PI : 0)); } corre(); },
    // Para revisar un cuadro exacto sin esperar la animación.
    cuadro(a, torc = 0) { visible = false; auto = false; ang = meta = a; vel = 0; tor = torc; pinta(0); }
  };
}
