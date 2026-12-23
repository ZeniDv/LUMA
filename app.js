import { get, put } from './db.js';

const view = document.getElementById('view');
const THEMES = { system: 'System default', dark: 'Dark', light: 'Light' };
let theme = 'system', installEvent = null;

const soon = items => `<ul>${items.map(i => `<li>${i}<span>Not built yet</span></li>`).join('')}</ul>`;

const pages = {
  home() {
    const h = new Date().getHours();
    const hello = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    return `<h1>${hello}.</h1><p>${date}</p>
      <a class="door i" href="#intellect"><h2>Intellect</h2><p>Study, focus and remember.</p></a>
      <a class="door w" href="#wealth"><h2>Wealth</h2><p>See where your money goes.</p></a>`;
  },
  intellect: () => `<h1>Intellect</h1><p>Your academic space.</p>` + soon(['Academic dashboard', 'Focus Room', 'Academic tasks', 'Subjects and lessons', 'Notebook', 'Assessments', 'Flashcards', 'Library and reader']),
  wealth: () => `<h1>Wealth</h1><p>Your financial space.</p>` + soon(['Overview', 'Transactions', 'Accounts', 'Budgets', 'Statistics', 'Wishlist', 'Backup and restore']),
  settings: () => `<h1>Settings</h1><fieldset><legend>Appearance</legend>${Object.entries(THEMES).map(([v, n]) =>
      `<label><input type="radio" name="theme" value="${v}" ${v === theme ? 'checked' : ''}>${n}</label>`).join('')}</fieldset>
      <p id="status" role="status"></p>${installEvent ? '<button id="install">Install LUMA</button>' : ''}`,
};

function render() {
  const name = location.hash.slice(1);
  const page = Object.hasOwn(pages, name) ? name : 'home';
  view.classList.add('in');
  view.innerHTML = pages[page]();
  requestAnimationFrame(() => view.classList.remove('in'));
  document.querySelectorAll('nav a').forEach(a =>
    a.hash === '#' + page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0);
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#17161b' : '#f7f5f2';
}

view.addEventListener('change', async e => {
  if (e.target.name !== 'theme') return;
  theme = e.target.value;
  applyTheme();
  try { await put('settings', { id: 'theme', value: theme, updatedAt: Date.now() }); }
  catch { document.getElementById('status').textContent = 'Could not save. Check that private browsing is off.'; }
});
view.addEventListener('click', async e => {
  if (e.target.id !== 'install' || !installEvent) return;
  await installEvent.prompt();
  installEvent = null;
  e.target.remove();
});
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (location.hash === '#settings') render(); });
addEventListener('hashchange', render);
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

try { theme = (await get('settings', 'theme'))?.value ?? 'system'; } catch {}
if (!Object.hasOwn(THEMES, theme)) theme = 'system';
applyTheme();
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
