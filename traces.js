// Hero "signal field": layered contour lines that swell into a crest on the right
// and bend away from the pointer. Static single frame when motion is off.
export function createHeroMotion(hero) {
  const canvas = hero.querySelector(".hero-field");
  const context = canvas?.getContext("2d");
  const pointer = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, strength: 0, target: 0 };
  let width = 0;
  let height = 0;
  let lineCount = 40;
  let steps = 110;
  let frame;
  let enabled = false;
  let visible = true;
  let gradient;

  const smooth = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

  function resize() {
    if (!context) return;
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const density = Math.min(1.75, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    const compact = width < 760;
    lineCount = compact ? 26 : 42;
    steps = compact ? 64 : 120;
    gradient = context.createLinearGradient(0, 0, width, 0);
    gradient.addColorStop(0, "rgba(189,184,255,0)");
    gradient.addColorStop(compact ? 0.05 : 0.3, "rgba(189,184,255,0.05)");
    gradient.addColorStop(0.72, "rgba(214,210,255,0.85)");
    gradient.addColorStop(1, "rgba(150,144,255,0.55)");
    if (frame === undefined) draw(performance.now(), true);
  }

  function draw(now, still) {
    const t = still ? 14 : now / 1000;
    pointer.x += (pointer.tx - pointer.x) * 0.09;
    pointer.y += (pointer.ty - pointer.y) * 0.09;
    pointer.strength += (pointer.target - pointer.strength) * 0.05;
    const fade = Math.min(1, Math.max(0, window.scrollY / (height * 0.9)));
    const lift = window.scrollY * 0.18;
    const radius = Math.max(140, width * 0.12);
    const compact = width < 760;
    const crestX = compact ? 0.7 : 0.8;

    context.clearRect(0, 0, width, height);
    context.lineWidth = 1;
    context.strokeStyle = gradient;
    for (let i = 0; i < lineCount; i++) {
      const p = i / (lineCount - 1);
      const base = height * (0.34 + Math.pow(p, 1.3) * 0.78) - lift * (1 - p * 0.5);
      const amp = height * 0.12 * (0.45 + p * 0.75);
      context.beginPath();
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const x = u * width;
        const envelope = smooth(compact ? -0.1 : 0.12, 0.9, u);
        const crest = Math.exp(-((u - crestX) ** 2) / 0.028) * (1.5 - p * 0.7);
        let y = base - envelope * amp * (
          crest +
          Math.sin(u * 3.1 + t * 0.32 + p * 2.4) * 0.5 +
          Math.sin(u * 8.5 - t * 0.55 + p * 6.1) * 0.09
        );
        if (pointer.strength > 0.002) {
          // Push lines away from the pointer; tanh keeps the bend continuous through the cursor.
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const force = Math.exp(-(dx * dx) / (radius * radius) - (dy * dy) / (radius * radius * 0.6)) * pointer.strength;
          y += force * 58 * Math.tanh(dy / (radius * 0.35));
        }
        if (s === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.globalAlpha = (0.16 + (1 - p) * 0.7) * (1 - fade * 0.85);
      context.stroke();
    }
    context.globalAlpha = 1;
    if (!still) frame = requestAnimationFrame(now => draw(now, false));
  }

  function sync() {
    if (!context) return;
    const running = enabled && visible && !document.hidden;
    if (running && frame === undefined) frame = requestAnimationFrame(now => draw(now, false));
    if (!running && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
      pointer.strength = pointer.target = 0;
      draw(performance.now(), true);
    }
  }

  hero.addEventListener("pointermove", event => {
    if (!enabled || event.pointerType === "touch") return;
    const bounds = hero.getBoundingClientRect();
    pointer.tx = event.clientX - bounds.left;
    pointer.ty = event.clientY - bounds.top;
    if (pointer.target === 0) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
    pointer.target = 1;
  });
  hero.addEventListener("pointerleave", () => { pointer.target = 0; });
  document.addEventListener("visibilitychange", sync);
  if (context) {
    new ResizeObserver(resize).observe(hero);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
    document.documentElement.classList.add("field-ready");
  }

  return {
    setEnabled(value) {
      enabled = value;
      sync();
    },
  };
}
