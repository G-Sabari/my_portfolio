/* ══════════════════════════════════════════════════════
   SABARI G — Portfolio JavaScript
   Document Viewer · Certificate Filters · EmailJS · Q&A
══════════════════════════════════════════════════════ */

(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  document.addEventListener('DOMContentLoaded', () => {
    setFooterYear();
    initTheme();
    initHeaderAndScroll();
    initMobileNav();
    initTypedRole();
    initRevealAnimations();
    initCertificateFilters();
    initDocumentModal();
    initContactForm();
    initAssistant();
  });

  function setFooterYear() {
    const yearEl = $('current-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ── THEME TOGGLE ───────────────────────────────── */
  function initTheme() {
    const KEY = 'sabari_portfolio_theme';
    const toggle = $('theme-toggle');
    if (!toggle) return;

    const apply = mode => {
      const isLight = mode === 'light';
      document.body.classList.toggle('light', isLight);
      toggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', isLight ? '#f8fafc' : '#070B14');
      try { localStorage.setItem(KEY, mode); } catch { /* ignore */ }
    };

    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { saved = null; }
    apply(saved === 'light' ? 'light' : 'dark');

    toggle.addEventListener('click', () => {
      apply(document.body.classList.contains('light') ? 'dark' : 'light');
    });
  }

  /* ── HEADER, SCROLL PROGRESS & ACTIVE NAV ───────── */
  function initHeaderAndScroll() {
    const header = $('site-header');
    const progress = $('scroll-progress');
    const navLinks = $$('.nav-link');
    const sections = navLinks
      .map(link => {
        const href = link.getAttribute('href');
        return href && href.startsWith('#') ? document.querySelector(href) : null;
      })
      .filter(Boolean);

    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 20);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = `${max > 0 ? Math.min(100, (y / max) * 100) : 0}%`;
      }
      const marker = y + 140;
      let activeId = '';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) activeId = '#' + sec.id;
      }
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === activeId);
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── MOBILE NAVIGATION ──────────────────────────── */
  function initMobileNav() {
    const burger = $('nav-burger');
    const menu = $('nav-links');
    if (!burger || !menu) return;

    const close = () => {
      burger.classList.remove('open');
      menu.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    };

    burger.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
    });

    menu.addEventListener('click', e => {
      if (e.target.closest('a')) close();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        close();
        burger.focus();
      }
    });
  }

  /* ── TYPED ROLE TAGLINE ─────────────────────────── */
  function initTypedRole() {
    const el = $('typed-role');
    if (!el) return;

    const phrases = [
      'React.js · Python · SQL',
      'Java & Spring Boot APIs',
      '115+ LeetCode Problems',
      'B.Tech IT (Honors) \'27'
    ];

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = phrases[0];
      return;
    }

    let i = 0, j = 0, del = false;
    const tick = () => {
      const word = phrases[i];
      if (!del) {
        j++;
        el.textContent = word.slice(0, j);
        if (j === word.length) {
          del = true;
          return setTimeout(tick, 1800);
        }
        return setTimeout(tick, 60);
      }
      j--;
      el.textContent = word.slice(0, j);
      if (j === 0) {
        del = false;
        i = (i + 1) % phrases.length;
        return setTimeout(tick, 320);
      }
      return setTimeout(tick, 34);
    };
    tick();
  }

  /* ── SCROLL REVEAL ──────────────────────────────── */
  function initRevealAnimations() {
    const items = $$('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('visible'));
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    items.forEach(el => observer.observe(el));
  }

  /* ── CERTIFICATE CATEGORY FILTERS ───────────────── */
  function initCertificateFilters() {
    const buttons = $$('.filter-btn');
    const cards = $$('#cert-grid .cert-card');
    if (!buttons.length || !cards.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        buttons.forEach(b => {
          const active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        cards.forEach(card => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden', !show);
        });
      });
    });
  }

  /* ── DOCUMENT & CERTIFICATE VIEWER MODAL ────────── */
  function initDocumentModal() {
    const modal = $('doc-modal');
    const backdrop = $('doc-modal-backdrop');
    const closeBtn = $('doc-modal-close');
    const titleEl = $('doc-modal-title');
    const metaEl = $('doc-modal-meta');
    const bodyEl = $('doc-modal-body');
    const openLink = $('doc-modal-open');
    const dlLink = $('doc-modal-download');
    const verifyLink = $('doc-modal-verify');
    if (!modal || !bodyEl) return;

    let lastTrigger = null;

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      bodyEl.innerHTML = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    };

    const openModal = btn => {
      lastTrigger = btn;
      const title = btn.dataset.docTitle || 'Document Preview';
      const meta = btn.dataset.docMeta || '';
      const src = btn.dataset.docSrc || '';
      const type = btn.dataset.docType || 'pdf';
      const verify = btn.dataset.docVerify || '';

      titleEl.textContent = title;
      metaEl.textContent = meta;
      openLink.href = src;
      dlLink.href = src;
      dlLink.setAttribute('download', src.split('/').pop() || 'document');

      if (verify) {
        verifyLink.href = verify;
        verifyLink.hidden = false;
      } else {
        verifyLink.hidden = true;
      }

      bodyEl.innerHTML = '';
      if (type === 'image') {
        const img = document.createElement('img');
        img.src = src;
        img.alt = title;
        bodyEl.appendChild(img);
      } else {
        const iframe = document.createElement('iframe');
        iframe.src = `${src}#view=FitH`;
        iframe.title = title;
        bodyEl.appendChild(iframe);
      }

      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      if (closeBtn) closeBtn.focus();
    };

    document.addEventListener('click', e => {
      const trigger = e.target.closest('.doc-open-btn');
      if (trigger) openModal(trigger);
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  /* ── CONTACT FORM (EmailJS preserved) ───────────── */
  function initContactForm() {
    const form = $('contactForm');
    const btn = $('cf-btn');
    const btnText = $('cf-btn-text');
    const msgEl = $('cf-msg');
    if (!form || !btn || !msgEl) return;

    const EMAILJS_PUBLIC_KEY = '1y4BAxPj5CvYl3Wpa';
    const EMAILJS_SERVICE_ID = 'service_ow6r049';
    const EMAILJS_TEMPLATE_ID = 'template_3wdfzou';

    let ready = false;
    const ensureEmailJs = () => {
      if (ready) return true;
      if (window.emailjs && typeof window.emailjs.init === 'function') {
        window.emailjs.init(EMAILJS_PUBLIC_KEY);
        ready = true;
        return true;
      }
      return false;
    };

    const setStatus = (text, kind = '') => {
      msgEl.textContent = text;
      msgEl.className = kind ? `cf-msg ${kind}` : 'cf-msg';
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = $('from_name').value.trim();
      const email = $('from_email').value.trim();
      const message = $('message').value.trim();

      if (!name || !email || !message) {
        return setStatus('Please fill in all fields before sending.', 'err');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return setStatus('Please enter a valid email address.', 'err');
      }
      if (!ensureEmailJs()) {
        return setStatus('Email service unavailable right now. Please email sabarideveloperofficial@gmail.com directly.', 'err');
      }

      btn.classList.add('loading');
      btn.disabled = true;
      if (btnText) btnText.textContent = 'Sending...';
      setStatus('');

      try {
        await window.emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);
        setStatus('Thank you! Your message has been sent successfully.', 'ok');
        form.reset();
      } catch {
        setStatus('Could not send right now. Please email sabarideveloperofficial@gmail.com directly.', 'err');
      } finally {
        btn.classList.remove('loading');
        btn.disabled = false;
        if (btnText) btnText.textContent = 'Send Message';
      }
    });
  }

  /* ── PORTFOLIO Q&A ASSISTANT ────────────────────── */
  function initAssistant() {
    const panel = $('ai-panel');
    const toggle = $('ai-toggle');
    const closeBtn = $('ai-close');
    const form = $('ai-form');
    const input = $('ai-input');
    const messages = $('ai-messages');
    const chips = $$('.ai-chip');
    if (!panel || !toggle || !form || !input || !messages) return;

    const KB = {
      skills:
        'Sabari works with Java, JavaScript, Python, HTML5, CSS3, React.js, Spring Boot, Spring Security, JWT Authentication, REST API Design, Spring AI, SQL, MySQL, Git, GitHub, Postman, and VS Code, plus CS fundamentals (DSA, Computer Networks, DBMS, Operating Systems, OOP).',
      projects:
        'Two featured projects: (1) AURA — Full-Stack ERP Management System built with React.js, JavaScript, Python, and SQL. (2) CareerMatch AI — Resume Analyzer & Job Matching App (In Progress) using React.js, Java, Spring Boot, Spring Security, JWT, REST API, MySQL, and Spring AI.',
      records:
        'Verified B.Tech IT grade sheets: Sem I (GPA 7.50), Sem III (GPA 7.894), Sem IV (GPA 7.886), Sem V (GPA 7.909), Sem VI (GPA 8.293 · CGPA 7.83/10 · 139 cumulative credits). HSC: 449/600 (75%, CS: 90/100). All viewable in Section 07.',
      certs:
        '10 verified credentials: Reliance Foundation AI (270 hrs), LeetCode 100 Days Badge 2026, LeetCode 50 Days Badge 2026, Coursera Python Fullstack App Dev, IBM SkillsBuild (AI Fundamentals, Problem Solving, Communication), ELiteTech Internship Certificate, Udemy HTML & CSS, and Marcello Tech Python Workshop.',
      leetcode:
        '115 solved on LeetCode (76 Easy, 38 Medium, 1 Hard · Rank 1,556,115), 395 submissions in the past year, 128 active days, max streak 23, with the 50 Days & 100 Days Badges 2026. Profile: leetcode.com/u/Sabari_developer/',
      contact:
        'Email: sabarideveloperofficial@gmail.com | Phone: +91 8754864826 | Location: Avadi, Tamil Nadu, India | GitHub: github.com/G-Sabari | LinkedIn: linkedin.com/in/sabari-profile.',
      default:
        'I can answer questions about Sabari\'s skills, projects, academic records, certificates, LeetCode progress, or contact details.'
    };

    const getAnswer = raw => {
      const q = raw.toLowerCase();
      if (/(skill|stack|tech|java|spring|react|python|sql|mysql|tool)/.test(q)) return KB.skills;
      if (/(project|aura|erp|careermatch|build|work)/.test(q)) return KB.projects;
      if (/(record|grade|gpa|cgpa|mark|sem|sheet|hsc|sslc|educat|college)/.test(q)) return KB.records;
      if (/(cert|course|ibm|coursera|udemy|reliance|workshop|badge|elitetech|marcello)/.test(q)) return KB.certs;
      if (/(leetcode|dsa|problem|coding|algorithm)/.test(q)) return KB.leetcode;
      if (/(contact|email|phone|reach|hire|resume|github|linkedin|location)/.test(q)) return KB.contact;
      return KB.default;
    };

    const appendMsg = (text, who) => {
      const div = document.createElement('div');
      div.className = `ai-msg ai-msg-${who}`;
      div.textContent = text;
      messages.appendChild(div);
      messages.scrollTop = messages.scrollHeight;
    };

    const setOpen = open => {
      panel.classList.toggle('open', open);
      panel.setAttribute('aria-hidden', String(!open));
      toggle.setAttribute('aria-expanded', String(open));
      if (open) setTimeout(() => input.focus(), 60);
    };

    toggle.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
    if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && panel.classList.contains('open')) setOpen(false);
    });

    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        appendMsg(chip.textContent.trim(), 'user');
        setTimeout(() => appendMsg(KB[chip.dataset.prompt] || KB.default, 'bot'), 160);
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      appendMsg(q, 'user');
      input.value = '';
      setTimeout(() => appendMsg(getAnswer(q), 'bot'), 200);
    });
  }
})();
