/* ————————————————————————————————————————————————
   Coffee chat scheduler.
   A three-pane booking card: details · month calendar · time slots,
   then a short form and a confirmation that hands the request off by
   Cal.com, email, or copying the details to send via WeChat.
   ———————————————————————————————————————————————— */
import { booking, copy } from "./content.js";

const DAY = 864e5;
const $ = (s, scope = document) => scope.querySelector(s);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false || value === undefined || value === null) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value === true ? "" : value);
  }
  node.append(...children.filter(child => child !== undefined && child !== null && child !== false));
  return node;
}

const pad = n => String(n).padStart(2, "0");
const keyOf = utc => new Date(utc).toISOString().slice(0, 10);

function availableDays() {
  const offset = booking.utcOffset * 36e5;
  const shifted = new Date(Date.now() + offset);
  const today = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
  const earliest = Date.now() + booking.leadHours * 36e5;
  const days = new Map();
  for (let i = 0; i < booking.days; i++) {
    const base = today + i * DAY;
    const weekday = new Date(base).getUTCDay();
    const slots = (booking.weekly[weekday] || [])
      .map(label => {
        const [hh, mm] = label.split(":").map(Number);
        return { label, at: base + (hh * 60 + mm) * 6e4 - offset };
      })
      .filter(slot => slot.at > earliest);
    if (slots.length) days.set(keyOf(base), { base, weekday, slots, key: keyOf(base) });
  }
  return { today, days };
}

