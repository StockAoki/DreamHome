/* ============================================================
   Dream Home — Barbería & Social Club
   main.js
   ============================================================ */

/* ── NAV SCROLL ────────────────────────────────────────── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
});

/* ── HAMBURGER / MOBILE MENU ───────────────────────────── */
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const menuClose  = document.getElementById('menu-close');

function openMenu() {
  mobileMenu.classList.add('open');
  document.body.style.overflow = 'hidden';
  hamburger.setAttribute('aria-expanded', 'true');
  hamburger.setAttribute('aria-label', 'Cerrar menú');
}
function closeMenu() {
  mobileMenu.classList.remove('open');
  document.body.style.overflow = '';
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.setAttribute('aria-label', 'Abrir menú');
}

hamburger.addEventListener('click', openMenu);
menuClose.addEventListener('click', closeMenu);

// Cerrar al hacer click en un link
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', closeMenu);
});

// Cerrar al hacer click fuera del panel
mobileMenu.addEventListener('click', (e) => {
  if (e.target === mobileMenu) closeMenu();
});

// Cerrar con Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});

/* ── SCROLL REVEAL ─────────────────────────────────────── */
/* ── TEMPORADA — al pasar la fecha de data-hasta: las imágenes con
   data-src-normal vuelven a su versión normal; el resto se elimina ── */
document.querySelectorAll('[data-hasta]').forEach(el => {
  if (new Date() < new Date(el.dataset.hasta + 'T00:00:00')) return;
  if (el.dataset.srcNormal) el.src = el.dataset.srcNormal;
  else el.remove();
});

const reveals  = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

reveals.forEach(el => observer.observe(el));

/* ── GALLERY CLIP-PATH REVEAL ──────────────────────────── */
const galleryItems = document.querySelectorAll('.gallery-item');

function revealGalleryItem(el) {
  if (!el.classList.contains('visible')) {
    el.classList.add('visible');
  }
}

function checkGalleryItems() {
  galleryItems.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      revealGalleryItem(el);
    }
  });
}

const galleryObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      revealGalleryItem(entry.target);
      galleryObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05, rootMargin: '0px 0px -5% 0px' });

galleryItems.forEach(el => galleryObserver.observe(el));

window.addEventListener('scroll', checkGalleryItems, { passive: true });
checkGalleryItems();

/* ── REVIEWS CAROUSEL (swipe + auto 6 s) ──────────────── */
(function () {
  const track    = document.getElementById('reviews-track');
  const dotsWrap = document.getElementById('reviews-dots');
  if (!track || !dotsWrap) return;

  const cards = Array.from(track.querySelectorAll('.review-card'));
  let current = 0;
  let timer   = null;
  let touchX  = 0;

  cards.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'reviews-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => { goTo(i); resetTimer(); });
    dotsWrap.appendChild(dot);
  });

  const dots = dotsWrap.querySelectorAll('.reviews-dot');

  function goTo(index) {
    cards[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + cards.length) % cards.length;
    cards[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 6000);
  }

  goTo(0);
  resetTimer();

  track.addEventListener('touchstart', e => {
    touchX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', e => {
    const delta = touchX - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      goTo(delta > 0 ? current + 1 : current - 1);
      resetTimer();
    }
  }, { passive: true });
})();

/* ── TEAM SCROLL DOTS ──────────────────────────────────── */
const teamGrid = document.getElementById('team-grid');
const teamDots = document.getElementById('team-dots');

if (teamGrid && teamDots) {
  const swipeHint    = document.getElementById('team-swipe-hint');
  const cards        = teamGrid.querySelectorAll('.team-card');
  const mobileQuery  = window.matchMedia('(max-width: 600px)');
  let hintInitialized = false;

  function buildDots() {
    teamDots.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('div');
      dot.className = 'team-dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => {
        cards[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      });
      teamDots.appendChild(dot);
    });
  }

  function updateActiveDot() {
    const dots = teamDots.querySelectorAll('.team-dot');
    if (!dots.length) return;
    const cardWidth = cards[0].offsetWidth + 12;
    const active = Math.round(teamGrid.scrollLeft / cardWidth);
    dots.forEach((d, i) => d.classList.toggle('active', i === active));
  }

  function handleMediaChange(e) {
    if (e.matches) {
      buildDots();
      if (!hintInitialized && swipeHint) {
        teamGrid.addEventListener('scroll', () => swipeHint.classList.add('hidden'), { passive: true, once: true });
        setTimeout(() => swipeHint.classList.add('hidden'), 6000);
        hintInitialized = true;
      }
    } else {
      teamDots.innerHTML = '';
    }
  }

  teamGrid.addEventListener('scroll', updateActiveDot, { passive: true });
  mobileQuery.addEventListener('change', handleMediaChange);
  handleMediaChange(mobileQuery);
}

/* ── MODAL PRODUCTOS ──────────────────────────────────── */
const modalOverlay  = document.getElementById('productos-modal');
const modalOpenBtn  = document.getElementById('productos-modal-btn');
const modalCloseBtn = document.getElementById('productos-modal-close');

function openProductosModal() {
  modalOverlay.classList.add('open');
  modalOverlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  modalCloseBtn.focus();
}

function closeProductosModal() {
  modalOverlay.classList.remove('open');
  modalOverlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

if (modalOverlay && modalOpenBtn) {
  modalOpenBtn.addEventListener('click', openProductosModal);
  modalCloseBtn.addEventListener('click', closeProductosModal);
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeProductosModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('open')) closeProductosModal();
  });
}

/* ── ANALYTICS — TRACKING DE EVENTOS ──────────────────── */
function trackLocation(el) {
  if (el.closest('#reservar'))       return 'seccion_reservar';
  if (el.closest('.footer-bottom'))  return 'footer';
  if (el.closest('footer'))          return 'footer';
  if (el.closest('#hero'))           return 'hero';
  if (el.closest('.mini-cta'))       return 'mini_cta';
  if (el.closest('#contacto'))       return 'contacto';
  if (el.closest('#mobile-menu'))    return 'menu_movil';
  if (el.closest('nav'))             return 'nav';
  if (el.closest('#productos'))      return 'productos';
  if (el.closest('#temporada'))      return 'temporada';
  return 'otro';
}

document.addEventListener('click', function(e) {
  const link = e.target.closest('a[href]');
  if (!link || typeof gtag === 'undefined') return;

  const href = link.href || '';

  if (href.includes('puntia.app')) {
    gtag('event', 'click_reserva', {
      link_location: trackLocation(link),
      link_text: link.textContent.trim()
    });
  }

  if (href.includes('wa.me')) {
    const productoNombre = link.closest('[data-producto]')
      ? link.closest('[data-producto]').dataset.producto
      : null;
    gtag('event', 'click_whatsapp', {
      link_location: trackLocation(link),
      link_text: link.textContent.trim(),
      ...(productoNombre && { producto: productoNombre })
    });
  }

  if (href.includes('AlternativoStudio') || href.includes('alternativoStudio')) {
    gtag('event', 'click_alternativo_studio', {
      link_location: trackLocation(link)
    });
  }
});
