function toggleMenu() {
  var nav = document.getElementById('mobileNav');
  var btn = document.getElementById('navToggleBtn');
  var open = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}
// Contact pop-up (spec A11Y-05): focus moves into the dialog when it opens,
// Tab and Shift+Tab stay inside it, Escape or a click on the backdrop closes
// it, and focus then returns to whatever opened it.
var contactOpener = null;

function contactFocusables() {
  var box = document.querySelector('#contactModal .modal-box');
  return box ? box.querySelectorAll('button, input, textarea, a[href]') : [];
}
function openContact() {
  contactOpener = document.activeElement;
  document.getElementById('contactModal').classList.add('open');
  var first = document.querySelector('#contactForm input');
  if (first) first.focus();
}
function closeContact() {
  var modal = document.getElementById('contactModal');
  if (!modal.classList.contains('open')) return;
  modal.classList.remove('open');
  if (contactOpener && typeof contactOpener.focus === 'function') contactOpener.focus();
  contactOpener = null;
}
function contactKeydown(event) {
  if (!document.getElementById('contactModal').classList.contains('open')) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeContact();
    return;
  }
  if (event.key !== 'Tab') return;
  var items = contactFocusables();
  if (!items.length) return;
  var first = items[0];
  var last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
function contactBackdropClick(event) {
  if (event.target === event.currentTarget) closeContact();
}

// Email address is assembled here at runtime, reversed, rather than written
// in the page source, so plain-text scrapers can't harvest it directly.
function getSecretaryEmail() {
  var user = 'yraterces'.split('').reverse().join('');
  var domain = 'ku.oc.tamehtffo'.split('').reverse().join('');
  return user + '@' + domain;
}

function emailLinkClick(event) {
  event.preventDefault();
  window.location.href = 'mailto:' + getSecretaryEmail();
}

// Mail apps only honour subject/body/cc/bcc in a mailto: link, so the visitor's
// name and email are folded into the subject and body rather than sent as
// separate fields (which mail apps silently drop).
function buildContactMailto(form) {
  var name = form.elements.name.value.trim();
  var email = form.elements.email.value.trim();
  var message = form.elements.body.value.trim();
  var subject = 'Website enquiry from ' + name;
  var body = 'Name: ' + name + '\r\nEmail: ' + email + '\r\n\r\n' + message;
  return 'mailto:' + getSecretaryEmail() +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);
}

function contactFormSubmit(event) {
  event.preventDefault();
  var form = event.target;
  window.location.href = buildContactMailto(form);
  form.reset();
  closeContact();
}

// Background artwork (spec DES-09): the wood rolls along its bias line once,
// when its section first scrolls into view. Without JavaScript, with reduced
// motion, or in browsers lacking SMIL or IntersectionObserver, the finished
// scene simply shows as a still image.
function initBiasArt() {
  var art = document.querySelector('.bias-art');
  var roll = art && art.querySelector('#biasRoll');
  if (!roll || typeof roll.beginElement !== 'function') return;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  art.classList.add('is-armed');
  var observer = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    art.classList.remove('is-armed');
    roll.beginElement();
  }, { threshold: 0.35 });
  observer.observe(art.parentNode);
}

document.addEventListener('DOMContentLoaded', function () {
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  var bind = function (id, event, handler) {
    var el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  };

  bind('navToggleBtn', 'click', toggleMenu);
  bind('heroContactBtn', 'click', openContact);
  bind('aboutGetInTouchBtn', 'click', openContact);
  bind('fundraisingContactBtn', 'click', openContact);
  bind('closeContactBtn', 'click', closeContact);
  bind('footerEmailLink', 'click', emailLinkClick);
  bind('contactForm', 'submit', contactFormSubmit);
  bind('contactModal', 'click', contactBackdropClick);
  document.addEventListener('keydown', contactKeydown);
  initBiasArt();
});
