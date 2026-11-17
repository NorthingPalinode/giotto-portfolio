/* ————————————————————————————————————————————————
   Point cloud — the hero object.
   One set of particles morphs between three forms that trace Giotto’s path:
   01 Vision    — a machined gear, as a 3D scan would see it
   02 Agents    — a network of nodes and links
   03 Retrieval — a fanned stack of indexed documents
   A scan plane sweeps through the cloud and lights the points it touches.
   Raw WebGL, no dependencies.
   ———————————————————————————————————————————————— */

const TAU = Math.PI * 2;
const rand = (a = 0, b = 1) => a + Math.random() * (b - a);

/* ——— shape generators: each returns Float32Array(n * 3) ——— */

function gear(n) {
  const out = new Float32Array(n * 3);
  const teeth = 16, R = 1.0, depth = 0.13, rin = 0.38, h = 0.15;
  const outline = t => {
    const phase = ((t / TAU) * teeth) % 1;
    const tooth = phase < 0.18 ? phase / 0.18 : phase < 0.5 ? 1 : phase < 0.68 ? 1 - (phase - 0.5) / 0.18 : 0;
    return R - depth + tooth * depth;
  };
  for (let i = 0; i < n; i++) {
    const t = Math.random() * TAU;
    const r0 = outline(t);
    const pick = Math.random();
    let r, y;
    if (pick < 0.5) { // faces
      r = Math.sqrt(rand(rin * rin, r0 * r0));
      y = Math.random() < 0.5 ? h : -h;
      if (Math.random() < 0.18) { // spokes holes ring detail
        const k = Math.floor(Math.random() * 6) / 6 * TAU;
        const cx = Math.cos(k) * 0.66, cz = Math.sin(k) * 0.66, a = Math.random() * TAU;
        out.set([cx + Math.cos(a) * 0.12, y, cz + Math.sin(a) * 0.12], i * 3);
        continue;
      }
    } else if (pick < 0.86) { r = r0; y = rand(-h, h); }
    else { r = rin; y = rand(-h, h); }
    out.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3);
  }
  return out;
}

function network(n) {
  const out = new Float32Array(n * 3);
  const count = 18, nodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const s = 0.82 + ((i * 37) % 7) / 30;
    nodes.push([Math.cos(th) * r * s, y * s * 0.92, Math.sin(th) * r * s]);
  }
  nodes.push([0, 0, 0]);
  const edges = [];
  nodes.forEach((a, i) => {
    const near = nodes.map((b, j) => [j, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 3);
    for (const [j] of near) if (i < j) edges.push([i, j]);
  });
  for (let i = 0; i < count; i += 3) edges.push([i, count]);
  for (let i = 0; i < n; i++) {
    let p;
    if (Math.random() < 0.38) {
      const node = nodes[(Math.random() * nodes.length) | 0];
      const big = node === nodes[count] ? 0.16 : 0.07;
      const u = Math.random() * TAU, v = Math.acos(rand(-1, 1)), rr = big * Math.cbrt(Math.random());
      p = [node[0] + Math.sin(v) * Math.cos(u) * rr, node[1] + Math.cos(v) * rr, node[2] + Math.sin(v) * Math.sin(u) * rr];
    } else {
      const [a, b] = edges[(Math.random() * edges.length) | 0].map(k => nodes[k]);
      const t = Math.random(), j = 0.008;
      p = [a[0] + (b[0] - a[0]) * t + rand(-j, j), a[1] + (b[1] - a[1]) * t + rand(-j, j), a[2] + (b[2] - a[2]) * t + rand(-j, j)];
    }
    out.set(p, i * 3);
  }
  return out;
}

function documents(n) {
  const out = new Float32Array(n * 3);
  const sheets = 7, W = 1.25, H = 1.62;
  for (let i = 0; i < n; i++) {
    const s = (Math.random() ** 0.8 * sheets) | 0;
    const z = (s - (sheets - 1) / 2) * 0.17;
    const rot = (s - (sheets - 1) / 2) * 0.06;
    const lift = s === sheets - 1 ? 0.0 : 0;
    let x, y;
    const pick = Math.random();
    if (pick < 0.22) { // border
      const e = Math.random() * 2 * (W + H);
      if (e < W) { x = e - W / 2; y = H / 2; }
      else if (e < W + H) { x = W / 2; y = H / 2 - (e - W); }
      else if (e < 2 * W + H) { x = W / 2 - (e - W - H); y = -H / 2; }
      else { x = -W / 2; y = -H / 2 + (e - 2 * W - H); }
    } else { // lines of text
      const line = (Math.random() * 13) | 0;
      const len = 0.35 + (((line * 7 + s * 3) % 10) / 10) * 0.55;
      x = -W / 2 + 0.14 + Math.random() * (W - 0.28) * len;
      y = H / 2 - 0.22 - line * 0.1 + rand(-0.006, 0.006);
      if (line === 0) { y += 0.02; x = -W / 2 + 0.14 + Math.random() * (W - 0.28) * 0.5; }
    }
    const c = Math.cos(rot), sn = Math.sin(rot);
    out.set([x * c - z * sn * 0.4, y + lift, z + x * sn], i * 3);
  }
  return out;
}

