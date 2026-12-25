(() => {
  'use strict';

  const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 });
  const raf = window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : (fn) => window.setTimeout(() => fn(performance.now()), 16);
  const caf = window.cancelAnimationFrame ? window.cancelAnimationFrame.bind(window) : window.clearTimeout.bind(window);

  function animateCounter(element, target, options = {}) {
    if (!element) return;
    const finalValue = Math.max(0, Math.round(Number(target) || 0));
    const initialValue = Number(element.dataset.counterValue ?? element.textContent.replace(/[^\d.-]/g, '')) || 0;
    element.dataset.counterValue = String(finalValue);
    if (reducedMotion() || !Number.isFinite(initialValue) || initialValue === finalValue) {
      element.textContent = (options.prefix || '') + numberFormat.format(finalValue) + (options.suffix || '');
      return;
    }
    if (element._counterFrame) caf(element._counterFrame);
    const start = performance.now();
    const duration = Math.max(220, Math.min(1150, Number(options.duration) || 720));
    const delta = finalValue - initialValue;
    const draw = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = (options.prefix || '') + numberFormat.format(Math.round(initialValue + delta * eased)) + (options.suffix || '');
      if (progress < 1) element._counterFrame = raf(draw);
      else { element._counterFrame = 0; element.textContent = (options.prefix || '') + numberFormat.format(finalValue) + (options.suffix || ''); }
    };
    element._counterFrame = raf(draw);
  }

  function initMagicBento() {
    const selector = '.glass-card,.project-card,.website-card,.skill-card,.edu-card,.donate-card,.contact-card,.service-metric-card,.service-duty-card,.service-detail-card';
    const enhanceCard = (card) => {
      card.classList.add('magic-bento-card');
      if (!card.querySelector(':scope > .magic-bento-spotlight')) {
        const spotlight = document.createElement('span');
        spotlight.className = 'magic-bento-spotlight';
        spotlight.setAttribute('aria-hidden', 'true');
        card.appendChild(spotlight);
      }
    };
    const apply = (root) => {
      if (root instanceof Element && root.matches(selector)) enhanceCard(root);
      root?.querySelectorAll?.(selector).forEach(enhanceCard);
    };
    apply(document);
    const observer = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach((node) => { if (node.nodeType === 1) apply(node); })));
    observer.observe(document.body, { childList: true, subtree: true });
    const onMove = (event) => {
      if (reducedMotion() || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      const card = event.target.closest?.('.magic-bento-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.max(0, Math.min(rect.width, event.clientX - rect.left))}px`);
      card.style.setProperty('--my', `${Math.max(0, Math.min(rect.height, event.clientY - rect.top))}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pagehide', () => { observer.disconnect(); document.removeEventListener('pointermove', onMove); }, { once: true });
  }

  function initScrambledText() {
    const heading = document.querySelector('[data-scrambled-text]');
    if (!heading || heading.dataset.scrambleReady) return;
    heading.dataset.scrambleReady = '1';
    const original = heading.textContent.trim();
    const visual = document.createElement('span');
    visual.className = 'scrambled-text-visual';
    visual.setAttribute('aria-hidden', 'true');
    visual.textContent = original;
    const accessible = document.createElement('span');
    accessible.className = 'scrambled-text-sr';
    accessible.textContent = original;
    heading.replaceChildren(accessible, visual);
    const chars = '01<>/{}[]#$%&*+-';
    let timer = 0;
    let sequence = 0;
    const decode = () => {
      sequence += 1;
      const current = sequence;
      window.clearInterval(timer);
      if (reducedMotion()) { visual.textContent = original; return; }
      let frame = 0;
      const revealCount = Math.max(1, Math.ceil(original.length / 22));
      timer = window.setInterval(() => {
        if (current !== sequence) { window.clearInterval(timer); return; }
        frame += 1;
        const cutoff = Math.min(original.length, frame * revealCount);
        visual.textContent = Array.from(original).map((char, index) => {
          if (char === ' ' || index < cutoff) return char;
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('');
        if (cutoff >= original.length) { window.clearInterval(timer); visual.textContent = original; }
      }, 34);
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { decode(); observer.disconnect(); }
      }, { threshold: .35 });
      observer.observe(heading);
    } else decode();
    heading.addEventListener('pointerenter', decode, { passive: true });
    heading.addEventListener('focusin', decode);
  }

  function initNeonGlyphs() {
    const canvas = document.getElementById('hero-neon-glyphs');
    if (!canvas) return;
    const context = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!context) return;
    const host = canvas.parentElement;
    const symbols = '01<>/{}[];:=+*#';
    const palette = ['#68e6ee', '#9d8aff', '#67d8bd', '#f4a8d7'];
    let width = 0, height = 0, columns = 0, rows = 0, cells = [], frame = 0, visible = true, destroyed = false;
    let pointer = { x: -1000, y: -1000, active: false };
    const cellSize = 24;
    const draw = () => {
      if (destroyed || document.hidden || !visible) { frame = 0; return; }
      context.clearRect(0, 0, width, height);
      context.font = '500 11px "Share Tech Mono", monospace';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      const now = performance.now() / 1000;
      cells.forEach((cell, index) => {
        if (Math.sin(now * .55 + cell.phase) > .91) cell.char = symbols[Math.floor(Math.random() * symbols.length)];
        const dx = pointer.x - cell.x, dy = pointer.y - cell.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const influence = pointer.active ? Math.max(0, 1 - distance / 190) : 0;
        const pulse = .38 + (Math.sin(now * .7 + cell.phase) + 1) * .12 + influence * .42;
        context.globalAlpha = Math.min(.95, pulse);
        context.fillStyle = palette[cell.tint];
        context.fillText(cell.char, cell.x, cell.y - influence * 3);
      });
      context.globalAlpha = 1;
      frame = raf(draw);
    };
    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      width = Math.max(1, rect.width); height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.ceil(width / cellSize); rows = Math.ceil(height / cellSize);
      cells = Array.from({ length: columns * rows }, (_, i) => {
        const col = i % columns, row = Math.floor(i / columns);
        return { x: col * cellSize + 12, y: row * cellSize + 12, phase: Math.random() * Math.PI * 2, tint: Math.floor(Math.random() * palette.length), char: symbols[Math.floor(Math.random() * symbols.length)] };
      });
      if (!reducedMotion() && !frame && visible && !document.hidden) frame = raf(draw);
    };
    const onPointerMove = (event) => { const rect = canvas.getBoundingClientRect(); pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, active: true }; };
    const onPointerLeave = () => { pointer.active = false; };
    const onVisibility = () => { if (document.hidden && frame) { caf(frame); frame = 0; } else if (!document.hidden && visible && !reducedMotion() && !frame) frame = raf(draw); };
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => { visible = entries.some((entry) => entry.isIntersecting); if (!visible && frame) { caf(frame); frame = 0; } else if (visible && !document.hidden && !reducedMotion() && !frame) frame = raf(draw); }) : null;
    observer?.observe(host);
    const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(host);
    canvas.addEventListener('pointermove', onPointerMove, { passive: true }); canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', onVisibility); window.addEventListener('resize', resize, { passive: true });
    resize();
    if (reducedMotion()) { context.clearRect(0, 0, width, height); context.globalAlpha = .45; cells.filter((_, i) => i % 4 === 0).forEach((cell) => { context.fillStyle = palette[cell.tint]; context.font = '11px monospace'; context.fillText(cell.char, cell.x, cell.y); }); context.globalAlpha = 1; }
    window.addEventListener('pagehide', () => { destroyed = true; if (frame) caf(frame); observer?.disconnect(); resizeObserver?.disconnect(); canvas.removeEventListener('pointermove', onPointerMove); canvas.removeEventListener('pointerleave', onPointerLeave); document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('resize', resize); }, { once: true });
  }

  function initFoldSend() {
    const form = document.getElementById('contact-form');
    const button = document.getElementById('contact-send');
    const status = document.getElementById('contact-form-status');
    if (!form || !button || !status || form.dataset.foldSendReady) return;
    form.dataset.foldSendReady = '1';
    const label = button.querySelector('.fold-send-label');
    const visual = button.querySelector('.fold-send-visual i');
    const originalLabel = label?.textContent || 'Send Message';
    const setState = (state, message) => {
      button.classList.remove('is-pending', 'is-success', 'is-error');
      button.classList.add(`is-${state}`);
      button.disabled = state === 'pending';
      button.setAttribute('aria-busy', String(state === 'pending'));
      if (label) label.textContent = state === 'pending' ? 'Sending…' : state === 'success' ? 'Message Sent' : state === 'error' ? 'Try Again' : originalLabel;
      if (visual) visual.className = state === 'success' ? 'fas fa-check' : state === 'error' ? 'fas fa-rotate-right' : state === 'pending' ? 'fas fa-circle-notch fa-spin' : 'fas fa-paper-plane';
      status.className = `contact-form-status is-${state}`;
      status.textContent = message || '';
    };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity() || button.disabled) return;
      const endpoint = form.getAttribute('action');
      if (!endpoint || !/^https:\/\/formspree\.io\//i.test(endpoint)) {
        setState('error', 'The message service is not configured. Please use the email link above.');
        return;
      }
      setState('pending', 'Securely sending your message…');
      try {
        const response = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, credentials: 'omit', redirect: 'follow' });
        let payload = null;
        try { payload = await response.json(); } catch (_) { /* Formspree may return an empty body. */ }
        if (!response.ok || payload?.errors?.length) throw new Error(payload?.errors?.map((item) => item.message).filter(Boolean).join(' ') || `The service returned HTTP ${response.status}.`);
        setState('success', 'Your message was accepted by the form service. Thank you for reaching out.');
        form.reset();
        window.setTimeout(() => setState('ready', ''), 5200);
      } catch (error) {
        setState('error', error?.message || 'The message could not be sent. Check your connection and try again.');
      }
    });
  }

  function initPageAccent() {
    document.documentElement.classList.add('experience-ready');
    document.querySelectorAll('.section-title').forEach((title) => title.classList.add('section-title-accent'));
  }

  function boot() {
    if (window.__MEHRDAD_EXPERIENCE_BOOTED__) return;
    window.__MEHRDAD_EXPERIENCE_BOOTED__ = true;
    window.MDExperience = Object.freeze({ animateCounter });
    initPageAccent(); initMagicBento(); initScrambledText(); initNeonGlyphs(); initFoldSend();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
