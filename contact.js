const contactLink = document.querySelector('.studio-header a[href="#contact"]');
const contactSection = document.getElementById('contact');

if (contactLink && contactSection && typeof HTMLDialogElement !== 'undefined' &&
    typeof HTMLDialogElement.prototype.showModal === 'function') {
  const dialog = document.createElement('dialog');
  dialog.className = 'contact-dialog';
  dialog.setAttribute('aria-labelledby', 'contact-title');

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'contact-close';
  closeButton.setAttribute('aria-label', 'Close contact form');
  closeButton.autofocus = true;
  closeButton.textContent = '×';
  closeButton.addEventListener('click', () => dialog.close());

  contactSection.before(dialog);
  dialog.append(closeButton, contactSection);
  contactLink.setAttribute('aria-haspopup', 'dialog');

  function openContact() {
    if (!dialog.open) dialog.showModal();
  }

  contactLink.addEventListener('click', (event) => {
    event.preventDefault();
    openContact();
  });
  const openFromHash = () => {
    if (location.hash === '#contact') openContact();
  };
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}

const contactForm = document.querySelector('.studio-form');

if (contactForm) {
  const email = contactForm.elements.email;
  const emailError = document.getElementById('contact-email-error');
  const domainPattern = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,58}[a-z0-9])$/i;

  function validateEmail(showError) {
    email.setCustomValidity('');
    const [local = '', domain = ''] = email.value.split('@');
    let message = '';
    if (!email.value) {
      message = 'Enter your email address.';
    } else if (email.validity.typeMismatch || local.length > 64 ||
               local.startsWith('.') || local.endsWith('.') || local.includes('..') ||
               !domainPattern.test(domain)) {
      message = 'Enter a complete email address, such as name@example.com.';
    }

    email.setCustomValidity(message);
    emailError.textContent = showError ? message : '';
    if (showError && message) {
      email.setAttribute('aria-invalid', 'true');
    } else {
      email.removeAttribute('aria-invalid');
    }
  }

  email.addEventListener('input', () => validateEmail(email.hasAttribute('aria-invalid')));
  email.addEventListener('blur', () => validateEmail(Boolean(email.value) || email.hasAttribute('aria-invalid')));
  email.addEventListener('invalid', () => validateEmail(true));
  contactForm.addEventListener('reset', () => {
    email.setCustomValidity('');
    email.removeAttribute('aria-invalid');
    emailError.textContent = '';
  });
  validateEmail(false);
}

if (contactForm && typeof fetch === 'function') {
  const sendButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.studio-form-status');
  const endpoint = contactForm.action;

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sendButton.disabled) return;

    const fields = new URLSearchParams(new FormData(contactForm));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    sendButton.disabled = true;
    sendButton.textContent = 'Sending…';
    status.textContent = '';
    delete status.dataset.state;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: fields,
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) {
        const error = new Error('not_sent');
        error.status = response.status;
        error.serverMessage = typeof result.message === 'string' ? result.message : '';
        throw error;
      }

      contactForm.reset();
      status.dataset.state = 'success';
      status.textContent = 'Message sent. Thanks for getting in touch!';
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = error.name === 'AbortError'
        ? 'We haven’t received confirmation yet. Your message may already have arrived.'
        : error.status === 429 && error.serverMessage
          ? error.serverMessage
          : error.status === 400
            ? 'Please check your email address and message.'
            : 'We couldn’t send your message. You can also reach us at support@mehsalstudio.com.';
    } finally {
      clearTimeout(timeout);
      sendButton.disabled = false;
      sendButton.textContent = 'Send message';
    }
  });
}
