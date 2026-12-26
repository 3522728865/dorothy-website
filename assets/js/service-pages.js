/* Dorothy · Get a Quote — local-only form validation.
   This is a front-end demonstration: there is no fetch, XHR or form action,
   and no value is uploaded, transmitted or stored by this script. */
(() => {
  'use strict';

  const form = document.getElementById('quoteForm');
  if (!form) return;

  let messages = {};
  try {
    messages = JSON.parse(form.dataset.messages || '{}');
  } catch (error) {
    messages = {};
  }

  const status = document.getElementById('quoteStatus');
  const contactLink = document.getElementById('quoteContactLink');
  const byId = (id) => document.getElementById(id);
  const quantity = byId('q-quantity');
  const layers = byId('q-layers');
  const length = byId('q-length');
  const width = byId('q-width');
  const thickness = byId('q-thickness');
  const finish = byId('q-finish');
  const leadtime = byId('q-leadtime');
  const email = byId('q-email');
  const gerberInputs = Array.from(form.querySelectorAll('input[name="gerber"]'));

  const isPositiveNumber = (value) => {
    const number = Number(value);
    return value !== '' && Number.isFinite(number) && number > 0;
  };
  const isWholeQuantity = (value) => {
    const number = Number(value);
    return value !== '' && Number.isFinite(number) && number >= 1 && Math.floor(number) === number;
  };

  const rules = [
    {
      controls: [quantity],
      validate: () => (isWholeQuantity(quantity.value) ? '' : messages.quantity),
    },
    {
      controls: [layers],
      validate: () => (layers.value ? '' : messages.layers),
    },
    {
      controls: [length, width],
      validate: () => {
        if (!isPositiveNumber(length.value) || !isPositiveNumber(width.value)) return messages.size;
        return '';
      },
    },
    {
      controls: [thickness],
      validate: () => (thickness.value ? '' : messages.thickness),
    },
    {
      controls: [finish],
      validate: () => (finish.value ? '' : messages.finish),
    },
    {
      controls: [leadtime],
      validate: () => (leadtime.value ? '' : messages.leadtime),
    },
    {
      controls: gerberInputs,
      validate: () => (gerberInputs.some((input) => input.checked) ? '' : messages.gerber),
    },
    {
      controls: [email],
      validate: () => {
        const value = email.value.trim();
        if (!value) return messages.emailRequired;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return messages.emailInvalid;
        return '';
      },
    },
  ];

  rules.forEach((rule) => {
    rule.field = rule.controls[0].closest('.field');
    rule.error = rule.field ? rule.field.querySelector('.field-error') : null;
  });

  function setRuleError(rule, message) {
    if (rule.field) rule.field.classList.toggle('has-error', Boolean(message));
    rule.controls.forEach((control) => {
      if (message) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
    });
    if (rule.error) rule.error.textContent = message || '';
  }

  function validateRule(rule) {
    const message = rule.validate() || '';
    setRuleError(rule, message);
    return !message;
  }

  function resetStatus() {
    if (!status) return;
    status.textContent = '';
    status.classList.remove('is-ready', 'is-error');
    if (contactLink) contactLink.hidden = true;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    rules.forEach(validateRule);
    const firstInvalid = rules.find((rule) => rule.field && rule.field.classList.contains('has-error'));
    if (firstInvalid) {
      resetStatus();
      if (status) {
        status.textContent = messages.fix || '';
        status.classList.add('is-error');
      }
      firstInvalid.controls[0].focus({ preventScroll: true });
      return;
    }

    if (status) {
      status.textContent = messages.ready || '';
      status.classList.add('is-ready');
      status.focus({ preventScroll: true });
    }
    if (contactLink) contactLink.hidden = false;
  });

  function handleEdit(event) {
    const target = event.target;
    if (!target || !target.closest) return;
    const rule = rules.find((item) => item.controls.includes(target));
    if (!rule) return;
    if (rule.field && rule.field.classList.contains('has-error')) validateRule(rule);
    resetStatus();
  }

  form.addEventListener('input', handleEdit);
  form.addEventListener('change', handleEdit);
})();