function scatter(n) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * TAU, v = Math.acos(rand(-1, 1)), r = 2.4 + Math.random() * 2.5;
    out.set([Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r, Math.sin(v) * Math.sin(u) * r], i * 3);
  }
  return out;
}

/* ——— tiny matrix helpers (column-major) ——— */
function perspective(fovy, aspect, near, far) {
  const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}
function modelView(rx, ry, tx, ty, tz, s) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
  // R = Rx * Ry, scaled, then translated
  return new Float32Array([
    cy * s, sx * sy * s, -cx * sy * s, 0,
    0, cx * s, sx * s, 0,
    sy * s, -sx * cy * s, cx * cy * s, 0,
    tx, ty, tz, 1,
  ]);
}

const VERT = `
attribute vec3 aA;
attribute vec3 aB;
attribute float aSeed;
uniform mat4 uProj;
uniform mat4 uMV;
uniform float uT;
uniform float uTime;
uniform float uScan;
uniform float uSize;
varying float vAlpha;
varying float vHot;
void main(){
  float k = clamp((uT - aSeed * 0.45) / 0.55, 0.0, 1.0);
  float e = k < 0.5 ? 4.0 * k * k * k : 1.0 - pow(-2.0 * k + 2.0, 3.0) / 2.0;
  vec3 p = mix(aA, aB, e);
  float swirl = sin(k * 3.14159);
  p += swirl * 0.22 * vec3(sin(aSeed * 91.0), cos(aSeed * 57.0), sin(aSeed * 23.0));
  p += 0.006 * vec3(sin(uTime * 0.8 + aSeed * 40.0), cos(uTime * 0.7 + aSeed * 31.0), sin(uTime * 0.6 + aSeed * 17.0));
  vec4 mv = uMV * vec4(p, 1.0);
  gl_Position = uProj * mv;
  float depth = -mv.z;
  float scan = 1.0 - smoothstep(0.0, 0.05, abs(p.y - uScan));
  vHot = scan;
  vAlpha = (0.22 + 0.62 * smoothstep(6.2, 3.6, depth)) * (0.75 + 0.25 * fract(aSeed * 13.0));
  gl_PointSize = uSize * (4.0 / depth) * (1.0 + scan * 0.9);
}`;

const FRAG = `
precision mediump float;
varying float vAlpha;
varying float vHot;
uniform vec3 uBase;
uniform vec3 uHot;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.08, d) * (vAlpha + vHot * 0.6);
  vec3 col = mix(uBase, uHot, vHot);
  gl_FragColor = vec4(col * a, a);
}`;

export const MODES = ["vision", "agents", "retrieval"];

const TILT = [0.95, 0.42, 0.24];
const ease3 = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* Shared framing so WebGL and the 2D fallback place the object identically. */
function framing(aspect, mode) {
  const wide = aspect > 1.05;
  const tz = wide ? -4.6 : -5.6;
  const halfWidth = Math.tan(0.31) * -tz * aspect;
  // on wide screens push the object right, and shrink it a little on squarer ones
  const fit = wide ? Math.min(1, 0.5 + aspect * 0.3) : Math.min(1, halfWidth * 0.82);
  return {
    tx: wide ? Math.min(1.25, 0.64 * aspect - 0.06) : 0,
    ty: wide ? 0.05 : 0.42,
    tz,
    scale: (mode === 2 ? 0.92 : 1) * fit,
  };
}

