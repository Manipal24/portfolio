
/**
 * Cinematic portfolio interactions
 * - Intro overlay
 * - Sticky header
 * - Mobile menu
 * - Active nav on scroll
 * - Scroll reveal
 * - 3D tilt on cards (desktop)
 * - Hero parallax / orbit tilt (desktop)
 * - Canvas particle field
 * - Back to top
 * - Footer year
 */
(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  const sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  const backToTop = document.getElementById('back-to-top');
  const yearEl = document.getElementById('footer-year');
  const intro = document.getElementById('intro');
  const canHover = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------
  // Intro
  // ---------------------------
  function hideIntro() {
    if (!intro || intro.classList.contains('hidden')) return;
    intro.classList.add('hidden');
    document.body.style.overflow = '';
  }
  if (intro && !reduceMotion) {
    document.body.style.overflow = 'hidden';
    setTimeout(hideIntro, 2200);
    intro.addEventListener('click', hideIntro);
    window.addEventListener('wheel', hideIntro, { once: true, passive: true });
    window.addEventListener('touchmove', hideIntro, { once: true, passive: true });
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') hideIntro();
    });
  } else if (intro) {
    intro.classList.add('hidden');
  }

  // ---------------------------
  // Header
  // ---------------------------
  function handleHeader() {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', handleHeader, { passive: true });
  handleHeader();

  // ---------------------------
  // Mobile nav
  // ---------------------------
  function openMenu() {
    if (!toggle || !menu) return;
    toggle.classList.add('active');
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  }
  function closeMenu() {
    if (!toggle || !menu) return;
    toggle.classList.remove('active');
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      if (menu && menu.classList.contains('open')) closeMenu(); else openMenu();
    });
  }
  navLinks.forEach(function (link) { link.addEventListener('click', closeMenu); });
  document.addEventListener('click', function (e) {
    if (!menu || !toggle || !menu.classList.contains('open')) return;
    if (menu.contains(e.target) || toggle.contains(e.target)) return;
    closeMenu();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 860) closeMenu();
  });

  // ---------------------------
  // Active nav link
  // ---------------------------
  function updateActiveLink() {
    var offset = 140;
    var currentId = '';
    sections.forEach(function (section) {
      var top = section.offsetTop - offset;
      var bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) currentId = section.getAttribute('id');
    });
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      link.classList.toggle('active', href === '#' + currentId);
    });
  }
  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  // ---------------------------
  // Back to top
  // ---------------------------
  function handleBackToTop() {
    if (!backToTop) return;
    if (window.scrollY > 600) backToTop.classList.add('visible');
    else backToTop.classList.remove('visible');
  }
  window.addEventListener('scroll', handleBackToTop, { passive: true });
  handleBackToTop();
  if (backToTop) backToTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // ---------------------------
  // Footer year
  // ---------------------------
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------------------------
  // Smooth anchor scroll
  // ---------------------------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      var headerHeight = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      if (history.pushState) history.pushState(null, '', targetId);
    });
  });

  // ---------------------------
  // Scroll reveal (safe)
  // ---------------------------
  var revealTargets = Array.prototype.slice.call(document.querySelectorAll(
    '.about-visual, .about-content, .section-header, .skill-card, .project-card, .edu-column, .timeline-card, .focus-card, .cert-card, .contact-copy, .contact-cards, .frame-card'
  ));
  revealTargets.forEach(function (el, i) {
    el.classList.add('reveal');
    if (el.classList.contains('skill-card') || el.classList.contains('cert-card')) {
      el.style.transitionDelay = ((i % 6) * 0.07) + 's';
    }
  });
  function show(el) { el.classList.add('is-visible'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(show);
  }
  window.setTimeout(function () { revealTargets.forEach(function (el) { if (!el.classList.contains('is-visible')) show(el); }); }, 1400);

  // ---------------------------
  // 3D tilt for cards (desktop)
  // ---------------------------
  function addTilt(selector, maxTilt) {
    if (!canHover || reduceMotion) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll(selector));
    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = 'perspective(1000px) rotateY(' + (x * maxTilt) + 'deg) rotateX(' + (-y * maxTilt) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }
  addTilt('.skill-card', 7);
  addTilt('.project-card', 3.5);

  // ---------------------------
  // Hero orbit tilt (desktop)
  // ---------------------------
  var orbit = document.getElementById('orbit-scene');
  var hero = document.querySelector('.hero');
  if (orbit && hero && canHover && !reduceMotion) {
    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width - 0.5;
      var y = (e.clientY - rect.top) / rect.height - 0.5;
      orbit.style.transform = 'perspective(1000px) rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 8) + 'deg)';
    });
    hero.addEventListener('mouseleave', function () { orbit.style.transform = ''; });
  }

  // ---------------------------
  // Canvas particle field (cinematic depth)
  // ---------------------------
  var canvas = document.getElementById('scene-canvas');
  if (canvas && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, dpr = 1, particles = [], raf = null;
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticles() {
      particles = [];
      var count = Math.min(90, Math.floor((w * h) / 16000));
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          z: Math.random() * 1 + 0.2,
          r: Math.random() * 1.8 + 0.3,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          a: Math.random() * 0.35 + 0.08
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.03;
      mouse.y += (mouse.ty - mouse.y) * 0.03;

      // soft ambient glow
      var g = ctx.createRadialGradient(w * 0.72, h * 0.35, 0, w * 0.72, h * 0.35, Math.max(w, h) * 0.35);
      g.addColorStop(0, 'rgba(124,199,255,0.12)');
      g.addColorStop(1, 'rgba(124,199,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx * p.z;
        p.y += p.vy * p.z;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;

        var px = p.x + (mouse.x - w / 2) * 0.01 * p.z;
        var py = p.y + (mouse.y - h / 2) * 0.01 * p.z;

        ctx.beginPath();
        ctx.fillStyle = 'rgba(150, 210, 255,' + p.a + ')';
        ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
        ctx.fill();
      }

      // faint connecting lines
      for (var i = 0; i < particles.length; i++) {
        for (var j = i + 1; j < particles.length; j++) {
          var a = particles[i], b = particles[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.strokeStyle = 'rgba(150, 210, 255,' + (0.06 * (1 - dist / 120)) + ')';
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(draw);
    }

    function onMove(e) {
      mouse.tx = e.clientX;
      mouse.ty = e.clientY;
    }

    resize();
    createParticles();
    draw();
    window.addEventListener('resize', function () { resize(); createParticles(); });
    if (canHover) window.addEventListener('mousemove', onMove, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
      else if (!raf) draw();
    });
  }
})();
