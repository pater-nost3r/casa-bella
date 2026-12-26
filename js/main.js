/* Casa Bella: motion and navigation */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
// no motion if asked for, if smooth scroll is missing, or if the plain page is already on screen
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !window.Lenis || root.classList.contains('plain');
const small = matchMedia('(max-width: 800px)');
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

const DISHES = [
  { id: 'tagliatelle', word: 'Tagliatelle', name: 'Handmade Tagliatelle', price: 18, text: 'Cut this morning, dressed with a beef ragù that has been on the stove since yesterday.', bg: '#C49A5A', ink: '#26301A', word_c: '#2F3A1F', tone: 'dark' },
  { id: 'pizza', word: 'Margherita', name: 'Margherita Pizza', price: 14, text: 'San Marzano tomato, fior di latte, basil. Ninety seconds in the wood oven.', bg: '#641823', ink: '#F5ECD8', word_c: '#F5ECD8', tone: 'light' },
  { id: 'burrata', word: 'Burrata', name: 'Burrata e Pomodorini', price: 16, text: 'Opened at the table over sweet datterini tomatoes, green oil and flaky salt.', bg: '#A94A2F', ink: '#F9F1DF', word_c: '#F5ECD8', tone: 'light' },
  { id: 'risotto', word: 'Risotto', name: 'Risotto alla Milanese', price: 22, text: 'Carnaroli rice, Navelli saffron and roasted bone marrow, stirred for eighteen minutes.', bg: '#2F3A1F', ink: '#F5ECD8', word_c: '#EFC32F', tone: 'light' },
  { id: 'tiramisu', word: 'Tiramisu', name: 'Tiramisu', price: 9, text: 'Savoiardi, mascarpone and our own espresso. Bella’s square tin, never a glass.', bg: '#DDCAA6', ink: '#2A1A13', word_c: '#641823', tone: 'dark' },
  { id: 'espresso', word: 'Espresso', name: 'Classic Italian Espresso', price: 3, text: 'Short, dense and hot, with an amaretto on the saucer. Standing at the bar is allowed.', bg: '#2A1A13', ink: '#F5ECD8', word_c: '#D17B52', tone: 'light' }
];

/* ---------- markup made from data ---------- */
$('.dishes').innerHTML = DISHES.map((d, i) => `<li class="dish" style="--w:${d.word_c}">
  <p class="dish-word" aria-hidden="true" style="color:${d.word_c}">${[...d.word].map(c => `<span>${c}</span>`).join('')}</p>
  <div class="dish-plate"><img src="img/${d.id}.webp" srcset="img/${d.id}-560.webp 560w,img/${d.id}.webp 960w" sizes="(max-width:800px) 80vw,47vw" width="960" height="960" alt="${d.name}, seen from above" ${i ? 'loading="lazy"' : ''}></div>
  <div class="dish-info"><h3>${d.name}</h3><p>${d.text}</p></div>
  <p class="dish-price">€${d.price}</p></li>`).join('');
$('.menu-index').innerHTML = DISHES.map((d, i) => `<button type="button" data-i="${i}" ${i ? '' : 'aria-current="true"'}><img src="img/${d.id}-560.webp" width="46" height="46" alt="" loading="lazy"><span>${d.name}<small>€${d.price}</small></span></button>`).join('');
const dishes = $$('.dish'), idx = $$('.menu-index button'), stage = $('.menu-stage');

$$('.sign>span').forEach(s => s.innerHTML = [...s.textContent].map(c => c === ' ' ? ' ' : `<span class="ch">${c}</span>`).join(''));
$$('[data-split]').forEach(el => el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' '));

/* ---------- fit big words to the measure ---------- */
function fit() {
  $$('.sign').forEach(p => { const s = p.firstElementChild; s.style.display = 'inline-block'; p.style.fontSize = '100px'; p.style.fontSize = 100 * p.clientWidth / s.offsetWidth * .998 + 'px'; s.style.display = ''; });
  const max = innerHeight * (small.matches ? .2 : .29);
  $$('.dish-word').forEach(p => { p.style.fontSize = '100px'; const a = p.firstElementChild.getBoundingClientRect(), b = p.lastElementChild.getBoundingClientRect(); p.style.fontSize = Math.min(100 * p.clientWidth / (b.right - a.left) * .985, max) + 'px'; });
}

