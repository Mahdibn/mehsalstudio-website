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
  const validators = {
    name: (field) => {
      if (!field.value.trim()) return 'Enter your name.';
      return field.validity.valid ? '' : 'Enter a name with at least 3 characters.';
    },
    email: (field) => {
      if (field.validity.valueMissing) return 'Enter your email address.';
      return field.validity.valid ? '' : 'Enter a complete email address, such as name@example.com.';
    },
    message: (field) => {
      if (!field.value.trim()) return 'Enter your message.';
      return field.validity.valid ? '' : 'Keep your message to 4,000 characters or fewer.';
    },
  };

  for (const [name, validate] of Object.entries(validators)) {
    const field = contactForm.elements.namedItem(name);
    const feedback = document.getElementById('contact-' + name + '-error');

    function clearFeedback() {
      field.setCustomValidity('');
      field.removeAttribute('aria-invalid');
      feedback.textContent = '';
    }

    function updateFeedback() {
      field.setCustomValidity('');
      const message = validate(field);
      field.setCustomValidity(message);
      feedback.textContent = message;
      if (message) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    }

    field.addEventListener('input', updateFeedback);
    field.addEventListener('blur', updateFeedback);
    field.addEventListener('invalid', updateFeedback);
    contactForm.addEventListener('reset', clearFeedback);
  }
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
