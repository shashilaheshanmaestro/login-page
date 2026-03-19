'use strict';

/* ─── Ambient canvas ─────────────────────────────────────────────────── */
(function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H;
  const orbs = [];
  const ORB_COUNT = 5;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createOrb(i) {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 300 + 200,
      hue: [250, 260, 280, 290, 220][i % 5],
      sat: Math.random() * 20 + 50,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.06 + 0.03,
    };
  }

  resize();
  for (let i = 0; i < ORB_COUNT; i++) orbs.push(createOrb(i));

  function draw() {
    ctx.clearRect(0, 0, W, H);
    orbs.forEach(o => {
      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, `hsla(${o.hue},${o.sat}%,65%,${o.opacity})`);
      grad.addColorStop(1, `hsla(${o.hue},${o.sat}%,65%,0)`);
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      o.x += o.vx;
      o.y += o.vy;
      if (o.x < -o.r) o.x = W + o.r;
      if (o.x > W + o.r) o.x = -o.r;
      if (o.y < -o.r) o.y = H + o.r;
      if (o.y > H + o.r) o.y = -o.r;
    });
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  draw();
})();


/* ─── Nav scroll effect ──────────────────────────────────────────────── */
(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();


/* ─── Terminal typewriter ─────────────────────────────────────────────── */
(function initTerminal() {
  const cmdEl    = document.getElementById('typed-cmd');
  const cursorEl = document.getElementById('cursor');
  const outputEl = document.getElementById('terminal-output');
  if (!cmdEl || !outputEl) return;

  const sequences = [
    {
      cmd: 'agentcoder run "add OAuth2 to the API"',
      output: [
        { text: '  Cloning repo context...          ', cls: '' },
        { text: '  Planning 7 file changes           ', cls: 'info' },
        { text: '  Writing src/auth/oauth.ts         ', cls: '' },
        { text: '  Writing tests/auth.spec.ts        ', cls: '' },
        { text: '  All 24 tests passed               ', cls: 'success' },
        { text: '  PR #187 opened → github.com/...   ', cls: 'success' },
      ],
    },
    {
      cmd: 'agentcoder run "fix N+1 query in UserService"',
      output: [
        { text: '  Scanning ORM queries...           ', cls: '' },
        { text: '  Found 3 N+1 patterns              ', cls: 'warn' },
        { text: '  Refactoring eager load strategy   ', cls: '' },
        { text: '  Query time: 320ms → 18ms          ', cls: 'success' },
        { text: '  PR #188 opened → github.com/...   ', cls: 'success' },
      ],
    },
  ];

  let seqIdx = 0;

  function typeText(el, text, speed, cb) {
    let i = 0;
    el.textContent = '';
    const id = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) { clearInterval(id); cb && cb(); }
    }, speed);
  }

  function showOutput(lines, idx, cb) {
    if (idx >= lines.length) { cb && cb(); return; }
    const div = document.createElement('div');
    div.className = `output-line${lines[idx].cls ? ' ' + lines[idx].cls : ''}`;
    div.textContent = lines[idx].text;
    outputEl.appendChild(div);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => div.classList.add('visible'));
    });
    setTimeout(() => showOutput(lines, idx + 1, cb), 260);
  }

  function runSequence() {
    const seq = sequences[seqIdx % sequences.length];
    seqIdx++;
    outputEl.innerHTML = '';
    cursorEl.style.display = 'inline';

    typeText(cmdEl, seq.cmd, 38, () => {
      cursorEl.style.display = 'none';
      setTimeout(() => {
        showOutput(seq.output, 0, () => {
          setTimeout(runSequence, 3000);
        });
      }, 500);
    });
  }

  // Start after short delay so user sees the page first
  setTimeout(runSequence, 800);
})();


/* ─── Scroll reveal ──────────────────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll(
    '.stat, .feature-card, .step, .stack-logo, .waitlist-card, .section-header'
  );
  els.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger siblings
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, Math.min(idx * 80, 400));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  els.forEach(el => observer.observe(el));
})();


/* ─── Counter animation ──────────────────────────────────────────────── */
(function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el  = entry.target;
      const end = parseInt(el.dataset.count, 10);
      const dur = 1400;
      const step = 16;
      const steps = dur / step;
      let current = 0;
      observer.unobserve(el);

      const id = setInterval(() => {
        current += end / steps;
        el.textContent = Math.min(Math.round(current), end);
        if (current >= end) {
          el.textContent = end;
          clearInterval(id);
        }
      }, step);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();


/* ─── Waitlist form ──────────────────────────────────────────────────── */
(function initWaitlist() {
  const form = document.getElementById('waitlist-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = form.querySelector('input[type=email]');
    const btn   = form.querySelector('.btn--primary span');
    if (!input || !btn) return;

    // Simulate async submission
    btn.textContent = 'Adding you…';
    setTimeout(() => {
      input.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      input.style.opacity = '0';
      input.style.transform = 'translateY(-8px)';
      btn.textContent = "You're on the list!";
      setTimeout(() => input.remove(), 300);
    }, 900);
  });
})();


/* ─── Mouse parallax on hero glows ──────────────────────────────────── */
(function initParallax() {
  const glowL = document.querySelector('.hero-glow--left');
  const glowR = document.querySelector('.hero-glow--right');
  if (!glowL || !glowR) return;

  let mx = 0, my = 0;
  let cx = 0, cy = 0;

  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  (function animate() {
    cx += (mx - cx) * 0.04;
    cy += (my - cy) * 0.04;
    glowL.style.transform = `translate(${cx * -18}px, ${cy * -14}px)`;
    glowR.style.transform = `translate(${cx *  18}px, ${cy *  14}px)`;
    requestAnimationFrame(animate);
  })();
})();


/* ─── Mobile nav ─────────────────────────────────────────────────────── */
(function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const open = navLinks.style.display === 'flex';
    if (open) {
      navLinks.style.display = 'none';
    } else {
      navLinks.style.cssText = `
        display: flex;
        flex-direction: column;
        position: fixed;
        top: 64px;
        left: 0;
        right: 0;
        background: rgba(6,6,9,0.97);
        backdrop-filter: blur(20px);
        padding: 24px;
        gap: 20px;
        border-bottom: 1px solid rgba(255,255,255,0.08);
        z-index: 99;
      `;
    }
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => { navLinks.style.display = ''; });
  });
})();
