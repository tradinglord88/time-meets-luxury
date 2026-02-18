/* ===========================
   TIME MEETS LUXURY WATCHES
   Enterprise JavaScript
   =========================== */

document.addEventListener('DOMContentLoaded', () => {

  // --- Preloader ---
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 2000);
  });
  // Fallback in case load event already fired
  setTimeout(() => {
    preloader.classList.add('hidden');
  }, 3000);

  // --- Navbar Scroll ---
  const navbar = document.querySelector('.navbar');
  const backToTop = document.querySelector('.back-to-top');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    if (scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    if (scrollY > 500) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  // --- Back to Top ---
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // --- Mobile Navigation ---
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');

  navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
    document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navToggle.classList.remove('active');
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // --- Smooth Scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        const offset = navbar.offsetHeight + 20;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // --- Scroll Reveal ---
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // --- Counter Animation ---
  const counters = document.querySelectorAll('.counter');
  let counterStarted = false;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !counterStarted) {
        counterStarted = true;
        counters.forEach(counter => {
          const target = parseInt(counter.getAttribute('data-target'));
          const suffix = counter.getAttribute('data-suffix') || '';
          const duration = 2000;
          const step = target / (duration / 16);
          let current = 0;

          const updateCounter = () => {
            current += step;
            if (current < target) {
              counter.textContent = Math.floor(current) + suffix;
              requestAnimationFrame(updateCounter);
            } else {
              counter.textContent = target + suffix;
            }
          };
          updateCounter();
        });
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => counterObserver.observe(el));

  // --- Testimonial Slider ---
  const testimonials = document.querySelectorAll('.testimonial-item');
  const dots = document.querySelectorAll('.testimonial-dot');
  let currentTestimonial = 0;
  let testimonialInterval;

  function showTestimonial(index) {
    testimonials.forEach(t => t.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    testimonials[index].classList.add('active');
    dots[index].classList.add('active');
    currentTestimonial = index;
  }

  function nextTestimonial() {
    const next = (currentTestimonial + 1) % testimonials.length;
    showTestimonial(next);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      showTestimonial(i);
      clearInterval(testimonialInterval);
      testimonialInterval = setInterval(nextTestimonial, 6000);
    });
  });

  if (testimonials.length > 0) {
    testimonialInterval = setInterval(nextTestimonial, 6000);
  }

  // --- Gallery Lightbox with Prev/Next ---
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('img');
    const lightboxClose = lightbox.querySelector('.lightbox-close');
    const lightboxPrev = lightbox.querySelector('.lightbox-prev');
    const lightboxNext = lightbox.querySelector('.lightbox-next');
    let currentGalleryItems = [];
    let currentLightboxIndex = 0;

    function openLightbox(items, index) {
      currentGalleryItems = items;
      currentLightboxIndex = index;
      const img = items[index].querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
      updateLightboxArrows();
    }

    function updateLightboxArrows() {
      if (lightboxPrev) lightboxPrev.style.display = currentGalleryItems.length > 1 ? 'flex' : 'none';
      if (lightboxNext) lightboxNext.style.display = currentGalleryItems.length > 1 ? 'flex' : 'none';
    }

    function lightboxNavigate(direction) {
      if (currentGalleryItems.length === 0) return;
      currentLightboxIndex = (currentLightboxIndex + direction + currentGalleryItems.length) % currentGalleryItems.length;
      const img = currentGalleryItems[currentLightboxIndex].querySelector('img');
      lightboxImg.style.opacity = '0';
      setTimeout(() => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxImg.style.opacity = '1';
      }, 150);
    }

    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }

    // Bind gallery-item clicks (homepage gallery)
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    galleryItems.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(galleryItems, i));
    });

    // Bind full-gallery-item clicks (gallery page)
    const fullGalleryItems = Array.from(document.querySelectorAll('.full-gallery-item'));
    fullGalleryItems.forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(fullGalleryItems, i));
    });

    if (lightboxPrev) lightboxPrev.addEventListener('click', () => lightboxNavigate(-1));
    if (lightboxNext) lightboxNext.addEventListener('click', () => lightboxNavigate(1));
    lightboxClose.addEventListener('click', closeLightbox);

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lightboxNavigate(-1);
      if (e.key === 'ArrowRight') lightboxNavigate(1);
    });
  }

  // --- Form Handling ---
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('.form-submit');
      const originalText = btn.textContent;
      btn.textContent = 'SENDING...';
      btn.disabled = true;

      const formData = new FormData(contactForm);
      const data = {
        first_name: formData.get('firstName'),
        last_name: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        interest: formData.get('interest'),
        message: formData.get('message')
      };

      try {
        const res = await fetch('/api/contacts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Failed to send');
        btn.textContent = 'MESSAGE SENT';
        btn.style.background = '#2ecc71';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
          contactForm.reset();
        }, 3000);
      } catch (err) {
        btn.textContent = 'SEND FAILED';
        btn.style.background = '#e74c3c';
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }
    });
  }

  // --- Newsletter Form ---
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = newsletterForm.querySelector('button');
      const input = newsletterForm.querySelector('input');
      btn.textContent = 'SUBSCRIBED';
      input.value = '';
      setTimeout(() => {
        btn.textContent = 'SUBSCRIBE';
      }, 3000);
    });
  }

  // --- Active Nav Link Detection ---
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a:not(.nav-cta)').forEach(link => {
    const href = link.getAttribute('href');
    if (currentPage === 'index.html' || currentPage === '') {
      // On homepage, don't highlight any — scroll-based could be added later
    } else if (href === currentPage || href.endsWith('/' + currentPage)) {
      link.classList.add('active-link');
    }
  });

  // --- Brand Marquee: duplicate for seamless loop ---
  const track = document.querySelector('.brands-track');
  if (track) {
    const items = track.innerHTML;
    track.innerHTML = items + items;
  }

});
