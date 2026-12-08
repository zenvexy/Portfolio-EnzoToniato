document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const running = new Set();
  const targets = '.hero-copy > *, .hero-visual, .section-title, .manifesto-copy, .profile-code, .skill-list article, .feature, .extension-card, .contact-section > :not(.contact-grid), .contact-grid a, .archive-hero > *, .filter-row, .search-field, .project-card';
  const entranceObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      entranceObserver.unobserve(target);
      if (seen.has(target)) return;
      seen.add(target);
      if (target.matches('.section-title, .extension-card, .project-card')) target.classList.add('ink-revealed');
      if (reducedMotion.matches || target.contains(document.activeElement) || !target.animate) return;
      const siblings = [...target.parentElement.children].filter(child => child.matches(targets));
      const animation = target.animate([
        { opacity: 0, translate: '0 22px' },
        { opacity: 1, translate: '0 0' }
      ], {
        duration: 720,
        delay: Math.min(siblings.indexOf(target) % 4, 3) * 70,
        easing: 'cubic-bezier(.22,1,.36,1)',
        fill: 'backwards'
      });
      running.add(animation);
      const release = () => running.delete(animation);
      animation.addEventListener('finish', release, { once: true });
      animation.addEventListener('cancel', release, { once: true });
    });
  }, { threshold: .08, rootMargin: '0px 0px -24px 0px' }) : null;

  const reveal = (scope = document) => {
    if (reducedMotion.matches || !entranceObserver) return;
    scope.querySelectorAll(targets).forEach(target => {
      if (!seen.has(target)) entranceObserver.observe(target);
    });
  };
  reveal();

  const projectList = document.querySelector('#project-list');
  if (projectList && entranceObserver) {
    new MutationObserver(records => {
      records.forEach(record => record.removedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) entranceObserver.unobserve(node);
      }));
      reveal(projectList);
    }).observe(projectList, { childList: true });
  }

  const header = document.querySelector('.masthead');
  const ambientPanels = document.querySelectorAll('[data-total-projects], .hero-visual');
  if ('IntersectionObserver' in window) {
    const ambientObserver = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) target.classList.toggle('ambient-visible', isIntersecting);
    });
    ambientPanels.forEach(panel => ambientObserver.observe(panel));
  }
  const smoke = document.querySelector('.aura-filters');
  let headerVisible = true;
  const updateSmoke = () => {
    const paused = reducedMotion.matches || document.hidden || !headerVisible;
    header?.classList.toggle('smoke-paused', paused);
    if (paused) smoke?.pauseAnimations();
    else smoke?.unpauseAnimations();
  };
  if (header && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      headerVisible = entry.isIntersecting;
      updateSmoke();
    }).observe(header);
  }
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      entranceObserver?.disconnect();
      running.forEach(animation => animation.cancel());
    } else reveal();
    updateSmoke();
  });
  document.addEventListener('visibilitychange', updateSmoke);
  updateSmoke();

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let scheduled = false;
  const updateProgress = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const available = document.documentElement.scrollHeight - innerHeight;
      const fraction = available > 0 ? Math.max(0, Math.min(1, scrollY / available)) : 0;
      progress.style.transform = `scaleX(${fraction})`;
      scheduled = false;
    });
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  window.addEventListener('pageshow', updateProgress);
  if ('ResizeObserver' in window) new ResizeObserver(updateProgress).observe(document.body);
  updateProgress();
});