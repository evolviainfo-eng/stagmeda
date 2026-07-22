/* MB Stagmeda — fazių stuburas, skaičiuoklė, reveals. Natūralus scroll (be Lenis). */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav scrolled state ---------- */
  var nav = document.querySelector('.nav');
  var onScrollNav = function () { nav.classList.toggle('is-scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- Reveals (fail-to-visible) ---------- */
  var rvTargets = document.querySelectorAll(
    '.spine__intro, .phase, .works__head, .works__item, .index__head, .index__list li, .calc__copy, .calc__form, .terms__list li, .contact__info, .contact__form'
  );
  rvTargets.forEach(function (el) { el.classList.add('rv'); });
  var showInView = function () {
    rvTargets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.96) el.classList.add('is-in');
    });
  };
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    rvTargets.forEach(function (el) { io.observe(el); });
    /* safety: jei tab fone / IO nesuveikė — parodyti kas matoma */
    window.addEventListener('load', showInView);
    document.addEventListener('visibilitychange', showInView);
    setTimeout(showInView, 1200);
  } else {
    rvTargets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Fazių stuburas: aktyvi fazė ---------- */
  var railItems = document.querySelectorAll('.spine__rail li');
  var phases = document.querySelectorAll('.phase');
  var setActive = function (n) {
    railItems.forEach(function (li) {
      li.classList.toggle('is-active', li.getAttribute('data-phase') === String(n));
    });
  };
  if ('IntersectionObserver' in window) {
    var pio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.getAttribute('data-phase'));
      });
    }, { rootMargin: '-38% 0px -48% 0px' });
    phases.forEach(function (p) { pio.observe(p); });
  }
  setActive(1);
  /* mobile: tap fazę juostoje → scroll į ją */
  railItems.forEach(function (li) {
    li.addEventListener('click', function () {
      var target = document.querySelector('.phase[data-phase="' + li.getAttribute('data-phase') + '"]');
      if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* ---------- Darbų rail counter (mobile) ---------- */
  var rail = document.querySelector('.works__rail');
  var counter = document.querySelector('.works__counter span');
  var hint = document.querySelector('.works__hint');
  if (rail && counter) {
    var items = rail.querySelectorAll('.works__item');
    rail.addEventListener('scroll', function () {
      var i = Math.round(rail.scrollLeft / (rail.scrollWidth - rail.clientWidth) * (items.length - 1));
      counter.textContent = String(Math.min(items.length, Math.max(1, i + 1))).padStart(2, '0');
      if (hint && rail.scrollLeft > 40) hint.style.opacity = '0';
    }, { passive: true });
  }

  /* ---------- Skaičiuoklė (realios „nuo“ kainos) ---------- */
  var sel = document.getElementById('calcService');
  var qty = document.getElementById('calcQty');
  var out = document.getElementById('calcOut');
  var unitEl = document.getElementById('calcUnit');
  var fmt = new Intl.NumberFormat('lt-LT');
  var recalc = function () {
    var price = parseFloat(sel.value) || 0;
    var q = Math.max(0, parseFloat(qty.value) || 0);
    var unit = sel.options[sel.selectedIndex].getAttribute('data-unit') || 'm²';
    unitEl.textContent = unit;
    out.textContent = q > 0 ? 'nuo ' + fmt.format(Math.round(price * q)) + ' €' : '—';
  };
  if (sel && qty && out) {
    sel.addEventListener('change', recalc);
    qty.addEventListener('input', recalc);
    recalc();
  }

  /* ---------- Kontaktų forma → mailto ---------- */
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('cfName').value.trim();
      var phone = document.getElementById('cfPhone').value.trim();
      var msg = document.getElementById('cfMsg').value.trim();
      var body = 'Vardas: ' + name + '\nTelefonas: ' + phone + (msg ? '\n\n' + msg : '');
      document.getElementById('cfOk').hidden = false;
      window.location.href = 'mailto:mbstagmeda@gmail.com?subject=' +
        encodeURIComponent('Užklausa iš stagmeda.lt — ' + name) +
        '&body=' + encodeURIComponent(body);
    });
  }

  /* ---------- Mobile call bar: po hero, dingsta prie kontaktų ---------- */
  var bar = document.querySelector('.callbar');
  var hero = document.querySelector('.hero');
  var contact = document.getElementById('kontaktai');
  var tickBar = function () {
    if (!bar) return;
    var past = hero.getBoundingClientRect().bottom < 0;
    var nearContact = contact.getBoundingClientRect().top < window.innerHeight * 0.85;
    bar.classList.toggle('is-on', past && !nearContact);
  };
  window.addEventListener('scroll', tickBar, { passive: true });
  tickBar();

  /* ---------- GSAP: hero įėjimas + plate parallax (papildoma, ne kritinė) ---------- */
  window.addEventListener('load', function () {
    if (reduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.hero__title', { y: 34, opacity: 0, duration: 1, ease: 'power3.out', force3D: false, clearProps: 'all' });
    gsap.from('.hero__plate', { y: 44, opacity: 0, duration: 1.1, delay: .12, ease: 'power3.out', force3D: false, clearProps: 'all' });
    gsap.from('.hero__rail li', { opacity: 0, y: 8, stagger: .05, duration: .5, delay: .3, ease: 'power2.out', clearProps: 'all' });
    gsap.to('.hero__plate img', {
      yPercent: 6, ease: 'none', force3D: false,
      scrollTrigger: { trigger: '.hero__plate', start: 'top 70%', end: 'bottom top', scrub: true }
    });
    document.querySelectorAll('.phase__big').forEach(function (el) {
      gsap.from(el, {
        yPercent: 26, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top 85%', end: 'top 45%', scrub: true }
      });
    });
  });
})();
