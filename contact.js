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

if (contactForm && typeof fetch === 'function' && typeof AbortController !== 'undefined') {
  const sendButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.studio-form-status');
  const endpoint = new URL(contactForm.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sendButton.disabled) return;

    const fields = Object.fromEntries(new FormData(contactForm));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    sendButton.disabled = true;
    sendButton.textContent = 'Sending…';
    status.dataset.state = 'sending';
    status.textContent = 'Sending your message…';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
        signal: controller.signal,
      });
      const result = await response.json();
      const awaitingActivation = /activat|confirm your (form|email)/i.test(result.message || '');
      if (!response.ok || awaitingActivation ||
          (result.success !== true && result.success !== 'true')) {
        throw new Error('FormSubmit did not confirm delivery.');
      }

      contactForm.reset();
      status.dataset.state = 'success';
      status.textContent = 'Message sent. Thanks for getting in touch!';
    } catch (error) {
      status.dataset.state = 'error';
      status.textContent = error.name === 'AbortError'
        ? 'The request timed out. Your message is still here if you want to retry.'
        : 'We couldn’t confirm that your message was sent. Please try again or email support@mehsalstudio.com.';
    } finally {
      clearTimeout(timeout);
      sendButton.disabled = false;
      sendButton.textContent = 'Send message';
    }
  });
}
