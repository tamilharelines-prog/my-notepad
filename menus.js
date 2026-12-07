/* Menu bar, drop-down menus and the settings (gear) menu. */
import { $ } from './util.js';
import { S } from './state.js';
import { modal } from './ui.js';
import { newTab, closeTab } from './tabs.js';
import { newFile, showFiles, openF, save, renameCurrent, exportFile, backupAll, restoreF } from './files.js';
import { ex, copy, paste, del, selAll, gotoLine, ins } from './editor.js';
import { showFind, findNext } from './find.js';
import { zoom, applyView, setTheme } from './view.js';
import { exitApp } from './window.js';

let openB = null;

const about = () => modal({ title: 'About Notepad', msg: 'A Notepad clone built with HTML, CSS and JavaScript. Everything runs in your browser.', buttons: [['OK', 'ok']] });

function menus() {
  const w7 = S.theme === 'win7';
  const wrap = { l: 'Word wrap', c: () => S.wrap, f: () => { S.wrap = !S.wrap; applyView(); } };
  const themes = [{ l: 'Windows 11 theme', c: () => !w7, f: () => setTheme('win11') }, { l: 'Windows 7 theme', c: () => w7, f: () => setTheme('win7') }];
  const m = {
    File: [{ l: 'New tab', k: 'Ctrl+T', f: () => newTab() }, { l: 'New file…', f: newFile }, { l: 'Recent files…', f: showFiles }, { l: 'Open from device…', k: 'Ctrl+O', f: openF }, '-', { l: 'Save', k: 'Ctrl+S', f: () => save() }, { l: 'Save as…', k: 'Ctrl+Shift+S', f: () => save(true) }, { l: 'Rename file…', f: renameCurrent }, { l: 'Download copy…', f: exportFile }, '-', { l: 'Back up all notes…', f: backupAll }, { l: 'Restore from backup…', f: restoreF }, '-', { l: 'Close tab', k: 'Ctrl+W', f: () => closeTab(S.cur) }, { l: 'Exit', f: exitApp }],
    Edit: [{ l: 'Undo', k: 'Ctrl+Z', f: () => ex('undo') }, { l: 'Redo', k: 'Ctrl+Y', f: () => ex('redo') }, '-', { l: 'Cut', k: 'Ctrl+X', f: () => ex('cut') }, { l: 'Copy', k: 'Ctrl+C', f: copy }, { l: 'Paste', k: 'Ctrl+V', f: paste }, { l: 'Delete', k: 'Del', f: del }, '-', { l: 'Find', k: 'Ctrl+F', f: () => showFind(false) }, { l: 'Find next', k: 'F3', f: () => findNext() }, { l: 'Find previous', k: 'Shift+F3', f: () => findNext(true) }, { l: 'Replace', k: 'Ctrl+H', f: () => showFind(true) }, { l: 'Go to…', k: 'Ctrl+G', f: gotoLine }, '-', { l: 'Select all', k: 'Ctrl+A', f: selAll }, { l: 'Time/Date', k: 'F5', f: () => ins(new Date().toLocaleString()) }]
  };
  if (w7) m.Format = [wrap, { l: 'Larger text', f: () => zoom(10) }, { l: 'Smaller text', f: () => zoom(-10) }];
  m.View = [...(w7 ? [] : [wrap, '-']), { l: 'Zoom in', k: 'Ctrl+Plus', f: () => zoom(10) }, { l: 'Zoom out', k: 'Ctrl+Minus', f: () => zoom(-10) }, { l: 'Restore default zoom', k: 'Ctrl+0', f: () => zoom(0) }, '-', { l: 'Status bar', c: () => S.status, f: () => { S.status = !S.status; applyView(); } }, '-', ...themes];
  if (w7) m.Help = [{ l: 'About Notepad', f: about }];
  m.gear = [wrap, '-', ...themes];
  return m;
}

export function closeMenu() {
  const d = $('#dd'); d.hidden = true; d.textContent = ''; if (openB) openB.classList.remove('on'); openB = null;
}
function openMenu(btn, items) {
  closeMenu(); openB = btn; btn.classList.add('on'); const dd = $('#dd');
  items.forEach(it => {
    if (it === '-') { const s = document.createElement('div'); s.className = 'sep'; dd.append(s); return; }
    const b = document.createElement('button'); b.className = 'it' + (it.c && it.c() ? ' ck' : ''); b.setAttribute('role', 'menuitem');
    const l = document.createElement('span'); l.textContent = it.l; b.append(l);
    if (it.k) { const k = document.createElement('span'); k.className = 'k'; k.textContent = it.k; b.append(k); }
    b.onclick = e => { e.stopPropagation(); closeMenu(); it.f(); }; dd.append(b);
  });
  dd.hidden = false;
  const wr = $('#win').getBoundingClientRect(), br = btn.getBoundingClientRect();
  let x = btn.id === 'gear' ? br.right - wr.left - dd.offsetWidth : br.left - wr.left;
  dd.style.left = Math.max(2, Math.min(x, wr.width - dd.offsetWidth - 2)) + 'px'; dd.style.top = (br.bottom - wr.top) + 'px';
}
export function renderMenubar() {
  closeMenu(); const c = $('#mbtns'); c.textContent = ''; const m = menus();
  Object.keys(m).filter(k => k !== 'gear').forEach(k => {
    const b = document.createElement('button'); b.className = 'mb'; b.textContent = k;
    b.onclick = e => { e.stopPropagation(); openB === b ? closeMenu() : openMenu(b, menus()[k]); };
    b.onmouseenter = () => { if (openB && openB !== b && openB.classList.contains('mb')) openMenu(b, menus()[k]); };
    c.append(b);
  });
}
export function initMenus() {
  $('#gear').onclick = e => { e.stopPropagation(); openB === e.currentTarget ? closeMenu() : openMenu(e.currentTarget, menus().gear); };
  document.addEventListener('click', closeMenu);
}
