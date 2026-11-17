import { cases, copy, journey } from "./content.js";
import { createCloud } from "./cloud.js";
import { createScheduler } from "./booking.js";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const root = document.documentElement;
root.classList.add("booted");

const nav = $(".nav");
const motionToggle = $("#motion-control");
const languageToggle = $("#language");
const menuButton = $("#menu-button");
const menuSheet = $("#menu-sheet");
const dialog = $("#case-dialog");
const casePanel = $("#case-panel");
const caseTabs = $(".case-tabs");
const statement = $("#statement");
const timeline = $("#timeline");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sectionLinks = $$("[data-nav-link]").map(link => [link, $(link.getAttribute("href"))]);
const filmUrl = new URL("./assets/ancient-hot-search-promo.mp4", import.meta.url).href;
const CYCLE = 8.8;

const highlights = {
  zh: ["AI Agent", "信息检索", "亲手试用", "追溯来源"],
  en: ["AI agents", "information retrieval", "traceable to its source"],
};

let locale = readPreference("giotto-language") === "en" ? "en" : "zh";
let motionPreference = readPreference("giotto-motion");
let motionEnabled = root.dataset.motion === "on";
let activeCase;
let caseView = "overview";
let returnFocus;
let words = [];

function readPreference(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function savePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* preference applies to this visit only */ }
}
function el(tag, text, classes) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

/* ——— reveal ——— */
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("revealed");
    revealObserver.unobserve(entry.target);
  }
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
for (const node of $$(".reveal, .h-display, .h-giant, .rule")) {
  revealObserver.observe(node);
  node.addEventListener("focusin", () => node.classList.add("revealed"));
}

/* ——— language ——— */
const scheduler = createScheduler(() => locale);

function translate() {
  const strings = copy[locale];
  root.lang = locale === "en" ? "en" : "zh-CN";
  for (const node of $$("[data-i18n]")) {
    const value = strings[node.dataset.i18n];
    if (typeof value === "string") node.textContent = value;
  }
  for (const node of $$("[data-i18n-label]")) node.setAttribute("aria-label", strings[node.dataset.i18nLabel]);
  for (const node of $$("[data-ph]")) node.placeholder = strings[node.dataset.ph];
  languageToggle.textContent = locale === "en" ? "中" : "EN";
  languageToggle.setAttribute("aria-label", locale === "en" ? "切换为中文" : "Switch to English");
  updateMotionLabel();
  renderStatement();
  renderTimeline();
  renderAgent();
  renderRetrieval();
  scheduler.render();
  placeCasePill();
  queueScroll();
}

