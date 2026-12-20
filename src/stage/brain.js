/* The brain: the cortex surface of the MNI ICBM 2009c MRI template in CerebrA lobe colours, the HCP-1065 tractography
   atlas inside it, and the spinal cord carrying on from the medulla. Nothing here is drawn by hand. */
import { PROJ, program, lineSet, tubeSet } from './gl.js';
import { decodeBrain, decodeTracts, stemFit } from './data.js';
import { buildTracts, STRIDE } from './tracts.js';
import { cordShape, buildCord, ZJ, ZREF, TUBE } from './cord.js';
import { signedDistance } from './outline.js';
import { T, SPEED, GLOW_CUT, heads as headsAt, amps as ampsAt } from './clock.js';
import { clamp } from './util.js';

export const SDF_W = 224, SDF_H = 192;   // the outline field: one texel per millimetre
export const PICK_H = SDF_H + 88;        // the picture of the regions reaches further down, along the cord

// A region picked out: it brightens in its own colours while the rest of the brain falls back to a dark grey.
const PICKED = `vec3 picked(vec3 c, float lit, float dim){
  vec3 back = mix(c, vec3(dot(c, vec3(.3, .55, .15))), .88)*.34;
  return mix(c, mix(back, c*1.2, lit), dim);
}`;
const MESH_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in float aDepth;
layout(location=3) in float aRelief; layout(location=4) in vec3 aCol; layout(location=5) in float aFade; layout(location=6) in float aRegion;
${PROJ}
uniform float uLit[10];         // how brightly each region is picked out, 0 to 1
out float vLit; flat out float vRegion;
out vec3 vCol; out float vDepth; out float vRel; out vec3 vN; out float vZ; out float vFade;
void main(){
  gl_Position = clip(proj(aPos)); vRel = aRelief/24.;
  vN = vec3(aNrm.y*uView.x - aNrm.x*uView.y, aNrm.z, aNrm.y*uView.y + aNrm.x*uView.x); // right, up, towards the viewer
  vCol = aCol; vDepth = aDepth/12.; vZ = aPos.z; vFade = aFade; vRegion = aRegion; vLit = uLit[int(aRegion + .5)];
}`;
const MESH_FS = `#version 300 es
precision highp float;
in vec3 vCol; in float vDepth; in float vRel; in vec3 vN; in float vZ; in float vFade; in float vLit;
uniform float uBeat, uCutZ, uDim;
out vec4 o;
${PICKED}
void main(){
  if (vZ < uCutZ) discard;                                      // the medulla stops where the cord's own surface takes over
  vec3 n = normalize(vN);
  float rim = pow(1. - clamp(n.z, 0., 1.), 2.4);
  float w = fwidth(vRel)*1.6 + 1e-4;
  float lip = (1. - smoothstep(0., w, abs(vRel + .05)))*.7;           // one fine line where each gyrus turns down into its sulcus
  float crown = smoothstep(-.25, .55, vRel);                    // gyral crowns carry the light, sulci stay dark
  float fissure = 1. - smoothstep(2.5, 7., vDepth);             // the deep fissures (Sylvian, longitudinal) fall to black
  float lit = .3 + .7*clamp(dot(n, normalize(vec3(.3, .55, .78))), 0., 1.);
  float I = (crown*(.15 + .32*lit)*fissure + lip*.85 + rim*.6)*(.8 + .55*uBeat)*vFade;
  vec3 c = mix(vCol, vec3(1.), lip*.4 + rim*.15)*I;
  if (uDim > 0.) c = picked(c, vLit, uDim);
  o = vec4(c, max(c.r, max(c.g, c.b)));
}`;
const SIL_FS = `#version 300 es
precision highp float;
in float vZ; uniform float uCutZ; out vec4 o;
void main(){ if (vZ < uCutZ) discard; o = vec4(1.); }`;
// the region in front at each pixel, for the pointer and for the fibres that lie behind it
const REGION_FS = `#version 300 es
precision highp float;
flat in float vRegion; out vec4 o; void main(){ o = vec4(vRegion/255., 0., 0., 1.); }`;

const LINE_IN = `layout(location=0) in vec2 aCorner;            // x: 0 at a, 1 at b; y: -1 or +1 across the line
layout(location=1) in vec3 aA; layout(location=2) in vec3 aB; layout(location=3) in vec2 aS; layout(location=4) in vec3 aCol; layout(location=5) in float aW;`;
const COMET = `
uniform vec4 uHead, uAmp; uniform float uPulseW, uTail;
float volley(float s){           // each beat's impulse: a sharp front with a tail behind it
  float p = 0.;
  for (int i = 0; i < 4; i++){ float h = uHead[i]; if (h >= 0.){ float d = s - h; p += uAmp[i]*(d > 0. ? exp(-d*d/(uPulseW*uPulseW)) : exp(d/uTail)); } }
  return p;
}`;
/* Fibres: every streamline is drawn as a lit strand with a thin dark halo, depth-sorted against the others.
   This is how tractography is normally rendered, and it is what lets a bundle read as a bundle. */
const FIBRE_VS = `#version 300 es
${LINE_IN}
${PROJ}
uniform float uHalo, uWide, uDim;
uniform highp sampler2D uMask; uniform vec4 uMaskRect; uniform float uLit[10];   // which region is in front, the page rectangle it covers, and each region's light
out float vLit;
out vec3 vCol; out float vS; out float vSide; out float vZ; flat out vec2 vN;
void main(){
  vec3 a = proj(aA), b = proj(aB);
  vec2 d = b.xy - a.xy; float L = length(d); vec2 t = L > 1e-4 ? d/L : vec2(0., 1.); vec2 n = vec2(-t.y, t.x);
  float core = abs(aW)*uWide, side = sign(aCorner.y)*(abs(aCorner.y) > 1.5 ? 1. + uHalo : 1.);   // ±1 core edge, ±(1+halo) halo edge
  vec2 p = mix(a.xy, b.xy, aCorner.x) + t*(aCorner.x*2. - 1.)*core*.6 + n*side*core;
  float z = mix(a.z, b.z, aCorner.x);
  gl_Position = clip(vec3(p, z));
  gl_Position.z += clamp((abs(side) - 1.)/uHalo, 0., 1.)*.024;   // the halo sits a little behind, so it only hides fibres well behind this one
  vCol = aCol; vS = mix(aS.x, aS.y, aCorner.x); vSide = side; vZ = z; vN = n; vLit = 0.;
  if (uDim > 0.) {
    vec2 at = (mix(a.xy, b.xy, aCorner.x) - uMaskRect.xy)/uMaskRect.zw; ivec2 size = textureSize(uMask, 0);
    int r = at.y >= 1. ? 9 : int(texelFetch(uMask, clamp(ivec2(vec2(at.x, 1. - at.y)*vec2(size)), ivec2(0), size - 1), 0).r*255. + .5);
    vLit = uLit[r];
  }
}`;
const FIBRE_FS = `#version 300 es
precision highp float;
in vec3 vCol; in float vS; in float vSide; in float vZ; flat in vec2 vN; in float vLit;
uniform float uHalo, uBeat, uDim;
${COMET}
${PICKED}
out vec4 o;
void main(){
  float av = abs(vSide), v = clamp(vSide, -1., 1.);
  float core = 1. - smoothstep(.72, 1.12, av);
  vec3 N = normalize(vec3(vN*v*.94, sqrt(1. - .88*v*v)));
  vec3 Ld = normalize(vec3(-.42, -.62, .66));
  float diff = max(dot(N, Ld), 0.);
  float spec = pow(max(dot(N, normalize(Ld + vec3(0., 0., 1.))), 0.), 22.);
  float fog = clamp(.6 + vZ/110., .12, 1.);                      // the far hemisphere sits back in the dark
  float pulse = volley(vS);
  vec3 c = (vCol*(.2 + .62*diff) + .1*spec)*fog*(.85 + .3*uBeat);
  c += (vCol*.7 + .5)*pulse*1.2*mix(.4, 1., fog);
  if (uDim > 0.) c = picked(c, vLit, uDim);
  o = vec4(c*core, 1.);
}`;
/* Additive lines: the glow of an impulse shining through the brain, and the single thread that runs to the heart. */
const LINE_VS = `#version 300 es
${LINE_IN}
${PROJ}
uniform float uDepthFade, uWide, uCull;
uniform vec4 uHead; uniform float uPulseW, uTail;
out vec3 vCol; out float vS; out float vSide; out float vKind;
bool reached(float s0, float s1){   // does any live impulse's visible glow touch this stretch of pathway?
  for (int i = 0; i < 4; i++){ float h = uHead[i]; if (h >= 0. && s1 > h - uTail*${GLOW_CUT.tail.toFixed(2)} && s0 < h + uPulseW*${GLOW_CUT.front.toFixed(2)}) return true; }
  return false;
}
void main(){
  if (uCull > .5 && !reached(min(aS.x, aS.y), max(aS.x, aS.y))) { gl_Position = vec4(2., 2., 2., 1.); return; }   // nothing to see here: no fragments
  vec3 a = proj(aA), b = proj(aB);
  vec2 d = b.xy - a.xy; float L = length(d); vec2 t = L > 1e-4 ? d/L : vec2(0., 1.); vec2 n = vec2(-t.y, t.x);
  float hw = aW < 0. ? -aW : aW*uWide;
  vec2 p = mix(a.xy, b.xy, aCorner.x) + n*aCorner.y*hw;
  gl_Position = clip(vec3(p, 0.));
  float near = clamp(.55 + (a.z + b.z)/240., .2, 1.);
  vCol = aCol*mix(1., near, uDepthFade); vS = mix(aS.x, aS.y, aCorner.x); vSide = aCorner.y; vKind = aW < 0. ? 1. : 0.;
}`;
const LINE_FS = `#version 300 es
precision highp float;
in vec3 vCol; in float vS; in float vSide; in float vKind;
uniform float uGain, uPulseGain;
${COMET}
out vec4 o;
void main(){
  float edge = 1. - abs(vSide);
  float prof = mix(edge*edge, edge, vKind);          // the single thread uses a plain linear falloff, to match the CSS line it hands over to
  vec3 hot = mix(vCol*.8 + .3, vCol*.55 + .5, vKind);
  vec3 c = vCol*uGain*prof + hot*volley(vS)*prof*uPulseGain*length(vCol);
  o = vec4(c, max(c.r, max(c.g, c.b)));
}`;

/* The glow is soft and several pixels wide, so it is drawn at half resolution into its own buffer covering just the
   brain, then added back in through the stencil: a quarter of the pixels for a picture that looks the same. */
const COMP_VS = `#version 300 es
layout(location=0) in vec2 aCorner; uniform vec4 uRect; out vec2 vUV;
void main(){ vUV = aCorner; gl_Position = vec4(mix(uRect.xy, uRect.zw, aCorner), 0., 1.); }`;
const COMP_FS = `#version 300 es
precision highp float;
in vec2 vUV; uniform sampler2D uTex; out vec4 o;
void main(){ o = texture(uTex, vUV); }`;

// The column of the page the brain, its cord and the thread are drawn in (x, w), and the pixels per CSS px (sc). Only
// this column gets a canvas: the window either side of it is empty, and the pixels are better spent on the brain. A
// plain (1x) screen is drawn at 1.5 and scaled down, which fills in the fine lines a single pixel would break up.
// A window with a great many pixels of its own already keeps the graphics chip busy, so the brain's share comes down with it.
export function stageFrame({ W, H, fieldH, k, cx, dpr }, margin = 24) {
  const half = (SDF_W / 2 + 1) * k + margin, x = Math.max(0, Math.floor(cx - half)), w = Math.min(W, Math.ceil(cx + half)) - x;
  const screen = W * H * Math.min(dpr || 1, 2) ** 2, budget = clamp(7e6 - 0.36 * (screen - 5.2e6), 4e6, 7e6);
  return { x, w, sc: Math.min(Math.max(1.5, dpr || 1), 2, Math.sqrt(budget / (w * fieldH))) };
}

// The page rectangle (x, y, bw, bh) the glow buffer covers, and its size in texels (w, h): the brain's outline field
// with a margin, kept on the stage, at half the stage canvas's resolution.
export function glowBox(G, margin = 16) {
  const x = Math.max(0, Math.floor(G.box[0] - margin)), y = Math.max(0, Math.floor(G.box[1] - margin));
  const bw = Math.min(G.W, Math.ceil(G.box[0] + G.box[2] + margin)) - x, bh = Math.min(G.fieldH, Math.ceil(G.box[1] + G.box[3] + margin)) - y;
  return { x, y, bw, bh, w: Math.ceil(bw * G.sc / 2), h: Math.ceil(bh * G.sc / 2) };
}

const REGION_COL = [[.8, .8, .8], [.24, .6, 1], [1, .8, .22], [.22, 1, .52], [1, .3, .42], [.18, .95, .9], [.92, .92, .96], [.72, .45, 1], [1, .58, .22]];
// unlabelled, frontal, parietal, temporal, occipital, limbic, insula, cerebellum, brainstem
export const CORD = 9, REGIONS = 10;   // the cord is drawn apart from the mesh, and counts as one region more
// The page each region opens, paired by what the region does. The limbic lobe and the insula barely show from the side.
export const PAGE_OF_REGION = [null, 'clinical-experience', 'research', 'writing', 'now', null, null, 'teaching', 'life', 'collaborate'];

// The region at a point on the page, from the picture regionMap() makes. A few millimetres of grace round every edge.
export function regionAt(map, box, x, y) {
  if (!map) return 0;
  const rows = map.length / SDF_W, ix = Math.floor((x - box[0]) / box[2] * SDF_W), iy = Math.floor((y - box[1]) / box[3] * SDF_H);
  if (ix < 0 || iy < 0 || ix >= SDF_W || iy >= rows) return 0;
  for (let d = 0; d <= 3; d++) for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) {
    if (Math.max(Math.abs(a), Math.abs(b)) !== d) continue;
    const X = ix + a, Y = iy + b; if (X < 0 || Y < 0 || X >= SDF_W || Y >= rows) continue;
    const r = map[Y * SDF_W + X]; if (r) return r;
  }
  return 0;
}

// A per-vertex field averaged with its neighbours on the mesh, a few times over. The relief is stored in whole steps, so
// the line drawn along one of its levels came out kinked; this only evens out the shading, never the shape.
export function smoothField(values, index, rounds) {
  const n = values.length, sum = new Float32Array(n), cnt = new Uint16Array(n);
  let v = Float32Array.from(values);
  for (let i = 0; i < index.length; i++) cnt[index[i]] += 2;
  for (let r = 0; r < rounds; r++) {
    sum.fill(0);
    for (let i = 0; i < index.length; i += 3) { const a = index[i], b = index[i + 1], c = index[i + 2], s = v[a] + v[b] + v[c]; sum[a] += s - v[a]; sum[b] += s - v[b]; sum[c] += s - v[c]; }
    const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = cnt[i] ? (v[i] + sum[i] / cnt[i]) / 2 : v[i];
    v = o;
  }
  return v;
}

// Everything that depends only on the files, worked out once and kept, so a lost WebGL context can be rebuilt quickly.
export function prepareBrain(data) {
  const m = decodeBrain(data.brain.json, data.brain.buf), col = new Uint8Array(m.nv * 3);
  for (let i = 0; i < m.nv; i++) for (let a = 0; a < 3; a++) col[i * 3 + a] = Math.round(REGION_COL[m.region[i]][a] * 255);
  const fit = { stemTop: stemFit(m.pos, m.region, ZREF, 1.6), stemJ: stemFit(m.pos, m.region, ZJ, 1.3), stemJ2: stemFit(m.pos, m.region, ZJ + 4, 1.3) };
  return { m, col, fit, relief: smoothField(m.relief, m.index, 6), depth: smoothField(m.depth, m.index, 3), ...prepareTracts(data.tracts) };
}

// The fibre buffer from one tracts part (the full set or the lighter one phones use).
export function prepareTracts(part) {
  const tr = buildTracts(decodeTracts(part.json, part.buf));
  return { tracts: tr.data, starts: tr.starts, seg: part.json.points - 1, nStream: part.json.streamlines, lite: !!part.json.lite_of };
}

export function createBrain(canvas, prep, { preserve = false } = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, stencil: true, preserveDrawingBuffer: preserve });
  if (!gl) return null;
  const { m, col, fit } = prep;
  const meshPr = program(gl, MESH_VS, MESH_FS), silPr = program(gl, MESH_VS, SIL_FS), fibPr = program(gl, FIBRE_VS, FIBRE_FS), linePr = program(gl, LINE_VS, LINE_FS), compPr = program(gl, COMP_VS, COMP_FS), regPr = program(gl, MESH_VS, REGION_FS);
  if (!meshPr || !silPr || !fibPr || !linePr || !compPr || !regPr) return null;
  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  let glow = null;   // the half-resolution glow buffer, made to fit at each layout
  const glowBuffer = () => {
    const b = glowBox(G);
    if (!glow || glow.w !== b.w || glow.h !== b.h) {
      if (glow) { gl.deleteFramebuffer(glow.fbo); gl.deleteTexture(glow.tex); }
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, b.w, b.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      glow = { fbo, tex, w: b.w, h: b.h };
    }
    return Object.assign(glow, b);
  };
  const mesh = gl.createVertexArray(); gl.bindVertexArray(mesh);
  const attr = (loc, d, size, type, norm) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
  attr(0, m.pos, 3, gl.FLOAT, false); attr(1, m.nrm, 3, gl.BYTE, true); attr(2, prep.depth, 1, gl.FLOAT, false); attr(3, prep.relief, 1, gl.FLOAT, false); attr(4, col, 3, gl.UNSIGNED_BYTE, true);
  attr(6, m.region, 1, gl.UNSIGNED_BYTE, false);
  gl.vertexAttrib1f(5, 1); gl.vertexAttrib1f(6, CORD);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.index, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const meshCount = m.index.length, tube = tubeSet(gl, TUBE), tracts = lineSet(gl, STRIDE), cordFib = lineSet(gl, STRIDE), thread = lineSet(gl, STRIDE);
  tracts.set(prep.tracts);
  let G = null, fbo = null, mask = null, maskYaw = null, pick = null, dim = 0;
  const lit = new Float32Array(REGIONS);
  let pbo = null, asked = null; const regionPx = new Uint8Array(SDF_W * PICK_H * 4);
  const drawRegions = yaw => { pick = target(pick, SDF_W, PICK_H, gl.NEAREST); flat(pick, regPr, yaw, 1, SDF_W / 2 + 0.5, SDF_H / 2 - 11, SDF_W, PICK_H); };
  const unpack = () => { const out = new Uint8Array(SDF_W * PICK_H); for (let y = 0; y < PICK_H; y++) for (let x = 0; x < SDF_W; x++) out[(PICK_H - 1 - y) * SDF_W + x] = regionPx[(y * SDF_W + x) * 4]; return out; };
  // an off-screen picture with depth, made to fit
  const target = (was, w, h, filter) => {
    if (was && was.w === w && was.h === h) return was;
    if (was) { gl.deleteFramebuffer(was.fbo); gl.deleteTexture(was.tex); gl.deleteRenderbuffer(was.rb); }
    const tex = gl.createTexture(), rb = gl.createRenderbuffer(), f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    return { fbo: f, tex, rb, w, h };
  };
  // the nearest surface at each pixel, drawn plainly with `pr` into `to`, seen from `yaw`; k page px per mm, the origin at (ax, ay)
  const flat = (to, pr, yaw, k, ax, ay, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); gl.viewport(0, 0, to.w, to.h);
    gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.colorMask(true, true, true, true);
    gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(pr.p); gl.uniform4f(pr.u.uView, Math.cos(yaw), Math.sin(yaw), k, 0); gl.uniform2f(pr.u.uAnchor, ax, ay); gl.uniform2f(pr.u.uRes, w, h); if (pr.u.uLit) gl.uniform1fv(pr.u.uLit, lit);
    gl.bindVertexArray(mesh); gl.drawElements(gl.TRIANGLES, meshCount, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(tube.vao); gl.drawElements(gl.TRIANGLES, tube.count, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const B = {
    gl, fit,
    // swap in another fibre set (from prepareTracts); the caller lays the stage out again so the cord follows
    useTracts(t) { Object.assign(prep, t); tracts.set(prep.tracts); },
    layout(geom) {
      // everything below is measured from the canvas's own left edge
      const f = geom.frame;
      maskYaw = null;
      G = { ...geom, pageW: geom.W, W: f.w, sc: f.sc, cx: geom.cx - f.x, box: [geom.box[0] - f.x, ...geom.box.slice(1)] };
      canvas.style.left = f.x + 'px';
      canvas.width = Math.round(G.W * G.sc); canvas.height = Math.round(G.fieldH * G.sc);
      canvas.style.width = G.W + 'px'; canvas.style.height = G.fieldH + 'px';
      const shape = cordShape({ ...fit, fieldH: G.fieldH, yAnchor: G.yAnchor, k: G.k }), c = buildCord(shape, prep.starts);
      tube.set(c.tube.verts, c.tube.index); cordFib.set(c.fibres); thread.set(c.thread);
      return { shape, sEnd: c.sEnd };
    },
    // the brain's silhouette as it is turned now, as millimetres from its outline (positive outside)
    outline(yaw) {
      if (!fbo) {
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, SDF_W, SDF_H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, SDF_W, SDF_H);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(silPr.p);
      gl.uniform4f(silPr.u.uView, Math.cos(yaw), Math.sin(yaw), 1, 0); gl.uniform2f(silPr.u.uAnchor, SDF_W / 2 + 0.5, SDF_H / 2 - 11); gl.uniform2f(silPr.u.uRes, SDF_W, SDF_H); gl.uniform1f(silPr.u.uCutZ, ZJ + 9);
      gl.bindVertexArray(mesh); gl.drawElements(gl.TRIANGLES, meshCount, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null);
      const px = new Uint8Array(SDF_W * SDF_H * 4); gl.readPixels(0, 0, SDF_W, SDF_H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const mask = new Uint8Array(SDF_W * SDF_H);
      for (let y = 0; y < SDF_H; y++) for (let x = 0; x < SDF_W; x++) mask[(SDF_H - 1 - y) * SDF_W + x] = px[(y * SDF_W + x) * 4 + 3] > 127 ? 1 : 0;
      return signedDistance(mask, SDF_W, SDF_H);
    },
    // how far each region is picked out, and how far the rest has fallen back (0 to 1 each); all zero draws as ever
    light(levels, amount) { lit.set(levels); dim = amount; },
    // the region facing the reader at each millimetre, as the brain is turned now (for regionAt)
    regionMap(yaw) {
      drawRegions(yaw);
      gl.bindFramebuffer(gl.FRAMEBUFFER, pick.fbo); gl.readPixels(0, 0, SDF_W, PICK_H, gl.RGBA, gl.UNSIGNED_BYTE, regionPx); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return unpack();
    },
    // the same without making the page wait for the GPU: ask in one frame, and take it in a later one once it is ready
    askRegions(yaw) {
      if (asked) return;
      drawRegions(yaw);
      if (!pbo) { pbo = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, regionPx.length, gl.STREAM_READ); }
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bindFramebuffer(gl.FRAMEBUFFER, pick.fbo); gl.readPixels(0, 0, SDF_W, PICK_H, gl.RGBA, gl.UNSIGNED_BYTE, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      asked = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    },
    takeRegions() {
      if (!asked || gl.getSyncParameter(asked, gl.SYNC_STATUS) !== gl.SIGNALED) return null;
      gl.deleteSync(asked); asked = null;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, regionPx); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      return unpack();
    },
    draw(t, n, e, yaw, { noMesh = false, noTracts = false } = {}) {
      if (!G) return;
      let gm = null;
      if (dim > 0) {
        // Drawing the surface once more costs a frame now and then, so this picture is kept until the brain has turned a
        // millimetre or so: a few times a second.
        gm = glowBox(G);
        if (maskYaw == null || Math.abs(yaw - maskYaw) > 0.012) { mask = target(mask, gm.w, gm.h, gl.NEAREST); flat(mask, regPr, yaw, G.k, G.cx - gm.x, G.yAnchor - gm.y, gm.bw, gm.bh); maskYaw = yaw; }
      } else maskYaw = null;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.depthMask(true); gl.colorMask(true, true, true, true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const wide = clamp(G.k / 3.7, 0.5, 1.25);
      const common = pr => { gl.useProgram(pr.p); gl.uniform4f(pr.u.uView, Math.cos(yaw), Math.sin(yaw), G.k, 0); gl.uniform2f(pr.u.uAnchor, G.cx, G.yAnchor); gl.uniform2f(pr.u.uRes, G.W, G.fieldH); };
      const heads = headsAt(t, n), amps = ampsAt(n);
      const volley = (pr, amp, w, tail) => { gl.uniform4f(pr.u.uHead, heads[0], heads[1], heads[2], heads[3]); gl.uniform4f(pr.u.uAmp, amp[0], amp[1], amp[2], amp[3]); gl.uniform1f(pr.u.uPulseW, w); gl.uniform1f(pr.u.uTail, tail); };
      const few = G.pageW < 700 && !prep.lite ? 0.6 : 1, nTr = Math.floor(prep.nStream * few) * prep.seg;
      const surface = () => {
        // the cortex runs a pixel past the join with the cord, so the smoothed edges leave no gap
        gl.uniform1f(meshPr.u.uCutZ, ZJ - 1.5 / (G.k * G.sc)); gl.bindVertexArray(mesh); gl.drawElements(gl.TRIANGLES, meshCount, gl.UNSIGNED_INT, 0);
        gl.uniform1f(meshPr.u.uCutZ, -1e5); gl.bindVertexArray(tube.vao); gl.drawElements(gl.TRIANGLES, tube.count, gl.UNSIGNED_SHORT, 0);
      };
      const depthOnly = () => {
        common(meshPr); gl.uniform1f(meshPr.u.uBeat, e); gl.uniform1f(meshPr.u.uDim, dim); gl.uniform1fv(meshPr.u.uLit, lit);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.colorMask(false, false, false, false); gl.disable(gl.BLEND);
        gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1); surface(); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true);
      };
      // 1. the brain's outline goes into the stencil, so no fibre is ever drawn outside the surface that holds it
      gl.clearStencil(0); gl.stencilMask(0xff); gl.clear(gl.STENCIL_BUFFER_BIT);
      gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      depthOnly();
      gl.stencilFunc(gl.EQUAL, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.clear(gl.DEPTH_BUFFER_BIT);
      // 2. fibres, lit and depth-sorted
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS);
      common(fibPr); gl.uniform1f(fibPr.u.uHalo, 1.25); gl.uniform1f(fibPr.u.uWide, wide); gl.uniform1f(fibPr.u.uBeat, e); gl.uniform1f(fibPr.u.uDim, dim); gl.uniform1i(fibPr.u.uMask, 1);
      if (gm) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, mask.tex); gl.activeTexture(gl.TEXTURE0); gl.uniform1fv(fibPr.u.uLit, lit); gl.uniform4f(fibPr.u.uMaskRect, gm.x, gm.y, gm.bw, gm.bh); }
      if (!noTracts) { volley(fibPr, amps, 0.06, 0.2); gl.bindVertexArray(tracts.fvao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, nTr); }
      volley(fibPr, [1, 1, 1, 1], 0.2, 0.5); gl.bindVertexArray(cordFib.fvao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, cordFib.count);
      // 3. the impulse's own light, shining through from the depth of the brain
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
      common(linePr); gl.uniform1f(linePr.u.uWide, wide * 2.2); gl.uniform1f(linePr.u.uDepthFade, 1); gl.uniform1f(linePr.u.uGain, 0); gl.uniform1f(linePr.u.uPulseGain, 0.034);
      if (!noTracts && heads.some(h => h >= 0 && h < 1.6)) {
        const gb = glowBuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, gb.fbo); gl.viewport(0, 0, gb.w, gb.h); gl.disable(gl.STENCIL_TEST);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(linePr.u.uAnchor, G.cx - gb.x, G.yAnchor - gb.y); gl.uniform2f(linePr.u.uRes, gb.bw, gb.bh);   // page px of the buffer's own rectangle
        volley(linePr, amps, 0.05, 0.13); gl.uniform1f(linePr.u.uCull, 1); gl.bindVertexArray(tracts.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nTr);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.enable(gl.STENCIL_TEST);
        gl.useProgram(compPr.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gb.tex); gl.uniform1i(compPr.u.uTex, 0);
        gl.uniform4f(compPr.u.uRect, gb.x / G.W * 2 - 1, 1 - (gb.y + gb.bh) / G.fieldH * 2, (gb.x + gb.bw) / G.W * 2 - 1, 1 - gb.y / G.fieldH * 2);
        gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.disable(gl.STENCIL_TEST);
      // 4. the surface: cortex, cerebellum, brainstem and, in one piece with it, the cord
      gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
      depthOnly();                                                              // depth only: hides the far side of the brain
      gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND);
      if (!noMesh) surface();
      // 5. the thread to the heart
      gl.disable(gl.DEPTH_TEST);
      common(linePr); gl.uniform1f(linePr.u.uCull, 0); gl.uniform1f(linePr.u.uGain, 1); gl.uniform1f(linePr.u.uPulseGain, 1.7); gl.uniform1f(linePr.u.uDepthFade, 0); volley(linePr, [1, 1, 1, 1], 0.42, 0.42);
      gl.bindVertexArray(thread.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, thread.count);
      gl.bindVertexArray(null); gl.depthMask(true);
    },
  };
  return B;
}
export { T, SPEED };
