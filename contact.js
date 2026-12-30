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
  const sendButton = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.studio-form-status');

  contactForm.addEventListener('submit', (event) => {
    if (sendButton.disabled) {
      event.preventDefault();
      return;
    }
    sendButton.disabled = true;
    sendButton.textContent = 'Sending…';
    status.textContent = 'Opening the secure submission page…';
  });

  window.addEventListener('pageshow', () => {
    sendButton.disabled = false;
    sendButton.textContent = 'Send message';
    status.textContent = '';
  });
}
