/* Editor tabs. */
import { $ } from './util.js';
import { S, cur } from './state.js';
import { modal } from './ui.js';
import { status } from './view.js';
import { save } from './files.js';
import { scheduleSession } from './session.js';

let uid = 0;

export function newTab(name, text = '', saved = false) {
  const ta = document.createElement('textarea');
  ta.spellcheck = false; ta.value = text; ta.setAttribute('aria-label', 'Text editor');
  const t = { id: ++uid, name: name || 'Untitled', ta, dirty: false, saved };
  ta.addEventListener('input', () => { t.dirty = true; renderTabs(); status(); });
  $('#ed').append(ta); S.tabs.push(t); activate(S.tabs.length - 1); return t;
}

export function activate(i) {
  S.cur = i; S.tabs.forEach((t, j) => { t.ta.hidden = j !== i; t.ta.wrap = S.wrap ? 'soft' : 'off'; });
  renderTabs(); cur().ta.focus(); status();
}

export function renderTabs() {
  const c = $('#tabs'); c.textContent = '';
  S.tabs.forEach((t, i) => {
    const d = document.createElement('div'); d.className = 'tab' + (i === S.cur ? ' on' : ''); d.setAttribute('role', 'tab');
    const n = document.createElement('span'); n.className = 'tn'; n.textContent = (t.dirty ? '● ' : '') + t.name;
    const x = document.createElement('button'); x.className = 'tx'; x.title = 'Close tab'; x.setAttribute('aria-label', 'Close tab'); x.textContent = '×';
    x.onclick = e => { e.stopPropagation(); closeTab(i); };
    d.onclick = () => activate(i); d.append(n, x); c.append(d);
  });
  const t = cur(), ttl = (t.dirty ? '*' : '') + t.name + ' - Notepad';
  $('#wt').textContent = ttl; document.title = ttl;
  const on = c.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  scheduleSession();   // any tab change (typing, rename, save, switch…) is remembered
}

export async function closeTab(i) {
  const t = S.tabs[i];
  if (t.dirty) {
    const r = await modal({ title: 'Notepad', msg: `Do you want to save changes to ${t.name}?`, buttons: [['Save', 's'], ['Don’t save', 'n'], ['Cancel', 'c']] });
    if (r.v === 'c') return;
    if (r.v === 's' && !(await save(false, t))) return;
  }
  t.ta.remove(); S.tabs.splice(i, 1);
  if (!S.tabs.length) newTab(); else activate(Math.min(i, S.tabs.length - 1));
}
