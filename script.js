/* =====================================================
   GESTIONNA – Creative Lab
   Script Principal
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {
    initParticles();
    initNavbar();
    initMobileMenu();
    initScrollAnimations();
    initCounters();
    initFlipCards();
    initSmoothScroll();
    initContactForm();
    initParallax();
    initActiveNavLinks();
});

/* ---- PARTÍCULAS ---- */
function initParticles() {
    const container = document.getElementById('particles-container');
    if (!container) return;

    const count = window.innerWidth < 768 ? 25 : 50;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = (Math.random() * 20) + 's';
        particle.style.animationDuration = (14 + Math.random() * 12) + 's';
        container.appendChild(particle);
    }
}

/* ---- NAVBAR STICKY ---- */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    const handleScroll = debounce(() => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    }, 8);

    window.addEventListener('scroll', handleScroll, { passive: true });
}

/* ---- MENÚ MÓVIL ---- */
function initMobileMenu() {
    const toggle = document.getElementById('mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (!toggle || !menu) return;

    function closeMenu() {
        menu.classList.remove('active');
        document.body.style.overflow = '';
        const spans = toggle.querySelectorAll('span');
        spans[0].style.transform = '';
        spans[1].style.opacity = '';
        spans[2].style.transform = '';
    }

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.contains('active');

        if (isOpen) {
            closeMenu();
        } else {
            menu.classList.add('active');
            document.body.style.overflow = 'hidden';
            const spans = toggle.querySelectorAll('span');
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        }
    });

    mobileLinks.forEach(link => link.addEventListener('click', closeMenu));
}

/* ---- ANIMACIONES DE SCROLL (Intersection Observer) ---- */
function initScrollAnimations() {
    const options = {
        threshold: 0.1,
        rootMargin: '0px 0px -80px 0px'
    };

    // Elementos simples con reveal
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, options);

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // Cards con efecto stagger
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const parent = entry.target.closest(
                    '.services-grid, .cases-grid, .testimonials-grid'
                );

                if (parent) {
                    const cards = parent.querySelectorAll('.reveal-card, .case-card, .testimonial-card');
                    cards.forEach((card, index) => {
                        setTimeout(() => card.classList.add('revealed'), index * 110);
                    });
                } else {
                    entry.target.classList.add('revealed');
                }

                cardObserver.unobserve(entry.target);
            }
        });
    }, options);

    document.querySelectorAll('.reveal-card').forEach(card => cardObserver.observe(card));

    // Testimonials y case cards (sin la clase reveal-card pero necesitan reveal)
    const extraObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const siblings = entry.target.parentElement.querySelectorAll(
                    '.case-card:not(.revealed), .testimonial-card:not(.revealed)'
                );
                siblings.forEach((el, i) => {
                    el.style.opacity = '0';
                    el.style.transform = 'translateY(28px)';
                    el.style.transition = `opacity 0.7s 0.1s ease, transform 0.7s 0.1s ease`;
                    setTimeout(() => {
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0)';
                        el.classList.add('revealed');
                    }, i * 120);
                });
                extraObserver.unobserve(entry.target);
            }
        });
    }, options);

    const firstCaseCard = document.querySelector('.case-card');
    const firstTestimonial = document.querySelector('.testimonial-card');
    if (firstCaseCard) extraObserver.observe(firstCaseCard);
    if (firstTestimonial) extraObserver.observe(firstTestimonial);
}

/* ---- CONTADORES ANIMADOS ---- */
function initCounters() {
    const counters = document.querySelectorAll('.counter');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));
}

function animateCounter(element, duration = 2000) {
    const target = parseInt(element.dataset.target);
    const increment = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

/* ---- FLIP CARDS (soporte mobile con tap) ---- */
function initFlipCards() {
    const flipCards = document.querySelectorAll('.service-card-flip');

    flipCards.forEach(card => {
        card.addEventListener('click', () => {
            // Solo activar click en mobile/tablet (hover funciona en desktop)
            if (window.innerWidth <= 1024) {
                const isFlipped = card.classList.contains('flipped');

                // Cerrar otras cards
                flipCards.forEach(other => {
                    if (other !== card) other.classList.remove('flipped');
                });

                card.classList.toggle('flipped', !isFlipped);
            }
        });
    });

    // Cerrar al hacer click fuera
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && !e.target.closest('.service-card-flip')) {
            flipCards.forEach(card => card.classList.remove('flipped'));
        }
    });
}

/* ---- SMOOTH SCROLL ---- */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href === '#') return;

            e.preventDefault();
            const target = document.querySelector(href);

            if (target) {
                const navHeight = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });
}

/* ---- FORMULARIO DE CONTACTO ---- */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const btn = form.querySelector('.btn-primary');
        const originalHTML = btn.innerHTML;

        // Si el usuario ingresó su WhatsApp, actualizar el href del botón
        const phoneInput = document.getElementById('phone-input');
        if (phoneInput && phoneInput.value.trim()) {
            const phone = phoneInput.value.trim().replace(/[\s\-\+\(\)]/g, '');
            const waBtn = document.querySelector('.btn-whatsapp');
            if (waBtn && !waBtn.href.includes(phone)) {
                const msg = encodeURIComponent('Hola GESTIONNA, completé el formulario y me interesa agendar una sesión estratégica gratuita.');
                waBtn.href = `https://wa.me/${phone}?text=${msg}`;
            }
        }

        btn.innerHTML = '✓ Enviado — Te contactaremos en 24h';
        btn.style.background = 'linear-gradient(135deg, #15803d, #22c55e)';
        btn.style.animation = 'none';
        btn.disabled = true;

        setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.style.background = '';
            btn.style.animation = '';
            btn.disabled = false;
            form.reset();
        }, 4500);
    });
}

/* ---- PARALLAX SUAVE ---- */
function initParallax() {
    const heroVisual = document.querySelector('.hero-visual');
    if (!heroVisual) return;

    window.addEventListener('scroll', debounce(() => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight) {
            heroVisual.style.transform = `translateY(${scrolled * 0.12}px)`;
        }
    }, 5), { passive: true });
}

/* ---- NAV LINKS ACTIVOS ---- */
function initActiveNavLinks() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(section => sectionObserver.observe(section));
}

/* ---- UTILIDAD: DEBOUNCE ---- */
function debounce(func, wait) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}
