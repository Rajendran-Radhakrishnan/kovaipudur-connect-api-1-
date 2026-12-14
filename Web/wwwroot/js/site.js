// Progressive enhancement only: every page works without this file except "add row" and geolocation.

// Account menu: close on outside click or Escape.
const account = document.querySelector('details.account');
if (account) {
  document.addEventListener('click', e => { if (!account.contains(e.target)) account.open = false; });
  account.addEventListener('keydown', e => { if (e.key === 'Escape') { account.open = false; account.querySelector('summary').focus(); } });
}

// Homepage banner carousel. Swiping is native scrolling; this adds arrows, dots and auto-advance.
const carousel = document.querySelector('[data-carousel]');
if (carousel) {
  const track = carousel.querySelector('[data-slides]');
  const dots = [...carousel.querySelectorAll('[data-dots] button')];
  const index = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const show = i => track.scrollTo({ left: ((i + track.children.length) % track.children.length) * track.clientWidth });
  // A page left open must not keep showing an event after it has ended (data-ends carries the India offset).
  const expired = () => [...track.querySelectorAll('[data-ends]')].some(s => Date.now() >= Date.parse(s.dataset.ends));
  carousel.querySelector('[data-prev]')?.addEventListener('click', () => show(index() - 1));
  carousel.querySelector('[data-next]')?.addEventListener('click', () => show(index() + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  track.addEventListener('scroll', () => dots.forEach((d, i) => d.setAttribute('aria-current', i === index())), { passive: true });
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(() => {
    if (expired()) return location.reload();
    if (dots.length && !document.hidden && !still.matches && !carousel.matches(':hover, :focus-within')) show(index() + 1);
  }, 6000);
}

// Show that a form is being sent and stop double submits.
document.addEventListener('submit', e => {
  if (e.defaultPrevented) return;
  const form = e.target;
  if (form.dataset.sending) return e.preventDefault();
  form.dataset.sending = '1';
  e.submitter?.setAttribute('aria-busy', 'true');
});
addEventListener('pageshow', () => document.querySelectorAll('form[data-sending]').forEach(f => {
  delete f.dataset.sending;
  f.querySelectorAll('[aria-busy]').forEach(b => b.removeAttribute('aria-busy'));
}));

// Listing form: add repeatable rows.
document.querySelectorAll('[data-add-row]').forEach(button => button.addEventListener('click', () => {
  const rows = button.closest('section').querySelector('[data-rows]');
  const all = rows.querySelectorAll('[data-row]');
  const clone = all[all.length - 1].cloneNode(true);
  clone.querySelectorAll('input').forEach(i => { i.value = ''; i.name = i.name.replace(/\[\d+\]/, `[${all.length}]`); });
  rows.appendChild(clone);
}));

document.querySelector('[data-locate]')?.addEventListener('click', e => {
  if (!navigator.geolocation) return alert('Location is not available in this browser.');
  navigator.geolocation.getCurrentPosition(p => {
    document.querySelector('[name="Latitude"]').value = p.coords.latitude.toFixed(6);
    document.querySelector('[name="Longitude"]').value = p.coords.longitude.toFixed(6);
  }, () => alert('Could not read your location. Enter the coordinates manually.'));
});

document.querySelector('[data-business]')?.addEventListener('change', e => {
  const form = e.target.closest('form');
  form.action = `${e.target.dataset.business}/${e.target.value}`;
  form.requestSubmit();
  delete form.dataset.sending;
});

document.querySelectorAll('form[data-confirm]').forEach(f => f.addEventListener('submit', e => {
  if (!confirm(f.dataset.confirm)) e.preventDefault();
}));

// Show or hide a password. The button stays hidden without JavaScript.
document.querySelectorAll('[data-reveal]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const input = document.getElementById(button.dataset.reveal);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.setAttribute('aria-pressed', show);
    button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    button.querySelector('.icon').textContent = show ? 'visibility_off' : 'visibility';
  });
});

// Say so at once when the two passwords differ; the server checks again.
const confirmBox = document.getElementById('confirmPassword');
if (confirmBox) {
  const first = document.getElementById('password');
  const check = () => confirmBox.setCustomValidity(confirmBox.value && confirmBox.value !== first.value ? 'The two passwords do not match.' : '');
  confirmBox.addEventListener('input', check);
  first.addEventListener('input', check);
}
