document.addEventListener('DOMContentLoaded', () => {
  /* ================= THEME TOGGLE ================= */
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const toggleIcon = themeToggleBtn.querySelector('i');

  const currentTheme = localStorage.getItem('theme');
  if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    toggleIcon.classList.remove('fa-moon');
    toggleIcon.classList.add('fa-sun');
  }

  themeToggleBtn.addEventListener('click', (e) => {
    document.body.classList.toggle('dark-mode');

    let theme = 'light';
    if (document.body.classList.contains('dark-mode')) {
      theme = 'dark';
      toggleIcon.classList.remove('fa-moon');
      toggleIcon.classList.add('fa-sun');
    } else {
      toggleIcon.classList.remove('fa-sun');
      toggleIcon.classList.add('fa-moon');
    }
    localStorage.setItem('theme', theme);

    // tiny spin feedback
    themeToggleBtn.classList.add('spin');
    setTimeout(() => themeToggleBtn.classList.remove('spin'), 650);
  });

  /* ================= TYPEWRITER EFFECT ================= */
  const typeTargets = document.querySelectorAll('.typing-effect');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  typeTargets.forEach((el) => {
    const fullText = (el.dataset.text || el.textContent || '').trim();
    if (!fullText) return;

    // If user prefers reduced motion, show text and hide caret immediately
    if (prefersReduced) {
      el.textContent = fullText;
      el.classList.add('no-caret');
      return;
    }

    const startDelay = 400;  // ms before typing starts
    const charDelay = 90;    // ms per character
    const endHold = 250;     // ms to wait after finishing before removing caret

    el.setAttribute('aria-label', fullText);
    el.textContent = '';

    // Ensure caret is visible while typing by removing the no-caret class
    el.classList.remove('no-caret');

    let i = 0;
    let timer = null;

    const startTyping = () => {
      timer = setInterval(() => {
        el.textContent += fullText.charAt(i);
        i += 1;
        if (i >= fullText.length) {
          clearInterval(timer);
          // small pause so the completed text is readable with caret, then hide caret
          setTimeout(() => {
            el.classList.add('no-caret'); // hide caret after typing completes
          }, endHold);
        }
      }, charDelay);
    };

    setTimeout(startTyping, startDelay);
  });

  /* ================= REVEAL-ON-SCROLL ================= */
  const revealables = document.querySelectorAll('.reveal, .skills-list .row');
  if (revealables.length) {
    [...revealables].forEach((el, i) => {
      el.style.transitionDelay = `${(i % 8) * 70}ms`;
    });

    if (!prefersReduced && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
          } else {
            entry.target.classList.remove('show');
          }
        });
      }, { root: null, threshold: 0.12 });

      revealables.forEach((el) => io.observe(el));
    } else {
      revealables.forEach((el) => el.classList.add('show'));
    }
  }

  /* ================= ACTIVE NAV ON SCROLL ================= */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.main-nav a');

  const setActive = () => {
    let current = '';
    sections.forEach(sec => {
      const top = window.scrollY;
      const offset = sec.offsetTop - 140;
      const height = sec.offsetHeight;
      if (top >= offset && top < offset + height) current = sec.id;
    });

    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
      if (isActive) link.style.setProperty('--underline', '100%');
      else link.style.removeProperty('--underline');
    });
  };
  window.addEventListener('scroll', setActive, { passive: true });
  setActive();

  /* ================= SCROLL PROGRESS BAR ================= */
  const progress = document.querySelector('.scroll-progress span');
  const onScroll = () => {
    const h = document.documentElement;
    const scrolled = (h.scrollTop) / (h.scrollHeight - h.clientHeight);
    progress.style.width = `${Math.max(0, Math.min(1, scrolled)) * 100}%`;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ================= PROJECT CARD TILT + SHINE ================= */
  const tilts = document.querySelectorAll('.project-card.tilt');
  const maxTilt = 8;
  tilts.forEach(card => {
    const shine = card.querySelector('.shine');

    const handleMove = (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const px = (e.clientX - cx) / (rect.width / 2);
      const py = (e.clientY - cy) / (rect.height / 2);
      const rx = (+py * maxTilt).toFixed(2);
      const ry = (-px * maxTilt).toFixed(2);
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
      const mx = ((e.clientX - rect.left) / rect.width) * 100;
      const my = ((e.clientY - rect.top) / rect.height) * 100;
      shine && shine.style.setProperty('--mx', `${mx}%`);
      shine && shine.style.setProperty('--my', `${my}%`);
    };

    const reset = () => {
      card.style.transform = '';
    };

    card.addEventListener('mousemove', handleMove);
    card.addEventListener('mouseleave', reset);
    card.addEventListener('mouseenter', (e) => handleMove(e));

    if (prefersReduced) {
      card.removeEventListener('mousemove', handleMove);
      card.removeEventListener('mouseleave', reset);
    }
  });

  /* ================= CTA ripple mouse position ================= */
  const ripples = document.querySelectorAll('.ripple');
  ripples.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      el.style.setProperty('--x', `${x}%`);
      el.style.setProperty('--y', `${y}%`);
    });
  });

  /* =====================================================================
         YOUR REQUESTED CHANGE: animate skills on scroll
     ===================================================================== */
  const skillRows = document.querySelectorAll('.skills-list .row');
  if ("IntersectionObserver" in window) {
    const srObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('in-view');
        else entry.target.classList.remove('in-view');
      });
    }, { threshold: 0.22 });

    skillRows.forEach(row => srObserver.observe(row));
  }

});