function renderStatement() {
  const text = copy[locale].statement;
  const terms = highlights[locale];
  const pattern = new RegExp("(" + terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
  const segmenter = "Segmenter" in Intl ? new Intl.Segmenter(locale === "en" ? "en" : "zh", { granularity: "word" }) : null;
  const fragment = document.createDocumentFragment();
  for (const part of text.split(pattern)) {
    if (!part) continue;
    if (terms.includes(part)) { fragment.append(el("span", part, "w em")); continue; }
    const pieces = segmenter ? [...segmenter.segment(part)].map(piece => piece.segment) : part.split(/(\s+)/);
    for (const piece of pieces) {
      if (/^\s+$/.test(piece)) fragment.append(piece);
      else fragment.append(el("span", piece, "w"));
    }
  }
  statement.replaceChildren(fragment);
  statement.setAttribute("aria-label", text);
  words = $$(".w", statement);
  for (const word of words) word.setAttribute("aria-hidden", "true");
}

function renderTimeline() {
  const strings = copy[locale];
  for (const row of $$(".row", timeline)) {
    const data = journey[locale][row.dataset.stage];
    const chips = el("ul", undefined, "tags");
    chips.setAttribute("aria-label", strings.focusAreas);
    chips.append(...data.chips.map(chip => el("li", chip)));
    const head = el("div", undefined, "row-head");
    head.append(el("h3", data.name, "row-name"), el("p", data.topic, "row-topic mono"));
    const body = el("div", undefined, "row-body");
    body.append(el("p", data.description, "row-desc"), chips);
    row.replaceChildren(el("p", strings[row.dataset.when], "row-when mono"), head, body);
  }
}

languageToggle.addEventListener("click", () => {
  locale = locale === "zh" ? "en" : "zh";
  savePreference("giotto-language", locale);
  translate();
});

/* ——— hero point cloud + HUD ——— */
const modeButtons = $$("#hud-modes button");
let cloud = null;
try {
  cloud = createCloud($(".cloud"), {
    onMode(index) {
      $("#hud-mode").textContent = `0${index + 1} / 03`;
      for (const [i, button] of modeButtons.entries()) {
        button.setAttribute("aria-pressed", String(i === index));
        const bar = $(".hud-bar", button);
        bar.style.animation = "none";
        void bar.offsetWidth;
        bar.style.animation = "";
      }
    },
  });
} catch (error) {
  console.warn("Point cloud unavailable", error);
}
if (cloud) {
  $("#hud-points").textContent = cloud.count.toLocaleString("en-US");
  root.style.setProperty("--cycle", CYCLE + "s");
} else {
  root.classList.add("no-gl");
}
for (const button of modeButtons) {
  button.addEventListener("click", () => cloud?.show(Number(button.dataset.mode)));
}

/* ——— motion ——— */
function updateMotionLabel() {
  const label = copy[locale][motionEnabled ? "pauseMotion" : "resumeMotion"];
  motionToggle.setAttribute("aria-pressed", String(!motionEnabled));
  $("#motion-label").textContent = label;
}
function applyMotion() {
  motionEnabled = motionPreference ? motionPreference === "on" : !reducedMotion.matches;
  root.dataset.motion = motionEnabled ? "on" : "off";
  cloud?.setEnabled(motionEnabled);
  updateMotionLabel();
  queueScroll();
}
motionToggle.addEventListener("click", () => {
  motionPreference = motionEnabled ? "off" : "on";
  savePreference("giotto-motion", motionPreference);
  applyMotion();
});
reducedMotion.addEventListener("change", applyMotion);

/* ——— clocks ——— */
const clockFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Shanghai" });
function paintClock() {
  const now = new Date();
  for (const clock of $$("[data-clock]")) {
    clock.textContent = clockFormat.format(now);
    clock.dateTime = now.toISOString();
  }
}
paintClock();
setInterval(paintClock, 1000);

/* ——— cursor light on cards ——— */
for (const card of $$(".glow")) {
  card.addEventListener("pointermove", event => {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", (event.clientX - box.left).toFixed(0) + "px");
    card.style.setProperty("--my", (event.clientY - box.top).toFixed(0) + "px");
  }, { passive: true });
}

/* ——— project stages: gentle tilt + open ——— */
for (const stage of $$(".project-stage")) {
  const inner = stage.querySelector(".app, .browser");
  stage.addEventListener("pointermove", event => {
    if (!motionEnabled || event.pointerType !== "mouse") return;
    const box = stage.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    inner.style.setProperty("--ry", (x * 5).toFixed(2) + "deg");
    inner.style.setProperty("--rx", (y * -4).toFixed(2) + "deg");
  });
  stage.addEventListener("pointerleave", () => {
    inner.style.removeProperty("--rx");
    inner.style.removeProperty("--ry");
  });
  stage.addEventListener("click", () => openCase(stage.dataset.open, stage.dataset.openView, $(`[data-project="${stage.dataset.open}"]`)));
}

/* ——— focus visuals ——— */
let agentStep = 0;
function renderAgent() {
  const list = $("#agent-steps");
  list.replaceChildren(...copy[locale].focusAgentSteps.map((label, index) => {
    const item = el("li");
    item.append(el("span", String(index + 1).padStart(2, "0"), "mono"), el("b", label));
    return item;
  }));
  paintAgent();
}
function paintAgent() {
  $$("#agent-steps li").forEach((item, index) => {
    item.classList.toggle("is-done", index < agentStep);
    item.classList.toggle("is-on", index === agentStep);
  });
}

const irScores = [0.94, 0.81, 0.62, 0.4];
function renderRetrieval() {
  const list = $("#ir-rows");
  list.replaceChildren(...copy[locale].focusIrRows.map((label, index) => {
    const item = el("li");
    item.dataset.i = index;
    item.append(el("span", "", "mono ir-rank"), el("b", label), el("span", "", "ir-bar"), el("span", "", "mono ir-score"));
    return item;
  }));
  paintRetrieval();
}
function paintRetrieval() {
  const items = $$("#ir-rows li");
  const order = irScores.map((score, index) => [score, index]).sort((a, b) => b[0] - a[0]).map(([, index]) => index);
  items.forEach(item => {
    const index = Number(item.dataset.i);
    const rank = order.indexOf(index);
    item.style.setProperty("--rank", rank);
    item.style.setProperty("--score", irScores[index].toFixed(2));
    $(".ir-rank", item).textContent = String(rank + 1).padStart(2, "0");
    $(".ir-score", item).textContent = irScores[index].toFixed(2);
    item.classList.toggle("is-top", rank === 0);
  });
}
let focusVisible = false;
new IntersectionObserver(([entry]) => { focusVisible = entry.isIntersecting; }).observe($("#focus"));
setInterval(() => {
  if (!motionEnabled || !focusVisible || document.hidden) return;
  agentStep = (agentStep + 1) % (copy[locale].focusAgentSteps.length + 1);
  paintAgent();
}, 1100);
setInterval(() => {
  if (!motionEnabled || !focusVisible || document.hidden) return;
  for (let i = 0; i < irScores.length; i++) irScores[i] = clamp(irScores[i] + (Math.random() - 0.5) * 0.36, 0.18, 0.98);
  paintRetrieval();
}, 2600);

/* ——— counters ——— */
const countObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    countObserver.unobserve(entry.target);
    if (!motionEnabled) continue;
    const target = Number(entry.target.dataset.count);
    const start = performance.now();
    const step = now => {
      const p = clamp((now - start) / 1200);
      entry.target.textContent = String(Math.round((1 - Math.pow(1 - p, 4)) * target));
      if (p < 1) requestAnimationFrame(step);
    };
    entry.target.textContent = "0";
    requestAnimationFrame(step);
  }
}, { threshold: 0.6 });
for (const node of $$("[data-count]")) countObserver.observe(node);

