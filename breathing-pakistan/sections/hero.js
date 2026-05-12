/* ============================================================
   HERO SECTION — Animated smoke particle canvas
   ============================================================ */

(function initHero() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], animFrame;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  /* ── Particle class ── */
  class Particle {
    constructor() { this.reset(true); }

    reset(initial) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 20;
      this.radius   = Math.random() * 120 + 40;
      this.opacity  = Math.random() * 0.12 + 0.02;
      this.speed    = Math.random() * 0.25 + 0.05;
      this.drift    = (Math.random() - 0.5) * 0.3;
      this.wobble   = Math.random() * Math.PI * 2;
      this.wobbleSpd= Math.random() * 0.005 + 0.002;
      // Colour: smoggy ochre / grey gradient
      const hue = Math.random() < 0.4 ? 35 : 0;
      const sat = hue > 0 ? Math.round(Math.random() * 30 + 10) : 0;
      const lig = Math.round(Math.random() * 30 + 50);
      this.color = `hsla(${hue},${sat}%,${lig}%,`;
    }

    update() {
      this.y      -= this.speed;
      this.x      += this.drift;
      this.wobble += this.wobbleSpd;
      this.x      += Math.sin(this.wobble) * 0.4;
      this.opacity = Math.max(0, Math.min(0.15, this.opacity));
      if (this.y < -this.radius * 2) this.reset(false);
    }

    draw() {
      const grad = ctx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.radius
      );
      grad.addColorStop(0,   this.color + this.opacity + ')');
      grad.addColorStop(0.5, this.color + (this.opacity * 0.4) + ')');
      grad.addColorStop(1,   this.color + '0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  /* ── AQI floating numbers ── */
  class AqiDot {
    constructor() { this.reset(true); }

    reset(initial) {
      this.x      = Math.random() * W;
      this.y      = initial ? Math.random() * H : H + 30;
      this.val    = Math.round(Math.random() * 300 + 50);
      this.size   = Math.random() * 4 + 2;
      this.speed  = Math.random() * 0.5 + 0.2;
      this.alpha  = Math.random() * 0.3 + 0.05;
      this.drift  = (Math.random() - 0.5) * 0.5;
      this.showNum= Math.random() < 0.3;
    }

    update() {
      this.y -= this.speed;
      this.x += this.drift;
      if (this.y < -20) this.reset(false);
    }

    draw() {
      ctx.save();
      if (this.showNum) {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.val > 200 ? '#c0392b' : this.val > 100 ? '#e67e22' : '#d4a853';
        ctx.font = `${Math.round(this.size * 2)}px 'DM Mono', monospace`;
        ctx.fillText(this.val, this.x, this.y);
      } else {
        ctx.globalAlpha = this.alpha * 0.6;
        ctx.fillStyle = '#a09d96';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function init() {
    particles = [];
    for (let i = 0; i < 28; i++) particles.push(new Particle());
    for (let i = 0; i < 40; i++) particles.push(new AqiDot());
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    animFrame = requestAnimationFrame(loop);
  }

  resize();
  init();
  loop();
  window.addEventListener('resize', () => { resize(); });

  /* ── AQI counter number animation ── */
  const counterEl = document.getElementById('hero-aqi-counter');
  if (counterEl) {
    let current = 0;
    const target = 284;
    const duration = 2000;
    const step = duration / target;
    const startTime = performance.now();

    function animateCounter(timestamp) {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      current = Math.round(eased * target);
      counterEl.textContent = current;
      if (progress < 1) requestAnimationFrame(animateCounter);
    }

    // Delay counter start by 1.2s (after hero animates in)
    setTimeout(() => requestAnimationFrame(animateCounter), 1200);
  }
})();
