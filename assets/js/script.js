(function () {
  "use strict";

  function isExternalLink(href) {
    return href && (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:'));
  }

  function allowDefaultNavigation(href) {
    if (!href) return true;
    if (isExternalLink(href) || href.startsWith('#') || href.endsWith('.html') || href === '' || href === '/') {
      return true;
    }
    return false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle && navMenu) {
      navToggle.addEventListener('click', function () {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
      });

      document.addEventListener('click', function (e) {
        if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
          navMenu.classList.remove('active');
          navToggle.classList.remove('active');
        }
      });
    }

    navLinks.forEach(link => {
      link.addEventListener('click', function () {
        if (navToggle && navMenu) {
          navToggle.classList.remove('active');
          navMenu.classList.remove('active');
        }
      });
    });

    if (navbar) {
      window.addEventListener('scroll', function () {
        if (window.scrollY > 100) navbar.classList.add('scrolled'); else navbar.classList.remove('scrolled');
      });
    }

    // Smooth scroll for hash anchors
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href && href !== '#' && href.length > 1) {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            const headerOffset = 100;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
            history.pushState(null, '', href);
          }
        }
      });
    });

    // Do not intercept normal navigation to .html/external/hash links
    document.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href) return;
        if (allowDefaultNavigation(href)) return;
        // Intercept SPA routes here if needed (none by default)
      });
    });

    // Form handling (if present)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(this);
        const data = Object.fromEntries(formData.entries());
        const required = ['name','email','services','message'];
        const missing = required.filter(f => !data[f] || data[f].trim() === '');
        if (missing.length) { alert('Please fill: ' + missing.join(', ')); return; }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) { alert('Enter a valid email'); return; }
        showSuccessMessage();
        this.reset();
      });
    }

    function showSuccessMessage() {
      const successDiv = document.createElement('div');
      successDiv.innerHTML = `
        <div style="
          position: fixed; top:50%; left:50%; transform: translate(-50%,-50%);
          background:#111;color:#fff;padding:1.5rem;border-radius:10px;border:2px solid #e53935;
          z-index:10000; text-align:center; width:360px; max-width:90%;
        ">
          <h3 style="color:#e53935;margin-bottom:0.75rem;">Thank You!</h3>
          <p>Your consultation request has been submitted. We'll get back to you within 24 hours.</p>
          <button id="close-success" style="margin-top:1rem;padding:0.5rem 1rem;background:#e53935;color:#fff;border:none;border-radius:6px;cursor:pointer;">Close</button>
        </div>`;
      document.body.appendChild(successDiv);
      document.getElementById('close-success').addEventListener('click', () => successDiv.remove());
      setTimeout(() => { if (successDiv.parentNode) successDiv.remove(); }, 5000);
    }

    // Animations & lazy loading (kept simple)
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.service-card, .differentiator, .process-step, .contact-method').forEach(el => {
      el.style.opacity = '0'; el.style.transform = 'translateY(30px)'; el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });

    document.querySelectorAll('img').forEach(img => {
      img.style.opacity = '0'; img.style.transition = 'opacity 0.3s ease';
      img.addEventListener('load', function(){ this.style.opacity = '1'; });
      img.addEventListener('error', function(){ this.style.display='none'; console.warn('Img failed:', this.src); });
    });

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
            obs.unobserve(img);
          }
        });
      });
      document.querySelectorAll('img[data-src]').forEach(i => imageObserver.observe(i));
    }

    // Misc UX
    window.addEventListener('beforeunload', () => { document.body.style.opacity='0.5'; document.body.style.transition='opacity 0.3s ease'; });
    const heroBg = document.querySelector('.hero-background');
    if (heroBg) window.addEventListener('scroll', () => { heroBg.style.transform = `translateY(${window.pageYOffset * -0.5}px)`; });

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
      link.classList.remove('active');
      const linkPage = (link.getAttribute('href')||'').split('/').pop();
      if (linkPage === currentPage || (currentPage === '' && linkPage === 'index.html')) link.classList.add('active');
    });

    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mouseenter', () => btn.style.transform = 'translateY(-2px) scale(1.02)');
      btn.addEventListener('mouseleave', () => btn.style.transform = 'translateY(0) scale(1)');
    });

    // Stats counter
    const stats = document.querySelectorAll('.stat-number');
    if (stats.length) {
      const sObs = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const t = entry.target; const num = parseInt((t.textContent||'0').replace(/\D/g,''))||0;
            let cur = 0; const inc = Math.max(1, Math.floor(num/50));
            const timer = setInterval(()=>{ cur += inc; if (cur>=num){ clearInterval(timer); t.textContent = num; } else t.textContent = Math.floor(cur); }, 30);
            obs.unobserve(t);
          }
        });
      }, { threshold: 0.5 });
      stats.forEach(s => sObs.observe(s));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu && navMenu.classList.contains('active')) { if (navToggle) navToggle.classList.remove('active'); navMenu.classList.remove('active'); }
    });

    document.querySelectorAll('a[href^="http"]').forEach(link => {
      try { if (!link.hostname.includes(window.location.hostname)) { link.setAttribute('target','_blank'); link.setAttribute('rel','noopener noreferrer'); } } catch (err) {}
    });

  }); // DOMContentLoaded
})();