/* ——— menu ——— */
function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  root.classList.toggle("menu-open", open);
  if (open) {
    menuSheet.hidden = false;
    requestAnimationFrame(() => menuSheet.classList.add("is-open"));
  } else {
    menuSheet.classList.remove("is-open");
    setTimeout(() => { if (!root.classList.contains("menu-open")) menuSheet.hidden = true; }, 420);
  }
}
menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
menuSheet.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
addEventListener("keydown", event => {
  if (event.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); menuButton.focus(); }
});

/* ——— scroll-driven painting ——— */
let scrollFrame;
let lastScroll = scrollY;
function paintScroll() {
  scrollFrame = undefined;
  const viewport = innerHeight;
  const y = scrollY;
  if (!root.classList.contains("menu-open")) {
    if (y > viewport * 0.8 && y > lastScroll + 4) nav.classList.add("is-hidden");
    else if (y < lastScroll - 4 || y < viewport * 0.8) nav.classList.remove("is-hidden");
  }
  nav.classList.toggle("is-solid", y > 40);
  lastScroll = y;

  root.style.setProperty("--hero-out", motionEnabled ? clamp(y / viewport).toFixed(4) : "0");

  if (words.length) {
    const box = statement.getBoundingClientRect();
    const progress = clamp((viewport * 0.86 - box.top) / (box.height + viewport * 0.22));
    const lit = motionEnabled ? Math.round(progress * words.length) : words.length;
    words.forEach((word, index) => word.classList.toggle("lit", index < lit));
  }

  let current;
  for (const [link, section] of sectionLinks) {
    if (section.getBoundingClientRect().top <= viewport * 0.4) current = link;
  }
  for (const [link] of sectionLinks) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
function queueScroll() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(paintScroll);
}
addEventListener("scroll", queueScroll, { passive: true });
addEventListener("resize", queueScroll);

for (const link of $$('a[href^="#"]')) {
  link.addEventListener("click", event => {
    const target = $(link.getAttribute("href"));
    if (!target || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: motionEnabled ? "smooth" : "instant" });
  });
}