/* ---------- films ---------- */
const films = $$('video.film'); let paused = calm;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target._in = e.isIntersecting; run(e.target); }), { rootMargin: '30% 0px' });
function load(v) { if (v.src) return; const tall = v.dataset.tall && innerWidth / innerHeight < .8; v.src = tall ? v.dataset.tall : v.dataset.wide; }
function run(v) { if (v._in && !paused) { load(v); v.play().catch(() => {}); } else if (v.src) v.pause(); }
films.forEach(v => { if (v.dataset.tallPoster && innerWidth / innerHeight < .8) v.poster = v.dataset.tallPoster; v.muted = true; seen.observe(v); });
const tog = $('.film-toggle');
const label = () => { tog.textContent = paused ? 'Play film' : 'Pause film'; };
tog.removeAttribute('aria-pressed'); label();
tog.onclick = () => { paused = !paused; label(); films.forEach(run); };

/* ---------- scroll engine ---------- */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
let lenis = null;
if (!calm) {
  lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
}
const jump = y => lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y);

/* ---------- shutters ---------- */
const sh = $('.shutters'), L = $('.leaf-l'), R = $('.leaf-r'), leaves = [L, R];
const openShutters = (peek = false) => {
  const t = gsap.timeline({ onComplete: () => sh.classList.add('is-open') });
  if (peek) t.to(leaves, { '--gap': .62, duration: .9, ease: 'power2.inOut' });
  return t.to(L, { rotateY: -104, duration: 1.25, ease: 'power3.inOut' }, peek ? '-=.12' : 0).to(R, { rotateY: 104, duration: 1.25, ease: 'power3.inOut' }, '<');
};
const closeShutters = () => { sh.classList.remove('is-open'); gsap.set(leaves, { '--gap': 0 }); return gsap.timeline().fromTo(L, { rotateY: -104 }, { rotateY: 0, duration: .62, ease: 'power3.in' }, 0).fromTo(R, { rotateY: 104 }, { rotateY: 0, duration: .62, ease: 'power3.in' }, 0); };

/* ---------- navigation: near = glide, far = through the shutters ---------- */
let moving = false;
function go(id, push = true) {
  const el = document.getElementById(id); if (!el || moving) return;
  const top = id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY;
  const land = () => { if (push) history.replaceState(null, '', '#' + id); el.setAttribute('tabindex', '-1'); el.style.outline = 'none'; el.focus({ preventScroll: true }); };
  if (calm) { scrollTo(0, top); return land(); }
  if (Math.abs(top - scrollY) < innerHeight * 1.6) { lenis.scrollTo(top, { duration: 1.3, force: true, onComplete: land }); return; }
  moving = true; lenis.stop();
  closeShutters().call(() => { jump(top); ScrollTrigger.update(); land(); }).call(() => { lenis.start(); moving = false; openShutters(); }, null, '+=.18');
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); const wasOpen = !drawer.hidden; if (wasOpen) toggleDrawer(false); go(a.hash.slice(1));
});

/* ---------- mobile drawer ---------- */
const drawer = $('#drawer'), burger = $('.bar-toggle'), bar = $('.bar');
function toggleDrawer(on) {
  burger.setAttribute('aria-expanded', on); burger.textContent = on ? 'Close' : 'Menu';
  $('main').inert = on; $('footer').inert = on; bar.classList.toggle('drawer-on', on);
  if (on) { drawer.hidden = false; lenis?.stop(); document.body.style.overflow = 'hidden'; if (!calm) { gsap.fromTo(drawer, { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .6, ease: 'power3.inOut' }); gsap.fromTo('.drawer a', { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: .6, stagger: .05, delay: .25, ease: 'power3.out' }); } }
  else { drawer.hidden = true; lenis?.start(); document.body.style.overflow = ''; }
  tone();
}
burger.onclick = () => toggleDrawer(drawer.hidden);
addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) { toggleDrawer(false); burger.focus(); } });
small.addEventListener('change', () => { if (!small.matches && !drawer.hidden) toggleDrawer(false); });

/* ---------- header tone and hide-on-scroll ---------- */
const zones = $$('[data-tone]:not(.bar)'); let lastY = 0;
function tone() {
  if (!drawer.hidden) { bar.dataset.tone = 'light'; return; }
  let z = zones[0]; for (const s of zones) if (s.getBoundingClientRect().top <= 40) z = s;
  bar.dataset.tone = z.dataset.tone; bar.classList.toggle('past', scrollY > innerHeight * .55);
}
addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - lastY) > 6) { bar.classList.toggle('is-up', y > lastY && y > 120 && drawer.hidden && !moving); lastY = y; } tone(); }, { passive: true });

