/* Dorothy · Precision Grid — interactions
   Vanilla JS, no dependencies. All content is present in the HTML without JS. */
(() => {
  'use strict';

  const doc = document;
  const header = doc.getElementById('siteHeader');
  const progress = doc.getElementById('scrollProgress');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionIsReduced = () => reduceMotion.matches;
  const scrollMode = () => (motionIsReduced() ? 'auto' : 'smooth');

  /* ------------------------------------------------------------------
     1. Sticky header: progress bar + section spy
     ------------------------------------------------------------------ */
  const navLinks = Array.from(doc.querySelectorAll('.desktop-nav a[data-nav]'));
  const navSections = navLinks.map((link) => doc.getElementById(link.dataset.nav)).filter(Boolean);
  const rfqSection = doc.getElementById('rfq');
  let scrollTicking = false;

  function updateOnScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 12);

    if (progress) {
      const max = doc.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.max(0, Math.min(1, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }

    let currentId = '';
    const probe = y + (header ? header.offsetHeight : 92) + 180;
    navSections.forEach((section) => {
      if (probe >= section.offsetTop) currentId = section.id;
    });
    if (rfqSection && probe >= rfqSection.offsetTop) currentId = '';

    navLinks.forEach((link) => {
      const isActive = link.dataset.nav === currentId;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  updateOnScroll();

  /* ------------------------------------------------------------------
     2. Mobile navigation
     ------------------------------------------------------------------ */
  const menuToggle = doc.getElementById('menuToggle');
  const mobileNav = doc.getElementById('mobileNav');

  function setMenu(open, returnFocus = false) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
    doc.body.classList.toggle('menu-open', open);

    if (open) {
      const firstLink = mobileNav.querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else if (returnFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setMenu(false);
    });

    doc.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false, true);
      }
    });

    const wideQuery = window.matchMedia('(min-width: 1041px)');
    const closeOnWide = (event) => {
      if (event.matches) setMenu(false);
    };
    if (typeof wideQuery.addEventListener === 'function') wideQuery.addEventListener('change', closeOnWide);
    else if (typeof wideQuery.addListener === 'function') wideQuery.addListener(closeOnWide);
  }

  /* ------------------------------------------------------------------
     3. Reveal on viewport entry (content is never hidden without JS)
     ------------------------------------------------------------------ */
  const revealItems = Array.from(doc.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !motionIsReduced()) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const makeAllVisible = () => revealItems.forEach((item) => item.classList.add('is-visible'));
  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', (event) => {
      if (event.matches) makeAllVisible();
    });
  }

  /* ------------------------------------------------------------------
     4. Industry tabs — WAI-ARIA tabs pattern with arrow keys
     ------------------------------------------------------------------ */
  const tabs = Array.from(doc.querySelectorAll('[role="tab"]'));
  const panels = Array.from(doc.querySelectorAll('[role="tabpanel"]'));

  function activateTab(tab, moveFocus = false) {
    const isAlreadyActive = tab.getAttribute('aria-selected') === 'true';

    tabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const shouldShow = panel.getAttribute('aria-labelledby') === tab.id;
      if (shouldShow) {
        panel.hidden = false;
        if (!isAlreadyActive) {
          panel.classList.remove('is-entering');
          // Force a reflow so the entrance class can replay for the new panel.
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      } else {
        panel.hidden = true;
        panel.classList.remove('is-entering');
      }
    });

    if (moveFocus) tab.focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      const handledKeys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!handledKeys.includes(event.key)) return;
      event.preventDefault();

      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      activateTab(tabs[nextIndex], true);
    });
  });

  /* ------------------------------------------------------------------
     5. RFQ form — local-only demo with accessible validation and state
     ------------------------------------------------------------------ */
  const rfqForm = doc.getElementById('rfqForm');
  const formSuccess = doc.getElementById('formSuccess');
  const resetFormButton = doc.getElementById('resetForm');
  const successTitle = doc.getElementById('success-title');
  const successName = doc.getElementById('successName');
  const successProject = doc.getElementById('successProject');
  const projectSelect = doc.getElementById('rfq-project');
  const requiredFields = ['rfq-name', 'rfq-email', 'rfq-project', 'rfq-message']
    .map((id) => doc.getElementById(id))
    .filter(Boolean);

  function errorElementFor(field) {
    return doc.getElementById(`${field.id}-error`);
  }

  function setFieldError(field, message) {
    const wrapper = field.closest('.field');
    const errorEl = errorElementFor(field);
    if (wrapper) wrapper.classList.toggle('has-error', Boolean(message));
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) errorEl.textContent = message || '';
  }

  function messageForField(field) {
    const value = field.value.trim();
    if (field.id === 'rfq-name') {
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Please use at least 2 characters.';
    }
    if (field.id === 'rfq-email') {
      if (!value) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Enter a valid email, e.g. name@company.com.';
    }
    if (field.id === 'rfq-project') {
      if (!value) return 'Please select a project focus.';
    }
    if (field.id === 'rfq-message') {
      if (!value) return 'Please describe your project.';
      if (value.length < 8) return 'Please add a little more detail (at least 8 characters).';
    }
    return '';
  }

  function validateField(field) {
    const message = messageForField(field);
    setFieldError(field, message);
    return !message;
  }

  function clearAllErrors() {
    requiredFields.forEach((field) => setFieldError(field, ''));
    doc.querySelectorAll('.field.is-updated').forEach((field) => field.classList.remove('is-updated'));
  }

  function showFormAgain() {
    if (!rfqForm || !formSuccess) return;
    rfqForm.reset();
    clearAllErrors();
    formSuccess.hidden = true;
    rfqForm.hidden = false;
    const firstField = doc.getElementById('rfq-name');
    if (firstField) firstField.focus({ preventScroll: true });
  }

  requiredFields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.closest('.field')?.classList.contains('has-error')) validateField(field);
    });
    field.addEventListener('change', () => {
      if (field.closest('.field')?.classList.contains('has-error')) validateField(field);
    });
  });

  if (rfqForm && formSuccess) {
    rfqForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalidFields = requiredFields.filter((field) => !validateField(field));
      if (invalidFields.length) {
        invalidFields[0].focus({ preventScroll: true });
        return;
      }

      const name = doc.getElementById('rfq-name').value.trim();
      const email = doc.getElementById('rfq-email').value.trim();
      const company = doc.getElementById('rfq-company').value.trim();
      const project = projectSelect.value;
      const message = doc.getElementById('rfq-message').value.trim();
      const payload = { name, email, company, project, message, savedAt: new Date().toISOString() };
      let stored = false;

      try {
        window.localStorage.setItem('dorothy-demo-rfq', JSON.stringify(payload));
        stored = true;
      } catch (error) {
        // Local storage can be unavailable (private mode, file policy). The UI
        // still confirms that nothing was sent to a server.
        stored = false;
      }

      if (successTitle) {
        successTitle.textContent = stored ? 'Your brief is saved on this device.' : 'Your brief is ready on this page.';
      }
      if (successName) successName.textContent = name || '—';
      if (successProject) successProject.textContent = project || '—';
      const storageValue = formSuccess.querySelector('.success-summary > div:last-child dd');
      if (storageValue) storageValue.textContent = stored ? 'Saved · this device only' : 'Not saved · this page only';

      rfqForm.hidden = true;
      formSuccess.hidden = false;
      if (successTitle) successTitle.focus({ preventScroll: true });
    });
  }

  if (resetFormButton) {
    resetFormButton.addEventListener('click', showFormAgain);
  }

  // From an industry panel, choose that project type and take the visitor to the brief.
  doc.querySelectorAll('[data-apply]').forEach((button) => {
    button.addEventListener('click', () => {
      const requestedType = button.dataset.apply;
      if (!rfqForm || !formSuccess) return;
      if (formSuccess.hidden === false) showFormAgain();

      if (projectSelect) {
        const matchingOption = Array.from(projectSelect.options).find((option) => option.value === requestedType);
        if (matchingOption) {
          projectSelect.value = requestedType;
          setFieldError(projectSelect, '');
          const projectField = projectSelect.closest('.field');
          if (projectField) {
            projectField.classList.remove('is-updated');
            void projectField.offsetWidth;
            projectField.classList.add('is-updated');
            window.setTimeout(() => projectField.classList.remove('is-updated'), 1150);
          }
        }
      }

      if (rfqSection) rfqSection.scrollIntoView({ behavior: scrollMode(), block: 'start' });
      const nameField = doc.getElementById('rfq-name');
      if (nameField) {
        window.setTimeout(() => nameField.focus({ preventScroll: true }), motionIsReduced() ? 0 : 420);
      }
    });
  });
})();
