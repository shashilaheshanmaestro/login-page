/* =========================================
   CLAUDE CODE LANDING PAGE — MAIN SCRIPT
   ========================================= */

'use strict';

// =========================================
// NAVIGATION
// =========================================
const initNavigation = () => {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav__hamburger');
  const mobileMenu = document.querySelector('.nav__mobile');
  const mobileLinks = document.querySelectorAll('.nav__mobile-link');

  if (!nav) return;

  // Scroll-based nav styling
  let lastScrollY = window.scrollY;

  const handleScroll = () => {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 60) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check

  // Mobile menu toggle
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const isOpen = hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu on link click
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Close on escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      const navHeight = nav.offsetHeight;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });
};

// =========================================
// TYPEWRITER EFFECT
// =========================================
const initTypewriter = () => {
  const el = document.querySelector('.hero__typewriter');
  if (!el) return;

  const phrases = [
    'Code Faster',
    'Debug Smarter',
    'Ship Sooner',
    'Build More',
    'Think Bigger',
  ];

  let currentPhrase = 0;
  let currentChar = 0;
  let isDeleting = false;
  let timeout;

  const type = () => {
    const phrase = phrases[currentPhrase];

    if (isDeleting) {
      currentChar--;
      el.textContent = phrase.slice(0, currentChar);
    } else {
      currentChar++;
      el.textContent = phrase.slice(0, currentChar);
    }

    let delay = isDeleting ? 50 : 80;

    if (!isDeleting && currentChar === phrase.length) {
      delay = 2000; // Pause at end
      isDeleting = true;
    } else if (isDeleting && currentChar === 0) {
      isDeleting = false;
      currentPhrase = (currentPhrase + 1) % phrases.length;
      delay = 300;
    }

    timeout = setTimeout(type, delay);
  };

  // Start after a brief delay
  setTimeout(type, 1000);

  return () => clearTimeout(timeout);
};

// =========================================
// TERMINAL ANIMATION
// =========================================
const initTerminal = () => {
  const terminal = document.querySelector('.hero__terminal-body');
  if (!terminal) return;

  const lines = [
    { type: 'cmd', prompt: '❯', text: 'claude-code init my-project' },
    { type: 'output', text: '  Initializing project...' },
    { type: 'output', text: '  Analyzing codebase structure...' },
    { type: 'success', text: '  ✓ Ready. 1,247 files indexed' },
    { type: 'empty' },
    { type: 'cmd', prompt: '❯', text: 'claude-code fix bug --auto' },
    { type: 'output', text: '  Scanning for issues...' },
    { type: 'output', text: '  Found 3 bugs in auth.ts, api.js' },
    { type: 'success', text: '  ✓ All bugs fixed. Tests passing.' },
    { type: 'empty' },
    { type: 'cmd', prompt: '❯', text: 'claude-code ship' },
    { type: 'success', text: '  ✓ Deployed to production 🚀' },
  ];

  terminal.innerHTML = '';
  let delay = 200;

  lines.forEach((line, i) => {
    const lineDelay = delay;
    delay += line.type === 'empty' ? 100 : 350 + Math.random() * 150;

    setTimeout(() => {
      const el = document.createElement('div');

      if (line.type === 'empty') {
        el.style.height = '0.5rem';
        terminal.appendChild(el);
        return;
      }

      el.style.animationDelay = '0ms';

      if (line.type === 'cmd') {
        el.className = 'terminal-line';
        el.innerHTML = `<span class="terminal-prompt">${line.prompt}</span><span class="terminal-cmd"> ${line.text}</span>`;
      } else if (line.type === 'output') {
        el.className = 'terminal-output';
        el.textContent = line.text;
      } else if (line.type === 'success') {
        el.className = 'terminal-success';
        el.textContent = line.text;
      }

      el.style.opacity = '0';
      el.style.transition = 'opacity 0.3s ease';
      terminal.appendChild(el);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.opacity = '1';
        });
      });

      // Scroll terminal to bottom
      terminal.scrollTop = terminal.scrollHeight;
    }, lineDelay);
  });
};