/* ---------- menu ---------- */
const menu = $('#menu'); let cur = 0;
function show(n, quick = calm) {
  if (n === cur) return; const dir = n > cur ? 1 : -1, d = DISHES[n]; cur = n;
  menu.dataset.tone = d.tone; tone();
  idx.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  const dur = quick ? 0 : 1, away = innerWidth * .5 + dishes[n].querySelector('.dish-plate').offsetWidth * .6;
  gsap.to(stage, { backgroundColor: d.bg, color: d.ink, duration: .8 * dur, ease: 'power2.inOut', overwrite: 'auto' });
  dishes.forEach((el, i) => {
    const img = $('.dish-plate img', el), ch = $$('.dish-word span', el), txt = $$('.dish-info,.dish-price', el);
    const vis = gsap.getProperty(el, 'visibility') !== 'hidden';
    if (i === n) {
      gsap.killTweensOf([img, ch, txt, el]); gsap.set(el, { visibility: 'visible', zIndex: 2 });
      if (quick) { gsap.set([img, ch, txt], { clearProps: 'transform,opacity,visibility' }); return; }
      gsap.fromTo(img, { x: dir * away, rotation: dir * 210 }, { x: 0, rotation: 0, duration: 1.15, ease: 'power3.out' });
      gsap.fromTo(ch, { yPercent: dir * 115 }, { yPercent: 0, duration: .85, stagger: .025, ease: 'power3.out', delay: .1 });
      gsap.fromTo(txt, { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .08, delay: .38, ease: 'power2.out' });
    } else if (vis) {
      gsap.killTweensOf([img, ch, txt, el]); gsap.set(el, { zIndex: 1 });
      if (quick) { gsap.set(el, { visibility: 'hidden' }); return; }
      gsap.to(img, { x: -dir * away, rotation: -dir * 210, duration: .85, ease: 'power2.in' });
      gsap.to(ch, { yPercent: -dir * 115, duration: .5, stagger: .012, ease: 'power2.in' });
      gsap.to(txt, { autoAlpha: 0, duration: .25 });
      gsap.set(el, { visibility: 'hidden', delay: .86 });
    }
  });
}
const menuST = ScrollTrigger.create({ trigger: menu, start: 'top top', end: 'bottom bottom', onUpdate: s => show(Math.min(5, Math.floor(s.progress * 6))) });
idx.forEach((b, i) => b.onclick = () => { const y = menuST.start + (menuST.end - menuST.start) * (i + .5) / 6; lenis ? lenis.scrollTo(y, { duration: .01, force: true, immediate: true }) : scrollTo(0, y); show(i); });
if (fine && !calm) { // the plate turns under the hand
  const wraps = $$('.dish-plate'); const rot = wraps.map(w => gsap.quickTo(w, 'rotation', { duration: 1, ease: 'power3' })), sc = wraps.map(w => gsap.quickTo(w, 'scale', { duration: .8, ease: 'power3' }));
  gsap.set(wraps, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  wraps.forEach((w, i) => { w.onpointermove = e => { const r = w.getBoundingClientRect(); rot[i]((e.clientX - r.left - r.width / 2) / r.width * 46); sc[i](1.05); }; w.onpointerleave = () => { rot[i](0); sc[i](1); }; });
}

/* ---------- evening ---------- */
const scenes = $$('.scene'), pics = scenes.map(s => $('.scene-pic', s)), hand = $('.eve-clock i');
ScrollTrigger.create({ trigger: '.eve', start: 'top top', end: 'bottom bottom', onUpdate: s => {
  const u = s.progress * 3.45; let on = 0;               // three louvre changes, then a rest
  for (let k = 1; k < 4; k++) {
    let p = gsap.utils.clamp(0, 1, (u - (k - 1) - .42) / .58); if (calm) p = p > .5 ? 1 : 0; else p = p * p * (3 - 2 * p);
    pics[k].style.setProperty('--p', p.toFixed(4)); pics[k].classList.toggle('full', p > .995); pics[k].style.visibility = p ? 'visible' : 'hidden';
    if (p > .5) on = k;
  }
  scenes.forEach((e, i) => e.classList.toggle('is-on', i === on));
  hand.style.transform = small.matches ? `scaleX(${s.progress})` : `scaleY(${s.progress})`;
} });
pics.slice(1).forEach(p => p.style.visibility = 'hidden');

/* ---------- reveals and parallax ---------- */
if (!calm) {
  $$('[data-split]').forEach(el => gsap.from($$('.w>span', el), { yPercent: 118, duration: 1.1, ease: 'power4.out', stagger: .055, scrollTrigger: { trigger: el, start: 'top 82%' } }));
  const from = { up: 'inset(100% 0% 0% 0%)', left: 'inset(0% 0% 0% 100%)', right: 'inset(0% 100% 0% 0%)' };
  $$('[data-reveal]').forEach(f => gsap.fromTo(f, { clipPath: from[f.dataset.reveal] }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'power4.inOut', scrollTrigger: { trigger: f, start: 'top 84%' } }));
  $$('[data-par]').forEach(i => gsap.fromTo(i, { yPercent: -10.7, scale: 1.08 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: i.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.from('.larder dl>div', { y: 26, autoAlpha: 0, duration: .8, stagger: .09, ease: 'power3.out', scrollTrigger: { trigger: '.larder dl', start: 'top 82%' } });
  gsap.fromTo('.larder-olive', { rotation: -14, y: 60 }, { rotation: 10, y: -40, ease: 'none', scrollTrigger: { trigger: '.larder', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.to('.phil-plate', { rotation: 150, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top-=60%', scrub: .6 } });
  gsap.to('.hero-film', { scale: 1.14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero .sign', { yPercent: 46, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.from('.foot .ch', { yPercent: 105, duration: 1.2, stagger: .04, ease: 'power4.out', scrollTrigger: { trigger: '.foot .sign', start: 'top 98%' } });
  $('.foot .sign').style.overflow = 'clip';
  gsap.fromTo('.foot-olive', { rotation: -10, x: 90 }, { rotation: 4, x: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}

/* ---------- magnetic buttons ---------- */
if (fine && !calm) $$('[data-mag]').forEach(b => {
  const x = gsap.quickTo(b, 'x', { duration: .6, ease: 'power3' }), y = gsap.quickTo(b, 'y', { duration: .6, ease: 'power3' }), s = gsap.quickTo(b.firstElementChild, 'x', { duration: .7, ease: 'power3' });
  b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; x(dx * .18); y(dy * .3); s(dx * .06); });
  b.addEventListener('pointerleave', () => { x(0); y(0); s(0); });
});

/* ---------- arrival ---------- */
const late = ms => new Promise(r => setTimeout(r, ms));
const v0 = films[0];
const ready = calm ? Promise.resolve() : Promise.race([Promise.all([document.fonts.ready, new Promise(r => v0.readyState > 2 ? r() : v0.addEventListener('canplay', r, { once: true })), late(450)]), late(2200)]);
document.fonts.load('40px Chonburi').catch(() => {}).then(() => { fit(); ScrollTrigger.refresh(); });
let w0 = innerWidth, h0 = innerHeight;
addEventListener('resize', () => { if (innerWidth === w0 && Math.abs(innerHeight - h0) < 120) return; w0 = innerWidth; h0 = innerHeight; fit(); ScrollTrigger.refresh(); });
const first = location.hash.slice(1);
if (calm) { sh.classList.add('is-open'); if (first && document.getElementById(first)) setTimeout(() => go(first, false), 60); }
else {
  history.scrollRestoration = 'manual';
  if (!first) { gsap.set('.hero .ch', { yPercent: 112 }); gsap.set('.hero-copy>*,.hero-foot', { y: 30, autoAlpha: 0 }); gsap.set('.phil-plate', { x: '46vw' }); }
  ready.then(() => {
    fit(); ScrollTrigger.refresh(); const el = first && document.getElementById(first);
    if (el) { jump(el.getBoundingClientRect().top + scrollY); ScrollTrigger.update(); openShutters(true); return; }
    openShutters(true);
    gsap.timeline({ delay: 1.35 }).to('.hero .ch', { yPercent: 0, duration: 1.15, stagger: .045, ease: 'power4.out' }).to('.hero-copy>*,.hero-foot', { y: 0, autoAlpha: 1, duration: .9, stagger: .1, ease: 'power3.out' }, .45).to('.phil-plate', { x: 0, duration: 1.5, ease: 'power3.out' }, .35);
  });
}
tone();
root.classList.remove('plain'); root.classList.add('ready');
})();
