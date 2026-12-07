/* Keyboard shortcuts (desktop / Bluetooth keyboard). */
import { $ } from './util.js';
import { S } from './state.js';
import { newTab, closeTab } from './tabs.js';
import { save, openF, closeFiles } from './files.js';
import { gotoLine, ins } from './editor.js';
import { showFind, findNext } from './find.js';
import { zoom } from './view.js';
import { closeMenu } from './menus.js';

export function initKeyboard() {
  document.addEventListener('keydown', e => {
    if (!$('#modal').hidden) { if (e.key === 'Escape') $('#modal').cancel && $('#modal').cancel(); return; }
    if (e.key === 'Escape') { closeMenu(); if (!$('#files').hidden) closeFiles(); return; }
    const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey;
    const go = f => { e.preventDefault(); f(); };
    if (c && k === 's') go(() => save(e.shiftKey));
    else if (c && k === 'o') go(openF);
    else if (c && k === 'f') go(() => showFind(false));
    else if (c && k === 'h') go(() => showFind(true));
    else if (c && k === 'g') go(gotoLine);
    else if (c && (k === 't' || k === 'n')) go(() => newTab());
    else if (c && k === 'w') go(() => closeTab(S.cur));
    else if (c && (k === '=' || k === '+')) go(() => zoom(10));
    else if (c && k === '-') go(() => zoom(-10));
    else if (c && k === '0') go(() => zoom(0));
    else if (k === 'f3') go(() => findNext(e.shiftKey));
    else if (k === 'f5') go(() => ins(new Date().toLocaleString()));
  });
  addEventListener('beforeunload', e => { if (S.tabs.some(t => t.dirty)) { e.preventDefault(); e.returnValue = ''; } });
}
