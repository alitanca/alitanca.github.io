const isTR = document.documentElement.lang === 'tr';
const BASE = document.documentElement.dataset.base || '';
const T = isTR ? {
  openMenu: 'Menüyü aç', closeMenu: 'Menüyü kapat', view: 'Görüntüle: ',
  subject: 'Yeni etkinlik talebi', visitor: 'Web sitesi ziyaretçisi',
  name: 'Ad Soyad', company: 'Şirket', email: 'E-posta', phone: 'Telefon', type: 'Etkinlik türü',
  date: 'Hedef tarih', guests: 'Tahmini katılımcı', message: 'Mesaj'
} : {
  openMenu: 'Open menu', closeMenu: 'Close menu', view: 'View ',
  subject: 'New event enquiry', visitor: 'Website visitor',
  name: 'Name', company: 'Company', email: 'Email', phone: 'Phone', type: 'Event type',
  date: 'Target date', guests: 'Estimated guests', message: 'Message'
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===================== Nav scroll state =====================
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');

function onScroll() {
  const y = window.scrollY;
  if (nav) nav.classList.toggle('scrolled', y > 40);
  if (toTop) toTop.classList.toggle('show', y > 700);
}
document.addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (toTop) {
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
}

// ===================== Mobile menu =====================
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle && mobileMenu) {
  const setMenu = (open) => {
    navToggle.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? T.closeMenu : T.openMenu);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  navToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) { setMenu(false); navToggle.focus(); }
  });
}

// ===================== Active nav link on scroll =====================
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');
if (sections.length && navLinks.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
}

// ===================== Scroll reveal =====================
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
revealEls.forEach(el => revealObserver.observe(el));

// ===================== Animated counters =====================
function animateCount(el) {
  const target = parseInt(el.dataset.target, 10);
  if (isNaN(target)) return;
  if (prefersReducedMotion) { el.textContent = target.toLocaleString(isTR ? 'tr-TR' : 'en-US'); return; }
  const duration = 1600;
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(eased * target).toLocaleString(isTR ? 'tr-TR' : 'en-US');
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target.toLocaleString(isTR ? 'tr-TR' : 'en-US');
  }
  requestAnimationFrame(tick);
}
const counters = document.querySelectorAll('.count');
if (counters.length) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  counters.forEach(c => countObserver.observe(c));
}

// ===================== Work filter =====================
const filterBtns = document.querySelectorAll('.filter-btn');
const workItems = document.querySelectorAll('.work-item');
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
    const f = btn.dataset.filter;
    workItems.forEach(item => {
      const match = f === 'all' || item.dataset.client === f;
      item.style.display = match ? '' : 'none';
    });
  });
});

// ===================== Lightbox =====================
const lightbox = document.getElementById('lightbox');
if (lightbox) {
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTag = document.getElementById('lightboxTag');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const items = Array.from(document.querySelectorAll('.work-item'));
  let currentIndex = 0;

  let lastFocused = null;

  function openLightbox(index) {
    const item = items[index];
    if (!item) return;
    if (!lightbox.classList.contains('open')) lastFocused = document.activeElement;
    currentIndex = index;
    lightboxImg.alt = item.querySelector('img')?.alt || '';
    lightboxImg.src = item.dataset.img;
    lightboxTag.textContent = item.querySelector('.tag')?.textContent || '';
    lightboxTitle.textContent = item.querySelector('h4')?.textContent || '';
    lightboxTag.lang = item.querySelector('.tag')?.lang || '';
    lightboxTitle.lang = item.querySelector('h4')?.lang || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus({ preventScroll: true });
    // preload neighbours so arrows feel instant
    [-1, 1].forEach(d => { const n = items[(index + d + items.length) % items.length]; if (n) new Image().src = n.dataset.img; });
  }

  items.forEach((item, i) => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', T.view + (item.querySelector('h4')?.textContent || ''));
    item.addEventListener('click', () => openLightbox(i));
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus({ preventScroll: true });
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  function step(dir) {
    let next = currentIndex;
    for (let i = 0; i < items.length; i++) {
      next = (next + dir + items.length) % items.length;
      if (items[next].style.display !== 'none') break;
    }
    openLightbox(next);
  }
  lightboxPrev.addEventListener('click', () => step(-1));
  lightboxNext.addEventListener('click', () => step(1));

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'Tab') {
      // keep focus inside the dialog
      const f = [lightboxClose, lightboxPrev, lightboxNext];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // swipe on touch screens
  let touchX = null;
  lightbox.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  });
}

// ===================== Partner logo marquee (built from index.html assets) =====================
const partnerLogos = [
  { file: 'hilton.png', name: 'Hilton Istanbul Bosphorus' },
  { file: 'pg.png', name: 'P&G' },
  { file: 'mercedesbenz.png', name: 'Mercedes-Benz' },
  { file: 'diageo.jpg', name: 'Diageo Global Travel' },
  { file: 'toyota.png', name: 'Toyota' },
  { file: 'opel.png', name: 'Opel' },
  { file: 'total.png', name: 'Total' },
  { file: 'anadolugrubu.png', name: 'Anadolu Grubu' },
  { file: 'cci.png', name: 'Coca-Cola İçecek' },
  { file: 'petrolofisi.png', name: 'Petrol Ofisi' },
  { file: 'arcelik.png', name: 'Arçelik' },
  { file: 'arcelormittal.png', name: 'ArcelorMittal' },
  { file: 'arvato-bertelsmann.png', name: 'arvato Bertelsmann' },
  { file: 'getir.png', name: 'Getir' },
];

function buildMarquee(el, list) {
  if (!el) return;
  const doubled = [...list, ...list];
  el.innerHTML = doubled.map(l =>
    `<div class="logo-tile"><img src="${BASE}assets/logos/${l.file}" alt="${l.name}" loading="lazy"></div>`
  ).join('');
}
buildMarquee(document.getElementById('marqueeTop'), partnerLogos.slice(0, 7));
buildMarquee(document.getElementById('marqueeBottom'), partnerLogos.slice(7));

// ===================== FAQ accordion =====================
document.querySelectorAll('.faq-item').forEach(item => {
  item.querySelector('.faq-q').addEventListener('click', () => {
    const wasOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
});

// ===================== Contact form =====================
const eventTypesWrap = document.getElementById('eventTypes');
const eventTypeInput = document.getElementById('eventType');
if (eventTypesWrap) {
  eventTypesWrap.querySelectorAll('.event-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      eventTypesWrap.querySelectorAll('.event-chip').forEach(c => { c.classList.remove('sel'); c.setAttribute('aria-pressed', 'false'); });
      chip.classList.add('sel');
      chip.setAttribute('aria-pressed', 'true');
      eventTypeInput.value = chip.textContent;
    });
  });
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(contactForm).entries());
    const subject = encodeURIComponent(`${T.subject} — ${data.name || T.visitor}`);
    const bodyLines = [
      `${T.name}: ${data.name || '-'}`,
      `${T.company}: ${data.company || '-'}`,
      `${T.email}: ${data.email || '-'}`,
      `${T.phone}: ${data.phone || '-'}`,
      `${T.type}: ${data.eventType || '-'}`,
      `${T.date}: ${data.date || '-'}`,
      `${T.guests}: ${data.guests || '-'}`,
      '',
      `${T.message}:`,
      data.message || '-'
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:info@calciumorg.com?subject=${subject}&body=${body}`;

    const success = document.getElementById('formSuccess');
    if (success) success.classList.add('show');
  });
}

// ===================== Footer year =====================
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());
