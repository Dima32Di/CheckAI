// Lumen — scroll reveal, counters, nav state, parallax
(() => {
  'use strict';

  const revealEls = document.querySelectorAll('.reveal');
  const statNums = document.querySelectorAll('.stat-num');
  const batteryVis = document.querySelector('.battery-vis');
  const nav = document.querySelector('.nav');
  const heroBg = document.querySelector('.hero-bg');
  const device = document.querySelector('.device');

  // IntersectionObserver for reveal-on-scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        if (entry.target.classList.contains('stat-num')) {
          animateCounter(entry.target);
        }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach((el) => io.observe(el));
  statNums.forEach((el) => io.observe(el));

  if (batteryVis) {
    const bIo = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          batteryVis.classList.add('in-view');
          bIo.unobserve(batteryVis);
        }
      });
    }, { threshold: 0.4 });
    bIo.observe(batteryVis);
  }

  function animateCounter(el) {
    const target = parseFloat(el.dataset.target || '0');
    const duration = 1600;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = Number.isInteger(target) ? Math.round(val) : val.toFixed(1);
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  // Scroll-driven effects: nav background, hero parallax, device tilt
  let lastY = window.scrollY;
  let ticking = false;
  function onScroll() {
    lastY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }
  function update() {
    const y = lastY;

    if (nav) {
      if (y > 20) nav.style.background = 'rgba(22, 22, 23, 0.88)';
      else nav.style.background = 'rgba(22, 22, 23, 0.72)';
    }

    if (heroBg) {
      heroBg.style.transform = `translate3d(0, ${y * 0.35}px, 0) scale(${1 + y * 0.0003})`;
    }
    if (device && y < window.innerHeight) {
      const p = y / window.innerHeight;
      device.style.transform = `translateY(${y * 0.15}px) rotateX(${8 - p * 4}deg) rotateY(${-6 + p * 10}deg) scale(${1 - p * 0.05})`;
    }

    ticking = false;
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // Pointer-based device tilt for desktop
  const hero = document.querySelector('.hero');
  if (hero && device && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const r = hero.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) - 0.5;
      const py = ((e.clientY - r.top) / r.height) - 0.5;
      device.style.transition = 'transform .2s ease-out';
      device.style.transform = `rotateX(${-py * 12}deg) rotateY(${px * 16}deg) translateY(0)`;
    });
    hero.addEventListener('mouseleave', () => {
      device.style.transition = 'transform .8s cubic-bezier(.2,.7,.2,1)';
      device.style.transform = '';
    });
  }

  // Smooth-scroll for nav anchors (overrides instant jumps in some browsers)
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
})();
