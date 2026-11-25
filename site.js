/* ————————————————————————————————————————————————
   Giotto · site
   Language, motion, loader, scroll-driven particle field,
   Northing Signal showcase, horizontal work, cursor and dialogs.
   ———————————————————————————————————————————————— */
import { copy } from "./content.js";
import { createField } from "./field.js";
import { createScheduler } from "./booking.js";

const $ = (s, scope = document) => scope.querySelector(s);
const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const root = document.documentElement;
const FINE = matchMedia("(pointer: fine)").matches;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function readPreference(key, store = localStorage) { try { return store.getItem(key); } catch { return null; } }
function savePreference(key, value, store = localStorage) { try { store.setItem(key, value); } catch { /* private mode */ } }

let locale = readPreference("giotto-language") === "en" ? "en" : "zh";
let motionPreference = readPreference("giotto-motion");
let motionEnabled = root.dataset.motion === "on";
const t = key => copy[locale][key];

/* ——— Clock ——— */
const clockFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Shanghai", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const tickClock = () => { const now = clockFormat.format(new Date()); for (const node of $$("[data-clock]")) node.textContent = now; };
tickClock();
setInterval(tickClock, 1000);

/* ——————————————————————————————————————————————
   Language
   —————————————————————————————————————————————— */
const languageToggle = $("#language");
const scheduler = createScheduler(() => locale);

function applyLocale() {
  const strings = copy[locale];
  root.lang = locale === "en" ? "en" : "zh-CN";
  for (const node of $$("[data-i18n]")) { const v = strings[node.dataset.i18n]; if (typeof v === "string") node.textContent = v; }
  for (const node of $$("[data-i18n-html]")) { const v = strings[node.dataset.i18nHtml]; if (typeof v === "string") node.innerHTML = v; }
  for (const node of $$("[data-i18n-label]")) node.setAttribute("aria-label", strings[node.dataset.i18nLabel]);
  for (const node of $$("[data-ph]")) node.placeholder = strings[node.dataset.ph];
  for (const list of $$("[data-i18n-list]")) {
    const hot = Number(list.dataset.hot ?? -1);
    list.replaceChildren(...strings[list.dataset.i18nList].map((label, i) => {
      const li = document.createElement("li"); li.textContent = label; if (i === hot) li.className = "hot"; return li;
    }));
  }
  $("#wechat-dialog img").alt = strings.wechatQr;
  languageToggle.textContent = strings.langShort;
  languageToggle.setAttribute("aria-label", strings.langSwitch);
  renderStatement();
  renderPipe();
  renderRank();
  renderHot();
  renderMotionLabel();
  if (hudForm && curForm >= 0) hudForm.textContent = strings.forms[curForm];
  typedIndex = 0;
  scheduler.render();
}
languageToggle.addEventListener("click", () => {
  locale = locale === "zh" ? "en" : "zh";
  savePreference("giotto-language", locale);
  applyLocale();
});

/* ——— Statement: every character lights up as you scroll ——— */
const statementEl = $("[data-statement]");
let chars = [];
let lit = -1;
function renderStatement() {
  const frag = document.createDocumentFragment();
  chars = [];
  let em = false;
  for (const ch of t("statement")) {
    if (ch === "[") { em = true; continue; }
    if (ch === "]") { em = false; continue; }
    const span = document.createElement("span");
    span.className = em ? "ch em" : "ch";
    span.textContent = ch;
    frag.append(span);
    chars.push(span);
  }
  statementEl.replaceChildren(frag);
  statementEl.setAttribute("aria-label", t("statement").replace(/[[\]]/g, ""));
  lit = -1;
}

