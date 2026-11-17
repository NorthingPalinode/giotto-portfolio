export function createHeroMotion(hero) {
  const canvas = hero.querySelector(".hero-traces");
  const context = canvas.getContext("2d");
  const particles = Array.from({ length: 27 }, (_, index) => ({
    x: 0.44 + ((index * 37) % 61) / 110,
    y: 0.1 + ((index * 67) % 59) / 85,
    radius: 0.55 + (index % 5) * 0.22,
    phase: index * 1.82,
  }));
  let frame;
  let width = 0;
  let height = 0;
  let enabled = false;
  let visible = false;
  let lastDraw = 0;

  function resize() {
    if (!context) return;
    const bounds = hero.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const density = Math.min(1.6, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
  }

  function draw(now) {
    if (now - lastDraw >= 30) {
      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const t = now / 3300 + particle.phase;
        const x = particle.x * width + Math.sin(t) * 11;
        const y = particle.y * height + Math.cos(t * 0.64) * 8;
        context.beginPath();
        context.arc(x, y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(188,198,255," + (0.13 + (1 + Math.sin(t)) * 0.18).toFixed(2) + ")";
        context.fill();
      }
      lastDraw = now;
    }
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    const running = enabled && visible && !document.hidden && context;
    if (running && frame === undefined) frame = requestAnimationFrame(draw);
    if (!running && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
      context.clearRect(0, 0, width, height);
    }
  }

  function resetPointer() {
    hero.style.removeProperty("--art-x");
    hero.style.removeProperty("--art-y");
  }

  hero.addEventListener("pointermove", event => {
    if (!enabled || event.pointerType !== "mouse") return;
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    hero.style.setProperty("--art-x", x * -15 + "px");
    hero.style.setProperty("--art-y", y * -11 + "px");
  });
  hero.addEventListener("pointerleave", resetPointer);
  document.addEventListener("visibilitychange", sync);
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(hero);

  return {
    setEnabled(value) {
      enabled = value;
      if (!value) resetPointer();
      sync();
    },
  };
}