export function createScheduler(getLocale) {
  const root = $("#sched");
  const pickPanel = $("#sched-pick-panel");
  const form = $("#sched-form");
  const done = $("#sched-done");
  const grid = $("#cal-grid");
  const slotsList = $("#slots-list");
  const copyButton = $("#done-copy");
  const { today, days } = availableDays();
  const first = [...days.values()][0];
  const last = [...days.values()].at(-1);
  const localOffset = -new Date().getTimezoneOffset() / 60;
  const showLocal = localOffset !== booking.utcOffset;

  const state = {
    format: booking.formats[0].id,
    view: first ? { y: new Date(first.base).getUTCFullYear(), m: new Date(first.base).getUTCMonth() } : { y: new Date(today).getUTCFullYear(), m: new Date(today).getUTCMonth() },
    day: first?.key ?? null,
    slot: null,
    topic: null,
    step: "pick",
  };

  const t = key => copy[getLocale()][key];
  const lang = () => (getLocale() === "en" ? "en-GB" : "zh-CN");

  function dateText(day, long = true) {
    const d = new Date(day.base);
    const wd = t("weekdays")[day.weekday];
    if (getLocale() === "en") return `${wd}, ${d.getUTCDate()} ${d.toLocaleString("en-GB", { month: long ? "long" : "short", timeZone: "UTC" })}`;
    return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 · ${wd}`;
  }
  function slotRange(slot) {
    const end = new Date(slot.at + booking.duration * 6e4 + booking.utcOffset * 36e5);
    return `${slot.label}–${pad(end.getUTCHours())}:${pad(end.getUTCMinutes())}`;
  }
  function localTime(at) {
    return new Intl.DateTimeFormat(lang(), { hour: "2-digit", minute: "2-digit", hour12: false }).format(at);
  }

  /* ——— left pane ——— */
  function renderInfo() {
    const seg = $("#format-seg");
    seg.replaceChildren(...booking.formats.map(format => {
      const button = el("button", { type: "button", role: "radio", "aria-checked": String(state.format === format.id), text: format[getLocale()] });
      button.addEventListener("click", () => { state.format = format.id; renderInfo(); });
      return button;
    }));
    const homeTimeZone = booking.timeZoneName?.[getLocale()] ?? booking.timeZone;
    let tz = `${homeTimeZone} · ${booking.tzLabel}`;
    if (showLocal) {
      const name = Intl.DateTimeFormat().resolvedOptions().timeZone;
      tz += ` — ${t("schedTzLocal")} ${name}`;
    }
    $("#tz-label").textContent = tz;
    const chosen = $("#sched-chosen");
    const day = days.get(state.day);
    const slot = day?.slots.find(item => item.at === state.slot);
    chosen.hidden = !slot || state.step === "pick";
    if (slot) $("#chosen-text").textContent = `${dateText(day)} · ${slotRange(slot)} ${booking.tzLabel}`;
  }

  /* ——— calendar ——— */
  function renderCalendar() {
    const { y, m } = state.view;
    const monthName = new Date(Date.UTC(y, m, 1)).toLocaleString("en-GB", { month: "long", timeZone: "UTC" });
    $("#cal-month").textContent = t("monthLabel").replace("{y}", y).replace("{m}", m + 1).replace("{M}", monthName);
    $("#cal-week").replaceChildren(...t("weekdaysShort").map(name => el("span", { text: name })));
    const firstDay = Date.UTC(y, m, 1);
    const lead = (new Date(firstDay).getUTCDay() + 6) % 7;
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push(el("span", { class: "cal-cell is-blank", "aria-hidden": "true" }));
    for (let d = 1; d <= count; d++) {
      const base = Date.UTC(y, m, d);
      const key = keyOf(base);
      const day = days.get(key);
      const isToday = base === today;
      if (day) {
        const button = el("button", {
          type: "button", class: "cal-cell is-open" + (isToday ? " is-today" : ""),
          "aria-pressed": String(state.day === key), "aria-label": dateText(day), "data-key": key,
        }, el("span", { text: String(d) }));
        button.addEventListener("click", () => { state.day = key; state.slot = null; renderCalendar(); renderSlots(); });
        cells.push(button);
      } else {
        cells.push(el("span", { class: "cal-cell" + (isToday ? " is-today" : "") + (base < today ? " is-past" : ""), "aria-hidden": "true" }, el("span", { text: String(d) })));
      }
    }
    grid.replaceChildren(...cells);
    const viewIndex = y * 12 + m;
    const minIndex = new Date(today).getUTCFullYear() * 12 + new Date(today).getUTCMonth();
    const maxIndex = last ? new Date(last.base).getUTCFullYear() * 12 + new Date(last.base).getUTCMonth() : minIndex;
    $("#cal-prev").disabled = viewIndex <= minIndex;
    $("#cal-next").disabled = viewIndex >= maxIndex;
  }

  function shiftMonth(delta) {
    let { y, m } = state.view;
    m += delta;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    state.view = { y, m };
    renderCalendar();
  }
  $("#cal-prev").addEventListener("click", () => shiftMonth(-1));
  $("#cal-next").addEventListener("click", () => shiftMonth(1));

  /* ——— slots ——— */
  function renderSlots() {
    const day = days.get(state.day);
    $("#slots-empty").hidden = days.size > 0;
    $("#slots-head").textContent = day ? dateText(day) : days.size ? t("pickDay") : "";
    if (!day) { slotsList.replaceChildren(); return; }
    slotsList.replaceChildren(...day.slots.map((slot, index) => {
      const button = el("button", { type: "button", class: "slot", style: `--i:${index}` },
        el("b", { class: "mono", text: slot.label }),
        showLocal ? el("small", { text: `${t("yourTime")} ${localTime(slot.at)}` }) : null);
      button.addEventListener("click", () => {
        state.slot = slot.at;
        go("form");
        form.elements.name.focus({ preventScroll: true });
      });
      return button;
    }));
  }

  /* ——— steps ——— */
  function go(step) {
    state.step = step;
    root.dataset.step = step;
    pickPanel.hidden = step !== "pick";
    form.hidden = step !== "form";
    done.hidden = step !== "done";
    renderInfo();
  }

  $("#sched-back").addEventListener("click", () => {
    go("pick");
    grid.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
  });
  $("#done-edit").addEventListener("click", () => {
    state.slot = null;
    go("pick");
    renderSlots();
  });

  /* ——— form ——— */
  function renderTopics() {
    $("#topic-chips").replaceChildren(...booking.topics.map(topic => {
      const input = el("input", { type: "radio", name: "topic", value: topic.id, class: "sr-only" });
      input.checked = state.topic === topic.id;
      return el("label", { class: "chip" }, input, el("span", { text: topic[getLocale()] }));
    }));
  }
  form.addEventListener("change", event => {
    if (event.target.name === "topic") { state.topic = event.target.value; showError("topic", false); }
  });
  form.addEventListener("input", event => {
    if ((event.target.name === "name" || event.target.name === "contact") && event.target.value.trim()) showError(event.target.name, false);
  });

  function showError(key, show) {
    const node = $(`[data-err="${key}"]`, form);
    node.hidden = !show;
    if (show) node.textContent = t("err" + key[0].toUpperCase() + key.slice(1));
    if (form.elements[key] && key !== "topic") form.elements[key].setAttribute("aria-invalid", String(show));
    return show;
  }

  function details() {
    const locale = getLocale();
    const day = days.get(state.day);
    const slot = day?.slots.find(item => item.at === state.slot);
    return {
      day, slot,
      topic: booking.topics.find(item => item.id === state.topic)?.[locale],
      format: booking.formats.find(item => item.id === state.format)?.[locale],
      when: day && slot ? `${dateText(day)} ${slotRange(slot)} ${booking.tzLabel}` : "",
      name: form.elements.name.value.trim(),
      contact: form.elements.contact.value.trim(),
      note: form.elements.note.value.trim(),
    };
  }

  function message() {
    const d = details();
    const lines = [
      t("msgHello"), "",
      `· ${t("msgTopic")}: ${d.topic}`,
      `· ${t("msgFormat")}: ${d.format}`,
      `· ${t("msgTime")}: ${d.when} (${booking.duration} min)`,
      `· ${t("msgMe")}: ${d.name}`,
      `· ${t("msgContact")}: ${d.contact}`,
    ];
    if (d.note) lines.push(`· ${t("msgNote")}: ${d.note}`);
    lines.push("", t("msgFrom"));
    return { text: lines.join("\n"), subject: `Coffee chat · ${d.when} · ${d.name}`, d };
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const d = details();
    const bad = [showError("name", !d.name) && "name", showError("contact", !d.contact) && "contact", showError("topic", !d.topic) && "topic"].filter(Boolean);
    if (bad.length) {
      (bad[0] === "topic" ? $("#topic-chips input", form) : form.elements[bad[0]]).focus();
      return;
    }
    const { text, subject } = message();
    $("#done-sum").replaceChildren(...[
      [t("msgTime"), d.when], [t("msgFormat"), d.format], [t("msgTopic"), d.topic], [t("msgMe"), d.name],
    ].map(([k, v]) => el("div", {}, el("dt", { class: "mono", text: k }), el("dd", { text: v }))));
    const email = $("#done-email");
    email.hidden = !booking.email;
    if (booking.email) email.href = `mailto:${booking.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const cal = $("#done-cal");
    cal.hidden = !booking.calLink;
    if (booking.calLink) {
      const params = new URLSearchParams({ date: d.day.key, month: d.day.key.slice(0, 7), name: d.name, notes: text });
      cal.href = `https://cal.com/${booking.calLink}?${params}`;
    }
    const contact = $("#done-contact");
    const primary = !booking.email && !booking.calLink;
    contact.classList.toggle("btn-light", primary);
    contact.classList.toggle("btn-ghost", !primary);
    copyButton.firstElementChild.textContent = t("doneCopy");
    go("done");
    done.focus({ preventScroll: true });
  });

  copyButton.addEventListener("click", async () => {
    const { text } = message();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const area = el("textarea", { class: "sr-only" });
      area.value = text;
      document.body.append(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      area.remove();
    }
    if (ok) {
      copyButton.firstElementChild.textContent = t("doneCopied") + " ✓";
      setTimeout(() => { copyButton.firstElementChild.textContent = t("doneCopy"); }, 2200);
    }
  });

  function render() {
    renderInfo();
    renderCalendar();
    renderSlots();
    renderTopics();
  }

  return { render };
}
