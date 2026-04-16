/* =================================================
   KING COBRA FITNESS — JavaScript v2
   ================================================= */

(function () {
  'use strict';

  /* ─── NAVBAR SCROLL ─────────────────────────── */
  const navbar = document.getElementById('navbar');

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load in case page was refreshed mid-scroll

  /* ─── MOBILE MENU ────────────────────────────── */
  const navToggle = document.getElementById('navToggle');
  const navLinks  = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    navToggle.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* ─── ACTIVE NAV LINK ─────────────────────────── */
  const sections = Array.from(document.querySelectorAll('section[id]'));

  const highlightNav = () => {
    const scrollY = window.scrollY + navbar.offsetHeight + 80;
    sections.forEach(section => {
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (!link) return;
      const active = section.offsetTop <= scrollY &&
                     section.offsetTop + section.offsetHeight > scrollY;
      link.classList.toggle('active', active);
    });
  };
  window.addEventListener('scroll', highlightNav, { passive: true });

  /* ─── SMOOTH SCROLL (with navbar offset) ──────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const id = this.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ─── SCROLL-REVEAL (IntersectionObserver) ──────── */
  const revealTargets = document.querySelectorAll(
    '.section-header, .transform-card, .program-card, ' +
    '.testi-card, .about-container, .contact-container, ' +
    '.hero-image-badge, .trust-bar, .transforms-cta, .footer-inner'
  );

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger siblings of the same parent
    const siblings = el.parentElement
      ? Array.from(el.parentElement.children).filter(c => c.classList.contains(el.classList[0]))
      : [];
    const idx = siblings.indexOf(el);
    if (idx > 0) el.classList.add(`reveal-delay-${Math.min(idx, 3)}`);
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  revealTargets.forEach(el => revealObserver.observe(el));

  /* ─── TESTIMONIALS SLIDER ─────────────────────── */
  const slider    = document.getElementById('testiSlider');
  const dotsWrap  = document.getElementById('testiDots');
  const prevBtn   = document.getElementById('prevBtn');
  const nextBtn   = document.getElementById('nextBtn');

  if (slider && prevBtn && nextBtn && dotsWrap) {
    const cards = slider.querySelectorAll('.testi-card');
    let current = 0;
    let cpv = 3; // cards per view
    let autoTimer;

    function calcCpv() {
      if (window.innerWidth < 768)  return 1;
      if (window.innerWidth < 1100) return 2;
      return 3;
    }

    function totalPages() {
      return Math.ceil(cards.length / cpv);
    }

    function buildDots() {
      dotsWrap.innerHTML = '';
      for (let i = 0; i < totalPages(); i++) {
        const d = document.createElement('button');
        d.className = 'testi-dot' + (i === current ? ' active' : '');
        d.setAttribute('aria-label', `Jump to page ${i + 1}`);
        d.addEventListener('click', () => { goTo(i); resetAuto(); });
        dotsWrap.appendChild(d);
      }
    }

    function refreshDots() {
      dotsWrap.querySelectorAll('.testi-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    }

    function goTo(page) {
      const pages = totalPages();
      current = ((page % pages) + pages) % pages;
      // width of one card + gap (24px = 1.5rem)
      const gap = 24;
      const cardW = cards[0].offsetWidth + gap;
      slider.style.transform = `translateX(-${current * cpv * cardW}px)`;
      refreshDots();
    }

    function resetAuto() {
      clearInterval(autoTimer);
      autoTimer = setInterval(() => goTo(current + 1), 5500);
    }

    function init() {
      cpv = calcCpv();
      current = 0;
      buildDots();
      goTo(0);
      resetAuto();
    }

    prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    // Touch swipe
    let startX = 0;
    slider.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 55) { goTo(dx < 0 ? current + 1 : current - 1); resetAuto(); }
    });

    // Re-init on resize breakpoint change
    let prevCpv = calcCpv();
    window.addEventListener('resize', () => {
      const newCpv = calcCpv();
      if (newCpv !== prevCpv) { prevCpv = newCpv; init(); }
    });

    init();
  }

  /* ─── PHOTO STRIP PAUSE ─────────────────────── */
  const strip = document.querySelector('.photo-strip');
  if (strip) {
    const track = strip.querySelector('.strip-track');
    if (track) {
      strip.addEventListener('mouseenter', () => { track.style.animationPlayState = 'paused'; });
      strip.addEventListener('mouseleave', () => { track.style.animationPlayState = 'running'; });
    }
  }

  /* ─── LIGHTBOX GALLERY ─────────────────────── */
  const lightboxOverlay = document.getElementById('lightboxOverlay');
  const lightboxClose   = document.getElementById('lightboxClose');
  const lightboxGrid    = document.getElementById('lightboxGrid');
  const lightboxSingle  = document.getElementById('lightboxSingle');
  const lbSingleImg     = document.getElementById('lbSingleImg');
  const lbCounter       = document.getElementById('lbCounter');
  const lbPrev          = document.getElementById('lbPrev');
  const lbNext          = document.getElementById('lbNext');
  const lbBack          = document.getElementById('lbBack');
  const openGalleryBtn  = document.getElementById('openGallery');

  // Collect all image srcs from the lightbox thumbnails
  const lbThumbs = lightboxGrid ? Array.from(lightboxGrid.querySelectorAll('.lb-thumb')) : [];
  const allPhotos = lbThumbs.map(t => t.querySelector('img').src);
  let lbCurrentIndex = 0;

  function openLightbox() {
    lightboxOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    showGrid();
  }

  function closeLightbox() {
    lightboxOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showGrid() {
    lightboxGrid.style.display = 'block';
    lightboxSingle.style.display = 'none';
  }

  function showSingle(index) {
    lbCurrentIndex = ((index % allPhotos.length) + allPhotos.length) % allPhotos.length;
    lbSingleImg.src = allPhotos[lbCurrentIndex];
    lbCounter.textContent = `${lbCurrentIndex + 1} / ${allPhotos.length}`;
    lightboxGrid.style.display = 'none';
    lightboxSingle.style.display = 'flex';
  }

  // Open from "View All Photos" button
  if (openGalleryBtn) {
    openGalleryBtn.addEventListener('click', openLightbox);
  }

  // Open from showcase card clicks
  document.querySelectorAll('.showcase-card').forEach((card, i) => {
    card.addEventListener('click', () => {
      openLightbox();
      showSingle(i);
    });
  });

  // Open from strip track image clicks — map strip clicks to lightbox
  document.querySelectorAll('.strip-track img').forEach((img) => {
    img.addEventListener('click', () => {
      // find the matching photo in allPhotos by filename
      const filename = img.src.split('/').pop();
      const idx = allPhotos.findIndex(p => p.includes(filename));
      openLightbox();
      if (idx >= 0) showSingle(idx); else showGrid();
    });
  });

  // Thumbnail click → single view
  lbThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      showSingle(parseInt(thumb.dataset.index, 10));
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lbBack) lbBack.addEventListener('click', showGrid);
  if (lbPrev) lbPrev.addEventListener('click', () => showSingle(lbCurrentIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => showSingle(lbCurrentIndex + 1));

  // Close on backdrop click
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightboxOverlay.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (lightboxSingle.style.display !== 'none') {
      if (e.key === 'ArrowLeft')  showSingle(lbCurrentIndex - 1);
      if (e.key === 'ArrowRight') showSingle(lbCurrentIndex + 1);
    }
  });

  // Touch swipe on single view
  let lbTouchX = 0;
  lightboxSingle.addEventListener('touchstart', e => { lbTouchX = e.touches[0].clientX; }, { passive: true });
  lightboxSingle.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - lbTouchX;
    if (Math.abs(dx) > 50) showSingle(dx < 0 ? lbCurrentIndex + 1 : lbCurrentIndex - 1);
  });

  /* ─── FORM HANDLING ──────────────────────────── */
  const form        = document.getElementById('leadForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form && formSuccess) {
    // Live validation
    form.querySelectorAll('[required]').forEach(field => {
      field.addEventListener('blur', () => {
        const el = field.tagName === 'SELECT' ? field : field;
        el.classList.toggle('error', !el.value.trim());
      });
      field.addEventListener('input', () => {
        field.classList.remove('error');
        // For select inside .select-wrap
        if (field.closest('.select-wrap')) field.classList.remove('error');
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();

      let valid = true;
      form.querySelectorAll('[required]').forEach(field => {
        if (!field.value.trim()) {
          field.classList.add('error');
          valid = false;
        }
      });
      if (!valid) return;

      // Simulate send
      const submitBtn = document.getElementById('submitBtn');
      const btnText   = submitBtn.querySelector('.btn-text');
      btnText.textContent = 'Sending…';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      setTimeout(() => {
        form.style.display = 'none';
        formSuccess.style.display = 'block';
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 1400);
    });
  }

  /* ─── STAT COUNTER ANIMATION ────────────────── */
  function countUp(el, to, duration) {
    const isDecimal = to.toString().includes('.');
    const suffix = el.dataset.suffix || '';
    const start  = performance.now();
    function tick(now) {
      const t     = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val   = isDecimal ? (eased * to).toFixed(1) : Math.floor(eased * to);
      el.textContent = val + suffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const statsRow = document.querySelector('.hero-stats');
  if (statsRow) {
    const statObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('.stat-num').forEach(el => {
          const raw    = el.textContent;
          const numStr = raw.match(/[\d.]+/)?.[0];
          if (!numStr) return;
          const num    = parseFloat(numStr);
          el.dataset.suffix = raw.replace(/[\d.]+/, '');
          countUp(el, num, 1600);
        });
        statObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    statObserver.observe(statsRow);
  }

  /* ─── TRANSFORMATION CARD — hover glow ─────── */
  document.querySelectorAll('.transform-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.setProperty('--card-glow', '1');
    });
    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('--card-glow');
    });
  });

  console.log('%c👊 KING COBRA FITNESS — Built for Champions', 'color:#C9A84C;font-size:14px;font-weight:bold;');

})();
