/* Dorothy · Precision Grid — multi-page interactions
   Shared by all four language versions. No dependencies. */
(() => {
  'use strict';

  /* ------------------------------------------------------------------
     sxd25 inquiry delivery configuration
     INQUIRY_SOURCE identifies the site owner in the class inquiry register.
     MY_EMAIL receives the email copy through FormSubmit.
     ------------------------------------------------------------------ */
  const INQUIRY_SOURCE = '王丹霞';
  const MY_EMAIL = '3522728865@qq.com';
  const ENDPOINT = 'https://inquiry-proxy.cpu152650311.workers.dev/inquiry';
  const FORM_SUBMIT_ENDPOINT = 'https://formsubmit.co/ajax/';
  // Some networks block *.workers.dev at DNS/SNI level. If the direct class
  // register request cannot connect, retry once through this POST-capable relay.
  const CLASS_RELAY_BASE = 'https://api.cors.syrins.tech/?url=';
  const CLASS_DIRECT_TIMEOUT_MS = 4000;

  const doc = document;
  const header = doc.getElementById('siteHeader');
  const progress = doc.getElementById('scrollProgress');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motionIsReduced = () => reduceMotion.matches;

  /* ------------------------------------------------------------------
     1. Sticky header state + reading progress
     ------------------------------------------------------------------ */
  let scrollTicking = false;
  function updateOnScroll() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 12);
    if (progress) {
      const max = doc.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.max(0, Math.min(1, y / max)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    }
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
     2. Mobile navigation (disclosure pattern)
     ------------------------------------------------------------------ */
  const menuToggle = doc.getElementById('menuToggle');
  const mobileNav = doc.getElementById('mobileNav');

  function setMenu(open, returnFocus = false) {
    if (!menuToggle || !mobileNav) return;
    const openLabel = menuToggle.dataset.openLabel || menuToggle.getAttribute('aria-label') || 'Open navigation menu';
    const closeLabel = menuToggle.dataset.closeLabel || 'Close navigation menu';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? closeLabel : openLabel);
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
    const wideQuery = window.matchMedia('(min-width: 1261px)');
    const closeOnWide = (event) => {
      if (event.matches) setMenu(false);
    };
    if (typeof wideQuery.addEventListener === 'function') wideQuery.addEventListener('change', closeOnWide);
    else if (typeof wideQuery.addListener === 'function') wideQuery.addListener(closeOnWide);
  }

  /* ------------------------------------------------------------------
     3. Reveal on viewport entry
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
     4. Industry tabs — only on industries.html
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

  if (tabs.length && panels.length) {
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
  }

  /* ------------------------------------------------------------------
     5. Industry CTA → dedicated contact page with the project pre-selected
     ------------------------------------------------------------------ */
  doc.querySelectorAll('[data-apply]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = new URL(button.dataset.contactUrl || 'contact.html', window.location.href);
      target.searchParams.set('focus', button.dataset.apply || '');
      window.location.href = target.href;
    });
  });

  /* ------------------------------------------------------------------
     6. Inquiry delivery — only on contact.html
     Email copy via FormSubmit + class inquiry register (source=王丹霞).
     ------------------------------------------------------------------ */
  const rfqForm = doc.getElementById('rfqForm');
  const formSuccess = doc.getElementById('formSuccess');
  if (!rfqForm || !formSuccess) return;

  let messages;
  try {
    messages = JSON.parse(rfqForm.dataset.messages || '{}');
  } catch (error) {
    messages = {};
  }

  const resetFormButton = doc.getElementById('resetForm');
  const successTitle = doc.getElementById('success-title');
  const successName = doc.getElementById('successName');
  const successProject = doc.getElementById('successProject');
  const successStatus = doc.getElementById('successStatus');
  const inqStatus = doc.getElementById('inq-status');
  const projectSelect = doc.getElementById('rfq-project');
  const submitButton = rfqForm.querySelector('button[type="submit"]');
  const submitButtonLabel = submitButton ? submitButton.querySelector('span') : null;
  const submitButtonLabelText = submitButtonLabel ? submitButtonLabel.textContent : '';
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
      if (!value) return messages.requiredName || 'Please enter your name.';
      if (value.length < 2) return messages.shortName || 'Please use at least 2 characters.';
    }
    if (field.id === 'rfq-email') {
      if (!value) return messages.requiredEmail || 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return messages.invalidEmail || 'Enter a valid email address.';
    }
    if (field.id === 'rfq-project' && !value) return messages.requiredProject || 'Please select a project focus.';
    if (field.id === 'rfq-message') {
      if (!value) return messages.requiredMessage || 'Please describe your project.';
      if (value.length < 8) return messages.shortMessage || 'Please add more detail.';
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

  function setSubmissionStatus(message, state) {
    if (!inqStatus) return;
    inqStatus.textContent = message || '';
    if (state) inqStatus.dataset.state = state;
    else delete inqStatus.dataset.state;
  }

  function setSubmitting(sending) {
    rfqForm.setAttribute('aria-busy', sending ? 'true' : 'false');
    if (submitButton) submitButton.disabled = sending;
    if (submitButtonLabel) {
      submitButtonLabel.textContent = sending
        ? (messages.sending || 'Sending your inquiry…')
        : submitButtonLabelText;
    }
  }

  function showSuccess(name, project, delivery = 'email-and-register') {
    if (successTitle) successTitle.textContent = messages.successTitle || successTitle.textContent;
    if (successName) successName.textContent = name || '—';
    if (successProject) successProject.textContent = project || '—';
    if (successStatus) successStatus.textContent = messages.successStatus || 'Received';
    formSuccess.dataset.delivery = delivery;
    setSubmissionStatus('');
    rfqForm.hidden = true;
    formSuccess.hidden = false;
    if (successTitle) successTitle.focus({ preventScroll: true });
  }

  function showFormAgain() {
    rfqForm.reset();
    clearAllErrors();
    setSubmissionStatus('');
    setSubmitting(false);
    delete formSuccess.dataset.delivery;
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

  // Coming from an industry page: contact.html?focus=Consumer%20%26%20Audio
  const requestedFocus = new URLSearchParams(window.location.search).get('focus');
  if (requestedFocus && projectSelect) {
    const matchingOption = Array.from(projectSelect.options).find((option) => option.value === requestedFocus);
    if (matchingOption) {
      projectSelect.value = requestedFocus;
      const projectField = projectSelect.closest('.field');
      if (projectField) {
        projectField.classList.add('is-updated');
        window.setTimeout(() => projectField.classList.remove('is-updated'), 1200);
      }
    }
  }

  function receiveResponse(response) {
    return response.json().catch(() => null).then((data) => {
      const accepted = data && (data.success === true || data.success === 1 || String(data.success).toLowerCase() === 'true');
      return { ok: Boolean(response.ok && accepted), status: response.status };
    });
  }

  function fetchWithTimeout(url, options, timeoutMs = 20000) {
    if (typeof AbortController !== 'function') return fetch(url, options).then(receiveResponse);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    return fetch(url, { ...options, signal: controller.signal }).then(
      (response) => receiveResponse(response).finally(() => window.clearTimeout(timer)),
      (error) => { window.clearTimeout(timer); throw error; },
    );
  }

  function sendRegistration(payload) {
    const options = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    };
    return fetchWithTimeout(ENDPOINT, options, CLASS_DIRECT_TIMEOUT_MS)
      .catch(() => ({ ok: false, status: 0, networkError: true }))
      .then((directResult) => {
        if (directResult.ok) return { ...directResult, via: 'direct' };
        if (!directResult.networkError) return { ...directResult, via: 'none' };
        // Direct connection was blocked/timed out: retry via the POST relay.
        return fetchWithTimeout(`${CLASS_RELAY_BASE}${encodeURIComponent(ENDPOINT)}`, options, 20000)
          .catch(() => ({ ok: false, status: 0, networkError: true }))
          .then((relayResult) => ({ ...relayResult, via: relayResult.ok ? 'relay' : 'none' }));
      });
  }

  rfqForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (rfqForm.getAttribute('aria-busy') === 'true') return;
    const invalidFields = requiredFields.filter((field) => !validateField(field));
    if (invalidFields.length) {
      setSubmissionStatus('');
      invalidFields[0].focus({ preventScroll: true });
      return;
    }

    const formData = new FormData(rfqForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const company = String(formData.get('company') || '').trim();
    const project = String(formData.get('project') || '').trim();
    const rawMessage = String(formData.get('message') || '').trim();
    const honey = String(formData.get('_honey') || '').trim();
    const message = project ? `${rawMessage}\n\nProject focus: ${project}` : rawMessage;

    // Honeypot: silently accept bots without sending email or registering an inquiry.
    if (honey) {
      showSuccess(name, project);
      return;
    }

    const emailPayload = {
      name,
      email,
      company,
      message,
      _subject: `网站询盘 · ${name}`,
    };
    const registerPayload = {
      source: INQUIRY_SOURCE,
      name,
      email,
      company,
      message,
      site_url: window.location.origin,
      page: window.location.pathname,
      _honey: honey,
    };

    setSubmissionStatus(messages.sending || 'Sending your inquiry…', 'sending');
    setSubmitting(true);

    const emailRequest = fetchWithTimeout(`${FORM_SUBMIT_ENDPOINT}${encodeURIComponent(MY_EMAIL)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(emailPayload),
    }).catch(() => ({ ok: false, status: 0 }));

    const registerRequest = sendRegistration(registerPayload);

    Promise.all([emailRequest, registerRequest]).then(([emailResult, registerResult]) => {
      if (emailResult.ok && registerResult.ok) {
        showSuccess(name, project, registerResult.via === 'relay' ? 'email-and-register-relay' : 'email-and-register');
        return;
      }
      setSubmitting(false);
      if (!emailResult.ok && registerResult.ok) {
        setSubmissionStatus(messages.emailFailed || messages.sendFailed || 'We could not send the email notification. Please try again.', 'error');
      } else if (emailResult.ok && !registerResult.ok) {
        setSubmissionStatus(messages.registerFailed || messages.sendFailed || 'We could not record your inquiry. Please try again.', 'error');
      } else {
        setSubmissionStatus(messages.sendFailed || 'We could not send your inquiry. Please try again.', 'error');
      }
    }).catch(() => {
      setSubmitting(false);
      setSubmissionStatus(messages.sendFailed || 'We could not send your inquiry. Please try again.', 'error');
    });
  });

  if (resetFormButton) resetFormButton.addEventListener('click', showFormAgain);
})();
