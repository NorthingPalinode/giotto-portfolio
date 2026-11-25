/* ————————————————————————————————————————————————
   Giotto · particle field
   One WebGL buffer of particles moves between six forms as the page scrolls:
   0 name · 1 field · 2 machined gear (vision) · 3 agent network ·
   4 fanned documents (retrieval) · 5 coffee cup with steam.
   ———————————————————————————————————————————————— */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

export function createField(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false, powerPreference: "high-performance" });
  if (!gl || gl.getParameter(gl.MAX_VERTEX_ATTRIBS) < 8) return null;

  const MOBILE = innerWidth < 760;
  const N = MOBILE ? 22000 : 46000;
  const FOV = 35 * Math.PI / 180, CAMZ = 6;
  const F = 1 / Math.tan(FOV / 2);
  const rnd = Math.random;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const TAU = Math.PI * 2;

  const dust = (arr, i, stride = 3) => {
    const r = 2.6 + rnd() * 4.5, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1);
    arr[i * stride] = r * Math.sin(ph) * Math.cos(th);
    arr[i * stride + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
    arr[i * stride + 2] = r * Math.cos(ph) - 1.5;
  };

  /* 0 · name, sampled from a 2D canvas */
  function sampleName(worldW) {
    const out = new Float32Array(N * 3);
    const W = 1600, H = 420;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    let fs = 300;
    try { x.letterSpacing = "-12px"; } catch (e) {}
    x.font = `800 ${fs}px Geist, "Arial Black", Arial, sans-serif`;
    fs = fs * (W * 0.96) / x.measureText("GIOTTO").width;
    x.font = `800 ${fs}px Geist, "Arial Black", Arial, sans-serif`;
    x.fillText("GIOTTO", W / 2, H / 2 + fs * 0.03);
    const d = x.getImageData(0, 0, W, H).data;
    const pts = [];
    for (let y = 0; y < H; y += 2) for (let xx = 0; xx < W; xx += 2) if (d[(y * W + xx) * 4 + 3] > 140) pts.push(xx, y);
    // edge weighting: collect edge pixels too so letterforms read crisply
    const edges = [];
    for (let y = 2; y < H - 2; y += 2) for (let xx = 2; xx < W - 2; xx += 2) {
      const a = d[(y * W + xx) * 4 + 3] > 140;
      if (a && (d[(y * W + xx + 3) * 4 + 3] < 140 || d[(y * W + xx - 3) * 4 + 3] < 140 || d[((y + 3) * W + xx) * 4 + 3] < 140 || d[((y - 3) * W + xx) * 4 + 3] < 140)) edges.push(xx, y);
    }
    const sc = worldW / W;
    const np = pts.length / 2, ne = edges.length / 2;
    for (let i = 0; i < N; i++) {
      if (i < N * 0.05 || !np) { dust(out, i); continue; }
      let px, py;
      if (ne && rnd() < 0.3) { const k = (rnd() * ne | 0) * 2; px = edges[k]; py = edges[k + 1]; }
      else { const k = (rnd() * np | 0) * 2; px = pts[k]; py = pts[k + 1]; }
      out[i * 3] = (px + rnd() * 2 - W / 2) * sc;
      out[i * 3 + 1] = -(py + rnd() * 2 - H / 2) * sc + 0.18;
      out[i * 3 + 2] = gauss() * 0.06;
    }
    return out;
  }

  /* 1 · spiral field */
  function makeVortex() {
    const o = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      if (i < N * 0.05) { dust(o, i); continue; }
      if (rnd() < 0.14) { o[i * 3] = gauss() * 0.28; o[i * 3 + 1] = gauss() * 0.16; o[i * 3 + 2] = gauss() * 0.28; continue; }
      const r = 0.15 + 2.8 * Math.pow(rnd(), 0.75);
      const arm = (i % 3) * TAU / 3;
      const a = arm + r * 1.35 + gauss() * 0.22 * (0.5 + r * 0.2);
      o[i * 3] = Math.cos(a) * r; o[i * 3 + 2] = Math.sin(a) * r;
      o[i * 3 + 1] = gauss() * 0.05 * (1 + (2.9 - r) * 0.4);
    }
    return o;
  }

  /* 2 · machined gear (vision · 3D scan) */
  function makeGear() {
    const o = new Float32Array(N * 3);
    const TEETH = 18, R0 = 1.32, TH = 0.2, RIM = 1.08, HUB = 0.3, HOLE_R = 0.19, HOLE_C = 0.72;
    const outer = (t) => {
      const u = ((t / TAU) * TEETH) % 1;
      const h = u < 0.1 ? u / 0.1 : u < 0.4 ? 1 : u < 0.5 ? 1 - (u - 0.4) / 0.1 : 0;
      return R0 + h * TH;
    };
    const inHole = (x, y) => { for (let k = 0; k < 6; k++) { const a = k * TAU / 6; const dx = x - Math.cos(a) * HOLE_C, dy = y - Math.sin(a) * HOLE_C; if (dx * dx + dy * dy < HOLE_R * HOLE_R) return true; } return false; };
    for (let i = 0; i < N; i++) {
      if (i < N * 0.04) { dust(o, i); continue; }
      const s = rnd(); let x, y, z;
      if (s < 0.34) { // rim faces
        const t = rnd() * TAU, ro = outer(t); const r = Math.sqrt(lerp(RIM * RIM, ro * ro, rnd()));
        x = Math.cos(t) * r; y = Math.sin(t) * r; z = rnd() < 0.5 ? -0.17 : 0.17;
      } else if (s < 0.56) { // outer side surface
        const t = rnd() * TAU, r = outer(t); x = Math.cos(t) * r; y = Math.sin(t) * r; z = (rnd() * 2 - 1) * 0.17;
      } else if (s < 0.64) { // tooth flanks
        const k = rnd() * TEETH | 0, edge = rnd() < 0.5 ? 0.05 : 0.45; const t = (k + edge) / TEETH * TAU; const r = R0 + rnd() * TH;
        x = Math.cos(t) * r; y = Math.sin(t) * r; z = (rnd() * 2 - 1) * 0.17;
      } else if (s < 0.82) { // web faces with holes
        let tries = 0; do { const t = rnd() * TAU, r = Math.sqrt(lerp(HUB * HUB, RIM * RIM, rnd())); x = Math.cos(t) * r; y = Math.sin(t) * r; } while (inHole(x, y) && ++tries < 12);
        z = rnd() < 0.5 ? -0.07 : 0.07;
      } else if (s < 0.9) { // hole walls
        const k = rnd() * 6 | 0, a = k * TAU / 6, t = rnd() * TAU;
        x = Math.cos(a) * HOLE_C + Math.cos(t) * HOLE_R; y = Math.sin(a) * HOLE_C + Math.sin(t) * HOLE_R; z = (rnd() * 2 - 1) * 0.07;
      } else if (s < 0.95) { // inner rim wall
        const t = rnd() * TAU; x = Math.cos(t) * RIM; y = Math.sin(t) * RIM; z = (rnd() * 2 - 1) * 0.17;
      } else { // hub boss
        const t = rnd() * TAU, r = rnd() < 0.5 ? HUB : HUB + 0.16; x = Math.cos(t) * r; y = Math.sin(t) * r; z = (rnd() * 2 - 1) * 0.24;
      }
      o[i * 3] = x; o[i * 3 + 1] = y; o[i * 3 + 2] = z;
    }
    return o;
  }

  /* 3 · agent network: hubs, tools, links */
  function makeNetwork() {
    const o = new Float32Array(N * 3);
    const hubs = [], nodes = [], edges = [];
    for (let h = 0; h < 7; h++) {
      const th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), r = 1.05 + rnd() * 0.35;
      const p = [r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.8, r * Math.sin(ph) * Math.sin(th)];
      hubs.push(p);
    }
    hubs.push([0, 0, 0]);
    hubs.forEach((p, hi) => {
      nodes.push({ p, hub: true });
      const nSat = hi === 7 ? 0 : 7 + (rnd() * 5 | 0);
      for (let s = 0; s < nSat; s++) {
        const d = 0.35 + rnd() * 0.55, th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1);
        const q = [p[0] + d * Math.sin(ph) * Math.cos(th), p[1] + d * Math.cos(ph), p[2] + d * Math.sin(ph) * Math.sin(th)];
        nodes.push({ p: q, hub: false }); edges.push([p, q]);
      }
    });
    for (let a = 0; a < hubs.length; a++) for (let b = a + 1; b < hubs.length; b++) if (b === 7 || rnd() < 0.42) edges.push([hubs[a], hubs[b]]);
    const sats = nodes.filter((n) => !n.hub);
    for (let k = 0; k < 26; k++) { const a = sats[rnd() * sats.length | 0], b = sats[rnd() * sats.length | 0]; if (a !== b) edges.push([a.p, b.p]); }
    const lens = edges.map(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]));
    const total = lens.reduce((s, v) => s + v, 0);
    const cum = []; lens.reduce((s, v, i) => (cum[i] = s + v, s + v), 0);
    const pickEdge = () => { const r = rnd() * total; let lo = 0, hi = cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; } return edges[lo]; };
    for (let i = 0; i < N; i++) {
      if (i < N * 0.05) { dust(o, i); continue; }
      const s = rnd(); let x, y, z;
      if (s < 0.2) { const h = hubs[rnd() * hubs.length | 0]; const sg = 0.085; x = h[0] + gauss() * sg; y = h[1] + gauss() * sg; z = h[2] + gauss() * sg; }
      else if (s < 0.34) { const n = sats[rnd() * sats.length | 0].p; const sg = 0.03; x = n[0] + gauss() * sg; y = n[1] + gauss() * sg; z = n[2] + gauss() * sg; }
      else { const [a, b] = pickEdge(); const t = rnd(); const j = 0.008; x = lerp(a[0], b[0], t) + gauss() * j; y = lerp(a[1], b[1], t) + gauss() * j; z = lerp(a[2], b[2], t) + gauss() * j; }
      o[i * 3] = x; o[i * 3 + 1] = y; o[i * 3 + 2] = z;
    }
    return o;
  }

  /* 4 · fanned documents with text lines */
  function makeDocs() {
    const o = new Float32Array(N * 3);
    const SHEETS = 6, W = 1.5, H = 2.0;
    const sheets = [];
    for (let k = 0; k < SHEETS; k++) {
      const c = k - (SHEETS - 1) / 2;
      const rows = []; for (let j = 0; j < 15; j++) rows.push(j === 0 ? 0.55 : j % 5 === 4 ? 0.3 + rnd() * 0.3 : 0.75 + rnd() * 0.25);
      sheets.push({ ry: c * 0.2, x: c * 0.5, y: -c * 0.05, z: -Math.abs(c) * 0.22 + 0.2, rows });
    }
    for (let i = 0; i < N; i++) {
      if (i < N * 0.05) { dust(o, i); continue; }
      const sh = sheets[rnd() * SHEETS | 0];
      const s = rnd(); let x, y;
      if (s < 0.62) { // text lines
        const j = rnd() * 15 | 0, len = sh.rows[j] * (W - 0.3);
        x = -W / 2 + 0.15 + rnd() * len; y = H / 2 - 0.25 - j * 0.112 - (j > 0 ? 0.08 : 0) + gauss() * (j === 0 ? 0.014 : 0.006);
      } else if (s < 0.86) { // border
        const e = rnd() * 2 * (W + H);
        if (e < W) { x = -W / 2 + e; y = H / 2; } else if (e < W + H) { x = W / 2; y = H / 2 - (e - W); } else if (e < 2 * W + H) { x = W / 2 - (e - W - H); y = -H / 2; } else { x = -W / 2; y = -H / 2 + (e - 2 * W - H); }
      } else { x = (rnd() - 0.5) * W; y = (rnd() - 0.5) * H; }
      const cy = Math.cos(sh.ry), sy = Math.sin(sh.ry);
      o[i * 3] = x * cy + sh.x; o[i * 3 + 1] = y + sh.y; o[i * 3 + 2] = -x * sy + sh.z + gauss() * 0.004;
    }
    return o;
  }

  /* 5 · coffee cup with steam (w = 1 marks steam particles) */
  function makeCup() {
    const o = new Float32Array(N * 4);
    const BH = 1.15, prof = (y) => 0.56 + 0.2 * (y / BH) + 0.035 * Math.sin(y / BH * Math.PI);
    for (let i = 0; i < N; i++) {
      if (i < N * 0.04) { const t = new Float32Array(3); dust(t, 0); o[i * 4] = t[0]; o[i * 4 + 1] = t[1]; o[i * 4 + 2] = t[2]; continue; }
      const s = rnd(); let x, y, z, w = 0;
      if (s < 0.36) { const th = rnd() * TAU, yy = rnd() * BH, r = prof(yy); x = Math.cos(th) * r; z = Math.sin(th) * r; y = yy; }
      else if (s < 0.43) { const th = rnd() * TAU, r = prof(BH) + gauss() * 0.012; x = Math.cos(th) * r; z = Math.sin(th) * r; y = BH + gauss() * 0.01; }
      else if (s < 0.49) { const th = rnd() * TAU, r = Math.sqrt(rnd()) * (prof(BH) - 0.05); x = Math.cos(th) * r; z = Math.sin(th) * r; y = BH - 0.08; }
      else if (s < 0.58) { const ph = -Math.PI / 2 - 0.25 + rnd() * (Math.PI + 0.5), ps = rnd() * TAU, R = 0.27, rr = 0.055;
        const cx = prof(0.6) + 0.18, cy = 0.62; x = cx + (R + rr * Math.cos(ps)) * Math.cos(ph); y = cy + (R + rr * Math.cos(ps)) * Math.sin(ph); z = rr * Math.sin(ps); }
      else if (s < 0.78) { const th = rnd() * TAU, r = Math.sqrt(rnd()) * 1.38; x = Math.cos(th) * r; z = Math.sin(th) * r; y = -0.05 + 0.09 * Math.pow(r / 1.38, 2.2); }
      else if (s < 0.83) { const th = rnd() * TAU; x = Math.cos(th) * 1.38; z = Math.sin(th) * 1.38; y = 0.04 + gauss() * 0.008; }
      else { const k = rnd() * 3 | 0; x = (k - 1) * 0.24 + gauss() * 0.035; z = gauss() * 0.04; y = BH + 0.12; w = 1; }
      o[i * 4] = x; o[i * 4 + 1] = y - 0.45; o[i * 4 + 2] = z; o[i * 4 + 3] = w;
    }
    return o;
  }

  const rand = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) rand[i] = rnd();

  const VS = `
precision highp float;
attribute vec3 aP0; attribute vec3 aP1; attribute vec3 aP2; attribute vec3 aP3; attribute vec3 aP4; attribute vec4 aP5; attribute vec4 aR;
uniform float uMorph, uTime, uSize, uPR, uAspect, uF, uScale, uCamZ, uScanY, uScanAmt, uMouseF;
uniform vec2 uRot, uMouse; uniform vec3 uOffset;
varying float vAlpha, vAcc, vScan, vDepth;
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
vec3 rotX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
vec3 rotZ(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
vec3 formPos(float i){
  if(i<0.5) return aP0;
  if(i<1.5){ vec3 p=aP1; float r=length(p.xz); p=rotY(p,uTime*0.32/(0.5+r)); return rotX(p,0.95); }
  if(i<2.5){ vec3 p=rotZ(aP2,uTime*0.16); p=rotX(p,-0.38); return rotY(p,0.42); }
  if(i<3.5){ vec3 p=rotY(aP3,uTime*0.08); return rotX(p,0.18); }
  if(i<4.5){ return rotY(aP4,sin(uTime*0.25)*0.12); }
  vec3 p=aP5.xyz;
  if(aP5.w>0.5){ float ph=fract(uTime*0.11+aR.z); p.y+=ph*1.5; p.x+=sin(ph*7.0+uTime*0.9+aP5.x*6.0)*0.15*ph; p.z+=cos(ph*5.0+uTime*0.7)*0.07*ph; }
  return rotX(p,0.36);
}
void main(){
  float m=clamp(uMorph,0.0,5.0);
  float i0=floor(m); float f=m-i0;
  if(i0>4.5){ i0=4.0; f=1.0; }
  float t=clamp((f-aR.x*0.42)/0.58,0.0,1.0);
  t=t*t*(3.0-2.0*t);
  vec3 p=mix(formPos(i0),formPos(i0+1.0),t);
  float turb=sin(t*3.14159);
  vec3 q=p*0.55+vec3(0.0,0.0,uTime*0.07);
  vec3 n=vec3(snoise(q),snoise(q+vec3(17.1,3.2,9.4)),snoise(q+vec3(41.7,23.5,5.1)));
  p+=n*(0.028+turb*0.75);
  vScan=smoothstep(0.075,0.0,abs(p.y-uScanY))*uScanAmt;
  p*=uScale;
  p=rotX(p,uRot.y); p=rotY(p,uRot.x);
  vec3 v=p+uOffset; v.z-=uCamZ;
  vec4 clip=vec4(v.x*uF/uAspect, v.y*uF, (v.z*100.1+20.0)/(-99.9), -v.z);
  vec2 ndc=clip.xy/clip.w;
  vec2 dv=ndc-uMouse; dv.x*=uAspect;
  float d=length(dv);
  float force=smoothstep(0.34,0.0,d)*uMouseF;
  v.xy+=(dv/(d+1e-4))*force*0.38*(-v.z)/uCamZ;
  gl_Position=vec4(v.x*uF/uAspect, v.y*uF, (v.z*100.1+20.0)/(-99.9), -v.z);
  float sz=uSize*(0.5+aR.z*0.95)*uScale;
  gl_PointSize=max(1.0, sz*uPR/(-v.z)*(1.0+force*1.6));
  float steam=1.0;
  if(aP5.w>0.5){ float ph=fract(uTime*0.11+aR.z); float cw=i0>3.5?t:0.0; steam=mix(1.0,sin(ph*3.14159),cw); }
  vAlpha=(0.32+0.68*aR.w)*steam*(1.0+force*1.5);
  vAcc=step(aR.y,0.075);
  vDepth=clamp((-v.z-3.0)/6.0,0.0,1.0);
}`;
  const FS = `
precision mediump float;
uniform vec3 uColA, uAcc; uniform float uAlpha;
varying float vAlpha, vAcc, vScan, vDepth;
void main(){
  vec2 c=gl_PointCoord-0.5; float r=dot(c,c)*4.0;
  if(r>1.0) discard;
  float a=1.0-r; a*=a;
  vec3 col=mix(uColA,uAcc,vAcc);
  col=mix(col,uAcc*1.15+vec3(0.28),clamp(vScan,0.0,1.0));
  col*=mix(1.0,0.45,vDepth);
  float al=a*vAlpha*uAlpha*(1.0+vScan*1.8);
  gl_FragColor=vec4(col*al,al);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return null;
  const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);

  const bufs = {};
  const attr = (name, data, size, usage = gl.STATIC_DRAW) => {
    const loc = gl.getAttribLocation(prog, name);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    if (loc >= 0) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }
    bufs[name] = b;
  };
  const U = {}; ["uMorph","uTime","uSize","uPR","uAspect","uF","uScale","uCamZ","uScanY","uScanAmt","uMouseF","uRot","uMouse","uOffset","uColA","uAcc","uAlpha"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));

  let W = 0, H = 0, PR = 1, visW = 1, visH = 1, scale = 1, nameW = 0;
  const visibleH = 2 * CAMZ * Math.tan(FOV / 2);
  function resize() {
    PR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * PR); canvas.height = Math.round(H * PR);
    gl.viewport(0, 0, canvas.width, canvas.height);
    visH = visibleH; visW = visH * W / H;
    scale = clamp(visW / 7.4, 0.4, 1.12);
    const want = Math.min(visW * 0.88, 8.6) / scale;
    if (Math.abs(want - nameW) > 0.05) { nameW = want; const d = sampleName(nameW); if (bufs.aP0) { gl.bindBuffer(gl.ARRAY_BUFFER, bufs.aP0); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); } else attr("aP0", d, 3, gl.DYNAMIC_DRAW); }
  }

  function build() {
    resize();
    attr("aP1", makeVortex(), 3);
    attr("aP2", makeGear(), 3);
    attr("aP3", makeNetwork(), 3);
    attr("aP4", makeDocs(), 3);
    attr("aP5", makeCup(), 4);
    attr("aR", rand, 4);
  }

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(5 / 255, 5 / 255, 7 / 255, 1);

  const hex = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const S = { morph: 0, tMorph: 0, x: 0, tx: 0, y: 0, alpha: 0, tAlpha: 1, acc: hex("#8c7cff"), tAcc: hex("#8c7cff"), mx: 0, my: 0, tmx: 0, tmy: 2, mf: 0, tmf: 0, rx: 0, ry: 0, spin: 0 };
  const BASE = hex("#dfe3ff"), colA = BASE.slice();
  let tColA = BASE;

  return {
    N, build, resize,
    get visW() { return visW; },
    setTarget(form, xFrac, alpha, accent, tint) { S.tMorph = form; S.tx = xFrac * visW * 0.5; S.tAlpha = alpha; if (accent) S.tAcc = hex(accent); tColA = tint ? hex(tint) : BASE; },
    setMouse(nx, ny, active) { S.tmx = nx; S.tmy = ny; S.tmf = active ? 1 : 0; },
    jump() { S.morph = S.tMorph; S.x = S.tx; },
    frame(time, dt) {
      const k = 1 - Math.pow(0.001, dt);         // ~frame-rate independent smoothing
      const km = 1 - Math.pow(0.12, dt);
      S.morph += (S.tMorph - S.morph) * km;
      if (Math.abs(S.tMorph - S.morph) < 0.0005) S.morph = S.tMorph;
      S.x = lerp(S.x, S.tx, 1 - Math.pow(0.05, dt));
      S.alpha = lerp(S.alpha, S.tAlpha, 1 - Math.pow(0.08, dt));
      for (let i = 0; i < 3; i++) { S.acc[i] = lerp(S.acc[i], S.tAcc[i], 1 - Math.pow(0.1, dt)); colA[i] = lerp(colA[i], tColA[i], 1 - Math.pow(0.1, dt)); }
      S.mx = lerp(S.mx, S.tmx, k); S.my = lerp(S.my, S.tmy, k);
      S.mf = lerp(S.mf, S.tmf, 1 - Math.pow(0.02, dt));
      const nameW8 = clamp(1 - S.morph, 0, 1);  // keep the name upright
      const wob = 1 - nameW8;
      S.rx = lerp(S.rx, (Math.sin(time * 0.17) * 0.38) * wob + S.mx * 0.22, 1 - Math.pow(0.1, dt));
      S.ry = lerp(S.ry, (Math.sin(time * 0.11) * 0.1) * wob - S.my * 0.12, 1 - Math.pow(0.1, dt));
      const f = Math.round(S.morph);
      const scanAmt = [0.35, 0.25, 1.0, 0.4, 0.8, 0.3][clamp(f, 0, 5)];

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uMorph, S.morph);
      gl.uniform1f(U.uTime, time);
      gl.uniform1f(U.uSize, MOBILE ? 19 : 15.5);
      gl.uniform1f(U.uPR, PR);
      gl.uniform1f(U.uAspect, W / H);
      gl.uniform1f(U.uF, F);
      gl.uniform1f(U.uScale, scale);
      gl.uniform1f(U.uCamZ, CAMZ);
      gl.uniform1f(U.uScanY, ((time * 0.32) % 1) * 4.4 - 2.2);
      gl.uniform1f(U.uScanAmt, scanAmt);
      gl.uniform1f(U.uMouseF, S.mf);
      gl.uniform2f(U.uRot, S.rx, S.ry);
      gl.uniform2f(U.uMouse, S.mx, S.my);
      gl.uniform3f(U.uOffset, S.x, 0, 0);
      gl.uniform3f(U.uColA, colA[0], colA[1], colA[2]);
      gl.uniform3f(U.uAcc, S.acc[0], S.acc[1], S.acc[2]);
      gl.uniform1f(U.uAlpha, S.alpha * (MOBILE ? 0.75 : 0.62));
      gl.drawArrays(gl.POINTS, 0, N);
      return f;
    },
  };
}