// =========================================
// SCROLL REVEAL
// =========================================
const initScrollReveal = () => {
  const elements = document.querySelectorAll('.reveal, .step');

  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Don't unobserve to prevent re-animation
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
};

// =========================================
// COUNTER ANIMATION
// =========================================
const initCounters = () => {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.counter);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const duration = 2000;
    const start = performance.now();

    const isFloat = target % 1 !== 0;

    const update = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = prefix + (isFloat ? target.toFixed(1) : target.toLocaleString()) + suffix;
      }
    };

    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
};

// =========================================
// FEATURE CARD TILT EFFECT
// =========================================
const initCardTilt = () => {
  const cards = document.querySelectorAll('.feature-card');

  cards.forEach(card => {
    let bounds;

    const update = (e) => {
      if (!bounds) bounds = card.getBoundingClientRect();

      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      const centerX = bounds.width / 2;
      const centerY = bounds.height / 2;

      const rotateX = (mouseY - centerY) / centerY * -5;
      const rotateY = (mouseX - centerX) / centerX * 5;

      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    };

    card.addEventListener('mouseenter', (e) => {
      bounds = card.getBoundingClientRect();
      card.style.transition = 'none';
    });

    card.addEventListener('mousemove', update);

    card.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.4s ease, border-color 0.3s ease, box-shadow 0.3s ease, background 0.3s ease';
      card.style.transform = '';
      bounds = null;
    });
  });
};

// =========================================
// TESTIMONIALS MARQUEE CLONE
// =========================================
const initMarquee = () => {
  const track = document.querySelector('.testimonials__track');
  if (!track) return;

  // Clone items for seamless loop
  const items = track.children;
  const itemCount = items.length;

  for (let i = 0; i < itemCount; i++) {
    const clone = items[i].cloneNode(true);
    track.appendChild(clone);
  }
};

// =========================================
// ACTIVE NAV LINK ON SCROLL
// =========================================
const initActiveNavLink = () => {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.classList.toggle(
              'nav__link--active',
              link.getAttribute('href') === `#${entry.target.id}`
            );
          });
        }
      });
    },
    {
      threshold: 0.4,
      rootMargin: '-80px 0px -40% 0px',
    }
  );

  sections.forEach(section => observer.observe(section));
};

// =========================================
// CURSOR GLOW EFFECT (desktop)
// =========================================
const initCursorGlow = () => {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const glow = document.createElement('div');
  glow.style.cssText = `
    position: fixed;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    pointer-events: none;
    background: radial-gradient(circle, rgba(124, 77, 255, 0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    z-index: 1;
    transition: opacity 0.3s ease;
    opacity: 0;
  `;
  document.body.appendChild(glow);

  let mouseX = 0;
  let mouseY = 0;
  let glowX = 0;
  let glowY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.style.opacity = '1';
  });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });

  const animate = () => {
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;
    glow.style.left = glowX + 'px';
    glow.style.top = glowY + 'px';
    requestAnimationFrame(animate);
  };

  animate();
};

// =========================================
// COPY CODE BUTTON
// =========================================
const initCopyButtons = () => {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        const originalText = btn.innerHTML;
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!';
        btn.style.color = 'var(--color-green)';
        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.color = '';
        }, 2000);
      } catch (err) {
        console.warn('Copy failed:', err);
      }
    });
  });
};

// =========================================
// SCROLL PROGRESS BAR
// =========================================
const initScrollProgress = () => {
  const bar = document.createElement('div');
  bar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 2px;
    background: linear-gradient(90deg, #7c4dff, #00d4ff);
    z-index: 9999;
    width: 0%;
    transition: width 0.1s linear;
    pointer-events: none;
  `;
  document.body.appendChild(bar);

  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    bar.style.width = Math.min(progress, 100) + '%';
  }, { passive: true });
};

// =========================================
// INIT ALL
// =========================================
const init = () => {
  initNavigation();
  initTypewriter();
  initTerminal();
  initScrollReveal();
  initCounters();
  initCardTilt();
  initMarquee();
  initActiveNavLink();
  initCursorGlow();
  initCopyButtons();
  initScrollProgress();
};

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
