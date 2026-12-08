const $ = id => document.getElementById(id);
const games = JSON.parse($('game-data').textContent);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  play: svg('<path d="M7 4l13 8-13 8z" fill="currentColor"/>'),
  phone: svg('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
  check: svg('<path d="M4 12l5 5L20 6"/>'),
};
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Featured game in the hero: chosen by the player, never auto-rotates
const android = games.filter(g => g.platform === 'android');
document.querySelectorAll('[data-feature]').forEach(btn => btn.addEventListener('click', () => {
  const g = android[+btn.dataset.feature];
  document.querySelectorAll('[data-feature]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  const img = $('hero-img');
  img.style.opacity = 0;
  const next = new Image();
  next.referrerPolicy = 'no-referrer';
  next.onload = next.onerror = () => { img.src = g.hero; img.style.opacity = ''; };
  next.src = g.hero;
  $('feat-name').textContent = g.name;
  $('feat-kind').textContent = g.kind;
  $('feat-link').href = g.url;
}));

// Game library: pick a game, browse its screenshots
let current = 0, shot = 0;
const showShot = () => {
  const g = games[current];
  $('d-img').src = g.shots[shot];
  $('d-img').alt = `${g.name} screenshot ${shot + 1}`;
  $('d-count').textContent = `${shot + 1} / ${g.shots.length}`;
};
function select(i) {
  current = i; shot = 0;
  const g = games[i];
  $('d-screen').classList.toggle('tall', g.tall);
  $('d-icon').src = g.icon;
  $('d-plat').textContent = g.platform === 'android' ? 'Android' : 'iOS';
  $('d-kind').textContent = g.kind;
  $('d-name').textContent = g.name;
  $('d-text').textContent = g.text;
  $('d-points').innerHTML = g.points.map(p => `<li>${ICON.check}${esc(p)}</li>`).join('');
  $('d-link').href = g.url;
  $('d-link').innerHTML = g.platform === 'android' ? `${ICON.play}Get it on Google Play` : `${ICON.phone}Download on the App Store`;
  document.querySelectorAll('[data-game]').forEach(t => t.toggleAttribute('aria-current', +t.dataset.game === i));
  showShot();
  const detail = $('detail');
  detail.classList.remove('swap'); void detail.offsetWidth; detail.classList.add('swap');
}
document.querySelectorAll('[data-game]').forEach(tile => tile.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return; // let modified clicks open the store
  e.preventDefault();
  select(+tile.dataset.game);
  if (innerWidth < 900) $('detail').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}));
const step = n => { const len = games[current].shots.length; shot = (shot + n + len) % len; showShot(); };
document.querySelectorAll('[data-shot]').forEach(b => b.addEventListener('click', () => step(+b.dataset.shot)));
$('d-screen').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
let startX = null;
$('d-img').addEventListener('pointerdown', e => startX = e.clientX);
$('d-img').addEventListener('pointerup', e => { if (startX !== null && Math.abs(e.clientX - startX) > 40) step(e.clientX < startX ? 1 : -1); startX = null; });

// Platform filter
document.querySelectorAll('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
  const f = btn.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
  let first = null, keep = false;
  document.querySelectorAll('.roster li').forEach(li => {
    const show = f === 'all' || li.dataset.platform === f;
    li.hidden = !show;
    const i = +li.firstElementChild.dataset.game;
    if (show && first === null) first = i;
    if (show && i === current) keep = true;
  });
  if (!keep && first !== null) select(first);
}));
