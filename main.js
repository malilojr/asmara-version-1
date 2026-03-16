'use strict';

/* ── Loader ─────────────────────────────────── */
window.addEventListener('load', function () {
  setTimeout(function () {
    var loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
    document.querySelectorAll('.hero .reveal').forEach(function (el) {
      el.classList.add('visible');
    });
    startCounters();
  }, 2000);
});

/* ── Navbar scroll shadow ────────────────────── */
var navbar = document.getElementById('navbar');
window.addEventListener('scroll', function () {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
  var btt = document.getElementById('btt');
  if (btt) btt.hidden = window.scrollY < 500;
}, { passive: true });

/* ── Mobile dropdown ─────────────────────────── */
var hamburger       = document.getElementById('hamburger');
var mobileDropdown  = document.getElementById('mobileDropdown');

function openMenu() {
  mobileDropdown.classList.add('open');
  mobileDropdown.setAttribute('aria-hidden', 'false');
  hamburger.setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  mobileDropdown.classList.remove('open');
  mobileDropdown.setAttribute('aria-hidden', 'true');
  hamburger.setAttribute('aria-expanded', 'false');
}
if (hamburger) {
  hamburger.addEventListener('click', function () {
    mobileDropdown.classList.contains('open') ? closeMenu() : openMenu();
  });
}
document.querySelectorAll('.mob-link, .mob-quote-btn').forEach(function (l) {
  l.addEventListener('click', closeMenu);
});
document.addEventListener('click', function (e) {
  if (navbar && !navbar.contains(e.target) && mobileDropdown.classList.contains('open')) closeMenu();
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && mobileDropdown.classList.contains('open')) {
    closeMenu();
    if (hamburger) hamburger.focus();
  }
});

/* ── Active nav link ─────────────────────────── */
var sections     = document.querySelectorAll('section[id]');
var desktopLinks = document.querySelectorAll('#desktopNav .nav-link');
var sectionObs   = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      desktopLinks.forEach(function (l) { l.classList.remove('active'); });
      var a = document.querySelector('#desktopNav [href="#' + entry.target.id + '"]');
      if (a) a.classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(function (s) { sectionObs.observe(s); });

/* ── Scroll reveal ───────────────────────────── */
var revealObs = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      var siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal:not(.visible)'));
      var idx = siblings.indexOf(entry.target);
      setTimeout(function () { entry.target.classList.add('visible'); }, idx * 70);
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.reveal').forEach(function (el) { revealObs.observe(el); });

/* ── Animated counters ───────────────────────── */
function startCounters() {
  document.querySelectorAll('.counter').forEach(function (el) {
    var target = parseInt(el.getAttribute('data-target'), 10);
    var steps  = 60;
    var step   = 0;
    (function tick() {
      step++;
      var eased = 1 - Math.pow(1 - step / steps, 3);
      el.textContent = Math.round(eased * target).toLocaleString();
      if (step < steps) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString();
    })();
  });
}

/* ── Back to top ─────────────────────────────── */
var bttBtn = document.getElementById('btt');
if (bttBtn) bttBtn.addEventListener('click', function () {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── Footer year ─────────────────────────────── */
var fyEl = document.getElementById('footYear');
if (fyEl) fyEl.textContent = new Date().getFullYear();

/* ── XSS: strip angle brackets from text inputs ─ */
var cfName = document.getElementById('cfName');
if (cfName) cfName.addEventListener('input', function () {
  var clean = this.value.replace(/[<>]/g, '');
  if (this.value !== clean) this.value = clean;
});

/* ── Contact form validation ─────────────────── */
function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
function isValidPhone(v) { return /^[\+]?[\d\s\-\(\)]{7,20}$/.test(v); }

function setErr(inputId, errId, msg) {
  var inp = document.getElementById(inputId);
  var err = document.getElementById(errId);
  if (msg) {
    if (inp) { inp.classList.add('error'); inp.setAttribute('aria-invalid', 'true'); }
    if (err) err.textContent = msg;
    return false;
  }
  if (inp) { inp.classList.remove('error'); inp.setAttribute('aria-invalid', 'false'); }
  if (err) err.textContent = '';
  return true;
}

function submitContact(e) {
  e.preventDefault();
  var ok      = true;
  var name    = document.getElementById('cfName').value.trim();
  var email   = document.getElementById('cfEmail').value.trim();
  var phone   = document.getElementById('cfPhone').value.trim();
  var service = document.getElementById('cfService').value;
  var msg     = document.getElementById('cfMsg').value.trim();
  var privacy = document.getElementById('cfPrivacy').checked;
  var privErr = document.getElementById('errPrivacy');

  ok = (name.length >= 2
    ? setErr('cfName', 'errName', '')
    : setErr('cfName', 'errName', 'Please enter your full name.')) && ok;

  if (!email)                  { ok = setErr('cfEmail', 'errEmail', 'Email is required.') && ok; }
  else if (!isValidEmail(email)){ ok = setErr('cfEmail', 'errEmail', 'Please enter a valid email.') && ok; }
  else                           setErr('cfEmail', 'errEmail', '');

  if (phone && !isValidPhone(phone)) { ok = setErr('cfPhone', 'errPhone', 'Invalid phone number.') && ok; }
  else setErr('cfPhone', 'errPhone', '');

  ok = (service
    ? setErr('cfService', 'errService', '')
    : setErr('cfService', 'errService', 'Please select a service.')) && ok;

  ok = (msg.length >= 10
    ? setErr('cfMsg', 'errMsg', '')
    : setErr('cfMsg', 'errMsg', 'Message must be at least 10 characters.')) && ok;

  if (!privacy) {
    if (privErr) privErr.textContent = 'You must agree to the privacy policy.';
    ok = false;
  } else {
    if (privErr) privErr.textContent = '';
  }

  if (!ok) {
    var firstErr = document.querySelector('.cf-group input.error, .cf-group select.error, .cf-group textarea.error');
    if (firstErr) firstErr.focus();
    return;
  }

  var btn     = document.querySelector('#contactForm .btn-full');
  var success = document.getElementById('cfSuccess');
  btn.disabled    = true;
  btn.textContent = 'Sending…';

  setTimeout(function () {
    document.getElementById('contactForm').reset();
    if (success) {
      success.hidden = false;
      success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    btn.disabled    = false;
    btn.textContent = 'Send Message →';
    setTimeout(function () { if (success) success.hidden = true; }, 7000);
  }, 1300);
}

/* Inline blur validation */
var cfEmail = document.getElementById('cfEmail');
var cfPhone2 = document.getElementById('cfPhone');
if (cfName)   cfName.addEventListener('blur',   function () { if (this.value.trim()) setErr('cfName',  'errName',  this.value.trim().length >= 2 ? '' : 'Name must be at least 2 characters.'); });
if (cfEmail)  cfEmail.addEventListener('blur',  function () { if (this.value.trim()) setErr('cfEmail', 'errEmail', isValidEmail(this.value.trim()) ? '' : 'Please enter a valid email.'); });
if (cfPhone2) cfPhone2.addEventListener('blur', function () { if (this.value.trim()) setErr('cfPhone', 'errPhone', isValidPhone(this.value.trim()) ? '' : 'Invalid phone number format.'); });