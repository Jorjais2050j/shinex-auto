/* ===================================================
   ShineX Auto — script.js
   Interactividad: Navbar, Menú Móvil, Antes/Después,
   Scroll suave, Animaciones de entrada
   =================================================== */

'use strict';

// ===================================================
// 1. NAVBAR — SCROLL EFFECT
// ===================================================
const navbar = document.getElementById('navbar');

function handleNavbarScroll() {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });


// ===================================================
// 2. MENÚ HAMBURGUESA (MÓVIL)
// ===================================================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

function toggleMobileMenu() {
  const isOpen = mobileMenu.classList.contains('open');

  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

function openMobileMenu() {
  mobileMenu.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden'; // Evitar scroll del fondo
}

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', toggleMobileMenu);


// ===================================================
// 3. SCROLL SUAVE — TODOS LOS ENLACES INTERNOS
// ===================================================
const allNavLinks = document.querySelectorAll(
  '.nav-link, .mobile-link, a[href^="#"]'
);

allNavLinks.forEach(link => {
  link.addEventListener('click', function (e) {
    const href = this.getAttribute('href');

    // Solo procesar enlaces internos con #
    if (!href || !href.startsWith('#')) return;

    const targetId = href.slice(1);
    if (!targetId) return;

    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;

    e.preventDefault();

    // Cerrar menú móvil si está abierto
    closeMobileMenu();

    // Calcular offset considerando la altura del navbar
    const navHeight = navbar.offsetHeight;
    const targetTop = targetEl.getBoundingClientRect().top + window.pageYOffset - navHeight;

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth'
    });
  });
});


// ===================================================
// 4. ANTES/DESPUÉS — SLIDER INTERACTIVO
// ===================================================
function initBeforeAfterSliders() {
  const sliderCount = 3; // Cantidad de sliders en la galería

  for (let i = 0; i < sliderCount; i++) {
    const container = document.querySelector(`[data-index="${i}"] .ba-container`);
    const beforeDiv  = document.getElementById(`baSlider${i}`);
    const handle     = document.getElementById(`handle${i}`);

    if (!container || !beforeDiv || !handle) continue;

    let isDragging = false;
    let startPosition = 50; // porcentaje inicial

    // Función central: actualizar la posición del slider
    function setSliderPosition(percent) {
      const clamped = Math.max(2, Math.min(98, percent));
      beforeDiv.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
      handle.style.left = `${clamped}%`;
    }

    // Obtener el % desde el evento (mouse o touch)
    function getPercentFromEvent(event) {
      const rect = container.getBoundingClientRect();
      const clientX = event.touches ? event.touches[0].clientX : event.clientX;
      const relativeX = clientX - rect.left;
      return (relativeX / rect.width) * 100;
    }

    // — Eventos Mouse —
    container.addEventListener('mousedown', (e) => {
      isDragging = true;
      container.style.cursor = 'ew-resize';
      setSliderPosition(getPercentFromEvent(e));
    });

    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      setSliderPosition(getPercentFromEvent(e));
    });

    document.addEventListener('mouseup', () => {
      isDragging = false;
      container.style.cursor = 'ew-resize';
    });

    // — Eventos Touch —
    container.addEventListener('touchstart', (e) => {
      isDragging = true;
      setSliderPosition(getPercentFromEvent(e));
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      setSliderPosition(getPercentFromEvent(e));
    }, { passive: true });

    container.addEventListener('touchend', () => {
      isDragging = false;
    });

    // Posición inicial al 50%
    setSliderPosition(startPosition);
  }
}


// ===================================================
// 5. ANIMACIONES DE ENTRADA (Intersection Observer)
// ===================================================
function initScrollAnimations() {
  const animatables = document.querySelectorAll(
    '.card, .why-item, .testimonio-card, .before-after-card, .info-block, .section-header'
  );

  // Añadir clase inicial
  animatables.forEach((el, index) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(28px)';
    el.style.transition = `opacity 0.6s ease ${(index % 4) * 0.1}s, transform 0.6s ease ${(index % 4) * 0.1}s`;
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  animatables.forEach(el => observer.observe(el));
}


// ===================================================
// 6. CONTADOR ANIMADO — STATS DEL HERO
// ===================================================
function animateCounter(el, target, suffix = '', duration = 1800) {
  const start = 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Ease out
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);

    el.textContent = current + suffix;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target + suffix;
    }
  }

  requestAnimationFrame(update);
}

function initStatsCounter() {
  const statsSection = document.querySelector('.hero-stats');
  if (!statsSection) return;

  const observed = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Contador de reviews
          const reviewEl = document.querySelector('.stat-number');
          if (reviewEl) {
            const icon = reviewEl.querySelector('i');
            const iconHTML = icon ? icon.outerHTML : '';
            reviewEl.textContent = '';
            if (icon) reviewEl.appendChild(icon.cloneNode(true));

            // No animamos decimales, solo mostramos
            reviewEl.innerHTML = `4.9${iconHTML}`;
          }

          observed.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  observed.observe(statsSection);
}


// ===================================================
// 7. CIERRE DE MENÚ AL HACER CLIC FUERA
// ===================================================
document.addEventListener('click', function (e) {
  const isInsideMenu = mobileMenu.contains(e.target);
  const isHamburger  = hamburger.contains(e.target);

  if (!isInsideMenu && !isHamburger && mobileMenu.classList.contains('open')) {
    closeMobileMenu();
  }
});


// ===================================================
// 8. HIGHLIGHT LINK ACTIVO según scroll
// ===================================================
function initActiveNavLink() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observerOptions = {
    rootMargin: `-${navbar.offsetHeight}px 0px -60% 0px`,
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${id}`) {
            link.style.color = 'var(--accent)';
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => sectionObserver.observe(section));
}


// ===================================================
// 9. LOADER — Pequeño efecto de entrada al cargar
// ===================================================
function initPageLoad() {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';

  window.addEventListener('load', () => {
    setTimeout(() => {
      document.body.style.opacity = '1';
    }, 50);
  });
}


// ===================================================
// INICIALIZACIÓN
// ===================================================
document.addEventListener('DOMContentLoaded', () => {
  initBeforeAfterSliders();
  initScrollAnimations();
  initActiveNavLink();
  handleNavbarScroll(); // Estado inicial del navbar
});

initPageLoad(); // Se ejecuta inmediatamente para el fade-in