/* ——— case study dialog ——— */
function placeCasePill() {
  const selected = $("[aria-selected=true]", caseTabs);
  if (!selected || !dialog.open) return;
  caseTabs.style.setProperty("--pill-x", selected.offsetLeft + "px");
  caseTabs.style.setProperty("--pill-w", selected.offsetWidth + "px");
}
function markSelected(selected) {
  for (const tab of $$("[role=tab]", caseTabs)) {
    tab.setAttribute("aria-selected", String(tab === selected));
    tab.tabIndex = tab === selected ? 0 : -1;
  }
  casePanel.setAttribute("aria-labelledby", selected.id);
  placeCasePill();
}
caseTabs.addEventListener("click", event => {
  const tab = event.target.closest("[role=tab]");
  if (tab && tab.dataset.caseView !== caseView) showCaseView(tab.dataset.caseView);
});
caseTabs.addEventListener("keydown", event => {
  const list = $$("[role=tab]", caseTabs);
  const current = list.indexOf(event.target);
  if (current < 0) return;
  const targets = { Home: 0, End: list.length - 1, ArrowLeft: (current + list.length - 1) % list.length, ArrowRight: (current + 1) % list.length };
  if (!(event.key in targets)) return;
  event.preventDefault();
  const tab = list[targets[event.key]];
  showCaseView(tab.dataset.caseView);
  tab.focus();
});

function releaseVideo() {
  const film = $("video", casePanel);
  if (!film) return;
  film.pause();
  film.removeAttribute("src");
  film.load();
}
function renderFilm(data) {
  const strings = copy[locale];
  const film = el("video");
  film.controls = true;
  film.preload = "none";
  film.playsInline = true;
  film.poster = new URL("./assets/ancient-poster.webp", import.meta.url).href;
  film.src = filmUrl;
  film.setAttribute("aria-label", strings.videoLabel);
  const link = el("a", strings.openVideo, "link mono");
  link.href = filmUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  casePanel.append(el("p", data.explanation), film, link);
}
function renderEvidence(data) {
  const demo = el("div", undefined, "evidence");
  const buttons = el("div", undefined, "evidence-tabs");
  const detail = el("div", undefined, "evidence-detail");
  detail.setAttribute("aria-live", "polite");
  const nodes = data.events.map(([label], index) => {
    const button = el("button");
    button.type = "button";
    button.append(el("span", String(index + 1).padStart(2, "0"), "mono"), el("b", label));
    button.addEventListener("click", () => selectEvent(index));
    buttons.append(button);
    return button;
  });
  function selectEvent(index) {
    for (const [i, button] of nodes.entries()) button.setAttribute("aria-pressed", String(i === index));
    const [, title, summary] = data.events[index];
    detail.replaceChildren(el("h3", title), el("p", summary));
  }
  selectEvent(0);
  demo.append(buttons, detail);
  casePanel.append(el("p", data.caption, "demo-label mono"), el("p", data.explanation), demo);
}
function showCaseView(view) {
  releaseVideo();
  casePanel.replaceChildren();
  caseView = view;
  markSelected($("#case-tab-" + view));
  const data = cases[activeCase][locale];
  if (view === "overview") casePanel.append(...data.overview.map(paragraph => el("p", paragraph)));
  else if (activeCase === "history") renderFilm(data);
  else renderEvidence(data);
}
function openCase(name, view, trigger) {
  activeCase = name;
  returnFocus = trigger;
  const project = cases[name];
  const strings = copy[locale];
  $("#case-title").textContent = project.title ?? strings[project.titleKey];
  $("#case-type").textContent = strings[project.type];
  $("#case-repo").href = project.repo;
  $("#case-tab-demo").textContent = project[locale].demo;
  dialog.showModal();
  showCaseView(view ?? "overview");
  dialog.scrollTop = 0;
  $(".close", dialog).focus();
}
for (const button of $$("[data-project]")) {
  button.addEventListener("click", () => openCase(button.dataset.project, button.dataset.view, button));
}
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => {
  releaseVideo();
  casePanel.replaceChildren();
  returnFocus?.focus({ preventScroll: true });
});

/* ——— WeChat dialog ——— */
const wechatDialog = $("#wechat-dialog");
let wechatTrigger;
for (const button of $$("[data-open-wechat]")) {
  button.addEventListener("click", () => {
    wechatTrigger = button;
    wechatDialog.showModal();
  });
}
wechatDialog.addEventListener("click", event => {
  if (event.target === wechatDialog) wechatDialog.close();
});
wechatDialog.addEventListener("close", () => {
  wechatTrigger?.focus({ preventScroll: true });
});

/* ——— boot ——— */
translate();
applyMotion();
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ready")));
addEventListener("load", queueScroll, { once: true });
document.fonts?.ready.then(queueScroll);
