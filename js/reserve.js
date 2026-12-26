/* Casa Bella: reservation form */
(() => {
const $ = id => document.getElementById(id), G = window.gsap, calm = !G || matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLATES = ['tagliatelle', 'burrata', 'pizza', 'risotto', 'tiramisu', 'espresso'];
const HOURS = { // 0 = Sunday. Must match the opening hours in the footer.
  0: ['12:30', '13:30', '14:30', '18:00', '19:00', '20:00'], 1: [],
  2: ['12:30', '13:30', '18:30', '19:00', '19:30', '20:30', '21:00'], 5: ['12:30', '13:30', '18:30', '19:00', '19:30', '20:30', '21:30', '22:00'] };
HOURS[3] = HOURS[4] = HOURS[2]; HOURS[6] = HOURS[5];
const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = midnight(new Date()), last = new Date(today.getFullYear(), today.getMonth() + 3, today.getDate());
const nice = d => d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
const words = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const st = { guests: 2, date: '', time: '', view: [today.getFullYear(), today.getMonth()], sent: false };
const slots = d => HOURS[d.getDay()].filter(t => { if (+d !== +today) return true; const [h, m] = t.split(':'); return new Date().getHours() * 60 + new Date().getMinutes() + 45 < h * 60 + +m; });

/* the table: one real plate per guest */
const seats = document.querySelector('.seats'); let shown = 0;
function table() {
  const n = st.guests;
  while (seats.children.length < n) { const i = new Image(); i.src = `img/${PLATES[seats.children.length % 6]}-560.webp`; i.width = i.height = 560; i.alt = ''; i._new = true; seats.append(i); }
  while (seats.children.length > n) seats.lastChild.remove();
  const size = n <= 4 ? 33 : n <= 6 ? 27 : n <= 8 ? 22.5 : 18.6, rad = n <= 4 ? 30 : n <= 6 ? 33 : 36.5;
  [...seats.children].forEach((im, i) => {
    const a = -Math.PI / 2 + i / n * 2 * Math.PI + (n === 2 ? Math.PI / 2 : 0), T = seats.parentNode.clientWidth / 100;
    im.style.width = size + '%'; im.style.height = 'auto';
    const to = { xPercent: -50, yPercent: -50, x: Math.cos(a) * rad * T, y: Math.sin(a) * rad * T, rotation: a * 57.3 + 90, scale: 1, autoAlpha: 1 };
    if (!G) im.style.transform = `translate(-50%,-50%) translate(${to.x}px,${to.y}px) rotate(${to.rotation}deg)`;
    else if (calm) gsap.set(im, to);
    else if (im._new) { gsap.fromTo(im, { ...to, x: to.x * 2.6, y: to.y * 2.6, rotation: to.rotation + 200, autoAlpha: 0 }, { ...to, duration: .9, ease: 'power3.out' }); im._new = false; }
    else gsap.to(im, { ...to, duration: .8, ease: 'power3.out', overwrite: true });
  });
}
function summary() {
  const d = st.date && nice(parse(st.date));
  document.querySelector('.res-sum').textContent = `A table for ${words[st.guests]}${d ? ', ' + d : ''}${st.time ? ' at ' + st.time : ''}.`;
}
function guests() { $('guests').textContent = st.guests; $('less').disabled = st.guests < 2; $('more').disabled = st.guests > 9; $('guest-hint').textContent = st.guests > 9 ? 'For more than ten, call us and we will join tables' : 'Up to ten at one table'; table(); summary(); }
function calendar() {
  const [y, m] = st.view, first = new Date(y, m, 1), n = new Date(y, m + 1, 0).getDate(), pad = (first.getDay() + 6) % 7;
  $('month').textContent = first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  $('prev').disabled = y === today.getFullYear() && m === today.getMonth(); $('next').disabled = new Date(y, m + 1, 1) > last;
  const box = $('days'); box.innerHTML = '';
  for (let i = 1; i <= n; i++) {
    const d = new Date(y, m, i), b = document.createElement('button'); b.type = 'button'; b.textContent = i; b.dataset.d = iso(d); if (i === 1) b.style.gridColumnStart = pad + 1;
    const shut = d.getDay() === 1; b.disabled = d < today || d > last || !slots(d).length; b.setAttribute('aria-label', nice(d) + (shut ? ', closed' : '')); b.setAttribute('aria-pressed', st.date === iso(d)); if (+d === +today) b.classList.add('today'); box.append(b);
  }
}
function times() {
  const box = $('times'); box.innerHTML = '';
  if (!st.date) { box.innerHTML = '<span class="hint">Choose a date to see free times</span>'; return; }
  const list = slots(parse(st.date)); if (!list.includes(st.time)) st.time = '';
  list.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', st.time === t); b.onclick = () => { st.time = t; [...box.children].forEach(c => c.setAttribute('aria-pressed', c === b)); err('time'); summary(); }; box.append(b); });
}
const err = (k, msg = '') => { $('e-' + k).textContent = msg; const f = $(k); if (f) { f.closest('.field').classList.toggle('bad', !!msg); msg ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid'); } return !msg; };
const checks = {
  date: () => err('date', st.date ? '' : 'Pick a date. We are closed on Mondays.'),
  time: () => err('time', st.time ? '' : st.date ? 'Pick a time.' : 'Pick a date first, then a time.'),
  name: () => err('name', $('name').value.trim().length > 1 ? '' : 'Tell us whose name to put on the table.'),
  email: () => err('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('email').value.trim()) ? '' : 'Enter an email such as anna@mail.com.')
};
$('less').onclick = () => { st.guests = Math.max(1, st.guests - 1); guests(); };
$('more').onclick = () => { st.guests = Math.min(10, st.guests + 1); guests(); };
$('prev').onclick = () => { st.view = [st.view[1] ? st.view[0] : st.view[0] - 1, (st.view[1] + 11) % 12]; calendar(); };
$('next').onclick = () => { st.view = [st.view[1] < 11 ? st.view[0] : st.view[0] + 1, (st.view[1] + 1) % 12]; calendar(); };
$('days').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; st.date = b.dataset.d; [...$('days').children].forEach(c => c.setAttribute('aria-pressed', c === b)); err('date'); err('time'); times(); summary(); };
$('days').onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k) return; e.preventDefault(); const l = [...$('days').children]; let i = l.indexOf(e.target) + k; while (l[i]?.disabled) i += Math.sign(k); l[i]?.focus(); };
['name', 'email'].forEach(k => { $(k).onblur = () => $(k).value && checks[k](); $(k).oninput = () => $('e-' + k).textContent && checks[k](); });

/* Connect a real booking service here: return a promise that resolves when it is saved. */
const send = async booking => booking;

$('form').onsubmit = async e => {
  e.preventDefault(); const bad = Object.keys(checks).filter(k => !checks[k]());
  if (bad.length) { const k = bad[0]; ({ date: $('days').querySelector('button:not(:disabled)') || $('next'), time: $('times').querySelector('button') || $('days').querySelector('button:not(:disabled)'), name: $('name'), email: $('email') })[k].focus(); return; }
  const btn = e.submitter || document.querySelector('#form [type=submit]'); btn.disabled = true;
  try { await send({ ...st, name: $('name').value.trim(), email: $('email').value.trim(), note: $('note').value.trim() }); booked(); }
  catch { err('email', 'The booking did not go through. Try again, or call us.'); } finally { btn.disabled = false; }
};
function booked() {
  const f = $('done'), who = $('name').value.trim().split(/\s+/)[0]; st.sent = true;
  f.querySelector('h3').textContent = `The table is laid, ${who}.`;
  f.querySelector('p').textContent = `${st.guests === 1 ? 'One guest' : words[st.guests][0].toUpperCase() + words[st.guests].slice(1) + ' guests'}, ${nice(parse(st.date))} at ${st.time}. This is a preview site, so nothing was sent and no table is held yet.`;
  $('form').hidden = true; f.hidden = false; document.querySelector('.res').classList.add('is-booked'); f.focus({ preventScroll: true });
  const y = document.querySelector('.res').getBoundingClientRect().top; if (y < -innerHeight * .3 || innerWidth <= 800) f.scrollIntoView({ block: 'center' });
  if (!calm) { gsap.from(f.children, { y: 34, autoAlpha: 0, duration: .9, stagger: .1, ease: 'power3.out' }); gsap.to(seats.children, { rotation: '+=360', duration: 1.6, ease: 'power3.inOut' }); }
  window.ScrollTrigger?.refresh();
}
$('again').onclick = () => { st.sent = false; $('done').hidden = true; $('form').hidden = false; document.querySelector('.res').classList.remove('is-booked'); window.ScrollTrigger?.refresh(); $('more').focus(); };

function draw() { guests(); calendar(); times(); summary(); }
draw(); addEventListener('resize', table);
/* the button is off in the HTML, so without this script nobody's name ends up in the address bar */
document.querySelector('#form [type=submit]').disabled = false; document.documentElement.classList.add('form-ready');
/* keep what was typed when a new version of the page loads */
const hot = window.claude?.hot, F = ['name', 'email', 'note'];
hot?.snapshot?.(() => ({ ...st, fields: F.map(k => $(k).value) }));
hot?.ready?.(d => { if (!d?.view) return; const { fields, ...s } = d; if (s.date && parse(s.date) < today) s.date = s.time = ''; Object.assign(st, s, { sent: false }); fields?.forEach((v, i) => $(F[i]).value = v); draw(); });
})();
