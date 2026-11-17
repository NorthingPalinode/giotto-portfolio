import { cases, copy, journey } from "./content.js";
import { createHeroMotion } from "./traces.js";

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;
const hero = $(".hero");
const motionToggle = $("#motion-control");
const languageToggle = $("#language");
const dialog = $("#case-dialog");
const casePanel = $("#case-panel");
const journeyTabs = $(".journey-tabs");
const caseTabs = $(".case-tabs");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileLayout = matchMedia("(max-width: 700px)");
const sectionLinks = $$("[data-nav-link]").map(link => [link, $(link.getAttribute("href"))]);
const filmUrl = new URL("./assets/ancient-hot-search-promo.mp4", import.meta.url).href;

let locale = readPreference("giotto-language") === "en" ? "en" : "zh";
let motionPreference = readPreference("giotto-motion");
let motionEnabled = false;
let journeyStage = "research";
let activeCase;
let caseView = "overview";
let returnFocus;

function readPreference(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function savePreference(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* Preferences still apply while this page is open. */ }
}

function el(tag, text, classes) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

function translate() {
  const strings = copy[locale];
  root.lang = locale === "en" ? "en" : "zh-CN";
  for (const node of $$("[data-i18n]")) {
    const punctuation = $(".period", node);
    node.textContent = strings[node.dataset.i18n];
    if (punctuation) node.append(punctuation);
  }
  for (const node of $$("[data-i18n-label]")) {
    node.setAttribute("aria-label", strings[node.dataset.i18nLabel]);
  }
  languageToggle.textContent = locale === "en" ? "中文" : "EN";
  languageToggle.setAttribute("aria-label", locale === "en" ? "切换为中文" : "Switch to English");
  updateMotionLabel();
  renderJourney();
}

function updateMotionLabel() {
  motionToggle.setAttribute("aria-pressed", String(!motionEnabled));
  $("#motion-label").textContent = copy[locale][motionEnabled ? "pauseMotion" : "resumeMotion"];
}

const heroMotion = createHeroMotion(hero);
const revealObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("revealed");
      revealObserver.unobserve(entry.target);
    }
  }
}, { rootMargin: "0px 0px 12px 0px", threshold: 0.08 });
for (const node of $$(".reveal")) {
  revealObserver.observe(node);
  node.addEventListener("focusin", () => node.classList.add("revealed"));
}

function applyMotion() {
  motionEnabled = motionPreference ? motionPreference === "on" : !reducedMotion.matches;
  root.dataset.motion = motionEnabled ? "on" : "off";
  heroMotion.setEnabled(motionEnabled);
  updateMotionLabel();
}

motionToggle.addEventListener("click", () => {
  motionPreference = motionEnabled ? "off" : "on";
  savePreference("giotto-motion", motionPreference);
  applyMotion();
});
reducedMotion.addEventListener("change", applyMotion);
languageToggle.addEventListener("click", () => {
  locale = locale === "zh" ? "en" : "zh";
  savePreference("giotto-language", locale);
  translate();
});

function markSelected(tabs, selected) {
  for (const tab of $$("[role=tab]", tabs)) {
    tab.setAttribute("aria-selected", String(tab === selected));
    tab.tabIndex = tab === selected ? 0 : -1;
  }
  $("#" + selected.getAttribute("aria-controls")).setAttribute("aria-labelledby", selected.id);
}

function wireTabs(tabs, select) {
  tabs.addEventListener("click", event => {
    const tab = event.target.closest("[role=tab]");
    if (tab) select(tab);
  });
  tabs.addEventListener("keydown", event => {
    const list = $$("[role=tab]", tabs);
    const current = list.indexOf(event.target);
    if (current < 0) return;
    const vertical = tabs.getAttribute("aria-orientation") === "vertical";
    const previous = vertical ? "ArrowUp" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : "ArrowRight";
    const targets = { Home: 0, End: list.length - 1, [previous]: (current + list.length - 1) % list.length, [next]: (current + 1) % list.length };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const tab = list[targets[event.key]];
    select(tab);
    tab.focus();
  });
}

function updateTabOrientation() {
  journeyTabs.setAttribute("aria-orientation", mobileLayout.matches ? "horizontal" : "vertical");
}