/* ——— Canvas 2D fallback for browsers without WebGL ——— */
function createCloud2D(canvas, { onMode } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const small = Math.min(innerWidth, innerHeight) < 700;
  const N = small ? 3200 : 5600;
  const shapes = [gear(N), network(N), documents(N)];
  const seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) seeds[i] = Math.random();
  let from = scatter(N), mode = 0, morphStart = performance.now();
  const morphDur = 2600, held = 6200;
  let enabled = true, visible = true, frame, w = 1, h = 1, dpr = 1, aspect = 1;
  let rx = 0.9, ry = 0.6, spin = 0;
  const pointer = { x: 0, y: 0 };
  const f = 1 / Math.tan(0.31);

  function current(progress) {
    if (progress >= 1) return shapes[mode];
    const to = shapes[mode], out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const e = ease3(Math.min(1, Math.max(0, (progress - seeds[i] * 0.45) / 0.55)));
      for (let j = 0; j < 3; j++) out[i * 3 + j] = from[i * 3 + j] + (to[i * 3 + j] - from[i * 3 + j]) * e;
    }
    return out;
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, Math.round(box.width));
    h = Math.max(1, Math.round(box.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    aspect = w / h;
    draw(performance.now());
  }

  function draw(now) {
    const t = now / 1000;
    const morph = enabled ? Math.min(1, (now - morphStart) / morphDur) : 1;
    if (enabled) {
      spin += 0.0018;
      rx += (TILT[mode] + pointer.y * 0.28 - rx) * 0.04;
      ry += (0.6 + spin + pointer.x * 0.55 - ry) * 0.05;
    }
    const { tx, ty, tz, scale } = framing(aspect, mode);
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    const scan = enabled ? Math.sin(t * 0.7) * 1.05 : 0.2;
    const to = shapes[mode];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < N; i++) {
      const seed = seeds[i];
      const k = Math.min(1, Math.max(0, (morph - seed * 0.45) / 0.55));
      const e = ease3(k), swirl = Math.sin(k * Math.PI) * 0.22;
      const x = from[i * 3] + (to[i * 3] - from[i * 3]) * e + swirl * Math.sin(seed * 91);
      const y = from[i * 3 + 1] + (to[i * 3 + 1] - from[i * 3 + 1]) * e + swirl * Math.cos(seed * 57);
      const z = from[i * 3 + 2] + (to[i * 3 + 2] - from[i * 3 + 2]) * e + swirl * Math.sin(seed * 23);
      const x1 = cy * x + sy * z, z1 = -sy * x + cy * z;
      const y2 = cx * y - sx * z1, z2 = sx * y + cx * z1;
      const X = x1 * scale + tx, Y = y2 * scale + ty, depth = -(z2 * scale + tz);
      const px = ((f / aspect) * X / depth + 1) * 0.5 * w;
      const py = (1 - (f * Y) / depth) * 0.5 * h;
      const hot = 1 - smooth(0, 0.05, Math.abs(y - scan));
      const alpha = (0.22 + 0.62 * smooth(6.2, 3.6, depth)) * (0.75 + 0.25 * ((seed * 13) % 1));
      const size = 1.9 * (4 / depth) * (1 + hot * 0.9);
      ctx.globalAlpha = Math.min(1, alpha + hot * 0.6);
      ctx.fillStyle = hot > 0.15 ? "#ff6a2e" : "#e6e6ec";
      ctx.fillRect(px - size / 2, py - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }

  function setTarget(next, now) {
    from = current(enabled ? Math.min(1, (now - morphStart) / morphDur) : 1);
    mode = next;
    morphStart = enabled ? now : now - morphDur;
    onMode?.(mode);
  }
  function tick(now) {
    frame = undefined;
    if (enabled && now - morphStart > morphDur + held) setTarget((mode + 1) % shapes.length, now);
    draw(now);
    if (enabled && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const wake = () => { if (frame === undefined) frame = requestAnimationFrame(tick); };
  addEventListener("pointermove", event => {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
  }, { passive: true });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  resize();
  onMode?.(0);
  wake();
  return {
    setEnabled(value) {
      enabled = value;
      if (!enabled) { from = shapes[mode]; morphStart = performance.now() - morphDur; }
      draw(performance.now());
      wake();
    },
    show(index) {
      if (index === mode) return;
      setTarget(index, performance.now());
      draw(performance.now());
      wake();
    },
    get count() { return N; },
  };
}

export function createCloud(canvas, options = {}) {
  let gl = null;
  try { gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" }); } catch { gl = null; }
  if (!gl) return createCloud2D(canvas, options);
  return createCloudGL(canvas, gl, options);
}

function createCloudGL(canvas, gl, { onMode } = {}) {

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const small = Math.min(innerWidth, innerHeight) < 700;
  const N = small ? 9000 : 16000;
  const shapes = [gear(N), network(N), documents(N)];
  const seeds = new Float32Array(N);
  for (let i = 0; i < N; i++) seeds[i] = Math.random();

  const attr = name => gl.getAttribLocation(prog, name);
  const uni = name => gl.getUniformLocation(prog, name);
  const bufA = gl.createBuffer(), bufB = gl.createBuffer(), bufS = gl.createBuffer();
  const bind = (buf, loc, size, data, usage) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    if (data) gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  };
  const locA = attr("aA"), locB = attr("aB");
  bind(bufS, attr("aSeed"), 1, seeds, gl.STATIC_DRAW);
  let from = scatter(N);
  bind(bufA, locA, 3, from, gl.DYNAMIC_DRAW);
  bind(bufB, locB, 3, shapes[0], gl.DYNAMIC_DRAW);

  const u = { proj: uni("uProj"), mv: uni("uMV"), t: uni("uT"), time: uni("uTime"), scan: uni("uScan"), size: uni("uSize"), base: uni("uBase"), hot: uni("uHot") };
  gl.uniform3f(u.base, 0.9, 0.9, 0.93);
  gl.uniform3f(u.hot, 1.0, 0.36, 0.12);
  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let w = 1, h = 1, dpr = 1, aspect = 1;
  let mode = 0, morphStart = performance.now(), morphDur = 2600, held = 6200;
  let enabled = true, visible = true, frame;
  let rx = 0.9, ry = 0.6, trx = 0.9, tryy = 0.6, spin = 0;
  const pointer = { x: 0, y: 0 };

  function resize() {
    const box = canvas.getBoundingClientRect();
    dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, Math.round(box.width));
    h = Math.max(1, Math.round(box.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    aspect = w / h;
    gl.viewport(0, 0, w * dpr, h * dpr);
    gl.uniformMatrix4fv(u.proj, false, perspective(0.62, aspect, 0.1, 50));
    draw(performance.now());
  }

  function blended(progress) {
    if (progress >= 1) return shapes[mode];
    const to = shapes[mode], out = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const k = Math.min(1, Math.max(0, (progress - seeds[i] * 0.45) / 0.55));
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      for (let j = 0; j < 3; j++) out[i * 3 + j] = from[i * 3 + j] + (to[i * 3 + j] - from[i * 3 + j]) * e;
    }
    return out;
  }

  function setTarget(next, now) {
    // freeze the current blend as the new origin so a switch never jumps
    const progress = enabled ? Math.min(1, (now - morphStart) / morphDur) : 1;
    from = blended(progress);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufA);
    gl.bufferData(gl.ARRAY_BUFFER, from, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(locA, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufB);
    gl.bufferData(gl.ARRAY_BUFFER, shapes[next], gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(locB, 3, gl.FLOAT, false, 0, 0);
    mode = next;
    morphStart = now;
    onMode?.(mode);
  }

  function draw(now) {
    const t = now / 1000;
    const morph = enabled ? Math.min(1, (now - morphStart) / morphDur) : 1;
    if (enabled) {
      spin += 0.0018;
      trx = TILT[mode] + pointer.y * 0.28;
      tryy = 0.6 + spin + pointer.x * 0.55;
      rx += (trx - rx) * 0.05;
      ry += (tryy - ry) * 0.05;
    }
    const { tx, ty, tz, scale } = framing(aspect, mode);
    gl.uniformMatrix4fv(u.mv, false, modelView(rx, ry, tx, ty, tz, scale));
    gl.uniform1f(u.t, morph);
    gl.uniform1f(u.time, t);
    gl.uniform1f(u.scan, enabled ? Math.sin(t * 0.7) * 1.05 : 0.2);
    gl.uniform1f(u.size, (small ? 2.0 : 2.3) * dpr);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function tick(now) {
    frame = undefined;
    if (enabled && now - morphStart > morphDur + held) setTarget((mode + 1) % shapes.length, now);
    draw(now);
    if (enabled && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  const wake = () => { if (frame === undefined) frame = requestAnimationFrame(tick); };

  addEventListener("pointermove", event => {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
  }, { passive: true });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  resize();
  onMode?.(0);
  wake();

  return {
    setEnabled(value) {
      enabled = value;
      if (!enabled) {
        // settle on the current form
        from = shapes[mode];
        gl.bindBuffer(gl.ARRAY_BUFFER, bufA);
        gl.bufferData(gl.ARRAY_BUFFER, shapes[mode], gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(locA, 3, gl.FLOAT, false, 0, 0);
      }
      wake();
      draw(performance.now());
    },
    show(index) {
      if (index === mode) return;
      setTarget(index, performance.now());
      if (!enabled) {
        from = shapes[index];
        gl.bindBuffer(gl.ARRAY_BUFFER, bufA);
        gl.bufferData(gl.ARRAY_BUFFER, shapes[index], gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(locA, 3, gl.FLOAT, false, 0, 0);
        draw(performance.now());
      }
      wake();
    },
    get count() { return N; },
  };
}