/* ——— Focus demos ——— */
const pipeList = $("[data-pipe]");
const pipeCode = ["plan(goal)", "search(q, k=8)", "read(doc)", "verify(claim)", "answer(cite=True)"];
let pipeStep = 0;
let pipeStart = performance.now();
function renderPipe() {
  pipeList.replaceChildren(...t("focusAgentSteps").map((label, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<i>0${i + 1}</i><span></span><code>${pipeCode[i]}</code>`;
    li.querySelector("span").textContent = label;
    return li;
  }));
  paintPipe();
}
function paintPipe() { [...pipeList.children].forEach((li, i) => { li.classList.toggle("active", i === pipeStep); li.classList.toggle("done", i < pipeStep); }); }

const rankBox = $("[data-rank]");
const BASE_SCORES = [0.94, 0.81, 0.62, 0.38];
let scores = [...BASE_SCORES];
function renderRank() {
  rankBox.replaceChildren(...t("focusIrRows").map(label => {
    const row = document.createElement("div");
    row.className = "rank-row";
    row.innerHTML = `<span class="mono"></span><span class="label"></span><span class="bar"><i></i></span><span class="score"></span>`;
    row.querySelector(".label").textContent = label;
    return row;
  }));
  layoutRank();
}
function layoutRank() {
  const rows = [...rankBox.children];
  scores.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).forEach(([s, i], r) => {
    const row = rows[i];
    row.style.top = r * 46 + "px";
    row.querySelector(".mono").textContent = String(r + 1).padStart(2, "0");
    row.querySelector(".bar i").style.transform = `scaleX(${s})`;
    row.querySelector(".score").textContent = s.toFixed(2).slice(1);
  });
}

setInterval(() => {
  if (!motionEnabled || document.hidden) return;
  pipeStep = (pipeStep + 1) % (pipeCode.length + 2);
  if (pipeStep === 0) pipeStart = performance.now();
  paintPipe();
}, 900);
const pipeTime = $("[data-pipe-time]");
setInterval(() => { if (motionEnabled) pipeTime.textContent = ((performance.now() - pipeStart) / 1000).toFixed(2).padStart(5, "0") + "s"; }, 80);
setInterval(() => {
  if (!motionEnabled || document.hidden) return;
  scores = BASE_SCORES.map(s => clamp(s + (Math.random() - 0.5) * 0.2, 0.2, 0.98));
  layoutRank();
}, 2600);

/* ——————————————————————————————————————————————
   Northing Signal showcase
   —————————————————————————————————————————————— */
const nsTabs = $$("[data-ns-tab]");
const nsViews = $$("[data-ns-view]");
const nsOrder = ["brief", "evidence", "trends", "roadmap"];
let nsActive = "brief";
let nsAuto = true;
let nsElapsed = 0;
let nsVisible = false;
const NS_DWELL = 7;
const nsProgress = p => { for (const tab of nsTabs) tab.style.setProperty("--p", tab.dataset.nsTab === nsActive ? p.toFixed(3) : 0); };

function showNs(view) {
  nsActive = view;
  nsElapsed = 0;
  for (const tab of nsTabs) tab.setAttribute("aria-selected", String(tab.dataset.nsTab === view));
  for (const img of nsViews) img.classList.toggle("on", img.dataset.nsView === view);
  nsProgress(nsAuto ? 0 : 1);
}
nsTabs.forEach(tab => tab.addEventListener("click", () => { nsAuto = false; showNs(tab.dataset.nsTab); }));
new IntersectionObserver(([entry]) => {
  nsVisible = entry.isIntersecting;
  if (nsVisible) for (const img of nsViews) img.loading = "eager";   // fetch the other views once the window is in sight
}, { threshold: 0.2 }).observe($(".ns-frame"));

const hotList = $("[data-hot-list]");
function renderHot() {
  hotList.replaceChildren(...t("hot").map(([title, verdict, kind], i) => {
    const li = document.createElement("li");
    li.innerHTML = `<i>${i + 1}</i><span></span><em class="v-${kind}"></em>`;
    li.querySelector("span").textContent = title;
    li.querySelector("em").textContent = verdict;
    return li;
  }));
}

/* ——— Typed prompt in the "next" card ——— */
const typed = $("[data-type]");
let typedIndex = 0;
(async function typeLoop() {
  for (;;) {
    const prompts = t("prompts");
    const text = prompts[typedIndex % prompts.length];
    if (!motionEnabled) { typed.textContent = text; await sleep(600); continue; }
    for (let i = 0; i <= text.length; i++) { typed.textContent = text.slice(0, i); await sleep(locale === "en" ? 45 : 90); }
    await sleep(1800);
    for (let i = text.length; i >= 0; i--) { typed.textContent = text.slice(0, i); await sleep(25); }
    await sleep(300);
    typedIndex++;
  }
})();

/* ——— Reveal + count-up ——— */
const revealIO = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting || document.body.classList.contains("loading")) continue;
    entry.target.classList.add("in");
    revealIO.unobserve(entry.target);
  }
}, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
const countIO = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    countIO.unobserve(entry.target);
    const to = Number(entry.target.dataset.count);
    const pad = to >= 10 ? 2 : 2;
    if (!motionEnabled) { entry.target.textContent = String(to).padStart(pad, "0"); continue; }
    const start = performance.now();
    const step = now => {
      const p = clamp((now - start) / 1400);
      entry.target.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 4)))).padStart(pad, "0");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}, { threshold: 0.6 });

/* ——— Video + WeChat dialogs ——— */
const histVisual = $("[data-hist]");
const hist = $(".hist");
const histVideo = $(".hist video");
const videoDialog = $("#video-dialog");
const dialogVideo = $("#video-dialog video");
const wechatDialog = $("#wechat-dialog");
const loadVideo = video => { if (!video.src && video.dataset.src) video.src = video.dataset.src; };
if (FINE) {
  histVisual.addEventListener("mouseenter", () => { if (!motionEnabled) return; loadVideo(histVideo); histVideo.play().then(() => hist.classList.add("playing")).catch(() => {}); });
  histVisual.addEventListener("mouseleave", () => { histVideo.pause(); hist.classList.remove("playing"); });
}
const openFilm = () => { loadVideo(dialogVideo); videoDialog.showModal(); dialogVideo.play().catch(() => {}); };
histVisual.addEventListener("click", openFilm);
for (const button of $$("[data-open-film]")) button.addEventListener("click", openFilm);
for (const button of $$("[data-open-wechat]")) button.addEventListener("click", () => wechatDialog.showModal());
for (const dialog of [videoDialog, wechatDialog]) {
  dialog.addEventListener("click", event => { if (event.target === dialog || event.target.closest("[data-close]")) dialog.close(); });
}
videoDialog.addEventListener("close", () => dialogVideo.pause());

/* ——— Cursor, magnetic buttons, tilt ——— */
const cursor = $(".cur");
const ring = $(".cur-ring");
const ringLabel = $(".cur-ring span");
let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, pointerIn = false;
addEventListener("pointermove", event => {
  mx = event.clientX; my = event.clientY; pointerIn = true;
  if (FINE && event.pointerType === "mouse") root.classList.add("has-cursor");
}, { passive: true });
document.addEventListener("pointerleave", () => { pointerIn = false; });
document.addEventListener("pointerover", event => {
  const labelled = event.target.closest("[data-cursor-key]");
  const link = event.target.closest("a,button,label,[data-ns-tab]");
  const plain = event.target.closest("input,textarea");
  ring.classList.toggle("is-label", !!labelled);
  ring.classList.toggle("is-link", !labelled && !!link);
  ring.classList.toggle("is-hidden", !!plain && !link);
  cursor.classList.toggle("is-hidden", !!event.target.closest("input,textarea"));
  ringLabel.textContent = labelled ? t(labelled.dataset.cursorKey) : "";
});
if (FINE) {
  for (const el of $$("[data-magnetic]")) {
    el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1), background .4s, color .4s, border-color .4s";
    el.addEventListener("pointermove", event => {
      if (!motionEnabled) return;
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(event.clientX - r.left - r.width / 2) * 0.28}px, ${(event.clientY - r.top - r.height / 2) * 0.36}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  }
  for (const el of $$("[data-tilt]")) {
    el.addEventListener("pointermove", event => {
      if (!motionEnabled) return;
      const r = el.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5, y = (event.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1400px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  }
}

/* ——— Motion toggle ——— */
const motionToggle = $("#motion-control");
function renderMotionLabel() {
  motionToggle.setAttribute("aria-pressed", String(!motionEnabled));
  $("#motion-label").textContent = t(motionEnabled ? "pauseMotion" : "resumeMotion");
}
function syncMotion() {
  motionEnabled = motionPreference ? motionPreference === "on" : !reducedMotion.matches;
  root.dataset.motion = motionEnabled ? "on" : "off";
  if (!motionEnabled) { histVideo.pause(); hist.classList.remove("playing"); }
  renderMotionLabel();
}
motionToggle.addEventListener("click", () => {
  motionPreference = motionEnabled ? "off" : "on";
  savePreference("giotto-motion", motionPreference);
  syncMotion();
});
reducedMotion.addEventListener?.("change", syncMotion);

/* ——————————————————————————————————————————————
   Field + main loop
   —————————————————————————————————————————————— */
let field = null;
const formEls = $$("[data-form]");
const navLinks = $$(".nav-links a");
const rail = $(".rail");
const foot = $(".foot");
const ticks = $$(".rail-ticks li");
const hudForm = $("[data-hud-form]");
const fpsEl = $("[data-hud-fps]");
const marquee = $("[data-marquee]");
const manifesto = $("#about");
let curForm = -1;
let marqueeX = 0, lastY = scrollY, velocity = 0;
let fpsTime = 0, fpsFrames = 0;

function pickSection() {
  const mid = innerHeight * 0.5;
  for (const el of formEls) { const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) return el; }
  return null;
}
function applySection(el) {
  if (!field || !el) return;
  const narrow = innerWidth <= 860;
  let alpha = Number(el.dataset.alpha ?? 1);
  if (narrow && el.dataset.malpha) alpha = Math.min(alpha, Number(el.dataset.malpha));
  field.setTarget(Number(el.dataset.form), narrow ? 0 : Number(el.dataset.x ?? 0), alpha, el.dataset.accent || "#8c7cff", el.dataset.tint);
}
function setForm(f) {
  if (f === curForm) return;
  curForm = f;
  ticks.forEach((tick, i) => tick.classList.toggle("on", i === f));
  hudForm.style.transform = "translateY(-100%)";
  setTimeout(() => {
    hudForm.textContent = t("forms")[f];
    hudForm.style.transition = "none";
    hudForm.style.transform = "translateY(100%)";
    requestAnimationFrame(() => { hudForm.style.transition = ""; hudForm.style.transform = ""; });
  }, 250);
}

function startLoop() {
  let last = performance.now();
  let time = 0;
  const first = pickSection();
  if (field && first) { applySection(first); field.jump(); }
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (motionEnabled) time += dt;
    const y = scrollY;
    velocity = lerp(velocity, y - lastY, 0.2);
    lastY = y;

    const section = pickSection();
    applySection(section);
    rail.classList.toggle("off", !section || section.hasAttribute("data-norail"));
    const id = section?.closest("[id]")?.id;
    for (const a of navLinks) a.setAttribute("aria-current", String(a.getAttribute("href") === "#" + id || (id === "book" && a.getAttribute("href") === "#coffee")));

    // statement
    if (motionEnabled) {
      const r = manifesto.getBoundingClientRect();
      const p = clamp((-r.top + innerHeight * 0.25) / (r.height - innerHeight * 0.6));
      const count = Math.floor(p * chars.length * 1.02);
      if (count !== lit) { chars.forEach((c, i) => c.classList.toggle("on", i < count)); lit = count; }
    } else if (lit !== chars.length) { chars.forEach(c => c.classList.add("on")); lit = chars.length; }

    // marquee
    if (motionEnabled) {
      marqueeX -= (0.6 + Math.abs(velocity) * 0.35) * (velocity < -0.5 ? -1 : 1);
      const half = marquee.scrollWidth / 2;
      if (half) { if (marqueeX <= -half) marqueeX += half; if (marqueeX > 0) marqueeX -= half; }
      marquee.style.transform = `translate3d(${marqueeX}px,0,0) skewX(${clamp(-velocity * 0.25, -12, 12)}deg)`;
    }

    // Northing Signal autoplay
    if (nsAuto && nsVisible && motionEnabled && !document.hidden) {
      nsElapsed += dt;
      nsProgress(nsElapsed / NS_DWELL);
      if (nsElapsed >= NS_DWELL) showNs(nsOrder[(nsOrder.indexOf(nsActive) + 1) % nsOrder.length]);
    }

    // cursor
    if (FINE) {
      rx = lerp(rx, mx, 0.16); ry = lerp(ry, my, 0.16);
      cursor.style.transform = `translate3d(${mx}px,${my}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    }

    if (field) {
      field.setMouse((mx / innerWidth) * 2 - 1, -((my / innerHeight) * 2 - 1), FINE && pointerIn && motionEnabled);
      if (!motionEnabled) field.jump();
      setForm(field.frame(time, dt));
      fpsTime += dt; fpsFrames++;
      if (fpsTime > 0.5) { fpsEl.textContent = Math.round(fpsFrames / fpsTime); fpsTime = 0; fpsFrames = 0; }
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ——— Loader + boot ——— */
const loader = $("#loader");
const loaderNum = $("#loader-num");
const loaderBar = $("#loader-bar");
const loaderStep = $("#loader-step");
let shown = 0, goal = 0;
const loaderTick = () => {
  shown = Math.min(goal, shown + (goal - shown) * 0.08 + 0.15);
  loaderNum.textContent = String(Math.round(shown)).padStart(3, "0");
  loaderBar.style.transform = `scaleX(${shown / 100})`;
  if (shown < 99.5) requestAnimationFrame(loaderTick);
};

async function boot() {
  applyLocale();
  syncMotion();
  const fast = root.classList.contains("seen") || !motionEnabled;
  const start = performance.now();
  requestAnimationFrame(loaderTick);
  goal = 35;
  await Promise.race([Promise.all([document.fonts.load("800 100px Geist"), document.fonts.load('italic 100px "Instrument Serif"')]), sleep(2200)]).catch(() => {});
  goal = 65;
  loaderStep.textContent = t("loaderStep1");
  await sleep(40);
  try { field = createField($("#field")); field?.build(); } catch (error) { console.warn("Particle field unavailable", error); field = null; }
  if (!field) root.classList.add("no-gl");
  for (const node of $$("[data-hud-pts]")) node.textContent = field ? field.N.toLocaleString("en-US") : "—";
  goal = 100;
  loaderStep.textContent = t("loaderStep2");
  await sleep(Math.max(0, (fast ? 250 : 1700) - (performance.now() - start)) + 300);
  savePreference("giotto-seen", "1", sessionStorage);
  loader.classList.add("done");
  document.body.classList.remove("loading");
  setTimeout(() => $$(".hero [data-reveal]").forEach(el => el.classList.add("in")), fast ? 150 : 350);
  setTimeout(() => loader.remove(), 1400);
  for (const el of $$("[data-reveal]")) if (!el.closest(".hero")) revealIO.observe(el);
  for (const el of $$("[data-count]")) countIO.observe(el);
  startLoop();
}

let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { field?.resize(); }, 150);
});

boot();