function renderJourney() {
  const stage = journey[locale][journeyStage];
  $("#journey-topic").textContent = stage.topic;
  $("#journey-name").textContent = stage.name;
  $("#journey-description").textContent = stage.description;
  const chips = $("#journey-chips");
  chips.setAttribute("aria-label", copy[locale].focusAreas);
  chips.replaceChildren(...stage.chips.map(chip => el("li", chip)));
}

wireTabs(journeyTabs, tab => {
  if (journeyStage === tab.dataset.journey) return;
  journeyStage = tab.dataset.journey;
  markSelected(journeyTabs, tab);
  renderJourney();
  const panel = $("#journey-panel");
  panel.classList.remove("is-changing");
  requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add("is-changing")));
});
mobileLayout.addEventListener("change", updateTabOrientation);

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
  const link = el("a", strings.openVideo, "text-action quiet media-link");
  link.href = filmUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  casePanel.append(el("p", data.explanation), film, link);
}

function renderEvidence(data) {
  const demo = el("div", undefined, "evidence-demo");
  const buttons = el("div", undefined, "evidence-tabs");
  const detail = el("div", undefined, "evidence-detail");
  const heading = el("h3");
  const description = el("p");
  detail.setAttribute("aria-live", "polite");
  detail.append(heading, description);
  const nodes = data.events.map(([label], index) => {
    const button = el("button", label);
    button.type = "button";
    button.addEventListener("click", () => selectEvent(index));
    buttons.append(button);
    return button;
  });
  function selectEvent(index) {
    for (const [i, button] of nodes.entries()) button.setAttribute("aria-pressed", String(i === index));
    const [, title, summary] = data.events[index];
    heading.textContent = title;
    description.textContent = summary;
  }
  selectEvent(0);
  demo.append(buttons, detail);
  casePanel.append(el("p", data.caption, "demo-label"), el("p", data.explanation), demo);
}

function showCaseView(view) {
  releaseVideo();
  casePanel.replaceChildren();
  caseView = view;
  markSelected(caseTabs, $("#case-tab-" + view));
  const data = cases[activeCase][locale];
  if (view === "overview") casePanel.append(...data.overview.map(paragraph => el("p", paragraph)));
  else if (activeCase === "history") renderFilm(data);
  else renderEvidence(data);
}

wireTabs(caseTabs, tab => {
  if (tab.dataset.caseView !== caseView) showCaseView(tab.dataset.caseView);
});

for (const button of $$("[data-project]")) {
  button.addEventListener("click", () => {
    activeCase = button.dataset.project;
    returnFocus = button;
    const project = cases[activeCase];
    const strings = copy[locale];
    $("#case-title").textContent = project.title ?? strings[project.titleKey];
    $("#case-type").textContent = strings[project.type];
    $("#case-repo").href = project.repo;
    $("#case-tab-demo").textContent = project[locale].demo;
    showCaseView(button.dataset.view ?? "overview");
    dialog.showModal();
    dialog.scrollTop = 0;
    $(".close-button", dialog).focus();
  });
}

dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => {
  releaseVideo();
  casePanel.replaceChildren();
  returnFocus?.focus({ preventScroll: true });
});

for (const card of $$(".project-card")) {
  card.addEventListener("pointermove", event => {
    if (!motionEnabled || event.pointerType !== "mouse") return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty("--spot-x", event.clientX - bounds.left + "px");
    card.style.setProperty("--spot-y", event.clientY - bounds.top + "px");
  });
}

let scrollFrame;
function paintNavigation() {
  const limit = root.scrollHeight - window.innerHeight;
  const offset = window.scrollY;
  const progress = limit > 0 ? Math.min(1, Math.max(0, offset / limit)) : 0;
  root.style.setProperty("--progress", progress.toFixed(4));
  let current;
  for (const [link, section] of sectionLinks) {
    if (section.getBoundingClientRect().top <= window.innerHeight * 0.38) current = link;
  }
  if (progress > 0.99) current = sectionLinks.at(-1)[0];
  for (const [link] of sectionLinks) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  scrollFrame = undefined;
}

function queueNavigation() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(paintNavigation);
}

window.addEventListener("scroll", queueNavigation, { passive: true });
window.addEventListener("resize", queueNavigation);
window.addEventListener("load", queueNavigation, { once: true });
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

translate();
updateTabOrientation();
applyMotion();
root.classList.add("motion-ready");
paintNavigation();
