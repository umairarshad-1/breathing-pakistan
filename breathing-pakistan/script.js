/* ============================================================
   SCRIPT.JS — Main orchestration
   Scrollytelling · Health cards · Navbar · Progress bar
   ============================================================ */

/* ── Health cards ────────────────────────────────────────── */
(function buildHealthCards() {
  const stats = [
    { stat:"128,000", label:"Annual premature deaths",    detail:"attributed to air pollution in Pakistan",          icon:"💀" },
    { stat:"76%",     label:"Population exposed",         detail:"to PM2.5 levels exceeding WHO annual guidelines",  icon:"😷" },
    { stat:"4.3 yrs", label:"Life expectancy reduction",  detail:"for Lahore residents due to chronic pollution",    icon:"⏳" },
    { stat:"2.1M",    label:"Asthma cases",               detail:"directly linked to outdoor air pollution annually", icon:"🫁" },
    { stat:"18×",     label:"Above WHO PM2.5 limit",      detail:"Lahore's annual PM2.5 — 18 times the safe level",  icon:"⚠️" },
    { stat:"$47B",    label:"Annual economic loss",        detail:"GDP impact from pollution-related health costs",   icon:"💸" }
  ];

  const grid = document.getElementById('health-grid');
  if (!grid) return;

  grid.innerHTML = stats.map(s => `
    <div class="health-card fade-in-up">
      <span class="health-icon">${s.icon}</span>
      <span class="health-stat" data-target="${s.stat}">${s.stat}</span>
      <div class="health-label">${s.label}</div>
      <div class="health-detail">${s.detail}</div>
    </div>
  `).join('');
})();


/* ── Navbar scroll behaviour ─────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });
})();


/* ── Progress bar ────────────────────────────────────────── */
(function initProgressBar() {
  const bar = document.getElementById('progress-bar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const total  = document.documentElement.scrollHeight - window.innerHeight;
    const pct    = total > 0 ? (window.scrollY / total) * 100 : 0;
    bar.style.width = pct + '%';
  }, { passive: true });
})();


/* ── Generic fade-in-up via IntersectionObserver ─────────── */
(function initFadeIns() {
  const els = document.querySelectorAll('.fade-in-up');
  if (!els.length) return;

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 0.1 + 's';
    obs.observe(el);
  });
})();


/* ── Scrollama progressive storytelling ─────────────────── */
(function initScrollama() {
  if (typeof scrollama === 'undefined') return;

  const scroller = scrollama();

  scroller.setup({
    step: 'section',
    offset: 0.5,
    progress: false
  })
  .onStepEnter(response => {
    const el = response.element;
    el.classList.add('section-active');

    // Trigger bar animations for cause items
    if (el.id === 'causes-section') {
      setTimeout(() => {
        document.querySelectorAll('.cause-bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.width + '%';
        });
      }, 200);
    }
  });

  // Handle resize
  window.addEventListener('resize', scroller.resize);
})();


/* ── Animated counter on health cards ───────────────────── */
(function initCounterAnimation() {
  function animateNumber(el) {
    const raw = el.dataset.target || el.textContent;
    // Extract numeric prefix
    const match = raw.match(/^[\d,.]+/);
    if (!match) return;

    const numStr = match[0].replace(/,/g, '');
    const target = parseFloat(numStr);
    if (isNaN(target)) return;

    const suffix  = raw.slice(match[0].length);
    const isFloat = numStr.includes('.');
    const decimals= isFloat ? numStr.split('.')[1].length : 0;

    const duration = 1800;
    const start    = performance.now();

    function tick(now) {
      const pct = Math.min((now - start) / duration, 1);
      const ease= 1 - Math.pow(1 - pct, 3);
      const val = ease * target;
      el.textContent = (isFloat ? val.toFixed(decimals) : Math.round(val).toLocaleString()) + suffix;
      if (pct < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const healthObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.health-stat').forEach(animateNumber);
        healthObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  const healthSection = document.getElementById('health-section');
  if (healthSection) healthObs.observe(healthSection);
})();


/* ── Smooth anchor scrolling ─────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ── GSAP section entrance animations ────────────────────── */
(function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  // Stagger section label + heading
  document.querySelectorAll('section').forEach(section => {
    const label   = section.querySelector('.section-label');
    const heading = section.querySelector('.section-heading');
    const subtext = section.querySelector('.section-subtext');

    if (label && heading) {
      gsap.fromTo([label, heading, subtext].filter(Boolean), {
        y: 32, opacity: 0
      }, {
        y: 0, opacity: 1,
        duration: 0.85,
        stagger: 0.15,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          once: true
        }
      });
    }
  });

  // Ending quote cinematic entrance
  const endingQuote = document.querySelector('.ending-quote');
  if (endingQuote) {
    gsap.fromTo(endingQuote, { opacity: 0, scale: 0.96, y: 40 }, {
      opacity: 1, scale: 1, y: 0,
      duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: endingQuote, start: 'top 70%', once: true }
    });
  }
})();
